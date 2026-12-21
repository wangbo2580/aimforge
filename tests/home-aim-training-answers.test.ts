import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(
  new URL('../src/components/home/HomeAimTrainingAnswers.tsx', import.meta.url),
  'utf8',
);

const sectionHeadings = [
  /CS2 aim training: the direct answer on what to practise and for how long/,
  /A 10-minute cs2 aim training routine, step by step/,
  /A measured example: the same routine, run twice/,
  /In-game map practice vs browser practice: what each one is for/,
  /How to tell you are actually progressing/,
  /cs2 aim training FAQ/,
  /Back to the trainer/,
];

test('home answers contain the seven required sections in order', () => {
  let cursor = 0;
  for (const heading of sectionHeadings) {
    const index = source.slice(cursor).search(heading);
    assert.notEqual(index, -1, `missing or out-of-order section: ${heading}`);
    cursor += index + 1;
  }
});

test('home answers link to all five practice modes', () => {
  assert.match(source, /<Link href=\{step\.href\}/);
  for (const href of [
    '/play/quick-warmup',
    '/play/tracking',
    '/play/flicking',
    '/play/gridshot',
    '/play/routines/spray-transfer',
  ]) {
    assert.ok(source.includes("href: '" + href + "'"), 'missing mode link ' + href);
  }
});

test('home answers naturally carry the seven keyword variants', () => {
  for (const keyword of [
    'aim training cs2',
    'cs2 aim trainer',
    'aim trainer cs2',
    'cs2 aim',
    'cs2 aim practice',
    'aim practice cs2',
    'cs2 aim train',
  ]) {
    assert.ok(
      source.toLowerCase().includes(keyword),
      `keyword variant missing from copy: ${keyword}`,
    );
  }
});
