import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Draws the controller cord from the console's 2nd port to the top of the pad.
 * Measured from the DOM so it follows any responsive layout.
 */
export default function DeskCable() {
  const ref = useRef(null)
  const [d, setD] = useState('')

  useLayoutEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return
    const measure = () => {
      const port = host.querySelector('.nes-ports span:last-child')
      const pad = host.querySelector('.pad')
      if (!port || !pad) return
      const h = host.getBoundingClientRect()
      const p = port.getBoundingClientRect()
      const c = pad.getBoundingClientRect()
      const x1 = p.left + p.width / 2 - h.left, y1 = p.top + p.height * 0.6 - h.top
      const x2 = c.left + c.width / 2 - h.left, y2 = c.top + 4 - h.top
      const drop = Math.max(50, Math.abs(y2 - y1) * 0.6 + 40)
      setD(`M${x1} ${y1} C ${x1 + 10} ${y1 + drop}, ${x2} ${y2 - drop}, ${x2} ${y2}`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(host)
    return () => ro.disconnect()
  }, [])

  return (
    <svg ref={ref} className="desk-cable" aria-hidden="true">
      <path d={d} className="desk-cable-ambient" />
      <path d={d} className="desk-cable-shadow" />
      <path d={d} className="desk-cable-cord" />
      <path d={d} className="desk-cable-sheen" />
    </svg>
  )
}
