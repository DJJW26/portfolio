import type { MercuryScene } from './scene';

const OFF_PREFERENCE = 'mercury-motion';
const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
const motionButtons = document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]');
const artwork = document.querySelector<HTMLElement>('[data-mercury]');
const updateScene = artwork ? mountMercury(artwork) : undefined;
let off = false;

try {
  off = localStorage.getItem(OFF_PREFERENCE) === 'off';
} catch {
  // Motion controls still work for this page when storage is unavailable.
}

function applyMotionPreference() {
  const automatic = !off;
  document.documentElement.dataset.motion = automatic && !systemReduced.matches ? 'auto' : 'off';

  for (const button of motionButtons) {
    button.setAttribute('aria-pressed', String(off));
    const state = button.querySelector('[data-motion-state]');
    if (state) state.textContent = automatic ? 'Auto' : 'Off';
  }

  updateScene?.();
}

for (const button of motionButtons) {
  button.addEventListener('click', () => {
    off = !off;
    try {
      localStorage.setItem(OFF_PREFERENCE, off ? 'off' : 'auto');
    } catch {
      // Keep the in-page preference.
    }
    applyMotionPreference();
  });
  button.hidden = false;
}

window.addEventListener('storage', (event) => {
  if (event.key !== OFF_PREFERENCE && event.key !== null) return;
  off = event.newValue === 'off';
  applyMotionPreference();
});
systemReduced.addEventListener('change', applyMotionPreference);
applyMotionPreference();

function mountMercury(artwork: HTMLElement) {
  const canvas = artwork.querySelector<HTMLCanvasElement>('[data-mercury-canvas]');
  if (!canvas || artwork.hasAttribute('data-mercury-still') || !('IntersectionObserver' in window)) return;

  const poster = artwork.querySelector<HTMLImageElement>('[data-mercury-poster] img, img[data-mercury-poster]');
  let posterReady = !poster || poster.complete;
  let visible = false;
  let leaving = false;
  let failed = false;
  let loading = false;
  let scene: MercuryScene | undefined;
  let frame = 0;
  let launch = 0;
  let dimensionsDirty = true;
  let bounds: DOMRect;
  let artworkTop = 0;
  let scrollStart = 0;
  let lastFrame: number | undefined;
  let warmup = 8;
  let sample = 0;
  let slow = 0;
  let pixelRatio = 1.5;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  function permitted() {
    return !leaving && !failed && desktop.matches && document.documentElement.dataset.motion === 'auto';
  }

  function canDraw() {
    return permitted() && visible && !document.hidden;
  }

  function resetTiming() {
    lastFrame = undefined;
    warmup = 8;
    sample = 0;
    slow = 0;
  }

  function cancelWork() {
    if (frame) cancelAnimationFrame(frame);
    if (launch) cancelAnimationFrame(launch);
    frame = launch = 0;
    resetTiming();
  }

  function releaseScene() {
    delete artwork.dataset.live;
    scene?.dispose();
    scene = undefined;
    targetX = targetY = currentX = currentY = 0;
  }

  function fallBack() {
    failed = true;
    cancelWork();
    releaseScene();
  }

  function readDimensions() {
    bounds = artwork.getBoundingClientRect();
    artworkTop = window.scrollY + bounds.top;
    scrollStart = Math.max(0, artworkTop - window.innerHeight * 0.19);
    dimensionsDirty = false;
  }

  function trackPerformance(timestamp: number) {
    const gap = lastFrame === undefined ? 0 : timestamp - lastFrame;
    if (gap > 200) resetTiming();
    lastFrame = timestamp;
    if (!gap || gap > 200) return;
    if (warmup > 0) {
      warmup--;
      return;
    }

    sample++;
    if (gap >= 32) slow++;
    if (sample < 60) return;

    const sustainedLoad = slow / sample >= 0.6;
    sample = slow = 0;
    if (!sustainedLoad) return;
    if (pixelRatio === 1 || window.devicePixelRatio <= 1) {
      fallBack();
      return;
    }
    pixelRatio = 1;
    resetTiming();
  }

  function draw(timestamp: number) {
    frame = 0;
    if (!scene || !canDraw()) return;

    if (dimensionsDirty) readDimensions();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    const progress = Math.max(0, Math.min(1, (window.scrollY - scrollStart) / bounds.height));
    const settling = Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.005;
    currentX = settling ? currentX + (targetX - currentX) * 0.18 : targetX;
    currentY = settling ? currentY + (targetY - currentY) * 0.18 : targetY;

    try {
      scene.render({
        width: bounds.width,
        height: bounds.height,
        pixelRatio: Math.min(pixelRatio, window.devicePixelRatio || 1),
        progress,
        pointerX: currentX,
        pointerY: currentY,
      });
      artwork.dataset.live = '';
      trackPerformance(timestamp);
    } catch {
      fallBack();
      return;
    }

    if (settling) scheduleFrame();
  }

  function scheduleFrame() {
    if (!frame && scene && canDraw()) frame = requestAnimationFrame(draw);
  }

  async function launchScene(target: HTMLCanvasElement) {
    if (!canDraw() || loading || scene) return;
    loading = true;

    try {
      const context = target.getContext('webgl2', {
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
      if (!context) {
        fallBack();
        return;
      }

      const { createMercuryScene } = await import('./scene');
      if (!canDraw()) return;
      scene = createMercuryScene(target, context);
      dimensionsDirty = true;
      scheduleFrame();
    } catch {
      fallBack();
    } finally {
      loading = false;
    }
  }

  function reconcile() {
    if (!canDraw()) {
      cancelWork();
      if (!permitted()) releaseScene();
      return;
    }

    if (scene) {
      scheduleFrame();
    } else if (canvas && posterReady && !launch && !loading) {
      // Give the poster a paint before requesting the renderer.
      launch = requestAnimationFrame(() => {
        launch = requestAnimationFrame(() => {
          launch = 0;
          void launchScene(canvas);
        });
      });
    }
  }

  function posterSettled() {
    posterReady = true;
    reconcile();
  }

  if (!posterReady) {
    poster?.addEventListener('load', posterSettled, { once: true });
    poster?.addEventListener('error', posterSettled, { once: true });
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dimensionsDirty = true;
    reconcile();
  });
  intersection.observe(artwork);

  function resize() {
    dimensionsDirty = true;
    scheduleFrame();
  }

  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined;
  resizeObserver?.observe(artwork);
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', scheduleFrame, { passive: true });
  document.addEventListener('visibilitychange', reconcile);
  desktop.addEventListener('change', reconcile);
  canvas.addEventListener('webglcontextlost', fallBack);

  artwork.addEventListener('pointermove', (event) => {
    if (!scene || !canDraw() || event.pointerType === 'touch') return;
    if (dimensionsDirty) readDimensions();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    const top = artworkTop - window.scrollY;
    targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    targetY = Math.max(-1, Math.min(1, 1 - (event.clientY - top) / bounds.height * 2));
    scheduleFrame();
  }, { passive: true });

  artwork.addEventListener('pointerleave', () => {
    targetX = targetY = 0;
    scheduleFrame();
  });

  window.addEventListener('pagehide', (event) => {
    leaving = true;
    reconcile();
    if (event.persisted) return;
    intersection.disconnect();
    resizeObserver?.disconnect();
  });
  window.addEventListener('pageshow', () => {
    leaving = false;
    dimensionsDirty = true;
    reconcile();
  });

  return reconcile;
}
