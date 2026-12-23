import assert from 'node:assert/strict'
import { Tennis } from '../src/scripts/tennis-model.ts'

// Exercise points through real racket collisions, including deuce and advantage.
for (const rate of [30, 60, 120]) {
  const game = new Tennis()
  const original = Math.random
  try {
    Math.random = () => 0.57
    const point = (win) => {
      game.serve()
      let bounced = false
      for (let i = 0; i < rate * 10 && game.phase === 'playing'; i++) {
        const aim = game.cpu > 0 ? 0.185 : -0.185
        game.step(1 / rate, win ? game.ball.x + aim : 1)
        if (game.ball.h < 0.025) bounced = true
        if (Math.abs(game.ball.z - 0.5) < 0.02) assert.ok(game.ball.h > 0.1)
      }
      assert.ok(bounced)
      assert.equal(game.winner, win ? 0 : 1)
    }
    for (let i = 0; i < 3; i++) {
      point(true)
      point(false)
    }
    assert.deepEqual(game.score(), ['40', '40'])
    point(false)
    assert.deepEqual(game.score(), ['40', 'AD'])
    point(true)
    assert.deepEqual(game.score(), ['40', '40'])
    point(true)
    assert.deepEqual(game.score(), ['AD', '40'])
    point(true)
    assert.equal(game.phase, 'over')
    assert.equal(game.winner, 0)
    game.reset()
    for (let i = 0; i < 4; i++) point(false)
    assert.equal(game.phase, 'over')
    assert.equal(game.winner, 1)
  } finally {
    Math.random = original
  }
}
console.log(
  'Tennis passes at 30, 60 and 120 Hz, including both wins, deuce, advantage, net clearance and bounces.',
)
