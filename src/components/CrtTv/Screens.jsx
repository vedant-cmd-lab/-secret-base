// What the CRT displays for each system state. Copy comes from src/data/projects.js.
import { linkProps } from '../../utils/links.js'
import './Screens.css'

export function NoSignalScreen() {
  return (
    <div className="scr scr-nosignal">
      <span className="scr-pixel">AV-1</span>
      <span className="scr-pixel scr-blink">NO SIGNAL</span>
      <span className="scr-hint">Press POWER on the console</span>
    </div>
  )
}

export function MenuScreen({ cartridges, focus, onPick, stats }) {
  return (
    <div className="scr scr-menu">
      <p className="scr-pixel scr-title">SELECT CARTRIDGE</p>
      <ul className="scr-list">
        {cartridges.map((c, i) => (
          <li key={c.code}>
            <button type="button" className={`scr-item ${i === focus ? 'is-focus' : ''}`} onClick={() => onPick(i)}>
              <span className="scr-caret" aria-hidden="true">{i === focus ? '▶' : ' '}</span>
              <span className="scr-code" style={{ color: c.color }}>{c.code}</span>
              <span>{c.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {stats && (
        <ul className="scr-stats" aria-label="Player stats">
          {stats.map((s) => (
            <li key={s.label}><b className="scr-pixel">{s.value}</b> {s.short}</li>
          ))}
        </ul>
      )}
      <p className="scr-foot">▲▼ CHOOSE · A BOOT</p>
    </div>
  )
}

export function SlideScreen({ cartridge, slide, onZoom }) {
  const s = cartridge.slides[slide]
  if (s.deck) return <DeckSlide cartridge={cartridge} s={s} onZoom={onZoom} />
  const dense = s.items || s.chips
  return (
    <article className={`scr scr-slide ${dense ? 'is-dense' : ''}`} style={{ '--accent': cartridge.color }}>
      <header className={`scr-slide-head ${s.avatar ? 'has-avatar' : ''}`}>
        <span className="scr-pixel scr-cart">{cartridge.title}</span>
        <span className="scr-role">
          {cartridge.badge && <b className="scr-badge scr-pixel">{cartridge.badge}</b>}
          {cartridge.role}
        </span>
        {s.avatar && (
          <figure className="scr-avatar">
            <img src={s.avatar.src} alt={s.avatar.alt} width="600" height="600" decoding="async" />
            <figcaption className="scr-pixel">P1</figcaption>
          </figure>
        )}
      </header>
      <h2 className="scr-pixel scr-heading">{s.heading}</h2>
      {s.body && <p className="scr-body">{s.body}</p>}
      {s.items && (
        <ul className={`scr-items ${s.grid ? 'is-grid' : ''}`}>
          {s.items.map((it) => (
            <li key={it.label}><b className="scr-pixel">{it.label}</b><span>{it.text}</span></li>
          ))}
        </ul>
      )}
      {s.chips && (
        <ul className="scr-chips">
          {s.chips.map((c) => <li key={c}>{c}</li>)}
        </ul>
      )}
      {s.links && (
        <p className="scr-links">
          {s.links.map((l) => <a key={l.href} {...linkProps(l.href)}>▶ {l.label}</a>)}
        </p>
      )}
      <footer className="scr-foot">◀ ▶ SLIDE · B / SELECT EJECT</footer>
    </article>
  )
}

/** A page of the real deck on the tube. Click / A opens it full screen. */
function DeckSlide({ cartridge, s, onZoom }) {
  return (
    <article className="scr scr-slide scr-deck" style={{ '--accent': cartridge.color }}>
      <header className="scr-deck-head">
        <span className="scr-pixel scr-cart">{cartridge.title}</span>
        <span className="scr-pixel scr-deck-page">{s.heading.toUpperCase()} · P{s.deck.page}</span>
      </header>
      <button type="button" className="scr-deck-img" onClick={onZoom} aria-label={`${s.heading}: view deck page full screen`}>
        <img src={s.deck.src} alt={s.deck.alt} draggable="false" decoding="async" />
      </button>
      <footer className="scr-foot">A / CLICK ZOOM · ◀ ▶ SLIDE · B EJECT</footer>
    </article>
  )
}

/** 8-bit boot: logo drops in, cartridge header reads, block progress bar fills. ~1.9s */
export function BootScreen({ cartridge }) {
  return (
    <div className="scr scr-boot" style={{ '--accent': cartridge.color }}>
      <div className="boot-logo scr-pixel">
        <span>SECRET</span>
        <span>BASE</span>
      </div>
      <p className="boot-copy scr-pixel">© VEDANT MAZUMDAR</p>
      <div className="boot-read">
        <p className="scr-pixel boot-line">READING {cartridge.code}</p>
        <p className="boot-title">{cartridge.title}</p>
        <div className="boot-bar" aria-hidden="true"><span /></div>
      </div>
      <div className="boot-flash" aria-hidden="true" />
    </div>
  )
}

/** Shown while a cartridge is on its way into the console. */
export function InsertScreen({ cartridge }) {
  return (
    <div className="scr scr-insert" style={{ '--accent': cartridge?.color }}>
      <p className="scr-pixel scr-blink">{cartridge ? `INSERTING ${cartridge.code}` : 'EJECTING…'}</p>
    </div>
  )
}

/** Cartridge cover art as an arcade title screen. Click / A / Start / → to begin. */
export function TitleScreen({ cartridge, onStart }) {
  return (
    <button type="button" className="scr scr-title-screen" onClick={onStart} aria-label={`${cartridge.title}: press start to view the case study`}>
      <img src={cartridge.cover} alt={cartridge.coverAlt} draggable="false" />
    </button>
  )
}
