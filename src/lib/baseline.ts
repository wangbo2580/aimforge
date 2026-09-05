import type { TrainingResult, TrainingType } from '@/types/game';
import { areTrainingRunsComparable } from '@/lib/training-comparison';

export interface BaselineRun {
  trainingType: TrainingResult['trainingType'];
  score: number;
  accuracy: number;
  timestamp: number;
  duration?: TrainingResult['duration'];
  config?: TrainingResult['config'];
  inputMode?: TrainingResult['inputMode'];
  aimEngine?: TrainingResult['aimEngine'];
  engineVersion?: TrainingResult['engineVersion'];
  scoringVersion?: TrainingResult['scoringVersion'];
  comparisonKey?: TrainingResult['comparisonKey'];
  sensitivityFactor?: TrainingResult['sensitivityFactor'];
  runValidity?: TrainingResult['runValidity'];
}

export interface BaselineSnapshot {
  mode: TrainingType;
  sessionCount: number;
  latestScore: number;
  latestAccuracy: number;
  comparisonScore: number | null;
  scoreDelta: number | null;
}

export function mergeBaselineRuns(...groups: BaselineRun[][]) {
  const byTimestamp = new Map<number, BaselineRun>();
  groups.flat().forEach((run) => {
    const existing = byTimestamp.get(run.timestamp);
    if (!existing || (!existing.config && run.config)) byTimestamp.set(run.timestamp, run);
  });
  return [...byTimestamp.values()].sort((a, b) => b.timestamp - a.timestamp);
}

export function buildBaselineSnapshot(history: BaselineRun[]): BaselineSnapshot | null {
  const latest = history[0];
  if (!latest) return null;

  const comparable = history
    .filter((run) => areTrainingRunsComparable(run, latest))
    .slice(0, 3);
  const previous = comparable.slice(1);
  const comparisonScore = previous.length > 0
    ? Math.round(previous.reduce((sum, run) => sum + run.score, 0) / previous.length)
    : null;

  return {
    mode: latest.trainingType,
    sessionCount: comparable.length,
    latestScore: latest.score,
    latestAccuracy: latest.accuracy,
    comparisonScore,
    scoreDelta: comparisonScore === null ? null : latest.score - comparisonScore,
  };
}

export function baselineModeLabel(mode: TrainingType, locale: 'en' | 'zh') {
  const labels = {
    gridshot: { en: 'Gridshot', zh: 'Gridshot 点击' },
    tracking: { en: 'Tracking', zh: 'Tracking 跟枪' },
    flicking: { en: 'Flicking', zh: 'Flicking 定位' },
  };
  return labels[mode][locale];
}
