import {
  fieldLink,
  readField,
  sample,
  type Dot as Point,
  type Field,
} from './playground-forms'
import { count, fill, hash, steps, strands } from './forms'

const canvas = document.querySelector('canvas')!
const live = canvas.getContext('2d')!
const root = document.documentElement
const button = (id: string) =>
  document.querySelector<HTMLButtonElement>('#' + id)!
const slider = (id: string) =>
  document.querySelector<HTMLInputElement>('#' + id)!
const hint = document.querySelector('#hint')!
const shape = document.querySelector('#shape')!
const settings = document.querySelector<HTMLElement>('#settings')!
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const { sin, cos, PI, min, max } = Math
const tau = 2 * PI
const formations = ['Organic', 'Trefoil', 'Aperture', 'Spiral', 'Wave']
let index = 0,
  width = 1,
  height = 1,
  scale = 1,
  cy = 0,
  rows = 0,
  drawnRows = 0,
  lastGravity = 0,
  glow = 1,
  quality = '',
  time = 0
let paused = motion.matches,
  exploded = false
function motionOff() {
  try {
    return localStorage.getItem('mercury-motion') === 'off'
  } catch {
    return false
  }
}
paused ||= motionOff()
let accents: string[] = []
let tool = 'pull'
const pointers = new Map<number, Point>()
let kind: Field['kind'] = ''
const speed = slider('speed')
let direction = 1
function reverse(value: boolean) {
  direction = value ? -1 : 1
  button('reverse').setAttribute('aria-pressed', String(value))
}
button('reverse').onclick = () => reverse(direction === 1)
const wells: Point[] = [],
  sketch: Point[] = []
let cursor: Point = { x: 0, y: 0 }
let keyboard = false
const base = new Float32Array(count * 4)
const x = new Float32Array(count),
  y = new Float32Array(count)
const vx = new Float32Array(count),
  vy = new Float32Array(count)
const seed = Float32Array.from({ length: count }, (_, i) => hash(i))
// Fade recycled particles in at the source instead of flashing across the field.
const visibility = new Float32Array(count).fill(1)
const gravity = slider('gravity'),
  particles = slider('particles'),
  light = slider('light')

let limitX = Infinity,
  limitY = Infinity
function constrainWell(well: Point) {
  well.x = max(-limitX, min(limitX, well.x))
  well.y = max(-limitY, min(limitY, well.y))
  return well
}

function resize() {
  width = canvas.clientWidth
  height = canvas.clientHeight
  const ratio = min(
    devicePixelRatio,
    quality === 'performance' ? 1 : quality === 'ultra' ? 2 : 1.5,
  )
  canvas.width = width * ratio
  canvas.height = height * ratio
  live.setTransform(ratio, 0, 0, ratio, 0, 0)
  const top = document.querySelector('.make')!.getBoundingClientRect().bottom
  const bottom = document
    .querySelector('main > footer')!
    .getBoundingClientRect().top
  cy = (top + bottom) / 2
  scale = max(1, min(width * 1.05, (bottom - top) * 1.12))
  // Leave room to tap the core after rotation or opening a wider shared scene.
  const pad = max(22, scale * 0.05)
  limitX = max(0, (width / 2 - pad) / scale)
  limitY = max(0, ((bottom - top) / 2 - pad) / scale)
  wells.forEach(constrainWell)
}

function colors() {
  const css = getComputedStyle(root)
  const read = (key: string) => css.getPropertyValue('--' + key).trim()
  const rgb = (key: string) =>
    [1, 3, 5].map((i) => parseInt(read(key).slice(i, i + 2), 16))
  const a = rgb('accent'),
    b = rgb('metal'),
    ink = rgb('ink')
  accents = Array.from({ length: 32 }, (_, i) => {
    const t = (i % 16) / 15,
      shine = i > 15 ? 0.48 : 0
    return (
      'rgb(' +
      a
        .map((v, k) =>
          Math.round((v + (b[k] - v) * t) * (1 - shine) + ink[k] * shine),
        )
        .join(',') +
      ')'
    )
  })
  glow = Number(read('glow') || 1)
  if (quality !== root.dataset.quality || !width || !rows) {
    quality = root.dataset.quality || 'auto'
    resize()
  }
  particles.value = String(Math.round(Number(read('density') || 1) * 100))
  rows = Math.round(
    (min(
      strands,
      quality === 'performance'
        ? 36
        : quality === 'ultra'
          ? 112
          : width < 660
            ? 52
            : 76,
    ) *
      particles.valueAsNumber) /
      100,
  )
  updateOutputs()
}

