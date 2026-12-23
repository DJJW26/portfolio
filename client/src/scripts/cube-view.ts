import {
  createCube,
  dot,
  faces,
  letters,
  moves,
  normal,
  positions,
  rotate,
  turn,
  unit,
} from './cube-model'
import type { Cube, Turn, Vec } from './cube-model'

type Point = [number, number]
type Panel = { pos: Vec; normal: Vec; corners: Point[] }
const paint: Record<string, string> = {
  F: '#44e2bb',
  R: '#ff902e',
  U: '#ffdc42',
  D: '#f3f5ff',
  B: '#457cfa',
  L: '#ff585f',
}
const key = (v: Vec) => v[0] * 9 + v[1] * 3 + v[2]
const slot = (p: Vec, n: Vec) => key(p) * 32 + key(n)
const inside = ([x, y]: Point, corners: Point[]) => {
  let hit = false
  for (let i = 0; i < 4; i++) {
    const [a, b] = corners[i],
      [c, d] = corners[(i + 1) % 4]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
  }
  return hit
}

export function cubeView(
  canvas: HTMLCanvasElement,
  play: (move: Turn) => void,
) {
  const ctx = canvas.getContext('2d')!
  const initialYaw = 0.64,
    initialPitch = 0.47
  let yaw = initialYaw,
    pitch = initialPitch
  let right: Vec, up: Vec, eye: Vec
  let side = 0
  const panels: Panel[] = []
  let shown = createCube()
  let queue: Turn[] = []
  let frame = 0,
    started = 0
  let solving = false,
    twist = false

  function draw(progress = 0) {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch)
    right = [cy, 0, -sy]
    up = [-sy * sp, cp, -cy * sp]
    eye = [sy * cp, sp, cy * cp]
    const moving = queue[0]
    const [axis, layer, sign] = moves[moving?.letter ?? 'R']
    const angle = moving ? (progress * moving.amount * sign * Math.PI) / 2 : 0
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const colors = new Map(shown.map((t) => [slot(t.pos, t.normal), t.color]))
    const size = canvas.width
    const scale = size / 5.35
    ctx.resetTransform()
    ctx.clearRect(0, 0, size, size)
    panels.length = 0

    // Draw far slices before near slices. Within each slice the cubies share
    // the same axes, so their center depth gives the correct occlusion order.
    const pieces = positions
      .map((pos) => {
        const turning = moving && pos[axis] === layer
        const center = turning ? rotate(pos, axis, c, s) : pos
        return { pos, center, turning, depth: dot(eye, center) }
      })
      .sort(
        (a, b) =>
          (moving && (a.pos[axis] - b.pos[axis]) * eye[axis]) ||
          a.depth - b.depth,
      )
    for (const { pos, center, turning } of pieces) {
      const orient = (v: Vec) => (turning ? rotate(v, axis, c, s) : v)
      for (const face of faces) {
        const n = normal(face),
          world = orient(n)
        if (dot(eye, world) < 0.001) continue
        const color = colors.get(slot(pos, n))
        if (!color && !moving) continue
        // Map a unit square directly onto the projected 3D face.
        const horizontal = orient(n[0] ? unit(2, -n[0]) : unit(0, n[2] || 1))
        const vertical = orient(n[1] ? unit(2, n[1]) : unit(1, -1))
        const ax = dot(right, horizontal),
          ay = -dot(up, horizontal)
        const bx = dot(right, vertical),
          by = -dot(up, vertical)
        const x = dot(right, center) + dot(right, world) * 0.5
        const y = -dot(up, center) - dot(up, world) * 0.5
        ctx.setTransform(
          ax * scale,
          ay * scale,
          bx * scale,
          by * scale,
          x * scale + size / 2,
          y * scale + size / 2,
        )
        ctx.fillStyle = '#10101b'
        ctx.beginPath()
        ctx.roundRect(-0.505, -0.505, 1.01, 1.01, 0.075)
        ctx.fill()
        if (!color) continue

        ctx.beginPath()
        ctx.roundRect(-0.447, -0.447, 0.894, 0.894, 0.115)
        ctx.fillStyle = paint[color]
        ctx.fill()
        const light = ctx.createLinearGradient(-0.3, -0.5, 0.15, 0.46)
        light.addColorStop(0, '#ffffff48')
        light.addColorStop(0.44, '#ffffff05')
        light.addColorStop(1, '#06042032')
        ctx.fillStyle = light
        ctx.fill()
        ctx.strokeStyle = '#ffffff66'
        ctx.lineWidth = 0.016
        ctx.stroke()
        if (dot(pos, pos) === 1) {
          ctx.fillStyle = '#0b0a21c9'
          ctx.font = '600 .37px system-ui'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(face, 0, 0.015)
        }
        if (!moving) {
          const point = (a: number, b: number): Point => [
            x + ax * a + bx * b,
            y + ay * a + by * b,
          ]
          panels.push({
            pos,
            normal: n,
            corners: [
              point(-0.5, -0.5),
              point(0.5, -0.5),
              point(0.5, 0.5),
              point(-0.5, 0.5),
            ],
          })
        }
      }
    }
  }

  function animate(now: number) {
    const duration = solving
      ? Math.min(85, 1450 / queue.length)
      : Math.max(46, 175 / queue.length)
    const t = Math.min(1, Math.max(0, (now - started) / duration))
    if (t >= 1 || document.documentElement.dataset.motion === 'off') {
      turn(shown, queue.shift()!)
      started = now
      if (!queue.length) {
        frame = 0
        solving = false
        draw()
        return
      }
      draw()
    } else draw(t * t * (3 - 2 * t))
    frame = requestAnimationFrame(animate)
  }

  function sync(state: Cube) {
    cancelAnimationFrame(frame)
    frame = 0
    queue = []
    solving = false
    shown = state.map((tile) => ({ ...tile }))
    draw()
  }

  function enqueue(sequence: Turn[], final: Cube, auto = false) {
    if (document.documentElement.dataset.motion === 'off' || (!auto && solving))
      return sync(final)
    solving = auto
    queue.push(...sequence)
    // Bound latency during fast typing or a very long automatic solve.
    const limit = auto ? 32 : 5
    while (queue.length > limit) turn(shown, queue.shift()!)
    if (!frame && queue.length) {
      started = performance.now()
      frame = requestAnimationFrame(animate)
    }
  }

  function resize() {
    side = canvas.getBoundingClientRect().width
    if (!side) return
    canvas.width = canvas.height = Math.min(
      900,
      Math.round(side * Math.min(devicePixelRatio, 2)),
    )
    if (!frame) draw()
  }
  resize()
  new ResizeObserver(resize).observe(canvas)

  let orbitFrame = 0
  function orbit(dx: number, dy: number) {
    yaw -= dx
    pitch = Math.min(1.56, Math.max(-1.56, pitch + dy))
    if (!frame && !orbitFrame) {
      orbitFrame = requestAnimationFrame(() => {
        orbitFrame = 0
        if (!frame) draw()
      })
    }
  }
  function swipe(panel: Panel, dx: number, dy: number) {
    // Match the screen swipe to the projected tangent of each legal turn.
    let best = 0,
      chosen: Turn | undefined
    for (const letter of letters) {
      const [axis, layer, sign] = moves[letter]
      if (panel.pos[axis] !== layer || panel.normal[axis]) continue
      const tangent = rotate(panel.normal, axis, 0, sign)
      const x = dot(right, tangent),
        y = -dot(up, tangent)
      const score = (x * dx + y * dy) / Math.max(0.12, Math.hypot(x, y))
      if (Math.abs(score) > best) {
        best = Math.abs(score)
        chosen = { letter, amount: Math.sign(score) }
      }
    }
    if (chosen) play(chosen)
  }
  let drag: { id: number; x: number; y: number; panel?: Panel } | undefined
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag) return
    const rect = canvas.getBoundingClientRect()
    const at: Point = [
      ((e.clientX - rect.left) / side - 0.5) * 5.35,
      ((e.clientY - rect.top) / side - 0.5) * 5.35,
    ]
    const panel =
      twist && !frame ? panels.find((p) => inside(at, p.corners)) : undefined
    if (twist && frame) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, panel }
    canvas.setPointerCapture(e.pointerId)
    canvas.focus({ preventScroll: true })
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (drag.panel) {
      if (Math.hypot(dx, dy) < Math.max(12, side * 0.055)) return
      swipe(drag.panel, dx, dy)
      drag = undefined
    } else {
      orbit((dx * 4) / side, (dy * 4) / side)
      drag.x = e.clientX
      drag.y = e.clientY
    }
  })
  canvas.addEventListener('lostpointercapture', (e) => {
    if (drag?.id === e.pointerId) drag = undefined
  })
  canvas.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key))
      return
    e.preventDefault()
    orbit(
      e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0,
      e.key === 'ArrowUp' ? -0.25 : e.key === 'ArrowDown' ? 0.25 : 0,
    )
  })
  return {
    sync,
    enqueue,
    mode(turning: boolean) {
      twist = turning
      canvas.dataset.twist = String(twist)
    },
    reset() {
      yaw = initialYaw
      pitch = initialPitch
      if (!frame) draw()
    },
  }
}
