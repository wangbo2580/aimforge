import 'server-only';

import type { AimCoachInput } from '@/lib/aim-coach';
import type { TrainingResult } from '@/types/game';
import { getEntitlements } from '@/lib/entitlements';
import { createClient } from '@/lib/supabase/server';

const FREE_HISTORY_LIMIT = 5;
const PRO_HISTORY_LIMIT = 20;

export async function enrichAimCoachHistory(input: AimCoachInput): Promise<AimCoachInput> {
  const localHistory = Array.isArray(input.history) ? input.history.slice(-FREE_HISTORY_LIMIT) : [];
  const entitlements = await getEntitlements();
  if (!entitlements.isPro) return { ...input, history: localHistory, historySource: 'local' };

  const modes = Array.from(new Set(input.results.map((result) => result.trainingType)));
  if (modes.length === 0) return { ...input, history: [], historySource: 'cloud' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('training_runs')
    .select('training_type, score, accuracy, avg_reaction_time, best_reaction_time, total_targets, hits, misses, duration, performed_at')
    .eq('user_id', entitlements.userId!)
    .in('training_type', modes)
    .order('performed_at', { ascending: false })
    .limit(PRO_HISTORY_LIMIT + input.results.length);

  if (error) return { ...input, history: localHistory, historySource: 'local' };

  const currentTimestamps = new Set(input.results.map((result) => result.timestamp));
  const history = (data ?? [])
    .map((row): TrainingResult | null => {
      const timestamp = row.performed_at ? new Date(row.performed_at).getTime() : 0;
      if (!timestamp || currentTimestamps.has(timestamp)) return null;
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
        config: { duration: row.duration ?? 0, targetSize: 'medium' },
      };
    })
    .filter((result): result is TrainingResult => result !== null)
    .slice(0, PRO_HISTORY_LIMIT)
    .reverse();

  return { ...input, history, historySource: 'cloud' };
}
