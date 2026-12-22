import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const slot = read('src/components/ads/AdsterraAdSlot.tsx');

test('legacy desktop banner URL matches the CSP and has no refresh or AdSense loader', () => {
  const host = 'https://www.highperformanceformat.com';
  const key = '990c69b703b175d4e350f1db4e92eb59';
  assert.ok(slot.includes("key: '" + key + "'"));
  assert.ok(slot.includes("'" + host + "/' + banner.key + '/invoke.js'"));
  assert.ok(slot.includes("event.blockedURI === '" + host + "'"));
  const config = read('next.config.ts');
  assert.ok(config.includes(host + '/' + key + '/invoke.js'));
  assert.ok(!config.includes('bauval.org'));
  assert.doesNotMatch(slot, /bauval|setInterval|document\.write|createElement\(['"]iframe/);
  assert.doesNotMatch(read('src/app/layout.tsx'), /adsbygoogle/);
  assert.match(slot, /near && width >= desktop.width/);
  assert.match(slot, /el.clientWidth >= desktop.width/);
  assert.doesNotMatch(slot, /width: 320|const mobile/);
  assert.match(slot, /if \(!claim\(\)\)/);
  for (const state of ['ad_slot_eligible', 'ad_slot_script_loaded', 'script_error', 'no_frame', 'script_timeout']) {
    assert.ok(slot.includes(state));
  }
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
