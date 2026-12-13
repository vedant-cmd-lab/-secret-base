// Hidden broadcast channels: CH−/CH+ on the TV while the console bay is empty.
import { channels as CHANNEL_LIST } from '../../data/projects.js'
import { linkProps } from '../../utils/links.js'
import './Channels.css'

/** A burst of snow over the new channel, then it settles (instant under reduced motion). */
function Static() {
  return <div className="ch-static" aria-hidden="true" />
}

function NumBug({ num }) {
  return <span className="ch-num scr-pixel" aria-hidden="true">CH {num}</span>
}

export function ChannelScreen({ index, broadcast, onWatch }) {
  const ch = CHANNEL_LIST[index - 1]
  if (!ch) return null
  if (ch.num === '03') {
    return (
      <div className="scr ch ch-03" aria-label="Channel 03: no signal">
        <NumBug num={ch.num} />
        <span className="scr-pixel ch-03-text">NO SIGNAL</span>
        <span className="ch-03-hint">CH− / CH+ to change channel<br />Insert a cartridge to play</span>
        <Static />
      </div>
    )
  }
  if (ch.num === '07') {
    const items = broadcast.ticker
    const strip = (copy) => items.map((t, i) => (
      <li key={`${copy}-${i}`} aria-hidden={copy ? 'true' : undefined}><b className="scr-pixel">{t.tag}</b> {t.text}</li>
    ))
    return (
      <div className="scr ch ch-07" aria-label="Channel 07: Secret Base SportsCenter '95">
        <NumBug num={ch.num} />
        <div className="ch-07-top">
          <span className="ch-07-live scr-pixel">● LIVE</span>
          <span className="ch-07-logo scr-pixel"><span>SECRET BASE</span> <b>SPORTSCENTER&nbsp;<i>&apos;95</i></b></span>
        </div>
        <div className="ch-07-main">
          <div className="ch-07-card">
            <p className="scr-pixel ch-07-kicker">TONIGHT&apos;S HIGHLIGHTS</p>
            <p className="ch-07-head">VEDANT MAZUMDAR</p>
            <p className="ch-07-sub">Career Mode 2026–27 · gaming, esports &amp; sports</p>
          </div>
          <div className="ch-07-score scr-pixel" aria-label="8 achievements unlocked">
            <span>ACHIEVEMENTS</span><b>{String(items.length).padStart(2, '0')}</b>
          </div>
        </div>
        <div className="ch-07-ticker">
          <span className="ch-07-ticker-tag scr-pixel">SCORES</span>
          <div className="ch-07-ticker-track">
            <ul className="ch-07-ticker-run" aria-label="Achievements ticker">{strip(0)}{strip(1)}</ul>
          </div>
        </div>
        <Static />
      </div>
    )
  }
  const v = broadcast.venrox
  return (
    <div className="scr ch ch-11" aria-label={`Channel 11: ${v.name}`}>
      <NumBug num={ch.num} />
      <div className="ch-11-top">
        <span className="ch-11-onair scr-pixel">ON AIR</span>
        <span className="ch-11-handle scr-pixel">@VenroXlive</span>
      </div>
      <div className="ch-11-main">
        <div className="ch-11-play" aria-hidden="true"><span /></div>
        <div className="ch-11-copy">
          <p className="scr-pixel ch-11-name">{v.name}</p>
          <p className="ch-11-blurb">{v.blurb}</p>
          <a className="scr-pixel ch-11-watch" {...linkProps(v.href)} onClick={onWatch}>▶ WATCH ON YOUTUBE</a>
        </div>
      </div>
      <div className="ch-11-bars" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span key={i} />)}</div>
      <Static />
    </div>
  )
}
