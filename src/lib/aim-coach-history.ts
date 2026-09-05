import 'server-only';

import type { AimCoachInput } from '@/lib/aim-coach';
import type { TrainingResult } from '@/types/game';
import { getEntitlements } from '@/lib/entitlements';
import { createClient } from '@/lib/supabase/server';
import { areTrainingRunsComparable } from '@/lib/training-comparison';

const FREE_HISTORY_LIMIT = 5;
const PRO_HISTORY_LIMIT = 20;

export async function enrichAimCoachHistory(input: AimCoachInput): Promise<AimCoachInput> {
  const localHistory = Array.isArray(input.history)
    ? input.history
        .filter((historyRun) => input.results.some((currentRun) => areTrainingRunsComparable(historyRun, currentRun)))
        .slice(-FREE_HISTORY_LIMIT)
    : [];
  const entitlements = await getEntitlements();
  if (!entitlements.isPro) return { ...input, history: localHistory, historySource: localHistory.length ? 'local' : 'current' };

  const modes = Array.from(new Set(input.results.map((result) => result.trainingType)));
  if (modes.length === 0) return { ...input, history: localHistory, historySource: localHistory.length ? 'local' : 'current' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('training_runs')
    .select('training_type, score, accuracy, avg_reaction_time, best_reaction_time, total_targets, hits, misses, duration, input_mode, aim_engine, target_size, target_count, move_pattern, speed, target_distance, target_lifetime_ms, difficulty_level, engine_version, scoring_version, comparison_key, sensitivity_factor, run_validity, performed_at')
    .eq('user_id', entitlements.userId!)
    .in('training_type', modes)
    .order('performed_at', { ascending: false })
    .limit(PRO_HISTORY_LIMIT + input.results.length);

  if (error) return { ...input, history: localHistory, historySource: localHistory.length ? 'local' : 'current' };

  const currentTimestamps = new Set(input.results.map((result) => result.timestamp));
  const cloudHistory = (data ?? [])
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
        runValidity: row.run_validity ?? undefined,
      };
    })
    .filter((result): result is TrainingResult => result !== null)
    .filter((historyRun) => input.results.some((currentRun) => areTrainingRunsComparable(historyRun, currentRun)))
    .reverse();

  const cloudTimestamps = new Set(cloudHistory.map((result) => result.timestamp));
  const localOnly = localHistory.filter((result) => !currentTimestamps.has(result.timestamp) && !cloudTimestamps.has(result.timestamp));
  const history = [...cloudHistory, ...localOnly]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-PRO_HISTORY_LIMIT);
  const historySource = cloudHistory.length > 0
    ? localOnly.length > 0 ? 'hybrid' : 'cloud'
    : localOnly.length > 0 ? 'local' : 'current';

  return { ...input, history, historySource };
}
