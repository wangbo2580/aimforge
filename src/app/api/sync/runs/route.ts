// 本地训练历史 → 云端同步。幂等：client_run_id 冲突则跳过（ON CONFLICT DO NOTHING）。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getEntitlements } from '@/lib/entitlements';

const FREE_BASELINE_LIMIT = 3;
const PRO_HISTORY_LIMIT = 500;
const VALID_TRAINING_TYPES = new Set(['gridshot', 'tracking', 'flicking']);

interface IncomingRun {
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
}

function finiteNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function GET(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const entitlements = await getEntitlements();
  if (!entitlements.userId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const requested = Number(new URL(request.url).searchParams.get('limit') ?? FREE_BASELINE_LIMIT);
  const maxLimit = entitlements.isPro ? 100 : FREE_BASELINE_LIMIT;
  const limit = Math.max(1, Math.min(maxLimit, Number.isFinite(requested) ? Math.floor(requested) : FREE_BASELINE_LIMIT));
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from('training_runs')
    .select('client_run_id,training_type,score,accuracy,avg_reaction_time,performed_at', { count: 'exact' })
    .eq('user_id', entitlements.userId)
    .order('performed_at', { ascending: false })
    .limit(limit);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    runs: data ?? [],
    cloudTotal: count ?? 0,
    scope: entitlements.isPro ? 'full_history' : 'baseline',
    limit: entitlements.isPro ? PRO_HISTORY_LIMIT : FREE_BASELINE_LIMIT,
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

  let body: { runs?: IncomingRun[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const historyLimit = entitlements.isPro ? PRO_HISTORY_LIMIT : FREE_BASELINE_LIMIT;
  const allRuns = Array.isArray(body.runs) ? body.runs.slice(0, PRO_HISTORY_LIMIT) : [];
  const runs = [...allRuns]
    .filter((run) => finiteNumber(run.timestamp) !== null)
    .sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0))
    .slice(0, historyLimit);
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
      calibration_multiplier: r.calibrationMultiplier ?? null,
      aim_engine: r.aimEngine ?? null,
      performed_at: new Date(r.timestamp as number).toISOString(),
    }));
  const rows = Array.from(new Map(candidateRows.map((row) => [row.client_run_id, row])).values());
  const failed = runs.length - rows.length;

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
    // Never destroy a lapsed subscriber's previously paid full history. Free-only
    // accounts keep a rolling three-run baseline; former Pro history stays stored
    // but the free API still exposes only the latest three runs.
    const { count: subscriptionCount, error: subscriptionHistoryError } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (subscriptionHistoryError) {
      return NextResponse.json({ error: subscriptionHistoryError.message }, { status: 500 });
    }

    const preserveFormerProHistory = (subscriptionCount ?? 0) > 0;
    if (!preserveFormerProHistory) {
      const { data: retainedRows, error: retentionError } = await supabase
        .from('training_runs')
        .select('id')
        .eq('user_id', user.id)
        .order('performed_at', { ascending: false })
        .order('id', { ascending: false });
      if (retentionError) {
        return NextResponse.json({ error: retentionError.message }, { status: 500 });
      }

      const idsToDelete = (retainedRows ?? []).slice(FREE_BASELINE_LIMIT).map((row) => row.id);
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

  const { error } = await supabase.from('training_runs').delete().eq('user_id', user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
