import './NesConsole.css'

/**
 * Front-loading console with a CSS-3D flip-up lid (original "SECRET BASE" branding).
 * `bayProps` is spread onto the cartridge bay so Step 3 can attach drag/drop handlers.
 * `children` render inside the bay (the inserted cartridge).
 */
export default function NesConsole({ power, lidOpen, onLidToggle, onPower, onReset, onEject, bayProps = {}, children }) {
  return (
    <div className={`nes ${lidOpen ? 'is-open' : ''} ${power ? 'is-powered' : ''}`}>
      <div className="nes-top" aria-hidden="true" />
      <div className="nes-front grain">
        <div className="nes-upper">
          <div className="nes-bay-wrap" {...bayProps}>
            <div className="nes-bay" onClick={lidOpen ? onLidToggle : undefined}>
              <div className="nes-pins" aria-hidden="true" />
              <div className="nes-slot">{children}</div>
            </div>
            <button
              type="button"
              className="nes-lid"
              onClick={onLidToggle}
              aria-label={lidOpen ? 'Close cartridge lid' : 'Open cartridge lid'}
              aria-expanded={lidOpen}
            >
              <span className="nes-lid-face">
                <span className="nes-lid-grip" aria-hidden="true" />
                <span className="nes-lid-text">PUSH</span>
              </span>
            </button>
          </div>
          <div className="nes-vent" aria-hidden="true" />
        </div>

        <div className="nes-stripe" aria-hidden="true" />

        <div className="nes-lower">
          <div className="nes-buttons">
            <span className={`nes-led ${power ? 'is-on' : ''}`} aria-hidden="true" />
            <NesButton label="POWER" onClick={onPower} pressed={power} />
            <NesButton label="RESET" onClick={onReset} />
            <NesButton label="EJECT" onClick={onEject} />
          </div>
          <span className="nes-wordmark">
            SECRET BASE<br /><small>ENTERTAINMENT SYSTEM</small>
          </span>
          <div className="nes-ports" aria-hidden="true"><span /><span /></div>
        </div>
      </div>
    </div>
  )
}

function NesButton({ label, onClick, pressed }) {
  return (
    <span className="nes-btn-wrap">
      <button type="button" className={`nes-btn ${pressed ? 'is-latched' : ''}`} onClick={onClick} aria-label={label} aria-pressed={pressed} />
      <span className="nes-btn-label">{label}</span>
    </span>
  )
}
