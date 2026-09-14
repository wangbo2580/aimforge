import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('plant guidance does not reintroduce multi-action recipes or sanction guarantees', () => {
  const english = source('app/commands/plant-bomb-bind/page.tsx');
  const chinese = source('components/commands/ChineseCommandGuide.tsx');
  assert.doesNotMatch(english, /alias ["']\+plant|\+use; -attack|will not get you|safer alias/);
  assert.doesNotMatch(chinese, /use weapon_c4; \+attack/);
  assert.match(english, /not an automatic plant sequence/);
});
test('practice protocol describes separate measurement denominators and limitations', () => {
  const method = source('components/training/PracticeMethod.tsx');
  assert.match(method, /on-target time divided by time holding/);
  assert.match(method, /click accuracy excludes targets/);
  assert.match(method, /not a diagnosis/);
  assert.match(method, /does not reproduce CS2 recoil/);
});
test('both dedicated trainers expose the protocol and an accessible settings toggle', () => {
  for (const mode of ['Flicking', 'Tracking']) {
    const page = source(`components/play/${mode}Client.tsx`);
    assert.match(page, /<PracticeMethod mode=/);
    assert.match(page, /aria-expanded=\{showSettings\}/);
    assert.match(page, /md:static md:shrink-0/);
  }
});
