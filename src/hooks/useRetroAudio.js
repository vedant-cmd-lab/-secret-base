import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

/*
 * Retro SFX: recorded MP3s first, Web Audio synth as the fallback.
 *
 * The recordings in /public/assets/sfx/ are fetched and decoded as soon as the
 * page is idle (decoding uses an OfflineAudioContext, so it needs no user
 * gesture). Until a file is ready — or if it fails to load — the matching synth
 * recipe below plays instead, so every interaction always makes a sound.
 *
 * To record more: drop an MP3 into /public/assets/sfx/ and map it here.
 * (Only listed files are requested, so a missing optional file never 404s.)
 */
const FILES = {
  'power-on': 'tv-power.mp3',     // CRT powering on (thump + static + hum)
  'power-off': 'tv-power-off.mp3', // CRT click-off (tail of the same recording)
  lid: 'lid-flip.mp3',            // console lid hinge click
  snap: 'cartridge-insert.mp3',   // cartridge snap + thud (also on eject)
  click: 'button-click.mp3',      // controller / hardware button
  // 'boot' is synth-only for now, e.g. boot: 'boot-chime.mp3'
}
// Per-sound playback level (master gain still applies).
const FILE_GAIN = { 'power-on': 0.8, 'power-off': 0.8, lid: 1, snap: 1, click: 0.9 }

const STORAGE_KEY = 'secret-base:sfx'
let ctx = null
let master = null
let noiseBuf = null
const buffers = {}
let enabled = readPref()

function readPref() {
  try { return localStorage.getItem(STORAGE_KEY) !== 'off' } catch { return true }
}

function ensureContext() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** Fetch + decode every mapped file once. AudioBuffers work in any context. */
let loading = null
function loadFiles() {
  if (loading || typeof window === 'undefined') return loading
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!OAC) return (loading = Promise.resolve())
  const decoder = new OAC(1, 1, 44100)
  const base = import.meta.env.BASE_URL || '/'
  loading = Promise.all([...new Set(Object.values(FILES))].map(async (file) => {
    try {
      const res = await fetch(`${base}assets/sfx/${file}`)
      // Dev servers answer missing files with index.html — only accept real audio.
      if (!res.ok || !(res.headers.get('content-type') || '').startsWith('audio')) return
      buffers[file] = await decoder.decodeAudioData(await res.arrayBuffer())
    } catch { /* keep the synth */ }
  }))
  return loading
}

