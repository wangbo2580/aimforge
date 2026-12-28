import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transpileConfig } from 'next/dist/build/next-config-ts/transpile-config.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const slot = read('src/components/ads/AdsterraAdSlot.tsx');

test('active publisher banner URLs have no refresh or AdSense loader', () => {
  const host = 'https://bauval.org';
  const key = '990c69b703b175d4e350f1db4e92eb59';
  const mobile = 'e88a96a414fbf4b7b15b2bf3f783b5b3';
  assert.ok(slot.includes(mobile));
  assert.ok(slot.includes("key: '" + key + "'"));
  assert.ok(slot.includes("'" + host + "/22/' + banner.key"));
  assert.ok(slot.includes("event.blockedURI === '" + host + "'"));
  const config = read('next.config.ts');
  assert.doesNotMatch(config, /highperformanceformat|unsafe-eval/);
  assert.ok(!config.includes('bauval.org'));
  assert.doesNotMatch(slot, /highperformanceformat|invoke\.js|setInterval|document\.write|createElement\(['"]iframe/);
  assert.doesNotMatch(read('src/app/layout.tsx'), /adsbygoogle/);
  assert.doesNotMatch(slot, /IntersectionObserver|ad_slot_view|onNoticeReady|tag\.async = false/);
  assert.match(slot, /width >= desktop\.width \? desktop : mobile/);
  assert.match(slot, /available >= mobile\.width/);
  assert.match(slot, /width: 320/);
  assert.ok(slot.indexOf('root.appendChild(options)') < slot.indexOf('root.appendChild(tag)'));
  assert.ok(slot.includes('window.atOptions = '));
  assert.ok(slot.includes('frame_timeout'));
  assert.ok(slot.includes('ad_frame_load_event'));
  for (const state of ['ad_slot_eligible', 'ad_slot_script_loaded', 'script_error', 'no_frame', 'script_timeout']) {
    assert.ok(slot.includes(state));
  }
});

test('only exact banner paths omit script restrictions, with other CSP directives intact', async (t) => {
  const dir = fileURLToPath(new URL('../', import.meta.url));
  const nextConfigPath = fileURLToPath(new URL('../next.config.ts', import.meta.url));
  const { default: config } = await transpileConfig({ nextConfigPath, dir });
  const previous = process.env.NEXT_PUBLIC_BUILD_ENV;
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_BUILD_ENV;
    else process.env.NEXT_PUBLIC_BUILD_ENV = previous;
  });
  process.env.NEXT_PUBLIC_BUILD_ENV = 'production';
  const rules = (await config.headers()).filter(r => r.headers.some(h => h.key === 'Content-Security-Policy'));
  assert.equal(rules[0].source, '/:path*');
  const strict = rules[0].headers[0].value;
  assert.match(strict, /^script-src 'self'/);
  assert.doesNotMatch(strict, /unsafe-eval|highperformanceformat/);
  const shared = strict.slice(strict.indexOf('; ') + 2);
  assert.match(shared, /^connect-src .*; frame-src /);
  assert.doesNotMatch(shared, /script-src|default-src/);
  const paths = JSON.parse(read('src/config/banner-pages.json'));
  assert.deepEqual(rules.slice(1).map(r => r.source), paths);
  for (const rule of rules.slice(1)) {
    assert.match(rule.source, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);
    assert.equal(rule.headers[0].value, shared);
  }
  for (const path of ['/account', '/admin/feedback', '/upgrade', '/billing/return', '/login', '/settings',
    '/auth/callback', '/api/me', '/stats', '/pro-beta', '/play/flicking', '/guides/cs2practice', '/tools']) {
    assert.ok(!paths.includes(path), path);
  }
  process.env.NEXT_PUBLIC_BUILD_ENV = 'preview';
  assert.equal((await config.headers()).some(r => r.headers.some(h => h.key === 'Content-Security-Policy')), false);
});

test('banner path inventory covers current page components and generated slugs', async () => {
  const { getAllGuideSlugs } = await import('../src/data/guides.ts');
  const { getAllPlayerSlugs } = await import('../src/data/pro-players.ts');
  const app = new URL('../src/app/', import.meta.url);
  const expected = new Set();
  for (const file of readdirSync(app, { recursive: true })) {
    const page = file.replaceAll('\\', '/');
    if (!/(^|\/)page\.tsx$/.test(page) || page.includes('[')) continue;
    const path = '/' + page.slice(0, -8).replace(/\/$/, '');
    if (path.startsWith('/commands') || /<(?:HomeClient|AdsterraAdSlot|ToolPageShell|WarmupClient|PlayClient|ProPlayersContent|CrosshairGeneratorClient|SensitivityConverterClient)\b/.test(read('src/app/' + page))) expected.add(path);
  }
  for (const slug of getAllGuideSlugs()) {
    if (!existsSync(new URL('guides/' + slug + '/page.tsx', app))) expected.add('/guides/' + slug);
  }
  for (const slug of getAllPlayerSlugs()) expected.add('/pro/' + slug);
  assert.deepEqual(JSON.parse(read('src/config/banner-pages.json')), [...expected].sort());
});

test('permission, host and entitlement checks precede a banner', () => {
  for (const guard of ['!loaded', 'unavailable', 'isPro', "choice === 'denied'", "choice === 'gpc'", "choice === 'ask'", 'https://www.cs2practice.com', 'window.top !== window', 'NEXT_PUBLIC_ADSTERRA_PAUSED']) {
    assert.ok(slot.includes(guard), guard);
  }
  assert.ok(read('src/app/cookies/page.tsx').includes('<AdChoice settings'));
});

test('the only warm-up slot is inside the finished result', () => {
  const warmup = read('src/components/play/WarmupClient.tsx');
  const [before, after] = warmup.split('if (isFinished) {');
  assert.doesNotMatch(before, /<AdsterraAdSlot/);
  assert.equal(after.match(/<AdsterraAdSlot/g)?.length, 1);
  assert.ok(after.indexOf('<AdsterraAdSlot') < after.indexOf('<GameCanvas'));
  assert.doesNotMatch(read('src/components/game/GameCanvas.tsx'), /AdsterraAdSlot/);
});

test('server account check is independent of browser Supabase build settings', () => {
  const source = read('src/lib/entitlements/context.tsx');
  assert.doesNotMatch(source, /isSupabaseConfigured|NEXT_PUBLIC_SUPABASE|supabase\/client/);
  assert.ok(source.includes("fetch('/api/me', { cache: 'no-store' })"));
  assert.ok(source.includes("typeof data.signedIn !== 'boolean'"));
  assert.ok(source.includes("!['ask', 'off', 'notice'].includes(data.adMode)"));
  assert.match(source, /unavailable: true/);
  assert.ok(slot.includes("adMode === 'off'"));
});

test('GA4 records a single canonical view separately from replay and ads', async () => {
  const { pageDetails, isPublicPath } = await import('../src/lib/measurement.ts');
  assert.deepEqual(pageDetails('/play', '?utm_source=bing&email=private#hash', 'https://example.org/?token=private'), {
    page_location: 'https://www.cs2practice.com/play', page_referrer: 'https://example.org', campaign_source: 'bing'
  });
  assert.equal(pageDetails('/', '?utm_source=me%40secret.com', '').campaign_source, undefined);
  for (const path of ['/admin/feedback', '/account', '/auth/callback', '/upgrade', '/billing', '/login']) {
    assert.equal(isPublicPath(path), false);
  }
  const ga = read('src/components/analytics/AnalyticsTags.tsx');
  assert.ok(ga.indexOf('send_page_view: false') < ga.indexOf("gtag('js'"));
  assert.ok(ga.includes('previous.current !== path'));
  assert.ok(ga.includes('recording && publicPage'));
  assert.ok(!ga.includes('user_id:'));
  assert.ok(!read('src/components/ads/AdChoice.tsx').includes('MeasurementSettings'));
});

test('only settings can request permission and local promotion is distinct from paid delivery', () => {
  const choices = read('src/components/ads/AdChoice.tsx');
  assert.doesNotMatch(choices, /createPortal|ad_prompt_|fixed bottom/);
  assert.match(choices, /if \(!settings\) return/);
  assert.match(choices, /href="\/cookies#ads"/);
  const house = slot.split('function HousePromotion')[1].split('function Banner')[0];
  assert.match(house, /house_promo_render/);
  assert.match(house, /href="\/upgrade"/);
  assert.doesNotMatch(house, /https:|ad_slot_|localStorage|document\.cookie|<script/);
});
