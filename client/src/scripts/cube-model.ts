// Right-handed coordinates. +X points right, +Y up, +Z toward the front.
// Axis, layer, sign of a clockwise quarter-turn as seen from that face.
export const moves = {
  L: [0, -1, 1],
  R: [0, 1, -1],
  U: [1, 1, -1],
  D: [1, -1, 1],
  F: [2, 1, -1],
  B: [2, -1, 1],
  M: [0, 0, 1],
  E: [1, 0, 1],
  S: [2, 0, -1],
} as const
export type Letter = keyof typeof moves
export type Turn = { letter: Letter; amount: number }
export type Vec = [number, number, number]
export const letters = Object.keys(moves) as Letter[]
export const faces = letters.slice(0, 6)
export const unit = (axis: number, sign = 1): Vec => {
  const point: Vec = [0, 0, 0]
  point[axis] = sign
  return point
}
export const normal = (face: Letter) => unit(moves[face][0], moves[face][1])
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const rotate = (v: Vec, axis: number, cos: number, sin: number): Vec => {
  const i = (axis + 1) % 3,
    j = (axis + 2) % 3
  const result: Vec = [...v]
  result[i] = v[i] * cos - v[j] * sin
  result[j] = v[j] * cos + v[i] * sin
  return result
}
export const positions: Vec[] = []
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++)
    for (let z = -1; z <= 1; z++) {
      if (x || y || z) positions.push([x, y, z])
    }
export const createCube = () =>
  positions.flatMap((pos) =>
    faces
      .filter((face) => dot(pos, normal(face)) === 1)
      .map((color) => ({ pos, normal: normal(color), color })),
  )
export type Cube = ReturnType<typeof createCube>

export function turn(cube: Cube, move: Turn) {
  const [axis, layer, sign] = moves[move.letter]
  const half = Math.abs(move.amount) === 2
  // Integer rotations keep every permutation exact even after thousands of turns.
  for (const tile of cube) {
    if (tile.pos[axis] !== layer) continue
    const cos = half ? -1 : 0,
      sin = half ? 0 : move.amount * sign
    tile.pos = rotate(tile.pos, axis, cos, sin)
    tile.normal = rotate(tile.normal, axis, cos, sin)
  }
}

export function solved(cube: Cube) {
  // Slice moves can permute the centers. Check uniform faces in any orientation.
  return faces.every((face) => {
    const n = normal(face)
    const side = cube.filter((tile) => dot(tile.normal, n) === 1)
    return side.every((tile) => tile.color === side[0].color)
  })
}

export const notation = ({ letter, amount }: Turn) =>
  letter + (Math.abs(amount) === 2 ? '2' : amount < 0 ? '′' : '')
export const inverse = (move: Turn): Turn => ({
  letter: move.letter,
  amount: -move.amount,
})
export function scramble(): Turn[] {
  const sequence: Turn[] = []
  let lastAxis = -1
  while (sequence.length < 20) {
    const letter = faces[Math.floor(Math.random() * faces.length)]
    if (moves[letter][0] === lastAxis) continue
    lastAxis = moves[letter][0]
    sequence.push({ letter, amount: [1, -1, 2][Math.floor(Math.random() * 3)] })
  }
  return sequence
}

// Solve by retracing the exact legal turns, cancelling adjacent inverse pairs.
export function remember(history: Turn[], move: Turn) {
  const last = history.at(-1)
  if (last?.letter !== move.letter) {
    history.push(move)
    return
  }
  history.pop()
  const amount = (last.amount + move.amount + 4) % 4
  if (amount)
    history.push({ letter: move.letter, amount: amount === 3 ? -1 : amount })
}
