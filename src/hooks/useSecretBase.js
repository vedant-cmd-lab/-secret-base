import { useCallback, useReducer } from 'react'
import { cartridges } from '../data/projects.js'

/*
 * One state machine for every input path (CRT buttons, console, controller, keyboard).
 * tv: 'idle' | 'on' | 'off'   — drives the CRT warm-up / spot-killer animations
 * loaded: index into cartridges, or null when nothing is booted
 * focus: cartridge highlighted in the on-screen menu
 */
export const initialState = { tv: 'idle', power: false, lidOpen: false, focus: 0, loaded: null, slide: 0, resets: 0 }

const total = cartridges.length
const wrap = (n) => (n + total) % total

function reducer(s, a) {
  const tvOn = s.tv === 'on'
  const slides = s.loaded == null ? 0 : cartridges[s.loaded].slides.length

  switch (a.type) {
    case 'tvPower':
      return { ...s, tv: tvOn ? 'off' : 'on' }
    case 'consolePower':
      // Powering the console also wakes the TV, so one click gets you in.
      return s.power
        ? { ...s, power: false, loaded: null, slide: 0 }
        : { ...s, power: true, tv: 'on', lidOpen: false }
    case 'reset':
      return s.power ? { ...s, slide: 0, resets: s.resets + 1 } : s
    case 'eject':
      return { ...s, loaded: null, slide: 0, lidOpen: true }
    case 'lid':
      return { ...s, lidOpen: !s.lidOpen }
    case 'boot': {
      const i = a.index ?? s.focus
      return { ...s, power: true, tv: 'on', lidOpen: false, focus: i, loaded: i, slide: 0 }
    }
    case 'next':
      if (s.loaded != null) return { ...s, slide: Math.min(s.slide + 1, slides - 1) }
      return { ...s, focus: wrap(s.focus + 1) }
    case 'prev':
      if (s.loaded != null) return { ...s, slide: Math.max(s.slide - 1, 0) }
      return { ...s, focus: wrap(s.focus - 1) }
    case 'focus':
      return { ...s, focus: wrap(s.focus + a.delta) }
    case 'pressA':
      // A/Start: wake the system, else boot the focused cart, else advance a slide.
      if (!tvOn || !s.power) return { ...s, tv: 'on', power: true, lidOpen: false }
      if (s.loaded == null) return reducer(s, { type: 'boot' })
      return reducer(s, { type: 'next' })
    case 'back':
      return s.loaded != null ? { ...s, loaded: null, slide: 0 } : s
    default:
      return s
  }
}

export function useSecretBase() {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Map a controller button / key to an action given the current state.
  const press = useCallback((btn) => {
    switch (btn) {
      case 'left': return dispatch({ type: 'prev' })
      case 'right': return dispatch({ type: 'next' })
      case 'up': return dispatch({ type: 'focus', delta: -1 })
      case 'down': return dispatch({ type: 'focus', delta: 1 })
      case 'a':
      case 'start': return dispatch({ type: 'pressA' })
      case 'b': return dispatch({ type: 'back' })
      case 'select': return dispatch({ type: 'eject' })
      default:
    }
  }, [])

  return { state, dispatch, press }
}
