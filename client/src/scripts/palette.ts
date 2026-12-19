export {}

const root = document.documentElement
const panel = document.querySelector<HTMLElement>('#palette')!
const opener = document.querySelector<HTMLButtonElement>('#palette-open')!
const presets = panel.querySelectorAll<HTMLButtonElement>('[data-theme]')
const rows = Array.from(panel.querySelectorAll('.tone'), (row) =>
  Array.from(row.querySelectorAll('input')),
)
const names = ['frame', 'ink', 'accent', 'metal']
const key = 'mercury-palette-v1'
const glowKey = 'mercury-glow-v1'
const glow = panel.querySelector<HTMLInputElement>('#glow')!
const density = panel.querySelector<HTMLInputElement>('#density')!
const contrast = panel.querySelector<HTMLInputElement>('#contrast')!
const qualityOptions = panel.querySelectorAll<HTMLButtonElement>(
  '[data-quality-option]',
)
const favorites = panel.querySelector<HTMLElement>('#saved-themes')!
const saveButton = panel.querySelector<HTMLButtonElement>('#save-theme')!
const shareUrl = panel.querySelector<HTMLInputElement>('#theme-url')!
const studioKey = 'mercury-studio-v1'
const favoritesKey = 'mercury-favorites-v1'
let library: string[] = []
let quality = 'auto'
const feedback = panel.querySelector('small')!
let colors = presets[0].dataset.theme!.split(',')
// One compact, strictly validated format for both shared links and saved looks.
// Rendering quality belongs to the device, so links never change it.
function encode() {
  return [
    ...colors.map((c) => c.slice(1)),
    glow.value,
    density.value,
    Number(contrast.checked),
  ].join('-')
}
function decode(value: unknown) {
  if (
    typeof value !== 'string' ||
    !/^([a-f0-9]{6}-){4}\d{1,3}-\d{2,3}-[01]$/i.test(value)
  )
    return
  const parts = value.toLowerCase().split('-')
  if (+parts[4] > 150 || +parts[5] < 40 || +parts[5] > 100) return
  return {
    palette: parts.slice(0, 4).map((c) => '#' + c),
    glow: parts[4],
    density: parts[5],
    protect: parts[6] === '1',
  }
}
function load(value: string) {
  const look = decode(value)
  if (!look) return
  colors = look.palette
  glow.value = look.glow
  density.value = look.density
  contrast.checked = look.protect
}
let saved = false
try {
  const values = localStorage.getItem(key)?.toLowerCase().split(',')
  if (values?.length === 4 && values.every((c) => /^#[0-9a-f]{6}$/.test(c))) {
    colors = values
    saved = true
  }
  const intensity = Number(localStorage.getItem(glowKey) || '1')
  if (intensity >= 0 && intensity <= 1.5)
    glow.value = String(Math.round(intensity * 100))
  const options = JSON.parse(localStorage.getItem(studioKey) || '{}')
  if (
    qualityOptions.length &&
    Array.from(qualityOptions).some(
      (b) => b.dataset.qualityOption === options.quality,
    )
  )
    quality = options.quality
  if (
    Number.isInteger(options.density) &&
    options.density >= 40 &&
    options.density <= 100
  )
    density.value = String(options.density)
  contrast.checked = options.protect !== false
  const stored = JSON.parse(localStorage.getItem(favoritesKey) || '[]')
  if (Array.isArray(stored)) library = stored.filter((v) => decode(v))
} catch {}
const shared = new URL(location.href).searchParams.get('theme')
if (shared) load(shared)

function rgb(c: string) {
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
}
function light(c: string) {
  const [r, g, b] = rgb(c).map((n) =>
    n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function hsl(c: string) {
  const [r, g, b] = rgb(c),
    max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2
  const h =
    d === 0
      ? 0
      : max === r
        ? (g - b) / d
        : max === g
          ? 2 + (b - r) / d
          : 4 + (r - g) / d
  return [(h * 60 + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]
}
function recolor(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l)
  return (
    '#' +
    [0, 8, 4]
      .map((n) => {
        const k = (n + h / 30) % 12
        return Math.round(
          255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))),
        )
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
  )
}
function ratio(a: string, b: string) {
  const x = light(a),
    y = light(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
function foreground(c: string) {
  return ratio(c, '#000000') > ratio(c, '#ffffff') ? '#000000' : '#ffffff'
}
// Shift toward the higher-contrast extreme without changing the requested swatch.
function readable(c: string, bg: string) {
  if (!contrast.checked || ratio(c, bg) >= 4.5) return c
  const target = foreground(bg)
  const start = rgb(c),
    end = rgb(target)
  for (let step = 1; step < 32; step++) {
    const tone =
      '#' +
      start
        .map((v, i) =>
          Math.round((v + ((end[i] - v) * step) / 32) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    if (ratio(tone, bg) >= 4.5) return tone
  }
  return target
}
function render(save = true, source?: HTMLInputElement) {
  shareUrl.hidden = true
  root.toggleAttribute('data-recolor', save)
  const [bg, ink, accent] = colors
  rows.forEach(([slider, hex, swatch], i) => {
    const c = colors[i]
    root.style.setProperty('--' + names[i], c)
    // A dark color can round several adjacent hues to the same RGB value.
    // Update only the edited control group so other thumbs stay in place.
    if (!source || source === hex || source === swatch)
      slider.value = String(Math.round(hsl(c)[0]) % 360)
    if (source !== hex) hex.value = c
    if (source !== swatch) swatch.value = c
  })
  const safeAccent = readable(accent, bg)
  const safeInk = readable(ink, bg)
  root.style.setProperty('--ink', safeInk)
  root.style.setProperty('--readable-accent', safeAccent)
  root.style.setProperty('--art-accent', accent)
  root.toggleAttribute('data-protected', accent !== safeAccent)
  if (contrast.checked) {
    const muted =
      '#' +
      rgb(safeInk)
        .map((n, i) =>
          Math.round(255 * (0.72 * n + 0.28 * rgb(bg)[i]))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    root.style.setProperty('--muted', readable(muted, bg))
  } else root.style.removeProperty('--muted')
  const intensity = String(glow.valueAsNumber / 100)
  root.style.setProperty('--density', String(density.valueAsNumber / 100))
  root.dataset.quality = quality
  qualityOptions.forEach((btn) =>
    btn.setAttribute(
      'aria-pressed',
      String(quality === btn.dataset.qualityOption),
    ),
  )
  for (const range of [glow, density]) {
    const amount = panel.querySelector<HTMLOutputElement>(
      'output[for=' + range.id + ']',
    )!
    amount.value = range.value + '%'
    range.setAttribute('aria-valuetext', amount.value)
  }
  root.style.setProperty('--glow', intensity)
  root.toggleAttribute(
    'data-custom',
    accent !== '#82f6ec' || colors[3] !== '#ae8aff' || light(bg) > 0.4,
  )
  root.style.setProperty('--on-accent', foreground(safeAccent))
  const look = encode()
  saveButton.textContent = library.includes(look) ? 'Remove' : 'Save'
  Array.from(favorites.children).forEach((el, i) =>
    el.setAttribute('aria-pressed', String(look === library[i])),
  )
  const bright = light(bg) > 0.4
  root.style.colorScheme = bright ? 'light' : 'dark'
  panel.toggleAttribute('data-light', bright)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', bg)
  presets.forEach((b) =>
    b.setAttribute(
      'aria-pressed',
      String(b.dataset.theme === colors.join(',')),
    ),
  )
  if (save) {
    const url = new URL(location.href)
    if (url.searchParams.has('theme')) {
      url.searchParams.delete('theme')
      history.replaceState(history.state, '', url)
    }
    try {
      localStorage.setItem(
        studioKey,
        JSON.stringify({
          quality,
          density: density.valueAsNumber,
          protect: contrast.checked,
        }),
      )
      localStorage.setItem(key, colors.join(','))
      localStorage.setItem(glowKey, intensity)
      saved = true
    } catch {
      saved = false
    }
  }
  const adjusted = ink !== safeInk || accent !== safeAccent
  const warning = contrast.checked
    ? ''
    : ratio(ink, bg) < 4.5
      ? 'Low text contrast'
      : ratio(accent, bg) < 4.5
        ? 'Low accent contrast'
        : ''
  feedback.toggleAttribute('data-warning', !!warning)
  const message =
    warning ||
    (adjusted
      ? 'Contrast adjusted'
      : save && !saved
        ? 'This page only'
        : !save && decode(shared)
          ? 'Shared theme'
          : saved
            ? 'Applied on this device'
            : 'Choose a palette or mix your own')
  if (feedback.textContent !== message) feedback.textContent = message
  window.dispatchEvent(new Event('mercury-color'))
}
rows.forEach(([slider, hex, swatch], i) => {
  // Near black and white several adjacent hues can round to the same RGB.
  slider.onkeydown = (event) => {
    const direction =
      event.key === 'ArrowRight' || event.key === 'ArrowUp'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
          ? -1
          : 0
    if (!direction) return
    event.preventDefault()
    const [, s, l] = hsl(colors[i])
    for (let n = 1; n <= 360; n++) {
      const angle = (slider.valueAsNumber + n * direction + 360) % 360
      const next = recolor(angle, s || 0.65, l === 0 || l === 1 ? 0.5 : l)
      if (next !== colors[i]) {
        slider.value = String(angle)
        colors[i] = next
        render(true, slider)
        break
      }
    }
  }
  slider.oninput = () => {
    const [, s, l] = hsl(colors[i])
    colors[i] = recolor(
      slider.valueAsNumber,
      s || 0.65,
      l === 0 || l === 1 ? 0.5 : l,
    )
    render(true, slider)
  }
  swatch.oninput = () => {
    colors[i] = swatch.value
    render(true, swatch)
  }
  hex.onfocus = () => hex.select()
  hex.oninput = () => {
    if (/^#?[a-f0-9]{6}$/i.test(hex.value)) {
      colors[i] = '#' + hex.value.slice(-6).toLowerCase()
      render(true, hex)
    }
  }
  hex.onblur = () => (hex.value = colors[i])
  hex.onkeydown = (e) => {
    if (e.key === 'Enter') hex.blur()
  }
})
function showLibrary() {
  favorites.parentElement!.hidden = !library.length
  favorites.replaceChildren(
    ...library.map((value, i) => {
      const btn = document.createElement('button')
      const [bg, , accent, metal] = decode(value)!.palette
      btn.style.setProperty('--a', accent)
      btn.style.setProperty('--b', bg)
      btn.style.setProperty('--m', metal)
      btn.setAttribute(
        'aria-label',
        'Saved theme ' + (i + 1) + ', ' + accent + ' on ' + bg,
      )
      btn.onclick = () => {
        load(value)
        render()
      }
      return btn
    }),
  )
}
saveButton.onclick = () => {
  const value = encode()
  const remove = library.includes(value)
  const next = remove ? library.filter((v) => v !== value) : [...library, value]
  try {
    localStorage.setItem(favoritesKey, JSON.stringify(next))
  } catch {
    feedback.textContent = 'Device storage unavailable'
    return
  }
  library = next
  showLibrary()
  render()
  feedback.textContent = remove ? 'Theme removed' : 'Theme saved on this device'
}
panel.querySelector<HTMLButtonElement>('#share-theme')!.onclick = async () => {
  const url = new URL(location.pathname, location.origin)
  url.searchParams.set('theme', encode())
  try {
    await navigator.clipboard.writeText(url.href)
    feedback.textContent = 'Theme link copied'
  } catch {
    shareUrl.hidden = false
    shareUrl.value = url.href
    shareUrl.focus()
    shareUrl.select()
    feedback.textContent = 'Copy the selected link'
  }
}
panel.querySelector<HTMLButtonElement>('#random-theme')!.onclick = () => {
  const hue = Math.random() * 360
  const complement = hue + (Math.random() < 0.5 ? 55 : 155) + Math.random() * 25
  const bg = recolor(complement, 0.46, 0.045)
  colors = [
    bg,
    recolor(hue, 0.5, 0.96),
    recolor(hue, 0.94, 0.67),
    recolor(complement, 0.9, 0.66),
  ]
  render()
}
qualityOptions.forEach(
  (btn) =>
    (btn.onclick = () => {
      quality = btn.dataset.qualityOption!
      render()
    }),
)
for (const input of [glow, density, contrast])
  input.oninput = () => render(true, input)
presets.forEach(
  (b) =>
    (b.onclick = () => {
      colors = b.dataset.theme!.split(',')
      render()
    }),
)
panel.querySelector<HTMLButtonElement>('#reset-theme')!.onclick = () => {
  glow.value = '100'
  density.value = '100'
  quality = 'auto'
  contrast.checked = true
  presets[0].click()
}
showLibrary()
render(false)
// Open opposite the form so the effect of each adjustment is visible.
function dock() {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-pose]'),
    (node) => node.getBoundingClientRect(),
  )
  const distance = (r: DOMRect) =>
    Math.abs(r.top + r.height / 2 - innerHeight / 2)
  const nearest = candidates.sort((a, b) => distance(a) - distance(b))[0]
  if (!nearest) return
  panel.toggleAttribute(
    'data-high',
    nearest.top + nearest.height / 2 > innerHeight / 2,
  )
  panel.toggleAttribute(
    'data-left',
    nearest.left + nearest.width / 2 >= innerWidth / 2,
  )
}
panel.addEventListener('beforetoggle', (e) => {
  if ((e as ToggleEvent).newState === 'open') dock()
})
if (!('showPopover' in HTMLElement.prototype)) {
  panel.hidden = true
  opener.onclick = () => {
    dock()
    panel.hidden = !panel.hidden
  }
  panel.querySelector<HTMLButtonElement>('header [popovertarget]')!.onclick =
    () => {
      panel.hidden = true
      opener.focus()
    }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') panel.hidden = true
  })
}
// A narrow screen can fit exactly the preset grid and hide every slider.
const jump = panel.querySelector<HTMLButtonElement>('#studio-jump')!
function updateJump() {
  jump.hidden = panel.scrollHeight <= panel.clientHeight
  const label =
    panel.scrollTop > (panel.scrollHeight - panel.clientHeight) / 2
      ? 'Presets ↑'
      : 'Adjust ↓'
  if (jump.textContent !== label) jump.textContent = label
}
jump.onclick = () => {
  const bottom = panel.scrollHeight - panel.clientHeight
  panel.scrollTop = panel.scrollTop > bottom / 2 ? 0 : bottom
}
panel.addEventListener('scroll', updateJump)
new ResizeObserver(updateJump).observe(panel)
opener.hidden = false

// A local keyboard sequence. Never read keystrokes from forms or dialogs.
let sequence = 0,
  lastKey = 0
window.addEventListener('keydown', (e) => {
  if (
    e.isComposing ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.defaultPrevented ||
    (e.target instanceof Element &&
      e.target.closest('dialog,input,textarea,select,[contenteditable]'))
  ) {
    sequence = 0
    return
  }
  if (e.repeat || e.key === 'Shift') return
  const key = e.key.toLowerCase()
  const now = performance.now()
  if (now - lastKey > 1400) sequence = 0
  lastKey = now
  sequence = key === 'divij'[sequence] ? sequence + 1 : +(key === 'd')
  if (sequence !== 5) return
  sequence = 0
  colors = ['#10041d', '#fff5f3', '#ffba5e', '#ff42b7']
  glow.value = '126'
  render()
})
