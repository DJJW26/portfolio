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
  let motionId = 0,
    repeating = false,
    lastMargin = 0,
    launchMargin = 0,
    centerX = 0,
    centerY = 0,
    originX = 0,
    originY = 0,
    flick = false
  let impact = -Infinity,
    released = -Infinity
  let hold = 0,
    nova = false,
    lastExtra = 0
  let releaseX = 0,
    releaseY = 0,
    releaseTear = 0,
    releaseVX = 0,
    releaseVY = 0,
    grabbedAt = 0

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

  // Carry both the GPU positions and the canvas framing across gestures.
  function begin(continuing: boolean) {
    repeating = continuing
    originX = continuing ? centerX : 0
    originY = continuing ? centerY : 0
    launchMargin = continuing ? lastMargin : 0
    motionId++
  }

  function burst(x: number, y: number, full = false) {
    const now = performance.now()
    const continuing =
      pulling || released !== -Infinity || now - impact < duration * 1000
    clear()
    nova = full
    begin(continuing)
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
      // Start a new local displacement, keeping the previous deformation
      // in the GPU snapshot instead of applying it a second time.
      begin(impact !== -Infinity || released !== -Infinity)
      grabbedAt = performance.now()
      nova = false
      dx = dy = tear = 0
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
    flick = !dx && !dy && !tear
    if (flick) advancePull(24)
    released = performance.now()
    const limit = Math.min(1, 0.005 / Math.max(0.00001, Math.hypot(vx, vy)))
    releaseVX = vx * limit
    releaseVY = vy * limit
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
    let carry = 0
    if (pulling) {
      carry = 1
      advancePull(dt)
    } else if (released !== -Infinity) {
      const t = Math.min(
        1,
        Math.max(
          0,
          (now - released) /
            (570 + Math.max(repeating ? 0.8 : 0, releaseTear) * 620),
        ),
      )
      const remaining = 1 - t * t * t * (10 - 15 * t + 6 * t * t)
      carry = remaining
      const coast = 1180 * t * (1 - t) ** 6
      const rise = flick ? 1 - Math.exp(-t * 26) : 1
      dx = rise * remaining * releaseX + coast * releaseVX
      dy = rise * remaining * releaseY + coast * releaseVY
      tear = rise * releaseTear * (1 - t * t * t)
      if (t === 1) released = -Infinity
    }
    const travel = Math.hypot(dx, dy)
    const follow = 0.57 + 0.43 * Math.min(1, travel / 0.65)
    const previousX = centerX,
      previousY = centerY
    const recenter = Math.min(1, Math.max(0, blast / 0.64))
    const anchor =
      blast < 0
        ? carry * (1 - 0.52 * tear)
        : 1 - recenter * recenter * (3 - 2 * recenter)
    centerX = originX * anchor + dx * follow
    centerY = originY * anchor + dy * follow
    const frameMoved = previousX !== centerX || previousY !== centerY
    // Keep loose particles clickable beyond the original silhouette.
    const spread =
      blast < 0
        ? 0
        : Math.max(launchMargin, 0.47 * Math.min(1, blast * 5)) *
          Math.min(1, (duration - blast) * 1.45)
    // Expand the canvas to the farthest corner without covering the page
    // with an equally large hit target, even on a repeat hit.
    const extra = nova
      ? 0
      : Math.min(
          0.47,
          blast < 0
            ? Math.max(launchMargin * carry, tear * 0.47, travel * 0.3)
            : spread,
        )
    if (
      enabled &&
      (cx !== x ||
        cy !== y ||
        unit !== size ||
        hit.hidden ||
        extra !== lastExtra ||
        frameMoved)
    ) {
      cx = x
      cy = y
      hit.dataset.scatterPose = String(pose)
      if (pose) delete hit.dataset.hint
      unit = size
      // Size in 8px steps, so a morph moves this target without a new layout.
      const step = (length: number) => Math.round(length / 8) * 8
      const height = step(
        size *
          ([0.84, 0.64, 0.68, 0.62, 0.68, 0.91, 0.91, 0.26][pose] +
            extra * (innerWidth <= 780 ? 0.52 : 1.55)),
      )
      const width = step(
        size * ([0.88, 0.96, 0.8, 0.98, 0.98, 0.78, 0.69, 1.06][pose] + extra * 1.55),
      )
      hit.style.width = width + 'px'
      hit.style.height = height + 'px'
      hit.style.transform =
        'translate3d(' +
        (x + centerX * size - width / 2) +
        'px,' +
        (y - centerY * size - height / 2) +
        'px,0)'
      hit.hidden = false
    }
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
      margin = Math.max(
        launchMargin * (1 - launch),
        (reach / size) * launch * t * t * (3 - 2 * t),
      )
    }
    if (blast < 0) margin = Math.max(margin, launchMargin * carry)
    lastMargin = margin
    const held = Math.max(0, (now - grabbedAt) / 1000)
    return {
      grabX,
      grabY,
      dx,
      dy,
      tear,
      blast,
      centerX,
      centerY,
      margin,
      nova,
      carry,
      held,
    }
  }
  return {
    update,
    disable,
    get motionId() {
      return motionId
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
