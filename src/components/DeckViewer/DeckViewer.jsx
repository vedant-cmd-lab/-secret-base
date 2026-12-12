import { useEffect, useRef } from 'react'
import './DeckViewer.css'

/**
 * Full-screen view of a deck page from a cartridge. Opened with A / Enter / click on a deck slide.
 * While open it owns the keyboard: ← → move through the cartridge's slides, Esc / Enter / B close.
 */
export default function DeckViewer({ cartridge, slide, onNav, onClose }) {
  const s = cartridge.slides[slide]
  const closeRef = useRef(null)
  const last = cartridge.slides.length - 1

  useEffect(() => {
    const prevFocus = document.activeElement
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden' // no page scroll behind the viewer
    closeRef.current?.focus()
    return () => { root.style.overflow = overflow; prevFocus?.focus?.() }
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
        <button type="button" className="deck-viewer-btn" onClick={() => onNav(-1)} disabled={slide === 0} aria-label="Previous slide">◀ PREV</button>
        <span className="deck-viewer-count">{slide + 1}/{last + 1}</span>
        <button type="button" className="deck-viewer-btn" onClick={() => onNav(1)} disabled={slide === last} aria-label="Next slide">NEXT ▶</button>
      </div>
    </div>
  )
}
