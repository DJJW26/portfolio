// Keep geometry independent of the per-vertex seed so the line strips stay
// continuous. Only the intensity of individual sparks varies along a filament.
type Point = [number, number, number, number]
const tau = 2 * Math.PI
const { sin, cos, exp } = Math
const pulse = (u: number) => exp(-u * u)

// The raised failure leaves its empty socket in the back row. Four fine
// vertical guides connect the contact pads to the corners of the chip.
function execution(i: number, t: number): Point {
  const tile = i < 144 ? Math.floor(i / 9) : 14
  const row = Math.floor(tile / 4),
    col = tile % 4
  const raised = tile === 14
  const x = (row - col) * 0.118
  const y = (row + col - 3) * 0.064 - 0.04
  const z = -(row + col - 3) * 0.049
  const lift = raised ? 0.163 : 0
  if (i >= 154) {
    const u = 0.026 * (2 * t - 1)
    return [
      x + u,
      y +
        lift +
        0.012 +
        (i % 2 ? u : -u) * 0.53 +
        (Math.floor((i - 154) / 2) - 1) * 0.004,
      z + 0.007,
      1.48,
    ]
  }
  if (i >= 150) {
    const a = ((i - 150) * tau) / 4
    return [
      x + 0.079 * cos(a),
      y + lift * t + 0.043 * sin(a),
      z - 0.033 * sin(a),
      0.28 + 0.26 * pulse(8 * (t - 0.58)),
    ]
  }
  const socket = i === 144
  const slice = i < 144 ? i % 9 : i - 145
  const h = socket ? 0 : Math.min(1, slice / (raised ? 8 : 5))
  const radius = socket
    ? 0.085
    : raised
      ? i >= 145
        ? 0.097 - (i - 145) * 0.001
        : 0.099
      : 0.095 - Math.max(0, slice - 5) * 0.019
  const a = tau * t
  const u = cos(a),
    v = sin(a)
  const r = radius / Math.pow((u + v) ** 8 + (u - v) ** 8, 1 / 8)
  const rim = slice === 0 || slice === 5
  return [
    x + r * u,
    y + (socket ? 0 : lift + h * 0.025) + r * v * 0.542,
    z - r * v * 0.415 + h * 0.01,
    socket ? 0.84 : raised ? 1.17 : rim ? 0.91 : 0.33 + 0.12 * cos(a + 1),
  ]
}

const spikes = [
  0.018, 0.036, 0.025, 0.066, 0.093, 0.041, 0.078, 0.149, 0.108, 0.046, 0.066,
  0.093, 0.047, 0.021, 0.031,
]

// A tapered tube turns clockwise toward the faceted head. Its final
// cross-section sits inside the triangle so the join survives rotation.
function stream(i: number, t: number): Point {
  const end = 0.139 * tau
  const c = cos(end),
    s = sin(end)
  if (i < 80) {
    const lane = i / 80
    const a = end + (0.78 + 0.034 * sin(tau * lane)) * tau * (1 - t)
    const b = tau * lane + 2 * t
    const w = 0.024 + 0.02 * t
    const r = 0.277 + w * cos(b)
    return [
      r * cos(a),
      r * sin(a),
      0.061 * sin(b) + 0.041 * cos(a),
      0.47 + 0.29 * sin(b) + 0.28 * pulse(10 * (t - 0.75)),
    ]
  }
  if (i < 112) {
    const lane = (i - 80) / 31
    const edge = t * 3
    const scale = 1 - 0.86 * lane
    const across = (edge < 1 ? 1 - 2 * edge : edge - 2) * 0.092 * scale
    const along =
      0.043 + scale * (edge < 1 ? -0.055 : 0.11 - 0.165 * Math.abs(edge - 2))
    return [
      (0.277 + across) * c + along * s,
      (0.277 + across) * s - along * c,
      0.025 + 0.079 * lane,
      0.64 + 0.31 * cos(tau * lane),
    ]
  }
  if (i < 157) {
    const bar = Math.floor((i - 112) / 3)
    const a = tau * t
    const r = 0.0065 - 0.0015 * ((i - 112) % 3)
    return [
      (bar - 7) * 0.025 + r * cos(a),
      spikes[bar] * sin(a),
      0.049 + 0.01 * cos(a),
      0.59 + 0.43 * pulse((bar - 7) * 0.7),
    ]
  }
  return [
    0.423 * (t - 0.5),
    0.003 * (i - 158),
    0.046,
    0.41 + 0.83 * pulse(26 * (t - 0.79)),
  ]
}

// A central compute stack and four satellite racks. Round the corners of
// each horizontal slice in plan view before projecting to isometric space.
function cloud(i: number, t: number): Point {
  if (i >= 144) {
    const side = i % 2 === 0 ? 1 : -1
    const back = i % 4 < 2 ? 1 : -1
    const offset = (Math.floor((i - 144) / 4) - 1.5) * 0.012
    const x = 0.0955 + 0.172 * t
    return [
      side * x,
      back * x * 0.48 + offset,
      -back * x * 0.44,
      0.68 + 0.76 * pulse(12 * (t - 0.47)),
    ]
  }
  const satellite = Math.floor((i - 48) / 24)
  const core = i < 48
  const side = satellite % 2 === 0 ? 1 : -1
  const back = satellite < 2 ? 1 : -1
  const layer = core ? Math.floor(i / 16) : 0
  const slice = core ? i % 16 : (i - 48) % 24
  const height = core ? 0.118 : 0.063 + 0.021 * side * back
  const radius = core ? 0.191 : 0.117
  const levels = core ? 12 : 18
  const h = Math.min(1, slice / (levels - 1))
  const size =
    radius * (slice >= levels ? 1 - (slice - levels + 1) / (core ? 5 : 7) : 1)
  const a = tau * t
  const x = cos(a),
    y = sin(a)
  const scale = size / Math.pow((x + y) ** 12 + (x - y) ** 12, 1 / 12)
  const rim = slice === 0 || slice === levels - 1
  return [
    (core ? 0 : side * 0.326) + scale * x,
    (core ? (layer - 1) * 0.158 : back * 0.326 * 0.48) +
      height * (h - 0.5) +
      scale * y * 0.48,
    (core ? 0 : -back * 0.326 * 0.44) - scale * y * 0.44 + 0.032 * (h - 0.5),
    rim ? 1.37 : 0.56 + 0.23 * cos(a + 0.8) + 0.19 * cos(4 * a),
  ]
}

export function projectPoint(
  project: number,
  strand: number,
  t: number,
  seed: number,
): Point {
  const p = (project === 0 ? execution : project === 1 ? stream : cloud)(
    strand,
    t,
  )
  p[3] = Math.max(0.2, Math.min(1.5, p[3] * (0.78 + 0.32 * seed)))
  return p
}
