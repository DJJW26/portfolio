// The diagrams are conceptual. All geometry is generated locally.
const { sin, cos, PI, abs, pow, sign, max, min } = Math
const tau = PI * 2
const root = document.documentElement
const canvas = document.querySelector<HTMLCanvasElement>('#humanoid')!
const ctx = canvas.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const buttons = document.querySelectorAll<HTMLButtonElement>('.modes button')
let mode = 0,
  visible = false,
  frame = 0,
  last = 0,
  clock = 0
// Only assemble from loose particles on a fresh external landing.
const internal = document.referrer.startsWith(location.origin + '/')
const traversal = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'back_forward'
if (internal || traversal) clock = 1.2
let aim = 0,
  turn = 0,
  lift = 0,
  colors: string[] = []
const moving = () => !reduced.matches && root.dataset.motion !== 'off'
const waves = [1, 0, 0, 0]
const tones = ['--accent', '--metal', '--ink', '--frame']
function palette() {
  const css = getComputedStyle(root)
  colors = tones.map((k) => css.getPropertyValue(k).trim())
  draw()
}
function resize() {
  const w = Math.round(canvas.clientWidth * min(devicePixelRatio, 1.75))
  canvas.width = w
  canvas.height = Math.round((w * 640) / 620)
  ctx.setTransform(w / 620, 0, 0, w / 620, 0, 0)
  draw()
}
// Rounded rectangular cross-sections model the shell, chassis and joints.
// Each point has a persistent identity so the introductory cloud can assemble.
type Grain = {
  x: number
  y: number
  z: number
  part: number
  shade: number
  phase: number
}
const points: Grain[] = []
let seed = 823
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function dot(x: number, y: number, z: number, part = 0, shade = 2) {
  points.push({ x, y, z, part, shade, phase: random() })
}
function shell(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  part: number,
  shade: number,
  round = 0.45,
) {
  const signed = (v: number) => sign(v) * pow(abs(v), round)
  const rows = max(4, Math.round(h / 4))
  for (let j = 0; j <= rows; j++) {
    const v = (j / rows) * 2 - 1
    const factor = pow(1 - pow(abs(v), 4), 0.26)
    const count = Math.ceil((w + d) * 0.7 * factor) + 1
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count
      const px = x + w * 0.5 * signed(cos(a)) * factor
      const pz = z + d * 0.5 * signed(sin(a)) * factor
      const py = y + h * 0.5 * v
      if (part === 1 && pz > 0 && abs(px) < 54 && abs(py - 99) < 16) continue
      dot(px, py, pz, part, shade)
    }
  }
}
shell(0, 116, 0, 154, 144, 128, 1, 2, 0.6)
shell(0, 202, 0, 65, 52, 63, 0, 1)
shell(0, 308, 0, 206, 191, 128, 0, 2)
shell(0, 433, 0, 93, 132, 98, 0, 1)
shell(0, 522, 0, 263, 63, 202, 2, 2)
shell(0, 475, 58, 69, 27, 60, 2, 0)
for (const side of [-1, 1]) {
  const part = side === 1 ? 3 : 4
  shell(side * 123, 254, 0, 61, 70, 71, 0, 1, 0.8)
  shell(side * 143, 318, 0, 36, 107, 45, 0, 2)
  shell(side * 149, 369, 0, 50, 46, 53, part, 1, 0.9)
  shell(side * 148, 414, 14, 30, 88, 44, part, 2)
  for (const offset of [-1, 1])
    shell(side * 148 + offset * 14, 467, 33, 8, 43, 10, part, 0)
  for (const z of [-58, 58]) shell(side * 125, 553, z, 42, 50, 48, 2, 1, 0.85)
}
function draw() {
  if (!colors.length) return
  ctx.clearRect(0, 0, 620, 640)
  const intro = moving() ? max(0, 1 - clock / 1.2) ** 3 : 0
  const yaw = -0.24 + 0.075 * sin(clock * 0.7)
  const pitch = 0.14
  const head = turn + 0.12 * sin(clock * 0.94)
  const ch = cos(head),
    sh = sin(head),
    cy = cos(yaw),
    sy = sin(yaw)
  const armAngle = lift * (1.58 + sin(clock * 1.8) * 0.18)
  const ca = cos(armAngle),
    sa = sin(armAngle)
  ctx.save()
  ctx.translate(310, 0)
  // Floor plane and the range sweep.
  for (let i = 0; i < 5; i++) {
    const f = (clock * 0.26 + i / 5) % 1
    ctx.globalAlpha = 0.07 + waves[1] * 0.8 * (1 - f)
    ctx.strokeStyle = colors[i % 2]
    ctx.beginPath()
    ctx.ellipse(0, 560, 140 + f * 154, 28 + f * 31, 0, 0, tau)
    ctx.stroke()
  }
  // Light cast from the depth sensor.
  const hx = 65 * sin(yaw + head),
    hy = 109
  if (waves[0] > 0.001) {
    const sweep = sin(clock * 1.7) * 0.15
    for (let i = 0; i < 35; i++) {
      const a = sweep + i * 0.022 - 0.38
      ctx.globalAlpha = waves[0] * (i % 17 === 0 ? 0.45 : 0.095)
      ctx.strokeStyle = colors[0]
      ctx.beginPath()
      ctx.moveTo(hx, hy)
      ctx.lineTo(hx - 235 * cos(a), hy + 235 * sin(a))
      ctx.stroke()
    }
    ctx.fillStyle = colors[0]
    for (let i = 0; i < 170; i++) {
      const a = sweep + 0.36 * sin(59 * i)
      const d = 199 + 27 * cos(i * 54 + clock)
      ctx.globalAlpha = waves[0] * (0.4 + 0.35 * sin(i * 14 + clock))
      ctx.fillRect(hx - d * cos(a), hy + d * sin(a), 2, 2)
    }
  }
  if (waves[2] > 0.001) {
    ctx.fillStyle = colors[0]
    for (let i = -28; i <= 28; i++) {
      const h =
        3 +
        max(0, 1 - abs(i) / 28) *
          (14 + 29 * abs(sin(i * 0.49 + clock * 3) * cos(i * 0.2 - clock * 5)))
      ctx.globalAlpha = waves[2] * 0.9
      ctx.fillRect(159 + 4 * i, 154 - h / 2, 2, h)
    }
  }
  const step =
    canvas.clientWidth < 460 || root.dataset.quality === 'performance' ? 2 : 1
  for (let i = 0; i < points.length; i += step) {
    const p = points[i]
    let { x, y, z } = p
    if (p.part === 1) {
      x = p.x * ch + p.z * sh
      z = p.z * ch - p.x * sh
    }
    if (p.part === 4) {
      y = 369 + (p.y - 369) * ca - p.z * sa
      z = (p.y - 369) * sa + p.z * ca
      x -= lift * (p.y - 369) * 0.6
    }
    const depth = z * cy - x * sy
    const u = x * cy + z * sy + intro * 188 * cos(p.phase * 251)
    const v = y + depth * pitch + intro * 142 * sin(p.phase * 127)
    const energy =
      p.part === 1
        ? waves[0] + waves[2]
        : p.part === 2
          ? waves[1]
          : p.part === 4
            ? waves[3]
            : 0
    const bright = 0.5 + 0.5 * sin(clock * 2 + p.y * 0.053 + p.x * 0.017)
    const size = (0.9 + 1.28 * p.phase + energy * 0.6) * (step === 2 ? 1.23 : 1)
    ctx.fillStyle = colors[energy > 0.5 && p.phase > 0.3 ? 0 : p.shade]
    ctx.globalAlpha = min(
      1,
      (0.42 + 0.34 * bright + 0.21 * p.phase + 0.18 * energy) *
        (depth < 0 ? 0.28 : 1),
    )
    ctx.fillRect(u, v, size, size)
    if (p.phase > 0.94) {
      ctx.globalAlpha *= 0.12
      ctx.fillRect(u - size * 1.7, v - size * 1.7, size * 4.4, size * 4.4)
    }
  }
  ctx.globalAlpha = 1 - intro
  ctx.translate(hx, hy)
  ctx.rotate(-pitch * sin(yaw + head))
  ctx.scale(cos(yaw + head), 1)
  ctx.fillStyle = colors[3]
  ctx.strokeStyle = colors[0]
  ctx.beginPath()
  ctx.roundRect(-54, -14, 108, 28, 13)
  ctx.fill()
  ctx.stroke()
  for (const x of [-38, -12, 36]) {
    ctx.beginPath()
    ctx.arc(x, 0, x === -12 ? 8 : 5, 0, tau)
    ctx.stroke()
    ctx.fillStyle = colors[0]
    ctx.fillRect(x - 1, -1, 3, 3)
  }
  ctx.restore()
}
function tick(now: number) {
  frame = 0
  if (!visible || !moving() || document.hidden) return
  if (now - last >= 32) {
    const dt = min(0.06, (now - last) / 1000)
    clock += dt
    last = now
    const ease = 1 - Math.exp(-7 * dt)
    turn += (aim - turn) * ease
    lift += (Number(mode === 3) - lift) * ease
    for (let i = 0; i < 4; i++)
      waves[i] += (Number(i === mode) - waves[i]) * ease
    draw()
  }
  frame = requestAnimationFrame(tick)
}
function wake() {
  if (!moving()) {
    lift = Number(mode === 3)
    waves.forEach((_, i) => (waves[i] = Number(mode === i)))
    turn = 0
    draw()
  } else if (!frame && visible && !document.hidden)
    frame = requestAnimationFrame(tick)
}
buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      mode = i
      buttons.forEach((b, j) => {
        b.setAttribute('aria-pressed', String(j === i))
        document.getElementById('system-' + j)!.hidden = i !== j
      })
      wake()
    }),
)
canvas.onpointermove = (e) => {
  aim = (e.offsetX / canvas.clientWidth - 0.5) * 0.96
}
canvas.onpointerleave = () => {
  aim = 0
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  wake()
}).observe(canvas)
new ResizeObserver(resize).observe(canvas)
new MutationObserver(wake).observe(root, {
  attributes: true,
  attributeFilter: ['data-motion'],
})
document.addEventListener('visibilitychange', wake)
reduced.addEventListener('change', wake)
window.addEventListener('mercury-color', palette)
palette()
resize()
wake()

