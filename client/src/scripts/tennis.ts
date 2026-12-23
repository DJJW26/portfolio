import { Tennis } from './tennis-model'

const root = document.querySelector<HTMLElement>('#tennis')!
const court = root.querySelector('canvas')!
const serve = root.querySelector<HTMLButtonElement>('[data-serve]')!
const restart = root.querySelector<HTMLButtonElement>('[data-restart]')!
const message = root.querySelector<HTMLElement>('[role=status]')!
const rally = root.querySelector<HTMLElement>('[data-rally]')!
const game = new Tennis()
const bg = document.createElement('canvas')
const ctx = court.getContext('2d')!
let H = 480
let scale = 1
let paused = false
let target = 0
let last = 0
let raf = 0
let direction = 0
const mid = 360
const half = (z: number) => 272 - 111 * z
const X = (x: number, z: number) => mid + half(z) * x
const Y = (z: number) => H * (0.845 - 0.665 * z)
const green = '#77ffde',
  purple = '#c4a2ff'

function background() {
  const b = bg.getContext('2d')!
  b.setTransform(scale, 0, 0, scale, 0, 0)
  const field = b.createLinearGradient(0, 0, 0, H)
  field.addColorStop(0, '#051e26')
  field.addColorStop(0.4, '#125041')
  field.addColorStop(1, '#082e2c')
  b.fillStyle = field
  b.fillRect(0, 0, 720, H)
  function line(
    x: number,
    z: number,
    a: number,
    d: number,
    width = 2,
    stroke = '#d9ffe3ce',
  ) {
    b.strokeStyle = stroke
    b.lineWidth = width
    b.beginPath()
    b.moveTo(X(x, z), Y(z))
    b.lineTo(X(a, d), Y(d))
    b.stroke()
  }
  // Mown grass, sidelines and service boxes. Cache everything stationary.
  for (let i = -3; i < 16; i++) {
    const z = i / 12,
      end = (i + 1) / 12
    b.fillStyle = i % 2 ? '#54c5702b' : '#96e66d2e'
    b.beginPath()
    b.moveTo(X(-1.12, z), Y(z))
    b.lineTo(X(1.12, z), Y(z))
    b.lineTo(X(1.12, end), Y(end))
    b.lineTo(X(-1.12, end), Y(end))
    b.fill()
  }
  for (let i = 0; i < 8500; i++) {
    b.fillStyle = i % 2 ? '#ceffb817' : '#04152b1c'
    b.fillRect(Math.random() * 720, Math.random() * H, 1.2, 1.8)
  }
  for (const x of [-1.12, -1, 1, 1.12]) line(x, 0, x, 1, 2.3)
  for (const z of [0, 1]) line(-1.12, z, 1.12, z, 2.6)
  for (const z of [0.225, 0.775]) line(-1, z, 1, z)
  line(0, 0.225, 0, 0.775)
  line(0, 0, 0, 0.03)
  line(0, 1, 0, 0.97)
  // The tape and mesh cast a shadow just behind the center line.
  const y = Y(0.5),
    left = X(-1.17, 0.5),
    right = X(1.17, 0.5)
  b.fillStyle = '#0319254d'
  b.fillRect(left, y, right - left, 9)
  b.fillStyle = '#03131d9c'
  b.fillRect(left, y - 23, right - left, 23)
  b.fillStyle = '#d5f2ff50'
  for (let x = left; x < right; x += 7) b.fillRect(x, y - 22, 1, 22)
  for (let i = 1; i < 4; i++) b.fillRect(left, y - i * 6, right - left, 1)
  b.fillStyle = '#edfff6'
  b.fillRect(left, y - 24, right - left, 3)
  for (const x of [left, right]) {
    b.fillStyle = '#182029'
    b.fillRect(x - 4, y - 30, 8, 33)
    b.fillStyle = '#b7e5da'
    b.fillRect(x - 4, y - 30, 8, 4)
  }
}

