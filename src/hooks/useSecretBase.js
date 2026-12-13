import { useCallback, useEffect, useReducer, useRef } from 'react'
import { cartridges } from '../data/projects.js'

/*
 * One state machine for every input path (CRT buttons, console, controller,
 * keyboard, shelf drag/click, on-screen menu).
 *
 * tv        'idle' | 'on' | 'off'           CRT warm-up / spot-killer animations
 * power     console power
 * phase     'menu' | 'inserting' | 'booting' | 'title' | 'playing' | 'ejecting' | 'glitch' | 'flash'
 *           ('title' = cover art + PRESS START, only for cartridges with a cover;
 *            'glitch' = RESET with a cart in: scrambled pixels until you blow on it;
 *            'flash' = the bright frame between blowing and the reboot)
 * cart      index of the cartridge physically in the console (null = empty bay)
 * held      index picked off the shelf, on its way into the console
 * cartAnim  null | 'in' | 'seated' | 'out'   bay animation for `cart`
 * returning index that just went back to the shelf (pop-in animation)
 * seq       { kind, id, ... } multi-step choreography, played by useSequence below
 * channel   0 = AV-1 (the console) | 1..CHANNELS = hidden broadcast channels (CH 03 / 07 / 11).
 *           CH−/CH+ flip channels only while the bay is empty; any console or cartridge action
 *           switches the set back to AV-1 so you always see what you just did.
 *
 * The reducer stays pure: it only *requests* a sequence; timing lives in the hook.
 */
export const initialState = {
  tv: 'idle', power: false, lidOpen: false, dragHover: false,
  phase: 'menu', cart: null, held: null, cartAnim: null, returning: null,
  focus: 0, slide: 0, seq: null, seqId: 0, channel: 0,
}
export const CHANNELS = 3

const total = cartridges.length
const wrap = (n) => (n + total) % total
const BUSY = new Set(['inserting', 'ejecting'])

const hasCover = (i) => i != null && !!cartridges[i].cover
const afterBoot = (i) => (hasCover(i) ? 'title' : 'playing')

const startSeq = (s, seq, patch = {}) => ({ ...s, ...patch, seqId: s.seqId + 1, seq: { ...seq, id: s.seqId + 1 } })

function insert(s, index) {
  if (BUSY.has(s.phase) || index === s.cart) return s
  return startSeq(
    s,
    { kind: 'insert', index, from: s.cart },
    { power: true, tv: 'on', held: index, focus: index, dragHover: false, phase: 'inserting', returning: null },
  )
}

function eject(s) {
  if (BUSY.has(s.phase)) return s
  if (s.cart == null) return { ...s, lidOpen: !s.lidOpen }
  return startSeq(s, { kind: 'eject', from: s.cart }, { phase: 'ejecting' })
}

// Actions that never pull the TV back to the console input.
const KEEPS_CHANNEL = new Set(['patch', 'tvPower', 'chUp', 'chDown', 'dragHover', 'lid'])

export function reducer(s, a) {
  const out = core(s, a)
  if (out !== s && out.channel && !KEEPS_CHANNEL.has(a.type)) return { ...out, channel: 0 }
  return out
}

