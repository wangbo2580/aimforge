import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Source-contract tests for the AdSense readiness fixes: Consent Mode ordering, the
// advertising disclosure on the legal pages, the removed Amazon affiliate placements,
// and the explanatory article on the three guided routine pages.
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const source = (path: string) => readFileSync(join(ROOT, path), 'utf8');

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(path);
  }
  return out;
}

// EEA (EU-27 plus Iceland, Liechtenstein, Norway), the UK and Switzerland.
const CONSENT_REQUIRED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'CH',
];

const DENIED_BY_DEFAULT = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'];

test('Google Analytics sets a regional then a global consent default before any config or event command', () => {
  const component = source('src/components/GoogleAnalytics.tsx');
  const regional = component.indexOf("gtag('consent', 'default', {");
  const global = component.indexOf("gtag('consent', 'default', {", regional + 1);
  assert.ok(regional >= 0 && global > regional, 'one regional default followed by one global default');
  assert.equal(component.indexOf("gtag('consent', 'default', {", global + 1), -1, 'no third consent default');

  // Order matters: a default that arrives after `config` or an event protects nothing.
  const jsCommand = component.indexOf("gtag('js', new Date())", global);
  assert.ok(jsCommand > global, 'consent defaults precede gtag(js)');
  assert.ok(component.indexOf("gtag('config', '${GA_ID}'") > jsCommand, 'config comes after the defaults');
  assert.ok(component.indexOf("gtag('event', item[0], item[1])") > jsCommand, 'events come after the defaults');

  const regionalBlock = component.slice(regional, global);
  const globalBlock = component.slice(global, jsCommand);
  for (const key of DENIED_BY_DEFAULT) {
    assert.match(regionalBlock, new RegExp(`${key}: 'denied'`), `regional default must deny ${key}`);
    assert.match(globalBlock, new RegExp(`${key}: 'granted'`), `global default must grant ${key}`);
  }
  assert.match(regionalBlock, /region: /, 'the denied default is scoped to a region list');
  assert.doesNotMatch(globalBlock, /region/, 'the granted default applies to everyone else');

  const list = /const CONSENT_REQUIRED_REGIONS = \[([\s\S]*?)\];/.exec(component)?.[1] ?? '';
  const codes = [...list.matchAll(/'([A-Z]{2})'/g)].map((match) => match[1]);
  assert.deepEqual([...codes].sort(), [...CONSENT_REQUIRED_REGIONS].sort());
});

test('nothing in src grants consent programmatically; only a CMP update may do that', () => {
  for (const file of walk(join(ROOT, 'src'))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /consent',\s*'update'/, file);
  }
});

test('privacy and cookie policies carry the Google advertising disclosure and opt-out links', () => {
  for (const path of ['src/app/privacy/page.tsx', 'src/app/cookies/page.tsx']) {
    const file = source(path);
    assert.match(
      file,
      /Third-party vendors, including\s+Google, use cookies to serve ads based on (?:a user&apos;s |your )prior visits to this website or other websites\./,
      path,
    );
    assert.match(file, /DoubleClick cookie/, path);
    assert.match(file, /adssettings\.google\.com/, path);
    assert.match(file, /aboutads\.info/, path);
    assert.doesNotMatch(file, /affiliate/i, path);
  }
  assert.match(source('src/app/cookies/page.tsx'), /Google Consent Mode/);
});

test('Amazon affiliate placements and helper code are gone', () => {
  assert.equal(existsSync(join(ROOT, 'src/components/tools/ToolAffiliateLink.tsx')), false);
  assert.equal(existsSync(join(ROOT, 'src/lib/amazon-affiliate.ts')), false);
  for (const file of walk(join(ROOT, 'src'))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /amazon/i, file);
  }
  assert.doesNotMatch(source('.dev.vars.example'), /AMAZON_TAG/);
  assert.doesNotMatch(source('scripts/check-public-env.mjs'), /AMAZON_TAG/);
});

test('guided routine pages render the explanatory article below the trainer', () => {
  const pages: Array<[string, string]> = [
    ['src/app/play/routines/spray-transfer/page.tsx', 'SPRAY_TRANSFER_ROUTINE_ID'],
    ['src/app/play/routines/awp-flick/page.tsx', 'AWP_FLICK_ROUTINE_ID'],
    ['src/app/play/routines/rifle-entry/page.tsx', 'RIFLE_ENTRY_ROUTINE_ID'],
  ];
  for (const [path, routineId] of pages) {
    const page = source(path);
    assert.match(page, /import RoutineExplainer from '@\/components\/play\/RoutineExplainer'/, path);
    assert.match(page, new RegExp(`<RoutineExplainer routineId={${routineId}} />`), path);
  }
  const explainer = source('src/components/play/RoutineExplainer.tsx');
  assert.match(
    explainer,
    /If raw input is unavailable, treat results as browser practice rather than a CS2 benchmark\./,
  );
});
