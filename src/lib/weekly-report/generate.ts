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

export function buildLocalPlan(weakMode: string | null, locale: 'en' | 'zh' = 'en'): WeeklyPlanDay[] {
  if (locale === 'zh') {
    const label: Record<string, string> = { gridshot: 'Gridshot 点击', tracking: 'Tracking 跟枪', flicking: 'Flicking 甩枪' };
    const weak = (weakMode && label[weakMode]) || 'Flicking 甩枪';
    return [
      { focus: `${weak}专项`, drills: `完成 2 轮 ${weak}，先保证准确率，再提高速度` },
      { focus: '完整热身', drills: '完成 5 分钟热身：Gridshot + Tracking + Flicking' },
      { focus: `${weak}稳定性`, drills: `完成 2 轮 ${weak}，前半程放慢，后半程再提速` },
      { focus: '轻量恢复', drills: '完成 90 秒快速热身，避免疲劳训练' },
      { focus: `${weak}与跟枪`, drills: `1 轮 ${weak} + 2 轮 Tracking` },
      { focus: '完整热身', drills: '完成 5 分钟 CS2 热身，保持相同灵敏度' },
      { focus: '周基准测试', drills: '每种模式各 1 轮，与本周最佳成绩对比' },
    ].map((item, index) => ({ day: index + 1, ...item }));
  }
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

export function buildLocalWeeklyReport(m: WeeklyMetrics, locale: 'en' | 'zh' = 'en'): WeeklyReportContent {
  if (locale === 'zh') {
    const modeLabel: Record<string, string> = { gridshot: 'Gridshot 点击', tracking: 'Tracking 跟枪', flicking: 'Flicking 甩枪' };
    const weak = m.weakestMode ? modeLabel[m.weakestMode] ?? m.weakestMode : 'Flicking 甩枪';
    const trend = m.accuracyTrend === 'up' ? '准确率呈上升趋势' : m.accuracyTrend === 'down' ? '后半周准确率有所下降' : m.accuracyTrend === 'flat' ? '准确率整体稳定' : '目前数据还不足以判断趋势';
    return {
      source: 'local',
      summary: `本周你在 ${m.activeDays} 天内完成了 ${m.totalRuns} 次训练。其中 ${m.comparisonRunCount} 次属于同一可比口径，平均准确率为 ${m.overallAvgAccuracy}%。${trend}。`,
      weakFocus: `当前最需要优先改善的是 ${weak}。下一周先稳定准确率和动作控制，再追求更高分数。`,
      nextWeekPlan: buildLocalPlan(m.weakestMode, locale),
    };
  }
  const weak = m.weakestMode ? MODE_LABEL[m.weakestMode] ?? m.weakestMode : 'Flicking';
  const trendText =
    m.accuracyTrend === 'up'
      ? 'your accuracy trended up this week'
      : m.accuracyTrend === 'down'
      ? 'your accuracy dipped a little this week'
      : m.accuracyTrend === 'flat'
      ? 'your accuracy held steady'
      : 'there is not enough data yet to read a clear trend';

  const summary = `You logged ${m.totalRuns} runs across ${m.activeDays} day(s) this week. ${m.comparisonRunCount} run(s) shared one comparison contract and averaged ${m.overallAvgAccuracy}% accuracy. Within that cohort, ${trendText}.`;
  const weakFocus = `Your weakest area this week was ${weak}. Prioritise it in your next warm-ups before chasing score.`;

  return {
    source: 'local',
    summary,
    weakFocus,
    nextWeekPlan: buildLocalPlan(m.weakestMode),
  };
}

export function buildWeeklyReportPrompt(m: WeeklyMetrics, locale: 'en' | 'zh' = 'en'): string {
  return [
    'You are an AI aim-training coach for a browser-based CS2-style aim trainer.',
    'Write a short, honest weekly progress report and a 7-day next-week warm-up plan, based ONLY on the metrics provided.',
    'Do not claim to know the user real CS2 rank, match performance, or in-game skill. Base everything on the drill metrics.',
    `Write all user-facing text in ${locale === 'zh' ? 'Simplified Chinese' : 'English'}.`,
    'Only describe performance change inside the comparable cohort represented by comparisonRunCount. Do not mix modes, settings, input modes, engine versions, or scoring versions.',
    'Only recommend Gridshot, Tracking, Flicking, the 90-second warm-up, or the 5-minute warm-up. Never invent drills or unsupported settings.',
    'Return STRICT JSON with keys: summary (3-5 specific sentences with evidence), weakFocus (identify the weakest measured signal, explain why it matters, and give one measurable target), nextWeekPlan (array of exactly 7 objects, each { day: number 1-7, focus: string, drills: string }).',
    '',
    JSON.stringify(m, null, 2),
  ].join('\n');
}
