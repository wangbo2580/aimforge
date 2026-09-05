import type { TrainingConfig, TrainingResult } from '../types/game';
import { getSingleStepChallenge, getSingleStepRelief } from './training-difficulty.ts';

export type CoachDecisionReason =
  | 'insufficient-history'
  | 'low-confidence'
  | 'regression'
  | 'stabilize'
  | 'promotion'
  | 'ceiling';

export interface CoachDecision {
  comparableRuns: number;
  stage: 'baseline' | 'change' | 'reduce' | 'hold' | 'challenge-ceiling';
  reason: CoachDecisionReason;
  scoreDelta: number | null;
  accuracyDelta: number | null;
  suggestedConfig: Partial<TrainingConfig> | null;
}

function isRegression(previous: TrainingResult, current: TrainingResult) {
  return current.score < previous.score && current.accuracy < previous.accuracy;
}

export function buildCoachDecision(result: TrainingResult, previousComparable: TrainingResult[]): CoachDecision {
  const history = [...previousComparable, result].slice(-3);
  const previous = previousComparable.at(-1);
  const scoreDelta = previous ? result.score - previous.score : null;
  const accuracyDelta = previous ? result.accuracy - previous.accuracy : null;

  if (history.length < 3) {
    return { comparableRuns: history.length, stage: 'baseline', reason: 'insufficient-history', scoreDelta, accuracyDelta, suggestedConfig: null };
  }

  const allHighConfidence = history.every((run) => run.runValidity === 'valid');
  if (!allHighConfidence) {
    return { comparableRuns: history.length, stage: 'hold', reason: 'low-confidence', scoreDelta, accuracyDelta, suggestedConfig: null };
  }

  const twoConsecutiveRegressions = isRegression(history[0], history[1]) && isRegression(history[1], history[2]);
  if (twoConsecutiveRegressions) {
    const suggestedConfig = getSingleStepRelief(result.config, result.trainingType);
    return {
      comparableRuns: history.length,
      stage: suggestedConfig ? 'reduce' : 'hold',
      reason: 'regression',
      scoreDelta,
      accuracyDelta,
      suggestedConfig,
    };
  }

  const accuracyFloor = result.trainingType === 'tracking' ? 72 : result.trainingType === 'flicking' ? 80 : 85;
  const sustainedControl = history.every((run) => run.accuracy >= accuracyFloor);
  const stableOrImproving = result.score >= history[0].score && result.accuracy >= history[0].accuracy - 1;
  if (!sustainedControl || !stableOrImproving) {
    return { comparableRuns: history.length, stage: 'hold', reason: 'stabilize', scoreDelta, accuracyDelta, suggestedConfig: null };
  }

  const suggestedConfig = getSingleStepChallenge(result.config, result.trainingType);
  return {
    comparableRuns: history.length,
    stage: suggestedConfig ? 'change' : 'challenge-ceiling',
    reason: suggestedConfig ? 'promotion' : 'ceiling',
    scoreDelta,
    accuracyDelta,
    suggestedConfig,
  };
}
