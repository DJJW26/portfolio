// Keep native history, scroll restoration and link behavior. On traversal the
// browser may restore the same document (including outgoing attributes).
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let clear = () => {}

function capture(transition: ViewTransition | null, other?: string | null) {
  clear()
  if (!transition) return
  if (reduced.matches || root.dataset.motion === 'off') {
    transition.skipTransition()
    return
  }
  if (!other) return

  const path = new URL(other).pathname
  // Capture the whole frame for Genesis. The home field occupies the
  // viewport, while the robot lives in a much smaller canvas.
  if (/\/work\/robotics\/?$/.test(path) || document.querySelector('#humanoid')) {
    root.setAttribute('data-genesis-transition', '')
    const release = () => root.removeAttribute('data-genesis-transition')
    clear = release
    transition.finished.then(release, release)
    return
  }
  const slug = path.match(/\/work\/([^/]+)\/?$/)?.[1]
  const row = Array.from(
    document.querySelectorAll<HTMLElement>('[data-project-id]'),
  ).find((el) => el.dataset.projectId === slug)
  const next = document.querySelector<HTMLAnchorElement>(
    '.next-project a[data-project-title]',
  )
  const section =
    row ??
    document.querySelector<HTMLElement>(
      next?.pathname === path ? '.next-project' : '.case-header',
    )

  // The canvas can be between poses when a keyboard or touch link is
  // activated. In that case capture the visible field as it is.
  const field =
    row?.querySelector('.form') && root.hasAttribute('data-field-ready')
      ? document.querySelector<HTMLElement>('canvas[data-field]:not([hidden])')
      : null
  const art =
    field ?? section?.querySelector<HTMLElement>('[data-project-image], .form')
  root.toggleAttribute('data-project-capture', true)
  section?.toggleAttribute('data-project-focus', true)
  if (field) field.style.setProperty('--image-name', 'art-' + slug)
  art?.toggleAttribute('data-project-art', true)
  if (art) {
    const { left, width } = art.getBoundingClientRect()
    root.style.setProperty(
      '--art-inset',
      ((innerWidth - width) / 2 - left) * 0.56 + 'px',
    )
  }
  const release = () => {
    if (clear !== release) return
    root.removeAttribute('data-project-capture')
    root.style.removeProperty('--art-inset')
    section?.removeAttribute('data-project-focus')
    field?.style.removeProperty('--image-name')
    art?.removeAttribute('data-project-art')
  }
  clear = release
  transition.finished.then(release, release)
}

window.addEventListener('pageswap', (e) =>
  capture(e.viewTransition, e.activation?.entry.url),
)
window.addEventListener('pagereveal', (e) => {
  const { navigation } = window as Window & {
    navigation?: { activation?: NavigationActivation }
  }
  capture(e.viewTransition, navigation?.activation?.from?.url)
})

export {}
