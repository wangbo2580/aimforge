import { recordedLifetime } from './sync/free-baseline';
import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { ProgramRun } from '@/lib/personal-program';
import { readAimEvidence } from '@/lib/game/aim-evidence';

export async function readProgramRuns(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('training_runs')
    .select('id,training_type,score,accuracy,avg_reaction_time,best_reaction_time,total_targets,hits,misses,click_misses,expired_targets,tracking_time,total_active_time,duration,input_mode,aim_engine,target_size,target_count,move_pattern,speed,target_distance,target_lifetime_ms,engine_version,scoring_version,comparison_key,sensitivity_factor,sensitivity_game,sensitivity_value,sensitivity_dpi,sensitivity_edpi,sensitivity_cm360,calibration_multiplier,run_validity,performed_at,aim_evidence,viewport_width,viewport_height,device_pixel_ratio')
    .eq('user_id',userId).gte('performed_at',new Date(Date.now()-90*86400000).toISOString())
    .order('performed_at',{ascending:false}).limit(501);
  if (error) throw new Error('history_unavailable');
  const rows = data ?? [];
  const runs = rows.slice(0,500).map(row => ({
    id:row.id,trainingType:row.training_type,score:row.score,accuracy:row.accuracy,
    aimEvidence:readAimEvidence(row.aim_evidence)??undefined,
    viewportWidth:row.viewport_width,viewportHeight:row.viewport_height,devicePixelRatio:row.device_pixel_ratio,
    avgReactionTime:row.avg_reaction_time,bestReactionTime:row.best_reaction_time,
    totalTargets:row.total_targets,hits:row.hits,misses:row.misses,clickMisses:row.click_misses,
    expiredTargets:row.expired_targets,trackingTime:row.tracking_time,totalActiveTime:row.total_active_time,
    duration:row.duration,timestamp:Date.parse(row.performed_at),
    config:{duration:row.duration,targetSize:row.target_size,targetCount:row.target_count,movePattern:row.move_pattern,speed:row.speed,targetDistance:row.target_distance,targetLifetimeMs:recordedLifetime(row.training_type,row.target_lifetime_ms,row.engine_version,row.scoring_version,row.comparison_key) ?? undefined,difficultyLevel:'custom'},
    inputMode:row.input_mode,aimEngine:row.aim_engine,engineVersion:row.engine_version,scoringVersion:row.scoring_version,comparisonKey:row.comparison_key,sensitivityFactor:row.sensitivity_factor,runValidity:row.run_validity,
    sensitivityProfile:row.sensitivity_game ? {game:row.sensitivity_game,sensitivity:row.sensitivity_value,dpi:row.sensitivity_dpi,edpi:row.sensitivity_edpi,cm360:row.sensitivity_cm360,calibrationMultiplier:row.calibration_multiplier} : undefined,
  } as ProgramRun));
  return { runs, truncated:rows.length>500 };
}
