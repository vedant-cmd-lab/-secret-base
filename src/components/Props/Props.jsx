// Decorative set dressing for the secret base. All aria-hidden: purely visual.
import './Props.css'

/**
 * Tournament poster + "Greetings from Gurugram" LAN postcard, pinned on the wall left of the TV.
 * The poster is set dressing; the postcard is a button that lifts off the wall and flips (onFlip).
 */
export function WallProps({ onFlip }) {
  return (
    <div className="wall-props">
      <figure className="prop prop-poster" aria-hidden="true">
        <img src="/assets/props/poster.webp" alt="" fetchPriority="high" decoding="async" width="640" height="960" />
      </figure>
      <button type="button" className="prop prop-postcard" onClick={onFlip} aria-label="Greetings from Gurugram postcard: flip it over">
        <img src="/assets/props/postcard.webp" alt="" fetchPriority="high" decoding="async" width="720" height="509" draggable="false" />
        <span className="prop-pin" aria-hidden="true" />
        <span className="prop-tip" aria-hidden="true">Click to flip</span>
      </button>
    </div>
  )
}

/** IGL vinyl sticker slapped on the TV's corner. */
export function TvSticker() {
  return <img className="prop-sticker" src="/assets/props/igl-sticker.webp" alt="" aria-hidden="true" fetchPriority="high" decoding="async" width="360" height="360" />
}

/**
 * Hand-labelled mixtape lying on the desk. Built in CSS (no image) so no picture in the room repeats.
 * Click it to play / stop the VENROX · RANKED MIX lo-fi loop; the reels spin while it plays.
 */
export function DeskCassette({ playing, source, muted, onToggle }) {
  return (
    <button type="button" className={`prop prop-cassette ${playing ? 'is-playing' : ''}`} onClick={onToggle} aria-pressed={playing} data-source={source || undefined}
      aria-label={playing ? 'VENROX Ranked Mix cassette: stop the mix' : 'VENROX Ranked Mix cassette: play the mix'}>
      <span className="cas-body">
        <span className="cas-shell">
          <span className="cas-screw" /><span className="cas-screw" /><span className="cas-screw" /><span className="cas-screw" />
          <span className="cas-label">
            <span className="cas-side">A</span>
            <span className="cas-title">VENROX · RANKED MIX</span>
            <span className="cas-rule" />
            <span className="cas-window">
              <span className="cas-reel" />
              <span className="cas-tape" />
              <span className="cas-reel" />
            </span>
            <span className="cas-stripe" />
          </span>
          <span className="cas-foot"><span /><span /><span /><span /></span>
          <span className="cas-play" aria-hidden="true">▶</span>
        </span>
      </span>
      <span className="prop-tip" aria-hidden="true">{playing ? 'Click to stop mix' : muted ? 'SFX OFF · turn on to play' : 'Click to play mix'}</span>
    </button>
  )
}

/**
 * Vinyl figurine of Vedant standing on the right of the desk. An easter egg:
 * hover lifts it with a little wiggle, and clicking boots the Player Profile.
 */
export function DeskFigurine({ onBoot, disabled }) {
  return (
    <button type="button" className="prop prop-figurine" onClick={onBoot} disabled={disabled} aria-label="Vedant figurine: boot the Player Profile cartridge">
      <span className="fig-shadow fig-shadow-ambient" aria-hidden="true" />
      <span className="fig-shadow fig-shadow-contact" aria-hidden="true" />
      <img className="fig-img" src="/assets/props/vedant-figurine.webp" alt="" width="140" height="320" decoding="async" draggable="false" />
      <span className="fig-tip" aria-hidden="true">Hey! Click to boot BIOS</span>
    </button>
  )
}