/* ---------- synth building blocks ---------- */
function tone(type, freq, at, dur, gain, freqEnd, dest = master) {
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(dest)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(at, dur, gain, filterType = 'bandpass', freq = 2000, q = 1, dest = master) {
  const t = ctx.currentTime + at
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const f = ctx.createBiquadFilter()
  f.type = filterType
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(dest)
  src.start(t, Math.random() * 0.5)
  src.stop(t + dur + 0.02)
}

const SYNTH = {
  click() { // rubber-dome controller button
    tone('square', 1700, 0, 0.025, 0.08, 800)
    noise(0, 0.018, 0.12, 'highpass', 3500)
  },
  lid() { // plastic flap: tick + hollow thunk + settle tick
    noise(0, 0.045, 0.3, 'bandpass', 1900, 2)
    tone('sine', 190, 0, 0.09, 0.35, 85)
    noise(0.07, 0.025, 0.15, 'bandpass', 2800, 3)
  },
  snap() { // cartridge seating: slide hiss, then hard snap + body thump
    noise(0, 0.12, 0.05, 'bandpass', 1200, 0.8)
    noise(0.1, 0.02, 0.5, 'highpass', 2600)
    tone('triangle', 150, 0.1, 0.1, 0.5, 65)
    tone('sine', 85, 0.12, 0.14, 0.35, 50)
  },
  'power-on'() { // relay thump, degauss zap, static, flyback whine
    tone('sine', 70, 0, 0.2, 0.55, 38)
    tone('sawtooth', 90, 0.02, 0.3, 0.06, 1600)
    noise(0.02, 0.5, 0.16, 'bandpass', 4200, 0.6)
    tone('sine', 7800, 0.08, 0.7, 0.018)
  },
  'power-off'() { // collapsing whine + click
    tone('sine', 1100, 0, 0.3, 0.16, 45)
    noise(0, 0.06, 0.18, 'highpass', 2400)
    tone('sine', 60, 0.02, 0.12, 0.3, 35)
  },
  boot() { // 8-bit arpeggio into a held chord
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((f, i) => tone('square', f, i * 0.085, 0.11, 0.07))
    tone('square', 1046.5, 0.36, 0.5, 0.06)
    tone('square', 1318.5, 0.36, 0.5, 0.045)
    tone('triangle', 261.6, 0.36, 0.5, 0.12)
  },
  fanfare() { // Konami unlock: quick 8-bit victory run into a held major chord
    const run = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
    run.forEach((f, i) => tone('square', f, i * 0.075, 0.09, 0.07))
    const hold = 0.48
    tone('square', 1318.5, hold, 0.62, 0.06); tone('square', 1046.5, hold, 0.62, 0.05); tone('square', 1567.98, hold + 0.02, 0.6, 0.035)
    tone('triangle', 261.63, 0, 0.3, 0.14); tone('triangle', 392, 0.3, 0.16, 0.12); tone('triangle', 523.25, hold, 0.7, 0.14)
    noise(hold, 0.25, 0.05, 'highpass', 6000)
  },
  glitch() { // cartridge crash: bit-crushed chirps + static
    ;[880, 233, 1760, 140, 622].forEach((f, i) => tone('square', f, i * 0.045, 0.04, 0.06, f * (i % 2 ? 1.6 : 0.5)))
    noise(0, 0.28, 0.12, 'bandpass', 3200, 0.7)
  },
  static() { // TV channel change: a short burst of snow with a relay tick
    noise(0, 0.22, 0.13, 'bandpass', 3800, 0.5)
    noise(0, 0.06, 0.12, 'highpass', 6000)
    tone('square', 60, 0, 0.03, 0.05)
  },
  whoosh() { // blowing on the cartridge: white noise through a sweeping band-pass, breathy swell and fade
    const t = ctx.currentTime, dur = 0.62
    const src = ctx.createBufferSource(); src.buffer = noiseBuf
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9
    bp.frequency.setValueAtTime(420, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.22); bp.frequency.exponentialRampToValueAtTime(900, t + dur)
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.09); g.gain.exponentialRampToValueAtTime(0.22, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(bp).connect(lp).connect(g).connect(master)
    src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.05)
    tone('sine', 1900, 0.5, 0.12, 0.03, 2600) // the little "ding" of a clean contact
  },
}

function playBuffer(buf, gain = 1) {
  const src = ctx.createBufferSource()
  src.buffer = buf
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(g).connect(master)
  src.start()
}

export function playSfx(name) {
  if (!enabled || !ensureContext()) return
  const buf = buffers[FILES[name]]
  if (buf) playBuffer(buf, FILE_GAIN[name])
  else SYNTH[name]?.()
}

/* ---------- VENROX · RANKED MIX: the desk cassette's loop ----------
 * Primary: the recorded mix (/assets/sfx/venrox-mix.mp3, 32 s), fetched and decoded on the first click,
 * then looped gaplessly with an AudioBufferSourceNode at ~0.25 volume so foley clicks stay crisp on top.
 * Fallback: if the file can't be fetched or decoded, a soft lo-fi chiptune is scheduled on the Web Audio
 * clock instead. Muting SFX stops the tape either way.
 */
