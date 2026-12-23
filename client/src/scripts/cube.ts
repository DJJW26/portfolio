import {
  createCube,
  inverse,
  letters,
  notation,
  remember,
  scramble,
  solved,
  turn,
} from './cube-model'
import type { Letter, Turn } from './cube-model'
import { cubeView } from './cube-view'

const root = document.querySelector<HTMLElement>('#cube')!
const button = (name: string) =>
  root.querySelector<HTMLButtonElement>('[data-' + name + ']')!
const status = root.querySelector<HTMLElement>('[data-status]')!
const clock = root.querySelector<HTMLElement>('[data-clock]')!
const last = root.querySelector<HTMLElement>('[data-last]')!
const count = root.querySelector<HTMLElement>('[data-count]')!
const sequence = root.querySelector<HTMLElement>('[data-sequence]')!
const keys = [...root.querySelectorAll<HTMLButtonElement>('[data-turn]')]
const canvas = root.querySelector('canvas')!
const view = cubeView(canvas, play)
const history: Turn[] = []
let cube = createCube()
let turns = 0
let armed = false
let automatic = false
let elapsed = 0
let startTime: number | undefined
let timer: number | undefined
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
function displayTime() {
  const ms =
    elapsed + (startTime === undefined ? 0 : performance.now() - startTime)
  clock.textContent =
    pad(ms / 60000) + ':' + pad((ms / 1000) % 60) + '.' + pad((ms / 10) % 100)
}
function start(auto: boolean) {
  armed = false
  automatic = auto
  startTime = performance.now()
  timer = window.setInterval(displayTime, 32)
  button('start').textContent = 'Pause'
  status.textContent = auto ? 'Solving…' : 'Manual timer running.'
}
function pause() {
  if (startTime !== undefined) elapsed += performance.now() - startTime
  startTime = undefined
  automatic = armed = false
  window.clearInterval(timer)
  displayTime()
  button('start').textContent = elapsed > 0 ? 'Resume' : 'Start'
}
function reset() {
  pause()
  elapsed = 0
  displayTime()
  button('start').textContent = 'Start'
}
button('start').onclick = () => {
  if (startTime === undefined) start(false)
  else {
    pause()
    status.textContent = 'Timer paused.'
  }
}
button('reset').onclick = () => {
  reset()
  status.textContent = 'Timer reset. Start or scramble again.'
}
function update() {
  count.textContent = turns + (turns === 1 ? ' move' : ' moves')
  button('solve').disabled = !history.length
}
function play(move: Turn) {
  if (armed) start(true)
  turns++
  turn(cube, move)
  remember(history, move)
  view.enqueue([move], cube)
  last.textContent = notation(move)
  const active = keys.find(
    (el) =>
      el.dataset.turn === move.letter &&
      (el.dataset.prime === 'yes') === move.amount < 0,
  )
  if (active) {
    active.classList.add('active')
    window.setTimeout(() => active.classList.remove('active'), 180)
  }
  if (solved(cube)) {
    history.length = 0
    if (automatic) {
      pause()
      status.textContent = 'Solved in ' + clock.textContent + '!'
    } else if (startTime === undefined) status.textContent = 'Cube solved.'
  } else if (startTime === undefined && !elapsed) {
    status.textContent = 'Free play. Start or scramble to time.'
  }
  update()
}
button('scramble').onclick = () => {
  const moves = scramble()
  cube = createCube()
  history.length = 0
  for (const move of moves) {
    turn(cube, move)
    history.push(move)
  }
  view.sync(cube)
  sequence.textContent = moves.map(notation).join(' ')
  sequence.closest('details')!.hidden = false
  last.textContent = ''
  turns = 0
  reset()
  armed = true
  status.textContent = 'Ready. Your first turn starts the timer.'
  update()
}
button('solve').onclick = () => {
  const solution = history.splice(0).reverse().map(inverse)
  if (!solution.length) return
  if (automatic) pause()
  armed = false
  view.sync(cube)
  for (const move of solution) turn(cube, move)
  view.enqueue(solution, cube, true)
  turns = 0
  last.textContent = ''
  status.textContent = 'Auto-solved. No time recorded.'
  update()
}
keys.forEach(
  (el) =>
    (el.onclick = () =>
      play({
        letter: el.dataset.turn as Letter,
        amount: el.dataset.prime === 'yes' ? -1 : 1,
      })),
)
function mode(twist: boolean) {
  view.mode(twist)
  button('orbit').setAttribute('aria-pressed', String(!twist))
  button('twist').setAttribute('aria-pressed', String(twist))
}
button('home').onclick = view.reset
button('orbit').onclick = () => mode(false)
button('twist').onclick = () => mode(true)

// Capture shared letters before the piano handles them. Prefer an explicitly
// focused control, then whichever play surface is closest to the viewport center.
function hasKeyboard() {
  if (document.activeElement?.closest('#tennis')) return false
  const rect = root.getBoundingClientRect()
  if (rect.top >= innerHeight || rect.bottom <= 0) return false
  const piano = document.querySelector<HTMLElement>('.piano')!
  const pianoRect = piano.getBoundingClientRect()
  if (pianoRect.bottom <= 0 || pianoRect.top >= innerHeight) return true
  if (root.contains(document.activeElement) && rect.top < innerHeight * 0.75)
    return true
  if (piano.contains(document.activeElement)) return false
  const center = innerHeight / 2
  const surface = canvas.getBoundingClientRect()
  return (
    Math.abs((surface.top + surface.bottom) / 2 - center) <
    Math.abs((pianoRect.top + pianoRect.bottom) / 2 - center)
  )
}
document.addEventListener(
  'keydown',
  (event) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.isComposing ||
      document.querySelector('dialog[open]') ||
      (event.target instanceof Element &&
        event.target.closest('input,textarea,select,[contenteditable]'))
    )
      return
    const letter = event.key.toUpperCase() as Letter
    if (!letters.includes(letter) || !hasKeyboard()) return
    event.preventDefault()
    if (!event.repeat) play({ letter, amount: event.shiftKey ? -1 : 1 })
  },
  true,
)