// Keep adjacent particles on the same thread. Sampling entire strands,
// evenly distributed across the surface, preserves each silhouette.
function form() {
  shape.textContent = kind || formations[index]
  if (index === 0 || index === 2 || index === 4) {
    fill(index === 0 ? 0 : index === 2 ? 'aperture' : 7, base, 0, strands)
    return
  }
  for (let i = 0; i < count; i++) {
    const lane = Math.floor(i / steps),
      t = (i % steps) / (steps - 1),
      a = t * tau
    const q = lane / strands
    if (index === 1) {
      const r = 0.265 + 0.107 * cos(3 * a) + 0.042 * cos(tau * q + 5 * a)
      base.set(
        [
          r * cos(2 * a),
          r * sin(2 * a),
          0.144 * sin(3 * a) + 0.055 * sin(tau * q + 5 * a),
          0.45 + 0.55 * hash(lane),
        ],
        4 * i,
      )
    } else {
      const phi = 5.6 * Math.pow(t, 0.6) + (tau * (lane % 3)) / 3 + q * 0.86
      const r = 0.032 + 0.367 * t + 0.027 * sin(3 * a + tau * q)
      base.set(
        [
          r * cos(phi),
          r * sin(phi),
          0.1 * cos(phi + 4 * q),
          0.45 + 0.6 * hash(lane),
        ],
        4 * i,
      )
    }
  }
}

const creator = document.querySelector<HTMLDialogElement>('#print')!
// Ease forces and connecting strands independently of the live particle
// buffers. A gesture during a rebuild starts at the current positions.
let settle = 1,
  swirl = 0,
  grip = 0