const TRACK_URL = 'assets/sfx/venrox-mix.mp3'
const TRACK_GAIN = 0.25
const TAPE_BPM = 82
const BEAT = 60 / TAPE_BPM
// Am9 → Fmaj7 → Cmaj7 → G6, one bar each; [bass, arp tones...]
const CHORDS = [
  [110, 220, 261.63, 329.63, 392, 493.88],
  [87.31, 174.61, 220, 261.63, 329.63, 440],
  [130.81, 196, 246.94, 329.63, 392, 493.88],
  [98, 196, 246.94, 293.66, 329.63, 392],
]
const ARP = [0, 2, 1, 3, 2, 4, 3, 1] // eighth-note pattern into each chord's arp tones
const tape = { playing: false, source: null, bus: null, nodes: [], timer: null, next: 0, step: 0, run: 0, listeners: new Set() }
const emitTape = () => tape.listeners.forEach((fn) => fn())
let track = null // Promise<AudioBuffer | null>, loaded once

function loadTrack() {
  if (track) return track
  const base = import.meta.env.BASE_URL || '/'
  track = fetch(`${base}${TRACK_URL}`)
    .then((res) => {
      if (!res.ok || !(res.headers.get('content-type') || '').startsWith('audio')) throw new Error('no mix')
      return res.arrayBuffer()
    })
    .then((ab) => ctx.decodeAudioData(ab))
    .catch(() => { track = null; return null }) // retry next time; fall back to the chiptune now
  return track
}

/** Loop points that skip the MP3 encoder's silent padding at either end. */
function loopPoints(buf) {
  const d = buf.getChannelData(0), th = 0.002
  let a = 0, z = d.length - 1
  while (a < d.length && Math.abs(d[a]) < th) a++
  while (z > a && Math.abs(d[z]) < th) z--
  return [a / buf.sampleRate, (z + 1) / buf.sampleRate]
}

function makeBus(target, dest) {
  const t = ctx.currentTime
  const bus = ctx.createGain()
  bus.gain.setValueAtTime(0.0001, t)
  bus.gain.exponentialRampToValueAtTime(target, t + 0.6)
  bus.connect(dest)
  return bus
}

function playTrack(buf) {
  const bus = makeBus(TRACK_GAIN, ctx.destination) // absolute level, independent of the SFX master
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true
  const [a, z] = loopPoints(buf)
  src.loopStart = a
  src.loopEnd = z
  src.connect(bus)
  src.start(ctx.currentTime, a)
  Object.assign(tape, { source: 'track', bus, nodes: [src] })
  emitTape()
}

function scheduleTape() {
  const ahead = ctx.currentTime + 0.3
  while (tape.next < ahead) {
    const at = tape.next - ctx.currentTime
    const eighth = tape.step % 8, bar = Math.floor(tape.step / 8) % CHORDS.length
    const [bass, ...arp] = CHORDS[bar]
    if (eighth === 0 || eighth === 4) { tone('triangle', bass, at, BEAT * 1.7, 0.16, null, tape.bus); tone('sine', 62, at, 0.16, 0.22, 40, tape.bus) }
    if (eighth === 0) { tone('triangle', arp[1] * 2, at, BEAT * 3.6, 0.025, null, tape.bus); tone('triangle', arp[3] * 2 * 1.003, at, BEAT * 3.6, 0.02, null, tape.bus) }
    if (eighth === 4) noise(at, 0.09, 0.07, 'bandpass', 1800, 0.8, tape.bus) // soft brushed snare
    if (eighth % 2 === 1) noise(at, 0.03, 0.035, 'highpass', 7000, 1, tape.bus) // closed hat on the off-beat
    const swing = eighth % 2 ? 0.035 : 0
    tone('square', arp[ARP[eighth] % arp.length] * 2, at + swing, BEAT * 0.42, 0.028, null, tape.bus)
    tape.next += BEAT / 2
    tape.step++
  }
}

