import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Microsoft Clarity loads through next/script only when a valid project id is configured', () => {
  const component = source('src/components/ClarityAnalytics.tsx');
  assert.match(component, /process\.env\.NEXT_PUBLIC_CLARITY_PROJECT_ID/);
  assert.match(component, /if \(!isValidProjectId\(CLARITY_PROJECT_ID\)\)/);
  assert.match(component, /strategy="afterInteractive"/);
  assert.match(component, /https:\/\/www\.clarity\.ms\/tag/);
  assert.doesNotMatch(component, /zl0zxf6dfl/);
  const layout = source('src/app/layout.tsx');
  assert.match(layout, /import ClarityAnalytics from '@\/components\/ClarityAnalytics'/);
  assert.match(layout, /<ClarityAnalytics \/>/);
});

test('cookie and privacy policies disclose Microsoft Clarity', () => {
  const cookies = source('src/app/cookies/page.tsx');
  assert.match(cookies, /Microsoft Clarity/);
  assert.match(cookies, /_clck/);
  assert.match(cookies, /CLID/);
  assert.match(source('src/app/privacy/page.tsx'), /Microsoft Clarity/);
});