function core(s, a) {
  const tvOn = s.tv === 'on'
  const busy = BUSY.has(s.phase)
  const playing = s.phase === 'playing' && s.cart != null
  const slides = s.cart == null ? 0 : cartridges[s.cart].slides.length

  switch (a.type) {
    case 'patch':
      return { ...s, ...a.patch }

    case 'tvPower':
      return { ...s, tv: tvOn ? 'off' : 'on' }

    case 'consolePower':
      if (s.power) {
        // Cut power mid-sequence: whatever was going in ends up seated.
        const cart = s.held ?? s.cart
        return startSeq(s, { kind: 'halt' }, {
          power: false, cart, held: null, cartAnim: cart == null ? null : 'seated',
          lidOpen: false, phase: cart == null ? 'menu' : 'playing', slide: 0,
        })
      }
      // Powering on with a cartridge inside replays its boot.
      return s.cart != null
        ? startSeq(s, { kind: 'boot', index: s.cart }, { power: true, tv: 'on', lidOpen: false, phase: 'booting', slide: 0 })
        : { ...s, power: true, tv: 'on', lidOpen: false }

    case 'reset':
      // Classic dusty-cartridge crash: RESET with a cart in scrambles the screen until you blow on it.
      if (!s.power || busy || s.cart == null || s.phase === 'glitch' || s.phase === 'flash') return s
      return startSeq(s, { kind: 'halt' }, { phase: 'glitch', tv: 'on' })

    case 'blow':
      if (s.phase !== 'glitch') return s
      return startSeq(s, { kind: 'blow' }, { phase: 'flash', slide: 0 })

    case 'insert':
      return insert(s, a.index)

    case 'eject':
      return eject(s)

    case 'back':
      return s.cart != null ? eject(s) : s

    case 'lid':
      return busy ? s : { ...s, lidOpen: !s.lidOpen }

    case 'dragHover':
      if (busy || s.dragHover === a.over) return s
      return { ...s, dragHover: a.over, lidOpen: a.over }

    case 'next':
      if (busy) return s
      if (s.phase === 'title') return { ...s, phase: 'playing', slide: 0 }
      if (playing) return { ...s, slide: Math.min(s.slide + 1, slides - 1) }
      return s.cart == null ? { ...s, focus: wrap(s.focus + 1) } : s
    case 'prev':
      if (busy) return s
      if (playing && s.slide === 0 && hasCover(s.cart)) return { ...s, phase: 'title' }
      if (playing) return { ...s, slide: Math.max(s.slide - 1, 0) }
      return s.cart == null ? { ...s, focus: wrap(s.focus - 1) } : s
    case 'chUp':
    case 'chDown': {
      // Empty bay + TV on: flip through the hidden channels (AV-1 → 03 → 07 → 11 → AV-1).
      // With a cartridge in, CH−/CH+ keep paging slides.
      if (tvOn && s.cart == null && s.held == null && !busy) {
        const n = CHANNELS + 1
        return { ...s, channel: (s.channel + (a.type === 'chUp' ? 1 : -1) + n) % n }
      }
      return core(s, { type: a.type === 'chUp' ? 'next' : 'prev' })
    }
    case 'focus':
      return busy ? s : { ...s, focus: wrap(s.focus + a.delta) }

    case 'pressA':
      // A/Start: wake the system → insert focused cart → skip boot → next slide.
      if (!s.power) return reducer({ ...s, tv: 'on' }, { type: 'consolePower' })
      if (!tvOn) return { ...s, tv: 'on' }
      if (busy) return s
      if (s.phase === 'glitch') return reducer(s, { type: 'blow' })
      if (s.phase === 'flash') return s
      // Skipping the boot also cancels its timer, so it can't bounce you back to the cover later.
      if (s.phase === 'booting') return startSeq(s, { kind: 'halt' }, { phase: afterBoot(s.cart) })
      if (s.phase === 'title') return { ...s, phase: 'playing', slide: 0 }
      if (s.cart == null) return insert(s, s.focus)
      return reducer(s, { type: 'next' })

    default:
      return s
  }
}

/** Plays a sequence as timed patches. A new sequence cancels the previous one. */
function timeline(seq) {
  const steps = [] // [delayFromPrevious, patch]
  const BOOT_MS = 1900
  switch (seq.kind) {
    case 'insert': {
      if (seq.from != null) {
        steps.push([0, { lidOpen: true }])
        steps.push([300, { cartAnim: 'out' }])
        steps.push([460, { cart: null, cartAnim: null, returning: seq.from }])
      }
      steps.push([seq.from != null ? 160 : 0, { lidOpen: true }])
      steps.push([340, { cart: seq.index, held: null, cartAnim: 'in' }])
      steps.push([560, { cartAnim: 'seated' }])
      steps.push([260, { lidOpen: false }])
      steps.push([380, { phase: 'booting', slide: 0 }])
      steps.push([BOOT_MS, { phase: afterBoot(seq.index) }])
      break
    }
    case 'eject':
      steps.push([0, { lidOpen: true }])
      steps.push([320, { cartAnim: 'out' }])
      steps.push([460, { cart: null, cartAnim: null, returning: seq.from, slide: 0 }])
      steps.push([240, { lidOpen: false, phase: 'menu', focus: seq.from }])
      break
    case 'boot':
      steps.push([BOOT_MS, { phase: afterBoot(seq.index) }])
      break
    case 'blow': // flash clears the glitch, then a clean boot straight to slide 1
      steps.push([260, { phase: 'booting', slide: 0 }])
      steps.push([BOOT_MS, { phase: 'playing', slide: 0 }])
      break
    default: // 'halt' — just cancels running timers
  }
  return steps
}

export function useSecretBase() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const timers = useRef([])

  useEffect(() => {
    if (!state.seq) return
    let t = 0
    timers.current = timeline(state.seq).map(([delay, patch]) => {
      t += delay
      return setTimeout(() => dispatch({ type: 'patch', patch }), t)
    })
    const list = timers.current
    return () => list.forEach(clearTimeout)
  }, [state.seq])

  const press = useCallback((btn) => {
    const map = {
      left: { type: 'prev' }, right: { type: 'next' },
      up: { type: 'focus', delta: -1 }, down: { type: 'focus', delta: 1 },
      a: { type: 'pressA' }, start: { type: 'pressA' },
      b: { type: 'back' }, select: { type: 'eject' },
    }
    if (map[btn]) dispatch(map[btn])
  }, [])

  return { state, dispatch, press }
}
