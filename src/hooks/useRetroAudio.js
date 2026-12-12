import { useCallback, useEffect, useState } from 'react'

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
function tone(type, freq, at, dur, gain, freqEnd) {
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(at, dur, gain, filterType = 'bandpass', freq = 2000, q = 1) {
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
  src.connect(f).connect(g).connect(master)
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
    setOn(next)
  }, [on])

  return { enabled: on, toggle, play: playSfx }
}
