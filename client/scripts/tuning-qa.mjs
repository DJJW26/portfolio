// Optional developer check. Install Playwright and Chromium, then run with Node 24.
import { createRequire, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const source = stripTypeScriptTypes(
  readFileSync(
    new URL('../src/scripts/instrument-audio.ts', import.meta.url),
    'utf8',
  ),
)
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
})
try {
  const page = await browser.newPage()
  const results = await page.evaluate(async (code) => {
    const results = []
    for (const rate of [44100, 48000]) {
      let context
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(1, rate, rate)
          context = this
        }
        resume() {
          return Promise.resolve()
        }
      }
      for (const kind of ['piano', 'guitar']) {
        const notes =
          kind === 'piano'
            ? Array.from({ length: 61 }, (_, i) => 36 + i)
            : [40, 43, 45, 47, 48, 50, 52, 55, 57, 59, 60, 62, 64, 66, 67]
        for (const midi of notes) {
          // Each fresh module uses a new offline context and the real voice and master bus.
          const url = URL.createObjectURL(
            new Blob([code], { type: 'text/javascript' }),
          )
          const synth = await import(url)
          URL.revokeObjectURL(url)
          synth.playNote(kind, midi)
          const data = (await context.startRendering()).getChannelData(0)
          const target = 440 * 2 ** ((midi - 69) / 12)
          // Isolate the fundamental from the intentionally stretched piano overtones.
          // Estimate its frequency from phase drift across two Hann-windowed frames.
          const size = Math.round(rate * 0.35)
          function frame(at) {
            let re = 0,
              im = 0,
              energy = 0
            for (let j = 0; j < size; j++) {
              const i = at + j
              const value =
                data[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / size))
              const angle = (2 * Math.PI * i * target) / rate
              re += value * Math.cos(angle)
              im -= value * Math.sin(angle)
              energy += value * value
            }
            return {
              phase: Math.atan2(im, re),
              power: (2 * (re * re + im * im)) / (size * energy),
            }
          }
          const first = frame(Math.round(rate * 0.1))
          const last = frame(Math.round(rate * 0.1) + size)
          const delta = last.phase - first.phase
          const measured =
            target +
            (Math.atan2(Math.sin(delta), Math.cos(delta)) * rate) /
              (2 * Math.PI * size)
          results.push({
            kind,
            midi,
            rate,
            measured,
            target,
            peak: data.reduce((p, s) => Math.max(p, Math.abs(s)), 0),
            power: Math.min(first.power, last.power),
            cents: 1200 * Math.log2(measured / target),
          })
        }
      }
    }
    return results
  }, source)
  for (const result of results) {
    assert.ok(
      result.peak > 0.01 &&
        result.peak < 1 &&
        result.power > 0.2 &&
        Math.abs(result.cents) < 1,
      JSON.stringify(result),
    )
  }
  const worst = Math.max(...results.map((r) => Math.abs(r.cents)))
  console.log(
    results.length,
    'rendered notes passed at 44.1 and 48 kHz. Largest deviation',
    worst.toFixed(3),
    'cents.',
  )
  console.table(
    results.filter((r) => [40, 69].includes(r.midi) && r.rate === 48000),
  )
} finally {
  await browser.close()
}