const gait = document.querySelector<HTMLInputElement>('#gait')!
function walk() {
  const angle = (gait.valueAsNumber * tau) / 100
  gait.nextElementSibling!.textContent = gait.value + '%'
  const hipY = 128 + 4 * cos(2 * angle)
  document
    .querySelector('#stride')!
    .setAttribute('transform', 'translate(0 ' + (hipY - 128) + ')')
  document.querySelectorAll('.leg').forEach((leg, i) => {
    const a = angle + i * PI
    const x = 200 + 40 * cos(a),
      y = 230 - max(0, 28 * sin(a)) + 128 - hipY
    const dx = x - 200,
      dy = y - 128
    const offset = Math.sqrt(max(0, 57 ** 2 / (dx * dx + dy * dy) - 0.25))
    const kx = 200 + dx / 2 + dy * offset,
      ky = 128 + dy / 2 - dx * offset
    leg.children[0].setAttribute('d', `M200 128L${kx} ${ky}L${x} ${y}h23`)
    for (const [j, u, v] of [
      [2, kx, ky],
      [3, x, y],
    ]) {
      leg.children[j].setAttribute('cx', String(u))
      leg.children[j].setAttribute('cy', String(v))
    }
  })
}
gait.oninput = walk
walk()
const offset = document.querySelector<HTMLInputElement>('#offset')!
function steer() {
  const d = offset.valueAsNumber
  offset.nextElementSibling!.textContent =
    abs(d) < 5 ? 'Ahead' : d > 0 ? 'Right' : 'Left'
  document
    .querySelector('#line')!
    .setAttribute('d', `M200 255 Q200 180 ${200 + d} 108 T${200 + d * 1.25} 10`)
  document
    .querySelector('#steer')!
    .setAttribute('transform', `rotate(${d * 0.37} 200 212)`)
  document
    .querySelectorAll('#sensors rect')
    .forEach((s, i) =>
      s.setAttribute(
        'fill',
        abs(i * 18 - 135 - d) < 15 ? 'var(--accent)' : 'var(--muted)',
      ),
    )
}
offset.oninput = steer
steer()
export {}
