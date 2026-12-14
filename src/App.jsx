import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import CrtTv from './components/CrtTv/CrtTv.jsx'
import { BootScreen, FlashScreen, GlitchScreen, InsertScreen, MenuScreen, NoSignalScreen, SlideScreen, TitleScreen } from './components/CrtTv/Screens.jsx'
import { AchievementBanner, PostcardModal } from './components/Eggs/Eggs.jsx'
import { ChannelScreen } from './components/CrtTv/Channels.jsx'
import AimLab from './components/AimLab/AimLab.jsx'
import AskTerminal from './components/Ask/AskTerminal.jsx'
import { DeskCassette, DeskFigurine, TvSticker, WallProps } from './components/Props/Props.jsx'
import NesConsole from './components/NesConsole/NesConsole.jsx'
import Controller from './components/Controller/Controller.jsx'
import DeskCable from './components/Controller/DeskCable.jsx'
import CartridgeShelf from './components/CartridgeShelf.jsx'
import DeckViewer from './components/DeckViewer/DeckViewer.jsx'
import { broadcast, cartridges, channels as CHANNEL_LIST, profile } from './data/projects.js'
import { linkProps } from './utils/links.js'
import { useSecretBase } from './hooks/useSecretBase.js'
import { useRetroAudio, useTape } from './hooks/useRetroAudio.js'
import { konamiStep } from './hooks/konami.js'
import './App.css'

const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'a', Escape: 'b' }
// Letter keys only feed the Konami code (and light up the pad); they never drive the game.
const LETTERS = { a: 'a', b: 'b', A: 'a', B: 'b' }
const LAMP_KEY = 'secret-base:lamp'
const readLamp = () => { try { return localStorage.getItem(LAMP_KEY) === '2am' } catch { return false } }
const WIDE = '(min-width: 1200px)'
const warmCovers = []
const BIOS_INDEX = cartridges.findIndex((c) => c.code === 'BIOS')
const RESUME = profile.links.find((l) => l.label === 'Resume')
// "Skip the game" match list: every MATCH-* cartridge, each with a link that boots it on the TV.
const MATCHES = cartridges.map((c, i) => ({ c, i })).filter(({ c }) => c.code.startsWith('MATCH-'))
const playHash = (c) => `#play-${c.code.toLowerCase()}`

function useMedia(query) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(query).matches,
    () => false,
  )
}

/** Hardware sounds follow state changes, so every input path sounds the same. */
function useStateSfx(state, play) {
  const prev = useRef(state)
  useEffect(() => {
    const p = prev.current
    prev.current = state
    if (p === state) return
    if (p.tv !== state.tv) play(state.tv === 'on' ? 'power-on' : 'power-off')
    if (p.lidOpen !== state.lidOpen) play('lid')
    if (p.cartAnim !== state.cartAnim && (state.cartAnim === 'seated' || state.cartAnim === 'out')) play('snap')
    if (p.phase !== state.phase && state.phase === 'booting') play('boot')
    if (p.phase !== state.phase && state.phase === 'glitch') play('glitch')
    if (p.phase === 'glitch' && state.phase === 'flash') play('whoosh')
    if (p.channel !== state.channel) play('static')
  }, [state, play])
}

