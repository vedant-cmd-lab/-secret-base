import { useEffect, useRef } from 'react'
import './DeckViewer.css'

/**
 * Full-screen view of one deck page. Used two ways:
 *  - in the game: A / Enter / click on a deck slide; ← → move through the cartridge's slides
 *  - from "Skip the game": ← → move through that cartridge's deck pages only
 * While open it owns the keyboard: ← → navigate, Esc / Enter close.
 * `page` is a slide with a `deck` ({ src, alt, page }); `pos` is 1-based, out of `total`.
 */
export default function DeckViewer({ cartridge, page, pos, total, onNav, onClose }) {
  const s = page
  const closeRef = useRef(null)

  useEffect(() => {
    const prevFocus = document.activeElement
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden' // no page scroll behind the viewer
    closeRef.current?.focus({ preventScroll: true })
    return () => { root.style.overflow = overflow; prevFocus?.focus?.({ preventScroll: true }) }
  }, [])

  useEffect(() => {
    // Capture phase on window runs before the app's own key handler, so slides don't also advance.
    const onKey = (e) => {
      const act = { Escape: 'close', Enter: 'close', ArrowLeft: 'prev', ArrowRight: 'next' }[e.key]
      if (!act) return
      if (e.key === 'Enter' && e.target.closest?.('.deck-viewer button')) return
      e.preventDefault()
      e.stopPropagation()
      if (e.repeat) return
      if (act === 'close') onClose()
      else onNav(act === 'next' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onNav, onClose])

  return (
    <div className="deck-viewer" role="dialog" aria-modal="true" aria-label={`${cartridge.title}: ${s.heading}`} onClick={onClose}>
      <div className="deck-viewer-bar" onClick={(e) => e.stopPropagation()}>
        <p className="deck-viewer-title">
          <span style={{ color: cartridge.color }}>{cartridge.code}</span> {cartridge.title} · {s.heading} · page {s.deck.page}
        </p>
        <button ref={closeRef} type="button" className="deck-viewer-btn" onClick={onClose} aria-label="Close full screen view">✕ ESC</button>
      </div>
      <figure className="deck-viewer-figure" onClick={(e) => e.stopPropagation()}>
        <img src={s.deck.src} alt={s.deck.alt} draggable="false" />
        <figcaption className="deck-viewer-rotate">Turn your phone sideways for a bigger view</figcaption>
      </figure>
      <div className="deck-viewer-nav" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="deck-viewer-btn" onClick={() => onNav(-1)} disabled={pos <= 1} aria-label="Previous slide">◀ PREV</button>
        <span className="deck-viewer-count">{pos}/{total}</span>
        <button type="button" className="deck-viewer-btn" onClick={() => onNav(1)} disabled={pos >= total} aria-label="Next slide">NEXT ▶</button>
      </div>
    </div>
  )
}
