import type { TrainingResult } from '../types/game';
import { restoreProgramSensitivity } from './personal-program.ts';
import { buildTrainingComparisonKey } from './training-comparison.ts';
import { AIM_ENGINE_VERSION, SCORING_VERSION } from './game/runtime.ts';

export type ResumableRun = Pick<TrainingResult, 'trainingType'> & Partial<TrainingResult>;

/** Restore recorded values, never guess a sensitivity or silently reuse today's settings. */
export function buildResumeSetup(run: ResumableRun) {
  const { config, duration, sensitivityProfile: p } = run;
  if (!config || !p || !duration || duration !== config.duration || ![15, 30, 60, 90, 120].includes(duration)) return null;
  if (run.engineVersion !== AIM_ENGINE_VERSION || run.scoringVersion !== SCORING_VERSION[run.trainingType]) return null;
  if (run.runValidity === 'incomplete' || run.aimEngine !== 'angular' || !['raw', 'pointer-lock'].includes(run.inputMode ?? '')) return null;
  if (!['cs2', 'valorant', 'custom'].includes(p.game) || ![p.dpi, p.cm360, p.sensitivity, p.calibrationMultiplier, run.sensitivityFactor].every(n => typeof n === 'number' && Number.isFinite(n) && n > 0)) return null;
  if (!['micro','small','medium','large'].includes(config.targetSize)) return null;
  if (run.trainingType === 'tracking') {
    if (!['slow','medium','fast','extreme'].includes(config.speed ?? '') || !['linear','curve','strafe','random'].includes(config.movePattern ?? '')) return null;
  } else {
    if (!Number.isFinite(config.targetLifetimeMs) || config.targetLifetimeMs! < 900 || config.targetLifetimeMs! > 4000) return null;
    if (run.trainingType === 'gridshot' && ![1,2,3,5,7].includes(config.targetCount ?? 0)) return null;
    if (run.trainingType === 'flicking' && !['close','medium','far','extreme'].includes(config.targetDistance ?? '')) return null;
  }
  if (buildTrainingComparisonKey({ ...run, config, duration, engineVersion: run.engineVersion, scoringVersion: run.scoringVersion }) !== run.comparisonKey) return null;
  const sensitivity = restoreProgramSensitivity(run);
  return sensitivity ? { config: { ...config, difficultyLevel: 'custom' as const }, sensitivity, expectedInput: run.inputMode! } : null;
}
