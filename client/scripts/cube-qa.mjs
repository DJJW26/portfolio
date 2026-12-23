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
    const touch = width < 600
    const page = await browser.newPage({
      viewport: { width, height: width === 320 ? 670 : 850 },
      hasTouch: touch,
      isMobile: touch,
      deviceScaleFactor: touch ? 2 : 1,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(4500)
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    await page.addInitScript(() => {
      window.music = 0
      document.addEventListener('instrument-note', () => music++)
    })
    await page.goto(url + '#cube', { waitUntil: 'networkidle' })
    const target = (selector) => page.locator('#cube ' + selector)
    const hit = (name) =>
      touch
        ? target('[data-' + name + ']').tap()
        : target('[data-' + name + ']').click()
    const read = (name) => target('[data-' + name + ']').textContent()
    const time = () => read('clock')
    const wait = (delay) => page.waitForTimeout(delay)
    const zero = '00:00.00'
    const canvas = target('canvas')
    const image = () => canvas.evaluate((c) => c.toDataURL())
    const original = await image()
    // Sample the top face above the center letter, away from the sticker seams.
    const [red, green, blue] = await canvas.evaluate((c) =>
      Array.from(c.getContext('2d').getImageData(c.width * 0.46, c.height * 0.135, 1, 1).data),
    )
    assert.ok(red > 180 && green > 145 && blue < 140, 'Yellow face starts on top')
    const cdp = await page.context().newCDPSession(page)
    async function swipe() {
      await canvas.scrollIntoViewIfNeeded()
      const box = await canvas.boundingBox()
      const x = box.x + box.width * 0.33,
        y = box.y + box.height * 0.58
      if (touch) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y }],
        })
        await wait(60)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + 62, y: y + 4 }],
        })
        await wait(100)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        })
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + 62, y + 4, { steps: 5 })
        await page.mouse.up()
      }
      await wait(300)
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    )
    assert.equal(await time(), zero)
    await page.keyboard.press('l')
    await wait(240)
    assert.equal(await read('last'), 'L')
    assert.ok((await image()) !== original)
    await page.keyboard.press('Shift+l')
    await wait(250)
    assert.equal(await read('last'), 'L′')
    assert.ok((await image()) === original, 'inverse restores picture')
    assert.equal(await time(), zero)
    for (const n of 'rudfbmes') {
      await page.keyboard.press(n)
      await page.keyboard.press('Shift+' + n)
    }
    assert.equal(
      await page.evaluate(() => window.music),
      0,
      'no piano conflicts',
    )
    await wait(850)
    assert.ok((await image()) === original, 'queued inverse moves')
    await hit('start')
    await wait(140)
    await target('[data-turn=M][data-prime=no]').click()
    await target('[data-turn=M][data-prime=yes]').click()
    assert.equal(await read('start'), 'Pause', 'manual control after solve')
    await hit('start')
    const paused = await time()
    assert.notEqual(paused, zero)
    await wait(110)
    assert.equal(await time(), paused)
    await hit('start')
    await wait(130)
    assert.notEqual(await time(), paused)
    await hit('reset')
    assert.equal(await time(), zero)
    await hit('scramble')
    const scrambled = await image()
    assert.ok(scrambled !== original)
    await swipe()
    assert.ok(scrambled !== (await image()), 'rotate view')
    assert.equal(await time(), zero)
    assert.equal(await read('count'), '0 moves')
    await hit('home')
    assert.ok(scrambled === (await image()))
    await hit('twist')
    await swipe()
    assert.equal(await read('count'), '1 move', 'swipe turns a layer')
    assert.notEqual(await time(), zero)
    await hit('solve')
    const stopped = await time()
    await wait(2200)
    assert.equal(await time(), stopped)
    assert.ok(
      (await image()) === original,
      'automatic solve returns cube to solved',
    )
    await hit('scramble')
    await wait(150)
    assert.equal(await time(), zero)
    await hit('reset')
    await page.keyboard.press('m')
    await wait(220)
    assert.equal(await time(), zero)
    await hit('scramble')
    const seq = (await read('sequence')).split(' ')
    assert.equal(seq.length, 20)
    for (const name of seq.reverse()) {
      const key = name[0].toLowerCase()
      if (name.endsWith('2')) {
        await page.keyboard.press(key)
        await page.keyboard.press(key)
      } else
        await page.keyboard.press((name.endsWith('′') ? '' : 'Shift+') + key)
      await wait(15)
    }
    assert.match(await read('status'), /^Solved in /)
    const end = await time()
    assert.notEqual(end, zero)
    await wait(850)
    assert.equal(await time(), end)
    assert.ok((await image()) === original, 'manual solve picture')
    await page.keyboard.press('Control+k')
    await page.keyboard.press('l')
    assert.equal(await read('status'), 'Solved in ' + end + '!')
    await page.keyboard.press('Escape')
    await page.close()
    console.log(
      'Passed',
      width,
      'keyboard, 3D view, layer swipes, automatic and manual timing, assisted and hand solves',
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
