// 周报第 1 层：从云端训练记录算出结构化事实（不调 AI）。

export interface CloudRun {
  training_type: string | null;
  accuracy: number | null;
  score: number | null;
  avg_reaction_time: number | null;
  performed_at: string | null;
  comparison_key: string | null;
}

export interface ModeStat {
  runs: number;
  avgAccuracy: number;
  bestScore: number;
}

export interface WeeklyMetrics {
  weekStart: string;
  weekEnd: string;
  totalRuns: number;
  activeDays: number;
  overallAvgAccuracy: number;
  bestAccuracy: number;
  firstAccuracy: number | null;
  latestAccuracy: number | null;
  accuracyDelta: number | null;
  byMode: Record<string, ModeStat>;
  weakestMode: string | null;
  accuracyTrend: 'up' | 'down' | 'flat' | 'insufficient';
  comparisonRunCount: number;
}

// 本周一（UTC）
export function getWeekStartUTC(now = new Date()): Date {
  const day = now.getUTCDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diff));
}

function avg(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

export function computeWeeklyMetrics(
  runs: CloudRun[],
  weekStart: Date,
  weekEnd: Date
): WeeklyMetrics {
  const valid = runs.filter((r) => r.performed_at);
  const days = new Set(valid.map((r) => (r.performed_at as string).slice(0, 10)));

  const byMode: Record<string, ModeStat> = {};
  const comparableGroups = new Map<string, CloudRun[]>();

  for (const r of valid) {
    const mode = r.training_type ?? 'unknown';
    if (!r.comparison_key) continue;
    const groupKey = `${mode}:${r.comparison_key}`;
    comparableGroups.set(groupKey, [...(comparableGroups.get(groupKey) ?? []), r]);
  }

  for (const [mode] of Object.entries(
    Object.fromEntries(valid.map((run) => [run.training_type ?? 'unknown', true]))
  )) {
    const groups = [...comparableGroups.entries()]
      .filter(([key]) => key.startsWith(`${mode}:`))
      .map(([, group]) => group)
      .sort((a, b) => b.length - a.length);
    const group = groups[0] ?? [];
    const accuracies = group.flatMap((run) => typeof run.accuracy === 'number' ? [run.accuracy] : []);
    const scores = group.flatMap((run) => typeof run.score === 'number' ? [run.score] : []);
    byMode[mode] = {
      runs: group.length,
      avgAccuracy: accuracies.length ? +avg(accuracies).toFixed(1) : 0,
      bestScore: scores.length ? Math.max(...scores) : 0,
    };
  }

  const largestComparableGroup = [...comparableGroups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  const comparableAccuracies = largestComparableGroup.flatMap((run) => typeof run.accuracy === 'number' ? [run.accuracy] : []);
  const overallAvgAccuracy = comparableAccuracies.length ? +avg(comparableAccuracies).toFixed(1) : 0;

  // Accuracy has different meanings across modes. Without validated,
  // mode-specific benchmarks, these aggregates cannot identify a weakest mode.
  const weakestMode: string | null = null;

  // 趋势：本周前半 vs 后半的准确率
  let accuracyTrend: WeeklyMetrics['accuracyTrend'] = 'insufficient';
  const withAcc = largestComparableGroup
    .filter((r) => typeof r.accuracy === 'number')
    .sort((a, b) => (a.performed_at as string).localeCompare(b.performed_at as string));
  if (withAcc.length >= 4 && new Set(withAcc.map((r) => r.performed_at!.slice(0, 10))).size >= 2) {
    const mid = Math.floor(withAcc.length / 2);
    const firstAvg = avg(withAcc.slice(0, mid).map((r) => r.accuracy as number));
    const lastAvg = avg(withAcc.slice(mid).map((r) => r.accuracy as number));
    accuracyTrend =
      lastAvg - firstAvg >= 3 ? 'up' : firstAvg - lastAvg >= 3 ? 'down' : 'flat';
  }
  const firstAccuracy = withAcc.length ? withAcc[0].accuracy as number : null;
  const latestAccuracy = withAcc.length ? withAcc.at(-1)!.accuracy as number : null;
  const accuracyDelta = firstAccuracy !== null && latestAccuracy !== null
    ? +(latestAccuracy - firstAccuracy).toFixed(1)
    : null;

  return {
    weekStart: weekStart.toISOString().slice(0, 10),
    weekEnd: weekEnd.toISOString().slice(0, 10),
    totalRuns: valid.length,
    activeDays: days.size,
    overallAvgAccuracy,
    bestAccuracy: withAcc.length ? +Math.max(...withAcc.map((run) => run.accuracy as number)).toFixed(1) : 0,
    firstAccuracy,
    latestAccuracy,
    accuracyDelta,
    byMode,
    weakestMode,
    accuracyTrend,
    comparisonRunCount: largestComparableGroup.length,
  };
}