function draw(snap = false, dt = 1, ctx = live) {
  const exporting = ctx !== live
  const touches = [...pointers.values()]
  const lightAngle = (light.valueAsNumber * PI) / 180
  const lx = cos(lightAngle),
    ly = sin(lightAngle)
  const g = gravity.valueAsNumber * 0.0023
  const angle = time * 0.12,
    c = cos(angle),
    s = sin(angle)
  const radius = min(1.3, max(0.78, scale / 620))
  const orbit = wells.length > 0
  const pulling = tool === 'pull' && touches.length > 0
  if (snap) {
    settle = 1
    swirl = Number(orbit)
    grip = 0
  } else if (!paused && !exporting) {
    settle = min(1, settle + dt / 24)
    swirl += (Number(orbit) - swirl) * (1 - 0.76 ** dt)
    grip += (Number(pulling) - grip) * (1 - 0.74 ** dt)
  }
  const tension = settle * settle * (3 - 2 * settle)
  const spring = 0.032 * tension
  const horizon = max(12 / scale, 0.042)
  const damping = (exploded ? 0.975 - 0.165 * grip : 0.81) ** dt
  const steering = 1 - 0.56 ** dt
  if (!exporting) ctx.clearRect(0, 0, width, height)
  ctx.save()
  ctx.translate(width / 2, cy)
  ctx.globalCompositeOperation =
    root.style.colorScheme === 'light' ? 'source-over' : 'lighter'
  for (let row = 0; row < rows; row++) {
    // Same evenly distributed ordering as the homepage. Density changes
    // retain existing strands and only initialize the newly visible ones.
    const lane = (row * 61) % strands
    const initialize = snap || row >= drawnRows
    const start = lane * steps
    let previousX = 0,
      previousY = 0
    const thread = !orbit && !exploded && !sketch.length
    if (thread || orbit) ctx.beginPath()
    const phase = lane * 0.15 + time * 0.7
    for (let i = start; i < start + steps; i++) {
      const k = seed[i],
        z = base[4 * i + 2],
        t = (i - start) / steps
      const px = base[4 * i],
        py = -base[4 * i + 1]
      let tx = px,
        ty = py
      if (sketch.length) {
        const dot = sketch[Math.floor(k * sketch.length)]
        const jitter = seed[(i + 3) % count]
        const spread =
          kind === 'Sketch'
            ? 0.006 + 0.037 * jitter ** 5
            : (kind === 'Text' ? 0.007 : 0.014) * Math.sqrt(jitter)
        tx = dot.x + spread * cos(i + time)
        ty = dot.y + spread * sin(i + time)
      } else if (index === 4) {
        ty += 0.062 * sin(time + t * 8 + lane * 0.025)
        tx *= 0.88
      } else {
        tx = px * c - py * s + z * 0.19 * sin(time * 0.48)
        ty = px * s + py * c + z * 0.22 * cos(time * 0.65)
        if (index === 0) {
          const roll = 0.36 * sin(z * 6 + time * 0.65)
          const u = tx
          tx = u * cos(roll) - ty * sin(roll)
          ty = u * sin(roll) + ty * cos(roll)
        }
      }
      ty += g * (0.5 + k * 0.7 + z)
      if (!exporting) {
        if (initialize) {
          visibility[i] = 1
          x[i] = tx
          y[i] = ty
          vx[i] = vy[i] = 0
        } else if (paused) {
          if (!exploded) y[i] += (g - lastGravity) * (0.5 + k * 0.7 + z)
        } else {
          let ax = (tx - x[i]) * spring,
            ay = (ty - y[i]) * spring
          if (exploded) {
            // A soft boundary and a little tangential force keep fragments in view.
            ax = -x[i] * 0.00032 - y[i] * direction * 0.00042
            ay = -y[i] * 0.00032 + x[i] * direction * 0.00042 + g * 0.003
          }
          visibility[i] = min(1, visibility[i] + dt * 0.085)
          if (orbit) {
            // Each strand feeds a single well. Summing inverse-square forces
            // used to pin particles between wells or fling them past the core.
            const well = wells[lane % wells.length]
            const dx = well.x - x[i],
              dy = well.y - y[i]
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d < horizon) {
              // A source inside the horizon would be recaptured every frame.
              const inside =
                (well.x - tx) ** 2 + (well.y - ty) ** 2 < (horizon * 1.5) ** 2
              x[i] = inside ? well.x + 0.23 * cos(i) : tx
              y[i] = inside ? well.y + 0.23 * sin(i) : ty
              vx[i] = vy[i] = visibility[i] = 0
              continue
            }
            // Approach quickly from a distance, then accelerate around the
            // rim. Integrate the rotation directly so slower frames stay stable.
            const step = dt * (0.72 + 0.56 * seed[start] + 0.12 * k)
            const turn = (direction * step * 0.016) / (0.079 + d + 2 * d * d)
            const radius = max(0, 1 - step * (0.013 + 0.0028 / d))
            const a = 1 - radius * cos(turn),
              b = radius * sin(turn)
            ax = (a * dx + b * dy) / dt
            ay = (a * dy - b * dx) / dt
          }
          if (pulling)
            for (const cursor of touches) {
              const dx = cursor.x - x[i],
                dy = cursor.y - y[i]
              const force =
                (0.14 * grip) /
                (1 + (touches.length > 1 ? 65 : 14) * (dx * dx + dy * dy)) /
                Math.sqrt(touches.length)
              ax += dx * force
              ay += dy * force
            }
          // Turn toward the well instead of replacing the velocity on contact.
          vx[i] = orbit
            ? vx[i] + (ax - vx[i]) * steering
            : (vx[i] + ax * dt) * damping
          vy[i] = orbit
            ? vy[i] + (ay - vy[i]) * steering
            : (vy[i] + ay * dt) * damping
          x[i] += vx[i] * dt
          y[i] += vy[i] * dt
          if (exploded && !orbit) {
            if (Math.abs(x[i]) > (width * 0.49) / scale && x[i] * vx[i] > 0)
              vx[i] *= -0.85
            if (Math.abs(y[i]) > (height * 0.44) / scale && y[i] * vy[i] > 0)
              vy[i] *= -0.85
          }
        }
      }
      const u = x[i] * scale,
        v = y[i] * scale
      if (orbit && visibility[i] >= 1 && k > 0.48) {
        ctx.moveTo(u, v)
        ctx.lineTo(u - vx[i] * scale * 2.1, v - vy[i] * scale * 2.1)
      }
      if (thread) {
        if (
          !t ||
          Math.abs(u - previousX) + Math.abs(v - previousY) > scale * 0.065
        )
          ctx.moveTo(u, v)
        else ctx.lineTo(u, v)
        previousX = u
        previousY = v
      }
      const shade = Math.round(
        7.5 + 7.45 * sin(5 * (lx * x[i] + ly * y[i]) + z * 3 + time * 0.21),
      )
      const pulse = (0.5 + 0.5 * cos(6.28 * t + phase)) ** 8
      const alpha =
        visibility[i] *
        (1 - 0.24 * swirl) *
        (0.57 + z * 1.1 + 0.4 * pulse) *
        base[4 * i + 3]
      const dust = k > 0.92
      const size = radius * (1.14 + k * k + 1.05 * pulse)
      const spread = dust ? (k - 0.92) * scale * 2 * (1 - swirl) : 0
      const dx = u + spread * cos(i + angle),
        dy = v + spread * sin(i + angle)
      ctx.fillStyle = accents[shade + (k > 0.88 ? 16 : 0)]
      ctx.globalAlpha = min(0.98, alpha * (dust ? 0.6 + 0.36 * swirl : 0.96))
      ctx.fillRect(dx - size / 2, dy - size / 2, size, size)
      if (k > 0.83 && glow) {
        ctx.globalAlpha = alpha * 0.082 * glow
        ctx.fillRect(dx - size * 1.7, dy - size * 1.7, size * 3.4, size * 3.4)
      }
    }
    if (thread || orbit) {
      ctx.lineWidth = 0.84 * radius
      ctx.strokeStyle = accents[Math.floor(seed[start] * 16)]
      ctx.globalAlpha = orbit
        ? swirl * (0.18 + 0.12 * glow)
        : tension * (0.085 + 0.16 * glow)
      ctx.stroke()
    }
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  // Mask the incoming trails at the same radius that captures particles.
  ctx.fillStyle = '#000'
  for (const well of wells) {
    ctx.beginPath()
    ctx.arc(well.x * scale, well.y * scale, horizon * scale, 0, tau)
    ctx.fill()
  }
  if (keyboard && !touches.length) touches.push(cursor)
  ctx.shadowBlur = 0
  if (!exporting && (tool !== 'hole' || keyboard))
    for (const cursor of touches) {
      ctx.strokeStyle = accents[22]
      ctx.lineWidth = 1
      ctx.save()
      ctx.translate(cursor.x * scale, cursor.y * scale)
      ctx.rotate(time * 0.7)
      for (let i = 0; i < 4; i++) {
        ctx.rotate(PI / 2)
        ctx.beginPath()
        ctx.arc(0, 0, 11, 0.18, 1.16)
        ctx.stroke()
        ctx.fillStyle = accents[0]
        ctx.fillRect(13, -1, 2, 2)
      }
      ctx.restore()
    }
  ctx.restore()
  if (exporting) return
  drawnRows = rows
  lastGravity = g
}

