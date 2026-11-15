import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

const IDENTITY = 'Operated by an individual based in China';

test('site footer carries the operator sentence and a pricing link to /upgrade', () => {
  const footer = source('src/components/layout/SiteFooter.tsx');
  const notice = source('src/components/layout/OperatorNotice.tsx');
  const layout = source('src/app/layout.tsx');
  assert.equal(notice.includes(IDENTITY), true);
  assert.match(footer, /OperatorNotice/);
  assert.match(footer, /href="\/upgrade"/);
  assert.match(footer, /footer_pricing/);
  assert.match(footer, /href="\/privacy"/);
  assert.match(footer, /href="\/terms"/);
  assert.match(footer, /href="\/refund"/);
  assert.match(footer, /href="\/contact"/);
  assert.match(footer, /not affiliated with Valve Corporation/);
  assert.match(layout, /<SiteFooter \/>/);
  assert.doesNotMatch(source('src/components/HomeClient.tsx'), /<footer/);
  assert.doesNotMatch(footer, /contact@cs2practice\.com/);
  assert.doesNotMatch(footer, /creem/i);
});

test('about, contact, and legal pages include the operator sentence', () => {
  for (const path of [
    'src/app/about/page.tsx',
    'src/app/contact/page.tsx',
    'src/app/privacy/page.tsx',
    'src/app/terms/page.tsx',
    'src/app/refund/page.tsx',
    'src/app/cookies/page.tsx',
  ]) {
    assert.match(source(path), /OperatorNotice/);
  }
});

test('upgrade canonical is itself and legal links stay next to paused checkout copy', () => {
  const page = source('src/app/upgrade/page.tsx');
  assert.match(page, /canonical: '\/upgrade'/);
  assert.match(page, /href="\/refund"/);
  assert.match(page, /href="\/terms"/);
  assert.match(page, /href="\/privacy"/);
  assert.match(page, /href="\/cookies"/);
  assert.match(page, /href="\/contact"/);
  assert.match(page, /Integration in progress/);
  assert.match(page, /接入中/);
  assert.match(page, /temporarily unavailable/);
  assert.match(page, /\$4\.99/);
  assert.match(page, /\$39\.99/);
  assert.match(page, /earlier PayPal purchase/);
  assert.doesNotMatch(page, /Payments are handled by PayPal/);
  assert.doesNotMatch(page, /creem/i);
  assert.match(source('src/app/sitemap.ts'), /\/upgrade/);
  assert.match(source('src/app/terms/page.tsx'), /already purchased through PayPal/);
  assert.match(source('src/app/privacy/page.tsx'), /does not currently start a new subscription/);
  assert.match(source('src/app/refund/page.tsx'), /purchased through PayPal/);
  assert.match(source('src/app/refund/page.tsx'), /temporarily unavailable/);
});
