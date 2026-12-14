import { useRef } from 'react'
import './CrtTv.css'

const SWIPE_PX = 40
const TAP_PX = 10

/**
 * Touch gestures on the glass: a tap on the picture (not on a link or button) → onTap;
 * a horizontal swipe → onSwipe(+1 next | -1 prev). Touch / pen only, so mouse clicks behave as before.
 * The click that follows a swipe or a tap is swallowed: the slide has already changed under the finger, so
 * that click would otherwise land on the next slide (e.g. open a deck page the visitor never tapped).
 */
function useGlassGestures(onTap, onSwipe) {
  const g = useRef(null)
  const swallow = useRef(false)
  if (!onTap && !onSwipe) return {}
  return {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return
      g.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId }
    },
    onPointerUp: (e) => {
      const d = g.current
      g.current = null
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y
      const swallowClick = () => {
        swallow.current = true
        setTimeout(() => { swallow.current = false }, 450)
      }
      if (onSwipe && Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.4 && e.timeStamp - d.t < 900) {
        swallowClick()
        onSwipe(dx < 0 ? 1 : -1)
      } else if (onTap && Math.abs(dx) < TAP_PX && Math.abs(dy) < TAP_PX && !e.target.closest?.('a, button, input, textarea, select, label')) {
        swallowClick()
        onTap()
      }
    },
    onPointerCancel: () => { g.current = null },
    onClickCapture: (e) => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation() } },
  }
}

/**
 * Trinitron-inspired CRT (original "TRINIBASE" wordmark).
 * state: 'idle' (never powered) | 'on' (warm-up anim) | 'off' (spot-killer anim)
 */
export default function CrtTv({ state = 'idle', osd = {}, contentKey, onPower, onChannelUp, onChannelDown, onTap, onSwipe, children }) {
  const on = state === 'on'
  const gestures = useGlassGestures(onTap, onSwipe)
  return (
    <div className={`crt crt-${state}`}>
      <div className="crt-body grain">
        <div className="crt-bezel">
          <div className={`crt-screen ${onSwipe ? 'is-swipeable' : ''}`} aria-live="polite" {...gestures}>
            <div className="crt-image">
              <div className="crt-content" key={contentKey}>{children}</div>
              {on && (
                <div className="crt-osd" aria-hidden="true">
                  {osd.topLeft && <span className="crt-osd-tl">{osd.topLeft}</span>}
                  {osd.topRight && <span className="crt-osd-tr">{osd.topRight}</span>}
                  {osd.bottomRight && <span className="crt-osd-br">{osd.bottomRight}</span>}
                </div>
              )}
              <div className="crt-flash" />
            </div>
            <div className="crt-dot" />
            <div className="crt-scanlines" />
            <div className="crt-rollbar" />
            <div className="crt-mask" />
            <div className="crt-vignette" />
            <div className="crt-glare" />
          </div>
        </div>

        <div className="crt-panel">
          <span className="crt-wordmark">TRINIBASE</span>
          <div className="crt-grille" aria-hidden="true" />
          <div className="crt-controls">
            <button type="button" className="crt-btn" onClick={onChannelDown} aria-label="Channel down / previous">CH−</button>
            <button type="button" className="crt-btn" onClick={onChannelUp} aria-label="Channel up / next">CH+</button>
            <div className="crt-power-wrap">
              <span className={`crt-led ${on ? 'is-on' : ''}`} aria-hidden="true" />
              <button type="button" className="crt-power" onClick={onPower} aria-label={on ? 'Turn TV off' : 'Turn TV on'} aria-pressed={on}>
                <span aria-hidden="true">⏻</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="crt-feet" aria-hidden="true"><span /><span /></div>
    </div>
  )
}