function updateOutputs() {
  for (const input of [gravity, particles, light, speed]) {
    const output = document.querySelector<HTMLOutputElement>(
      '#settings output[for=' + input.id + ']',
    )!
    output.value =
      input === speed
        ? input.valueAsNumber / 100 + '×'
        : input.value + (input === light ? '°' : '%')
  }
}
function adjust() {
  updateOutputs()
  if (paused) draw()
}
speed.oninput = gravity.oninput = light.oninput = adjust
particles.oninput = () => {
  slider('density').value = particles.value
  slider('density').dispatchEvent(new Event('input'))
}
button('defaults').onclick = () => {
  reverse(false)
  for (const input of [gravity, particles, light, speed])
    input.value = input.defaultValue
  particles.dispatchEvent(new Event('input'))
  adjust()
}
if (!('showPopover' in HTMLElement.prototype)) {
  settings.hidden = true
  button('adjust').onclick = () => (settings.hidden = !settings.hidden)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') settings.hidden = true
  })
}

const tips: Record<string, string> = {
  pull: 'Drag with one or more fingers to pull particles.',
  hole: 'Tap to add up to 3 holes. Drag to move, tap again to remove.',
  draw: 'Draw a shape. Rebuild returns to the original formation.',
}
function describe() {
  hint.textContent = paused
    ? tool === 'hole'
      ? 'Tap to place a hole. Press Play to start the flow.'
      : 'Motion paused. Press Play to resume.'
    : keyboard
      ? 'Arrow keys move. Space applies the tool.'
      : tips[tool]
}
function pause(value: boolean) {
  paused = value
  button('explode').disabled = paused
  const control = button('pause')
  control.title = paused ? 'Play motion' : 'Pause motion'
  control.setAttribute('aria-label', control.title)
  control
    .querySelector('path')!
    .setAttribute('d', paused ? 'M7 5v14l11-7z' : 'M8 5v14M16 5v14')
  describe()
  if (!paused) animate()
}
function select(id: string) {
  tool = id
  for (const name in tips)
    button(name).setAttribute('aria-pressed', String(tool === name))
  describe()
}
for (const id in tips) button(id).onclick = () => select(id)
function rebuild(step: number, keep = false) {
  settle = 0
  wells.length = 0
  if (!keep) {
    sketch.length = 0
    kind = ''
  }
  exploded = false
  index = (index + step + formations.length) % formations.length
  form()
  select('pull')
  if (paused) draw(true)
}
button('prev').onclick = () => rebuild(-1)
button('next').onclick = () => rebuild(1)
button('rebuild').onclick = () => rebuild(0, !!kind)
button('explode').onclick = () => {
  if (paused) return
  wells.length = 0
  exploded = true
  for (let i = 0; i < count; i++) {
    const a = Math.atan2(y[i], x[i]) + (seed[i] - 0.5) * 2
    const speed = 0.018 + 0.051 * seed[(i + 21) % count]
    vx[i] = 0.24 * vx[i] + cos(a) * speed
    vy[i] = 0.24 * vy[i] + sin(a) * speed
  }
  select('pull')
  hint.textContent = 'Pull the fragments together or press Rebuild.'
}
button('pause').onclick = () => pause(!paused)
motion.onchange = () => {
  if (motion.matches) pause(true)
}

