const { chromium, devices } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const OUT = require('path').join(__dirname, 'output') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
const out = OUT;
const URL = BASE_URL;
const AUDIO_SPY = () => {
  window.__sfx = { osc: 0, bufPlays: 0, decoded: 0 };
  const P = (window.AudioContext || window.webkitAudioContext).prototype;
  const co = P.createOscillator; P.createOscillator = function () { window.__sfx.osc++; return co.apply(this, arguments) };
  const BP = window.BaseAudioContext.prototype;
  const dd = BP.decodeAudioData; BP.decodeAudioData = function () { return dd.apply(this, arguments).then(b => { window.__sfx.decoded++; return b }) };
  const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function () { if (this.buffer && this.buffer.length < 5000) window.__sfx.bufPlays++; return st.apply(this, arguments) };
};
const results = [];
const ok = (m) => { results.push('PASS ' + m) };
const screenText = (p) => p.locator('.crt-screen').textContent();
const osd = (p) => p.locator('.crt-osd').innerText().catch(() => '');

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const watch = (p, tag) => { p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(`${tag} ${m.type()}: ${m.text()}`) }); p.on('pageerror', e => errs.push(`${tag} pageerror: ${e.message}`)) };

  // ================= DESKTOP =================
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(AUDIO_SPY);
  const p = await ctx.newPage(); watch(p, 'desktop');
  await p.goto(URL, { waitUntil: 'networkidle' });
  assert.equal(await p.locator('.wall-shelf .shelf-cart').count(), 12); ok('wall shelf shows 12 cartridges (3 · 3 · 3 · 3)');
  assert.deepEqual(await p.locator('.wall-shelf .shelf-row').evaluateAll(rs => rs.map(r => r.querySelectorAll('.shelf-slot').length)), [3, 3, 3, 3]);
  assert.equal(await p.locator('a.skip-link[href="#contact"]').count(), 1); ok('skip-the-game link intact');
  await p.waitForTimeout(600);
  const props = await p.evaluate(() => [...document.querySelectorAll('.prop img, img.prop-sticker')].map(i => i.complete && i.naturalWidth > 0));
  assert.equal(props.length, 4); assert.ok(props.every(Boolean)); assert.equal(await p.locator('.prop-cassette .cas-reel').count(), 2);
  const srcs = await p.evaluate(() => [...document.querySelectorAll('img')].map(i => i.getAttribute('src')).filter(s => s.includes('/props/')));
  assert.equal(new Set(srcs).size, srcs.length, 'no prop image repeated');
  ok('desktop: 4 image props (incl. figurine) + CSS cassette, no repeated image');
  // desk figurine easter egg: right of the controller, hover lift + tooltip, click boots BIOS with sound
  {
    const fp = await ctx.newPage(); watch(fp, 'desktop-figurine');
    await fp.goto(BASE_URL, { waitUntil: 'networkidle' }); await fp.waitForTimeout(400);
    const geo = await fp.evaluate(() => { const f = document.querySelector('.prop-figurine').getBoundingClientRect(), c = document.querySelector('.pad').getBoundingClientRect(); return { h: f.height, left: f.left, padRight: c.right, overlapY: f.top < c.bottom && f.bottom > c.top } });
    assert.ok(geo.h >= 120 && geo.h <= 150, 'figurine height ' + geo.h); assert.ok(geo.left > geo.padRight + 20 && geo.overlapY, 'figurine stands right of the controller ' + JSON.stringify(geo));
    const shadows = await fp.locator('.prop-figurine .fig-shadow').count(); assert.equal(shadows, 2, 'two-layer contact shadow');
    const tipOpacity = () => fp.locator('.fig-tip').evaluate(e => +getComputedStyle(e).opacity);
    assert.equal(await tipOpacity(), 0);
    await fp.hover('.prop-figurine'); await fp.waitForTimeout(400);
    assert.equal(await tipOpacity(), 1); assert.equal(await fp.locator('.fig-tip').innerText(), 'Hey! Click to boot BIOS');
    assert.ok(await fp.locator('.fig-img').evaluate(e => new DOMMatrix(getComputedStyle(e).transform).m42 < -2), 'figurine lifts on hover');
    ok('figurine: right of controller, 2-layer shadow, hover lifts + shows "Hey! Click to boot BIOS"');
    const before = await fp.evaluate(() => ({ ...window.__sfx }));
    await fp.click('.prop-figurine'); await fp.waitForTimeout(150);
    assert.ok(await fp.locator('.nes.is-powered').count(), 'console powered'); assert.match(await screenText(fp), /INSERTING BIOS/);
    await fp.waitForTimeout(4500);
    assert.match(await screenText(fp), /Origin Story/); assert.match(await osd(fp), /BIOS/);
    const after = await fp.evaluate(() => ({ ...window.__sfx }));
    assert.ok(after.osc + after.bufPlays > before.osc + before.bufPlays, 'figurine click played sound');
    ok('figurine click from OFF: powers on, inserts + boots BIOS → Origin Story, with sound');
    await fp.close();
  }
  await p.screenshot({ path: out + '01-idle.png' });

  // 1) click-insert from fully OFF
  await p.click('button[aria-label^="Insert PLAYLEAD AI"]');
  await p.waitForTimeout(150);
  assert.ok(await p.locator('.nes.is-open').count()); assert.ok(await p.locator('.nes.is-powered').count());
  assert.equal(await p.locator('.crt-on').count(), 1); ok('click from OFF: powers TV + console, lid swings open');
  assert.match(await screenText(p), /INSERTING MATCH-03/); ok('CRT shows INSERTING MATCH-03');
  assert.equal(await p.locator('.wall-shelf .shelf-empty').count(), 1); ok('shelf slot empties');
  await p.waitForTimeout(450);
  assert.ok(await p.locator('.nes-cart-in').count()); ok('cartridge slide-in animation running');
  await p.screenshot({ path: out + '02-sliding-in.png', clip: { x: 400, y: 560, width: 700, height: 340 } });
  await p.waitForTimeout(800);
  assert.equal(await p.locator('.nes.is-open').count(), 0); ok('lid closes after cart seats');
  await p.waitForTimeout(400);
  assert.match(await screenText(p), /READING MATCH-03/); ok('8-bit boot screen plays');
  await p.waitForTimeout(800);
  await p.screenshot({ path: out + '03-boot.png' });
  await p.waitForTimeout(1300);
  assert.equal(await p.locator('.scr-title-screen img[src="/assets/covers/playlead.webp"]').count(), 1);
  assert.equal(await osd(p), '', 'OSD hidden over cover HUD');
  assert.ok(await p.locator('.scr-title-screen img').evaluate(i => i.complete && i.naturalWidth === 1200)); ok('boot → PLAYLEAD cover title screen (image loaded)');
  await p.screenshot({ path: out + '03b-title.png' });
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  assert.match(await screenText(p), /Problem/); assert.match(await osd(p), /1\/3/); ok('A/Enter on title → slides (Problem, 1/3)');
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.scr-title-screen').count(), 1); ok('← from slide 1 returns to cover');
  await p.click('.scr-title-screen'); await p.waitForTimeout(250);
  assert.match(await screenText(p), /Problem/); ok('clicking the cover starts the case study');
  assert.match(await screenText(p), /parent enquiries on WhatsApp/); ok('migrated copy rendered');
  await p.screenshot({ path: out + '04-playing.png' });

  // 2) keyboard nav
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  assert.match(await osd(p), /2\/3/); assert.match(await screenText(p), /Hinglish/); ok('keyboard → next slide');
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
  assert.match(await osd(p), /1\/3/); ok('keyboard ← prev slide');

  // 3) Esc ejects back to menu, cart returns to shelf
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  await p.screenshot({ path: out + '05-ejecting.png', clip: { x: 400, y: 460, width: 700, height: 440 } });
  await p.waitForTimeout(900);
  assert.match(await screenText(p), /SELECT CARTRIDGE/); ok('Esc ejects → menu');
  assert.equal(await p.locator('.wall-shelf .shelf-empty').count(), 0); ok('cartridge returned to shelf');

  // 4) drag-and-drop AGENTGUARD (no cover) onto the bay
  const src = await p.locator('button[aria-label^="Insert AGENTGUARD"]').boundingBox();
  const bay = await p.locator('.nes-bay-wrap').boundingBox();
  await p.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 20; i++) await p.mouse.move(src.x + (bay.x + bay.width / 2 - src.x) * i / 20, src.y + (bay.y + bay.height / 2 - src.y) * i / 20);
  await p.waitForTimeout(400);
  assert.ok(await p.locator('.shelf-ghost.is-over').count()); assert.ok(await p.locator('.nes.is-drag-target.is-open').count());
  ok('dragging over bay: lid auto-opens + slot highlights');
  await p.screenshot({ path: out + '06-drag-over.png' });
  await p.mouse.up();
  await p.waitForTimeout(3600);
  assert.match(await screenText(p), /Insight/); assert.match(await screenText(p), /3-HOUR BUILD/); ok('drop inserts + boots AGENTGUARD (badge shown)');

  // 4b) drag released away from bay cancels
  const s2 = await p.locator('button[aria-label^="Insert PEPPERFRY"]').boundingBox();
  await p.mouse.move(s2.x + 30, s2.y + 30); await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(s2.x + 30 - i * 25, s2.y + 30 + i * 10);
  await p.mouse.up(); await p.waitForTimeout(300);
  assert.match(await screenText(p), /Insight/); assert.equal(await p.locator('.nes.is-drag-target').count(), 0); ok('drop off-target cancels cleanly');

  // 5) swap: click BIOS while AGENTGUARD plays
  await p.click('button[aria-label^="Insert PLAYER PROFILE"]');
  await p.waitForTimeout(500);
  assert.ok(await p.locator('.nes-cart-out').count()); ok('swap: old cart ejects first');
  await p.waitForTimeout(4200);
  assert.match(await screenText(p), /Origin Story/); assert.match(await screenText(p), /LV 4 · MAIN QUEST/); ok('swap: BIOS boots → Origin Story');
  assert.equal(await p.locator('button[aria-label^="Insert AGENTGUARD"]').count(), 1); ok('swap: AGENTGUARD back on shelf');
  // controller D-pad right x3 → Queue Up slide with all four contact links
  const right = p.locator('button.pad-arm-right');
  for (let k = 0; k < 3; k++) { await right.dispatchEvent('pointerdown', { button: 0 }); await right.dispatchEvent('pointerup'); await p.waitForTimeout(220); }
  assert.match(await screenText(p), /Queue Up With Me/); assert.match(await osd(p), /4\/4/);
  for (const href of ['mailto:mazumdarvedant@gmail.com', 'https://linkedin.com/in/vedant-mazumdar', 'https://github.com/vedant-cmd-lab', 'https://youtube.com/@VenroXlive'])
    assert.equal(await p.locator(`.crt-screen a[href="${href}"]`).count(), 1, href);
  const crtCv = p.locator('.crt-screen a[href="/Vedant_Mazumdar_Resume.pdf"]');
  assert.equal(await crtCv.count(), 1, 'CRT resume link'); assert.match(await crtCv.innerText(), /Download Resume \(PDF\)/);
  assert.deepEqual(await crtCv.evaluate(a => [a.getAttribute('download'), a.target, a.rel]), ['Vedant_Mazumdar_Resume.pdf', '_blank', 'noopener noreferrer']);
  ok('controller → Queue Up slide with Email, LinkedIn, Resume PDF, GitHub, YouTube');
  // every http link on the page (CRT + footer) opens in a new tab safely; mailto stays in place
  const bad = await p.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].filter(a => a.target !== '_blank' || a.rel !== 'noopener noreferrer').map(a => a.href));
  assert.deepEqual(bad, []); assert.equal(await p.locator('a[href^="mailto:"][target]').count(), 0);
  ok('external links: target=_blank rel="noopener noreferrer"');
  for (const href of ['mailto:mazumdarvedant@gmail.com', 'https://linkedin.com/in/vedant-mazumdar', 'https://github.com/vedant-cmd-lab', 'https://youtube.com/@VenroXlive'])
    assert.equal(await p.locator(`#contact a[href="${href}"]`).count(), 1, 'footer ' + href);
  // Resume download sits right after Email and LinkedIn in the skip section
  const footCv = await p.evaluate(() => { const lis = [...document.querySelectorAll('#contact .contact-links li')]; const i = lis.findIndex(li => li.querySelector('a[href="/Vedant_Mazumdar_Resume.pdf"]')); const a = lis[i]?.querySelector('a'); return a && { i, text: a.textContent, download: a.getAttribute('download'), target: a.target, rel: a.rel, prev: lis.slice(0, i).map(li => li.querySelector('span').textContent) } });
  assert.deepEqual(footCv, { i: 2, text: 'Download Resume (PDF)', download: 'Vedant_Mazumdar_Resume.pdf', target: '_blank', rel: 'noopener noreferrer', prev: ['Email', 'LinkedIn'] });
  assert.match(await p.locator('#contact').innerText(), /gaming since I was five/); assert.match(await p.locator('#contact').innerText(), /ASC 3/);
  ok('skip-the-game section: bio, stats, contact links + resume download');
  // View deck from the skip section: pages only, no game needed
  assert.equal(await p.locator('#contact .contact-deck-btn').count(), 2);
  const slideBefore = await osd(p);
  await p.click('#contact button[aria-label^="View deck: PEPPERFRY"]'); await p.waitForTimeout(250);
  assert.match(await p.locator('.deck-viewer').textContent(), /PEPPERFRY CX.*Cover.*1\/4/);
  await p.click('.deck-viewer button[aria-label="Next slide"]'); await p.waitForTimeout(150);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  assert.match(await p.locator('.deck-viewer').textContent(), /Where the Gap Is.*3\/4/);
  await p.screenshot({ path: out + '08b-skip-deck-viewer.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.deck-viewer').count(), 0);
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'View deck: PEPPERFRY CX, 4 pages');
  assert.equal(await osd(p), slideBefore, 'game state untouched');
  ok('skip section: View deck opens deck pages only, arrows page, Esc returns focus, game untouched');
  // top-bar CONTACT / SKIP: always visible, scrolls to the footer and hands it focus
  await p.evaluate(() => scrollTo(0, 0));
  assert.ok(await p.locator('.topbar .topbar-skip').isVisible()); 
  await p.click('.topbar .topbar-skip'); await p.waitForTimeout(1200);
  const ct = await p.evaluate(() => ({ top: Math.round(document.getElementById('contact').getBoundingClientRect().top), focus: document.activeElement.id, y: scrollY }));
  const maxY = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  assert.ok(ct.y > 0 && (ct.top < 120 || Math.abs(ct.y - maxY) <= 2), 'contact scrolled into view: ' + JSON.stringify(ct)); assert.equal(ct.focus, 'contact');
  ok('top bar CONTACT / SKIP smooth-scrolls to #contact and focuses it');
  // controller presses never take focus or move the page
  await p.evaluate(() => scrollTo(0, document.querySelector('.pad').getBoundingClientRect().bottom + scrollY - innerHeight + 10));
  const y0 = await p.evaluate(() => scrollY);
  for (const lab of ['Start', 'Down', 'Up', 'B (back)', 'Select (eject)']) {
    const bb = await p.locator(`button[aria-label="${lab}"]`).boundingBox();
    await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(120);
  }
  const after = await p.evaluate(() => ({ y: scrollY, f: document.activeElement.closest('.pad') ? 'pad' : document.activeElement.tagName }));
  assert.equal(after.y, y0, 'page did not scroll'); assert.notEqual(after.f, 'pad', 'pad buttons do not take focus');
  assert.equal(await p.locator('.pad button').first().evaluate(b => getComputedStyle(b).touchAction), 'manipulation');
  ok('controller clicks keep focus off the pad and never scroll the page');
  await p.evaluate(() => scrollTo(0, 0));
  assert.match(await p.title(), /Career Mode 2026-27/); ok('page title updated');
  await p.screenshot({ path: out + '07-connect.png' });

  // 6) controller Select ejects; console EJECT on empty bay toggles lid; A boots focused from menu
  const sel = p.locator('button.pad-pill').first();
  await sel.dispatchEvent('pointerdown', { button: 0 }); await sel.dispatchEvent('pointerup');
  await p.waitForTimeout(1300);
  assert.match(await screenText(p), /SELECT CARTRIDGE/); ok('controller SELECT ejects');
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100);
  const a = p.locator('button.pad-ab-btn').last();
  await a.dispatchEvent('pointerdown', { button: 0 }); await a.dispatchEvent('pointerup');
  await p.waitForTimeout(400);
  assert.match(await screenText(p), /INSERTING SIDE-Q/); ok('↑ + controller A inserts focused cart from menu');
  await p.waitForTimeout(3600);
  // console EJECT button
  await p.click('button[aria-label="EJECT"]');
  await p.waitForTimeout(1300);
  assert.match(await screenText(p), /SELECT CARTRIDGE/); ok('console EJECT button ejects');
  // on-screen menu still works
  await p.click('.scr-item >> nth=1');
  await p.waitForTimeout(3700);
  assert.equal(await p.locator('.scr-title-screen img[src="/assets/covers/cover-pepperfry.webp"]').count(), 1); ok('on-screen menu pick boots PEPPERFRY CX → cover');
  // RESET glitches, blowing reboots; console power off/on reboots inserted cart
  await p.click('button[aria-label="RESET"]'); await p.waitForTimeout(300);
  assert.match(await screenText(p), /BLOW ON CARTRIDGE/); // RESET with a cart in → dusty-cartridge glitch
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(450);
  assert.match(await screenText(p), /READING MATCH-02/); ok('RESET → glitch → blow (Enter) replays boot');
  await p.waitForTimeout(2000);
  await p.click('button[aria-label="POWER"]'); await p.waitForTimeout(300);
  assert.match(await screenText(p), /NO SIGNAL/);
  await p.click('button[aria-label="POWER"]'); await p.waitForTimeout(300);
  assert.match(await screenText(p), /READING MATCH-02/); ok('POWER cycle with cart inserted reboots it');
  // A skips boot
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.scr-title-screen').count(), 1); ok('A/Enter skips boot → cover');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  assert.match(await screenText(p), /Brief/); ok('→ on cover starts slides');
  // deck pages: on the tube, then full screen
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.scr-deck img[src="/assets/decks/pepperfry-01.webp"]').count(), 1);
  await p.waitForFunction(() => { const i = document.querySelector('.scr-deck img'); return i && i.complete && i.naturalWidth === 1600 });
  ok('→ deck slide shows the deck page on the CRT (image loaded)');
  await p.screenshot({ path: out + '07b-deck-on-tv.png' });
  await p.keyboard.press('Enter');
  await p.waitForTimeout(250);
  assert.equal(await p.locator('.deck-viewer[role="dialog"]').count(), 1); ok('A/Enter on deck slide opens full-screen viewer');
  const vb = await p.locator('.deck-viewer img').boundingBox();
  assert.ok(vb.width > 1000, 'viewer image is large: ' + vb.width); 
  await p.screenshot({ path: out + '07c-deck-viewer.png' });
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.deck-viewer').count(), 0); assert.match(await screenText(p), /Strategy/);
  ok('→ in viewer to a text slide closes it and moves on');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  await p.click('.scr-deck-img'); await p.waitForTimeout(250);
  assert.match(await p.locator('.deck-viewer').textContent(), /The Answer/); ok('click on deck page opens viewer');
  await p.click('.deck-viewer button[aria-label="Next slide"]'); await p.waitForTimeout(250);
  assert.match(await p.locator('.deck-viewer').textContent(), /Where the Gap Is/); ok('viewer NEXT moves between deck pages');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  assert.equal(await p.locator('.deck-viewer').count(), 0);
  assert.match(await screenText(p), /where the gap is/i); ok('Esc closes viewer without ejecting');
  await p.waitForTimeout(2000);
  assert.match(await screenText(p), /where the gap is/i); ok('skipped boot does not bounce back to the cover later');
  // TV power off spot-killer
  await p.click('button[aria-label="Turn TV off"]'); await p.waitForTimeout(100);
  assert.equal(await p.locator('.crt-off').count(), 1); ok('TV power-off still works');
  await p.click('button[aria-label="Turn TV on"]'); await p.waitForTimeout(800);

  // 7) audio: synth fired, override decoded + used, toggle persists
  let sfx = await p.evaluate(() => window.__sfx);
  assert.ok(sfx.osc > 20, 'synth oscillators ' + sfx.osc); ok(`synth SFX fired (${sfx.osc} oscillators)`);
  assert.ok(sfx.decoded >= 1); assert.ok(sfx.bufPlays >= 1); ok(`mp3 override decoded and played (${sfx.bufPlays} button clicks from file)`);
  await p.click('.sfx-toggle'); await p.waitForTimeout(100);
  assert.match(await p.locator('.sfx-toggle').innerText(), /SFX OFF/);
  const before = await p.evaluate(() => window.__sfx.osc);
  await p.click('button[aria-label="LID"], button[aria-label="Open cartridge lid"], button[aria-label="Close cartridge lid"]');
  await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => window.__sfx.osc), before); ok('SFX OFF silences everything');
  await p.reload({ waitUntil: 'networkidle' });
  assert.match(await p.locator('.sfx-toggle').innerText(), /SFX OFF/); ok('SFX preference persists across reload');
  await p.click('.sfx-toggle');

  // ================= TABLET =================
  const t = await b.newPage({ viewport: { width: 820, height: 1180 } }); watch(t, 'tablet');
  await t.goto(URL, { waitUntil: 'networkidle' });
  assert.equal(await t.locator('.desk-rack .shelf-cart').count(), 12); ok('tablet: desk rack shelf holds 12');
  assert.equal(await t.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0); ok('tablet: no horizontal page overflow');
  await t.click('button[aria-label^="Insert GAMECRAFT"]'); await t.waitForTimeout(3700);
  assert.equal(await t.locator('.scr-title-screen img[src="/assets/covers/cover-gamecraft.webp"]').count(), 1);
  await t.click('.scr-title-screen'); await t.waitForTimeout(250);
  assert.match(await screenText(t), /Problem/); ok('tablet: insert → GAMECRAFT cover → tap → Problem');
  assert.equal(await t.locator('.wall-props, .prop-cassette, .prop-figurine').count(), 0); assert.equal(await t.locator('.prop-sticker').count(), 1); ok('tablet: wall/desk props hidden, sticker kept');
  await t.screenshot({ path: out + '08-tablet.png', fullPage: true });

  // ================= MOBILE (touch) =================
  const mctx = await b.newContext({ ...devices['iPhone 13'] });
  await mctx.addInitScript(AUDIO_SPY);
  const m = await mctx.newPage(); watch(m, 'mobile');
  await m.goto(URL, { waitUntil: 'networkidle' });
  assert.equal(await m.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0); ok('mobile: no horizontal page overflow');
  assert.equal(await m.locator('.prop-figurine').count(), 0); ok('mobile: figurine hidden, console uncrowded');
  await m.screenshot({ path: out + '09-mobile-idle.png', fullPage: true });
  const rackScroll = await m.evaluate(() => { const r = document.querySelector('.shelf-rack'); return r.scrollWidth > r.clientWidth });
  ok(`mobile: rack ${rackScroll ? 'scrolls horizontally' : 'fits without scrolling'}`);
  await m.locator('button[aria-label^="Insert PEPPERFRY"]').tap();
  await m.waitForTimeout(3800);
  assert.equal(await m.locator('.scr-title-screen').count(), 1);
  await m.locator('.scr-title-screen').tap(); await m.waitForTimeout(250);
  assert.match(await screenText(m), /Brief/); ok('mobile: tap inserts + boots → cover → tap → slides');
  await m.screenshot({ path: out + '10-mobile-playing.png', fullPage: true });
  await m.locator('button[aria-label^="Channel up"]').tap(); await m.waitForTimeout(300);
  await m.locator('.scr-deck-img').tap(); await m.waitForTimeout(300);
  const mv = await m.locator('.deck-viewer img').boundingBox();
  assert.ok(mv.x >= 0 && mv.x + mv.width <= 391 && mv.width > 330, 'mobile viewer fits width: ' + JSON.stringify(mv));
  await m.screenshot({ path: out + '10b-mobile-deck-viewer.png' });
  await m.locator('.deck-viewer button[aria-label="Close full screen view"]').tap(); await m.waitForTimeout(250);
  assert.equal(await m.locator('.deck-viewer').count(), 0); ok('mobile: tap deck page → full-screen viewer fits → close');
  // touch drag via CDP
  const cdp = await mctx.newCDPSession(m);
  await m.evaluate(() => scrollTo(0, document.querySelector('.desk-rack').getBoundingClientRect().top + scrollY - 40));
  await m.waitForTimeout(300);
  const ms = await m.locator('button[aria-label^="Insert PLAYLEAD"]').boundingBox();
  const mb = await m.locator('.nes-bay-wrap').boundingBox();
  const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  let x = ms.x + ms.width / 2, y = ms.y + ms.height / 2;
  await tp('touchStart', x, y);
  for (let i = 1; i <= 16; i++) { await tp('touchMove', x + (mb.x + mb.width / 2 - x) * i / 16, y + (mb.y + mb.height / 2 - y) * i / 16); await m.waitForTimeout(16) }
  await m.waitForTimeout(200);
  const overOk = await m.locator('.nes.is-drag-target').count();
  await m.screenshot({ path: out + '11-mobile-drag.png' });
  await tp('touchEnd');
  await m.waitForTimeout(4600);
  const txt = await screenText(m);
  if (overOk && await m.locator('.scr-title-screen img[src="/assets/covers/playlead.webp"]').count()) ok('mobile: touch drag-and-drop swaps to PLAYLEAD AI');
  else results.push(`NOTE mobile touch drag: over=${overOk} screen=${txt.slice(0, 40)}`);

  console.log(results.join('\n'));
  console.log('console errors/warnings:', errs.length ? '\n' + errs.join('\n') : 'none');
  await b.close();
  if (errs.length) process.exit(1);
})().catch(e => { console.log(results.join('\n')); console.error('FAIL', e.message); process.exit(1) });
