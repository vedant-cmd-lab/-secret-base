// Easter-egg overlays: the Konami "Shot Caller" achievement and the flippable Gurugram postcard.
import { useEffect, useRef, useState } from 'react'
import './Eggs.css'

/** Shared dialog plumbing: focus in on open, focus back on close, Esc (+ extra keys) close, no page scroll. */
const ESC_ONLY = ['Escape']
function useDialog(onClose, closeKeys = ESC_ONLY) {
  const firstRef = useRef(null)
  useEffect(() => {
    const prevFocus = document.activeElement
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    firstRef.current?.focus({ preventScroll: true })
    return () => { root.style.overflow = overflow; prevFocus?.focus?.({ preventScroll: true }) }
  }, [])
  useEffect(() => {
    // Capture phase runs before the app's key handler, so the game behind never reacts.
    const onKey = (e) => {
      if (closeKeys.includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) onClose(); return }
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') return // let focused buttons work
      if (e.key.startsWith('Arrow')) { e.preventDefault(); e.stopPropagation() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose, closeKeys])
  return firstRef
}

const ACH_KEYS = ['Escape', 'b', 'B']

/** Konami reward: a crisp CRT-style achievement card. B / Esc / click outside dismiss. */
export function AchievementBanner({ onClose, onContact }) {
  const firstRef = useDialog(onClose, ACH_KEYS)
  return (
    <div className="egg-backdrop egg-ach-backdrop" onClick={onClose}>
      <section className="egg-ach" role="dialog" aria-modal="true" aria-labelledby="egg-ach-title" aria-describedby="egg-ach-desc" onClick={(e) => e.stopPropagation()}>
        <svg className="egg-ach-trophy" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
          <g fill="#ffc94a">
            <rect x="4" y="2" width="8" height="5" /><rect x="5" y="7" width="6" height="1" /><rect x="7" y="8" width="2" height="2" />
            <rect x="2" y="3" width="2" height="1" /><rect x="2" y="3" width="1" height="3" /><rect x="2" y="5" width="2" height="1" />
            <rect x="12" y="3" width="2" height="1" /><rect x="13" y="3" width="1" height="3" /><rect x="12" y="5" width="2" height="1" />
            <rect x="5" y="10" width="6" height="1" />
          </g>
          <rect x="4" y="11" width="8" height="2" fill="#b07a12" />
          <rect x="5" y="3" width="1" height="3" fill="#fff3c4" />
          <rect x="8" y="4" width="2" height="2" fill="#2ee59d" />
        </svg>
        <div className="egg-ach-copy">
          <p className="egg-ach-kicker">ACHIEVEMENT UNLOCKED</p>
          <h2 id="egg-ach-title" className="egg-ach-title">SHOT CALLER</h2>
          <p id="egg-ach-desc" className="egg-ach-desc">You know the code. Let&apos;s talk gaming &amp; esports.</p>
          <p className="egg-ach-rank">IGL · ASCENDANT 3 · SECRET MODE ON</p>
          <div className="egg-ach-actions">
            <button ref={firstRef} type="button" className="egg-btn egg-btn-gold" onClick={onContact}>LET&apos;S TALK →</button>
            <button type="button" className="egg-btn" onClick={onClose}>CLOSE · B</button>
          </div>
        </div>
      </section>
    </div>
  )
}

/** The pinned postcard, lifted off the wall into a centred card that flips to its handwritten back. */
export function PostcardModal({ onClose }) {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [flipped, setFlipped] = useState(reduce)
  const firstRef = useDialog(onClose)
  useEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setFlipped(true), 120) // show the front for a beat, then turn it over
    return () => clearTimeout(id)
  }, [reduce])

  return (
    <div className="egg-backdrop egg-pc-backdrop" onClick={onClose}>
      <div className="egg-pc" role="dialog" aria-modal="true" aria-label="Greetings from Gurugram postcard, back side" onClick={(e) => e.stopPropagation()}>
        <button type="button" className={`egg-pc-card ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show the front of the postcard' : 'Flip to the back of the postcard'}>
          <span className="egg-pc-inner">
            <span className="egg-pc-face egg-pc-front">
              <img src="/assets/props/postcard.webp" alt="Greetings from Gurugram, a 1990s LAN Championship postcard" width="720" height="509" draggable="false" />
            </span>
            <span className="egg-pc-face egg-pc-back">
              <span className="egg-pc-head">POST CARD</span>
              <span className="egg-pc-note">
                <span>Spawned in Pune.</span>
                <span>Building in Gurugram.</span>
                <span>Call the play, own the result.</span>
                <span className="egg-pc-sign">— Vedant</span>
              </span>
              <span className="egg-pc-divider" aria-hidden="true" />
              <span className="egg-pc-right">
                <span className="egg-stamp" aria-label="Postage stamp: India, 1995, LAN">
                  <span className="egg-stamp-inner">
                    <span className="egg-stamp-country">INDIA</span>
                    <svg className="egg-stamp-art" viewBox="0 0 24 14" aria-hidden="true" shapeRendering="crispEdges">
                      <rect x="1" y="3" width="22" height="9" rx="1" fill="#2b2a28" />
                      <rect x="4" y="6" width="2" height="4" fill="#cfccc4" /><rect x="3" y="7" width="4" height="2" fill="#cfccc4" />
                      <rect x="16" y="6" width="2" height="2" fill="#ff3b2f" /><rect x="19" y="7" width="2" height="2" fill="#ff3b2f" />
                      <rect x="10" y="7" width="3" height="1" fill="#9e9b93" />
                      <rect x="11" y="0" width="1" height="3" fill="#2b2a28" />
                    </svg>
                    <span className="egg-stamp-year">1995 · LAN</span>
                    <span className="egg-stamp-value">₹2</span>
                  </span>
                </span>
                <svg className="egg-postmark" viewBox="0 0 100 100" aria-hidden="true">
                  <defs><path id="egg-pm-arc" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" /></defs>
                  <circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="27" />
                  <text><textPath href="#egg-pm-arc">GURUGRAM · HARYANA · 1995 ·</textPath></text>
                  <text x="50" y="47" textAnchor="middle" className="egg-pm-mid">LAN</text>
                  <text x="50" y="60" textAnchor="middle" className="egg-pm-small">14 OCT</text>
                </svg>
                <span className="egg-pc-addr">
                  <span>To: Recruiters &amp; Shot Callers</span>
                  <span>Founder&apos;s Office · Esports</span>
                  <span>vedantmazumdar.com</span>
                </span>
              </span>
            </span>
          </span>
        </button>
        <div className="egg-pc-bar">
          <span>Click the card to flip · Esc or click outside to close</span>
          <button ref={firstRef} type="button" className="egg-btn" onClick={onClose}>✕ CLOSE</button>
        </div>
      </div>
    </div>
  )
}