// Defer removal until release so grabbing an existing hole can move it.
const grabs = new Map<number, { well: Point; start: Point; remove: boolean }>()
function placeHole(id: number, first: boolean) {
  if (first) {
    const point = constrainWell({ ...cursor })
    const hit = wells.find(
      (w) => Math.hypot(w.x - point.x, w.y - point.y) <= max(0.055, 22 / scale),
    )
    const well = hit ?? point
    if (!hit) {
      if (wells.length === 3) wells.shift()
      wells.push(well)
      settle = 0
    }
    grabs.set(id, { well, start: { ...cursor }, remove: !!hit })
  }
  const grab = grabs.get(id)
  if (!grab) return
  if (
    grab.remove &&
    Math.hypot(cursor.x - grab.start.x, cursor.y - grab.start.y) * scale > 6
  )
    grab.remove = false
  if (!grab.remove) constrainWell(Object.assign(grab.well, cursor))
  if (paused) draw()
}
function releaseHole(id: number, tap: boolean) {
  const grab = grabs.get(id)
  grabs.delete(id)
  pointers.delete(id)
  if (tap && grab?.remove) {
    const i = wells.indexOf(grab.well)
    if (i >= 0) wells.splice(i, 1)
    if (!wells.length) settle = 0
  }
  if (paused && grab) draw()
}
function apply(first: boolean, previous?: Point, id = -2) {
  if (tool === 'hole') return placeHole(id, first)
  if (paused) return
  if (tool === 'draw') {
    if (first && pointers.size === 1) {
      settle = 0
      kind = 'Sketch'
      sketch.length = wells.length = 0
      exploded = false
      shape.textContent = 'Sketch'
    }
    const last = previous || cursor
    const n = max(
      1,
      Math.ceil((Math.hypot(cursor.x - last.x, cursor.y - last.y) * scale) / 2),
    )
    for (let j = 1; j <= n; j++)
      sketch.push({
        x: last.x + ((cursor.x - last.x) * j) / n,
        y: last.y + ((cursor.y - last.y) * j) / n,
      })
    if (sketch.length > 4096) sketch.splice(0, sketch.length - 4096)
  }
}
function move(e: PointerEvent) {
  const previous = pointers.get(e.pointerId)
  cursor = { x: (e.clientX - width / 2) / scale, y: (e.clientY - cy) / scale }
  pointers.set(e.pointerId, cursor)
  apply(!previous, previous, e.pointerId)
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || pointers.size >= 10) return
  keyboard = false
  canvas.setPointerCapture(e.pointerId)
  move(e)
}
canvas.onpointermove = (e) => {
  if (pointers.has(e.pointerId)) move(e)
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e: PointerEvent) => {
      // A fast swipe can end before the browser dispatches a pointermove.
      if (e.type === 'pointerup' && tool === 'hole' && grabs.has(e.pointerId))
        move(e)
      releaseHole(e.pointerId, e.type === 'pointerup')
    }
