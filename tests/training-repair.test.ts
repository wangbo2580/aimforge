import { sensitivityExperimentKey } from '../src/lib/sensitivity-coach.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localBaseline, recordedLifetime, selectBaseline } from '../src/lib/sync/free-baseline.ts';
import { AimEvidenceSampler, aimEvidenceCue } from '../src/lib/game/aim-evidence.ts';
import { rotateCamera } from '../src/lib/game/angular-aim.ts';
import { SCORING_VERSION } from '../src/lib/game/runtime.ts';
import { buildTrainingComparisonKey } from '../src/lib/training-comparison.ts';

const key = (dpi: number, version: string) => buildTrainingComparisonKey({
  trainingType: 'flicking', duration: 30, config: { duration: 30, targetSize: 'medium' },
  sensitivityProfile: { dpi }, sensitivityFactor: 0.02, scoringVersion: version, engineVersion: 'angular-v2',
});

test('v2 comparisons separate DPI and historical scoring rules', () => {
  assert.notEqual(key(400, SCORING_VERSION.flicking), key(800, SCORING_VERSION.flicking));
  assert.notEqual(key(400, SCORING_VERSION.flicking), key(400, 'flicking-v1'));
  assert.equal(key(400, 'flicking-v1'), key(800, 'flicking-v1'));
  assert.equal(recordedLifetime('flicking', null, 'angular-v2', 'flicking-v1', key(400, 'flicking-v1')), 2000);
  assert.equal(recordedLifetime('flicking', null, 'angular-v2', 'flicking-v2', key(400, 'flicking-v1')), null);
  assert.equal(recordedLifetime('flicking', 1750, 'angular-v2', 'flicking-v1', key(400, 'flicking-v1')), 1750);
});

const history = (['flicking', 'gridshot', 'tracking'] as const).flatMap((mode, index) =>
  [0, 86400, 86401, 86402, 86403, 86404].map((second, i) => ({
    timestamp: Date.UTC(2025, 4, 1) + second * 1000 + index,
    trainingType: mode, runValidity: i === 5 ? 'invalid' : 'valid', comparisonKey: mode,
    scoringVersion: SCORING_VERSION[mode], sensitivityProfile: { dpi: i === 3 ? 400 : 800 },
  })));

test('opt-in boundaries apply before upload and preserve the prior UTC day', () => {
  assert.equal(localBaseline(history, false).length, 3);
  const rows = localBaseline(history, true);
  assert.equal(rows.length, 9);
  for (const mode of Object.keys(SCORING_VERSION)) {
    const matches = rows.filter(r => r.trainingType === mode);
    assert.equal(matches.length, 3);
    assert.ok(matches.every(r => r.runValidity === 'valid' && r.sensitivityProfile.dpi === 800));
    assert.equal(new Set(matches.map(r => new Date(r.timestamp).getUTCDate())).size, 2);
  }
});

test('server selection is stable across duplicates and a later old device sync', () => {
  const input = history.map(run => ({
    training_type: run.trainingType, performed_at: new Date(run.timestamp).toISOString(),
    client_run_id: String(run.timestamp), run_validity: run.runValidity, comparison_key: run.comparisonKey,
    sensitivity_dpi: run.sensitivityProfile.dpi, scoring_version: run.scoringVersion,
  }));
  const old = { ...input[0], performed_at: '2025-05-04T10:00:00Z', scoring_version: 'flicking-v1', client_run_id: 'a' };
  const rows = selectBaseline([...input, old, { ...input[0] }]);
  assert.equal(rows.length, 9);
  assert.ok(!rows.includes(old));
  assert.deepEqual(selectBaseline(rows), rows);
});

test('large coalesced movements survive and non-finite input is ignored', () => {
  const camera = { yaw: 0, pitch: 0 };
  assert.equal(rotateCamera(camera, 1200, 0, 0.02).yaw, 24);
  assert.deepEqual(rotateCamera(camera, Infinity, 0, 0.02), camera);
});

test('a diagonal first miss cannot count as a hit or be corrected by a second click', () => {
  const sample = new AimEvidenceSampler();
  sample.begin({ yaw: 0, pitch: 0 }, { yaw: 10, pitch: 0 }, 1);
  sample.firstClick({ yaw: 10.7, pitch: 0.9 });
  sample.firstClick({ yaw: 10, pitch: 0 });
  assert.equal(sample.summary().samples, 1);
  assert.equal(sample.summary().lateral, 1);
  assert.equal(aimEvidenceCue([sample.summary()]).kind, 'insufficient');
  for (const count of [4, 6]) {
    assert.equal(aimEvidenceCue([{ ...sample.summary(), samples: 20, over: count,
      under: count, lateral: 1, centered: 19 - 2 * count }]).kind, 'mixed');
  }
});

test('warm-up shows a priced program link instead of prefilled feedback', () => {
  const source = readFileSync(new URL('../src/components/play/WarmupClient.tsx', import.meta.url), 'utf8');
  assert.ok(source.includes('href="/upgrade#personal-program"'));
  assert.ok(source.includes('program_priced_v2'));
  assert.ok(!source.includes('I want AI Coach Pro:'));
  assert.ok(source.includes('onNavigate={repeatFocus}'));
  assert.ok(source.includes('warmup_sensitivity_history_match'));
  assert.ok(!source.includes('sensitivity_test_complete'));
});

test('warm-up history matches require the same known DPI in v2', () => {
  const run = { trainingType: 'flicking', duration: 30, config: { targetSize: 'medium' },
    scoringVersion: SCORING_VERSION.flicking, engineVersion: 'angular-v2' };
  const forDpi = (dpi?: number) => sensitivityExperimentKey({
    ...run, sensitivityProfile: { dpi },
  } as Parameters<typeof sensitivityExperimentKey>[0]);
  assert.equal(forDpi(), null);
  assert.ok(forDpi(400));
  assert.notEqual(forDpi(400), forDpi(800));
});
