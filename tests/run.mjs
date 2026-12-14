// Runs the whole suite against the production build.
//   npm run test:e2e                 → builds, serves dist on :4173, runs every check
//   BASE_URL=https://… node tests/run.mjs   → runs the browser checks against a live deploy
// First time on a new machine: npx playwright install chromium
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const external = !!process.env.BASE_URL
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173'

const suites = [
  ['reducer (state machine)', 'tests/reducer.test.mjs'],
  ['interactions: desktop / tablet / mobile', 'tests/e2e.cjs'],
  ['sound effects', 'tests/sfx.cjs'],
  ['easter eggs', 'tests/eggs.cjs'],
  ['V2: aim lab, hi-scores, channels, ASK.SH', 'tests/v2.cjs'],
  ['strategy: new matches, shelf tags, skip list, touch paging', 'tests/strategy.cjs'],
  ['assets, metadata, overflow', 'tests/assets.cjs'],
  ['above the fold', 'tests/fold.cjs'],
]

const run = (file) => new Promise((resolve) => {
  const child = spawn(process.execPath, [file], { cwd: root, stdio: 'inherit', env: { ...process.env, BASE_URL } })
  child.on('exit', (code) => resolve(code ?? 1))
})

async function waitFor(url, ms = 30000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`server did not start at ${url}`)
}

let server
if (!external) {
  server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true })
  await waitFor(BASE_URL)
}

const results = []
try {
  for (const [name, file] of suites) {
    console.log(`\n━━ ${name} ━━`)
    results.push([name, await run(file)])
  }
} finally {
  if (server) process.kill(-server.pid)
}

console.log('\n━━ summary ━━')
for (const [name, code] of results) console.log(`${code === 0 ? 'PASS' : 'FAIL'}  ${name}`)
process.exit(results.every(([, c]) => c === 0) ? 0 : 1)
