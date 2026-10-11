// Read-only public-site QA. Clipboard is mocked; no account or payment writes.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = process.env.CS2_QA_BASE || 'https://www.cs2practice.com';
if (!['www.cs2practice.com', 'localhost'].includes(new URL(base).hostname)) throw new Error('Only CS2 Practice production or localhost is allowed');
if (!process.env.CS2_QA_PACKAGE_ROOT) throw new Error('Set CS2_QA_PACKAGE_ROOT to the bundled Playwright package root');
const require = createRequire(`${process.env.CS2_QA_PACKAGE_ROOT}/package.json`);
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const results = [];
const errors = [];

async function check(name, fn) {
  try { await fn(); results.push({ name, status: 'PASS' }); }
  catch (error) { results.push({ name, status: 'FAIL', error: String(error) }); }
}

try {
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
  await context.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async value => { window.__copied.push(value); } } });
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  await check('Dot presets render and copy a current code', async () => {
    await page.goto(`${base}/crosshairs/dot`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.getByRole('heading', { level: 1, name: /dot crosshair/i }).waitFor();
    await page.getByRole('button', { name: 'Copy code' }).first().click();
    await page.getByRole('button', { name: /Copied/ }).first().waitFor();
    const codes = await page.evaluate(() => window.__copied);
    assert.equal(codes.length, 1);
    assert.match(codes[0], /^CS[^-]+$/);
  });
  await check('Dot copy failure gives a manual-copy fallback', async () => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('blocked'); } } }));
    await page.getByRole('button', { name: /Copied|Copy code/ }).first().click();
    await page.getByRole('alert', { name: '' }).filter({ hasText: 'Clipboard access was blocked' }).waitFor();
  });
  await check('Dot preset has a direct editor handoff', async () => {
    const count = await page.locator('a[href^="/tools/crosshair-generator?code="]').count();
    assert.ok(count > 0, `Expected preset editor links, found ${count}`);
  });
  await check('Current editor imports the copied preset and exports current code', async () => {
    const code = (await page.evaluate(() => window.__copied))[0];
    await page.goto(`${base}/tools/crosshair-generator?code=${encodeURIComponent(code)}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.getByRole('heading', { name: /Current CS2 editor/ }).waitFor();
    const exported = await page.locator('#current-crosshair code').last().textContent();
    assert.match(exported || '', /^CS[^-]+$/);
  });
  await check('Player directory states snapshot and format limits', async () => {
    await page.goto(`${base}/pro`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const body = await page.locator('main').innerText();
    assert.match(body, /dated.*snapshots/i);
    assert.match(body, /historical.*references/i);
    const unsupported = body.match(/paste and go|verified player profiles|test the setup in a browser warm-up/i);
    assert.equal(unsupported?.[0], undefined, `Unsupported claim: ${unsupported?.[0]}`);
  });
  await check('Crosshair hub offers a reversible import task without unsupported promises', async () => {
    await page.goto(`${base}/crosshairs`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const article = await page.locator('article').last().innerText();
    assert.ok(article.includes('Import without losing your own setup'));
    assert.ok(article.includes('Save your own settings before testing'));
    const unsupported = article.match(/Most CS2 pros use|share code.*doesn.t encode.*cl_crosshairstyle|known-good baseline/i);
    assert.equal(unsupported?.[0], undefined, `Unsupported claim: ${unsupported?.[0]}`);
    assert.ok(await page.locator('a[href="/tools/crosshair-generator#legacy-inspector"]').count() > 0);
  });
  await check('Crosshair hub copy failure has a manual recovery path', async () => {
    await page.waitForLoadState('load');
    let filtered = false;
    for (let attempt = 0; attempt < 5 && !filtered; attempt++) {
      await page.locator('#crosshair-search').fill('no-such-crosshair-qa');
      await page.waitForTimeout(600);
      filtered = await page.getByText('No crosshair matches this search.', { exact: false }).first().isVisible();
    }
    assert.ok(filtered, `Search did not filter after hydration. Input: ${await page.locator('#crosshair-search').inputValue()}; summary: ${JSON.stringify(await page.getByText(/Showing .* of .* crosshairs/).allTextContents())}`);
    await page.locator('#crosshair-search').fill('');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('blocked'); } } }));
    await page.getByRole('button', { name: /Copy current code/ }).first().click();
    const alert = await page.getByRole('alert').filter({ hasText: 'Select the code above and copy it manually' }).first().textContent({ timeout: 5000 }).catch(() => null);
    assert.ok(alert, `No manual-copy alert. Visible alerts: ${JSON.stringify(await page.getByRole('alert').allTextContents())}; copy buttons: ${JSON.stringify(await page.getByRole('button', { name: /Copy current code|Copied/ }).allTextContents())}`);
  });
  await check('Mobile pages do not overflow horizontally', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/crosshairs', '/crosshairs/dot', '/tools/crosshair-generator', '/pro', '/pro/donk']) {
      await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const layout = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth, landmarks: [...document.querySelectorAll('header, header > div, header nav, main')].slice(0, 5).map(element => ({ tag: element.tagName, className: element.className, width: Math.round(element.getBoundingClientRect().width), right: Math.round(element.getBoundingClientRect().right), scroll: element.scrollWidth })), offenders: [...document.querySelectorAll('main *')].map(element => ({ tag: element.tagName, className: typeof element.className === 'string' ? element.className.slice(0, 90) : '', text: element.textContent?.trim().slice(0, 45), width: element.clientWidth, scroll: element.scrollWidth, overflow: getComputedStyle(element).overflowX })).filter(element => element.scroll > element.width + 3 && element.overflow === 'visible').slice(0, 15) }));
      assert.ok(layout.scroll <= layout.client + 2, `${path} overflow ${layout.scroll} > ${layout.client}: ${JSON.stringify(layout.landmarks)} ${JSON.stringify(layout.offenders)}`);
    }
  });
  console.log(JSON.stringify({ base, results, pageErrors: errors }, null, 2));
  if (results.some(result => result.status === 'FAIL') || errors.length) process.exitCode = 1;
} finally { await browser.close(); }