function playSynthLoop() {
  const t = ctx.currentTime
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.4
  lp.connect(master)
  const bus = makeBus(0.42, lp)
  const hiss = ctx.createBufferSource(); hiss.buffer = noiseBuf; hiss.loop = true // tape hiss bed
  const hf = ctx.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 5000; hf.Q.value = 0.5
  const hg = ctx.createGain(); hg.gain.value = 0.012
  hiss.connect(hf).connect(hg).connect(bus); hiss.start(t)
  Object.assign(tape, { source: 'synth', bus, nodes: [hiss], next: t + 0.12, step: 0 })
  scheduleTape()
  tape.timer = setInterval(scheduleTape, 90)
  emitTape()
}

export function startTape() {
  if (tape.playing || !enabled || !ensureContext()) return
  const run = ++tape.run
  Object.assign(tape, { playing: true, source: 'loading' })
  emitTape()
  loadTrack().then((buf) => {
    if (run !== tape.run || !tape.playing || !enabled) return // stopped (or muted) while loading
    if (buf) playTrack(buf)
    else playSynthLoop()
  })
}

export function stopTape() {
  if (!tape.playing) return
  tape.run++
  clearInterval(tape.timer)
  const { bus, nodes } = tape
  if (ctx && bus) {
    const t = ctx.currentTime
    bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t); bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    nodes.forEach((n) => { try { n.stop(t + 0.3) } catch { /* already stopped */ } })
    setTimeout(() => bus.disconnect(), 400)
  }
  Object.assign(tape, { playing: false, source: null, bus: null, nodes: [], timer: null })
  emitTape()
}

/* ---------- RAIN: cozy rain-on-the-window ambience ----------
 * Fully synthesized: a pink-noise "sheet" of rain (band-limited, slowly gusting), a brown-noise rumble
 * underneath, and scheduled droplets (tiny band-passed noise ticks, panned) with the odd plink on glass.
 * It runs on its own quiet bus straight to the output, so it layers under the cassette and the foley.
 * The RAIN switch is remembered while SFX is off: muting stops the sound, SFX ON brings it back.
 */
const RAIN_GAIN = 0.11
const rain = { wanted: false, playing: false, bus: null, nodes: [], timer: null, next: 0, pink: null, brown: null, listeners: new Set() }
const emitRain = () => rain.listeners.forEach((fn) => fn())

function rainBuffers() {
  if (rain.pink) return
  const len = ctx.sampleRate * 6
  rain.pink = ctx.createBuffer(1, len, ctx.sampleRate)
  rain.brown = ctx.createBuffer(1, len, ctx.sampleRate)
  const p = rain.pink.getChannelData(0), br = rain.brown.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0
  for (let i = 0; i < len; i++) { // Paul Kellet's pink filter + leaky-integrated brown
    const w = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
    p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926
    last = (last + 0.02 * w) / 1.02; br[i] = last * 3.5
  }
  // crossfade the loop seam so the bed never clicks
  const f = Math.floor(ctx.sampleRate * 0.05)
  for (const d of [p, br]) for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[len - f + i] * (1 - k) }
}

function loopSource(buf, offset = 0) {
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - 0.05
  s.start(ctx.currentTime, offset)
  return s
}

function scheduleRain() {
  const ahead = ctx.currentTime + 0.3
  while (rain.next < ahead) {
    const t = rain.next
    // droplet tick
    const src = ctx.createBufferSource(); src.buffer = rain.pink
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 5200; f.Q.value = 3 + Math.random() * 6
    const g = ctx.createGain(); const peak = 0.12 + Math.random() * 0.4; const dur = 0.008 + Math.random() * 0.03
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    let out = g
    if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8; g.connect(pan); out = pan }
    src.connect(f).connect(g); out.connect(rain.bus)
    src.start(t, Math.random() * 5); src.stop(t + dur + 0.02)
    // now and then a fat drop plinks on the glass
    if (Math.random() < 0.05) {
      const o = ctx.createOscillator(); const og = ctx.createGain()
      o.type = 'sine'; o.frequency.setValueAtTime(2300 + Math.random() * 2200, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.05)
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
      o.connect(og).connect(rain.bus); o.start(t); o.stop(t + 0.08)
    }
    rain.next += 0.02 + Math.random() * 0.07
  }
}

