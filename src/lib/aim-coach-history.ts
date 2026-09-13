import 'server-only';

import type { AimCoachInput } from '@/lib/aim-coach';
import type { TrainingResult } from '@/types/game';
import { getEntitlements } from '@/lib/entitlements';
import { createClient } from '@/lib/supabase/server';
import { areTrainingRunsComparable } from '@/lib/training-comparison';
import { sensitivityExperimentKey } from '@/lib/sensitivity-coach';

const FREE_HISTORY_LIMIT = 5;
const PRO_HISTORY_LIMIT = 20;

export async function enrichAimCoachHistory(input: AimCoachInput): Promise<AimCoachInput> {
  const currentSensitivityKeys = new Set(
    input.results.map(sensitivityExperimentKey).filter((key): key is string => Boolean(key))
  );
  const localHistory = Array.isArray(input.history)
    ? input.history
        .filter((historyRun) => input.results.some((currentRun) => areTrainingRunsComparable(historyRun, currentRun)))
        .slice(-FREE_HISTORY_LIMIT)
    : [];
  const localSensitivityHistory = Array.isArray(input.sensitivityHistory)
    ? input.sensitivityHistory
        .filter((historyRun) => {
          const key = sensitivityExperimentKey(historyRun);
          return historyRun.runValidity === 'valid' && Boolean(key && currentSensitivityKeys.has(key));
        })
        .slice(-FREE_HISTORY_LIMIT)
    : [];
  const entitlements = await getEntitlements();
  if (!entitlements.isPro) return {
    ...input,
    history: localHistory,
    sensitivityHistory: localSensitivityHistory,
    historySource: localHistory.length || localSensitivityHistory.length ? 'local' : 'current',
  };

  const modes = Array.from(new Set(input.results.map((result) => result.trainingType)));
  if (modes.length === 0) return {
    ...input,
    history: localHistory,
    sensitivityHistory: localSensitivityHistory,
    historySource: localHistory.length || localSensitivityHistory.length ? 'local' : 'current',
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('training_runs')
    .select('training_type, score, accuracy, avg_reaction_time, best_reaction_time, total_targets, hits, misses, duration, input_mode, aim_engine, target_size, target_count, move_pattern, speed, target_distance, target_lifetime_ms, difficulty_level, engine_version, scoring_version, comparison_key, sensitivity_factor,sensitivity_game,sensitivity_value,sensitivity_dpi,sensitivity_edpi,sensitivity_cm360,calibration_multiplier,run_validity,performed_at')
    .eq('user_id', entitlements.userId!)
    .in('training_type', modes)
    .order('performed_at', { ascending: false })
    .limit(PRO_HISTORY_LIMIT + input.results.length);

  if (error) return {
    ...input,
    history: localHistory,
    sensitivityHistory: localSensitivityHistory,
    historySource: localHistory.length || localSensitivityHistory.length ? 'local' : 'current',
  };

  const currentTimestamps = new Set(input.results.map((result) => result.timestamp));
  const cloudRuns = (data ?? [])
    .map((row): TrainingResult | null => {
      const timestamp = row.performed_at ? new Date(row.performed_at).getTime() : 0;
      if (!timestamp || currentTimestamps.has(timestamp)) return null;
      if (!row.comparison_key || !row.target_size || !row.duration) return null;
      return {
        trainingType: row.training_type as TrainingResult['trainingType'],
        score: row.score ?? 0,
        accuracy: row.accuracy ?? 0,
        avgReactionTime: row.avg_reaction_time ?? 0,
        bestReactionTime: row.best_reaction_time ?? 0,
        totalTargets: row.total_targets ?? 0,
        hits: row.hits ?? 0,
        misses: row.misses ?? 0,
        duration: row.duration ?? 0,
        timestamp,
        config: {
          duration: row.duration,
          targetSize: row.target_size,
          targetCount: row.target_count ?? undefined,
          movePattern: row.move_pattern ?? undefined,
          speed: row.speed ?? undefined,
          targetDistance: row.target_distance ?? undefined,
          targetLifetimeMs: row.target_lifetime_ms ?? undefined,
          difficultyLevel: row.difficulty_level ?? undefined,
        },
        inputMode: row.input_mode ?? undefined,
        aimEngine: row.aim_engine ?? undefined,
        engineVersion: row.engine_version ?? undefined,
        scoringVersion: row.scoring_version ?? undefined,
        comparisonKey: row.comparison_key,
        sensitivityFactor: row.sensitivity_factor ?? undefined,
        sensitivityProfile: row.sensitivity_game && row.sensitivity_value && row.sensitivity_dpi && row.sensitivity_cm360
          ? {
              game: row.sensitivity_game as 'cs2' | 'valorant' | 'custom',
              sensitivity: row.sensitivity_value,
              dpi: row.sensitivity_dpi,
              edpi: row.sensitivity_edpi ?? undefined,
              cm360: row.sensitivity_cm360,
              calibrationMultiplier: row.calibration_multiplier ?? 1,
            }
          : undefined,
        runValidity: row.run_validity ?? undefined,
      };
    })
    .filter((result): result is TrainingResult => result !== null);
  const cloudHistory = cloudRuns
    .filter((historyRun) => input.results.some((currentRun) => areTrainingRunsComparable(historyRun, currentRun)))
    .reverse();
  const cloudSensitivityHistory = cloudRuns
    .filter((historyRun) => {
      const key = sensitivityExperimentKey(historyRun);
      return historyRun.runValidity === 'valid' && Boolean(key && currentSensitivityKeys.has(key));
    })
    .reverse();

  const cloudTimestamps = new Set(cloudHistory.map((result) => result.timestamp));
  const localOnly = localHistory.filter((result) => !currentTimestamps.has(result.timestamp) && !cloudTimestamps.has(result.timestamp));
  const history = [...cloudHistory, ...localOnly]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-PRO_HISTORY_LIMIT);
  const historySource = cloudHistory.length > 0
    ? localOnly.length > 0 ? 'hybrid' : 'cloud'
    : localOnly.length > 0 ? 'local' : 'current';

  const cloudSensitivityTimestamps = new Set(cloudSensitivityHistory.map((result) => result.timestamp));
  const localSensitivityOnly = localSensitivityHistory.filter(
    (result) => !currentTimestamps.has(result.timestamp) && !cloudSensitivityTimestamps.has(result.timestamp)
  );
  const sensitivityHistory = [...cloudSensitivityHistory, ...localSensitivityOnly]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-PRO_HISTORY_LIMIT);

  return { ...input, history, sensitivityHistory, historySource };
}
