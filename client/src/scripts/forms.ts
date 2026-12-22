import { experiencePoint } from './experience-forms'
import { projectPoint } from './project-forms'

export const strands = 160
export const steps = 112
export const count = strands * steps
const tau = 2 * Math.PI
const { cos, sin } = Math
export type Point = [number, number, number, number]
export function hash(i: number) {
  const n = Math.sin(i * 13.431 + 12.82) * 43758.5453
  return n - Math.floor(n)
}

// Twisted toroidal ribbon. Unevenly packed folds give the surface both dark
// valleys and tight, luminous seams. Loose orbits peel off the inner bands.
function core(i: number, t: number): Point {
  const a = t * tau
  const strand = (i % 40) / 40
  const b =
    ((Math.floor(i / 40) + 0.22 * strand + 0.17 * strand ** 3) * tau) / 4
  const bloom = 0.64 + 0.36 * cos(3 * a + 0.5)
  const roll = b + 2 * a + 0.76 * sin(3 * a + 0.4) + 0.17 * sin(5 * a + b)
  const radius = 0.246 + 0.044 * sin(3 * a - 0.6) + 0.13 * cos(roll) * bloom
  const z = 0.122 * sin(roll) * bloom + 0.116 * cos(2 * a + 0.7)
  const x = radius * cos(a)
  const y = radius * sin(a)
  const tilt = -0.64
  const yy = y * cos(tilt) - z * sin(tilt)
  const zz = y * sin(tilt) + z * cos(tilt)
  const fly = i % 10 === 0 ? 1.1 + hash(i) * 0.38 : 1
  return [
    (x * 0.84 - yy * 0.54) * fly,
    (x * 0.54 + yy * 0.84) * fly,
    zz,
    fly > 1 ? 0.37 : 0.55 + hash(i) * 0.58,
  ]
}

// Eight overlapping aperture blades around a dark pupil. Each set of
// traces follows one blade from the lens barrel toward the aperture stop.
function aperture(i: number, t: number): Point {
  if (i >= 128) {
    const ring = i - 128
    const a = t * tau
    const r =
      ring < 16 ? 0.368 + 0.0028 * ring : 0.35 + 0.012 * cos((ring * tau) / 16)
    return [
      r * cos(a),
      r * sin(a),
      -0.055 + 0.012 * sin(ring),
      ring % 5 === 0 ? 0.93 : 0.32,
    ]
  }
  const q = (i % 16) / 15
  const blade = (Math.floor(i / 16) * tau) / 8
  const a = blade + 0.78 * q + 1.33 * t - 0.23 * t * t
  const r = 0.344 - 0.205 * t + 0.034 * q * sin(Math.PI * t)
  return [
    r * cos(a),
    r * sin(a),
    0.08 * t - 0.055 * q,
    0.23 + 0.77 * (1 - q) ** 3 + 0.22 * t,
  ]
}

function wave(i: number, t: number): Point {
  const k = i / strands - 0.5
  const a = tau * t
  return [
    (t - 0.5) * 1.05,
    0.073 * sin(a * 1.6 + k * 3) + 0.025 * sin(a * 3.3 - k * 5) + k * 0.19,
    k * 0.42,
    (0.28 + 0.52 * hash(i)) * sin(t * Math.PI),
  ]
}

// Generate a few strands at a time so preparing the next chapter does not
// monopolize the main thread during scroll.
export function fill(
  index: number | 'aperture',
  data: Float32Array,
  start: number,
  stop: number,
) {
  for (let i = start; i < stop; i++) {
    for (let j = 0; j < steps; j++) {
      const t = j / (steps - 1),
        n = i * steps + j
      const p = index === 0 ? core(i, t)
        : index === 'aperture' ? aperture(i, t)
        : index === 7 ? wave(i, t)
        : index === 5 || index === 6 ? experiencePoint(index, i, t)
        : projectPoint(index - 1, i, t, hash(n))
      data.set(p, n * 4)
    }
  }
}
