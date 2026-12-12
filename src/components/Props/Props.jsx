// Decorative set dressing for the secret base. All aria-hidden: purely visual.
import './Props.css'

/** Tournament poster + "Greetings from Gurugram" LAN postcard, pinned on the wall left of the TV. */
export function WallProps() {
  return (
    <div className="wall-props" aria-hidden="true">
      <figure className="prop prop-poster">
        <img src="/assets/props/poster.webp" alt="" fetchPriority="high" decoding="async" width="640" height="960" />
      </figure>
      <figure className="prop prop-postcard">
        <img src="/assets/props/postcard.webp" alt="" fetchPriority="high" decoding="async" width="720" height="509" />
        <span className="prop-pin" />
      </figure>
    </div>
  )
}

/** IGL vinyl sticker slapped on the TV's corner. */
export function TvSticker() {
  return <img className="prop-sticker" src="/assets/props/igl-sticker.webp" alt="" aria-hidden="true" fetchPriority="high" decoding="async" width="360" height="360" />
}

/**
 * Hand-labelled mixtape lying on the desk. Built in CSS (no image) so no
 * picture in the room repeats.
 */
export function DeskCassette() {
  return (
    <div className="prop prop-cassette" aria-hidden="true">
      <div className="cas-shell">
        <span className="cas-screw" /><span className="cas-screw" /><span className="cas-screw" /><span className="cas-screw" />
        <div className="cas-label">
          <span className="cas-side">A</span>
          <span className="cas-title">VENROX · RANKED MIX</span>
          <span className="cas-rule" />
          <div className="cas-window">
            <span className="cas-reel" />
            <span className="cas-tape" />
            <span className="cas-reel" />
          </div>
          <span className="cas-stripe" />
        </div>
        <div className="cas-foot"><span /><span /><span /><span /></div>
      </div>
    </div>
  )
}
