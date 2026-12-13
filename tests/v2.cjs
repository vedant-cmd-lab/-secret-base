// Secret Base V2: PLAY-01 IGL AIM LAB + HI-SCORE board, hidden TV channels, ASK.SH terminal, RAIN ambience.
const { chromium, devices } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const OUT = require('path').join(__dirname, 'output') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
const AUDIO_SPY = () => {
  window.__a = { osc: 0, clicks: 0, rain: 0 };
  const P = (window.AudioContext || window.webkitAudioContext).prototype;
  const co = P.createOscillator; P.createOscillator = function () { window.__a.osc++; return co.apply(this, arguments) };
  const st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function () {
    if (this.buffer) {
      if (this.buffer.length < 5000) window.__a.clicks++; // button-click.mp3
      if (Math.abs(this.buffer.duration - 6) < 0.05) window.__a.rain++; // rain bed loops + droplets (6 s noise buffers)
    }
    return st.apply(this, arguments);
  };
};
const results = []; const ok = (m) => results.push('PASS ' + m);
const audio = (p) => p.evaluate(() => ({ ...window.__a }));
const screenText = (p) => p.locator('.crt-screen').textContent();
/** The aim lab start screen: no overflow, HI-SCORE box + footer inside the glass (clear of the bezel's curve). */
const boardFits = (p) => p.evaluate(() => {
  const g = document.querySelector('.crt-screen').getBoundingClientRect(), box = document.querySelector('.aim-board').getBoundingClientRect();
  const intro = document.querySelector('.aim-intro').getBoundingClientRect(), scr = document.querySelector('.aim-ready');
  return { fits: box.bottom <= g.bottom - g.height * 0.06 && scr.scrollHeight <= scr.clientHeight && intro.right <= box.left, box: Math.round(box.bottom), glass: Math.round(g.bottom) };
});
const TICKER = ['One8', 'Pepperfry', 'Valorant Tournament', 'Ascendant 3'.toUpperCase(), 'PlayLead AI', 'IPL Auction', 'English Olympiad', 'RMO'];

