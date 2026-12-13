// Production asset + metadata check: every image and sound loads, nothing overflows
// sideways, link-preview tags are well formed, and the console stays clean.
const { chromium } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const errs = []; const res = {};
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const p = await b.newPage({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    p.on('console', m => ['error', 'warning'].includes(m.type()) && errs.push(m.text()));
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { const u = new URL(r.url()); if (/\/(assets\/(props|covers|sfx)|favicon)/.test(u.pathname)) res[u.pathname] = `${r.status()} ${r.headers()['content-type']}` });
    await p.goto(BASE_URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
    const broken = await p.evaluate(() => [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src));
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(`${vp.width}px: broken images ${broken.length}, horizontal overflow ${overflow}px`);
    assert.deepEqual(broken, [], 'broken images'); assert.equal(overflow, 0, 'horizontal overflow');
    if (vp.width === 1440) {
      const meta = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"],meta[name="description"]')].map(m => [m.getAttribute('property') || m.name, m.content])));
      for (const k of ['description', 'og:title', 'og:description', 'og:image', 'og:url', 'twitter:card', 'twitter:image']) assert.ok(meta[k], 'missing ' + k);
      for (const k of ['og:image', 'twitter:image', 'og:url']) assert.match(meta[k], /^https:\/\//, k + ' must be an absolute https URL');
      assert.equal(meta['og:image'], meta['twitter:image']);
      console.log('og:image', meta['og:image']);
    }
    const pre = await p.evaluate(() => [...document.querySelectorAll('link[rel=preload][as=image]')].map(l => l.getAttribute('href')));
    for (const f of ['poster', 'postcard', 'igl-sticker', 'vedant-figurine']) assert.ok(pre.includes(`/assets/props/${f}.webp`), f + ' preloaded');
    const paper = await p.evaluate(() => ['.prop-poster', '.prop-postcard'].map(q => { const e = document.querySelector(q); return e ? getComputedStyle(e).backgroundImage : 'none' }));
    if (await p.evaluate(() => innerWidth >= 1200)) assert.ok(paper.every(b => b.includes('gradient')), 'poster/postcard have paper backing');
    // contact section: real-photo portrait beside the name, emerald border, actually loaded
    await p.locator('#contact').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    const portrait = await p.evaluate(() => { const i = document.querySelector('#contact .contact-portrait'); const n = document.getElementById('contact-title'); if (!i) return null; const a = i.getBoundingClientRect(), b = n.getBoundingClientRect(); const cs = getComputedStyle(i); return { src: new URL(i.src).pathname, loaded: i.complete && i.naturalWidth > 0, alt: i.alt, w: Math.round(a.width), beside: a.right <= b.left + 1 && a.bottom > b.top && a.top < b.bottom, border: cs.borderTopWidth, color: cs.borderTopColor, radius: cs.borderTopLeftRadius } });
    assert.ok(portrait && portrait.src === '/assets/props/vedant-portrait.webp' && portrait.loaded, 'contact portrait loaded: ' + JSON.stringify(portrait));
    assert.ok(portrait.beside && portrait.w >= 80 && /Vedant Mazumdar/.test(portrait.alt) && portrait.border === '2px' && parseFloat(portrait.radius) > 0, 'portrait beside name, framed: ' + JSON.stringify(portrait));
    const [r, g] = portrait.color.match(/[\d.]+/g).map(Number); assert.ok(g > 150 && g > r, 'emerald border: ' + portrait.color);
    // BIOS slides 1 (Origin Story) and 4 (Queue Up With Me): 16-bit avatar loaded, overlapping no text, slide not scrolling
    await p.evaluate(() => scrollTo(0, 0));
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /PLAYER PROFILE/i.test(x.getAttribute('aria-label') || '')).click()); await p.waitForTimeout(4500);
    for (let n = 1; n <= 4; n++) {
      const st = await p.evaluate(() => { const s = document.querySelector('.scr-slide'); const f = s.querySelector('.scr-avatar'); const heading = s.querySelector('.scr-heading').textContent; if (!f) return { heading, avatar: false }; const i = f.querySelector('img'); const a = f.getBoundingClientRect(); const hit = []; const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (f.contains(t) || !t.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(t); for (const q of rg.getClientRects()) if (q.right > a.left && q.left < a.right && q.bottom > a.top && q.top < a.bottom) hit.push(t.textContent.slice(0, 24)); } return { heading, avatar: true, src: new URL(i.src).pathname, loaded: i.complete && i.naturalWidth > 0, alt: i.alt, w: Math.round(a.width), hit, overflow: s.scrollHeight - s.clientHeight } });
      if (n === 1 || n === 4) {
        assert.ok(st.avatar && st.src === '/assets/props/vedant-16bit.webp' && st.loaded && /pixel portrait/.test(st.alt), `BIOS slide ${n} avatar: ` + JSON.stringify(st));
        assert.deepEqual(st.hit, [], `BIOS slide ${n} avatar overlaps text`); assert.ok(st.overflow <= 0, `BIOS slide ${n} fits without scrolling: ` + st.overflow); assert.ok(st.w >= 30, 'avatar visible size');
        console.log(`${vp.width}px: BIOS slide ${n} "${st.heading}" avatar ${st.w}px, no overlap, no scroll`);
      } else assert.equal(st.avatar, false, `BIOS slide ${n} has no avatar`);
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
    }
    // all 4 CRT covers are fetched right after mount (well before anyone can click a cartridge)
    const fresh = await b.newPage({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    await fresh.goto(BASE_URL, { waitUntil: 'load' }); await fresh.waitForTimeout(400);
    const early = await fresh.evaluate(() => performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(u => u.startsWith('/assets/covers/')));
    assert.equal(new Set(early).size, 4, 'covers requested within 400ms of load: ' + early.join(', '));
    // deep link: /#contact lands on the contact section on first load, and stays there once layout settles
    await fresh.goto('about:blank'); await fresh.goto(BASE_URL + '/#contact', { waitUntil: 'load' }); await fresh.waitForTimeout(2000);
    const at = await fresh.evaluate(() => { const r = document.getElementById('contact').getBoundingClientRect(); const maxY = document.documentElement.scrollHeight - innerHeight; return { top: Math.round(r.top), y: Math.round(scrollY), maxY, focused: document.activeElement?.id } });
    assert.ok(at.y > 0 && (Math.abs(at.top) <= 2 || Math.abs(at.y - at.maxY) <= 2), '#contact in view on load: ' + JSON.stringify(at));
    assert.equal(at.focused, 'contact', '#contact focused');
    console.log(`${vp.width}px: covers warm ${new Set(early).size}/4 by load+400ms; /#contact →`, at);
    await fresh.close();
    await p.close();
  }
  const cv = await fetch(BASE_URL + '/Vedant_Mazumdar_Resume.pdf'); const cvBuf = Buffer.from(await cv.arrayBuffer());
  assert.equal(cv.status, 200, 'resume PDF status'); assert.match(cv.headers.get('content-type'), /^application\/pdf/, 'resume content-type');
  assert.equal(cvBuf.subarray(0, 5).toString(), '%PDF-', 'resume is a real PDF, not the SPA fallback'); assert.ok(cvBuf.length > 50000, 'resume size');
  console.log('resume PDF', cv.status, cv.headers.get('content-type'), cvBuf.length + ' bytes');
  const og = await fetch(BASE_URL + '/og-image.jpg'); res['/og-image.jpg'] = `${og.status} ${og.headers.get('content-type')}`;
  console.log(res);
  const count = (re) => Object.keys(res).filter(k => re.test(k)).length;
  assert.equal(count(/\/assets\/sfx\/.*\.mp3$/), 5, 'all 5 sound files requested');
  assert.equal(count(/\/assets\/covers\//), 4, 'all 4 covers requested');
  for (const f of ['poster', 'postcard', 'igl-sticker', 'vedant-16bit', 'vedant-portrait', 'vedant-figurine']) assert.ok(res[`/assets/props/${f}.webp`], f + ' requested');
  for (const [k, v] of Object.entries(res)) assert.match(v, /^200 (image|audio)\//, k + ' → ' + v);
  assert.deepEqual(errs, [], 'console errors/warnings');
  console.log('ASSET CHECKS PASSED');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
