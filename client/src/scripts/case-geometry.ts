import { projectPoint } from './project-forms'

type XY = [number, number]
type Stroke = (
  points: XY[],
  tone: 'accent' | 'metal' | 'ink',
  energy: number,
  head?: number,
) => void
type Scene = (
  time: number,
  x: number,
  y: number,
  touch: number,
  line: Stroke,
) => void
const { sin, cos, exp, abs, floor } = Math
const bell = (x: number) => exp(-x * x)
const cycle = (x: number) => x - floor(x)

// Each partial has its own phase. The pointer moves the focus of the envelope
// along the recording, with vertical distance controlling the pitch.
function voice(still: boolean): Scene {
  const count = still ? 22 : 62
  const samples = still ? 81 : 151
  return (time, px, py, touch, line) => {
    for (let i = 0; i <= count; i++) {
      const lane = i / count
      const phase = lane * 5 + 0.6 * sin(time * 0.8)
      const points: XY[] = []
      for (let j = 0; j < samples; j++) {
        const x = (j / (samples - 1)) * 2 - 1
        const focus = touch * bell((x - px) * 4)
        const gain = (1 - x * x) * (150 + 55 * cos(8 * x + time) + 87 * focus)
        const pitch = 12 + py * touch * 3
        const wave =
          sin(pitch * x - time * 1.6 + phase) * 0.72 +
          0.26 * sin(x * 24 + phase * 0.32 + time) +
          0.15 * sin(6 * x + phase * 2 - time * 0.5)
        points.push([x * 471, gain * wave + 30 * (lane - 0.5) * cos(6 * x)])
      }
      line(
        points,
        i === 0 || i === count ? 'ink' : lane < 0.55 ? 'accent' : 'metal',
        i % 10 === 0 ? 0.94 : 0.42,
        cycle(time * 0.22 + lane * 0.28),
      )
    }
    for (let i = -46; i <= 46; i++) {
      const h =
        4 +
        44 * bell(i / 25) * abs(sin(i * 0.44 + time * 2) * cos(i * 0.17 - time))
      line(
        [
          [i * 10, -h],
          [i * 10, h],
        ],
        'ink',
        0.5,
      )
    }
  }
}

const city: Scene = (time, px, py, touch, line) => {
  const iso = (x: number, y: number, h = 0): XY => [
    (x - y) * 62 + h * px * 0.1 * touch,
    (x + y - 7) * 31 + 70 - h * (1 + 0.08 * touch * py),
  ]
  for (let i = 0; i <= 7; i++) {
    line([iso(i, 0), iso(i, 7)], 'metal', 0.68, cycle(time * 0.15 + i * 0.26))
    line([iso(0, i), iso(7, i)], 'accent', 0.65, cycle(time * 0.12 - i * 0.32))
  }
  // Cut low parking bays into the city blocks. The skyline changes slowly,
  // rising under the pointer, while moving lights trace the streets.
  for (let x = 0; x < 7; x++)
    for (let y = 0; y < 7; y++) {
      const a = x + 0.5,
        b = y + 0.5
      const [u, v] = iso(a, b)
      const seed = x * 57 + y * 97
      const near =
        touch * bell((u - px * 500) / 105) * bell((v - py * 400) / 145)
      const floors =
        2 +
        floor(
          16 *
            bell((a - 3.3) / 2.5) *
            bell((b - 3.1) / 2.8) *
            (0.7 + 0.42 * cos(seed)),
        )
      if (x + y > 8 || (x + y) % 5 === 0) {
        for (let i = -1; i <= 1; i++) {
          const occupied = sin(seed + i * 7 + 0.52 * time)
          line(
            [iso(a + i * 0.24, b - 0.28), iso(a + i * 0.24, b + 0.28)],
            'accent',
            0.4 + 0.33 * occupied,
          )
        }
        continue
      }
      const height = floors * (12 + 3 * sin(time * 0.6 + seed)) + near * 45
      const corners = [
        [a - 0.36, b - 0.36],
        [a + 0.36, b - 0.36],
        [a + 0.36, b + 0.36],
        [a - 0.36, b + 0.36],
      ]
      for (const [cx, cy] of corners)
        line([iso(cx, cy), iso(cx, cy, height)], 'metal', 0.52)
      for (let f = 1; f <= floors; f++) {
        const h = (height * f) / floors
        const loop = corners.map(([cx, cy]) => iso(cx, cy, h))
        if (f === floors) line([...loop, loop[0]], 'ink', 0.94)
        else
          line(
            loop.slice(1),
            sin(seed + f) > 0.4 ? 'accent' : 'metal',
            0.53 + 0.2 * sin(seed + f * 3 + time),
          )
      }
      if (floors > 11)
        line([iso(a, b, height), iso(a, b, height + 39)], 'accent', 1, 0.99)
    }
}