(async () => {
  const b = await chromium.launch(); const errs = [];
  const watch = (p, tag) => { p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(`${tag} ${m.type()}: ${m.text()}`) }); p.on('pageerror', e => errs.push(`${tag} pageerror: ${e.message}`)) };

  // ================= DESKTOP =================
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE_URL });
  await ctx.addInitScript(AUDIO_SPY);
  const p = await ctx.newPage(); watch(p, 'desktop');
  await p.goto(BASE_URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);

  // shelf: 9th cart fills the 3×3 grid
  const last = await p.locator('.wall-shelf .shelf-row').last().locator('.shelf-cart').last().getAttribute('aria-label');
  assert.match(last, /^Insert IGL AIM LAB \(PLAY-01\)/);
  ok('shelf: PLAY-01 · IGL AIM LAB completes the 3×3 grid');

  // top bar: LAMP · RAIN · SFX in order; short tagline never truncates on laptops/desktops
  assert.deepEqual(await p.$$eval('.topbar button', bs => bs.map(x => x.className.split(' ')[0])), ['lamp-toggle', 'rain-toggle', 'sfx-toggle']);
  assert.equal(await p.locator('.topbar-line').innerText(), "Gaming, esports & sports · Founder’s Office & Marketing".replace('’', "'"));
  for (const w of [1280, 1366, 1440, 1536, 1920]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(80);
    const t = await p.locator('.topbar-line').evaluate(e => ({ clip: e.scrollWidth > e.clientWidth, h: e.closest('.topbar').getBoundingClientRect().height }));
    assert.ok(!t.clip && t.h < 70, `${w}px tagline fits on one line: ` + JSON.stringify(t));
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  ok('top bar: LAMP · RAIN · SFX, tagline fits untruncated at 1280–1920px');

  // ---- hidden TV channels ----
  await p.click('button[aria-label="Turn TV on"]'); await p.waitForTimeout(700);
  assert.match(await screenText(p), /NO SIGNAL/); // AV-1, console off
  let a0 = await audio(p);
  await p.click('button[aria-label^="Channel up"]'); await p.waitForTimeout(60);
  assert.equal(await p.locator('.ch-03 .ch-static').count(), 1, 'static flash on channel change');
  assert.ok((await audio(p)).osc > a0.osc, 'channel-change static sound');
  await p.waitForTimeout(500);
  assert.match(await screenText(p), /CH 03.*NO SIGNAL/s);
  assert.equal(await p.locator('.ch-03').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(21, 48, 216)', 'classic blue');
  await p.click('button[aria-label^="Channel up"]'); await p.waitForTimeout(500);
  assert.match(await screenText(p), /SECRET BASE\s*SPORTSCENTER\s*'95/);
  const items = await p.locator('.ch-07-ticker-run li:not([aria-hidden])').allInnerTexts();
  assert.equal(items.length, 8, '8 achievements on the ticker');
  for (const t of TICKER) assert.ok(items.some(i => i.toLowerCase().includes(t.toLowerCase())), 'ticker has ' + t);
  assert.equal(await p.locator('.ch-07-ticker-run').evaluate(e => getComputedStyle(e).animationName), 'ch-ticker', 'ticker scrolls');
  await p.locator('.crt').screenshot({ path: OUT + 'v2-ch07.png' });
  await p.click('button[aria-label^="Channel up"]'); await p.waitForTimeout(500);
  const yt = p.locator('.ch-11 a.ch-11-watch');
  assert.match(await screenText(p), /VENROX LIVE TV/);
  assert.deepEqual(await yt.evaluate(a => [a.getAttribute('href'), a.target, a.rel]), ['https://youtube.com/@VenroXlive', '_blank', 'noopener noreferrer']);
  await p.locator('.crt').screenshot({ path: OUT + 'v2-ch11.png' });
  await p.click('button[aria-label^="Channel up"]'); await p.waitForTimeout(400);
  assert.match(await screenText(p), /NO SIGNAL/); assert.equal(await p.locator('.ch').count(), 0, 'back on AV-1');
  await p.click('button[aria-label^="Channel down"]'); await p.waitForTimeout(400);
  assert.equal(await p.locator('.ch-11').count(), 1, 'CH− wraps to CH 11');
  await p.click('button[aria-label="POWER"]'); await p.waitForTimeout(500);
  assert.match(await screenText(p), /SELECT CARTRIDGE/, 'console power returns the TV to AV-1');
  await p.click('button[aria-label^="Channel up"]'); await p.click('button[aria-label^="Channel up"]'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.ch-07').count(), 1, 'channels work over the menu too');
  ok('channels: AV-1 → CH 03 blue NO SIGNAL → CH 07 SPORTSCENTER \'95 (8-item ticker) → CH 11 VENROX LIVE TV (YouTube link) → AV-1, with static');

  // ---- ASK.SH terminal ----
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300); // any console input → back to the menu (AV-1)
  assert.match(await screenText(p), /SELECT CARTRIDGE/);
  await p.click('.scr-menu .ask-launch'); await p.waitForTimeout(200);
  assert.equal(await p.locator('.ask').count(), 1, 'menu footer opens ASK.SH');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ask-input', 'prompt focused');
  assert.equal(await p.locator('.ask-chip').count(), 5);
  assert.deepEqual(await p.locator('.ask-chip').allInnerTexts(), ["Why hire Vedant for Founder's Office?", 'Tell me about PlayLead AI', 'What is Gamecraft?', 'Marketing & consulting wins?', 'How do I contact him?']);
  await p.click('.ask-chip >> nth=0'); await p.waitForTimeout(120);
  const partial = (await p.locator('.ask-a [aria-hidden]').last().innerText()).length;
  const full = (await p.locator('.ask-a .ask-sr').last().textContent()).length;
  assert.ok(partial > 0 && partial < full, `typewriter types it out (${partial}/${full})`);
  await p.waitForFunction(() => !document.querySelector('.ask-caret'), null, { timeout: 8000 });
  assert.match(await p.locator('.ask-a').last().innerText(), /in-game leader.*Top 8.*Pepperfry/s);
  await p.fill('#ask-input', 'what is his valorant rank? b b a'); await p.keyboard.press('Enter');
  await p.click('.ask'); await p.waitForTimeout(100); // click skips the typing
  assert.match(await p.locator('.ask-a').last().innerText(), /Ascendant 3/);
  await p.fill('#ask-input', 'best pizza in town'); await p.keyboard.press('Enter'); await p.click('.ask'); await p.waitForTimeout(100);
  assert.match(await p.locator('.ask-a').last().innerText(), /No match in my files/);
  await p.click('.ask-chip >> nth=4'); await p.click('.ask'); await p.waitForTimeout(150);
  assert.equal(await p.locator('.ask-links a[href="mailto:mazumdarvedant@gmail.com"]').count(), 1);
  assert.equal(await p.locator('.ask-links a[href="/Vedant_Mazumdar_Resume.pdf"]').count(), 1);
  assert.equal(await p.locator('.egg-ach').count(), 0, 'typing in the prompt never feeds the Konami code');
  await p.locator('.crt').screenshot({ path: OUT + 'v2-ask.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.ask').count(), 0); assert.match(await screenText(p), /SELECT CARTRIDGE/, 'Esc closes the terminal only');
  // BIOS: the ASK button sits on its slides; Esc closes the terminal without ejecting
  await p.click('button[aria-label^="Insert PLAYER PROFILE"]'); await p.waitForTimeout(4400);
  assert.match(await screenText(p), /Origin Story/);
  await p.click('.scr-slide .ask-launch'); await p.waitForTimeout(200);
  await p.click('.ask-chip >> nth=1'); await p.click('.ask'); await p.waitForTimeout(100);
  assert.match(await p.locator('.ask-a').last().innerText(), /admissions assistant.*17 sports/s);
  assert.equal(await p.locator('.ask-links a[href="https://playlead-ai.vercel.app"]').count(), 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  assert.match(await screenText(p), /Origin Story/, 'BIOS still in after closing the terminal');
  ok('ASK.SH: opens from the menu footer and BIOS slides; 5 chips, typewriter answers, keyword matching, fallback, contact links; Esc closes without ejecting');

  // ---- PLAY-01 · IGL AIM LAB ----
  await p.click('button[aria-label^="Insert IGL AIM LAB"]'); await p.waitForTimeout(4800);
  assert.equal(await p.locator('.aim-ready').count(), 1, 'boots to the aim lab');
  assert.match((await p.locator('.aim-board').innerText()).replace(/\s+/g, ' '), /1 VED 28 93% 2 IGL 24 89% 3 MU1 21 85%/);
  assert.match(await p.locator('.aim-board-src').innerText(), /LOCAL BOARD/);
  for (const [w, h] of [[1440, 900], [1366, 768], [1280, 800]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(80);
    const f = await boardFits(p); assert.ok(f.fits, `${w}px: HI-SCORE box clears the bezel ` + JSON.stringify(f));
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  assert.equal(await p.locator('.aim-live .aim-target').count(), 1, 'A / Enter starts the round');
  const c0 = (await audio(p)).clicks;
  let hits = 0;
  for (let i = 0; i < 10; i++) {
    const box = await p.locator('.aim-target').boundingBox();
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); hits++;
    await p.waitForTimeout(90);
  }
  const fb = await p.locator('.aim-field').boundingBox();
  const tb = await p.locator('.aim-target').boundingBox();
  const mx = tb.x > fb.x + fb.width / 2 ? fb.x + 12 : fb.x + fb.width - 12; // the far side from the target
  await p.mouse.click(mx, fb.y + 12); // one deliberate miss
  assert.equal(await p.locator('.aim-score').innerText(), String(hits), 'score counts every hit');
  assert.ok((await audio(p)).clicks - c0 >= hits, 'each hit plays button-click.mp3');
  assert.match(await p.locator('.aim-hud').innerText(), /ACC\s*91%/, '10 hits, 1 miss → 91%');
  await p.locator('.crt').screenshot({ path: OUT + 'v2-aim-live.png' });
  await p.waitForSelector('.aim-done', { timeout: 17000 });
  assert.equal(await p.locator('.aim-final-score').innerText(), String(hits));
  assert.equal(await p.locator('.aim-final-acc').innerText(), '91%');
  const ms = parseInt(await p.locator('.aim-final-ms').innerText(), 10); assert.ok(ms > 0 && ms < 1500, 'avg reaction ' + ms);
  assert.equal(await p.locator('.aim-rank-name').innerText(), 'IRON', '10 targets → IRON');
  // COPY SCORE
  await p.click('.aim-copy'); await p.waitForTimeout(150);
  assert.equal(await p.locator('.aim-copy').innerText(), 'COPIED ✓');
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  assert.match(clip, new RegExp(`IGL AIM LAB: ${hits} targets in 15s · 91% accuracy · ${ms}ms avg reaction · IRON.*vedantmazumdar\\.com`));
  // initials: A–Z only, 3 letters; typing b / Escape-free letters never ejects
  await p.click('#aim-initials'); await p.keyboard.type('b9b!x');
  assert.equal(await p.inputValue('#aim-initials'), 'BBX', 'A–Z only, max 3');
  assert.equal(await p.locator('.aim-done').count(), 1, 'typing B in the box does not eject');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  assert.match(await p.locator('.aim-saved').innerText(), /SAVED · BBX 10/);
  assert.match((await p.locator('.aim-board li.is-mine').innerText()).replace(/\s+/g, ' '), /4 BBX 10 91%/);
  const stored = await p.evaluate(() => JSON.parse(localStorage.getItem('secret-base:aim-scores')));
  assert.ok(stored.some(e => e.initials === 'BBX' && e.score === 10 && e.accuracy === 91), 'saved to localStorage');
  await p.locator('.crt').screenshot({ path: OUT + 'v2-aim-done.png' });
  ok(`IGL AIM LAB: Enter starts, ${hits} hits + 1 miss → score ${hits}, 91% acc, ${ms}ms avg, IRON; click SFX per hit; COPY SCORE; initials → HI-SCORE board (local)`);
  // play again, then eject mid-round: timers stop cleanly
  await p.click('.aim-again'); await p.waitForTimeout(200);
  assert.equal(await p.locator('.aim-live').count(), 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1400);
  assert.match(await screenText(p), /SELECT CARTRIDGE/);
  await p.reload({ waitUntil: 'networkidle' });
  await p.click('button[aria-label^="Insert IGL AIM LAB"]'); await p.waitForTimeout(4800);
  assert.match((await p.locator('.aim-board').innerText()).replace(/\s+/g, ' '), /4 BBX 10 91%/, 'board persists across reloads');
  ok('aim lab: PLAY AGAIN restarts, eject mid-round is clean, board persists across reloads');

  // ---- RAIN ----
  const r0 = (await audio(p)).rain;
  await p.click('.rain-toggle'); await p.waitForTimeout(600);
  assert.equal(await p.locator('.rain-toggle[aria-pressed="true"].is-on').count(), 1);
  const r1 = (await audio(p)).rain; assert.ok(r1 - r0 >= 5, 'rain bed + droplets start: ' + (r1 - r0));
  await p.waitForTimeout(500); const r2 = (await audio(p)).rain; assert.ok(r2 > r1, 'droplets keep falling');
  await p.click('.prop-cassette'); await p.waitForSelector('.prop-cassette[data-source="track"]', { timeout: 5000 });
  ok('RAIN: synthesized rain starts (bed + droplets) and layers with the cassette');
  await p.click('.sfx-toggle'); await p.waitForTimeout(600);
  assert.equal(await p.locator('.rain-toggle.is-muted[aria-pressed="true"]').count(), 1, 'switch remembered, shown muted');
  assert.equal(await p.locator('.prop-cassette.is-playing').count(), 0);
  const r3 = (await audio(p)).rain; await p.waitForTimeout(600);
  assert.equal((await audio(p)).rain, r3, 'rain silent while SFX OFF');
  await p.click('.sfx-toggle'); await p.waitForTimeout(500);
  assert.ok((await audio(p)).rain > r3, 'rain resumes with SFX ON');
  await p.click('.rain-toggle'); await p.waitForTimeout(700);
  const r4 = (await audio(p)).rain; await p.waitForTimeout(500);
  assert.equal((await audio(p)).rain, r4, 'RAIN off stops it'); assert.equal(await p.locator('.rain-toggle.is-on').count(), 0);
  ok('RAIN: SFX OFF mutes it (switch remembered), SFX ON resumes, RAIN off stops');
  await ctx.close();

  // ================= REDUCED MOTION =================
  const rctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const r = await rctx.newPage(); watch(r, 'reduced-motion');
  await r.goto(BASE_URL, { waitUntil: 'networkidle' });
  await r.click('button[aria-label="POWER"]'); await r.waitForTimeout(500);
  await r.click('.scr-menu .ask-launch'); await r.click('.ask-chip >> nth=2'); await r.waitForTimeout(30);
  assert.equal(await r.locator('.ask-caret').count(), 0, 'answer shows instantly');
  assert.match(await r.locator('.ask-a').last().innerText(), /Gamecraft is a gaming cafe chain/);
  await r.keyboard.press('Escape');
  await r.click('button[aria-label^="Channel up"]'); await r.click('button[aria-label^="Channel up"]'); await r.waitForTimeout(50);
  assert.equal(await r.locator('.ch-static').evaluate(e => getComputedStyle(e).display), 'none', 'no static flash');
  assert.equal(await r.locator('.ch-07-ticker-run').evaluate(e => getComputedStyle(e).animationName), 'none', 'ticker does not scroll');
  assert.ok(await r.locator('.ch-07-ticker-run li:not([aria-hidden])').last().isVisible(), 'all ticker items visible as a static list');
  await r.locator('.crt').screenshot({ path: OUT + 'v2-ch07-reduced.png' });
  await r.click('button[aria-label^="Insert IGL AIM LAB"]'); await r.waitForTimeout(4800);
  await r.click('.aim-start'); await r.waitForTimeout(50);
  assert.equal(await r.locator('.aim-target').evaluate(e => getComputedStyle(e).animationName), 'none', 'targets appear without animation');
  ok('prefers-reduced-motion: instant terminal answers, no static, static ticker list, no target animation');
  await rctx.close();

  // ================= MOBILE (touch) =================
  const mctx = await b.newContext({ ...devices['iPhone 13'] }); await mctx.addInitScript(AUDIO_SPY);
  const m = await mctx.newPage(); watch(m, 'mobile');
  await m.goto(BASE_URL, { waitUntil: 'networkidle' }); await m.waitForTimeout(300);
  assert.equal(await m.locator('.desk-rack .shelf-cart').count(), 9);
  const tops = await m.$$eval('.topbar-skip, .lamp-toggle, .rain-toggle, .sfx-toggle', es => es.map(e => Math.round(e.getBoundingClientRect().top / 10)));
  assert.equal(new Set(tops).size, 1, 'phone: CONTACT · LAMP · RAIN · SFX on one row ' + tops);
  await m.locator('button[aria-label^="Insert IGL AIM LAB"]').tap(); await m.waitForTimeout(4800);
  { const f = await boardFits(m); assert.ok(f.fits, 'phone: HI-SCORE box clears the bezel ' + JSON.stringify(f)); }
  await m.locator('.aim-start').tap(); await m.waitForTimeout(100);
  for (let i = 0; i < 4; i++) { await m.locator('.aim-target').tap(); await m.waitForTimeout(90); }
  assert.equal(await m.locator('.aim-score').innerText(), '4', 'targets tap on touch');
  await m.locator('.crt').screenshot({ path: OUT + 'v2-aim-mobile.png' });
  await m.locator('button[aria-label="EJECT"]').tap(); await m.waitForTimeout(1500);
  await m.locator('button[aria-label^="Channel up"]').tap(); await m.waitForTimeout(300);
  await m.locator('button[aria-label^="Channel up"]').tap(); await m.waitForTimeout(500);
  assert.equal(await m.locator('.ch-07').count(), 1);
  await m.locator('button[aria-label^="Channel up"]').tap(); await m.waitForTimeout(500);
  assert.equal(await m.locator('.ch-11 a.ch-11-watch').isVisible(), true);
  await m.locator('button[aria-label^="Channel up"]').tap(); await m.waitForTimeout(300);
  await m.locator('.scr-menu .ask-launch').tap(); await m.waitForTimeout(200);
  assert.notEqual(await m.evaluate(() => document.activeElement.id), 'ask-input', 'no keyboard pop-up on open');
  await m.locator('.ask-chip >> nth=3').tap(); await m.waitForTimeout(3500);
  assert.match(await m.locator('.ask-a').last().innerText(), /One8 One Day Challenge/);
  await m.locator('.crt').screenshot({ path: OUT + 'v2-ask-mobile.png' });
  await m.locator('.ask-exit').tap(); await m.waitForTimeout(200);
  await m.locator('.rain-toggle').tap(); await m.waitForTimeout(400);
  assert.ok((await audio(m)).rain > 0, 'rain on mobile'); await m.locator('.rain-toggle').tap();
  assert.equal(await m.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no horizontal overflow');
  ok('mobile: 9-cart rack, one-row top bar, aim lab by touch, channels, ASK.SH, RAIN, no overflow');
  await mctx.close();

  console.log(results.join('\n'));
  assert.deepEqual(errs, [], 'console errors/warnings');
  console.log('V2 CHECKS PASSED (zero console errors on desktop, reduced-motion and mobile)');
  await b.close();
})().catch(e => { console.log(results.join('\n')); console.error('FAIL', e.message); process.exit(1) });
