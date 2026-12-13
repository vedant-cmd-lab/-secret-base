/*
 * Konami code tracker: ↑ ↑ ↓ ↓ ← → ← → B A, fed from the on-screen controller and the keyboard.
 * `konamiStep(history, token)` is pure: it returns the trimmed history, how far into the code it is,
 * whether the code just completed, and whether this press should skip its normal game action
 * (the B and A that finish the code shouldn't also eject a cartridge or boot one).
 */
export const KONAMI = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a']

export function konamiStep(history, token) {
  const h = [...history, token].slice(-KONAMI.length)
  // longest suffix of what was pressed that is a prefix of the code
  let pos = 0
  for (let k = Math.min(h.length, KONAMI.length); k > 0; k--) {
    if (h.slice(-k).every((t, i) => t === KONAMI[i])) { pos = k; break }
  }
  const done = pos === KONAMI.length
  return { history: done ? [] : h, pos, done, suppress: pos >= 9 }
}
