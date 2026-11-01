import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path: string) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');

test('homepage owns the aim trainer wording and keeps its canonical', () => {
  const page = source('app/page.tsx');
  assert.match(page, /CS2 Aim Trainer — Free Online Aim Practice \| CS2 Practice/);
  assert.match(page, /canonical: '\/'/);
  assert.match(source('components/HomeClient.tsx'), /CS2 workshop aim maps/);
  assert.match(source('components/HomeClient.tsx'), /href="\/maps\/aim-training"/);
  assert.doesNotMatch(source('app/pro/[slug]/page.tsx'), /aim trainer/i);
  assert.match(source('app/pro/[slug]/page.tsx'), /CS2 Sensitivity:/);
});

test('workshop map page stays on maps and links back to the trainer', () => {
  const page = source('app/maps/aim-training/page.tsx');
  assert.match(page, /CS2 Workshop Aim Maps/);
  assert.match(page, /canonical:'\/maps\/aim-training'/);
  assert.match(page, /href="\/"/);
  assert.match(page, /CS2 aim trainer/);
  assert.doesNotMatch(page, /<h1[^>]*>[^<]*aim trainer/i);
});

test('high-impression pages link to the homepage aim trainer', () => {
  const dot = source('app/crosshairs/dot/page.tsx');
  assert.match(dot, /href="\/"/);
  assert.match(dot, /free CS2 aim trainer/);
  assert.match(dot, /href="\/maps\/aim-training"/);
  assert.match(source('app/commands/bhop-console/page.tsx'), /href="\/"/);
  assert.match(source('app/commands/bhop-console/page.tsx'), /online aim practice/);
  assert.match(source('app/commands/esp-command-practice/page.tsx'), /CS2 aim trainer/);
  assert.match(source('app/pro/page.tsx'), /href="\/"/);
  assert.match(source('components/pages/ProPlayerDetailContent.tsx'), /free CS2 aim trainer/);
  assert.match(source('app/commands/bhop-console/page.tsx'), /Restore your own settings/);
});
