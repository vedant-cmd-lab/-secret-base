import { useEffect, useState } from 'react'
import CrtTv from './components/CrtTv/CrtTv.jsx'
import { MenuScreen, NoSignalScreen, SlideScreen } from './components/CrtTv/Screens.jsx'
import NesConsole from './components/NesConsole/NesConsole.jsx'
import Controller from './components/Controller/Controller.jsx'
import DeskCable from './components/Controller/DeskCable.jsx'
import { cartridges } from './data/projects.js'
import { useSecretBase } from './hooks/useSecretBase.js'
import './App.css'

const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'a', Escape: 'b' }

export default function App() {
  const { state, dispatch, press } = useSecretBase()
  const [held, setHeld] = useState(() => new Set())
  const cart = state.loaded != null ? cartridges[state.loaded] : null

  // Keyboard: arrows / Enter / Esc, mirrored visually on the controller.
  useEffect(() => {
    const down = (e) => {
      const btn = KEYMAP[e.key]
      if (!btn) return
      // Let a focused button/link handle its own Enter.
      if (e.key === 'Enter' && e.target.closest?.('button, a')) return
      e.preventDefault()
      if (!e.repeat) press(btn)
      setHeld((h) => new Set(h).add(btn))
    }
    const up = (e) => {
      const btn = KEYMAP[e.key]
      if (btn) setHeld((h) => { const n = new Set(h); n.delete(btn); return n })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [press])

  let screen = null
  if (state.tv !== 'idle') {
    if (!state.power) screen = <NoSignalScreen />
    else if (cart) screen = <SlideScreen cartridge={cart} slide={state.slide} />
    else screen = <MenuScreen cartridges={cartridges} focus={state.focus} onPick={(i) => dispatch({ type: 'boot', index: i })} />
  }

  const osd = {
    topLeft: 'AV-1 · VEDANT MAZUMDAR',
    topRight: state.power ? (cart ? cart.code : 'MENU') : null,
    bottomRight: cart ? `${state.slide + 1}/${cart.slides.length}` : null,
  }

  return (
    <div className="room">
      <a className="skip-link" href="#contact">Skip the game → contact</a>

      <header className="topbar">
        <p className="topbar-name">VEDANT MAZUMDAR</p>
        <p className="topbar-line">I turn consumer behaviour into strategy.</p>
        <p className="topbar-meta">Marketing · Gaming · Esports · Sports Business</p>
      </header>

      <main className="scene">
        <div className="tv-slot">
          <div className={`tv-glow ${state.tv === 'on' ? 'is-on' : ''}`} aria-hidden="true" />
          <CrtTv
            state={state.tv}
            osd={osd}
            contentKey={`${state.power}-${state.loaded}-${state.slide}-${state.resets}`}
            onPower={() => dispatch({ type: 'tvPower' })}
            onChannelUp={() => dispatch({ type: 'next' })}
            onChannelDown={() => dispatch({ type: 'prev' })}
          >
            {screen}
          </CrtTv>
        </div>

        <section className="desk" aria-label="Desk">
          <div className="desk-items">
            <DeskCable />
            <div className="console-slot">
              {!state.power && <p className="hint" aria-hidden="true">PRESS POWER <span className="hint-arrow">↓</span></p>}
              <NesConsole
                power={state.power}
                lidOpen={state.lidOpen}
                onLidToggle={() => dispatch({ type: 'lid' })}
                onPower={() => dispatch({ type: 'consolePower' })}
                onReset={() => dispatch({ type: 'reset' })}
                onEject={() => dispatch({ type: 'eject' })}
              />
            </div>
            <div className="controller-slot">
              <Controller onButton={press} active={held} />
              <p className="keys-hint">← → slides · ↑ ↓ choose · Enter boot · Esc back</p>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="contact">
        <p>Vedant Mazumdar — PGP Sports Management &amp; Gaming, Masters&apos; Union</p>
        <p>
          <a href="mailto:vedant.mazumdar2027@mastersunion.org">vedant.mazumdar2027@mastersunion.org</a>
          {' · '}
          <a href="https://www.linkedin.com/in/vedant-mazumdar/" target="_blank" rel="noreferrer">LinkedIn</a>
        </p>
      </footer>
    </div>
  )
}