export function illustration(slug: string, still = false): Scene {
  if (slug === 'speech-evaluation') return voice(still)
  if (slug === 'parking-lot') return city
  const kind = slug === 'flakefinder' ? 0 : slug === 'hookline' ? 1 : 2
  // Cache the landing page's three signatures once. Deform their filaments
  // in depth, preserving the silhouette for the shared transition.
  const curves = Array.from({ length: 160 }, (_, i) => {
    const steps = still ? 24 : kind === 1 && i < 80 ? 142 : 52
    return Array.from({ length: steps + 1 }, (_, j) =>
      projectPoint(kind, i, j / steps, 0.6),
    )
  })
  return (time, px, py, touch, line) => {
    const turn = 0.07 * sin(0.65 * time) + 0.25 * px * touch
    const tilt = 0.05 * cos(0.75 * time) + 0.19 * py * touch
    const replay = cycle(0.32 * time + 0.42 + px * 0.23 * touch)
    const glitch = Math.pow(Math.max(0, sin(time * 2.3)), 30)
    curves.forEach((curve, i) => {
      if (still && kind === 1 && i < 112 && i % 2) return
      const chip = (i >= 126 && i < 135) || i >= 145
      const lift = 0.023 * sin(time * 1.9) + touch * 0.048
      const offset =
        kind === 2
          ? 0.021 *
            sin(time * 1.24 + (i < 48 ? floor(i / 16) : floor(i / 24)) * 1.7)
          : 0
      const points: XY[] = []
      for (let j = 0; j < curve.length; j++) {
        const [x, y, z] = curve[j]
        const t = j / (curve.length - 1)
        let u = x + z * turn,
          v = y + z * tilt
        if (kind === 0) {
          v += 0.009 * sin(time * 1.7 + x * 9 - y * 8)
          if (chip) {
            v += lift * (i >= 150 && i < 154 ? t : 1)
            u += glitch * 0.022 * sin(floor(y * 90) * 18 + time * 13)
          } else
            v +=
              touch * 0.04 * bell((u - px * 0.5) * 9) * bell((v + py * 0.4) * 9)
        } else if (kind === 1) {
          if (i < 80) {
            const shock =
              0.03 * bell(10 * (t - replay)) * sin(53 * t + time * 4 + i * 0.21)
            u += shock * cos(i * 2)
            v += shock * sin(i * 2)
          } else if (i >= 112 && i < 157)
            v *=
              0.83 + 0.42 * sin(floor((i - 112) / 3) + time * 3) + 0.44 * touch
        } else {
          v += i < 144 ? offset : 0.04 * sin(t * Math.PI) * cos(time + (i % 4))
        }
        points.push([u * 1000, -v * 1000 + (kind === 0 ? 34 : 0)])
      }
      if (kind === 0)
        line(
          points,
          i >= 154 ? 'ink' : chip ? 'accent' : 'metal',
          chip ? 1.08 : curve[0][3] * 0.88,
          i >= 150 && i < 154 ? cycle(time * 0.58) : undefined,
        )
      if (kind === 1)
        line(
          points,
          i < 80
            ? i % 5 < 2
              ? 'metal'
              : 'accent'
            : i < 112
              ? 'accent'
              : 'ink',
          i < 80 ? 0.39 : i < 112 ? 0.56 : 0.7,
          i < 80 ? replay : undefined,
        )
      if (kind === 2)
        line(
          points,
          i >= 144 ? 'ink' : i < 48 ? 'accent' : 'metal',
          i >= 144 ? 0.5 : curve[0][3] * 0.72,
          i >= 144
            ? cycle(time * (0.54 + 0.25 * touch) + (i % 4) * 0.24)
            : undefined,
        )
    })
  }
}
