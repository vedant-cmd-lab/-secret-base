import { useEffect, useRef, useState } from 'react'
import { askChips } from '../../data/ask.js'
import { askVedant } from '../../lib/ask.js'
import { linkProps } from '../../utils/links.js'
import './AskTerminal.css'

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const CHARS_PER_TICK = 2
const TICK_MS = 16

/** Typewriter: reveals `text` a few characters per frame; instant under reduced motion or when `skip` is set. */
function Typed({ text, skip, onDone }) {
  const [n, setN] = useState(() => (skip || reduceMotion() ? text.length : 0))
  const done = n >= text.length
  useEffect(() => {
    if (done) { onDone?.(); return }
    const t = setTimeout(() => setN((v) => Math.min(text.length, v + CHARS_PER_TICK)), TICK_MS)
    return () => clearTimeout(t)
  }, [n, done, text, onDone])
  useEffect(() => { if (skip) setN(text.length) }, [skip, text]) // eslint-disable-line react-hooks/set-state-in-effect -- skip request from parent
  return (
    <>
      <span aria-hidden="true">{text.slice(0, n)}{!done && <span className="ask-caret" />}</span>
      <span className="ask-sr">{text}</span>
    </>
  )
}

/**
 * ASK.SH — a green-phosphor terminal on the CRT that answers questions about Vedant from the site's own
 * copy (src/data/ask.js). Chips ask the common questions; the prompt takes free text (keyword matched).
 * Esc or EXIT closes it.
 */
export default function AskTerminal({ onClose, sfx }) {
  const [log, setLog] = useState([]) // [{ id, q, a, links }]
  const [typing, setTyping] = useState(false)
  const [skip, setSkip] = useState(false)
  const [q, setQ] = useState('')
  const input = useRef(null)
  const scroller = useRef(null)
  const nextId = useRef(0)

  // Focus the prompt for keyboard users; on touch screens don't pop the keyboard over the TV uninvited.
  useEffect(() => { if (matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true }) }, [])

  // The terminal owns Escape while it is open (capture phase beats the console's eject key).
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault(); e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  // keep the newest line in view
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const id = requestAnimationFrame(() => { el.scrollTop = el.scrollHeight })
    return () => cancelAnimationFrame(id)
  })

  const ask = (question) => {
    const text = question.trim()
    if (!text) return
    sfx('click')
    const hit = askVedant(text)
    setSkip(false)
    setTyping(true)
    setLog((l) => [...l.slice(-5), { id: (nextId.current += 1), q: text, a: hit.answer, links: hit.links }])
    setQ('')
  }

  const last = log.at(-1)
  return (
    <div className="scr ask" role="region" aria-label="Ask Vedant terminal" onClick={() => { if (typing) setSkip(true) }}>
      <header className="ask-head">
        <span className="scr-pixel ask-title">ASK.SH</span>
        <span className="ask-path">vedant@secret-base:~$</span>
        <button type="button" className="scr-pixel ask-exit" onClick={(e) => { e.stopPropagation(); sfx('click'); onClose() }} aria-label="Close the Ask Vedant terminal">EXIT · ESC</button>
      </header>
      <div className="ask-log" ref={scroller}>
        <p className="ask-line ask-sys">VEDANT MAZUMDAR // KNOWLEDGE BASE v1.0 — answers come only from this site&apos;s files.</p>
        {log.length === 0 && <p className="ask-line ask-sys">Pick a question below or type your own.</p>}
        {log.map((e) => (
          <div key={e.id} className="ask-entry">
            <p className="ask-line ask-q"><span aria-hidden="true">&gt; </span>{e.q}</p>
            <p className="ask-line ask-a">
              {e === last
                ? <Typed key={e.id} text={e.a} skip={skip} onDone={() => setTyping(false)} />
                : e.a}
            </p>
            {e.links && (e !== last || !typing) && (
              <p className="ask-line ask-links">{e.links.map((l) => <a key={l.href} {...linkProps(l.href)}>[{l.label}]</a>)}</p>
            )}
          </div>
        ))}
      </div>
      <ul className="ask-chips" aria-label="Quick questions">
        {askChips.map((c) => (
          <li key={c.id}><button type="button" className="ask-chip" onClick={(e) => { e.stopPropagation(); ask(c.label) }}>{c.label}</button></li>
        ))}
      </ul>
      <form className="ask-prompt" onSubmit={(e) => { e.preventDefault(); ask(q) }}>
        <label htmlFor="ask-input" className="scr-pixel" aria-hidden="true">&gt;</label>
        <input
          id="ask-input" ref={input} value={q} onChange={(e) => setQ(e.target.value)} maxLength={140}
          autoComplete="off" spellCheck="false" placeholder="ask about projects, skills, Valorant…" aria-label="Ask a question about Vedant"
        />
        <button type="submit" className="scr-pixel ask-send" disabled={!q.trim()}>ENTER</button>
      </form>
    </div>
  )
}
