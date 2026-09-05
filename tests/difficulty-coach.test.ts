import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCoachDecision } from '../src/lib/coach-decision.ts';
import {
  getDifficultyPreset,
  getSingleStepChallenge,
  parseTrainingSpeed,
  resolveTrainingConfigForMode,
} from '../src/lib/training-difficulty.ts';
import { evaluateRunValidity } from '../src/lib/run-validity.ts';
import type { TrainingResult } from '../src/types/game.ts';

function trackingResult(accuracy: number, timestamp: number): TrainingResult {
  return {
    trainingType: 'tracking',
    score: Math.round(accuracy * 3),
    accuracy,
    avgReactionTime: 0,
    bestReactionTime: 0,
    totalTargets: 1,
    hits: 20,
    misses: 2,
    trackingTime: accuracy * 300,
    totalActiveTime: 30_000,
    duration: 30,
    timestamp,
    config: { duration: 30, targetSize: 'medium', movePattern: 'strafe', speed: 'medium', difficultyLevel: 'standard' },
    inputMode: 'raw',
    runValidity: 'valid',
  };
}

test('challenge presets are materially harder in every mode', () => {
  assert.deepEqual(getDifficultyPreset('tracking', 'challenge'), {
    targetSize: 'micro', movePattern: 'random', speed: 'extreme', difficultyLevel: 'challenge',
  });
  assert.equal(getDifficultyPreset('gridshot', 'challenge').targetCount, 7);
  assert.equal(getDifficultyPreset('gridshot', 'challenge').targetLifetimeMs, 1100);
  assert.equal(getDifficultyPreset('flicking', 'challenge').targetDistance, 'extreme');
  assert.equal(getDifficultyPreset('flicking', 'challenge').targetLifetimeMs, 900);
});

test('Coach raises only one difficulty variable at a time', () => {
  assert.deepEqual(getSingleStepChallenge({ duration: 30, targetSize: 'medium', speed: 'medium' }, 'tracking'), {
    targetSize: 'small', difficultyLevel: 'custom',
  });
});

test('selected preset resolves to the active mode after navigation', () => {
  const trackingChallenge = {
    duration: 15,
    targetSize: 'micro' as const,
    movePattern: 'random' as const,
    speed: 'extreme' as const,
    difficultyLevel: 'challenge' as const,
  };
  const gridshot = resolveTrainingConfigForMode(trackingChallenge, 'gridshot');
  assert.equal(gridshot.targetCount, 7);
  assert.equal(gridshot.targetLifetimeMs, 1100);
  const flicking = resolveTrainingConfigForMode(trackingChallenge, 'flicking');
  assert.equal(flicking.targetDistance, 'extreme');
  assert.equal(flicking.targetLifetimeMs, 900);
});

test('zero-engagement tracking is incomplete and cannot become a baseline', () => {
  assert.deepEqual(evaluateRunValidity({
    trainingType: 'tracking', duration: 30, hits: 0, clickMisses: 0, totalActiveTime: 0,
    inputMode: 'raw', frameCount: 1800, frameDeltaP95Ms: 17, framesOver50Ms: 0,
  }), { runValidity: 'incomplete', invalidReason: 'no_tracking_input' });
});

test('Coach waits for three stable comparable runs before increasing challenge', () => {
  const first = trackingResult(78, 1);
  const second = trackingResult(80, 2);
  const third = trackingResult(82, 3);
  assert.equal(buildCoachDecision(second, [first]).stage, 'baseline');
  const decision = buildCoachDecision(third, [first, second]);
  assert.equal(decision.stage, 'change');
  assert.deepEqual(decision.suggestedConfig, { targetSize: 'small', difficultyLevel: 'custom' });
});

test('Coach reduces one variable after two consecutive regressions', () => {
  const first = { ...trackingResult(90, 1), score: 300 };
  const second = { ...trackingResult(89, 2), score: 250 };
  const third = { ...trackingResult(88, 3), score: 200 };
  const decision = buildCoachDecision(third, [first, second]);
  assert.equal(decision.stage, 'reduce');
  assert.equal(decision.reason, 'regression');
  assert.deepEqual(decision.suggestedConfig, { targetSize: 'large', difficultyLevel: 'custom' });
});

test('Coach never promotes from low-confidence evidence', () => {
  const first = { ...trackingResult(88, 1), runValidity: 'low-confidence' as const, inputMode: 'browser-fallback' as const };
  const second = { ...trackingResult(90, 2), runValidity: 'low-confidence' as const, inputMode: 'browser-fallback' as const };
  const third = { ...trackingResult(92, 3), runValidity: 'low-confidence' as const, inputMode: 'browser-fallback' as const };
  const decision = buildCoachDecision(third, [first, second]);
  assert.equal(decision.stage, 'hold');
  assert.equal(decision.reason, 'low-confidence');
  assert.equal(decision.suggestedConfig, null);
});

test('cloud hydration accepts the extreme Tracking speed', () => {
  assert.equal(parseTrainingSpeed('extreme'), 'extreme');
  assert.equal(parseTrainingSpeed('impossible'), undefined);
});
