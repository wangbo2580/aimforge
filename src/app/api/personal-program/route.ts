import { NextResponse } from 'next/server';
import { getEntitlements } from '@/lib/entitlements';
import { createClient } from '@/lib/supabase/server';
import { readProgramRuns } from '@/lib/personal-program-server';
import { buildPersonalProgram, nextProgramSeed, resumeProgramSchedule, type PersonalProgram, type ProgramRun } from '@/lib/personal-program';
import type { TrainingType } from '@/types/game';

const DAY=86400000;
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
type Saved={id:string;start_date:string;seed:ProgramRun[];rule_version:PersonalProgram['version'];continuity:PersonalProgram['continuity'];schedule:string[]|null;revision:number};
function restore(saved:Saved,runs:ProgramRun[],mode:TrainingType,now:number) {
  if(!Array.isArray(saved.seed)||!['personal-v1','personal-v2'].includes(saved.rule_version))throw new Error('invalid_saved_program');
  if(saved.schedule && (!Array.isArray(saved.schedule)||saved.schedule.length!==7||saved.schedule.some((d,i)=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||d<saved.start_date||Date.parse(d)>Date.parse(saved.start_date)+28*DAY||(i>0&&d<=saved.schedule![i-1]))))throw new Error('invalid_schedule');
  const c=saved.continuity;
  if(c && (!Number.isInteger(c.cycle)||c.cycle<2||!['advance','repeat','recover','rebuild'].includes(c.strategy)||!['improved','stable','declined','mixed','incomplete'].includes(c.outcome)||!Number.isFinite(c.completed)||!Number.isFinite(c.required)))throw new Error('invalid_continuity');
  return buildPersonalProgram(runs,mode,now,{runs:saved.seed,start:saved.start_date,continuity:c??undefined,schedule:saved.schedule??undefined,version:saved.rule_version});
}
async function handle(request:Request,action:'read'|'create'|'resume') {
  const ent=await getEntitlements();
  if(!ent.userId)return reply({error:'unauthorized'},401);
  if(!ent.isPro)return reply({error:'pro_required'},403);
  const mode=new URL(request.url).searchParams.get('mode')??'flicking';
  if(!['gridshot','tracking','flicking'].includes(mode))return reply({error:'invalid_mode'},400);
  try {
    const now=Date.now();const today=new Date(now).toISOString().slice(0,10);
    const {runs,truncated}=await readProgramRuns(ent.userId);
    const supabase=await createClient();
    const {data,error}=await supabase.from('personal_training_programs').select('id,start_date,seed,rule_version,continuity,schedule,revision')
      .eq('user_id',ent.userId).eq('mode',mode).order('start_date',{ascending:false}).limit(8);
    if(error)return reply({error:'program_storage_unavailable'},503);
    const saved=(data??[]) as Saved[];const latest=saved[0];
    const current=latest?restore(latest,runs,mode as TrainingType,now):null;
    const finished=current?Date.parse(current.tasks.at(-1)?.date??latest.start_date)+DAY<=now:false;
    if(current&&truncated)current.review=null;
    const history=saved.slice(1).map(s=>{
      const p=restore(s,runs,mode as TrainingType,now);
      const completeHistory=!truncated&&Date.parse(s.start_date)>=now-90*DAY;
      return {id:p.id,start:s.start_date,review:completeHistory?p.review:null,completed:completeHistory?p.tasks.reduce((n,t)=>n+t.completed,0):null,required:p.tasks.reduce((n,t)=>n+t.required,0)};
    });
    if(action==='resume') {
      if(!current||truncated)return reply({error:'no_complete_program_history'},409);
      if(finished)return reply({error:'cycle_finished: create the next cycle instead'},409);
      const schedule=resumeProgramSchedule(current,now);
      if(!schedule)return reply({error:'cannot_reschedule: later tasks already have records or schedule limit reached'},409);
      const {data:updated,error:write}=await supabase.from('personal_training_programs').update({schedule,revision:latest.revision+1})
        .eq('id',latest.id).eq('user_id',ent.userId).eq('revision',latest.revision).select('id');
      if(write)return reply({error:'reschedule_failed'},503);
      if(updated?.length!==1)return reply({error:'reload_program'},409);
      return reply({program:restore({...latest,schedule},runs,mode as TrainingType,now),saved:true,finished:false,truncated,history});
    }
    if(current&&(action==='read'||!finished))return reply({program:current,saved:true,finished,truncated,history});
    if(action==='create'&&current&&truncated)return reply({error:'history_truncated: cannot safely create next cycle'},409);
    const program=current?buildPersonalProgram(runs,mode as TrainingType,now,nextProgramSeed(current,runs,now)):buildPersonalProgram(runs,mode as TrainingType,now);
    if(action==='read'||!program.tasks.length)return reply({program,saved:false,truncated,history});
    const {error:write}=await supabase.from('personal_training_programs').insert({user_id:ent.userId,mode,start_date:today,seed:program.baselineRuns,rule_version:program.version,continuity:program.continuity??null});
    if(write)return reply({error:write.code==='23505'?'reload_program':'program_save_failed'},write.code==='23505'?409:503);
    return reply({program,saved:true,truncated,history},201);
  }catch{return reply({error:'program_history_unavailable'},503);}
}
export async function GET(request:Request){return handle(request,'read');}
export async function POST(request:Request){
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) return reply({error:'invalid_origin'},403);
  const action=new URL(request.url).searchParams.get('action')??'create';
  if(!['create','resume'].includes(action))return reply({error:'invalid_action'},400);
  return handle(request,action as 'create'|'resume');
}
