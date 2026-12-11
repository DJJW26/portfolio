import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'

import { gzipSync } from 'node:zlib'

const dist = new URL('../dist/', import.meta.url)
const read = path => readFileSync(new URL(path, dist), 'utf8')
const base = '/portfolio/'
const home = read('index.html')
const archive = read('work/index.html')
assert.match(home, /Divij/)
assert.match(home, /id="projects"/)
assert.match(home, /data-hero-sequence/)
assert.match(home, /id="mercury-descent"/)
assert.match(home, /data-mercury-poster/)
assert.match(home, /data-hero-droplets/)
assert.match(home, /data-mercury-field/)
assert.match(home, /data-mercury-splash/)
assert.match(home, /<source[^>]+min-resolution: 2dppx[^>]+hero-4k\.webp/)
assert.match(home, /data-project-depth/)
assert.match(home, /id="about"/)
assert.match(home, /id="contact"/)
assert.ok(home.includes(base + 'Divij-Jhunjhunwala-Resume.pdf'))
assert.match(read('404.html'), /Page not found/)
assert.ok(existsSync(new URL('sitemap.xml', dist)))

const projects = ['flakefinder', 'hookline', 'cloudsim', 'speech-evaluation', 'parking-lot']
for (const slug of projects) {
  const href = base + 'work/' + slug + '/'
  assert.ok(archive.includes(href), 'Missing archive link for ' + slug)
  const page = read('work/' + slug + '/index.html')
  assert.ok(page.includes('https://djjw26.github.io' + href), 'Missing canonical URL for ' + slug)
  assert.ok(page.includes(base + 'Divij-Jhunjhunwala-Resume.pdf'))
}

for (const html of [home, archive, read('404.html'), ...projects.map(slug => read('work/' + slug + '/index.html'))]) {
  for (const match of html.matchAll(/(?:href|src|srcset)="(\/portfolio\/[^"?# ]+)/g)) {
    const path = match[1].slice(base.length)
    assert.ok(existsSync(new URL(path, dist)), 'Missing built resource at ' + match[1])
  }
}

for (const [file, maxKiB] of [['hero.webp', 220], ['hero-mobile.webp', 140], ['hero-4k.webp', 300]]) {
  const size = statSync(new URL('art/' + file, dist)).size
  assert.ok(size <= maxKiB * 1024, file + ' exceeds its still-image budget')
}
const chunks = new URL('_astro/', dist)
const deferred = readdirSync(chunks).filter(file => /^scene\..*\.js$/.test(file))
assert.equal(deferred.length, 1, 'Expected one separately loaded scene chunk')
const scene = deferred[0]
assert.ok(!home.includes(base + '_astro/' + scene), 'The homepage must not eagerly request the scene')
assert.ok(gzipSync(readFileSync(new URL(scene, chunks))).length <= 1024 * 1024, 'The deferred scene exceeds its transfer budget')

console.log('Verified generated pages, project links, Pages asset paths, résumé, and hero poster budgets.')
