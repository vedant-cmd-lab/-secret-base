import { useLayoutEffect, useRef, useState } from 'react'
import Cartridge from './Cartridge/Cartridge.jsx'
import './CartridgeShelf.css'

const DRAG_THRESHOLD = 6
const WALL_PER_ROW = 3

/** Is the point over the console's cartridge bay (with some forgiveness)? */
function overBay(x, y) {
  const bay = document.querySelector('.nes-bay-wrap')
  if (!bay) return false
  const r = bay.getBoundingClientRect()
  const pad = Math.max(24, r.height * 0.6)
  return x > r.left - pad && x < r.right + pad && y > r.top - pad * 1.6 && y < r.bottom + pad
}

/**
 * Shelf of cartridges. Click / tap / Enter inserts; pointer-drag onto the
 * console bay also inserts (works with mouse, pen and touch — touch keeps
 * horizontal panning for the scrollable mobile rack via touch-action: pan-x).
 *
 * layout: 'wall' (two wall shelves beside the TV) | 'rack' (one row on the desk)
 */
export default function CartridgeShelf({ cartridges, layout = 'rack', hidden, focus, returning, disabled, onInsert, onDragHover }) {
  const drag = useRef(null)
  const [ghost, setGhost] = useState(null) // { index, x, y, w, over }
  const cb = useRef({})
  useLayoutEffect(() => { cb.current = { onInsert, onDragHover } })

  // Listeners live on window for the whole gesture: the source button is
  // swapped for an empty slot once dragging starts, so it can't own them.
  const onPointerDown = (e, i) => {
    if (e.button !== 0 || disabled) return
    const r = e.currentTarget.getBoundingClientRect()
    const d = { i, x0: e.clientX, y0: e.clientY, w: r.width, dragging: false, over: false, id: e.pointerId }
    drag.current = d

    const move = (ev) => {
      if (ev.pointerId !== d.id) return
      if (!d.dragging) {
        if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < DRAG_THRESHOLD) return
        d.dragging = true
      }
      ev.preventDefault()
      const over = overBay(ev.clientX, ev.clientY)
      if (over !== d.over) { d.over = over; cb.current.onDragHover?.(over) }
      setGhost({ index: d.i, x: ev.clientX, y: ev.clientY, w: d.w, over })
    }
    const finish = (ev, cancelled) => {
      if (ev.pointerId !== d.id) return
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      drag.current = null
      setGhost(null)
      if (!d.dragging) { if (!cancelled) cb.current.onInsert(d.i); return }
      if (!cancelled && d.over) cb.current.onInsert(d.i)
      else cb.current.onDragHover?.(false)
    }
    const up = (ev) => finish(ev, false)
    const cancel = (ev) => finish(ev, true)
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
  }

  const all = cartridges.map((_, i) => i)
  const rows = layout === 'wall'
    ? Array.from({ length: Math.ceil(all.length / WALL_PER_ROW) }, (_, r) => all.slice(r * WALL_PER_ROW, (r + 1) * WALL_PER_ROW))
    : [all]

  return (
    <div className={`shelf shelf-${layout}`} role="group" aria-label="Cartridge shelf — click or drag a cartridge into the console">
      {rows.map((row, r) => (
        <div className="shelf-row" key={r}>
          <div className="shelf-slots">
            {row.map((i) => {
              const c = cartridges[i]
              const gone = hidden.has(i) || ghost?.index === i
              return (
                <div className="shelf-slot" key={c.code}>
                  {gone ? (
                    <div className="shelf-empty" aria-hidden="true"><span>{c.code}</span></div>
                  ) : (
                    <button
                      type="button"
                      className={`shelf-cart ${i === focus ? 'is-focus' : ''} ${i === returning ? 'is-returning' : ''}`}
                      aria-label={`Insert ${c.title} (${c.code}) — ${c.role}${c.stat ? ` · ${c.stat}` : ''}`}
                      disabled={disabled}
                      onPointerDown={(e) => onPointerDown(e, i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInsert(i) }
                      }}
                      onClick={(e) => { if (e.detail === 0) onInsert(i) /* synthetic/AT activation */ }}
                    >
                      <Cartridge cartridge={c} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <div className="shelf-plank" aria-hidden="true" />
          {/* Shelf tags: each cartridge's headline number (or outcome word), readable without booting it. */}
          <div className="shelf-tags" aria-hidden="true">
            {row.map((i) => (
              <span className="shelf-tag" key={cartridges[i].code} style={{ '--accent': cartridges[i].color }}>
                {(cartridges[i].stat ?? '').split(' · ').filter(Boolean).map((part, k, all) => (
                  <span className="shelf-tag-part" key={part}>{part.replaceAll('-', '\u2011')}{k < all.length - 1 ? '\u00a0·' : ''} </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ))}

      {ghost && (
        <div
          className={`shelf-ghost ${ghost.over ? 'is-over' : ''}`}
          style={{ left: ghost.x, top: ghost.y, width: ghost.w }}
          aria-hidden="true"
        >
          <Cartridge cartridge={cartridges[ghost.index]} />
        </div>
      )}
    </div>
  )
}
