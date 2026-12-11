const section = document.querySelector<HTMLElement>('[data-hero-sequence]')
const layout = section?.querySelector<HTMLElement>('.hero-layout')
const artwork = section?.querySelector<HTMLElement>('[data-mercury]')
const field = document.querySelector<HTMLElement>('[data-mercury-field]')
const work = field?.parentElement

function motionEnabled() {
  return document.documentElement.dataset.motion === 'auto'
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value))
}

if (section && layout && field && work && 'IntersectionObserver' in window) {
  attachChoreography(section, layout, field, work)
}
if (artwork) attachPosterInteraction(artwork)

function attachChoreography(section: HTMLElement, layout: HTMLElement, field: HTMLElement, work: HTMLElement) {
  let heroVisible = false
  let fieldVisible = false
  let frame = 0
  let geometryDirty = true
  let heroStart = 0
  let heroSpan = 1
  let fieldStart = 0
  let viewport = 1

  function update() {
    frame = 0
    if (!motionEnabled()) return
    if (geometryDirty) {
      const stickyTop = parseFloat(getComputedStyle(layout).top) || 0
      heroStart = section.getBoundingClientRect().top + window.scrollY - stickyTop
      heroSpan = Math.max(section.offsetHeight - layout.offsetHeight, layout.offsetHeight * .7, 1)
      fieldStart = work.getBoundingClientRect().top + window.scrollY
      viewport = window.innerHeight
      geometryDirty = false
    }

    const progress = clamp((window.scrollY - heroStart) / heroSpan)
    if (heroVisible) {
      const breakup = clamp((progress - .12) / .58)
      section.style.setProperty('--mercury-breakup', breakup.toFixed(3))
      section.style.setProperty('--mercury-fall', progress.toFixed(3))
      section.style.setProperty('--mercury-fall-squared', (progress * progress).toFixed(3))
    }
    if (fieldVisible) {
      const entry = clamp((window.scrollY - fieldStart + viewport) / (viewport * .72))
      const passage = clamp((window.scrollY - fieldStart + viewport * .7) / (viewport * 1.9))
      field.style.setProperty('--field-visibility', entry.toFixed(3))
      field.style.setProperty('--field-drop', (passage * viewport * 1.66).toFixed(1) + 'px')
      field.style.setProperty('--field-drift', passage.toFixed(3))
    }
  }

  function schedule() {
    if (!frame && (heroVisible || fieldVisible) && motionEnabled()) {
      frame = requestAnimationFrame(update)
    }
  }

  function invalidate() {
    geometryDirty = true
    schedule()
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === section) {
        heroVisible = entry.isIntersecting
        if (heroVisible) section.dataset.sequenceVisible = ''
      } else {
        fieldVisible = entry.isIntersecting
      }
    }
    schedule()
  })
  observer.observe(section)
  observer.observe(work)
  if ('ResizeObserver' in window) {
    const changes = new ResizeObserver(invalidate)
    changes.observe(layout)
    changes.observe(work)
  }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', invalidate, { passive: true })
  new MutationObserver(invalidate).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  })
}

function attachPosterInteraction(artwork: HTMLElement) {
  const splash = artwork.querySelector<HTMLElement>('[data-mercury-splash]')
  const beads = splash?.querySelectorAll<HTMLElement>('i')
  let press: { id: number; x: number; y: number } | undefined
  let pushFrame = 0
  let pushX = 0
  let pushY = 0

  function enabled() {
    return motionEnabled() && !artwork.hasAttribute('data-live')
  }

  function setPush(x: number, y: number) {
    pushX = x
    pushY = y
    if (pushFrame) return
    pushFrame = requestAnimationFrame(() => {
      pushFrame = 0
      artwork.style.setProperty('--mercury-push-x', pushX.toFixed(1) + 'px')
      artwork.style.setProperty('--mercury-push-y', pushY.toFixed(1) + 'px')
    })
  }

  artwork.addEventListener('pointermove', (event) => {
    if (!enabled()) return
    const bounds = artwork.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = clamp((event.clientX - bounds.left) / bounds.width) * 2 - 1
    const y = clamp((event.clientY - bounds.top) / bounds.height) * 2 - 1
    setPush(-x * 38, -y * 27)
  }, { passive: true })

  artwork.addEventListener('pointerdown', (event) => {
    if (!enabled() || !event.isPrimary || event.button !== 0) return
    press = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }, { passive: true })

  artwork.addEventListener('pointerup', (event) => {
    if (press?.id !== event.pointerId) return
    const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y)
    press = undefined
    if (event.pointerType === 'touch') setPush(0, 0)
    if (!enabled() || distance > 12 || !splash || !beads) return
    const bounds = artwork.getBoundingClientRect()
    splash.style.setProperty('--splash-x', (event.clientX - bounds.left) + 'px')
    splash.style.setProperty('--splash-y', (event.clientY - bounds.top) + 'px')
    beads.forEach((bead, index) => {
      if (typeof bead.animate !== 'function') return
      bead.getAnimations().forEach(animation => animation.cancel())
      const angle = index * Math.PI / 3
      const radius = 31 + index * 5
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      bead.animate([
        { transform: 'translate(-50%, -50%) scale(.5)', opacity: .9 },
        { transform: 'translate(' + x + 'px, ' + (y - 17) + 'px) scale(1.15)', opacity: .95, offset: .45 },
        { transform: 'translate(' + x * 1.5 + 'px, ' + (y + 39) + 'px) scale(.4)', opacity: 0 },
      ], { duration: 540, easing: 'cubic-bezier(.13, .67, .33, 1)' })
    })
  }, { passive: true })

  artwork.addEventListener('pointerleave', () => setPush(0, 0), { passive: true })
  artwork.addEventListener('pointercancel', () => {
    press = undefined
    setPush(0, 0)
  }, { passive: true })
}
