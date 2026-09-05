import type { TrainingResult } from '../types/game';

type ResultMetrics = Pick<
  TrainingResult,
  'trainingType' | 'duration' | 'hits' | 'clickMisses' | 'totalActiveTime' | 'inputMode' | 'frameCount' | 'frameDeltaP95Ms' | 'framesOver50Ms'
>;

export function evaluateRunValidity(result: ResultMetrics): Pick<TrainingResult, 'runValidity' | 'invalidReason'> {
  if (result.trainingType === 'tracking') {
    const activeRatio = (result.totalActiveTime ?? 0) / Math.max(1, result.duration * 1000);
    if (activeRatio < 0.5) return { runValidity: 'incomplete', invalidReason: 'no_tracking_input' };
  } else {
    const attempts = result.hits + (result.clickMisses ?? 0);
    const minimumAttempts = Math.max(3, Math.ceil(result.duration / 5));
    if (attempts < minimumAttempts) return { runValidity: 'incomplete', invalidReason: 'not_enough_attempts' };
  }

  const poorFrameShare = (result.framesOver50Ms ?? 0) / Math.max(1, result.frameCount ?? 0);
  const lowConfidence = result.inputMode === 'browser-fallback'
    || (result.frameDeltaP95Ms ?? 0) > 50
    || poorFrameShare > 0.05;
  return { runValidity: lowConfidence ? 'low-confidence' : 'valid' };
}
