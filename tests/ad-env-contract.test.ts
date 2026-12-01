import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('every NEXT_PUBLIC_* variable the ad code reads is documented in .dev.vars.example', () => {
  const referenced = new Set<string>();
  for (const file of ['src/components/ads/AdsterraAdSlot.tsx', 'src/app/layout.tsx']) {
    for (const m of source(file).matchAll(/process\.env\.(NEXT_PUBLIC_[A-Z0-9_]+)/g)) {
      referenced.add(m[1]);
    }
  }
  assert.ok(referenced.size >= 9, `expected the ad env surface to be non-trivial, saw ${[...referenced]}`);
  const example = source('.dev.vars.example');
  for (const name of referenced) {
    assert.match(example, new RegExp(`^${name}=`, 'm'), `${name} missing from .dev.vars.example`);
  }
});

test('Adsterra desktop/mobile banner values are documented and well-formed', () => {
  const doc = source('docs/adsterra-setup.md');
  for (const slot of ['DESKTOP', 'MOBILE']) {
    const src = new RegExp(`^NEXT_PUBLIC_ADSTERRA_${slot}_BANNER_SRC=(\\S+)`, 'm').exec(doc)?.[1];
    const key = new RegExp(`^NEXT_PUBLIC_ADSTERRA_${slot}_BANNER_KEY=(\\S+)`, 'm').exec(doc)?.[1];
    assert.match(src ?? '', /^https?:\/\//, `${slot} banner src must be a URL`);
    assert.match(key ?? '', /^[a-f0-9]{32}$/, `${slot} banner key must be a 32-hex zone id`);
  }
});

test('the build-time public env check exists and is wired into npm scripts', () => {
  const script = source('scripts/check-public-env.mjs');
  assert.match(script, /\.env\.production/);
  assert.match(script, /NEXT_PUBLIC_/);
  const pkg = source('package.json');
  assert.match(pkg, /"check:public-env": "node scripts\/check-public-env\.mjs"/);
  assert.match(pkg, /"deploy": "node scripts\/check-public-env\.mjs && opennextjs-cloudflare build/);
});
