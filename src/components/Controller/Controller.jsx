import { useState } from 'react'
import './Controller.css'

const LABELS = {
  up: 'Up', down: 'Down', left: 'Previous', right: 'Next',
  select: 'Select (eject)', start: 'Start', b: 'B (back)', a: 'A (boot / confirm)',
}

/**
 * Wired pad. `onButton(name)` fires on press; `active` is a Set of names held
 * via keyboard so the pad mirrors key presses visually.
 */
export default function Controller({ onButton, active = new Set() }) {
  const [held, setHeld] = useState(null)
  const isDown = (n) => held === n || active.has(n)

  const bind = (name) => ({
    type: 'button',
    'aria-label': LABELS[name],
    // preventDefault on pointer and mouse down keeps focus (and any focus-scroll) off the pad;
    // keyboard users still Tab to these buttons and press Enter / Space.
    onPointerDown: (e) => { e.preventDefault(); setHeld(name); onButton?.(name) },
    onMouseDown: (e) => e.preventDefault(),
    onPointerUp: () => setHeld(null),
    onPointerLeave: () => setHeld((h) => (h === name ? null : h)),
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onButton?.(name) }
    },
  })

  const dir = ['up', 'down', 'left', 'right'].find(isDown)

  return (
    <div className="pad-wrap">
      <div className="pad grain">
        <div className="pad-face">
          <div className={`pad-dpad ${dir ? `tilt-${dir}` : ''}`}>
            <span className="pad-dpad-center" aria-hidden="true" />
            {['up', 'down', 'left', 'right'].map((d) => (
              <button key={d} className={`pad-arm pad-arm-${d} ${isDown(d) ? 'is-down' : ''}`} {...bind(d)} />
            ))}
          </div>

          <div className="pad-mid">
            <div className="pad-stripes" aria-hidden="true" />
            <div className="pad-pills">
              {['select', 'start'].map((n) => (
                <span key={n} className="pad-pill-wrap">
                  <span className="pad-label">{n.toUpperCase()}</span>
                  <span className="pad-pill-well">
                    <button className={`pad-pill ${isDown(n) ? 'is-down' : ''}`} {...bind(n)} />
                  </span>
                </span>
              ))}
            </div>
            <span className="pad-brand">SB-1</span>
          </div>

          <div className="pad-ab">
            {['b', 'a'].map((n) => (
              <span key={n} className="pad-ab-wrap">
                <span className="pad-ab-well">
                  <button className={`pad-ab-btn ${isDown(n) ? 'is-down' : ''}`} {...bind(n)} />
                </span>
                <span className="pad-label pad-label-big">{n.toUpperCase()}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
