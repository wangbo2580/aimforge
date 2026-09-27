import type { BaselineRun } from './baseline';
import { areTrainingRunsComparable } from './training-comparison.ts';

export interface TrainingDaySummary {
  dayCount: number;
  latestDayKey: string | null;
  latestTimestamp: number | null;
  daysSinceFirst: number;
  daysSincePrevious: number | null;
}

function validTimestamp(timestamp: number) {
  return Number.isFinite(timestamp) && timestamp > 0;
}

export function getLocalTrainingDayKey(timestamp: number): string | null {
  if (!validTimestamp(timestamp)) return null;

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function localDayStart(timestamp: number) {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function summarizeTrainingDays(runs: BaselineRun[]): TrainingDaySummary {
  const timestampsByDay = new Map<string, number>();

  for (const run of runs) {
    const dayKey = getLocalTrainingDayKey(run.timestamp);
    if (!dayKey) continue;
    const current = timestampsByDay.get(dayKey);
    if (current === undefined || run.timestamp > current) {
      timestampsByDay.set(dayKey, run.timestamp);
    }
  }

  const days = [...timestampsByDay.entries()]
    .map(([key, timestamp]) => ({ key, timestamp, start: localDayStart(timestamp) }))
    .sort((a, b) => a.start - b.start);
  const latest = days.at(-1) ?? null;
  const previous = days.at(-2) ?? null;
  const first = days[0] ?? null;

  return {
    dayCount: days.length,
    latestDayKey: latest?.key ?? null,
    latestTimestamp: latest?.timestamp ?? null,
    daysSinceFirst: latest && first
      ? Math.round((latest.start - first.start) / 86_400_000)
      : 0,
    daysSincePrevious: latest && previous
      ? Math.round((latest.start - previous.start) / 86_400_000)
      : null,
  };
}

export function findPreviousDayComparableRun(
  runs: BaselineRun[],
): { latest: BaselineRun; previous: BaselineRun } | null {
  const ordered = runs
    .filter((run) => validTimestamp(run.timestamp))
    .sort((a, b) => b.timestamp - a.timestamp);
  const latest = ordered[0];
  const latestDay = latest ? getLocalTrainingDayKey(latest.timestamp) : null;
  if (!latest || !latestDay) return null;

  const previous = ordered.find(
    (run) =>
      latest.runValidity === 'valid' && run.runValidity === 'valid'
      &&
      areTrainingRunsComparable(run, latest)
      && getLocalTrainingDayKey(run.timestamp) !== latestDay,
  );

  return previous ? { latest, previous } : null;
}
