// 本地训练历史 → 云端同步。幂等：client_run_id 冲突则跳过（ON CONFLICT DO NOTHING）。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getEntitlements } from '@/lib/entitlements';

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

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const entitlements = await getEntitlements();
  if (!entitlements.userId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (!entitlements.isPro) {
    return NextResponse.json({ error: 'pro_required' }, { status: 403 });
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

  const runs = Array.isArray(body.runs) ? body.runs.slice(0, 500) : [];
  const candidateRows = runs
    .filter((r) => typeof r.timestamp === 'number')
    .map((r) => ({
      user_id: user.id,
      client_run_id: String(r.timestamp),
      training_type: r.trainingType ?? null,
      routine_id: r.routineId ?? null,
      routine_step_id: r.routineStepId ?? null,
      routine_step_name: r.routineStepName ?? null,
      score: r.score ?? null,
      accuracy: r.accuracy ?? null,
      avg_reaction_time: r.avgReactionTime ?? null,
      best_reaction_time: r.bestReactionTime ?? null,
      total_targets: r.totalTargets ?? null,
      hits: r.hits ?? null,
      misses: r.misses ?? null,
      click_misses: r.clickMisses ?? null,
      expired_targets: r.expiredTargets ?? null,
      tracking_time: r.trackingTime ?? null,
      total_active_time: r.totalActiveTime ?? null,
      duration: r.duration ?? null,
      input_mode: r.inputMode ?? null,
      calibration_multiplier: r.calibrationMultiplier ?? null,
      aim_engine: r.aimEngine ?? null,
      performed_at: new Date(r.timestamp as number).toISOString(),
    }));
  const rows = Array.from(new Map(candidateRows.map((row) => [row.client_run_id, row])).values());
  const failed = runs.length - rows.length;

  if (rows.length === 0) {
    const { count: cloudTotal } = await supabase.from('training_runs').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
    return NextResponse.json({ synced: 0, existing: 0, failed, cloudTotal: cloudTotal ?? 0 });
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

  const { count: cloudTotal, error: countError } = await supabase.from('training_runs').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
  if (countError) return NextResponse.json({ error: countError.message }, { status: 500 });
  return NextResponse.json({ synced: newRows.length, existing: existingIds.size, failed, cloudTotal: cloudTotal ?? 0 });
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
