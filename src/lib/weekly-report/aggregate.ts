// 周报第 1 层：从云端训练记录算出结构化事实（不调 AI）。

export interface CloudRun {
  training_type: string | null;
  accuracy: number | null;
  score: number | null;
  avg_reaction_time: number | null;
  performed_at: string | null;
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
  let accSum = 0;
  let accCount = 0;

  for (const r of valid) {
    const mode = r.training_type ?? 'unknown';
    if (!byMode[mode]) byMode[mode] = { runs: 0, avgAccuracy: 0, bestScore: 0 };
    byMode[mode].runs += 1;
    if (typeof r.accuracy === 'number') {
      byMode[mode].avgAccuracy += r.accuracy;
      accSum += r.accuracy;
      accCount += 1;
    }
    if (typeof r.score === 'number') {
      byMode[mode].bestScore = Math.max(byMode[mode].bestScore, r.score);
    }
  }
  for (const m of Object.keys(byMode)) {
    byMode[m].avgAccuracy =
      byMode[m].runs > 0 ? +(byMode[m].avgAccuracy / byMode[m].runs).toFixed(1) : 0;
  }

  const overallAvgAccuracy = accCount > 0 ? +(accSum / accCount).toFixed(1) : 0;

  // 最弱模式：≥2 次训练里平均准确率最低
  let weakestMode: string | null = null;
  let lowest = Infinity;
  for (const [m, s] of Object.entries(byMode)) {
    if (s.runs >= 2 && s.avgAccuracy < lowest) {
      lowest = s.avgAccuracy;
      weakestMode = m;
    }
  }

  // 趋势：本周前半 vs 后半的准确率
  let accuracyTrend: WeeklyMetrics['accuracyTrend'] = 'insufficient';
  const withAcc = valid
    .filter((r) => typeof r.accuracy === 'number')
    .sort((a, b) => (a.performed_at as string).localeCompare(b.performed_at as string));
  if (withAcc.length >= 4) {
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
  };
}
