import type { TrainingConfig, TrainingResult, TrainingType } from '../types/game';

export interface ComparableTrainingRun {
  trainingType: TrainingType;
  duration?: number;
  config?: TrainingConfig;
  inputMode?: TrainingResult['inputMode'] | 'unknown';
  aimEngine?: TrainingResult['aimEngine'];
  engineVersion?: string;
  scoringVersion?: string;
  sensitivityFactor?: number;
  sensitivityProfile?: Pick<NonNullable<TrainingResult['sensitivityProfile']>, 'dpi'>;
  comparisonKey?: string | null;
}

interface ComparisonInput extends ComparableTrainingRun {
  config: TrainingConfig;
  duration: number;
  engineVersion: string;
  scoringVersion: string;
}

export function buildTrainingComparisonKey(input: ComparisonInput): string {
  const base = [
    input.trainingType,
    `duration:${input.duration}`,
    `size:${input.config.targetSize}`,
    `input:${input.inputMode ?? 'unknown'}`,
    `aim:${input.aimEngine ?? 'unknown'}`,
    `engine:${input.engineVersion}`,
    `score:${input.scoringVersion}`,
    `sensitivity:${Number.isFinite(input.sensitivityFactor) ? Number(input.sensitivityFactor).toFixed(8) : 'unknown'}`,
  ];

  // Preserve previous keys for historical results, never join them to v2.
  if (input.scoringVersion.endsWith('-v2')) {
    base.push(`dpi:${input.sensitivityProfile?.dpi ?? 'unknown'}`);
  }
  if (input.trainingType === 'gridshot') {
    base.push(`targets:${input.config.targetCount ?? 3}`, `lifetime:${input.config.targetLifetimeMs ?? 3000}`);
  } else if (input.trainingType === 'tracking') {
    base.push(`pattern:${input.config.movePattern ?? 'strafe'}`, `speed:${input.config.speed ?? 'medium'}`);
  } else {
    base.push(`distance:${input.config.targetDistance ?? 'medium'}`, `lifetime:${input.config.targetLifetimeMs ?? 2000}`);
  }

  return base.join('|');
}

export function resolveTrainingComparisonKey(run: ComparableTrainingRun): string | null {
  if (run.comparisonKey) return run.comparisonKey;
  if (!run.config || !run.duration) return null;

  return buildTrainingComparisonKey({
    ...run,
    config: run.config,
    duration: run.duration,
    engineVersion: run.engineVersion ?? 'legacy-angular-v1',
    scoringVersion: run.scoringVersion ?? `${run.trainingType}-legacy-v1`,
  });
}

export function areTrainingRunsComparable(a: ComparableTrainingRun, b: ComparableTrainingRun): boolean {
  const aKey = resolveTrainingComparisonKey(a);
  const bKey = resolveTrainingComparisonKey(b);
  return Boolean(aKey && bKey && aKey === bKey);
}
