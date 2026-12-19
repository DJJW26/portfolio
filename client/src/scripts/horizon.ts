// Cache the bent disk at wallpaper resolution. All wells share one texture.
export function horizon(cold: number[], hot: number[], glow: number) {
  const texture = document.createElement('canvas')
  const size = (texture.width = texture.height = 320)
  const ctx = texture.getContext('2d')!
  const pixels = ctx.createImageData(size, size)
  const { exp, sin, abs, sqrt, min, max } = Math
  const bell = (x: number) => exp(-x * x)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) / 50 - 3.2
      const y = (j + 0.5) / 50 - 3.2
      const r = sqrt(x * x + y * y)
      if (r > 3.18 || abs(y) > 2.4) continue
      // Rear edge wraps over the shadow. A compressed secondary image
      // emerges underneath the much brighter foreground stream.
      const bend = sqrt(max(0, 1 - (x / 1.23) ** 2))
      const front = y - 0.18 * bend
      const back = y + 1.06 * bend
      const far = y - 0.88 * bend
      const stream = (z: number, w: number) => {
        const q = z / w
        return (
          bell(q) * (0.78 + 0.13 * sin(13 * q + x) + 0.09 * sin(34 * q - 3 * x))
        )
      }
      const gain = 1.2 - (0.49 * x) / (1 + abs(x))
      const edge = max(0, 1 - (abs(x) / 3.18) ** 2)
      const disk =
        edge ** 2 *
        (1.34 * stream(front, 0.105) +
          0.83 * stream(back, 0.135) +
          0.34 * stream(far, 0.07))
      const ring =
        0.77 * bell((r - 0.93) / 0.036) + 0.28 * bell((r - 0.96) / 0.105)
      const haze =
        glow *
        (0.29 * bell((r - 1) / 0.46) + edge ** 2 * 0.4 * bell(front / 0.36))
      const energy = gain * (disk + ring + haze)
      const tint = min(1, max(0, 0.5 + 0.48 * x - 0.25 * y))
      const white = min(1, max(0, (energy - 0.58) * 1.1))
      const offset = (j * size + i) * 4
      for (let k = 0; k < 3; k++) {
        const color = cold[k] * (1 - tint) + hot[k] * tint
        pixels.data[offset + k] =
          3 + k * 2 + min(1, energy * 1.5) * (color * (1 - white) + 255 * white)
      }
      pixels.data[offset + 3] = 255 * min(1, max((1.09 - r) * 10, energy * 2.5))
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return texture
}
