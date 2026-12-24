import { titleMotion } from './title-motion'
const system = matchMedia('(prefers-reduced-motion: reduce)')
const controls = document.querySelectorAll<HTMLButtonElement>(
  '[data-motion-toggle]',
)
const stage = document.querySelector<HTMLElement>('[data-stage]')
let off = false
try {
  off = localStorage.getItem('mercury-motion') === 'off'
} catch {}
let scene: Promise<((active: boolean) => void) | undefined> | undefined

function sync() {
  const active = !off && !system.matches
  document.documentElement.dataset.motion = active ? 'auto' : 'off'
  for (const button of controls) {
    button.hidden = system.matches
    button.setAttribute(
      'aria-label',
      off ? 'Motion Off. Turn motion on' : 'Motion Auto. Turn motion off',
    )
    button.querySelector('[data-motion-state]')!.textContent = off
      ? 'Off'
      : 'Auto'
  }
  if (stage && active)
    scene ??= Promise.all([import('./scene'), import('./choreography')])
      .then(([scene, motion]) => scene.mount(stage, motion))
      .catch((err) => {
        console.warn(err)
        return undefined
      })
  scene?.then((toggle) =>
    toggle?.(document.documentElement.dataset.motion === 'auto'),
  )
}
controls.forEach((button) =>
  button.addEventListener('click', () => {
    off = !off
    try {
      localStorage.setItem('mercury-motion', off ? 'off' : 'auto')
    } catch {}
    sync()
  }),
)
system.addEventListener('change', sync)
window.addEventListener('storage', (event) => {
  if (event.key === 'mercury-motion' || !event.key) {
    off = event.newValue === 'off'
    sync()
  }
})
sync()

// A few satellite grains gather at the edge of an action on approach.
// Their lifetime is scoped to that interaction, including on static pages.
for (const link of document.querySelectorAll<HTMLElement>(
  '.play-cue, .project-copy .text-link, .project-copy .demo-link, .primary-action, .contact-inner:not(.closing) .contact-email',
)) {
  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || off || system.matches || !link.animate)
      return
    const r = link.getBoundingClientRect()
    for (let i = 0; i < 9; i++) {
      const mote = document.createElement('i')
      mote.className = 'mote'
      mote.setAttribute('aria-hidden', 'true')
      const a = ((i + Math.random() * 0.5) * Math.PI * 2) / 9
      const x = Math.cos(a),
        y = Math.sin(a)
      const radius = Math.min(
        (r.width * 0.5 + 4) / Math.abs(x),
        (r.height * 0.5 + 4) / Math.abs(y),
      )
      mote.style.left = r.left + r.width * 0.5 + radius * x + scrollX + 'px'
      mote.style.top = r.top + r.height * 0.5 + radius * y + scrollY + 'px'
      document.body.append(mote)
      const flight = mote.animate(
        [
          {
            opacity: 0,
            transform:
              'translate(' +
              (55 * x - 17 * y) +
              'px,' +
              (55 * y + 17 * x) +
              'px)',
          },
          { opacity: 0.85, offset: 0.42 },
          { opacity: 0, transform: 'translate(0,0) scale(.4)' },
        ],
        { duration: 500 + i * 31, easing: 'cubic-bezier(.25,.5,.28,1)' },
      )
      flight.onfinish = flight.oncancel = () => mote.remove()
    }
  })
}

// The title and the particle field both follow native scroll, including
// reverse scrolling and restoration from a project page.
const title = document.querySelector<HTMLElement>('#hero-title')
if (title) {
  const cues = document.querySelector<HTMLElement>('.hero-end')!
  let queued = false
  function paintTitle() {
    queued = false
    const { fade, dx, dy } = titleMotion(system.matches || off ? 0 : scrollY)
    cues.toggleAttribute('data-away', scrollY > innerHeight * 0.06)
    title!.style.opacity = String(1 - fade)
    title!.style.transform = dy
      ? 'translate3d(' + dx + 'px,' + dy + 'px,0)'
      : ''
  }
  function queueTitle() {
    if (!queued) requestAnimationFrame(paintTitle)
    queued = true
  }
  for (const event of ['scroll', 'resize', 'pageshow'])
    window.addEventListener(event, queueTitle, { passive: true })
  new MutationObserver(queueTitle).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  })
  paintTitle()
}
