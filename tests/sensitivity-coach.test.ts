import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSensitivityProfile,
  buildSensitivityRunComparisons,
  buildSensitivityVariant,
  countComparableSensitivityRuns,
  sensitivityBand,
  sensitivityExperimentKey,
} from '../src/lib/sensitivity-coach.ts';
import type { TrainingResult } from '../src/types/game.ts';

test('builds an immutable CS2 profile with eDPI and cm/360', () => {
  const profile = buildSensitivityProfile({
    game: 'cs2',
    sensitivity: 1.25,
    dpi: 800,
    mYaw: 0.022,
    calibrationMultiplier: 1,
  });

  assert.deepEqual(profile, {
    game: 'cs2',
    sensitivity: 1.25,
    dpi: 800,
    edpi: 1000,
    cm360: 41.6,
    calibrationMultiplier: 1,
  });
});

test('creates bounded five-percent variants without changing DPI or calibration', () => {
  const base = { game: 'cs2' as const, sensitivity: 2, dpi: 800, mYaw: 0.022, calibrationMultiplier: 0.97 };
  assert.deepEqual(buildSensitivityVariant(base, 'slower'), { ...base, sensitivity: 1.9 });
  assert.deepEqual(buildSensitivityVariant(base, 'faster'), { ...base, sensitivity: 2.1 });

  const custom = { game: 'custom' as const, sensitivity: 1, dpi: 800, cm360: 30, calibrationMultiplier: 1 };
  assert.equal(buildSensitivityVariant(custom, 'faster').cm360, 28.6);
  assert.equal(buildSensitivityVariant(custom, 'slower').cm360, 31.6);
});

test('labels sensitivity pace without claiming an optimum', () => {
  assert.equal(sensitivityBand(19.9), 'fast');
  assert.equal(sensitivityBand(20), 'balanced');
  assert.equal(sensitivityBand(40), 'balanced');
  assert.equal(sensitivityBand(40.1), 'controlled');
});

function run(overrides: Partial<TrainingResult> = {}): TrainingResult {
  return {
    trainingType: 'gridshot',
    score: 50,
    accuracy: 85,
    avgReactionTime: 0,
    bestReactionTime: 0,
    totalTargets: 60,
    hits: 50,
    misses: 10,
    duration: 30,
    timestamp: 1,
    config: { duration: 30, targetSize: 'medium', targetCount: 3, targetLifetimeMs: 3000 },
    inputMode: 'raw',
    aimEngine: 'angular',
    engineVersion: 'angular-v2',
    scoringVersion: 'gridshot-v2',
    sensitivityProfile: buildSensitivityProfile({
      game: 'cs2', dpi: 800, sensitivity: 2, mYaw: 0.022, calibrationMultiplier: 1,
    }),
    sensitivityFactor: 0.044,
    runValidity: 'valid',
    ...overrides,
  };
}

test('experiment contract ignores sensitivity but keeps all other material settings', () => {
  const base = run();
  assert.equal(
    sensitivityExperimentKey(base),
    sensitivityExperimentKey(run({ sensitivityFactor: 0.0418 })),
  );
  assert.notEqual(
    sensitivityExperimentKey(base),
    sensitivityExperimentKey(run({ config: { ...base.config, targetCount: 7 } })),
  );
  assert.notEqual(
    sensitivityExperimentKey(base),
    sensitivityExperimentKey(run({ inputMode: 'browser-fallback' })),
  );
});

test('counts only valid same-contract history for a sensitivity comparison', () => {
  const current = run({ timestamp: 10 });
  const history = [
    run({ timestamp: 1, sensitivityFactor: 0.0418 }),
    run({ timestamp: 2, sensitivityFactor: 0.0462, runValidity: 'low-confidence' }),
    run({ timestamp: 3, config: { ...current.config, targetCount: 7 } }),
  ];
  assert.equal(countComparableSensitivityRuns([current], history), 1);
});

test('compares accuracy and pace only against a valid different sensitivity', () => {
  const current = run({ timestamp: 10, hits: 54, accuracy: 90, sensitivityFactor: 0.0462 });
  const history = [run({ timestamp: 1, hits: 50, accuracy: 85, sensitivityFactor: 0.044 })];
  assert.deepEqual(buildSensitivityRunComparisons([current], history), [{
    mode: 'gridshot',
    accuracyDelta: 5,
    paceMetric: 'hits_per_second',
    paceDeltaPercent: 8,
  }]);
});