export default function App() {
  const { state, dispatch, press } = useSecretBase()
  const audio = useRetroAudio()
  const wide = useMedia(WIDE)
  const [held, setHeld] = useState(() => new Set())
  const sfx = audio.play
  useStateSfx(state, sfx)
  const tape = useTape()

  // Easter eggs: Konami "Shot Caller" mode, flippable postcard, 2AM lighting.
  const [shotCaller, setShotCaller] = useState(false)
  const [achOpen, setAchOpen] = useState(false)
  const [postcardOpen, setPostcardOpen] = useState(false)
  const [night, setNight] = useState(readLamp)
  const konami = useRef([])
  const modalOpen = achOpen || postcardOpen
  /** Feeds one press into the Konami tracker; returns true when that press should skip its game action. */
  const trackKonami = useCallback((token) => {
    const r = konamiStep(konami.current, token)
    konami.current = r.history
    if (r.done) { setShotCaller(true); setAchOpen(true); sfx('fanfare') }
    return r.suppress
  }, [sfx])
  const toggleNight = () => {
    sfx('click')
    setNight((n) => { try { localStorage.setItem(LAMP_KEY, n ? 'lamp' : '2am') } catch { /* private mode */ } return !n })
  }
  const closeAch = useCallback(() => setAchOpen(false), [])
  const closePostcard = useCallback(() => setPostcardOpen(false), [])
  const flipPostcard = () => { sfx('click'); setPostcardOpen(true) }
  const toggleTape = () => { sfx('click'); tape.toggle() }

  const cart = state.cart != null ? cartridges[state.cart] : null
  const busy = state.phase === 'inserting' || state.phase === 'ejecting'
  // PLAY-01: the aim game takes A / Enter / Start as "start round" (a counter the game watches).
  const aimOn = state.phase === 'playing' && cart?.game === 'aim' && state.tv !== 'idle'
  const [aimSignal, setAimSignal] = useState(0)
  // ASK.SH terminal: open over the menu or a BIOS slide; anything that changes what's on the tube closes it.
  const viewKey = `${state.power}-${state.phase}-${state.cart}-${state.channel}-${state.tv}`
  const [askAt, setAskAt] = useState(null)
  const askOpen = askAt === viewKey && state.tv === 'on'
  const openAsk = () => { sfx('click'); setAskAt(viewKey) }
  const closeAsk = useCallback(() => setAskAt(null), [])
  const click = (action) => () => { audio.play('click'); dispatch(action) }
  // Desk figurine easter egg: click → insert + boot the Player Profile (BIOS) cartridge.
  const bootBios = () => { audio.play('click'); dispatch({ type: 'insert', index: BIOS_INDEX }) }
  // Top-bar shortcut: smooth-scroll to the footer, then move focus there for keyboard and screen-reader users.
  const goToContact = (e) => {
    const el = document.getElementById('contact')
    if (!el) return
    e.preventDefault()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
    history.replaceState(null, '', '#contact')
  }

  // Match list → boot that cartridge and bring the TV into view. #play-match-07 deep-links the same way.
  const openFromList = (i) => (e) => {
    e.preventDefault()
    sfx('click')
    dispatch({ type: 'insert', index: i })
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.querySelector('.tv-slot')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', playHash(cartridges[i]))
  }
  useEffect(() => {
    const i = cartridges.findIndex((c) => playHash(c) === location.hash.toLowerCase())
    if (i >= 0) dispatch({ type: 'insert', index: i })
  }, [dispatch])

  // Deck pages: A / Enter / click on a deck slide opens it full screen instead of advancing.
  const deckAt = state.phase === 'playing' && cart?.slides[state.slide]?.deck ? state.slide : null
  const [zoomAt, setZoomAt] = useState(null)
  const zoomed = zoomAt != null && zoomAt === deckAt && state.cart != null
  const openZoom = () => { sfx('click'); setZoomAt(deckAt) }
  const closeZoom = useCallback(() => { sfx('click'); setZoomAt(null) }, [sfx])
  const navZoom = useCallback((dir) => {
    if (!cart) return
    const j = Math.min(Math.max(state.slide + dir, 0), cart.slides.length - 1)
    if (j === state.slide) return
    sfx('click')
    dispatch({ type: dir > 0 ? 'next' : 'prev' })
    setZoomAt(cart.slides[j].deck ? j : null)
  }, [cart, state.slide, dispatch, sfx])
  // "Skip the game" → View deck: the same viewer, paging through only that cartridge's deck pages.
  const [skipDeck, setSkipDeck] = useState(null) // { cart: index, i: page index }
  const skipCart = skipDeck ? cartridges[skipDeck.cart] : null
  const skipPages = skipCart ? skipCart.slides.filter((sl) => sl.deck) : []
  const closeSkip = useCallback(() => setSkipDeck(null), [])
  const navSkip = useCallback((dir) => setSkipDeck((d) => {
    const n = cartridges[d.cart].slides.filter((sl) => sl.deck).length
    return { ...d, i: Math.min(Math.max(d.i + dir, 0), n - 1) }
  }), [])
  const pressBtn = (btn) => {
    if ((btn === 'a' || btn === 'start') && deckAt != null) openZoom()
    else if ((btn === 'a' || btn === 'start') && aimOn) setAimSignal((n) => n + 1)
    else press(btn)
  }
  const pressWithClick = (btn) => {
    audio.play('click')
    if (modalOpen) { if (btn === 'b') { setAchOpen(false); setPostcardOpen(false) } return }
    if (askOpen) { if (btn === 'b') closeAsk(); return } // the terminal owns the controls while it's open
    if (trackKonami(btn)) return // the B and A that finish the Konami code don't eject / boot
    pressBtn(btn)
  }

  // Warm the CRT title screens (and the BIOS avatar) as soon as the page mounts, so any cartridge boots straight into its
  // cover even on mobile data. Low priority so the props and fonts still win; decode() means the
  // bitmap is ready to paint, not just downloaded. Kept in a module array so nothing gets collected.
  useEffect(() => {
    const srcs = new Set(cartridges.flatMap((c) => [c.cover, ...c.slides.map((sl) => sl.avatar?.src)]).filter(Boolean))
    for (const src of srcs) {
      if (warmCovers.some((img) => img.dataset.src === src)) continue
      const img = new Image()
      img.fetchPriority = 'low'
      img.decoding = 'async'
      img.dataset.src = src
      img.src = src
      img.decode?.().catch(() => {})
      warmCovers.push(img)
    }
  }, [])

  // Deep link: vedantmazumdar.com/#contact lands on the contact section. The footer only exists once
  // React renders, so the browser's own anchor jump misses it; scroll here, then again after fonts and
  // images settle the layout, unless the visitor has started scrolling themselves.
  useEffect(() => {
    if (location.hash !== '#contact') return
    const el = document.getElementById('contact')
    if (!el) return
    let userMoved = false
    const stop = () => { userMoved = true }
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    evs.forEach((t) => addEventListener(t, stop, { passive: true, once: true }))
    const jump = () => { if (!userMoved) el.scrollIntoView({ behavior: 'auto', block: 'start' }) }
    jump()
    el.focus({ preventScroll: true })
    document.fonts?.ready.then(jump)
    if (document.readyState === 'complete') requestAnimationFrame(jump)
    else addEventListener('load', jump, { once: true })
    const late = setTimeout(jump, 1500)
    return () => {
      clearTimeout(late)
      removeEventListener('load', jump)
      evs.forEach((t) => removeEventListener(t, stop))
    }
  }, [])

  // Keyboard: arrows / Enter / Esc, mirrored visually on the controller.
  useEffect(() => {
    const down = (e) => {
      if (modalOpen || askOpen || e.metaKey || e.ctrlKey || e.altKey) return // open dialogs / the terminal own the keyboard
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return // typing initials etc.
      const letter = LETTERS[e.key]
      if (letter) {
        if (!e.repeat) { sfx('click'); trackKonami(letter) }
        setHeld((h) => new Set(h).add(letter))
        return
      }
      const btn = KEYMAP[e.key]
      if (!btn) return
      if (e.key === 'Enter' && e.target.closest?.('button, a')) return // focused control handles its own Enter
      e.preventDefault()
      if (!e.repeat) {
        sfx('click')
        if (!trackKonami(btn)) {
          if (btn === 'a' && deckAt != null) setZoomAt(deckAt)
          else if (btn === 'a' && aimOn) setAimSignal((n) => n + 1)
          else press(btn)
        }
      }
      setHeld((h) => new Set(h).add(btn))
    }
    const up = (e) => {
      const btn = KEYMAP[e.key] || LETTERS[e.key]
      if (btn) setHeld((h) => { const n = new Set(h); n.delete(btn); return n })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [press, sfx, deckAt, modalOpen, askOpen, aimOn, trackKonami])

  // What the CRT shows.
  let screen = null
  const channel = state.channel ? CHANNEL_LIST[state.channel - 1] : null
  if (state.tv !== 'idle') {
    if (channel) screen = <ChannelScreen index={state.channel} broadcast={broadcast} onWatch={() => sfx('click')} />
    else if (askOpen) screen = <AskTerminal onClose={closeAsk} sfx={sfx} />
    else if (!state.power) screen = <NoSignalScreen />
    else if (state.phase === 'inserting') screen = <InsertScreen cartridge={cartridges[state.held ?? state.cart]} />
    else if (state.phase === 'ejecting') screen = <InsertScreen />
    else if (state.phase === 'booting' && cart) screen = <BootScreen cartridge={cart} />
    else if (state.phase === 'glitch' && cart) screen = <GlitchScreen cartridge={cart} onBlow={() => dispatch({ type: 'blow' })} />
    else if (state.phase === 'flash') screen = <FlashScreen />
    else if (state.phase === 'title' && cart) screen = <TitleScreen cartridge={cart} onStart={() => { sfx('click'); dispatch({ type: 'pressA' }) }} />
    else if (aimOn) screen = <AimLab cartridge={cart} sfx={sfx} startSignal={aimSignal} />
    else if (state.phase === 'playing' && cart) screen = <SlideScreen cartridge={cart} slide={state.slide} onZoom={openZoom} onAsk={cart.code === 'BIOS' ? openAsk : undefined} />
    else screen = <MenuScreen cartridges={cartridges} stats={profile.stats} focus={state.focus} onPick={(i) => dispatch({ type: 'insert', index: i })} onAsk={openAsk} />
  }

  const showCart = cart && ['booting', 'title', 'playing', 'glitch', 'flash'].includes(state.phase)
  // Cover art carries its own arcade HUD, so the TV's OSD steps aside on the title screen.
  const osd = state.phase === 'title' || channel || askOpen ? {} : aimOn ? { topLeft: 'AV-1 · VEDANT MAZUMDAR', topRight: cart.code } : {
    topLeft: 'AV-1 · VEDANT MAZUMDAR',
    topRight: state.power ? (showCart ? cart.code : state.phase === 'menu' ? 'MENU' : null) : null,
    bottomRight: !state.power || !showCart ? null
      : state.phase === 'playing' ? `${state.slide + 1}/${cart.slides.length}` : null,
  }

  // Touch: tap the picture for the next slide, swipe the glass for next / prev, and (below 1200px, where the
  // controller sits further down the desk) a PREV / NEXT strip right under the TV. Off for the aim game,
  // the terminal, the hidden channels and open dialogs, which own their own taps.
  const pager = state.tv === 'on' && !channel && !askOpen && !modalOpen && !aimOn && !zoomed && !skipCart
    && showCart && (state.phase === 'title' || state.phase === 'playing')
  const onTap = pager && state.phase === 'playing' ? () => pressWithClick('right') : undefined
  const onSwipe = pager ? (dir) => pressWithClick(dir > 0 ? 'right' : 'left') : undefined

  const hidden = new Set([state.cart, state.held].filter((i) => i != null))
  const shelf = (
    <CartridgeShelf
      cartridges={cartridges}
      layout={wide ? 'wall' : 'rack'}
      hidden={hidden}
      focus={state.focus}
      returning={state.returning}
      disabled={busy}
      onInsert={(i) => dispatch({ type: 'insert', index: i })}
      onDragHover={(over) => dispatch({ type: 'dragHover', over })}
    />
  )

  return (
    <div className={`room ${night ? 'is-2am' : ''} ${shotCaller ? 'is-shotcaller' : ''}`}>
      <a className="skip-link" href="#contact">Skip the game → contact</a>

      <header className="topbar">
        <h1 className="topbar-name">{profile.name.toUpperCase()}</h1>
        {shotCaller && <span className="topbar-badge" title="Konami code: Shot Caller unlocked">SHOT CALLER</span>}
        <p className="topbar-line" title={profile.tagline}>{profile.topbarLine}</p>
        <a className="topbar-skip" href="#contact" onClick={goToContact}>CONTACT <span className="skip-long">/ SKIP </span><span aria-hidden="true">↓</span></a>
        <button type="button" className={`lamp-toggle ${night ? 'is-night' : ''}`} onClick={toggleNight} aria-pressed={night}
          aria-label={night ? 'Lighting: 2AM ranked-grind mode. Switch the desk lamp back on' : 'Lighting: desk lamp. Switch to 2AM mode'}>
          <span className="lamp-icon" aria-hidden="true" />{night ? '2AM' : 'LAMP'}
        </button>
        <button type="button" className={`sfx-toggle ${audio.enabled ? 'is-on' : ''}`} onClick={audio.toggle} aria-pressed={audio.enabled}>
          <span className="sfx-led" aria-hidden="true" />SFX {audio.enabled ? 'ON' : 'OFF'}
        </button>
      </header>

      {/* Screen light spills onto the wall and desk in the colour of what's on the tube. */}
      <main
        className={`scene ${state.tv === 'on' ? 'is-lit' : ''}`}
        style={{ '--screen-glow': achOpen ? '#2ee59d' : channel && state.tv === 'on' ? channel.glow : askOpen ? '#39ff7a' : !state.power ? (shotCaller ? '#2ee59d' : '#3d55ff') : showCart ? cart.color : shotCaller ? '#2ee59d' : 'var(--color-phosphor)' }}
      >
        <div className="scene-top">
          <div className="scene-side scene-left">{wide && <WallProps onFlip={flipPostcard} />}</div>
          <div className="tv-slot">
            <div className="tv-wall-glow" aria-hidden="true" />
            <div className={`tv-glow ${state.tv === 'on' ? 'is-on' : ''}`} aria-hidden="true" />
            <TvSticker />
            <CrtTv
              state={state.tv}
              osd={osd}
              contentKey={`${state.power}-${state.phase}-${state.cart}-${state.slide}-${state.channel}-${askOpen}`}
              onPower={click({ type: 'tvPower' })}
              onChannelUp={click({ type: 'chUp' })}
              onChannelDown={click({ type: 'chDown' })}
              onTap={onTap}
              onSwipe={onSwipe}
            >
              {screen}
            </CrtTv>
            {pager && !wide && (
              <nav className="tv-nav" aria-label="Slides">
                <button type="button" className="tv-nav-btn" onClick={() => pressWithClick('left')} aria-label="Previous slide">◀ PREV</button>
                <span className="tv-nav-pos" aria-live="polite">
                  {state.phase === 'title' ? 'START' : `${state.slide + 1} / ${cart.slides.length}`}
                  <small>TAP · SWIPE</small>
                </span>
                <button type="button" className="tv-nav-btn" onClick={() => pressWithClick('right')} aria-label="Next slide">NEXT ▶</button>
              </nav>
            )}
          </div>
          <div className="scene-side scene-right">
            {wide && <div className="wall-shelf">{shelf}<p className="shelf-hint">Drag a cartridge into the console — or just click it</p></div>}
          </div>
        </div>

        <section className="desk" aria-label="Desk">
          {wide && <DeskCassette playing={tape.playing} source={tape.source} muted={!audio.enabled} onToggle={toggleTape} />}
          <div className="desk-glow" aria-hidden="true" />
          {!wide && (
            <div className="desk-rack">
              <p className="shelf-hint">Tap a cartridge to play · or drag it into the console</p>
              {shelf}
            </div>
          )}
          <div className="desk-items">
            <DeskCable />
            <div className="console-slot">
              {!state.power && state.cart == null && state.held == null && <p className="hint" aria-hidden="true">PRESS POWER <span className="hint-arrow">↓</span></p>}
              <NesConsole
                power={state.power}
                lidOpen={state.lidOpen}
                cart={cart}
                cartAnim={state.cartAnim}
                dragTarget={state.dragHover}
                onLidToggle={click({ type: 'lid' })}
                onPower={click({ type: 'consolePower' })}
                onReset={click({ type: 'reset' })}
                onEject={click({ type: 'eject' })}
              />
            </div>
            <div className="controller-slot">
              <Controller onButton={pressWithClick} active={held} />
              {wide && <DeskFigurine onBoot={bootBios} disabled={busy} />}
              <p className="keys-hint">← → slides · ↑ ↓ choose · Enter play · Esc eject</p>
            </div>
          </div>
        </section>
      </main>

      {achOpen && (
        <AchievementBanner
          onClose={closeAch}
          onContact={() => { setAchOpen(false); setTimeout(() => goToContact({ preventDefault() {} }), 0) }}
        />
      )}
      {postcardOpen && <PostcardModal onClose={closePostcard} />}
      {zoomed && (
        <DeckViewer cartridge={cart} page={cart.slides[state.slide]} pos={state.slide + 1} total={cart.slides.length} onNav={navZoom} onClose={closeZoom} />
      )}
      {skipCart && (
        <DeckViewer
          cartridge={skipCart} page={skipPages[skipDeck.i]} pos={skipDeck.i + 1} total={skipPages.length}
          onNav={navSkip} onClose={closeSkip}
        />
      )}

      <footer id="contact" className="contact" aria-labelledby="contact-title" tabIndex={-1}>
        <div className="contact-resume-row">
          <p className="contact-kicker">Skip the game</p>
          <a className="contact-resume" href={RESUME.href} download="Vedant_Mazumdar_Resume.pdf">
            <span className="dl" aria-hidden="true">↓</span> Download resume <small>(PDF, 1 page)</small>
          </a>
        </div>
        <div className="contact-inner">
          <div className="contact-about">
            <div className="contact-id">
              <img className="contact-portrait" src="/assets/props/vedant-portrait.webp" alt={`${profile.name}, portrait photo`} width="480" height="480" loading="lazy" decoding="async" />
              <div>
                <h2 id="contact-title" className="contact-name">{profile.name}</h2>
                <p className="contact-tagline">{profile.tagline}</p>
              </div>
            </div>
            <p className="contact-bio">{profile.bio}</p>
          </div>
          <div className="contact-side">
            <ul className="contact-stats" aria-label="Career Mode stats">
              {profile.stats.map((st) => (
                <li key={st.label}><b>{st.value}</b><span>{st.label}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <section className="contact-matches" aria-labelledby="matches-title">
          <h3 id="matches-title" className="contact-label">All {MATCHES.length} matches</h3>
          <ol>
            {MATCHES.map(({ c, i }) => {
              const n = c.slides.filter((sl) => sl.deck).length
              return (
                <li key={c.code} style={{ '--accent': c.color }}>
                  <span className="match-code">{c.code}</span>
                  <div className="match-text">
                    <p className="match-name">{c.title}{c.badge && <b> · {c.badge}</b>}</p>
                    <p className="match-outcome">{c.outcome}</p>
                  </div>
                  <div className="match-actions">
                    <a className="match-open" href={playHash(c)} onClick={openFromList(i)} aria-label={`Open cartridge: ${c.title}`}>Open cartridge <span aria-hidden="true">▶</span></a>
                    {n > 0 && (
                      <button type="button" className="contact-deck-btn" onClick={() => setSkipDeck({ cart: i, i: 0 })} aria-label={`View deck: ${c.title}, ${n} pages`}>
                        View deck <span aria-hidden="true">({n} pages) →</span>
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
        <ul className="contact-links">
          {profile.links.map((l) => (
            <li key={l.href}><span>{l.label}</span><a {...linkProps(l.href)}>{l.text}</a></li>
          ))}
        </ul>
        <p className="contact-fine">Career Mode 2026–27 · Sports Management &amp; Gaming, Masters&apos; Union</p>
      </footer>
    </div>
  )
}
