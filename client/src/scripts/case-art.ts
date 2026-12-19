import { illustration } from './case-geometry'

const root = document.documentElement
const host = document.querySelector<HTMLElement>('[data-case-art]')!
const canvas = host.querySelector('canvas')!
const context = canvas.getContext('2d')
if (context) mount(context)

function mount(ctx: CanvasRenderingContext2D) {
  const scene = illustration(host.dataset.caseArt!)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const style = getComputedStyle(host)
  const palette = { accent: '', metal: '', ink: '' }
  let frame = 0,
    last = 0,
    time = 0,
    glow = 1,
    density = 1,
    visible = false
  let touch = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    active = false
  let interval = 32
  const moving = () => root.dataset.motion === 'auto' && !reduced.matches
  const awake = () => visible && !document.hidden

  function paint() {
    const scale = canvas.width / 1000
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
    ctx.clearRect(-501, -401, 1002, 802)
    ctx.globalCompositeOperation =
      root.style.colorScheme === 'light' ? 'source-over' : 'lighter'
    let seed = 811
    const random = () =>
      ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
    function bloom(
      x: number,
      y: number,
      color: string,
      size: number,
      strength: number,
    ) {
      if (!glow) return
      const halo = ctx.createRadialGradient(x, y, 0, x, y, size)
      halo.addColorStop(0, color)
      halo.addColorStop(1, 'transparent')
      ctx.fillStyle = halo
      ctx.globalAlpha = strength * glow
      ctx.fillRect(x - size, y - size, size * 2, size * 2)
    }
    // Loose grains around the silhouette follow the same flow as the filaments.
    ctx.fillStyle = palette.metal
    for (let i = 0; i < 790; i++) {
      const a = random() * Math.PI * 2 + time * 0.046
      const radius = random()
      const size = random() * 2.5 + 0.6
      ctx.globalAlpha = 0.55 * (1 - radius) * density
      ctx.fillRect(
        radius * 470 * Math.cos(a),
        radius * 382 * Math.sin(a),
        size,
        size,
      )
    }
    let strand = 0
    scene(time, x, y, touch, (points, tone, energy, head) => {
      strand++
      const color = palette[tone]
      ctx.strokeStyle = color
      ctx.beginPath()
      for (const [a, b] of points) ctx.lineTo(a, b)
      ctx.lineWidth = 1.2
      ctx.globalAlpha = Math.min(0.55, energy * 0.38)
      ctx.stroke()
      if (glow > 0) {
        ctx.lineWidth = 9
        ctx.globalAlpha = energy * 0.035 * glow
        ctx.stroke()
      }
      if (head !== undefined) {
        const index = Math.min(
          points.length - 2,
          Math.floor(head * (points.length - 1)),
        )
        const f = head * (points.length - 1) - index
        const [a, b] = points[index],
          [c, d] = points[index + 1]
        const u = a + (c - a) * f,
          v = b + (d - b) * f
        bloom(u, v, color, 29, 0.17)
        ctx.globalAlpha = 0.94
        ctx.fillStyle = palette.ink
        ctx.fillRect(u - 2.5, v - 2.5, 5, 5)
      }
      ctx.fillStyle = color
      for (let i = 1; i < points.length; i++) {
        const [a, b] = points[i - 1],
          [c, d] = points[i]
        // Anchor the grain to its segment as adjacent strokes stretch.
        seed = Math.imul(strand, 1597334677) ^ Math.imul(i, 3812015801)
        const grains = Math.ceil(Math.hypot(c - a, d - b) / 6)
        for (let j = 0; j < grains; j++) {
          const f = (j + random()) / grains
          const size = 1.2 + random() ** 3 * 2.9
          const scatter = random() ** 6 * 19
          const u = a + (c - a) * f + scatter * (random() - 0.5)
          const v = b + (d - b) * f + scatter * (random() - 0.5)
          if (random() > density) continue
          ctx.globalAlpha = Math.min(
            1,
            energy *
              (0.55 +
                0.34 * Math.sin(i * 0.65 + time * 1.7 + j) +
                0.35 * random()),
          )
          ctx.fillRect(u - size / 2, v - size / 2, size, size)
        }
      }
    })
    if (!host.hasAttribute('data-painted')) host.dataset.painted = ''
  }
  function tick(now: number) {
    frame = 0
    if (!awake() || !moving()) return
    if (now - last >= interval) {
      const dt = Math.min(0.06, (now - last) / 1000)
      last = now
      time += dt
      x += (tx - x) * dt * 7
      y += (ty - y) * dt * 7
      touch += (Number(active) - touch) * dt * 6
      paint()
    }
    frame = requestAnimationFrame(tick)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    frame = 0
    if (!awake()) return
    const performance = root.dataset.quality === 'performance'
    const ultra = root.dataset.quality === 'ultra'
    interval = performance ? 49 : ultra ? 15 : 31
    const ratio = Math.min(devicePixelRatio, performance ? 1 : ultra ? 3 : 2)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    for (const key of Object.keys(palette) as (keyof typeof palette)[])
      palette[key] = style.getPropertyValue('--' + key).trim()
    glow = Number(style.getPropertyValue('--glow'))
    density =
      Number(style.getPropertyValue('--density') || '1') *
      (performance ? 0.65 : 1)
    if (!moving()) time = x = y = touch = 0
    paint()
    if (moving()) frame = requestAnimationFrame(tick)
  }
  function point(event: PointerEvent) {
    if (!moving()) return
    const box = canvas.getBoundingClientRect()
    tx = ((event.clientX - box.left) / box.width) * 2 - 1
    ty = ((event.clientY - box.top) / box.height) * 2 - 1
    active = true
    if (event.type === 'pointerdown') {
      x = tx
      y = ty
      touch = 1
    }
  }
  canvas.addEventListener('pointerdown', point)
  canvas.addEventListener('pointermove', point)
  for (const name of ['pointerleave', 'pointercancel', 'pointerup'])
    canvas.addEventListener(name, () => {
      active = false
    })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  }).observe(canvas)
  new ResizeObserver(refresh).observe(canvas)
  new MutationObserver(refresh).observe(root, {
    attributeFilter: ['data-motion'],
  })
  reduced.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('mercury-color', refresh)
}