canvas.onfocus = () => {
  keyboard = canvas.matches(':focus-visible')
  describe()
}
canvas.onblur = () => {
  keyboard = false
  // Touch focus can change mid-drag. Pointer capture owns touch cleanup.
  grabs.delete(-2)
  pointers.delete(-2)
  describe()
}
canvas.onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key))
    return
  e.preventDefault()
  keyboard = true
  describe()
  if (e.key === ' ') {
    if (!e.repeat) {
      pointers.set(-2, cursor)
      apply(true)
    }
    return
  }
  const previous = { ...cursor }
  const d = 14 / scale
  const dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0
  const dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0
  cursor.x = max(
    (-width * 0.48) / scale,
    min((width * 0.48) / scale, cursor.x + dx),
  )
  cursor.y = max(
    (-height * 0.42) / scale,
    min((height * 0.42) / scale, cursor.y + dy),
  )
  if (tool === 'hole') constrainWell(cursor)
  if (pointers.has(-2)) apply(false, previous)
  else if (paused) draw()
}
canvas.onkeyup = (e) => {
  if (e.key === ' ') releaseHole(-2, true)
}

let frame = 0,
  last = 0
function animate() {
  if (frame || paused || creator.open || document.hidden) return
  frame = requestAnimationFrame((now) => {
    frame = 0
    if (paused || creator.open || document.hidden) return
    const delta = now - last
    if (delta >= (quality === 'performance' ? 31 : 15)) {
      const elapsed = (min(2, delta * 0.06) * speed.valueAsNumber) / 100
      last = now
      time += (direction * elapsed) / 60
      // Keep the damped spring stable even at 2× speed in performance mode.
      draw(false, min(2, elapsed))
    }
    animate()
  })
}
document.addEventListener('visibilitychange', animate)
window.addEventListener('resize', () => {
  if (creator.open) return
  resize()
  colors()
  draw()
})
window.addEventListener('mercury-color', () => {
  colors()
  if (paused) draw()
})
function create(dots: Point[], label: Field['kind']) {
  if (!dots.length) {
    hint.textContent = 'No visible particles. Try a different image or text.'
    return
  }
  rebuild(0)
  kind = label
  sketch.push(...dots)
  shape.textContent = label
  if (paused) draw(true)
  if (kind === 'Image')
    hint.textContent =
      'Image stays local. Copy link shares its particle pattern.'
}
const editor = document.querySelector<HTMLDialogElement>('#lettering')!
const words = slider('words')
button('text').onclick = () => {
  editor.showModal()
  words.select()
}
words.oninput = () => words.setCustomValidity('')
document.querySelector<HTMLFormElement>('#type-form')!.onsubmit = (e) => {
  e.preventDefault()
  const value = words.value.trim()
  if (!value) {
    words.setCustomValidity('Enter a word or symbol.')
    words.reportValidity()
    return
  }
  editor.close()
  create(sample(value), 'Text')
}
const file = slider('image-file')
button('image').onclick = () => file.click()
file.onchange = async () => {
  const source = file.files?.[0]
  file.value = ''
  if (!source) return
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(source.type) ||
    source.size > 16 * 1024 * 1024
  ) {
    hint.textContent = 'Choose a PNG, JPEG or WebP up to 16 MB.'
    return
  }
  button('image').disabled = true
  try {
    const bitmap = await createImageBitmap(source)
    try {
      create(sample(bitmap), 'Image')
    } finally {
      bitmap.close()
    }
  } catch {
    hint.textContent = 'Could not read this image. Try a PNG, JPEG or WebP.'
  } finally {
    button('image').disabled = false
  }
}
const linkDialog = document.querySelector<HTMLDialogElement>('#link-dialog')!
for (const el of [editor, linkDialog])
  el.querySelector<HTMLButtonElement>('.close')!.onclick = () => el.close()
