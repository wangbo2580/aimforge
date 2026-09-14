import {NextResponse} from 'next/server';
import {getEntitlements} from '@/lib/entitlements';
import {createClient} from '@/lib/supabase/server';
import {readProgramRuns} from '@/lib/personal-program-server';
import {eligibleProgramRun} from '@/lib/personal-program';
import {acceptsExperimentTrial,experimentSummary,hasExperimentViewport,type SensitivityExperiment} from '@/lib/sensitivity-experiment';
import {readFeedbackJson} from '@/lib/feedback-request';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
async function handle(request:Request,write:boolean){
 const ent=await getEntitlements();if(!ent.userId)return reply({error:'unauthorized'},401);if(!ent.isPro)return reply({error:'pro_required'},403);
 try{
  const db=await createClient();
  const {data,error}=await db.from('sensitivity_experiments').select('id,created_at,baseline,factor_b,hardware,trials,revision').eq('user_id',ent.userId).order('created_at',{ascending:false}).limit(8);
  if(error)return reply({error:'experiment_storage_unavailable'},503);
  const experiments:SensitivityExperiment[]=(data??[]).map(r=>({id:r.id,createdAt:Date.parse(r.created_at),baseline:r.baseline,factorB:r.factor_b,hardware:r.hardware,trials:r.trials,revision:r.revision}));
  if(!write)return reply({experiments:experiments.map(e=>({...e,summary:experimentSummary(e)}))});
  const parsed=await readFeedbackJson(request,4096);if(!parsed.ok)return reply({error:'bad_request'},parsed.status);
  if(!parsed.value||typeof parsed.value!=='object'||Array.isArray(parsed.value))return reply({error:'bad_request'},400);
  const body=parsed.value as Record<string,unknown>;
  const {runs}=await readProgramRuns(ent.userId);const now=Date.now();
  if(body.action==='create'){
   if(typeof body.multiplier!=='number'||![0.9,1.1].includes(body.multiplier)||typeof body.hardware!=='string'||body.hardware.trim().length<1||body.hardware.length>80)return reply({error:'invalid_setup'},400);
   if(experiments[0]?.trials.length<8)return reply({error:'finish_or_delete_current_experiment'},409);
   const baseline=runs.find(r=>r.trainingType==='flicking'&&eligibleProgramRun(r,now)&&hasExperimentViewport(r));
   if(!baseline)return reply({error:'sync_a_valid_flicking_run_first'},409);
   const {error:insert}=await db.from('sensitivity_experiments').insert({user_id:ent.userId,baseline,factor_b:baseline.sensitivityFactor!*body.multiplier,hardware:body.hardware.trim()});
   return insert?reply({error:insert.code==='23505'?'reload_experiment':'create_failed'},insert.code==='23505'?409:503):reply({ok:true},201);
  }
  const current=experiments.find(e=>e.id===body.id);if(!current)return reply({error:'not_found'},404);
  if(body.action==='delete'){
   const {error:remove}=await db.from('sensitivity_experiments').delete().eq('user_id',ent.userId).eq('id',current.id);
   return remove?reply({error:'delete_failed'},503):reply({ok:true});
  }
  if(body.action!=='trial')return reply({error:'invalid_action'},400);
  const run=runs.find(r=>r.timestamp===body.timestamp);
  if(!run||!acceptsExperimentTrial(current,run,now))return reply({error:'trial_conditions_or_order_mismatch'},409);
  const {data:updated,error:save}=await db.from('sensitivity_experiments').update({trials:[...current.trials,run],revision:current.revision+1})
   .eq('user_id',ent.userId).eq('id',current.id).eq('revision',current.revision).select('id');
  return save?reply({error:'save_failed'},503):updated?.length!==1?reply({error:'reload_experiment'},409):reply({ok:true});
 }catch{return reply({error:'experiment_unavailable'},503);}
}
export async function GET(request:Request){return handle(request,false);}
export async function POST(request:Request){if(request.headers.get('origin')!==new URL(request.url).origin)return reply({error:'invalid_origin'},403);return handle(request,true);}
