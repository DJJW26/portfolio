export type Dot = { x: number; y: number }
const size = 256
const limit = 640

// A deterministic weighted sample preserves fine edges without uploading
// the source or including its metadata, pixels or file name in a link.
export function sample(source: string | ImageBitmap) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  if (typeof source === 'string') {
    ctx.font = 'bold 170px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const fit = Math.min(1, 224 / ctx.measureText(source).width)
    ctx.translate(128, 128)
    ctx.scale(fit, fit)
    ctx.fillText(source, 0, 0)
  } else {
    const fit = 224 / Math.max(source.width, source.height)
    const w = source.width * fit,
      h = source.height * fit
    ctx.drawImage(source, (size - w) / 2, (size - h) / 2, w, h)
  }
  const data = ctx.getImageData(0, 0, size, size).data
  const luma = new Float32Array(size * size)
  let total = 0,
    area = 0
  for (let i = 0; i < luma.length; i++) {
    const j = i * 4
    const alpha = data[j + 3] / 255
    luma[i] = (data[j] * 0.3 + data[j + 1] * 0.59 + data[j + 2] * 0.11) / 255
    total += alpha * luma[i]
    area += alpha
  }
  if (!area) return []
  const dark = total / area > 0.5
  const weights = new Float64Array(luma.length)
  let sum = 0
  for (let i = 0; i < luma.length; i++) {
    const a = data[i * 4 + 3] / 255
    if (a) {
      const value = luma[i]
      const edge =
        Math.abs(value - luma[i - 1]) + Math.abs(value - luma[i - size])
      sum += a * (0.025 + (dark ? 1 - value : value) ** 2 + 1.8 * edge)
    }
    weights[i] = sum
  }
  const points: Dot[] = []
  let i = 0
  for (let n = 0; n < limit; n++) {
    const target = ((n + ((n * 0.618033989 + 0.5) % 1)) * sum) / limit
    while (weights[i] <= target && i < weights.length - 1) i++
    points.push({
      x: ((i % size) - 128) / size,
      y: (Math.floor(i / size) - 128) / size,
    })
  }
  return points
}

export type Field = {
  index: number
  gravity: number
  light: number
  speed: number
  paused: boolean
  time: number
  kind: 'Text' | 'Image' | 'Sketch' | ''
  dots: Dot[]
  wells: Dot[]
}

// Each point takes two bytes. Wide sketches get their own coordinate scale.
function pack(dots: Dot[]) {
  if (!dots.length) return ''
  const extent = dots.reduce(
    (v, p) => Math.max(v, Math.abs(p.x), Math.abs(p.y)),
    0.5,
  )
  const span = Math.min(255, Math.ceil(extent * 16))
  const byte = (v: number) =>
    Math.min(255, Math.max(0, Math.round((v * 2048) / span + 128)))
  let raw = String.fromCharCode(span)
  const length = Math.min(limit, dots.length)
  for (let i = 0; i < length; i++) {
    const p = dots[Math.floor((i * dots.length) / length)]
    raw += String.fromCharCode(byte(p.x), byte(p.y))
  }
  return btoa(raw).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
function unpack(value: string) {
  if (!value) return []
  const raw = atob(value.replaceAll('-', '+').replaceAll('_', '/'))
  const unit = raw.charCodeAt(0) / 2048
  if (!unit || raw.length % 2 !== 1) throw Error('Invalid points')
  const dots: Dot[] = []
  for (let i = 1; i < raw.length; i += 2)
    dots.push({
      x: (raw.charCodeAt(i) - 128) * unit,
      y: (raw.charCodeAt(i + 1) - 128) * unit,
    })
  return dots
}

export function fieldLink(field: Field) {
  const url = new URL(location.pathname, location.origin)
  const input = (id: string) => document.getElementById(id) as HTMLInputElement
  // Reuse Color studio's validated theme parameter, excluding device quality.
  url.searchParams.set(
    'theme',
    [
      ...[0, 1, 2, 3].map((i) => input('tone-' + i).value.slice(1)),
      input('glow').value,
      input('density').value,
      Number(input('contrast').checked),
    ].join('-'),
  )
  const f = field
  url.hash =
    'field=' +
    [
      1,
      f.index,
      f.gravity,
      f.light,
      f.speed,
      Number(f.paused),
      Math.round(f.time * 100),
      f.kind,
      pack(f.wells),
      pack(f.dots),
    ].join('.')
  return url.href
}
export function readField(hash: string): Field | undefined {
  if (!hash.startsWith('#field=1.') || hash.length > 1800) return
  const parts = hash.slice(7).split('.')
  if (parts.length !== 10) return
  const [_, index, gravity, light, speed, paused, time] = parts
    .slice(0, 7)
    .map(Number)
  const kind = parts[7]
  if (
    ![index, gravity, light, speed, paused, time].every(Number.isSafeInteger) ||
    index < 0 ||
    index > 4 ||
    Math.abs(gravity) > 100 ||
    light < 0 ||
    light > 360 ||
    !speed ||
    Math.abs(speed) > 200 ||
    speed % 25 ||
    (paused !== 0 && paused !== 1) ||
    Math.abs(time) > 1e10 ||
    (kind !== '' && kind !== 'Text' && kind !== 'Image' && kind !== 'Sketch')
  )
    return
  try {
    const wells = unpack(parts[8]),
      dots = unpack(parts[9])
    if (wells.length > 3 || dots.length > limit || !!kind !== !!dots.length)
      return
    return {
      index,
      gravity,
      light,
      speed,
      paused: !!paused,
      time: time / 100,
      kind,
      wells,
      dots,
    }
  } catch {
    return
  }
}