button('copy-link').onclick = async () => {
  const url = fieldLink({
    index,
    gravity: gravity.valueAsNumber,
    light: light.valueAsNumber,
    speed: speed.valueAsNumber * direction,
    paused,
    time,
    kind,
    wells,
    dots: sketch,
  })
  try {
    await navigator.clipboard.writeText(url)
    hint.textContent =
      kind === 'Image'
        ? 'Link copied with sampled points. The image stays local.'
        : 'Link copied with formation, colors and motion settings.'
  } catch {
    const field = slider('creation-url')
    field.value = url
    linkDialog.showModal()
    field.select()
  }
}
function restore() {
  const field = readField(location.hash)
  if (!field) return
  index = field.index
  time = field.time
  wells.length = sketch.length = 0
  wells.push(...field.wells.map(constrainWell))
  sketch.push(...field.dots)
  kind = field.kind
  gravity.value = String(field.gravity)
  light.value = String(field.light)
  speed.value = String(Math.abs(field.speed))
  reverse(field.speed < 0)
  paused = field.paused || motion.matches || motionOff()
  exploded = false
}
restore()
colors()
form()
draw(true)
canvas.dataset.ready = ''
pause(paused)
window.addEventListener('hashchange', () => {
  restore()
  updateOutputs()
  form()
  settle = 0
  draw(paused)
  pause(paused)
})

// Repaint the same particle positions in the requested pixel grid. Only the
// open dialog allocates an export surface, and no image leaves this device.
const proof = document.querySelector<HTMLCanvasElement>('#proof')!
const zoom = slider('zoom')
const formats = [
  [1080, 1920],
  [2560, 1440],
  [1600, 1600],
]
const format = [...creator.querySelectorAll<HTMLInputElement>('[name=format]')]
const save = button('save-image')
const note = creator.querySelector('#export-note')!
let previewFrame = 0
let hasChosen = false
function paint() {
  cancelAnimationFrame(previewFrame)
  previewFrame = 0
  const [w, h] = formats[format.findIndex((el) => el.checked)]
  if (proof.width !== w || proof.height !== h) {
    proof.width = w
    proof.height = h
  }
  const ctx = proof.getContext('2d')!
  const css = getComputedStyle(root)
  const bg = css.getPropertyValue('--frame').trim()
  const light = css.getPropertyValue('--metal').trim()
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const aura = ctx.createRadialGradient(
    w / 2,
    h * 0.48,
    0,
    w / 2,
    h * 0.48,
    min(w, h) * 0.78,
  )
  aura.addColorStop(0, light)
  aura.addColorStop(1, bg)
  ctx.save()
  ctx.globalAlpha = 0.1 * glow
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
  ctx.translate(w / 2, h / 2)
  const ratio = (min(w, h) * zoom.valueAsNumber * 0.01) / scale
  ctx.scale(ratio, ratio)
  ctx.translate(-width / 2, -cy)
  draw(false, 0, ctx)
  ctx.restore()
  creator.querySelector('#dimensions')!.textContent =
    w + ' × ' + h + ' px · ' + zoom.value + '%'
  note.textContent = ''
}
button('wallpaper').onclick = () => {
  if (!hasChosen) format[width > height ? 1 : 0].checked = true
  creator.showModal()
  paint()
}
format.forEach(
  (el) =>
    (el.onchange = () => {
      hasChosen = true
      paint()
    }),
)
zoom.oninput = () => {
  if (!previewFrame) previewFrame = requestAnimationFrame(paint)
}
button('dismiss').onclick = () => creator.close()
creator.onclose = () => {
  cancelAnimationFrame(previewFrame)
  previewFrame = 0
  proof.width = proof.height = 1
  if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
    resize()
    colors()
    draw()
  }
  last = performance.now()
  animate()
}
save.onclick = () => {
  if (previewFrame) paint()
  save.disabled = true
  note.textContent = 'Preparing PNG…'
  const file =
    'divij-' +
    shape.textContent!.toLowerCase() +
    '-' +
    proof.width +
    'x' +
    proof.height +
    '.png'
  proof.toBlob((blob) => {
    save.disabled = false
    if (!blob) {
      note.textContent = 'Could not export this size. Try another format.'
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = file
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    note.textContent = 'PNG ready. Check your downloads.'
  }, 'image/png')
}
