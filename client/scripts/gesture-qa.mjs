import assert from 'node:assert/strict'
import { interactions } from '../src/scripts/interaction.ts'
let now = 0,
  timer = 0,
  callback,
  button
globalThis.performance = { now: () => now }
globalThis.innerWidth = 1280
globalThis.innerHeight = 768
globalThis.window = new EventTarget()
globalThis.clearTimeout = (id) => {
  if (id === timer) callback = null
}
window.setTimeout = (cb, d) => {
  assert.equal(d, 3000)
  callback = cb
  return ++timer
}
globalThis.document = new EventTarget()
document.createElement = () =>
  Object.assign(new EventTarget(), {
    dataset: {},
    style: { setProperty() {} },
    setAttribute() {},
    removeAttribute() {},
    setPointerCapture() {},
    hasPointerCapture() {
      return true
    },
    releasePointerCapture() {},
  })
document.body = {
  append(el) {
    button = el
  },
}
const hand = interactions()
function send(type, x = 965, detail = 1, pointerType = 'mouse') {
  button.dispatchEvent(
    Object.assign(new Event(type), {
      pointerId: 1,
      clientX: x,
      clientY: 300,
      button: 0,
      isPrimary: true,
      detail,
      pointerType,
    }),
  )
}
const update = (enabled = true, pose = 0) =>
  hand.update(now, 16, 965, 300, 600, pose, enabled)
for (let pose = 0; pose < 8; pose++) {
  update(true, pose)
  send('pointerdown')
  send('pointermove', 966)
  now += 3000
  callback()
  assert(update().nova)
  send('pointerup')
  now += 1100
  assert(update().margin > 1.6)
  now += 1400
  assert(!update().nova)
}
send('pointerdown')
send('pointerup')
assert(!callback && !update().nova && update().blast === 0)
now += 300
const first = update().margin
send('pointerdown')
send('pointerup')
assert(hand.repeating && update().margin === first)
send('pointerdown')
send('pointermove', 1000)
assert(!callback && update().dx > 0)
send('pointerup')
send('pointerdown')
now += 1350
update()
assert(callback)
send('pointercancel')
assert(!callback)
send('pointerdown')
send('pointermove', 1000, 1, 'touch')
assert(!callback && update().dx === 0)
send('pointerup')
for (const fn of [
  () => window.dispatchEvent(new Event('blur')),
  () => document.dispatchEvent(new Event('visibilitychange')),
  () => update(false),
  () => hand.disable(),
]) {
  update()
  send('pointerdown')
  assert(callback)
  fn()
  assert(!callback && !hand.busy)
}
update()
send('click', 0, 0)
assert(update().blast === 0 && !update().nova)
console.log(
  'Passed 8 holds, release, repeat hits, drag, swipe, cancel, blur, visibility, disable and keyboard',
)

// A drag can interrupt the full-screen burst without inheriting nova mode.
update()
now += 2500
update()
send('pointerdown')
now += 3000
callback()
now += 850
const full = update()
assert(full.nova)
send('pointerdown')
send('pointermove', 945)
const grabbed = update()
assert(!grabbed.nova && grabbed.blast < 0 && grabbed.carry === 1)
assert.equal(grabbed.margin, full.margin)
send('pointerup', 945)
now += 310
const easing = update()
assert(easing.carry < 1 && easing.carry > 0)
now += 1300
const idle = update()
assert.equal(idle.carry, 0)
assert.equal(idle.margin, 0)
assert(!hand.busy)
console.log('Passed nova interruption and gradual recovery')
