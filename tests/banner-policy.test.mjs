import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transpileConfig } from 'next/dist/build/next-config-ts/transpile-config.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const slot = read('src/components/ads/NativeAdSlot.tsx');

test('only the direct 728x90 placement is shipped, without assignment or fallback', () => {
  assert.doesNotMatch(slot, /464eea82695f320eca005cd55dce7249|native_banner|ad_native_|33167588|cs2_direct_display|sessionStorage|Math\.random|bauval\.org\/21\//);
  assert.equal(slot.match(/https:\/\/bauval\.org\/\d+\//g)?.length, 1);
  assert.ok(slot.includes("event.blockedURI === 'https://bauval.org'"));
  assert.ok(slot.includes("tag.setAttribute('data-cfasync', 'false')"));
  assert.ok(slot.includes("tag.fetchPriority = 'high'"));
  assert.ok(slot.includes('tag.async = false'));
  assert.ok(slot.indexOf('root.appendChild(target)') < slot.indexOf('target.appendChild(tag)'));
  assert.doesNotMatch(slot, /srcdoc|<iframe|bauval\.org\/14|highperformanceformat|setInterval|document\.write|createElement\(['"]iframe/);
  assert.doesNotMatch(read('src/app/layout.tsx'), /adsbygoogle/);
  const configSource = read('next.config.ts');
  assert.equal(configSource.match(/'wasm-unsafe-eval'/g)?.length, 1);
  assert.doesNotMatch(configSource.replace("'wasm-unsafe-eval'", ''), /highperformanceformat|unsafe-eval|bauval\.org/);
  for (const event of ['ad_slot_eligible', 'ad_slot_script_loaded', 'script_error', 'no_content', 'script_timeout', 'ad_leaderboard_content']) {
    assert.ok(slot.includes(event));
  }
});

test('ad disclosures identify the parties without public brand mentions or links', () => {
  for (const file of ['src/app/cookies/page.tsx','src/app/privacy/page.tsx','src/components/ads/AdChoice.tsx']) {
    const copy = read(file);
    assert.doesNotMatch(copy, /adsterra/i);
    if (!file.endsWith('AdChoice.tsx')) {
      assert.match(copy, /Ad Market Limited and ADMEDIA LLC FZ/);
      assert.match(copy, /cross-site|across websites/);
    }
  }
  assert.match(read('next.config.ts'), /NEXT_PUBLIC_NATIVE_ADS_PAUSED: process.env.NEXT_PUBLIC_ADSTERRA_PAUSED/);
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
  const [replay] = rules.splice(1,1);
  assert.equal(replay.source,'/replay/review.js');
  assert.equal(replay.headers[0].value, "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'");
  assert.deepEqual(rules.slice(1).map(r => r.source), paths);
  for (const rule of rules.slice(1)) {
    assert.match(rule.source, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);
    assert.equal(rule.headers[0].value, shared);
  }
  for (const path of ['/account', '/admin/feedback', '/upgrade', '/billing/return', '/login', '/settings',
    '/auth/callback', '/api/me', '/stats', '/pro-beta', '/play/aim-assessment', '/guides/cs2practice', '/tools']) {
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
    if (path.startsWith('/play/') && /<(?:GridshotClient|TrackingClient|FlickingClient|GameCanvas)\b/.test(read('src/app/' + page))) {
      assert.ok(read('src/components/game/ResultScreen.tsx').includes("'" + path + "'"));
      expected.add(path);
    }
    if (path.startsWith('/commands') || /<(?:HomeClient|NativeAdSlot|ToolPageShell|WarmupClient|PlayClient|ProPlayersContent|CrosshairGeneratorClient|SensitivityConverterClient)\b/.test(read('src/app/' + page))) expected.add(path);
  }
  for (const slug of getAllGuideSlugs()) {
    if (!existsSync(new URL('guides/' + slug + '/page.tsx', app))) expected.add('/guides/' + slug);
  }
  for (const slug of getAllPlayerSlugs()) expected.add('/pro/' + slug);
  assert.deepEqual(JSON.parse(read('src/config/banner-pages.json')), [...expected].sort());
});

test('permission, host and entitlement checks precede a banner', () => {
  for (const guard of ['!loaded', 'unavailable', 'isPro', "choice === 'denied'", "choice === 'gpc'", "choice === 'ask'", 'https://www.cs2practice.com', 'window.top !== window', 'NEXT_PUBLIC_NATIVE_ADS_PAUSED']) {
    assert.ok(slot.includes(guard), guard);
  }
  assert.ok(read('src/app/cookies/page.tsx').includes('<AdChoice settings'));
});

test('the only warm-up slot is inside the finished result', () => {
  const warmup = read('src/components/play/WarmupClient.tsx');
  const [before, after] = warmup.split('if (isFinished) {');
  assert.doesNotMatch(before, /<NativeAdSlot/);
  assert.equal(after.match(/<NativeAdSlot/g)?.length, 1);
  assert.ok(after.indexOf('<NativeAdSlot') < after.indexOf('<GameCanvas'));
  assert.doesNotMatch(read('src/components/game/GameCanvas.tsx'), /NativeAdSlot/);
});

test('standalone results and all eligible pages allow just one direct placement', () => {
  const result = read('src/components/game/ResultScreen.tsx');
  assert.ok(result.indexOf('return <IncompleteResult') < result.indexOf('<NativeAdSlot'));
  assert.match(result, /!routineAction && standaloneResults.has\(path\)/);
  assert.equal(result.match(/<NativeAdSlot/g)?.length, 1);
  assert.doesNotMatch(slot, /SocialTrial|IsolatedUnit|adDocument|902f5bb16e797e6242f653c19ea8d4b7/i);
  assert.ok(!existsSync(new URL('../src/components/ads/AdExperiment.tsx', import.meta.url)));
  assert.match(slot, /width < minWidth/);
  assert.match(slot, /width >= minWidth/);
  assert.match(slot, /usedDocuments\.has\(document\)/);
  assert.match(slot, /publisher\.atOptions = options;\s+target\.appendChild\(tag\)/);
  assert.match(slot, /https:\/\/bauval\.org\/22\/990c69b703b175d4e350f1db4e92eb59/);
  assert.match(read('src/components/Providers.tsx'), /return path;/);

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

test('consent stays inline with equal choices and no house promotion', () => {
  const choices = read('src/components/ads/AdChoice.tsx');
  assert.doesNotMatch(choices, /createPortal|fixed bottom/);
  assert.match(choices, /if \(consent\) return/);
  assert.match(choices, /href="\/cookies#ads"/);
  assert.match(slot, /!allowed && !automatic/);
  assert.match(slot, /<AdChoice consent slotId/);
  assert.doesNotMatch(slot, /HousePromotion|house_promo_render|href="\/upgrade"/);
});
