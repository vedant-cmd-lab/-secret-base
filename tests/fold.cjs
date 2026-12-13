// Fold check: on common laptop/desktop sizes the console and controller must be
// fully visible without scrolling (the TV is sized from the viewport height).
const { chromium } = require('playwright');
const assert = require('assert');
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const OUT = require('path').join(__dirname, 'output') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [1366, 768], [1920, 1080], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(BASE_URL, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => Object.fromEntries(['.nes', '.pad', '.wall-shelf', '.prop-figurine'].map(s => [s, Math.round(document.querySelector(s)?.getBoundingClientRect().bottom ?? -1)])));
    console.log(`${w}x${h}:`, JSON.stringify(r));
    assert.ok(r['.nes'] > 0 && r['.nes'] <= h, `${w}x${h}: console below the fold (${r['.nes']})`);
    assert.ok(r['.pad'] > 0 && r['.pad'] <= h, `${w}x${h}: controller below the fold (${r['.pad']})`);
    assert.ok(r['.prop-figurine'] > 0 && r['.prop-figurine'] <= h, `${w}x${h}: figurine base below the fold (${r['.prop-figurine']})`);
    await p.screenshot({ path: `${OUT}fold-${w}x${h}.png` });
    await p.close();
  }
  console.log('FOLD CHECKS PASSED');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
