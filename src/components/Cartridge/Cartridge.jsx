import './Cartridge.css'

/** Pixel-art icon from a list of strings ('#' = lit pixel). */
export function PixelIcon({ rows, color }) {
  const w = rows[0].length
  const h = rows.length
  return (
    <svg className="cart-icon" viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((r, y) => [...r].map((ch, x) => (ch === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} /> : null)))}
    </svg>
  )
}

/**
 * Front face of a grey retro cartridge. Purely presentational; sized by its
 * container width (all internal units are cqw of the cartridge).
 */
export default function Cartridge({ cartridge, className = '' }) {
  const { code, title, color, icon } = cartridge
  return (
    <div className={`cart ${className}`} style={{ '--accent': color }}>
      <div className="cart-shell">
        <span className="cart-grip cart-grip-top" aria-hidden="true" />
        <span className="cart-grip cart-grip-left" aria-hidden="true" />
        <div className="cart-label">
          <div className="cart-label-band"><span>{code}</span></div>
          <div className="cart-label-art">
            <PixelIcon rows={icon} color={color} />
          </div>
          <div className="cart-label-title">{title}</div>
        </div>
        <div className="cart-ridges" aria-hidden="true" />
        <span className="cart-arrow" aria-hidden="true">▼</span>
      </div>
    </div>
  )
}
