import { useCallback, useEffect, useRef, useState } from 'react'
import { RANKS, ROUND_MS, TARGET_MS, shareText, summarize } from '../../lib/aim.js'
import { TOP_N, cleanInitials, getTopScores, submitScore } from '../../lib/leaderboard.js'
import './AimLab.css'

const rnd = (a, b) => a + Math.random() * (b - a)
/** A spot inside the playfield (percent), not too close to the last one. */
function spot(prev) {
  for (let i = 0; i < 12; i++) {
    const p = { x: rnd(9, 91), y: rnd(12, 88) }
    if (!prev || Math.hypot(p.x - prev.x, (p.y - prev.y) * 0.75) > 22) return p
  }
  return { x: rnd(9, 91), y: rnd(12, 88) }
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* fall back below */ }
  try {
    const ta = Object.assign(document.createElement('textarea'), { value: text })
    ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'
    document.body.appendChild(ta); ta.select()
    const ok = document.execCommand('copy'); ta.remove(); return ok
  } catch { return false }
}

/**
 * PLAY-01 · IGL AIM LAB: a 15-second aim & reaction benchmark on the CRT.
 * ready → live (targets, HUD) → done (rank, COPY SCORE, initials → HI-SCORE board).
 * `startSignal` bumps when A / Enter / Start is pressed on the console, which starts (or restarts) a round.
 */
