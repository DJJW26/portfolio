// Keep pointer capture on a transparent control, independent of the canvas.
// The control follows the active artwork and stays below all reading controls.
export function interactions() {
  const hit = document.createElement('button')
  hit.type = 'button'
  hit.dataset.scatter = ''
  hit.setAttribute('aria-label', 'Scatter particles')
  hit.setAttribute(
    'aria-description',
    'Click to scatter, drag to pull, or press Enter for a centered burst.',
  )
  let hinted = false
  try {
    hinted = sessionStorage.getItem('continuum-hint') === '1'
  } catch {}
  hit.addEventListener('pointerenter', (event) => {
    if (
      hinted ||
      event.pointerType !== 'mouse' ||
      hit.dataset.scatterPose !== '0'
    )
      return
    hinted = true
    hit.dataset.hint = ''
    try {
      sessionStorage.setItem('continuum-hint', '1')
    } catch {}
  })
  hit.addEventListener('animationend', () => delete hit.dataset.hint)
  hit.hidden = true
  document.body.append(hit)

  let cx = 0,
    cy = 0,
    unit = 1,
    startX = 0,
    startY = 0
  let pointer = -1,
    pulling = false,
    crossed = false
  let grabX = 0,
    grabY = 0
  let targetX = 0,
    targetY = 0,
    dx = 0,
    dy = 0,
    tear = 0
  let vx = 0,
    vy = 0,
    sampled = 0
  const duration = 2.45
  let burstId = 0,
    repeating = false,
    lastMargin = 0,
    launchMargin = 0
  let impact = -Infinity,
    released = -Infinity
  let hold = 0,
    nova = false,
    lastExtra = 0
  let releaseX = 0,
    releaseY = 0,
    releaseTear = 0

  function clear() {
    clearTimeout(hold)
    nova = false
    repeating = false
    released = impact = -Infinity
    tear = dx = dy = targetX = targetY = 0
    pulling = false
    hit.removeAttribute('data-pulling')
    const id = pointer
    pointer = -1
    if (id >= 0 && hit.hasPointerCapture(id)) hit.releasePointerCapture(id)
  }

  function disable() {
    if (!hit.hidden) {
      clear()
      hit.hidden = true
    }
  }

  function burst(x: number, y: number, full = false) {
    const now = performance.now()
    const continuing = now - impact < duration * 1000
    clear()
    nova = full
    repeating = continuing
    launchMargin = continuing ? lastMargin : 0
    burstId++
    grabX = x
    grabY = y
    impact = now
  }
  hit.style.setProperty('-webkit-touch-callout', 'none')
  hit.addEventListener('contextmenu', (e) => e.preventDefault())
  hit.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || pointer !== -1) return
    if (e.pointerType === 'mouse') e.preventDefault()
    delete hit.dataset.hint
    vx = vy = 0
    sampled = e.timeStamp
    pointer = e.pointerId
    startX = e.clientX
    startY = e.clientY
    crossed = false
    hit.setPointerCapture(pointer)
    hold = window.setTimeout(() => burst(0, 0, true), 3000)
  })
  function track(e: PointerEvent) {
    if (e.pointerId !== pointer) return
    const x = e.clientX - startX,
      y = e.clientY - startY
    if (!crossed && Math.hypot(x, y) > (e.pointerType === 'touch' ? 10 : 5)) {
      crossed = true
      clearTimeout(hold)
    }
    if (!crossed || e.pointerType === 'touch') return
    if (!pulling) {
      pulling = true
      hit.dataset.pulling = ''
      targetX = targetY = 0
      impact = released = -Infinity
      grabX = (startX - cx) / unit
      grabY = (cy - startY) / unit
    }
    // Estimate momentum in artwork units per millisecond. A held pose
    // loses its velocity, so a pause followed by release never flings.
    const elapsed = Math.max(8, e.timeStamp - sampled)
    const blend = 1 - Math.exp(-elapsed / 32)
    vx += ((x / unit - targetX) / elapsed - vx) * blend
    vy += ((-y / unit - targetY) / elapsed - vy) * blend
    sampled = e.timeStamp
    targetX = x / unit
    targetY = -y / unit
  }
  hit.addEventListener('pointermove', track)
  function advancePull(dt: number) {
    const response = 1 - Math.exp(-Math.min(dt, 150) / 58)
    dx += (targetX - dx) * response
    dy += (targetY - dy) * response
    // A tug can stretch and release the shape. Once torn, the particles
    // stay loose until the pointer is released, even on reversing direction.
    const strain = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - 0.16) / 0.57))
    tear = Math.max(tear, strain * strain * (3 - 2 * strain))
  }
  function release() {
    clearTimeout(hold)
    pointer = -1
    if (!pulling) return
    pulling = false
    hit.removeAttribute('data-pulling')
    // A quick flick may begin and end between two frames.
    if (!dx && !dy && !tear) advancePull(24)
    released = performance.now()
    const limit = Math.min(1, 0.005 / Math.max(0.00001, Math.hypot(vx, vy)))
    vx *= limit
    vy *= limit
    releaseX = dx
    releaseY = dy
    releaseTear = tear
  }
  hit.addEventListener('pointerup', (e) => {
    if (e.pointerId !== pointer) return
    track(e)
    if (!crossed) burst((startX - cx) / unit, (cy - startY) / unit)
    else release()
  })
  hit.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === pointer) release()
  })
  hit.addEventListener('pointercancel', (e) => {
    if (e.pointerId === pointer) release()
  })
  hit.addEventListener('click', (e) => {
    if (e.detail === 0) burst(0, 0)
  })
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)

  function update(
    now: number,
    dt: number,
    x: number,
    y: number,
    size: number,
    pose: number,
    enabled: boolean,
  ) {
    if (!enabled) disable()
    const age = (now - impact) / 1000
    if (age > duration) {
      impact = -Infinity
      nova = false
    }
    const blast = impact === -Infinity ? -1 : Math.max(0, age)
    // Keep loose particles clickable beyond the original silhouette.
    const spread =
      blast < 0
        ? 0
        : Math.max(launchMargin, 0.47 * Math.min(1, blast * 5)) *
          Math.min(1, (duration - blast) * 1.45)
    // Expand the canvas to the farthest corner without covering the page
    // with an equally large hit target, even on a repeat hit.
    const extra = nova ? 0 : Math.min(0.47, spread)
    if (
      enabled &&
      (cx !== x ||
        cy !== y ||
        unit !== size ||
        hit.hidden ||
        extra !== lastExtra)
    ) {
      cx = x
      cy = y
      hit.dataset.scatterPose = String(pose)
      if (pose) delete hit.dataset.hint
      unit = size
      const height =
        size *
        ([0.84, 0.64, 0.68, 0.62, 0.84, 0.26][pose] +
          extra * (innerWidth <= 780 ? 0.52 : 1.55))
      const width =
        size * ([0.88, 0.96, 0.8, 0.98, 0.86, 1.06][pose] + extra * 1.55)
      hit.style.width = width + 'px'
      hit.style.height = height + 'px'
      hit.style.transform =
        'translate3d(' + (x - width / 2) + 'px,' + (y - height / 2) + 'px,0)'
      hit.hidden = false
    }
    if (pulling) {
      advancePull(dt)
    } else if (released !== -Infinity) {
      const t = Math.min(
        1,
        Math.max(0, (now - released) / (570 + releaseTear * 620)),
      )
      const remaining = 1 - t * t * t * (10 - 15 * t + 6 * t * t)
      const coast = 1180 * t * (1 - t) ** 6
      dx = remaining * releaseX + coast * vx
      dy = remaining * releaseY + coast * vy
      tear = releaseTear * (1 - t * t * t)
      if (t === 1) released = -Infinity
    }
    const travel = Math.hypot(dx, dy)
    const follow = 0.57 + 0.43 * Math.min(1, travel / 0.65)
    lastExtra = extra
    // Reframe without resizing the drawing buffer as debris expands.
    let margin = blast < 0 ? 0.34 * tear + 0.3 * Math.min(0.65, travel) : spread
    if (nova) {
      const reach = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y),
      )
      const launch = 1 - Math.exp(-6 * Math.max(0, blast - 0.52))
      const t = Math.min(1, (duration - blast) / 1.18)
      margin = (reach / size) * launch * t * t * (3 - 2 * t)
    }
    lastMargin = margin
    return { grabX, grabY, dx, dy, tear, blast, follow, margin, nova }
  }
  return {
    update,
    disable,
    get burstId() {
      return burstId
    },
    get repeating() {
      return repeating
    },
    get over() {
      return !hit.hidden && hit.matches(':hover, :focus-visible')
    },
    get busy() {
      return pulling || released !== -Infinity || impact !== -Infinity
    },
  }
}
