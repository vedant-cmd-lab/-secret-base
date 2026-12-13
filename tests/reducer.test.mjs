import { reducer, initialState } from '../src/hooks/useSecretBase.js'
import { konamiStep } from '../src/hooks/konami.js'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { cartridges } from '../src/data/projects.js'
const R = (s, ...acts) => acts.reduce(reducer, s)
let s = R(initialState, { type: 'pressA' })
assert.equal(s.power, true); assert.equal(s.tv, 'on'); assert.equal(s.phase, 'menu')
s = R(s, { type: 'focus', delta: 1 }, { type: 'pressA' })
assert.equal(s.phase, 'inserting'); assert.equal(s.held, 1); assert.equal(s.seq.kind, 'insert')
assert.equal(R(s, { type: 'insert', index: 3 }), s, 'busy ignores inserts')
s = R(s, { type: 'patch', patch: { cart: 1, held: null, cartAnim: 'seated', lidOpen: false, phase: 'booting' } })
s = R(s, { type: 'pressA' }); assert.equal(s.phase, 'title', 'A skips boot to cover (PEPPERFRY has cover)')
assert.equal(s.seq.kind, 'halt', 'skipping boot cancels the pending boot timer')
s = R(s, { type: 'prev' }); assert.equal(s.phase, 'title', 'prev on title is a no-op')
s = R(s, { type: 'pressA' }); assert.equal(s.phase, 'playing', 'A on title starts slides')
// carts without a cover skip the title
let nc = R(initialState, { type: 'pressA' }, { type: 'patch', patch: { cart: 4, phase: 'booting' } }, { type: 'pressA' })
assert.equal(nc.phase, 'playing', 'SOULTIED (no cover) boots straight to slides')
// ONE8, PEPPERFRY, PLAYLEAD and GAMECRAFT boot into their arcade title screens
for (const i of [0, 1, 2, 3]) {
  assert.ok(cartridges[i].cover && cartridges[i].coverAlt, cartridges[i].code + ' has a cover')
  assert.ok(existsSync(new URL('../public' + cartridges[i].cover, import.meta.url)), cartridges[i].cover + ' exists')
  const t = R(initialState, { type: 'pressA' }, { type: 'patch', patch: { cart: i, phase: 'booting' } }, { type: 'pressA' })
  assert.equal(t.phase, 'title', cartridges[i].code + ' boots to its title screen')
  assert.equal(R(t, { type: 'pressA' }).phase, 'playing', cartridges[i].code + ' A on title starts slide 1')
}
const last = cartridges[1].slides.length - 1
s = R(s, ...Array(last + 3).fill({ type: 'next' })); assert.equal(s.slide, last, 'clamped at last slide')
s = R(s, { type: 'prev' }); assert.equal(s.slide, last - 1)
// every deck slide points at a real file with alt text
for (const c of cartridges) for (const sl of c.slides) if (sl.deck) {
  assert.ok(existsSync(new URL('../public' + sl.deck.src, import.meta.url)), sl.deck.src + ' exists')
  assert.ok(sl.deck.alt.length > 40, sl.deck.src + ' has alt text')
}
let sw = R(s, { type: 'insert', index: 4 }); assert.equal(sw.seq.from, 1, 'swap ejects old first')
let e = R(s, { type: 'back' }); assert.equal(e.phase, 'ejecting'); assert.equal(e.seq.kind, 'eject')
let off = R(s, { type: 'consolePower' }); assert.equal(off.power, false); assert.equal(off.cart, 1)
let on = R(off, { type: 'consolePower' }); assert.equal(on.phase, 'booting'); assert.equal(on.seq.kind, 'boot')
// power cut mid-insert seats the cart
let mid = R(initialState, { type: 'insert', index: 2 }); mid = R(mid, { type: 'consolePower' })
assert.equal(mid.cart, 2); assert.equal(mid.held, null)
// drag hover opens lid; empty-bay eject toggles lid
assert.equal(R(on, {type:'patch',patch:{phase:'menu'}}, { type: 'dragHover', over: true }).lidOpen, true)
assert.equal(R(initialState, { type: 'eject' }).lidOpen, true)
// RESET with a cart in: glitch → blow (A or 'blow') → flash → boot straight to slide 1
let g = R(s, { type: 'reset' }); assert.equal(g.phase, 'glitch'); assert.equal(g.seq.kind, 'halt', 'glitch cancels pending timers')
assert.equal(R(g, { type: 'reset' }), g, 'RESET while glitched is a no-op')
assert.equal(R(g, { type: 'next' }).phase, 'glitch', 'slides frozen while glitched')
let bl = R(g, { type: 'pressA' }); assert.equal(bl.phase, 'flash'); assert.equal(bl.seq.kind, 'blow'); assert.equal(bl.slide, 0)
assert.equal(R(g, { type: 'blow' }).phase, 'flash')
assert.equal(R(initialState, { type: 'reset' }), initialState, 'RESET with no power / no cart does nothing')
assert.equal(R(bl, { type: 'blow' }), bl, 'blow only works on the glitch screen')
// Konami tracker
let kh = [], kr
const steps = ['up', 'up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'].map((t) => (kr = konamiStep(kh, t), kh = kr.history, kr))
assert.ok(steps.at(-1).done, 'Konami completes even with an extra leading ↑')
assert.deepEqual(steps.map((x) => x.suppress), [false, false, false, false, false, false, false, false, false, true, true], 'only the finishing B and A skip their game action')
assert.equal(konamiStep(['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'], 'a').suppress, false, 'a wrong key breaks the code')
assert.equal(konamiStep([], 'b').suppress, false, 'a lone B still ejects')
console.log('reducer tests: all passed')
