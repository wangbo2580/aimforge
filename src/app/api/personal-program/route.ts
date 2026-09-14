import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { createClient } from '@/lib/supabase/server';
import { readProgramRuns } from '@/lib/personal-program-server';
import { buildPersonalProgram, type ProgramRun } from '@/lib/personal-program';
import type { TrainingType } from '@/types/game';

const reply = (body: unknown, status=200) => NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
async function handle(request: Request, create: boolean) {
  const ent = await getEntitlements();
  if (!ent.userId) return reply({error:'unauthorized'},401);
  if (!ent.isPro) return reply({error:'pro_required'},403);
  const mode = new URL(request.url).searchParams.get('mode') ?? 'flicking';
  if (!['gridshot','tracking','flicking'].includes(mode)) return reply({error:'invalid_mode'},400);
  // No client-provided user id, Pro flag, run metrics, seed, or exercise config is trusted.
  try {
    const {runs,truncated} = await readProgramRuns(ent.userId);
    const supabase = await createClient();
    const {data:saved,error} = await supabase.from('personal_training_programs').select('id,start_date,seed,rule_version')
      .eq('user_id',ent.userId).eq('mode',mode).order('start_date',{ascending:false}).limit(1).maybeSingle();
    if (error) return reply({error:'program_storage_unavailable'},503);
    const today = new Date().toISOString().slice(0,10);
    const active = saved && Date.parse(saved.start_date)+7*86400000>Date.now();
    if (saved && (!create || active)) {
      if (!Array.isArray(saved.seed) || saved.rule_version !== 'personal-v1') return reply({error:'invalid_saved_program'},503);
      return reply({program:buildPersonalProgram(runs,mode as TrainingType,Date.now(),{runs:saved.seed as ProgramRun[],start:saved.start_date}),saved:true,truncated,finished:!active});
    }
    const program = buildPersonalProgram(runs,mode as TrainingType);
    if (!create || !program.tasks.length) return reply({program,saved:false,truncated});
    const {error:writeError} = await supabase.from('personal_training_programs').insert({user_id:ent.userId,mode,start_date:today,seed:program.baselineRuns});
    if (writeError) return reply({error:writeError.code==='23505'?'reload_program':'program_save_failed'},writeError.code==='23505'?409:503);
    return reply({program,saved:true,truncated},201);
  } catch { return reply({error:'history_unavailable'},503); }
}
export async function GET(request: Request) { return handle(request,false); }
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) return reply({error:'invalid_origin'},403);
  return handle(request,true);
}
