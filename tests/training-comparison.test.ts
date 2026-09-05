import assert from 'node:assert/strict';
import test from 'node:test';
import { areTrainingRunsComparable, buildTrainingComparisonKey } from '../src/lib/training-comparison.ts';

const tracking = {
  trainingType: 'tracking' as const,
  duration: 30,
  config: { duration: 30, targetSize: 'medium' as const, movePattern: 'strafe' as const, speed: 'medium' as const },
  inputMode: 'raw' as const,
  aimEngine: 'angular' as const,
  engineVersion: 'angular-v2',
  scoringVersion: 'tracking-v1',
  sensitivityFactor: 0.022,
};

test('comparison key changes when a material tracking setting changes', () => {
  const key = buildTrainingComparisonKey(tracking);
  assert.notEqual(key, buildTrainingComparisonKey({ ...tracking, duration: 60 }));
  assert.notEqual(key, buildTrainingComparisonKey({ ...tracking, inputMode: 'pointer-lock' }));
  assert.notEqual(key, buildTrainingComparisonKey({ ...tracking, engineVersion: 'angular-v3' }));
  assert.notEqual(key, buildTrainingComparisonKey({ ...tracking, sensitivityFactor: 0.021 }));
  assert.notEqual(key, buildTrainingComparisonKey({ ...tracking, config: { ...tracking.config, speed: 'fast' } }));
});

test('comparison key ignores settings that do not affect the selected mode', () => {
  const key = buildTrainingComparisonKey(tracking);
  assert.equal(key, buildTrainingComparisonKey({
    ...tracking,
    config: { ...tracking.config, targetCount: 9, targetDistance: 'far' },
  }));
});

test('legacy cloud rows without a saved contract are not treated as comparable', () => {
  assert.equal(areTrainingRunsComparable(tracking, {
    trainingType: 'tracking',
    duration: 30,
  }), false);
});

test('runs with the same explicit contract are comparable', () => {
  const comparisonKey = buildTrainingComparisonKey(tracking);
  assert.equal(areTrainingRunsComparable(
    { ...tracking, comparisonKey },
    { ...tracking, comparisonKey },
  ), true);
});