function startRainAudio() {
  if (rain.playing || !rain.wanted || !enabled || !ensureContext()) return
  rainBuffers()
  const t = ctx.currentTime
  const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t); bus.gain.exponentialRampToValueAtTime(RAIN_GAIN, t + 1.6)
  bus.connect(ctx.destination)
  rain.bus = bus
  // the sheet: pink noise, band-limited, with a slow gust LFO on its level
  const sheet = loopSource(rain.pink, Math.random() * 5)
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 420
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6200
  const sg = ctx.createGain(); sg.gain.value = 0.9
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07
  const depth = ctx.createGain(); depth.gain.value = 0.22
  lfo.connect(depth).connect(sg.gain); lfo.start(t)
  sheet.connect(hp).connect(lp).connect(sg).connect(bus)
  // the rumble: brown noise, low-passed
  const rumble = loopSource(rain.brown, Math.random() * 5)
  const rl = ctx.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 280
  const rg = ctx.createGain(); rg.gain.value = 0.55
  rumble.connect(rl).connect(rg).connect(bus)
  rain.nodes = [sheet, rumble, lfo]
  rain.next = t + 0.05
  rain.playing = true
  scheduleRain()
  rain.timer = setInterval(scheduleRain, 100)
  emitRain()
}

function stopRainAudio() {
  if (!rain.playing) return
  clearInterval(rain.timer)
  const { bus, nodes } = rain
  const t = ctx.currentTime
  bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t); bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
  nodes.forEach((n) => { try { n.stop(t + 0.55) } catch { /* already stopped */ } })
  setTimeout(() => bus.disconnect(), 700)
  Object.assign(rain, { playing: false, bus: null, nodes: [], timer: null })
  emitRain()
}

export function toggleRain() {
  rain.wanted = !rain.wanted
  if (rain.wanted) startRainAudio()
  else stopRainAudio()
  emitRain()
}

export function useRain() {
  const sub = (cb) => { rain.listeners.add(cb); return () => rain.listeners.delete(cb) }
  const on = useSyncExternalStore(sub, () => rain.wanted, () => false)
  const playing = useSyncExternalStore(sub, () => rain.playing, () => false)
  return { on, playing, toggle: toggleRain }
}

export function useTape() {
  const playing = useSyncExternalStore(
    (cb) => { tape.listeners.add(cb); return () => tape.listeners.delete(cb) },
    () => tape.playing,
    () => false,
  )
  const source = useSyncExternalStore(
    (cb) => { tape.listeners.add(cb); return () => tape.listeners.delete(cb) },
    () => tape.source,
    () => null,
  )
  const toggle = useCallback(() => (tape.playing ? stopTape() : startTape()), [])
  return { playing, source, toggle }
}

/** Browsers only allow audio after a gesture: unlock on the first one. */
function installUnlock() {
  if (typeof window === 'undefined') return
  const unlock = () => {
    ensureContext()
    window.removeEventListener('pointerdown', unlock, true)
    window.removeEventListener('keydown', unlock, true)
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
}
installUnlock()

// Start loading the recordings once the page has settled.
if (typeof window !== 'undefined') {
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300))
  idle(() => loadFiles())
}

export function useRetroAudio() {
  const [on, setOn] = useState(enabled)
  useEffect(() => { enabled = on }, [on])

  const toggle = useCallback(() => {
    const next = !on
    enabled = next
    try { localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off') } catch { /* private mode */ }
    if (next && ensureContext()) SYNTH.click()
    if (!next) { stopTape(); stopRainAudio() } // SFX OFF silences the cassette and the rain
    else startRainAudio() // the RAIN switch was remembered: bring it back
    setOn(next)
  }, [on])

  return { enabled: on, toggle, play: playSfx }
}
