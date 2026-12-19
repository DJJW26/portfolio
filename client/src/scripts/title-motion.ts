// Both the artwork and text use this scroll position, even while dragging.
export function titleMotion(scroll: number) {
  const u = Math.min(1, Math.max(0, (scroll / innerHeight - 0.045) / 0.36))
  const fade = u * u * (3 - 2 * u)
  return {
    fade,
    dx: -0.045 * innerWidth * fade,
    dy: Math.min(0.42 * innerHeight, Math.max(0, scroll)) * 0.63,
  }
}
