// Optional Chromium integration test. Pass the full Outside work URL.
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const url = process.argv[2] || 'http://localhost:4321/portfolio/outside-work/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
})
try {
  const errors = []
  for (const width of [1366, 390, 320]) {
    const touch = width < 500
    const page = await browser.newPage({
      viewport: { width, height: touch ? 824 : 920 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(4000)
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    await page.addInitScript(() => {
      window.notes = []
      document.addEventListener('instrument-note', (e) =>
        notes.push(e.detail.midi),
      )
      window.AudioContext = class extends AudioContext {
        constructor(opts) {
          super(opts)
          window.ac = this
        }
        createDynamicsCompressor() {
          const out = super.createDynamicsCompressor()
          window.meter = this.createAnalyser()
          out.connect(window.meter)
          return out
        }
      }
    })
    await page.goto(url + '#guitar', { waitUntil: 'networkidle' })
    const notes = () => page.evaluate(() => window.notes.splice(0))
    const target = (selector) => page.locator(selector)
    const play = (selector) =>
      touch ? target(selector).tap() : target(selector).click()
    const position = async (selector, portion = 0.5) => {
      const b = await target(selector).boundingBox()
      return { x: b.x + b.width / 2, y: b.y + b.height * portion }
    }
    const peak = () =>
      page.evaluate(() => {
        const buf = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(buf)
        return Math.max(...buf)
      })
    assert.equal(await page.evaluate(() => !!window.ac), false, 'no autoplay')
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    )
    await play('[data-string="0"]')
    await page.waitForFunction(() => window.ac?.currentTime > 0.065)
    assert.deepEqual(await notes(), [40])
    assert.ok((await peak()) > 0.005, 'audible guitar')
    assert.match(await target('#guitar output').textContent(), /82.41/)
    const cdp = await page.context().newCDPSession(page)
    const finger = (type, pts) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: pts.map((pt, id) => ({ ...pt, id })),
      })
    const sweep = async (a, b) => {
      if (touch) {
        await finger('touchStart', [a])
        await page.waitForTimeout(60)
        await finger('touchMove', [b])
        await page.waitForTimeout(100)
        await finger('touchEnd', [])
      } else {
        await page.mouse.move(a.x, a.y)
        await page.mouse.down()
        await page.mouse.move(b.x, b.y)
        await page.mouse.up()
      }
    }
    await sweep(
      await position('[data-string="0"]'),
      await position('[data-string="5"]'),
    )
    assert.deepEqual(await notes(), [40, 45, 50, 55, 59, 64])
    await page.waitForTimeout(430)
    await sweep(
      await position('[data-string="5"]', 0.97),
      await position('[data-string="0"]'),
    )
    assert.deepEqual(await notes(), [64, 59, 55, 50, 45, 40])
    await page.waitForTimeout(500)
    await play('[data-strum=up]')
    await page.waitForTimeout(330)
    assert.deepEqual(await notes(), [64, 59, 55, 50, 45, 40], 'strum up')
    const chords = {
      C: [48, 52, 55, 60, 64],
      G: [43, 47, 50, 55, 59, 67],
      D: [50, 57, 62, 66],
      Am: [45, 52, 57, 60, 64],
      Em: [40, 47, 52, 55, 59, 64],
    }
    for (const [name, expected] of Object.entries(chords)) {
      await play('[data-chord="' + name + '"]')
      await play('[data-strum=down]')
      await page.waitForTimeout(310)
      assert.deepEqual(await notes(), expected)
    }
    await play('[data-chord="Open"]')
    await page.keyboard.press('6')
    assert.deepEqual(await notes(), [64])
    await play('[data-strum=down]')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(320)
    assert.ok((await notes()).length < 6)
    assert.ok((await peak()) < 0.001)
    await page.evaluate(() =>
      document
        .getElementById('keyboard')
        .scrollIntoView({ behavior: 'instant' }),
    )
    await page.waitForTimeout(140)
    const piano = (n) => '[data-note="' + n + '"]'
    if (touch) {
      const pts = await Promise.all(
        [0, 4, 7].map((n) => position(piano(n), 0.83)),
      )
      await finger('touchStart', pts)
      await page.waitForTimeout(120)
      assert.deepEqual((await notes()).sort(), [60, 64, 67])
      assert.equal(await target('.key.pressed').count(), 3)
      await finger('touchEnd', [])
      await page.waitForTimeout(80)
      assert.equal(await target('.key.pressed').count(), 0)
    } else {
      for (const n of 'adg') await page.keyboard.down(n)
      assert.deepEqual(await notes(), [60, 64, 67])
      assert.equal(await target('.key.pressed').count(), 3)
      for (const n of 'adg') await page.keyboard.up(n)
      assert.equal(await target('.key.pressed').count(), 0)
      await page.keyboard.press('Control+k')
      await page.keyboard.press('a')
      assert.deepEqual(await notes(), [])
      await page.keyboard.press('Escape')
    }
    await play('.sustain')
    await play(piano(9))
    await page.waitForTimeout(420)
    assert.ok((await peak()) > 0.002, 'sustained piano')
    assert.deepEqual(await notes(), [69])
    assert.match(await target('#keyboard output').textContent(), /440.00/)
    await play('.sustain')
    await page.waitForTimeout(380)
    assert.ok((await peak()) < 0.001, 'pedal released')
    await sweep(await position(piano(0), 0.84), await position(piano(5), 0.84))
    assert.deepEqual(await notes(), [60, 65])
    await page.waitForTimeout(430)
    await play('[data-shift="12"]')
    await play(piano(1))
    assert.deepEqual(await notes(), [73])
    await target(piano(2)).focus()
    await page.keyboard.press('Enter')
    assert.deepEqual(await notes(), [74])
    await target('#keyboard input').fill('0')
    await page.waitForTimeout(250)
    await play(piano(9))
    await page.waitForTimeout(80)
    assert.ok((await peak()) < 0.001, 'mute')
    assert.equal(await target('#guitar input').inputValue(), '0')
    await play('#keyboard .monitor button')
    await page.close()
    console.log(
      'Passed',
      width,
      touch ? 'touch' : 'mouse',
      'controls, chord voicings, audible output, sustain, mute, stop',
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
