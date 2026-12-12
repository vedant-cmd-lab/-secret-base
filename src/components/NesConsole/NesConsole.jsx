import Cartridge from '../Cartridge/Cartridge.jsx'
import './NesConsole.css'

/**
 * Front-loading console with a CSS-3D flip-up lid (original "SECRET BASE" branding).
 * `cart` is the cartridge in the bay; `cartAnim` is 'in' | 'seated' | 'out'.
 * `dragTarget` highlights the slot while a cartridge is dragged over it.
 */
export default function NesConsole({ power, lidOpen, cart, cartAnim, dragTarget, onLidToggle, onPower, onReset, onEject }) {
  return (
    <div className={`nes ${lidOpen ? 'is-open' : ''} ${power ? 'is-powered' : ''} ${dragTarget ? 'is-drag-target' : ''}`}>
      <div className="nes-top" aria-hidden="true" />
      <div className="nes-front grain">
        <div className="nes-upper">
          <div className="nes-bay-wrap">
            <div className="nes-bay" onClick={lidOpen ? onLidToggle : undefined}>
              <div className="nes-pins" aria-hidden="true" />
            </div>
            <div className="nes-cart-mask" aria-hidden="true">
              {cart && (
                <div className={`nes-cart nes-cart-${cartAnim || 'seated'}`} key={cart.code}>
                  <Cartridge cartridge={cart} />
                </div>
              )}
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
      <span className="nes-btn-well">
        <button type="button" className={`nes-btn ${pressed ? 'is-latched' : ''}`} onClick={onClick} aria-label={label} aria-pressed={pressed} />
      </span>
      <span className="nes-btn-label">{label}</span>
    </span>
  )
}
