// 周报第 2 层：把结构化事实变成解释 + 下周计划。AI 优先，本地回退。

import type { WeeklyMetrics } from './aggregate';

export interface WeeklyPlanDay {
  day: number;
  focus: string;
  drills: string;
}

export interface WeeklyReportContent {
  source: 'local' | 'ai';
  summary: string;
  weakFocus: string;
  nextWeekPlan: WeeklyPlanDay[];
  model?: string;
}

const MODE_LABEL: Record<string, string> = {
  gridshot: 'Gridshot (clicking)',
  tracking: 'Tracking',
  flicking: 'Flicking',
};

export function buildLocalPlan(weakMode: string | null): WeeklyPlanDay[] {
  const label: Record<string, string> = { gridshot: 'Gridshot', tracking: 'Tracking', flicking: 'Flicking' };
  const w = (weakMode && label[weakMode]) || 'Flicking';
  const template = [
    { focus: `${w} focus`, drills: `2x ${w}, accuracy-first pacing + 5-min warm-up` },
    { focus: 'Full warm-up', drills: '5-min CS2 warm-up (Gridshot + Tracking + Flicking)' },
    { focus: `${w} focus`, drills: `2x ${w}, slow the first half then push` },
    { focus: 'Light day', drills: '90-second quick warm-up' },
    { focus: `${w} + Tracking`, drills: `1x ${w} + 2x Tracking` },
    { focus: 'Full warm-up', drills: '5-min CS2 warm-up' },
    { focus: 'Benchmark day', drills: '1x each mode, compare vs last week' },
  ];
  return template.map((d, i) => ({ day: i + 1, ...d }));
}

export function buildLocalWeeklyReport(m: WeeklyMetrics): WeeklyReportContent {
  const weak = m.weakestMode ? MODE_LABEL[m.weakestMode] ?? m.weakestMode : 'Flicking';
  const trendText =
    m.accuracyTrend === 'up'
      ? 'your accuracy trended up this week'
      : m.accuracyTrend === 'down'
      ? 'your accuracy dipped a little this week'
      : m.accuracyTrend === 'flat'
      ? 'your accuracy held steady'
      : 'there is not enough data yet to read a clear trend';

  const summary = `You logged ${m.totalRuns} runs across ${m.activeDays} day(s) this week, averaging ${m.overallAvgAccuracy}% accuracy. Overall, ${trendText}.`;
  const weakFocus = `Your weakest area this week was ${weak}. Prioritise it in your next warm-ups before chasing score.`;

  return {
    source: 'local',
    summary,
    weakFocus,
    nextWeekPlan: buildLocalPlan(m.weakestMode),
  };
}

export function buildWeeklyReportPrompt(m: WeeklyMetrics): string {
  return [
    'You are an AI aim-training coach for a browser-based CS2-style aim trainer.',
    'Write a short, honest weekly progress report and a 7-day next-week warm-up plan, based ONLY on the metrics provided.',
    'Do not claim to know the user real CS2 rank, match performance, or in-game skill. Base everything on the drill metrics.',
    'Return STRICT JSON with keys: summary (2-4 sentences), weakFocus (1-2 sentences on the weakest area and how to fix it), nextWeekPlan (array of exactly 7 objects, each { day: number 1-7, focus: string, drills: string }).',
    '',
    JSON.stringify(m, null, 2),
  ].join('\n');
}
