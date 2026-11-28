import test from 'node:test';
import assert from 'node:assert/strict';
import { isPlanActive } from '../src/lib/plan-status.ts';

const NOW = Date.parse('2026-11-28T12:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;

test('plan status: a pro row is active until its paid period ends', () => {
  assert.equal(isPlanActive('pro', new Date(NOW + DAY).toISOString(), NOW), true);
  assert.equal(isPlanActive('pro', new Date(NOW - DAY).toISOString(), NOW), false, 'lapsed pro is free');
  assert.equal(isPlanActive('pro', new Date(NOW).toISOString(), NOW), false, 'expiry at now is no longer active');
});

test('plan status: no expiry means lifetime pro; free rows never count; bad dates fail closed', () => {
  assert.equal(isPlanActive('pro', null, NOW), true);
  assert.equal(isPlanActive('pro', undefined, NOW), true);
  assert.equal(isPlanActive('free', null, NOW), false);
  assert.equal(isPlanActive(undefined, undefined, NOW), false);
  assert.equal(isPlanActive('pro', 'not-a-date', NOW), false);
});
