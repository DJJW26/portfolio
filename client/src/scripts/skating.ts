const root = document.querySelector<HTMLElement>('#skating')!
const canvas = root.querySelector('canvas')!
const c = canvas.getContext('2d')!
const go = root.querySelector<HTMLButtonElement>('[data-go]')!
const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!
const status = root.querySelector<HTMLElement>('[role=status]')!
const metres = root.querySelector<HTMLElement>('[data-metres]')!
const stars = root.querySelector<HTMLElement>('[data-stars]')!
const lives = root.querySelector<HTMLElement>('[data-lives]')!
const mint = '#78ffeb',
  ink = '#100e29',
  violet = '#ae8aff'
const course = [
  15, 40, 56, 80, 97, 113, 136, 155, 174, 199, 216, 234, 256, 274, 290,
]
const runner = 126
let state: 'ready' | 'running' | 'paused' | 'lost' | 'won' = 'ready'
let distance = 0,
  jump = 0,
  score = 0,
  health = 3,
  flash = 0,
  last = 0,
  frame = 0
let next = 0,
  H = 432,
  ground = 360
const skyline = document.createElement('canvas')
const still = () => document.documentElement.dataset.motion === 'off'

function line(
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  width: number,
) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function dot(x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
function resize() {
  const rect = canvas.getBoundingClientRect()
  if (!rect.width) return
  const width = Math.round(rect.width * Math.min(devicePixelRatio, 2))
  const scale = width / 720
  canvas.width = width
  canvas.height = Math.round((rect.height * width) / rect.width)
  H = canvas.height / scale
  ground = H - 72
  c.setTransform(scale, 0, 0, scale, 0, 0)
  // Paint the dusk skyline once per size. Only the foreground scrolls.
  const sky = c.createLinearGradient(0, 0, 0, ground)
  sky.addColorStop(0, '#130e39')
  sky.addColorStop(0.38, '#673999')
  sky.addColorStop(0.7, '#f5809c')
  sky.addColorStop(1, '#fec689')
  c.fillStyle = sky
  c.fillRect(0, 0, 720, H)
  for (let i = 1; i < 72; i++)
    dot(
      (i * 349) % 720,
      (i * i * 19) % Math.floor(ground * 0.46),
      i % 3 === 0 ? 1.5 : 0.8,
      '#f2eaffb0',
    )
  c.save()
  const sunY = ground * 0.53
  c.shadowBlur = 45
  c.shadowColor = '#ff8b75'
  dot(516, sunY, 78, '#ffdf98')
  c.clip()
  c.shadowBlur = 0
  for (let i = 0; i < 7; i++) {
    c.fillStyle = '#f68592'
    c.fillRect(430, sunY + 5 + i * 11, 170, 2 + i * 0.7)
  }
  c.restore()
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 26; i++) {
      const x = i * 32 - 12 + layer * 14,
        y =
          ground -
          92 -
          ((i * 37 + i * i * 17 + layer * 55) % 101) * (layer ? 0.63 : 1)
      const color = layer ? '#201c48' : '#55336b'
      c.fillStyle = color
      c.fillRect(x, y, 34, ground - y)
      if (i % 4 === 1) {
        c.fillRect(x + 9, y - 10, 13, 10)
        line(x + 15, y, x + 15, y - 33, color, 2)
        dot(x + 15, y - 33, 2, '#ff8e8e')
      }
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 3; k++) {
          if ((i * 4 + j * j + 7 * k) % 5 < 2) {
            c.fillStyle = (j + k) % 2 ? '#ffad8e9e' : '#a595ffab'
            c.fillRect(x + 5 + k * 9, y + 8 + j * 12, 4, 5)
          }
        }
    }
  }
  c.fillStyle = '#151432'
  c.fillRect(0, ground - 34, 720, 110)
  const road = c.createLinearGradient(0, ground - 34, 0, H)
  road.addColorStop(0, '#51407a')
  road.addColorStop(1, '#15132c')
  c.fillStyle = road
  c.fillRect(0, ground - 34, 720, 110)
  line(0, ground - 34, 720, ground - 34, violet, 3)
  line(0, ground + 25, 720, ground + 25, mint, 3)
  skyline.width = width
  skyline.height = canvas.height
  skyline.getContext('2d')!.drawImage(canvas, 0, 0)
  draw()
}

function skater(lift: number) {
  c.save()
  c.translate(runner, ground - lift)
  const stride = lift ? -0.55 : Math.sin(distance * 1.15)
  const lean = lift ? 8 : 0
  // Two articulated legs with separate boots, trucks and paired wheels.
  for (const side of [-1, 1]) {
    const foot = side * (15 + stride * 13) - 8
    const knee = side * 12 + 10 + lean
    const ankle = -13 - (lift ? side * 5 : Math.max(0, -side * stride) * 5)
    line(-4, -52, knee, -34, side < 0 ? '#573e95' : violet, 13)
    line(knee, -34, foot, ankle, side < 0 ? '#493773' : '#8674dc', 10)
    line(foot - 4, ankle + 3, foot + 14, ankle + 3, '#f1f4ff', 9)
    for (const wheel of [foot - 3, foot + 12]) {
      dot(wheel, ankle + 9, 5, ink)
      dot(wheel, ankle + 9, 3, mint)
    }
  }
  line(6, -75, 26, -58, '#d48065', 8)
  line(26, -58, 40, -72, '#ffc69e', 7)
  line(-4, -56, 8, -79, mint, 25)
  line(4, -77, -18, -69, '#33bdb4', 11)
  line(-18, -69, -34, -56 - lean, '#ffc69e', 8)
  dot(-34, -56 - lean, 5, ink)
  dot(15, -97, 14, '#ffbe91')
  dot(14, -104, 16, ink)
  line(1, -102, 32, -102, mint, 6)
  line(19, -97, 29, -97, ink, 5)
  line(8, -114, 17, -114, violet, 3)
  c.restore()
}

