import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const slot = read('src/components/ads/AdsterraAdSlot.tsx');

test('approved banner host, no AdSense auto loader or timer refresh', () => {
  for (const source of [slot, read('next.config.ts')]) assert.ok(source.includes('https://bauval.org/22/'));
  assert.doesNotMatch(slot, /highperformanceformat|setInterval|document\.write|createElement\(['"]iframe/);
  assert.doesNotMatch(read('src/app/layout.tsx'), /adsbygoogle/);
  assert.match(slot, /width >= 728 \? desktop : mobile/);
  assert.match(slot, /width >= 320/);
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