function racket(x: number, z: number, color: string) {
  ctx.save()
  ctx.translate(X(x, z), Y(z))
  const k = 1 - z * 0.37
  ctx.scale(k, k)
  ctx.fillStyle = '#08171f70'
  ctx.beginPath()
  ctx.ellipse(0, 0, 57, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.translate(0, z ? -17 : -24)
  if (z) ctx.rotate(Math.PI)
  ctx.rotate(-0.16)
  ctx.strokeStyle = color
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(-28, 19)
  ctx.lineTo(0, 42)
  ctx.lineTo(28, 19)
  ctx.stroke()
  ctx.fillStyle = '#111925'
  ctx.fillRect(-7, 39, 14, 35)
  ctx.fillStyle = color
  for (let i = 40; i < 75; i += 7) ctx.fillRect(-7, i, 14, 2)
  ctx.beginPath()
  ctx.ellipse(0, 0, 56, 24, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#071720a6'
  ctx.fill()
  ctx.stroke()
  ctx.clip()
  ctx.fillStyle = '#f2fbff83'
  for (let i = -52; i < 55; i += 8) ctx.fillRect(i, -25, 1.6, 50)
  for (let j = -20; j <= 21; j += 7) ctx.fillRect(-56, j, 112, 1.6)
  ctx.restore()
}

function draw() {
  ctx.resetTransform()
  ctx.drawImage(bg, 0, 0)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  racket(game.cpu, 1, purple)
  racket(game.player, 0, green)
  const { x, z, h } =
    game.phase === 'ready' ? { x: game.player, z: 0.04, h: 0.085 } : game.ball
  const depth = (z - 0.04) / 0.92
  const px = X(x, depth),
    py = Y(depth),
    radius = 10 - z * 3
  ctx.fillStyle = '#00120fc2'
  ctx.beginPath()
  ctx.ellipse(px, py, radius, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.translate(px, py - h * (280 - depth * 80))
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#e7ff36'
  ctx.shadowColor = '#dbff37'
  ctx.shadowBlur = 12
  ctx.fill()
  ctx.clip()
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(-radius, -radius, radius * 1.22, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}
function resize() {
  const rect = court.getBoundingClientRect()
  if (!rect.width) return
  bg.width = court.width = Math.min(
    1400,
    Math.round(rect.width * Math.min(devicePixelRatio, 2)),
  )
  scale = court.width / 720
  bg.height = court.height = Math.round(
    (rect.height * court.width) / rect.width,
  )
  H = court.height / scale
  background()
  draw()
}
new ResizeObserver(resize).observe(court)
resize()

function update() {
  const [you, cpu] = game.score()
  root.querySelector('[data-player]')!.textContent = you
  root.querySelector('[data-cpu]')!.textContent = cpu
  rally.textContent = String(game.rally)
  const over = game.phase === 'over',
    playing = game.phase === 'playing'
  serve.textContent = over
    ? 'Play again'
    : paused
      ? 'Resume'
      : playing
        ? 'Pause'
        : 'Serve'
  message.textContent = over
    ? game.winner === 0
      ? 'You won the game!'
      : 'Game to the computer.'
    : paused
      ? 'Paused.'
      : playing
        ? 'Rally in play.'
        : game.phase === 'ready'
          ? 'Your serve.'
          : (game.winner === 0 ? 'Your point.' : 'Computer’s point.') +
            (you === '40' && cpu === '40' ? ' Deuce.' : '')
}
function frame(now: number) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
  last = now
  if (direction)
    target = Math.max(-1, Math.min(1, target + direction * dt * 2.35))
  const old = game.rally
  game.step(dt, target)
  draw()
  if (game.phase === 'playing') {
    if (old !== game.rally) rally.textContent = String(game.rally)
    raf = requestAnimationFrame(frame)
  } else {
    direction = 0
    update()
  }
}
function pause() {
  if (game.phase !== 'playing' || paused) return
  cancelAnimationFrame(raf)
  paused = true
  direction = 0
  update()
}
function action() {
  if (game.phase === 'playing' && !paused) return pause()
  if (game.phase === 'over') game.reset()
  if (!paused) {
    game.serve()
    target = game.player
  }
  paused = false
  court.focus({ preventScroll: true })
  last = performance.now()
  raf = requestAnimationFrame(frame)
  update()
}
serve.onclick = action
restart.onclick = () => {
  cancelAnimationFrame(raf)
  paused = false
  target = direction = 0
  game.reset()
  update()
  draw()
}
function aim(event: PointerEvent) {
  const rect = court.getBoundingClientRect()
  target = Math.max(
    -1,
    Math.min(
      1,
      (((event.clientX - rect.left) / rect.width) * 720 - mid) / half(0),
    ),
  )
}
court.onpointerdown = (event) => {
  if (event.button !== 0) return
  court.setPointerCapture(event.pointerId)
  if (game.phase !== 'playing' || paused) action()
  aim(event)
}
court.onpointermove = (event) => {
  if (
    game.phase === 'playing' &&
    !paused &&
    (event.pointerType === 'mouse' || court.hasPointerCapture(event.pointerId))
  )
    aim(event)
}
court.onkeydown = (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.code === 'Space') {
    event.preventDefault()
    if (!event.repeat) action()
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    direction = event.key === 'ArrowLeft' ? -1 : 1
  }
}
court.onkeyup = (event) => {
  if (event.key.startsWith('Arrow')) direction = 0
}
court.onblur = () => {
  direction = 0
}
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
new IntersectionObserver(
  ([entry]) => {
    if (entry.intersectionRatio < 0.45) pause()
  },
  { threshold: 0.45 },
).observe(court)
