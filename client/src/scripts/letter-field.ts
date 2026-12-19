// A tiny repulsion map is rebuilt on layout changes only. The blue channel
// marks solid letter strokes, RG stores the outward gradient near each edge.
export function letterField(gl: WebGL2RenderingContext) {
  const heading = document.querySelector<HTMLElement>('.hero h1')!
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array(4),
  )
  return () => {
    const r = heading.getBoundingClientRect(),
      style = getComputedStyle(heading)
    const font = parseFloat(style.fontSize),
      offset = new DOMMatrixReadOnly(
        style.transform === 'none' ? undefined : style.transform,
      )
    const pad = Math.ceil(font * 0.28),
      scale = 36 / font
    const mask = document.createElement('canvas')
    const w = (mask.width = Math.ceil((r.width + 2 * pad) * scale))
    const h = (mask.height = Math.ceil((r.height + 2 * pad) * scale))
    const ctx = mask.getContext('2d', { willReadFrequently: true })
    if (!ctx) return [0, 0, 0, 0]
    ctx.scale(scale, scale)
    ctx.textBaseline = 'middle'
    for (const row of heading.children) {
      const text = getComputedStyle(row)
      const box = row.getBoundingClientRect()
      ctx.font = text.fontWeight + ' ' + text.fontSize + ' ' + text.fontFamily
      ctx.letterSpacing = text.letterSpacing
      ctx.fillText(
        row.textContent ?? '',
        pad + box.left - r.left,
        pad + box.top - r.top + box.height / 2,
      )
    }
    const data = ctx.getImageData(0, 0, w, h).data
    // Soften the mask with a compact separable triangular kernel. No GPU
    // readback or per-frame font measurements are needed during a drag.
    const temp = new Float32Array(w * h),
      blur = new Float32Array(w * h)
    for (let i = 0; i < w * h; i++) {
      for (let j = -4; j <= 4; j++)
        temp[i] += ((data[4 * (i + j) + 3] || 0) * (5 - Math.abs(j))) / 25
    }
    for (let i = 0; i < w * h; i++) {
      for (let j = -4; j <= 4; j++)
        blur[i] += ((temp[i + w * j] || 0) * (5 - Math.abs(j))) / 25
      data[i * 4 + 2] = data[i * 4 + 3]
      data[i * 4 + 3] = 255
    }
    for (let i = 0; i < w * h; i++) {
      data[4 * i] = 128 + ((blur[i - 1] || 0) - (blur[i + 1] || 0)) * 1.45
      data[4 * i + 1] = 128 + ((blur[i + w] || 0) - (blur[i - w] || 0)) * 1.45
    }
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      w,
      h,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(data.buffer),
    )
    return [
      r.left - offset.m41 - pad,
      r.top + scrollY - offset.m42 - pad,
      w / scale,
      h / scale,
    ]
  }
}
