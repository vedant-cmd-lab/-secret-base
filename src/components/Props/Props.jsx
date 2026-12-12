// Decorative set dressing for the secret base. All aria-hidden: purely visual.
import './Props.css'

/** Tournament poster + California postcard, pinned on the wall left of the TV. */
export function WallProps() {
  return (
    <div className="wall-props" aria-hidden="true">
      <figure className="prop prop-poster">
        <img src="/assets/props/poster.webp" alt="" loading="lazy" decoding="async" width="640" height="960" />
      </figure>
      <figure className="prop prop-postcard">
        <img src="/assets/props/postcard.webp" alt="" loading="lazy" decoding="async" width="720" height="538" />
        <span className="prop-pin" />
      </figure>
    </div>
  )
}

/** IGL vinyl sticker slapped on the TV's corner. */
export function TvSticker() {
  return <img className="prop-sticker" src="/assets/props/igl-sticker.webp" alt="" aria-hidden="true" decoding="async" width="360" height="360" />
}

/** LP sleeve leaning on the desk. */
export function DeskRecord() {
  return (
    <figure className="prop prop-record" aria-hidden="true">
      <img src="/assets/props/mixtape-lp.webp" alt="" loading="lazy" decoding="async" width="640" height="640" />
    </figure>
  )
}
