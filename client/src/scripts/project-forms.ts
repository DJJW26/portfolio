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
  if (i < 48) {
    const lane = i / 48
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
  // Paired curved links lead from the waveform or replay loop to each
  // hollow socket. The inner light pulses as a packet reaches the node.
  if (i < 80) {
    const side = i < 64 ? -1 : 1
    const tilt = i % 16 < 8 ? -1 : 1
    const part = i % 8
    if (part < 2) {
      const bend = t * t * (3 - 2 * t)
      const x = side > 0 ? 0.207 : 0.27
      const y = side > 0 ? 0 : 0.04
      return [
        side * (x + (0.41 - x) * t),
        tilt * (y + (0.153 - y) * bend + part * 0.007),
        0.024 * sin(Math.PI * t) + (side > 0 ? 0.046 * (1 - t) : 0),
        0.71,
      ]
    }
    const a = tau * t
    const r = part < 4 ? 0.041 - 0.005 * (part - 2) : 0.015 - 0.003 * (part - 4)
    return [
      side * 0.45 + r * cos(a),
      tilt * 0.157 + r * sin(a),
      part < 4 ? 0 : 0.012,
      part < 4 ? 0.74 : 0.31,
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

// The rehearsal lot has two banks of ten bays. Slot 7 is marked for the
// reservation, as in the booking demo. Give each vehicle seven contours so
// its windscreen and roof stay legible even on a low-density particle pass.
const vehicles = [1, 3, 4, 5, 7, 8, 9, 11, 12, 14, 16, 18, 19, 20]
function parking(i: number, t: number): Point {
  const slot = i < 20 ? i : i < 118 ? vehicles[Math.floor((i - 20) / 7)] - 1 : 6
  const side = slot < 10 ? 1 : -1
  const x = ((slot % 10) - 4.5) * 0.085
  const y = side * 0.185
  const a = tau * t
  if (i >= 132) {
    // A suspended location pin with an open central ring.
    const slice = i - 132
    const ring = slice >= 21
    const r = ring ? 0.034 - (slice - 21) * 0.001 : 0.089 - slice * 0.002
    const drop = ring ? 0 : Math.max(0, -sin(a))
    return [
      x - y * 0.22 + r * cos(a) * (1 - 0.5 * drop),
      x * 0.19 + y * 0.78 + 0.127 + r * (sin(a) - 0.67 * drop ** 5),
      -y * 0.17 + 0.064 + slice * 0.001,
      ring ? 0.65 : slice < 2 ? 1.3 : 0.45,
    ]
  }
  let u = x,
    v = y,
    h = 0,
    light = 0.86
  if (i < 20) {
    const across = Math.max(-1, Math.min(1, (t - 0.5) * 10))
    u += across * 0.039
    v += side * (0.102 - 0.5 * Math.max(0, Math.abs(t - 0.5) - 0.1))
  } else if (i < 118) {
    const slice = (i - 20) % 7
    // Trace the chassis, then the windscreen and rear glass.
    const dx = cos(a),
      dy = sin(a)
    const bevel = (dx ** 6 + dy ** 6) ** (-1 / 6)
    if (slice < 3) {
      u += dx * bevel * (0.029 + slice * 0.001)
      v += side * dy * bevel * 0.078
      h = 0.004 + 0.004 * slice
      light = slice === 2 ? 0.77 : 0.36
    } else {
      const front = slice >= 5 ? 1 : -1
      const edge = slice % 2
      u += dx * bevel * (0.024 - 0.003 * edge)
      v +=
        side *
        front *
        (0.038 + (0.01 - 0.003 * edge) * dy * bevel - dx * dx * 0.005)
      h = 0.015
      light = 0.37
    }
  } else if (i < 130) {
    u = (i - 123.5) * 0.072 + 0.039 * (t - 0.5)
    v = 0
    light = 0.24
  } else {
    u = 0.85 * (t - 0.5)
    v = (i === 130 ? -1 : 1) * 0.301
    light = 0.62
  }
  return [u - v * 0.22, u * 0.19 + v * 0.78 + h - 0.026, -v * 0.17 + h, light]
}

const projects = [execution, stream, cloud, parking]

export function projectPoint(
  project: number,
  strand: number,
  t: number,
  seed: number,
): Point {
  const p = projects[project](strand, t)
  p[3] = Math.max(0.2, Math.min(1.5, p[3] * (0.78 + 0.32 * seed)))
  return p
}