function draw() {
  c.drawImage(skyline, 0, 0, 720, H)
  c.lineCap = 'round'
  const scroll = still() ? 0 : distance * 32
  for (let i = 0; i < 12; i++) {
    const x = i * 76 - ((scroll * 0.55) % 76)
    line(x, ground - 80, x, ground - 34, ink, 6)
    line(x, ground - 80, x + 76, ground - 80, ink, 5)
    line(x, ground - 61, x + 76, ground - 61, ink, 2)
    line(x, ground - 83, x + 76, ground - 83, '#fcb6d1', 2)
    const roadX = i * 76 - (scroll % 76)
    line(roadX, ground + 49, roadX + 37, ground + 49, '#baa8fc', 4)
  }
  for (const [i, at] of course.entries()) {
    const x = runner + (at - distance) * 32
    if (x < -30 || x > 750) continue
    c.fillStyle = '#ff7149'
    c.beginPath()
    c.moveTo(x - 15, ground)
    c.lineTo(x, ground - 46)
    c.lineTo(x + 15, ground)
    c.fill()
    line(x - 6, ground - 19, x + 6, ground - 19, '#fff0dc', 7)
    line(x - 19, ground - 2, x + 19, ground - 2, '#ff9670', 7)
    if (i >= next) {
      c.beginPath()
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 7 : 16,
          a = (k * Math.PI) / 5 - Math.PI / 2
        c.lineTo(x + r * Math.cos(a), ground - 156 + r * Math.sin(a))
      }
      c.closePath()
      c.fillStyle = '#ffec71'
      c.fill()
    }
  }
  const finish = runner + (300 - distance) * 32
  if (finish < 730)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? ink : '#fff'
        c.fillRect(finish + j * 10, ground - 33 + i * 10, 10, 10)
      }
  const height = jump ? 124 * 4 * jump * (1 - jump) : 0
  c.fillStyle = '#0b052275'
  c.beginPath()
  c.ellipse(runner, ground + 2, 44 - height * 0.13, 7, 0, 0, Math.PI * 2)
  c.fill()
  skater(height)
  if (flash > 0) {
    c.fillStyle = '#f443582d'
    c.fillRect(0, 0, 720, H)
  }
  if (state === 'paused' || state === 'lost' || state === 'won') {
    c.fillStyle = '#110d2ca8'
    c.fillRect(0, 0, 720, H)
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.font = '600 42px system-ui'
    c.fillText(
      state === 'paused' ? 'Paused' : state === 'won' ? 'Finish!' : 'Try again',
      360,
      H / 2,
    )
  }
}
function ui() {
  metres.textContent = String(Math.floor(distance))
  stars.textContent = String(score)
  lives.textContent = String(health)
  go.textContent =
    state === 'running'
      ? 'Jump'
      : state === 'paused'
        ? 'Resume'
        : state === 'ready'
          ? 'Start'
          : 'Play again'
  pause.disabled = state !== 'running'
  status.textContent =
    state === 'ready'
      ? 'Ready to skate?'
      : state === 'paused'
        ? 'Paused.'
        : state === 'won'
          ? 'Finished with ' + score + ' of ' + course.length + ' stars.'
          : state === 'lost'
            ? 'Out of lives at ' + Math.floor(distance) + ' m.'
            : 'Press P to pause.'
}
function run(now: number) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
  last = now
  const prev = Math.floor(distance)
  distance = Math.min(300, distance + dt * (8 + distance * 0.017))
  if (jump > 0) {
    jump += dt / 0.87
    if (jump >= 1) jump = 0
  }
  flash -= dt
  if (next < course.length && distance >= course[next]) {
    next++
    const height = 124 * 4 * jump * (1 - jump)
    if (height < 48) {
      health--
      flash = 0.22
    } else if (height > 91) score++
    if (!health) state = 'lost'
    ui()
  }
  if (distance >= 300) {
    state = 'won'
    ui()
  }
  if (prev !== Math.floor(distance))
    metres.textContent = String(Math.floor(distance))
  draw()
  if (state === 'running') frame = requestAnimationFrame(run)
}
function reset() {
  cancelAnimationFrame(frame)
  state = 'ready'
  health = 3
  distance = score = next = flash = jump = 0
  ui()
  draw()
}
function action() {
  if (state === 'running') {
    if (!jump) jump = 0.001
    return
  }
  if (state !== 'paused') reset()
  state = 'running'
  last = performance.now()
  canvas.focus({ preventScroll: true })
  ui()
  frame = requestAnimationFrame(run)
}
function stop() {
  if (state !== 'running') return
  cancelAnimationFrame(frame)
  state = 'paused'
  ui()
  draw()
}
go.onclick = action
pause.onclick = stop
root.querySelector<HTMLButtonElement>('[data-retry]')!.onclick = reset
canvas.onpointerdown = (e) => {
  if (e.button === 0) action()
}
canvas.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'Space' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!e.repeat) action()
  }
  if (e.key.toLowerCase() === 'p' && !e.repeat) {
    if (state === 'paused') action()
    else stop()
  }
}
window.addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
new IntersectionObserver(
  ([entry]) => {
    if (entry.intersectionRatio < 0.45) stop()
  },
  { threshold: 0.45 },
).observe(canvas)
new ResizeObserver(resize).observe(canvas)
resize()
export {}
