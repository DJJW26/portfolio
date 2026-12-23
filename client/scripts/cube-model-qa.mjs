import assert from 'node:assert/strict'
import {
  createCube,
  turn,
  solved,
  scramble,
  inverse,
  remember,
  letters,
  moves,
} from '../src/scripts/cube-model.ts'

const home = JSON.stringify(createCube())
for (const letter of letters) {
  const cube = createCube()
  const move = { letter, amount: 1 }
  turn(cube, move)
  assert.equal(solved(cube), false)
  turn(cube, inverse(move))
  assert.equal(JSON.stringify(cube), home)
  for (let i = 0; i < 4; i++) turn(cube, move)
  assert.equal(JSON.stringify(cube), home)
}
const cube = createCube()
const corner = cube.find((t) => t.color === 'F' && t.pos.join() === '1,1,1')
turn(cube, { letter: 'R', amount: 1 })
assert.equal(corner.pos.join(), '1,1,-1')
assert.equal(corner.normal.join(), '0,1,0')
turn(cube, { letter: 'M', amount: -1 })
turn(cube, { letter: 'L', amount: -1 })
assert.ok(solved(cube), 'A whole-cube rotation is solved')
for (let i = 0; i < 100; i++) {
  const state = createCube()
  const seq = scramble()
  assert.equal(seq.length, 20)
  for (let j = 1; j < seq.length; j++)
    assert.notEqual(moves[seq[j].letter][0], moves[seq[j - 1].letter][0])
  const history = []
  for (const m of seq) {
    turn(state, m)
    remember(history, m)
  }
  assert.ok(!solved(state))
  for (let j = 0; j < 120; j++) {
    const m = {
      letter: letters[Math.floor(Math.random() * 9)],
      amount: Math.random() < 0.5 ? -1 : 1,
    }
    turn(state, m)
    remember(history, m)
  }
  assert.equal(
    new Set(state.map((t) => t.pos.join() + ':' + t.normal.join())).size,
    54,
  )
  for (const m of history.reverse()) turn(state, inverse(m))
  assert.equal(JSON.stringify(state), home)
}
console.log(
  'Passed 9 move families, orientation, 100 scrambles and 12,000 additional turns with exact inverse solves.',
)
