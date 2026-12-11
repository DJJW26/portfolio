import type { MercuryScene } from './scene';

const OFF_PREFERENCE = 'mercury-motion';
const MIN_RESOLUTION = 0.48;
const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const compact = window.matchMedia('(max-width: 680px), (pointer: coarse)');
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
  const sequence = artwork.closest<HTMLElement>('[data-hero-sequence]');
  const layout = sequence?.querySelector<HTMLElement>('.hero-layout');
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
  let scrollStart = 0;
  let scrollDistance = 1;
  let progress: number | undefined;
  let elapsed = 0;
  let lastFrame: number | undefined;
  let warmup = 12;
  let sample = 0;
  let slow = 0;
  let resolution = 1;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let targetStrength = 0;
  let pointerStrength = 0;
  let press: { id: number; x: number; y: number } | undefined;
  let splashX = 0;
  let splashY = 0;
  let splashStart = -Infinity;

  function permitted() {
    return !leaving && !failed && document.documentElement.dataset.motion === 'auto';
  }

  function canDraw() {
    return permitted() && visible && !document.hidden;
  }

  function resetTiming() {
    lastFrame = undefined;
    warmup = 12;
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
    elapsed = 0;
    progress = undefined;
    splashStart = -Infinity;
    press = undefined;
    targetStrength = pointerStrength = 0;
    targetX = targetY = currentX = currentY = 0;
  }

  function fallBack() {
    failed = true;
    cancelWork();
    releaseScene();
  }

  function readDimensions() {
    bounds = artwork.getBoundingClientRect();
    const viewport = window.innerHeight;
    if (sequence && layout) {
      const style = getComputedStyle(layout);
      const pinTop = style.position === 'sticky' ? parseFloat(style.top) || 0 : 0;
      scrollStart = window.scrollY + sequence.getBoundingClientRect().top - pinTop;
      scrollDistance = Math.max(sequence.offsetHeight - layout.offsetHeight, layout.offsetHeight * 0.7, 1);
    } else {
      scrollStart = Math.max(0, window.scrollY + bounds.top - viewport * 0.54);
      scrollDistance = Math.max(bounds.height, viewport * 0.65);
    }
    dimensionsDirty = false;
  }

  function trackPerformance(gap: number) {
    if (!gap || gap > 200) return;
    if (warmup > 0) {
      warmup--;
      return;
    }

    sample++;
    if (gap > (compact.matches || resolution < 1 ? 57 : 34)) slow++;
    if (sample < 48) return;

    const sustainedLoad = slow / sample >= 0.6;
    sample = slow = 0;
    if (!sustainedLoad) return;
    if (resolution === MIN_RESOLUTION) {
      fallBack();
      return;
    }

    resolution = Math.max(MIN_RESOLUTION, resolution * 0.74);
    resetTiming();
  }

  function draw(timestamp: number) {
    frame = 0;
    if (!scene || !canDraw()) return;

    if (dimensionsDirty) readDimensions();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    const gap = lastFrame === undefined ? 0 : timestamp - lastFrame;
    const light = compact.matches || resolution < 1;
    if (gap && gap < (light ? 30 : 15)) {
      scheduleFrame();
      return;
    }

    lastFrame = timestamp;
    const step = Math.min(gap || 16, 80) / 1000;
    elapsed += step;
    const scrollProgress = Math.max(0, Math.min(1, (window.scrollY - scrollStart) / scrollDistance));
    const easing = 1 - Math.exp(-step * 17);
    progress = progress === undefined ? scrollProgress : progress + (scrollProgress - progress) * easing;
    currentX += (targetX - currentX) * easing;
    currentY += (targetY - currentY) * easing;
    pointerStrength += (targetStrength - pointerStrength) * easing;

    const pixelBudget = compact.matches ? 480_000 : 1_200_000;
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      compact.matches ? 1.15 : 1.5,
      Math.sqrt(pixelBudget / (bounds.width * bounds.height)),
    ) * resolution;

    try {
      scene.render({
        width: bounds.width,
        height: bounds.height,
        pixelRatio,
        elapsed,
        progress,
        pointerX: currentX,
        pointerY: currentY,
        pointerStrength,
        splashX,
        splashY,
        splashAge: elapsed - splashStart,
      });
      if (!artwork.hasAttribute('data-live')) artwork.dataset.live = '';
      trackPerformance(gap);
    } catch {
      fallBack();
      return;
    }

    scheduleFrame();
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
        antialias: !compact.matches,
        powerPreference: 'low-power',
      });
      if (!context) {
        fallBack();
        return;
      }

      const { createMercuryScene } = await import('./scene');
      if (!canDraw()) return;
      scene = createMercuryScene(target, context, compact.matches);
      dimensionsDirty = true;
      scheduleFrame();
    } catch {
      fallBack();
    } finally {
      loading = false;
      reconcile();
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
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.14;
    dimensionsDirty = true;
    reconcile();
  }, { threshold: 0.14 });
  intersection.observe(artwork);

  function resize() {
    dimensionsDirty = true;
    scheduleFrame();
  }

  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined;
  resizeObserver?.observe(artwork);
  if (sequence) resizeObserver?.observe(sequence);
  if (layout) resizeObserver?.observe(layout);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', reconcile);
  canvas.addEventListener('webglcontextlost', fallBack);

  function readPointer(event: PointerEvent) {
    if (!scene || !canDraw() || !event.isPrimary) return false;
    const stage = artwork.getBoundingClientRect();
    if (stage.width <= 0 || stage.height <= 0) return false;

    targetX = Math.max(-1, Math.min(1, (event.clientX - stage.left) / stage.width * 2 - 1));
    targetY = Math.max(-1, Math.min(1, 1 - (event.clientY - stage.top) / stage.height * 2));
    return true;
  }

  artwork.addEventListener('pointermove', (event) => {
    if (readPointer(event)) targetStrength = 1;
  }, { passive: true });

  artwork.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !readPointer(event)) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { passive: true });

  artwork.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'touch') targetStrength = 0;
    if (!press || press.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    press = undefined;
    if (distance > 12 || !readPointer(event)) return;
    splashX = targetX;
    splashY = targetY;
    splashStart = elapsed;
  }, { passive: true });

  artwork.addEventListener('pointercancel', () => {
    press = undefined;
    targetStrength = 0;
  }, { passive: true });

  artwork.addEventListener('pointerleave', () => {
    press = undefined;
    targetStrength = 0;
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