export default function AimLab({ cartridge, sfx, startSignal }) {
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ hits: 0, misses: 0, left: ROUND_MS })
  const [target, setTarget] = useState(null) // { x, y, id, born }
  const [miss, setMiss] = useState(null) // { x, y, id } little "miss" marker
  const [result, setResult] = useState(null)
  const [board, setBoard] = useState({ scores: [], source: 'local' })
  const [initials, setInitials] = useState('')
  const [saved, setSaved] = useState(null) // the entry we just submitted
  const [copied, setCopied] = useState(false)
  const run = useRef(null) // live round bookkeeping
  const field = useRef(null)

  useEffect(() => {
    let alive = true
    getTopScores().then((b) => { if (alive) setBoard(b) })
    return () => { alive = false }
  }, [])

  const spawn = useCallback((prev) => {
    const r = run.current
    const t = { ...spot(prev), id: (r.n = r.n + 1), born: performance.now() }
    r.target = t
    setTarget(t)
  }, [])

  const finish = useCallback(() => {
    const r = run.current
    if (!r || r.done) return
    r.done = true
    clearInterval(r.timer)
    const res = summarize(r.hits, r.misses, r.reactions)
    setTarget(null)
    setResult(res)
    setStatus('done')
    sfx(res.rank.name === 'ASCENDANT 3' ? 'fanfare' : 'boot')
  }, [sfx])

  const start = useCallback(() => {
    if (run.current?.timer) clearInterval(run.current.timer)
    const r = { hits: 0, misses: 0, reactions: [], n: 0, t0: performance.now(), target: null, done: false, timer: 0 }
    run.current = r
    setHud({ hits: 0, misses: 0, left: ROUND_MS })
    setResult(null); setSaved(null); setCopied(false); setMiss(null)
    setStatus('live')
    spawn(null)
    r.timer = setInterval(() => {
      const now = performance.now()
      const left = Math.max(0, ROUND_MS - (now - r.t0))
      setHud((h) => ({ ...h, left }))
      if (left <= 0) return finish()
      if (r.target && now - r.target.born > TARGET_MS) spawn(r.target) // too slow: it moves
    }, 50)
  }, [spawn, finish])

  useEffect(() => () => clearInterval(run.current?.timer), [])

  // A / Enter / Start from the console or keyboard.
  const lastSignal = useRef(startSignal)
  useEffect(() => {
    if (startSignal === lastSignal.current) return
    lastSignal.current = startSignal
    if (status !== 'live') start() // eslint-disable-line react-hooks/set-state-in-effect -- external button press
  }, [startSignal, status, start])

  const hit = (e) => {
    e.stopPropagation()
    const r = run.current
    if (!r || r.done || !r.target) return
    r.hits += 1
    r.reactions.push(Math.round(performance.now() - r.target.born))
    sfx('click')
    setHud((h) => ({ ...h, hits: r.hits }))
    spawn(r.target)
  }
  const missed = (e) => {
    const r = run.current
    if (!r || r.done) return
    r.misses += 1
    setHud((h) => ({ ...h, misses: r.misses }))
    const box = field.current.getBoundingClientRect()
    setMiss({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100, id: r.misses })
  }

  const copy = async () => {
    sfx('click')
    if (await copyText(shareText(result))) { setCopied(true); setTimeout(() => setCopied(false), 1800) }
  }
  const submit = async (e) => {
    e.preventDefault()
    if (initials.length !== 3 || saved) return
    sfx('click')
    const b = await submitScore({ initials, score: result.score, accuracy: result.accuracy })
    setBoard(b)
    setSaved(b.entry)
  }

  const shots = hud.hits + hud.misses
  const acc = shots ? Math.round((hud.hits / shots) * 100) : 100
  const style = { '--accent': cartridge.color }

  if (status === 'live') {
    return (
      <div className="scr aim aim-live" style={style}>
        <div className="aim-hud scr-pixel" aria-hidden="true">
          <span>TIME <b className="aim-time">{(hud.left / 1000).toFixed(1)}</b></span>
          <span>SCORE <b className="aim-score">{hud.hits}</b></span>
          <span>ACC <b>{acc}%</b></span>
        </div>
        <div className="aim-field" ref={field} onPointerDown={missed}>
          {target && (
            <button
              type="button" key={target.id} className="aim-target" aria-label="Target"
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              onPointerDown={hit} onClick={(e) => { if (e.detail === 0) hit(e) }}
            >
              <span className="aim-ring" /><span className="aim-core" />
            </button>
          )}
          {miss && <span key={miss.id} className="aim-miss scr-pixel" style={{ left: `${miss.x}%`, top: `${miss.y}%` }} aria-hidden="true">✕</span>}
        </div>
      </div>
    )
  }

  const boardList = (
    <section className="aim-board" aria-label="HI-SCORE board">
      <p className="scr-pixel aim-board-title">HI-SCORE</p>
      <ol>
        {Array.from({ length: TOP_N }, (_, i) => {
          const e = board.scores[i]
          const mine = e && saved && e.initials === saved.initials && e.score === saved.score && e.created_at === saved.created_at
          return (
            <li key={i} className={mine ? 'is-mine' : ''}>
              <span className="scr-pixel aim-board-pos">{i + 1}</span>
              <span className="scr-pixel aim-board-name">{e ? e.initials : '---'}</span>
              <span className="aim-board-score">{e ? e.score : ''}</span>
              <span className="aim-board-acc">{e ? `${e.accuracy}%` : ''}</span>
            </li>
          )
        })}
      </ol>
      <p className="aim-board-src">{board.source === 'supabase' ? 'GLOBAL BOARD' : 'LOCAL BOARD · THIS DEVICE'}</p>
    </section>
  )

  if (status === 'done' && result) {
    return (
      <div className="scr aim aim-done" style={style}>
        <div className="aim-result">
          <p className="scr-pixel aim-kicker">TIME! · IGL AIM LAB</p>
          <div className="aim-rank scr-pixel" style={{ '--rank': result.rank.color }}>
            <span className="aim-rank-label">RANK</span>
            <b className="aim-rank-name">{result.rank.name}</b>
          </div>
          <dl className="aim-stats">
            <div><dt className="scr-pixel">SCORE</dt><dd className="aim-final-score">{result.score}</dd></div>
            <div><dt className="scr-pixel">ACCURACY</dt><dd className="aim-final-acc">{result.accuracy}%</dd></div>
            <div><dt className="scr-pixel">AVG REACTION</dt><dd className="aim-final-ms">{result.avgMs ? `${result.avgMs}ms` : '—'}</dd></div>
          </dl>
          <div className="aim-actions">
            <button type="button" className="scr-pixel aim-btn aim-copy" onClick={copy}>{copied ? 'COPIED ✓' : 'COPY SCORE'}</button>
            <button type="button" className="scr-pixel aim-btn aim-again" onClick={() => { sfx('click'); start() }}>PLAY AGAIN</button>
          </div>
          {saved ? (
            <p className="scr-pixel aim-saved">SAVED · {saved.initials} {saved.score}</p>
          ) : (
            <form className="aim-initials" onSubmit={submit}>
              <label className="scr-pixel" htmlFor="aim-initials">INITIALS</label>
              <input
                id="aim-initials" className="scr-pixel" value={initials} maxLength={3} autoComplete="off" spellCheck="false"
                inputMode="text" autoCapitalize="characters" placeholder="AAA" aria-label="Arcade initials, 3 letters A to Z"
                onChange={(e) => setInitials(cleanInitials(e.target.value).replace(/[0-9]/g, ''))}
              />
              <button type="submit" className="scr-pixel aim-btn aim-submit" disabled={initials.length !== 3}>SUBMIT</button>
            </form>
          )}
        </div>
        {boardList}
        <p className="aim-sr" role="status">
          {`Time. Score ${result.score}, accuracy ${result.accuracy} percent, average reaction ${result.avgMs} milliseconds. Rank ${result.rank.name}.`}
        </p>
      </div>
    )
  }

  return (
    <div className="scr aim aim-ready" style={style}>
      <div className="aim-intro">
        <p className="scr-pixel aim-kicker">{cartridge.code} · REACTION BENCHMARK</p>
        <h2 className="scr-pixel aim-title">IGL AIM LAB</h2>
        <p className="aim-rules">Click or tap the targets as fast as you can for 15 seconds. Misses cost accuracy; slow targets move.</p>
        <button type="button" className="scr-pixel aim-btn aim-start" onClick={() => { sfx('click'); start() }}>▶ START</button>
        <p className="aim-ranks scr-pixel" aria-label="Ranks, lowest to highest">
          {RANKS.map((r) => <span key={r.name} style={{ color: r.color }}>{r.name}</span>)}
        </p>
      </div>
      {boardList}
      <footer className="scr-foot aim-foot">A / CLICK START · B EJECT</footer>
    </div>
  )
}
