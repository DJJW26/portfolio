// Replace docs/ with the checked build. Pages serves that folder on organic-v8.
// Clearing it first keeps files from earlier builds out of the published site.
import assert from 'node:assert/strict'
import { cpSync, existsSync, lstatSync, readdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const docs = fileURLToPath(new URL('../../docs/', import.meta.url))
assert.ok(existsSync(dist + 'index.html'), 'Run the build first')
assert.ok(existsSync(docs + '.nojekyll'), 'Unexpected docs folder at ' + docs)
assert.ok(!lstatSync(docs.slice(0, -1)).isSymbolicLink(), 'docs must be a real folder')
// .nojekyll stays put, so an interrupted run can simply be repeated.
for (const entry of readdirSync(docs))
  if (entry !== '.nojekyll') rmSync(docs + entry, { recursive: true })
cpSync(dist, docs, { recursive: true })
console.log('docs/ now matches dist/')
