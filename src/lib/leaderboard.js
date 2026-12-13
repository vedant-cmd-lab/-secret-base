/*
 * IGL AIM LAB · HI-SCORE board.
 *
 * With VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY set (see .env.example and supabase/schema.sql), scores are
 * read from / written to the `aim_scores` table through Supabase's REST API (no SDK needed). Without them,
 * or if the network call fails for any reason, the board quietly falls back to localStorage, seeded with
 * baseline scores, so it always works and never throws.
 */
const env = import.meta.env || {} // undefined outside Vite (unit tests)
const URL_ = env.VITE_SUPABASE_URL
const KEY = env.VITE_SUPABASE_ANON_KEY
const LOCAL_KEY = 'secret-base:aim-scores'
export const TOP_N = 5
export const SEED = [
  { initials: 'VED', score: 28, accuracy: 93, created_at: '2026-01-01T00:00:00.000Z' },
  { initials: 'IGL', score: 24, accuracy: 89, created_at: '2026-01-01T00:00:01.000Z' },
  { initials: 'MU1', score: 21, accuracy: 85, created_at: '2026-01-01T00:00:02.000Z' },
]
export const remoteEnabled = Boolean(URL_ && KEY)

const byRank = (a, b) => b.score - a.score || b.accuracy - a.accuracy || String(a.created_at).localeCompare(String(b.created_at))

/** Arcade initials: exactly three characters, A–Z or 0–9 (the seeds include "MU1"). Typed input is A–Z only. */
export const cleanInitials = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)
export function validEntry(e) {
  return !!e && /^[A-Z0-9]{3}$/.test(e.initials) && Number.isInteger(e.score) && e.score >= 0 && e.score <= 99
    && Number.isInteger(e.accuracy) && e.accuracy >= 0 && e.accuracy <= 100
}

function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null')
    if (Array.isArray(raw)) { const ok = raw.filter(validEntry); if (ok.length) return ok }
  } catch { /* corrupt or blocked storage: start from the seeds */ }
  return SEED.map((e) => ({ ...e }))
}
function writeLocal(list) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 50))) } catch { /* private mode */ }
}

async function rest(path, init = {}) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 4000)
  try {
    const res = await fetch(`${URL_.replace(/\/$/, '')}/rest/v1/${path}`, {
      ...init,
      signal: ctl.signal,
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...init.headers },
    })
    if (!res.ok) throw new Error(`supabase ${res.status}`)
    const text = await res.text() // inserts with Prefer: return=minimal answer 201 with an empty body
    return text ? JSON.parse(text) : null
  } finally { clearTimeout(timer) }
}

/** Top scores, best first. Always resolves. `source` says where they came from: 'supabase' | 'local'. */
export async function getTopScores(n = TOP_N) {
  if (remoteEnabled) {
    try {
      const rows = await rest(`aim_scores?select=initials,score,accuracy,created_at&order=score.desc,accuracy.desc,created_at.asc&limit=${n}`)
      if (Array.isArray(rows)) return { scores: rows.filter(validEntry), source: 'supabase' }
    } catch { /* fall through to the local board */ }
  }
  return { scores: readLocal().sort(byRank).slice(0, n), source: 'local' }
}

/**
 * Saves a run and returns the refreshed board plus the saved entry (to highlight it).
 * Invalid entries are rejected without saving.
 */
export async function submitScore({ initials, score, accuracy }) {
  const entry = { initials: cleanInitials(initials), score: Math.round(score), accuracy: Math.round(accuracy), created_at: new Date().toISOString() }
  if (!validEntry(entry)) return { ...(await getTopScores()), entry: null }
  if (remoteEnabled) {
    try {
      await rest('aim_scores', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ initials: entry.initials, score: entry.score, accuracy: entry.accuracy }) })
      const board = await getTopScores()
      if (board.source === 'supabase') return { ...board, entry }
    } catch { /* fall back to local below */ }
  }
  const list = [...readLocal(), entry].sort(byRank)
  writeLocal(list)
  return { scores: list.slice(0, TOP_N), source: 'local', entry }
}
