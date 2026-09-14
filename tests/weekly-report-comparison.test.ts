import assert from 'node:assert/strict';
import test from 'node:test';
import { computeWeeklyMetrics } from '../src/lib/weekly-report/aggregate.ts';
import { buildLocalWeeklyReport, buildLocalPlan, buildWeeklyReportPrompt } from '../src/lib/weekly-report/generate.ts';

test('weekly trend only uses the largest matching comparison cohort', () => {
  const start = new Date('2026-08-31T00:00:00.000Z');
  const end = new Date('2026-09-06T00:00:00.000Z');
  const metrics = computeWeeklyMetrics([
    { training_type: 'tracking', accuracy: 50, score: 100, avg_reaction_time: 0, comparison_key: 'tracking-a', performed_at: '2026-09-01T00:00:00.000Z' },
    { training_type: 'tracking', accuracy: 51, score: 101, avg_reaction_time: 0, comparison_key: 'tracking-a', performed_at: '2026-09-02T00:00:00.000Z' },
    { training_type: 'tracking', accuracy: 60, score: 102, avg_reaction_time: 0, comparison_key: 'tracking-a', performed_at: '2026-09-03T00:00:00.000Z' },
    { training_type: 'tracking', accuracy: 61, score: 103, avg_reaction_time: 0, comparison_key: 'tracking-a', performed_at: '2026-09-04T00:00:00.000Z' },
    { training_type: 'gridshot', accuracy: 99, score: 500, avg_reaction_time: 0, comparison_key: 'gridshot-b', performed_at: '2026-09-04T01:00:00.000Z' },
    { training_type: 'tracking', accuracy: 100, score: 999, avg_reaction_time: 0, comparison_key: null, performed_at: '2026-09-04T02:00:00.000Z' },
  ], start, end);

  assert.equal(metrics.totalRuns, 6);
  assert.equal(metrics.comparisonRunCount, 4);
  assert.equal(metrics.overallAvgAccuracy, 55.5);
  assert.equal(metrics.accuracyTrend, 'up');
  assert.equal(metrics.firstAccuracy, 50);
  assert.equal(metrics.latestAccuracy, 61);
  assert.equal(metrics.weakestMode, null);
  assert.match(buildLocalWeeklyReport(metrics).weakFocus, /cannot identify/);
  assert.match(buildLocalWeeklyReport(metrics, 'zh').weakFocus, /不能判断/);
  assert.match(buildWeeklyReportPrompt(metrics), /Do not choose one/);
});

test('missing weakness produces a baseline plan, not a default Flicking diagnosis', () => {
  for (const locale of ['en', 'zh'] as const) {
    const plan = buildLocalPlan(null, locale);
    assert.equal(plan.length, 7);
    assert.ok(plan.every(day => !day.focus.includes('Flicking')));
  }
});
