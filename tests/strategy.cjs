// Strategy pass: MATCH-07/08/09, shelf stat tags, the "Skip the game" match list, and touch paging on phones.
const { chromium, devices } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const OUT = require('path').join(__dirname, 'output') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
const results = []; const ok = (m) => results.push('PASS ' + m);
const errors = [];
const watch = (p, tag) => {
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${tag}] ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`[${tag}] ${e.message}`));
};
const pos = (p) => p.locator('.tv-nav-pos').innerText().then((t) => t.split('\n')[0].trim());

/** A real one-finger swipe across the glass (CDP touch events → pointer events of type touch). */
async function swipe(p, dx) {
  const r = await p.locator('.crt-screen').boundingBox();
  const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  const s = await p.context().newCDPSession(p);
  const pt = (x) => [{ x, y: cy, id: 1 }];
  await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(cx - dx / 2) });
  for (let i = 1; i <= 6; i++) await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(cx - dx / 2 + (dx * i) / 6) });
  await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await s.detach();
  await p.waitForTimeout(350);
}

(async () => {
  const b = await chromium.launch();

  // ================= DESKTOP =================
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); watch(p, 'desktop');
  await p.goto(BASE_URL, { waitUntil: 'networkidle' });
  assert.equal(await p.locator('.topbar-line').innerText(), "Gaming, esports & sports · Founder’s Office, Strategy & Marketing".replace('’', "'"));
  assert.match(await p.locator('.contact-tagline').innerText(), /Strategy/, 'Strategy in the hero sentence');
  ok('header: Founder\'s Office, Strategy & Marketing; Strategy in the tagline');

  // every cartridge carries a readable tag; the given numbers are on the right carts
  const tags = await p.locator('.wall-shelf .shelf-tag').allInnerTexts();
  assert.equal(tags.length, 12); assert.ok(tags.every((t) => t.trim().length > 1), 'no empty tag: ' + tags);
  const byCode = await p.evaluate(() => {
    const codes = [...document.querySelectorAll('.wall-shelf .shelf-slot')].map((s) => s.querySelector('.cart-label-band, .shelf-empty')?.textContent.trim());
    const t = [...document.querySelectorAll('.wall-shelf .shelf-tag')].map((x) => x.textContent.replace(/\s+/g, ' ').replace(/‑/g, '-').replace(/ /g, ' ').trim());
    return Object.fromEntries(codes.map((c, i) => [c, t[i]]));
  });
  assert.equal(byCode['MATCH-01'], '2.8M players · 54 surveyed');
  assert.equal(byCode['MATCH-02'], '1st Runner-Up · judged by CRO');
  assert.equal(byCode['MATCH-03'], 'Live');
  assert.equal(byCode['MATCH-09'], '₹4L in sales');
  for (const b2 of await p.locator('.wall-shelf .shelf-tag').all()) {
    const r = await b2.boundingBox(); const s = await b2.evaluate((e) => e.scrollWidth - e.clientWidth);
    assert.ok(r.width > 20 && s <= 1, 'tag fits its label');
  }
  ok('shelf: 12 cartridges, each with a stat tag (₹4L, 2.8M + 54, 1st Runner-Up by CRO, Live)');

  // new strategy cartridges boot as text slides with a Result line
  for (const [code, re] of [['MATCH-07', /Argued against taking the 30% stake/], ['MATCH-08', /recommendations with the reasoning exposed/], ['MATCH-09', /₹4L in sales.*Jun'26 – Sep'26/]]) {
    await p.click(`button[aria-label*="(${code})"]`); await p.waitForTimeout(4600);
    assert.equal(await p.locator('.scr-slide').count(), 1, code + ' boots to slides');
    for (let i = 0; i < 6; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120); }
    assert.equal(await p.locator('.scr-heading').innerText(), 'Result'); assert.match(await p.locator('.scr-body').innerText(), re);
  }
  assert.match(await p.locator('.scr-role').innerText(), /Jun'26 – Sep'26/, 'AfterHours dates on the cartridge');
  ok("MATCH-07 Hero 30% stake, MATCH-08 ICICI & HAL, MATCH-09 AfterHours (Jun'26 – Sep'26): slides end on a Result line");
  assert.equal(await p.locator('.tv-nav').count(), 0, 'no touch strip on the wide desk layout');

  // "Skip the game": resume first, 9 match rows, contact links last; Open cartridge boots it on the TV
  const order = await p.evaluate(() => [...document.querySelectorAll('#contact .contact-resume, #contact .contact-matches, #contact .contact-links')].map((e) => e.className.split(' ')[0]));
  assert.deepEqual(order, ['contact-resume', 'contact-matches', 'contact-links']);
  assert.equal(await p.locator('.contact-resume').getAttribute('href'), '/Vedant_Mazumdar_Resume.pdf');
  assert.equal(await p.locator('.contact-resume').getAttribute('download'), 'Vedant_Mazumdar_Resume.pdf');
  assert.equal((await p.request.get(BASE_URL + '/Vedant_Mazumdar_Resume.pdf')).status(), 200);
  const rows = p.locator('.contact-matches li');
  assert.equal(await rows.count(), 9);
  assert.deepEqual(await p.locator('.match-code').allInnerTexts(), ['MATCH-01', 'MATCH-02', 'MATCH-03', 'MATCH-04', 'MATCH-05', 'MATCH-06', 'MATCH-07', 'MATCH-08', 'MATCH-09']);
  for (const t of await p.locator('.match-outcome').allInnerTexts()) assert.ok(t.length > 30, 'real outcome line: ' + t);
  assert.match(await rows.nth(8).innerText(), /Jun'26 – Sep'26/);
  assert.equal(await p.locator('.contact-matches .contact-deck-btn').count(), 2, 'deck buttons stay on One8 and Pepperfry');
  await p.locator('.match-open').nth(6).scrollIntoViewIfNeeded(); await p.locator('.match-open').nth(6).click();
  await p.waitForTimeout(5200);
  assert.equal(await p.evaluate(() => location.hash), '#play-match-07');
  assert.match(await p.locator('.scr-cart').innerText(), /HERO MOTOCORP/);
  const tvTop = await p.locator('.tv-slot').evaluate((e) => e.getBoundingClientRect().top);
  assert.ok(tvTop > -5 && tvTop < 120, 'TV scrolled into view: ' + tvTop);
  ok('skip section: resume download first, 9 match rows with outcomes, Open cartridge boots it on the TV, contact links last');

  // deep link
  await p.goto('about:blank'); await p.goto(BASE_URL + '/#play-match-09', { waitUntil: 'networkidle' }); await p.waitForTimeout(4800);
  assert.match(await p.locator('.scr-cart').innerText(), /AFTERHOURS/);
  ok('deep link #play-match-09 boots AfterHours');

  // ================= MOBILE =================
  const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); watch(m, 'mobile');
  await m.goto(BASE_URL, { waitUntil: 'networkidle' });
  assert.equal(await m.locator('.desk-rack .shelf-tag').count(), 12);
  await m.locator('button[aria-label*="(MATCH-02)"]').tap(); await m.waitForSelector('.tv-nav', { timeout: 10000 });
  const nav = await m.locator('.tv-nav').boundingBox(); const vh = await m.evaluate(() => innerHeight);
  assert.ok(nav && nav.y + nav.height <= vh, `PREV / NEXT strip on screen without scrolling (${nav && nav.y + nav.height} ≤ ${vh})`);
  for (const btn of await m.locator('.tv-nav-btn').all()) assert.ok((await btn.boundingBox()).height >= 44, '44px tap targets');
  assert.equal(await pos(m), 'START');
  await swipe(m, -160); assert.equal(await pos(m), '1 / 7', 'swipe left on the title starts the deck');
  await m.locator('.crt-screen').tap(); await m.waitForTimeout(300); assert.equal(await pos(m), '2 / 7', 'tap the TV → next slide');
  assert.equal(await m.locator('.deck-viewer').count(), 0, 'the tap does not also open the deck page it lands on');
  await swipe(m, -160); assert.equal(await pos(m), '3 / 7', 'swipe left → next');
  assert.equal(await m.locator('.deck-viewer, [role="dialog"]').count(), 0, 'swiping onto a deck page does not open it');
  await swipe(m, 160); assert.equal(await pos(m), '2 / 7', 'swipe right → prev');
  await m.locator('.tv-nav-btn >> nth=1').tap(); await m.waitForTimeout(250); assert.equal(await pos(m), '3 / 7', 'NEXT ▶');
  await m.locator('.tv-nav-btn >> nth=0').tap(); await m.waitForTimeout(250); assert.equal(await pos(m), '2 / 7', '◀ PREV');
  assert.equal(await m.evaluate(() => scrollY), 0, 'never had to scroll');
  await m.screenshot({ path: OUT + 'strategy-mobile-paging.png' });
  // a vertical drag on the glass still scrolls the page, not the slides
  assert.equal(await m.locator('.crt-screen').evaluate((e) => getComputedStyle(e).touchAction), 'pan-y');
  ok('mobile: tap the TV → next, swipe left/right pages, PREV / NEXT strip under the TV without scrolling');

  // aim game keeps its own taps
  await m.locator('button[aria-label^="Insert IGL AIM LAB"]').tap(); await m.waitForTimeout(4800);
  assert.equal(await m.locator('.tv-nav').count(), 0, 'no paging strip over the aim game');
  await m.locator('.contact').scrollIntoViewIfNeeded();
  await m.locator('#contact').screenshot({ path: OUT + 'strategy-mobile-skip.png' });
  assert.equal(await m.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no horizontal overflow');
  ok('mobile: aim lab taps untouched; skip section fits with no overflow');

  await b.close();
  results.forEach((r) => console.log(r));
  if (errors.length) { console.log('FAIL console:', errors); process.exit(1); }
  console.log('STRATEGY CHECKS PASSED (zero console errors on desktop and mobile)');
})().catch((e) => { results.forEach((r) => console.log(r)); console.error('FAIL', e.message); process.exit(1); });
