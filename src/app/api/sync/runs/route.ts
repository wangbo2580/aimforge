// 本地训练历史 → 云端同步。幂等：client_run_id 冲突则跳过（ON CONFLICT DO NOTHING）。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface IncomingRun {
  trainingType?: string;
  score?: number;
  accuracy?: number;
  avgReactionTime?: number;
  bestReactionTime?: number;
  totalTargets?: number;
  hits?: number;
  misses?: number;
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
  const rows = runs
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
      duration: r.duration ?? null,
      input_mode: r.inputMode ?? null,
      calibration_multiplier: r.calibrationMultiplier ?? null,
      aim_engine: r.aimEngine ?? null,
      performed_at: new Date(r.timestamp as number).toISOString(),
    }));

  if (rows.length === 0) {
    return NextResponse.json({ synced: 0 });
  }

  const { error, count } = await supabase
    .from('training_runs')
    .upsert(rows, {
      onConflict: 'user_id,client_run_id',
      ignoreDuplicates: true,
      count: 'exact',
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ synced: count ?? 0 });
}
