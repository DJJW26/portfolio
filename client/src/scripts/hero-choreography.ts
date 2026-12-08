const section = document.querySelector<HTMLElement>('[data-hero-sequence]')
const layout = section?.querySelector<HTMLElement>('.hero-layout')

if (section && layout && 'IntersectionObserver' in window) {
  attachChoreography(section, layout)
}

function attachChoreography(section: HTMLElement, layout: HTMLElement) {
  let inView = false
  let frame = 0
  let geometryDirty = true
  let start = 0
  let span = 1

  function update() {
    frame = 0
    if (!inView || document.documentElement.dataset.motion !== 'auto') return
    if (geometryDirty) {
      start = section.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(layout).top) || 0)
      span = Math.max(section.offsetHeight - layout.offsetHeight, layout.offsetHeight * .7, 1)
      geometryDirty = false
    }
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / span))
    const dive = Math.sin(progress * Math.PI)
    section.style.setProperty('--hero-zoom', (1 + dive * .62 - progress * .12).toFixed(3))
    section.style.setProperty('--hero-shift', (-dive * 13 + progress * 18).toFixed(2) + '%')
    section.style.setProperty('--horizon-shift', (progress * 32 - dive * 9).toFixed(2) + '%')
    section.style.setProperty('--ring-scale', (1 + dive * .46).toFixed(3))
    section.style.setProperty('--debris-shift', (-dive * 28 + progress * 49).toFixed(2) + '%')
    section.style.setProperty('--descent-light', dive.toFixed(3))
  }

  function schedule() {
    if (!frame && inView) frame = requestAnimationFrame(update)
  }

  function invalidate() {
    geometryDirty = true
    schedule()
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) section.dataset.sequenceVisible = ''
    schedule()
  })
  observer.observe(section)
  if ('ResizeObserver' in window) new ResizeObserver(invalidate).observe(layout)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', invalidate, { passive: true })
  new MutationObserver(invalidate).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  })
}
