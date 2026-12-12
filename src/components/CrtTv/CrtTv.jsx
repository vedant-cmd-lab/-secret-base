import './CrtTv.css'

/**
 * Trinitron-inspired CRT (original "TRINIBASE" wordmark).
 * state: 'idle' (never powered) | 'on' (warm-up anim) | 'off' (spot-killer anim)
 */
export default function CrtTv({ state = 'idle', osd = {}, contentKey, onPower, onChannelUp, onChannelDown, children }) {
  const on = state === 'on'
  return (
    <div className={`crt crt-${state}`}>
      <div className="crt-body grain">
        <div className="crt-bezel">
          <div className="crt-screen" aria-live="polite">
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
