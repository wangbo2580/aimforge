import type { SensitivityConfig, SensitivityProfile, TrainingResult } from '../types/game';
import { calculateCm360 } from './sensitivity.ts';

export type SensitivityTestDirection = 'slower' | 'faster';

export interface SensitivityRunComparison {
  mode: TrainingResult['trainingType'];
  accuracyDelta: number;
  paceDeltaPercent?: number;
  paceMetric?: 'hits_per_second' | 'reaction_time';
}

function round(value: number, digits: number) {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
}

export function buildSensitivityProfile(config: SensitivityConfig): SensitivityProfile {
  const cm360 = calculateCm360(config);
  return {
    game: config.game,
    sensitivity: round(config.sensitivity, 3),
    dpi: Math.round(config.dpi),
    edpi: config.game === 'custom' ? undefined : Math.round(config.sensitivity * config.dpi),
    cm360: round(cm360, 1),
    calibrationMultiplier: round(config.calibrationMultiplier ?? 1, 2),
  };
}

export function buildSensitivityVariant(
  config: SensitivityConfig,
  direction: SensitivityTestDirection,
  step = 0.05
): SensitivityConfig {
  const multiplier = direction === 'faster' ? 1 + step : 1 - step;

  if (config.game === 'custom') {
    const currentCm360 = config.cm360 || calculateCm360(config);
    return {
      ...config,
      cm360: round(currentCm360 / multiplier, 1),
    };
  }

  return {
    ...config,
    sensitivity: round(Math.max(0.01, config.sensitivity * multiplier), 3),
  };
}

export function sensitivityBand(cm360: number): 'fast' | 'balanced' | 'controlled' {
  if (cm360 < 20) return 'fast';
  if (cm360 <= 40) return 'balanced';
  return 'controlled';
}

export function sensitivityExperimentKey(run: TrainingResult): string | null {
  if (!run.duration || !run.config || !run.engineVersion || !run.scoringVersion) return null;
  const base = [
    run.trainingType,
    `duration:${run.duration}`,
    `size:${run.config.targetSize}`,
    `input:${run.inputMode ?? 'unknown'}`,
    `aim:${run.aimEngine ?? 'unknown'}`,
    `engine:${run.engineVersion}`,
    `score:${run.scoringVersion}`,
  ];
  // Compare sensitivity changes under the same mouse DPI only.
  if (run.scoringVersion.endsWith('-v2')) {
    const dpi = run.sensitivityProfile?.dpi;
    if (typeof dpi !== 'number' || !Number.isFinite(dpi) || dpi <= 0) return null;
    base.push(`dpi:${dpi}`);
  }

  if (run.trainingType === 'gridshot') {
    base.push(`targets:${run.config.targetCount ?? 3}`, `lifetime:${run.config.targetLifetimeMs ?? 3000}`);
  } else if (run.trainingType === 'tracking') {
    base.push(`pattern:${run.config.movePattern ?? 'strafe'}`, `speed:${run.config.speed ?? 'medium'}`);
  } else {
    base.push(`distance:${run.config.targetDistance ?? 'medium'}`, `lifetime:${run.config.targetLifetimeMs ?? 2000}`);
  }

  return base.join('|');
}

export function countComparableSensitivityRuns(currentRuns: TrainingResult[], history: TrainingResult[]) {
  const currentKeys = new Set(currentRuns.map(sensitivityExperimentKey).filter((key): key is string => Boolean(key)));
  return history.filter((run) => {
    const key = sensitivityExperimentKey(run);
    return Boolean(key && currentKeys.has(key) && run.runValidity === 'valid');
  }).length;
}

export function buildSensitivityRunComparisons(
  currentRuns: TrainingResult[],
  history: TrainingResult[]
): SensitivityRunComparison[] {
  return currentRuns.flatMap((current) => {
    if (current.runValidity !== 'valid' || !Number.isFinite(current.sensitivityFactor)) return [];
    const experimentKey = sensitivityExperimentKey(current);
    if (!experimentKey) return [];

    const previous = [...history]
      .reverse()
      .find((candidate) =>
        candidate.runValidity === 'valid'
        && sensitivityExperimentKey(candidate) === experimentKey
        && Number.isFinite(candidate.sensitivityFactor)
        && candidate.sensitivityFactor !== current.sensitivityFactor
      );
    if (!previous) return [];

    const comparison: SensitivityRunComparison = {
      mode: current.trainingType,
      accuracyDelta: round(current.accuracy - previous.accuracy, 1),
    };
    if (current.trainingType === 'gridshot' && current.duration > 0 && previous.duration > 0) {
      const currentPace = current.hits / current.duration;
      const previousPace = previous.hits / previous.duration;
      if (previousPace > 0) {
        comparison.paceMetric = 'hits_per_second';
        comparison.paceDeltaPercent = round(((currentPace - previousPace) / previousPace) * 100, 1);
      }
    } else if (current.trainingType === 'flicking' && current.avgReactionTime > 0 && previous.avgReactionTime > 0) {
      comparison.paceMetric = 'reaction_time';
      comparison.paceDeltaPercent = round(((previous.avgReactionTime - current.avgReactionTime) / previous.avgReactionTime) * 100, 1);
    }
    return [comparison];
  });
}
