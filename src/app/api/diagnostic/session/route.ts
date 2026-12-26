import {getEntitlements} from '@/lib/entitlements';
import {createAdminClient} from '@/lib/supabase/admin';
import {creemMode} from '@/lib/creem/config';
import {table} from '@/lib/billing/diagnostic-repository';
import {acceptSample,coaching,course,nextStage,windowFor} from '@/lib/diagnostic-course';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function POST(req:Request){
  const mode=creemMode();
  if(!mode)return json({error:'unavailable'},503);
  if(req.headers.get('origin')!==new URL(req.url).origin || !req.headers.get('content-type')?.startsWith('application/json'))return json({error:'bad_origin'},403);
  const ent=await getEntitlements();
  if(!ent.userId || ent.lookupFailed)return json({error:'sign_in'},401);
  const body=await req.json().catch(()=>null);
  if(!body || typeof body.task!=='string'||body.task.length!==36)return json({error:'task'},400);
  const db=createAdminClient();
  const query=()=>db.from(table).select('*').eq('mode',mode).eq('user_id',ent.userId).eq('task_id',body.task).in('state',['paid','included']).is('cleared_at',null).maybeSingle();
  const {data:row,error}=await query();
  if(error||!row)return json({error:'missing'},404);
  if(body.action==='erase'){
    if(body.revision!==row.revision||!row.completed_at)return json({error:'refresh'},409);
    const {error}=await db.from(table).update({baseline:{},report:null,retest:null,progress:[],cleared_at:new Date().toISOString(),revision:row.revision+1})
      .eq('id',row.id).eq('user_id',ent.userId).eq('revision',row.revision).is('cleared_at',null).select('id').single();
    return error?json({error:'refresh'},409):json({erased:true});
  }
  const now=Date.now();
  const phase=windowFor((row.paid_at??row.created_at),row.completed_at,row.retested_at,now);
  const seen=Date.parse(row.retested_at??row.completed_at??(row.paid_at??row.created_at));
  const limit=new Date(seen);limit.setUTCFullYear(limit.getUTCFullYear()+1);
  if(now>=limit.getTime())return json({error:'expired'},410);
  const canPlay=phase==='initial'||phase==='retest';
  if(body.sample===undefined)return json({phase,revision:row.revision,dpi:row.baseline.dpi,sens:row.baseline.sens,
    stage:canPlay?nextStage(row.baseline,row.progress):null,step:row.progress.length,tip:row.progress.length>=10?coaching(row.progress):null,report:row.report,retest:row.retest});
  if(!canPlay || row.revision!==body.revision)return json({error:'refresh'},409);
  const accepted=acceptSample(row.baseline,row.progress,body.sample);
  if(!accepted)return json({error:'repeat'},422);
  const progress=[...row.progress,accepted];
  const finished=nextStage(row.baseline,progress)===null;
  const stamp=new Date(now).toISOString();
  const changes=finished?(phase==='initial'?{report:progress,completed_at:stamp,baseline:course(row.baseline.dpi,row.baseline.sens)}:
    {retest:progress,retested_at:stamp}):{};
  const result=await db.from(table).update({...changes,progress:finished?[]:progress,revision:row.revision+1})
    .eq('id',row.id).eq('user_id',ent.userId).in('state',['paid','included']).is('cleared_at',null).eq('revision',row.revision).select('id').single();
  return result.error?json({error:'refresh'},409):json({saved:true});
}
