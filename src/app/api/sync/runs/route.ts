// 本地训练历史 → 云端同步。幂等：client_run_id 冲突则跳过（ON CONFLICT DO NOTHING）。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getEntitlements } from '@/lib/entitlements';
import { readAimEvidence } from '@/lib/game/aim-evidence';

import { BASELINE_LIMIT, PER_MODE_LIMIT, recordedLifetime, selectBaseline } from '@/lib/sync/free-baseline';
const PRO_HISTORY_LIMIT = 500;
const VALID_TRAINING_TYPES = new Set(['gridshot', 'tracking', 'flicking']);
const VALID_TARGET_SIZES = new Set(['micro', 'small', 'medium', 'large']);
const VALID_MOVE_PATTERNS = new Set(['linear', 'curve', 'random', 'strafe']);
const VALID_SPEEDS = new Set(['slow', 'medium', 'fast', 'extreme']);
const VALID_TARGET_DISTANCES = new Set(['close', 'medium', 'far', 'extreme']);
const VALID_DIFFICULTIES = new Set(['foundation', 'standard', 'advanced', 'challenge', 'custom']);
const VALID_RUN_VALIDITY = new Set(['valid', 'low-confidence']);

interface IncomingRun {
  aimEvidence?: unknown;
  trainingType?: string;
  score?: number;
  accuracy?: number;
  avgReactionTime?: number;
  bestReactionTime?: number;
  totalTargets?: number;
  hits?: number;
  misses?: number;
  clickMisses?: number;
  expiredTargets?: number;
  trackingTime?: number;
  totalActiveTime?: number;
  duration?: number;
  timestamp?: number;
  inputMode?: string;
  calibrationMultiplier?: number;
  aimEngine?: string;
  routineId?: string;
  routineStepId?: string;
  routineStepName?: string;
  config?: {
    targetSize?: string;
    targetCount?: number;
    movePattern?: string;
    speed?: string;
    targetDistance?: string;
    targetLifetimeMs?: number;
    difficultyLevel?: string;
  };
  engineVersion?: string;
  scoringVersion?: string;
  comparisonKey?: string;
  frameCount?: number;
  frameDeltaP50Ms?: number;
  frameDeltaP95Ms?: number;
  framesOver50Ms?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  devicePixelRatio?: number;
  sensitivityFactor?: number;
  sensitivityProfile?: {
    game?: string;
    sensitivity?: number;
    dpi?: number;
    edpi?: number;
    cm360?: number;
    calibrationMultiplier?: number;
  };
  runValidity?: string;
}

function finiteNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function allowedString(value: unknown, allowed?: Set<string>) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 500) return null;
  return !allowed || allowed.has(value) ? value : null;
}

