// Easter eggs: Konami "Shot Caller", playable cassette, flippable postcard, LAMP/2AM, blow-on-cartridge RESET.
const { chromium, devices } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const OUT = require('path').join(__dirname, 'output') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
const AUDIO_SPY = () => {
  window.__osc = 0;
  const P = (window.AudioContext || window.webkitAudioContext).prototype;
  const co = P.createOscillator; P.createOscillator = function () { window.__osc++; return co.apply(this, arguments) };
};
const KONAMI_KEYS = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const PAD = { up: '.pad-arm-up', down: '.pad-arm-down', left: '.pad-arm-left', right: '.pad-arm-right', b: 'button.pad-ab-btn >> nth=0', a: 'button.pad-ab-btn >> nth=1' };
const KONAMI_PAD = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
const results = []; const ok = (m) => results.push('PASS ' + m);
const osc = (p) => p.evaluate(() => window.__osc);
const tap = async (p, name) => { const l = p.locator(PAD[name]); await l.dispatchEvent('pointerdown', { button: 0 }); await l.dispatchEvent('pointerup'); await p.waitForTimeout(45) };
const screenText = (p) => p.locator('.crt-screen').textContent();

(async () => {
  const b = await chromium.launch(); const errs = [];
  const watch = (p, tag) => { p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(`${tag} ${m.type()}: ${m.text()}`) }); p.on('pageerror', e => errs.push(`${tag} pageerror: ${e.message}`)) };

  // ================= DESKTOP =================
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.addInitScript(AUDIO_SPY);
  const p = await ctx.newPage(); watch(p, 'desktop');
  await p.goto(BASE_URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);

  // 1) Konami from the keyboard
  await p.mouse.click(5, 300); // a gesture so audio can start
  const before = await osc(p);
  for (const k of KONAMI_KEYS) { await p.keyboard.press(k); await p.waitForTimeout(40) }
  await p.waitForTimeout(300);
  const ach = p.locator('.egg-ach[role="dialog"]');
  assert.equal(await ach.count(), 1, 'achievement banner shown');
  const txt = (await ach.innerText()).replace(/\s+/g, ' ');
  assert.match(txt, /ACHIEVEMENT UNLOCKED/); assert.match(txt, /SHOT CALLER/); assert.match(txt, /You know the code\. Let's talk gaming & esports\./);
  assert.ok((await osc(p)) - before >= 10, 'fanfare synthesized'); // plus the click synth fallbacks are files, so this is the fanfare
  assert.equal(await p.locator('.room.is-shotcaller').count(), 1, 'check #1'); assert.equal(await p.locator('.topbar-badge').innerText(), 'SHOT CALLER');
  assert.equal(await p.locator('.scene').evaluate(e => e.style.getPropertyValue('--screen-glow')), '#2ee59d', 'room glow shifts to emerald');
  assert.equal(await p.evaluate(() => document.activeElement.textContent), "LET'S TALK →", 'focus moves into the banner');
  assert.equal(await p.locator('.nes.is-powered').count(), 0, 'letter keys B / A never drove the game');
  ok('Konami (keyboard): banner text, fanfare, emerald-gold Shot Caller mode, game untouched');
  await p.screenshot({ path: OUT + 'egg-konami.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  assert.equal(await ach.count(), 0, 'check #2'); ok('banner: Esc dismisses');
  for (const k of KONAMI_KEYS) { await p.keyboard.press(k); await p.waitForTimeout(30) }
  await p.waitForTimeout(250); await p.keyboard.press('b'); await p.waitForTimeout(150);
  assert.equal(await ach.count(), 0, 'check #3'); ok('banner: B key dismisses');
  for (const k of KONAMI_KEYS) { await p.keyboard.press(k); await p.waitForTimeout(30) }
  await p.waitForTimeout(250); await p.mouse.click(10, 880); await p.waitForTimeout(150);
  assert.equal(await ach.count(), 0, 'check #4'); ok('banner: click outside dismisses');
  for (const k of KONAMI_KEYS) { await p.keyboard.press(k); await p.waitForTimeout(30) }
  await p.waitForTimeout(250); await p.click('.egg-ach .egg-btn-gold'); await p.waitForTimeout(1200);
  assert.equal(await ach.count(), 0, 'check #5');
  assert.ok(await p.evaluate(() => { const r = document.getElementById('contact').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 }), '#contact in view');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'contact'); assert.match(await p.evaluate(() => location.hash), /#contact/);
  ok('banner: LET\'S TALK jumps to #contact');
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);

  // 1b) Konami on the on-screen controller with a cartridge playing: the finishing B / A don't eject or boot
  await p.click('button[aria-label^="Insert PLAYER PROFILE"]'); await p.waitForTimeout(4300);
  assert.match(await screenText(p), /Origin Story/);
  for (const n of KONAMI_PAD) await tap(p, n);
  await p.waitForTimeout(300);
  assert.equal(await ach.count(), 1, 'banner from the pad');
  await p.waitForTimeout(900);
  assert.equal(await p.locator('.nes.is-open').count(), 0, 'no eject'); assert.match(await screenText(p), /PLAYER PROFILE/, 'BIOS still in');
  await tap(p, 'b'); await p.waitForTimeout(150);
  assert.equal(await ach.count(), 0, 'pad B dismisses banner');
  assert.match(await screenText(p), /PLAYER PROFILE/, 'dismissing B did not eject');
  ok('Konami (on-screen pad): unlocks without ejecting the playing cart; pad B dismisses');

  // 5) blow on the cartridge
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  let o0 = await osc(p);
  await p.click('button[aria-label="RESET"]'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.scr-glitch').count(), 1, 'check #6'); assert.equal(await p.locator('.scr-blow').innerText(), 'BLOW ON CARTRIDGE');
  assert.ok((await osc(p)) > o0, 'glitch sound');
  await p.locator('.crt-screen').screenshot({ path: OUT + 'egg-glitch.png' });
  o0 = await osc(p);
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(90);
  assert.equal(await p.locator('.scr-flash').count(), 1, 'flash clears the glitch');
  assert.ok((await osc(p)) > o0, 'air-whoosh synthesized');
  await p.waitForTimeout(500); assert.match(await screenText(p), /READING BIOS/, 'reboots');
  await p.waitForTimeout(2000);
  assert.match(await screenText(p), /Origin Story/); assert.match(await p.locator('.crt-osd').innerText(), /1\/4/);
  ok('RESET with cart → 8-bit glitch → Enter blows → flash → reboot to slide 1');
  await p.click('button[aria-label="RESET"]'); await p.waitForTimeout(250);
  await p.click('.scr-blow'); await p.waitForTimeout(2600);
  assert.match(await p.locator('.crt-osd').innerText(), /1\/4/); ok('BLOW ON CARTRIDGE button works too');

  // 2) cassette
  await p.hover('.prop-cassette'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.prop-cassette .prop-tip').innerText(), 'Click to play mix');
  assert.equal(await p.locator('.prop-cassette .prop-tip').evaluate(e => +getComputedStyle(e).opacity), 1);
  assert.ok(await p.locator('.cas-body').evaluate(e => new DOMMatrix(getComputedStyle(e).transform).m42 < -2), 'cassette lifts on hover');
  await p.click('.prop-cassette'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.prop-cassette.is-playing[aria-pressed="true"]').count(), 1, 'check #7');
  assert.equal(await p.locator('.cas-reel').first().evaluate(e => getComputedStyle(e).animationName), 'cas-spin');
  assert.ok(await p.locator('.cas-play').evaluate(e => +getComputedStyle(e).opacity > .4), '▶ glows');
  const t1 = await osc(p); await p.waitForTimeout(1500); const t2 = await osc(p);
  assert.ok(t2 - t1 >= 4, 'loop keeps scheduling notes (82 BPM eighths): ' + (t2 - t1));
  ok('cassette: hover lift + "Click to play mix", plays a scheduled loop, reels spin, ▶ glows');
  await p.click('.sfx-toggle'); await p.waitForTimeout(500);
  assert.equal(await p.locator('.prop-cassette.is-playing').count(), 0, 'SFX OFF stops the tape');
  const t3 = await osc(p); await p.waitForTimeout(800);
  assert.equal(await osc(p), t3, 'silent after SFX OFF');
  await p.hover('.prop-cassette'); await p.waitForTimeout(200);
  assert.match(await p.locator('.prop-cassette .prop-tip').innerText(), /SFX OFF/);
  await p.click('.prop-cassette'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.prop-cassette.is-playing').count(), 0, 'cannot play while muted');
  await p.click('.sfx-toggle'); await p.waitForTimeout(100);
  await p.click('.prop-cassette'); await p.waitForTimeout(200); assert.equal(await p.locator('.prop-cassette.is-playing').count(), 1, 'check #8');
  await p.click('.prop-cassette'); await p.waitForTimeout(200); assert.equal(await p.locator('.prop-cassette.is-playing').count(), 0, 'check #9');
  ok('cassette: SFX OFF pauses/mutes the tape cleanly; click toggles stop');

  // 3) postcard
  await p.hover('.prop-postcard'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.prop-postcard .prop-tip').innerText(), 'Click to flip');
  await p.click('.prop-postcard'); await p.waitForTimeout(1100);
  const dlg = p.locator('.egg-pc[role="dialog"]');
  assert.equal(await dlg.count(), 1, 'check #10'); assert.equal(await p.locator('.egg-pc-card.is-flipped').count(), 1, 'flipped to the back');
  const back = (await p.locator('.egg-pc-back').innerText()).replace(/\s+/g, ' ');
  assert.match(back, /Spawned in Pune\. Building in Gurugram\. Call the play, own the result\. — Vedant/);
  assert.equal(await p.locator('.egg-stamp').getAttribute('aria-label'), 'Postage stamp: India, 1995, LAN');
  assert.match(back, /INDIA/); assert.match(back, /1995 · LAN/);
  const card = await p.locator('.egg-pc-card').boundingBox();
  assert.ok(Math.abs(card.x + card.width / 2 - 720) < 3 && card.y > 0 && card.y + card.height < 900, 'card centred and fully on screen');
  assert.equal(await p.evaluate(() => document.fonts.check('600 20px Caveat')), true, 'handwriting font loaded');
  await p.screenshot({ path: OUT + 'egg-postcard.png' });
  await p.click('.egg-pc-card'); await p.waitForTimeout(900);
  assert.equal(await p.locator('.egg-pc-card.is-flipped').count(), 0, 'click flips back to the front');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  assert.equal(await dlg.count(), 0, 'check #11'); assert.equal(await p.evaluate(() => document.activeElement.classList.contains('prop-postcard')), true, 'focus returns to the postcard');
  await p.click('.prop-postcard'); await p.waitForTimeout(300); await p.mouse.click(8, 450); await p.waitForTimeout(150);
  assert.equal(await dlg.count(), 0, 'check #12');
  ok('postcard: "Click to flip" → centred 3D card flips to the cream back (note + INDIA · 1995 · LAN stamp); Esc / click outside close');

  // 4) LAMP / 2AM
  const lamp = p.locator('.lamp-toggle');
  assert.equal((await lamp.innerText()).trim(), 'LAMP'); assert.equal(await lamp.getAttribute('aria-pressed'), 'false');
  const sfxBox = await p.locator('.sfx-toggle').boundingBox(), lampBox = await lamp.boundingBox();
  assert.ok(lampBox.x + lampBox.width <= sfxBox.x && Math.abs(lampBox.y - sfxBox.y) < 4, 'sits right next to SFX');
  const deskDay = await p.locator('.desk').evaluate(e => getComputedStyle(e).backgroundImage);
  await lamp.click(); await p.waitForTimeout(600);
  assert.equal((await lamp.innerText()).trim(), '2AM'); assert.equal(await lamp.getAttribute('aria-pressed'), 'true');
  assert.equal(await p.locator('.room.is-2am').count(), 1, 'check #13');
  assert.notEqual(await p.locator('.desk').evaluate(e => getComputedStyle(e).backgroundImage), deskDay, 'desk lamp light removed');
  assert.match(await p.locator('.prop-poster').evaluate(e => getComputedStyle(e).filter), /brightness\(0\.5\)/);
  assert.match(await p.locator('.nes-led.is-on').evaluate(e => getComputedStyle(e).filter), /brightness\(1\.55\)/, 'LED counter-brightened');
  const allFilters = await p.evaluate(() => [...document.querySelectorAll('*')].map(e => getComputedStyle(e).filter).filter(f => /blur\((\d+)/.test(f) && +f.match(/blur\((\d+)/)[1] > 8));
  assert.deepEqual(allFilters, [], 'no large filter: blur anywhere');
  await p.screenshot({ path: OUT + 'egg-2am.png' });
  await p.reload({ waitUntil: 'networkidle' });
  assert.equal(await p.locator('.room.is-2am').count(), 1, '2AM persists across reload');
  await p.locator('.lamp-toggle').click(); await p.waitForTimeout(100);
  assert.equal(await p.locator('.room.is-2am').count(), 0, 'check #14');
  ok('LAMP / 2AM toggle next to SFX: dims the lamp, CRT + LEDs carry the room, remembered on reload');
  await ctx.close();

  // ================= REDUCED MOTION =================
  const rctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const r = await rctx.newPage(); watch(r, 'reduced-motion');
  await r.goto(BASE_URL, { waitUntil: 'networkidle' });
  await r.click('.prop-cassette'); await r.waitForTimeout(200);
  assert.equal(await r.locator('.cas-reel').first().evaluate(e => getComputedStyle(e).animationName), 'none', 'reels still');
  await r.click('.prop-cassette');
  await r.click('.prop-postcard'); await r.waitForTimeout(60);
  assert.equal(await r.locator('.egg-pc-card.is-flipped').count(), 1, 'shows the back straight away');
  assert.ok(await r.locator('.egg-pc-inner').evaluate(e => { const cs = getComputedStyle(e); return cs.transitionProperty === 'none' || parseFloat(cs.transitionDuration) <= 0.001 }), 'no flip animation');
  await r.keyboard.press('Escape');
  for (const k of KONAMI_KEYS) await r.keyboard.press(k);
  await r.waitForTimeout(100);
  assert.equal(await r.locator('.egg-ach').evaluate(e => getComputedStyle(e).animationName), 'none', 'no banner pop');
  await r.keyboard.press('Escape');
  ok('prefers-reduced-motion: no reel spin, no card flip, no banner pop');
  await rctx.close();

  // ================= MOBILE (touch) =================
  const mctx = await b.newContext({ ...devices['iPhone 13'] }); await mctx.addInitScript(AUDIO_SPY);
  const m = await mctx.newPage(); watch(m, 'mobile');
  await m.goto(BASE_URL, { waitUntil: 'networkidle' }); await m.waitForTimeout(300);
  assert.equal(await m.locator('.lamp-toggle').isVisible(), true, 'lamp toggle on mobile');
  for (const n of KONAMI_PAD) await tap(m, n);
  await m.waitForTimeout(300);
  assert.equal(await m.locator('.egg-ach').count(), 1, 'Konami on the touch pad');
  const mb = await m.locator('.egg-ach').boundingBox();
  assert.ok(mb.x >= 0 && mb.x + mb.width <= 390, 'banner fits the phone');
  await m.screenshot({ path: OUT + 'egg-konami-mobile.png' });
  await m.tap('.egg-ach .egg-btn:not(.egg-btn-gold)'); await m.waitForTimeout(150);
  assert.equal(await m.locator('.egg-ach').count(), 0, 'check #15');
  await m.tap('.lamp-toggle'); await m.waitForTimeout(150); assert.equal(await m.locator('.room.is-2am').count(), 1, 'check #16'); await m.tap('.lamp-toggle');
  assert.equal(await m.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no horizontal overflow');
  assert.equal(await m.locator('.prop-cassette, .wall-props').count(), 0, 'desk/wall props stay hidden on phones');
  ok('mobile: Konami on the touch pad, banner fits, LAMP/2AM works, no overflow');
  await mctx.close();

  console.log(results.join('\n'));
  assert.deepEqual(errs, [], 'console errors/warnings');
  console.log('EGG CHECKS PASSED (zero console errors on desktop, reduced-motion and mobile)');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
