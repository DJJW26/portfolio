export {}

// The static icon remains the fallback. Generate one small, finite sequence
// only after load and run it at a low cadence while the tab is visible.
const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
const root = document.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const still = link?.href

function animate(link: HTMLLinkElement, still: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  // Every frame is read back as a PNG, so keep this canvas off the GPU.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  const frames: string[] = []
  let frame = 0,
    timer = 0
  function tick() {
    const n = frame++ % 20
    if (!frames[n]) {
      const c = ctx!
      c.clearRect(0, 0, 32, 32)
      c.fillStyle = '#06080d'
      c.beginPath()
      c.roundRect(0, 0, 32, 32, 9)
      c.fill()
      for (let i = 0; i < 36; i++) {
        const a = (Math.PI * i) / 18
        const t = 3 * a + (Math.PI * n) / 10
        const r = 9.7 + 2.1 * Math.cos(t)
        c.fillStyle = Math.sin(t) > 0 ? '#82f6ec' : '#b89dff'
        c.beginPath()
        c.arc(
          16 + Math.cos(a) * r,
          16 + Math.sin(a) * r,
          1.55 + 0.74 * Math.sin(t),
          0,
          Math.PI * 2,
        )
        c.fill()
      }
      frames[n] = canvas.toDataURL()
    }
    link.href = frames[n]
  }
  function sync() {
    clearInterval(timer)
    if (
      reduce.matches ||
      root.dataset.motion === 'off' ||
      document.querySelector('#pause[aria-label^="Play motion"]')
    ) {
      link.href = still
    } else if (!document.hidden && 'roundRect' in ctx!) {
      tick()
      timer = window.setInterval(tick, 240)
    }
  }
  document.addEventListener('visibilitychange', sync)
  reduce.addEventListener('change', sync)
  const observer = new MutationObserver(sync)
  observer.observe(root, { attributes: true, attributeFilter: ['data-motion'] })
  const pause = document.getElementById('pause')
  if (pause)
    observer.observe(pause, {
      attributes: true,
      attributeFilter: ['aria-label'],
    })
  sync()
}

// Phones have no tab strip to animate.
if (link && still && matchMedia('(any-pointer: fine)').matches) {
  const start = () => animate(link, still)
  const settle = () =>
    'requestIdleCallback' in window
      ? requestIdleCallback(start, { timeout: 4000 })
      : setTimeout(start, 1000)
  if (document.readyState === 'complete') settle()
  else window.addEventListener('load', settle, { once: true })
}