export async function GET(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const entitlements = await getEntitlements();
  if (!entitlements.userId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const requested = Number(new URL(request.url).searchParams.get('limit') ?? BASELINE_LIMIT);
  const maxLimit = entitlements.isPro ? 100 : BASELINE_LIMIT;
  const limit = Math.max(1, Math.min(maxLimit, Number.isFinite(requested) ? Math.floor(requested) : BASELINE_LIMIT));
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from('training_runs')
    .select('client_run_id,training_type,score,accuracy,avg_reaction_time,duration,input_mode,aim_engine,target_size,target_count,move_pattern,speed,target_distance,target_lifetime_ms,difficulty_level,engine_version,scoring_version,comparison_key,sensitivity_factor,sensitivity_game,sensitivity_value,sensitivity_dpi,sensitivity_edpi,sensitivity_cm360,calibration_multiplier,run_validity,performed_at', { count: 'exact' })
    .eq('user_id', entitlements.userId)
    .order('performed_at', { ascending: false })
    .limit(entitlements.isPro ? limit : PRO_HISTORY_LIMIT);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    runs: (entitlements.isPro ? data ?? [] : selectBaseline(data ?? []).slice(0, limit)).map(row => ({
      ...row, target_lifetime_ms: recordedLifetime(row.training_type, row.target_lifetime_ms,
        row.engine_version, row.scoring_version, row.comparison_key),
    })),
    cloudTotal: count ?? 0,
    scope: entitlements.isPro ? 'full_history' : 'baseline',
    limit: entitlements.isPro ? PRO_HISTORY_LIMIT : BASELINE_LIMIT,
  });
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const entitlements = await getEntitlements();
  if (!entitlements.userId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  if (user.id !== entitlements.userId || entitlements.lookupFailed) {
    return NextResponse.json({ error: 'account_unavailable' }, { status: 503 });
  }
  let body: { runs?: IncomingRun[]; baselineScope?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  // Existing opt-ins retain their original three-record scope until re-enabled.
  const perMode = body?.baselineScope === 'per-mode';
  const historyLimit = entitlements.isPro ? PRO_HISTORY_LIMIT : perMode ? BASELINE_LIMIT : PER_MODE_LIMIT;
  const allRuns = Array.isArray(body?.runs) ? body.runs.slice(0, PRO_HISTORY_LIMIT) : [];
  const runs = [...allRuns]
    .filter((run) => run && finiteNumber(run.timestamp) !== null)
    .sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0))
    .slice(0, entitlements.isPro || perMode ? PRO_HISTORY_LIMIT : PER_MODE_LIMIT);
  const candidateRows = runs
    .filter((r) => {
      const timestamp = finiteNumber(r.timestamp);
      return timestamp !== null
        && timestamp <= Date.now() + 5 * 60 * 1000
        && timestamp >= Date.UTC(2020, 0, 1)
        && VALID_TRAINING_TYPES.has(r.trainingType ?? '');
    })
    .map((r) => ({
      user_id: user.id,
      client_run_id: String(r.timestamp),
      training_type: r.trainingType,
      routine_id: r.routineId ?? null,
      routine_step_id: r.routineStepId ?? null,
      routine_step_name: r.routineStepName ?? null,
      score: finiteNumber(r.score),
      aim_evidence: r.trainingType==='flicking' ? readAimEvidence(r.aimEvidence) : null,
      accuracy: finiteNumber(r.accuracy),
      avg_reaction_time: finiteNumber(r.avgReactionTime),
      best_reaction_time: finiteNumber(r.bestReactionTime),
      total_targets: finiteNumber(r.totalTargets),
      hits: finiteNumber(r.hits),
      misses: finiteNumber(r.misses),
      click_misses: finiteNumber(r.clickMisses),
      expired_targets: finiteNumber(r.expiredTargets),
      tracking_time: finiteNumber(r.trackingTime),
      total_active_time: finiteNumber(r.totalActiveTime),
      duration: finiteNumber(r.duration),
      input_mode: r.inputMode ?? null,
      aim_engine: r.aimEngine ?? null,
      target_size: allowedString(r.config?.targetSize, VALID_TARGET_SIZES),
      target_count: finiteNumber(r.config?.targetCount),
      move_pattern: allowedString(r.config?.movePattern, VALID_MOVE_PATTERNS),
      speed: allowedString(r.config?.speed, VALID_SPEEDS),
      target_distance: allowedString(r.config?.targetDistance, VALID_TARGET_DISTANCES),
      target_lifetime_ms: recordedLifetime(r.trainingType, finiteNumber(r.config?.targetLifetimeMs),
        r.engineVersion, r.scoringVersion, allowedString(r.comparisonKey)),
      difficulty_level: allowedString(r.config?.difficultyLevel, VALID_DIFFICULTIES),
      engine_version: allowedString(r.engineVersion),
      scoring_version: allowedString(r.scoringVersion),
      comparison_key: allowedString(r.comparisonKey),
      frame_count: finiteNumber(r.frameCount),
      frame_delta_p50_ms: finiteNumber(r.frameDeltaP50Ms),
      frame_delta_p95_ms: finiteNumber(r.frameDeltaP95Ms),
      frames_over_50_ms: finiteNumber(r.framesOver50Ms),
      viewport_width: finiteNumber(r.viewportWidth),
      viewport_height: finiteNumber(r.viewportHeight),
      device_pixel_ratio: finiteNumber(r.devicePixelRatio),
      sensitivity_factor: finiteNumber(r.sensitivityFactor),
      sensitivity_game: allowedString(r.sensitivityProfile?.game, new Set(['cs2', 'valorant', 'custom'])),
      sensitivity_value: finiteNumber(r.sensitivityProfile?.sensitivity),
      sensitivity_dpi: finiteNumber(r.sensitivityProfile?.dpi),
      sensitivity_edpi: finiteNumber(r.sensitivityProfile?.edpi),
      sensitivity_cm360: finiteNumber(r.sensitivityProfile?.cm360),
      calibration_multiplier: finiteNumber(r.sensitivityProfile?.calibrationMultiplier ?? r.calibrationMultiplier),
      run_validity: allowedString(r.runValidity, VALID_RUN_VALIDITY),
      performed_at: new Date(r.timestamp as number).toISOString(),
    }));
  const unique = Array.from(new Map(candidateRows.map((row) => [row.client_run_id, row])).values());
  const failed = runs.length - unique.length;
  const rows = entitlements.isPro || !perMode ? unique : selectBaseline(unique);

  if (rows.length === 0) {
    const { count: cloudTotal } = await supabase.from('training_runs').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
    return NextResponse.json({
      synced: 0,
      existing: 0,
      failed,
      cloudTotal: cloudTotal ?? 0,
      scope: entitlements.isPro ? 'full_history' : 'baseline',
      limit: historyLimit,
    });
  }

  const ids = rows.map((row) => row.client_run_id);
  const { data: existingRows, error: existingError } = await supabase.from('training_runs').select('client_run_id').eq('user_id', user.id).in('client_run_id', ids);
  if (existingError) return NextResponse.json({ error: existingError.message }, { status: 500 });
  const existingIds = new Set((existingRows ?? []).map((row) => row.client_run_id));
  const newRows = rows.filter((row) => !existingIds.has(row.client_run_id));

  const { error } = newRows.length > 0
    ? await supabase.from('training_runs').upsert(newRows, {
        onConflict: 'user_id,client_run_id',
        ignoreDuplicates: true,
      })
    : { error: null };

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!entitlements.isPro) {
    // Never prune former Pro history. A legacy device must not collapse
    // an already-expanded baseline saved from a different device.
    const { count: subscriptionCount, error: subscriptionHistoryError } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (subscriptionHistoryError) {
      return NextResponse.json({ error: subscriptionHistoryError.message }, { status: 500 });
    }

    const preserveFormerProHistory = subscriptionCount == null || subscriptionCount > 0;
    if (!preserveFormerProHistory) {
      const { data: retainedRows, error: retentionError } = await supabase
        .from('training_runs')
        .select('id,client_run_id,training_type,performed_at,run_validity,comparison_key,sensitivity_dpi,scoring_version')
        .eq('user_id', user.id)
        .order('performed_at', { ascending: false })
        .order('id', { ascending: false });
      if (retentionError) {
        return NextResponse.json({ error: retentionError.message }, { status: 500 });
      }

      const retained = retainedRows ?? [];
      const incoming = new Set(newRows.map(r => r.client_run_id));
      const expanded = perMode || retained.filter(r => !incoming.has(r.client_run_id)).length > PER_MODE_LIMIT;
      const keep = expanded ? selectBaseline(retained) : retained.slice(0, PER_MODE_LIMIT);
      const kept = new Set(keep.map(r => r.id));
      const idsToDelete = retained.filter(row => !kept.has(row.id)).map(row => row.id);
      if (idsToDelete.length > 0) {
        const { error: deleteError } = await supabase
          .from('training_runs')
          .delete()
          .eq('user_id', user.id)
          .in('id', idsToDelete);
        if (deleteError) {
          return NextResponse.json({ error: deleteError.message }, { status: 500 });
        }
      }
    }
  }

  const { count: cloudTotal, error: countError } = await supabase.from('training_runs').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
  if (countError) return NextResponse.json({ error: countError.message }, { status: 500 });
  return NextResponse.json({
    synced: newRows.length,
    existing: existingIds.size,
    failed,
    cloudTotal: cloudTotal ?? 0,
    scope: entitlements.isPro ? 'full_history' : 'baseline',
    limit: historyLimit,
  });
}

export async function DELETE() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  // Program baselines contain copies of training metrics and must be cleared too.
  const { error: experimentDeleteError } = await supabase.from('sensitivity_experiments').delete().eq('user_id', user.id);
  if (experimentDeleteError && experimentDeleteError.code !== '42P01' && experimentDeleteError.code !== 'PGRST205') {
    return NextResponse.json({ error: 'experiment_history_delete_failed' }, { status: 500 });
  }
  const { error: programDeleteError } = await supabase.from('personal_training_programs').delete().eq('user_id', user.id);
  if (programDeleteError && programDeleteError.code !== '42P01' && programDeleteError.code !== 'PGRST205') {
    return NextResponse.json({ error: 'program_history_delete_failed' }, { status: 500 });
  }
  const { error } = await supabase.from('training_runs').delete().eq('user_id', user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
