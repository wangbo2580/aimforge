import type { TrainingResult } from '../types/game';
import { buildPersonalProgram } from './personal-program.ts';
import { AIM_ENGINE_VERSION, SCORING_VERSION } from './game/runtime.ts';

// A local preview never uploads history or substitutes another setup's diagnosis.
export function buildProgramPreview(history: TrainingResult[], current: TrainingResult, now = Date.now()) {
  const runs = history.concat(current).filter(run => run.comparisonKey === current.comparisonKey
    && run.engineVersion === AIM_ENGINE_VERSION && run.scoringVersion === SCORING_VERSION[run.trainingType])
    .map(run => ({ ...run, id: `${run.trainingType}:${run.timestamp}` }));
  return buildPersonalProgram(runs, current.trainingType, now);
}
