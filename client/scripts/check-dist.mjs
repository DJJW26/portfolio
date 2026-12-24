import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'

import { gzipSync } from 'node:zlib'

const dist = new URL('../dist/', import.meta.url)
const read = (path) => readFileSync(new URL(path, dist), 'utf8')
const base = '/portfolio/'
const home = read('index.html')
const archive = read('work/index.html')
const outside = read('outside-work/index.html')
for (const id of ['guitar', 'keyboard', 'tennis', 'skating', 'cube']) {
  assert.ok(home.includes(base + 'outside-work/#' + id))
  assert.equal(outside.split('id="' + id + '"').length, 2)
}
assert.ok(outside.includes('data-skate') && outside.includes('I play lawn tennis.'))
assert.ok(outside.indexOf('id="skating"') < outside.indexOf('id="cube"'))
assert.ok(outside.includes('data-tennis-court') && outside.includes('data-serve'))
assert.equal(outside.match(/data-string="/g)?.length, 6)
assert.equal(outside.match(/data-note="/g)?.length, 13)
assert.equal(outside.match(/data-chord="/g)?.length, 6)
assert.equal(outside.match(/data-turn="/g)?.length, 18)
assert.ok(outside.includes('data-scramble') && outside.includes('data-solve') && outside.includes('data-clock'))
assert.equal(outside.match(/data-monitor="/g)?.length, 2)
assert.doesNotMatch(home, /data-monitor=|instrument-audio\./)
assert.match(home, /Divij/)
assert.match(home, /id="commands"/)
assert.match(home, /id="density"/)
assert.ok(home.includes(base + 'playground/'))
assert.ok(read('playground/index.html').includes('<canvas'))
assert.ok(read('sitemap.xml').includes(base+'playground/'))
assert.match(home, /id="projects"/)
assert.match(home, /data-stage/)
assert.match(home, /data-motion-toggle/)
assert.ok(home.includes(base + 'art/form-0.webp'))
assert.doesNotMatch(home, /data-mercury-splash/)
assert.equal([...home.matchAll(/data-pose="/g)].length, 8)
assert.deepEqual([...home.matchAll(/data-project-id="([^"]+)"/g)].map(m => m[1]),
  ['flakefinder', 'hookline', 'cloudsim', 'parking-lot'])
for (const slug of ['flakefinder', 'hookline', 'cloudsim', 'parking-lot']) {
  assert.ok(home.includes(base + 'work/' + slug + '/#demo'))
  assert.ok(read('work/' + slug + '/index.html').includes('id="demo"'))
}
assert.match(home, /id="experience"/)
assert.match(home, /Mirai Innovations/)
assert.match(home, /Team Genesis/)
assert.match(home, /Meshmerize/)
assert.doesNotMatch(home, /(?:qualified|finals|finalist|qualifiers)[^.<]*?Techfest/i)
const mirai = read('work/mirai/index.html')
assert.ok(home.includes(base + 'work/mirai/'))
assert.ok(read('sitemap.xml').includes(base + 'work/mirai/'))
assert.match(mirai, /LAYER Expert System/)
assert.ok(mirai.includes(base + 'art/layer-pilot.webp'))
assert.ok(mirai.includes('id="pilot"'))
const parking = read('work/parking-lot/index.html')
assert.ok(archive.includes('Park Smart'))
assert.ok(parking.includes('https://github.com/DJJW26/traffic_park'))
assert.equal((parking.match(/data-bay=/g) ?? []).length, 20)
assert.ok(parking.includes('Check and retry'))
const robotics = read('work/robotics/index.html')
for (const id of ['rkp','kp17','lfr']) {
  assert.ok(home.includes(base+'work/robotics/#'+id))
  assert.ok(robotics.includes('id="'+id+'"'))
}
assert.ok(read('sitemap.xml').includes(base+'work/robotics/'))
assert.match(home, /id="about"/)
assert.match(home, /id="contact"/)
assert.ok(home.includes(base + 'Divij-Jhunjhunwala-Resume.pdf'))
assert.match(read('404.html'), /Page not found/)
assert.ok(existsSync(new URL('sitemap.xml', dist)))

const projects = [
  'flakefinder',
  'hookline',
  'cloudsim',
  'speech-evaluation',
  'parking-lot',
  'robotics',
]
for (const slug of projects) {
  const href = base + 'work/' + slug + '/'
  assert.ok(archive.includes(href), 'Missing archive link for ' + slug)
  const page = read('work/' + slug + '/index.html')
  assert.ok(
    page.includes('https://djjw26.github.io' + href),
    'Missing canonical URL for ' + slug,
  )
  assert.ok(page.includes(base + 'Divij-Jhunjhunwala-Resume.pdf'))
}

for (const html of [
  home,
  archive,
  outside,
  read('404.html'),
  ...projects.map((slug) => read('work/' + slug + '/index.html')),
]) {
  assert.ok(html.includes('id="palette-open"'))
  assert.ok(html.includes('id="palette"'))
  assert.equal([...html.matchAll(/data-theme="/g)].length, 12)
  assert.ok(html.includes('href="' + base + '#experience"'))
  for (const match of html.matchAll(/(?:href|src|srcset)="(\/[^"?# ]+)/g)) {
    assert.ok(match[1].startsWith(base), 'Unexpected asset path ' + match[1])
    const path = match[1].slice(base.length)
    assert.ok(
      existsSync(new URL(path, dist)),
      'Missing built resource at ' + match[1],
    )
  }
}

for (let i = 0; i < 8; i++) {
  const file = 'form-' + i + '.webp'
  const maxKiB = i === 0 ? 220 : 110
  assert.ok(home.includes(base + 'art/' + file))
  const size = statSync(new URL('art/' + file, dist)).size
  assert.ok(size > 1024, file + ' contains no usable illustration')
  assert.ok(size <= maxKiB * 1024, file + ' exceeds its still-image budget')
  const small = 'form-' + i + '.avif'
  assert.ok(home.includes(base + 'art/' + small))
  assert.ok(statSync(new URL('art/' + small, dist)).size < size, small + ' is larger than its WebP fallback')
}
const chunks = new URL('_astro/', dist)
const cube = readdirSync(chunks).find(file => /^Cube\..*\.js$/.test(file))
assert.ok(cube && outside.includes(cube) && !home.includes(cube), 'Load cube only on Outside work')
assert.ok(gzipSync(readFileSync(new URL(cube, chunks))).length < 8 * 1024, 'Cube script exceeds 8 KiB gzipped')
const deferred = readdirSync(chunks).filter((file) =>
  /^scene\..*\.js$/.test(file),
)
assert.equal(deferred.length, 1, 'Expected one separately loaded scene chunk')
const scene = deferred[0]
assert.ok(
  !home.includes(base + '_astro/' + scene),
  'The homepage must not eagerly request the scene',
)
assert.ok(
  gzipSync(readFileSync(new URL(scene, chunks))).length <= 16 * 1024,
  'The deferred scene exceeds its transfer budget',
)

console.log(
  'Verified generated pages, project links, Pages asset paths, résumé, and all eight artwork budgets.',
)
