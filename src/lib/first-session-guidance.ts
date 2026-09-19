import type { TrainingResult } from '../types/game';
import { eligibleProgramRun } from './personal-program.ts';

/** A single-run exercise cue, not a longitudinal diagnosis or paid program. */
export function firstSessionGuidance(run: TrainingResult, now = Date.now()) {
  if (!eligibleProgramRun({ ...run, id: 'current' }, now)) return { focus: 'input-check' as const, observed: null };
  if (run.trainingType === 'tracking') return { focus: 'tracking-control' as const, observed: run.accuracy };
  const missed = run.clickMisses! / (run.hits + run.clickMisses!) * 100;
  const expired = run.expiredTargets! / Math.max(1, run.hits + run.expiredTargets!) * 100;
  if (expired >= 20 && expired > missed) return { focus: 'target-window' as const, observed: expired };
  if (missed >= 20) return { focus: 'click-control' as const, observed: missed };
  return { focus: 'repeat-control' as const, observed: run.accuracy };
}
