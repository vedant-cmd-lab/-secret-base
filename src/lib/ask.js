import { askChips, askFallback, askKb } from '../data/ask.js'

const norm = (t) => ` ${t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9'.+\- ]+/g, ' ').replace(/\s+/g, ' ').trim()} `

/** Picks the best knowledge-base entry for a free-text question. Returns { id, answer, links? }. */
export function askVedant(question) {
  const q = norm(question)
  if (!q.trim()) return { id: 'fallback', answer: askFallback }
  const chip = askChips.find((c) => norm(c.label) === q)
  if (chip) return askKb.find((e) => e.id === chip.id)

  const tokens = q.trim().split(' ').map((w) => w.replace(/^'+|'+$/g, ''))
  let best = null
  let bestScore = 0
  for (const entry of askKb) {
    let score = 0
    for (const raw of entry.keywords) {
      const strong = raw.startsWith('!')
      const kw = norm(strong ? raw.slice(1) : raw).trim()
      const hit = kw.includes(' ')
        ? q.includes(` ${kw} `) || q.includes(` ${kw}`)
        : tokens.some((w) => w === kw || (kw.length >= 5 && w.startsWith(kw)) || w === `${kw}s`)
      if (hit) score += strong ? 3 : kw.includes(' ') ? 2 : 1
    }
    if (score > bestScore) { best = entry; bestScore = score }
  }
  return best ?? { id: 'fallback', answer: askFallback }
}
