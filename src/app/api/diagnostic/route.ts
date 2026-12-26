import {course} from '@/lib/diagnostic-course';
import {getEntitlements} from '@/lib/entitlements';
import {createAdminClient} from '@/lib/supabase/admin';
import {createCheckout} from '@/lib/creem/client';
import {creemMode,siteOrigin} from '@/lib/creem/config';
import {diagnosticProduct,recoverDiagnostic,checkoutLink,table} from '@/lib/billing/diagnostic-repository';
import {sku} from '@/lib/billing/diagnostic';
import {validSettings} from '@/lib/aim-check';

export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export async function GET(req:Request){
  const mode=creemMode();
  if(!mode)return json({available:false});
  const user=await getEntitlements();
  if(user.lookupFailed)return json({available:false},503);
  const desk=new URL(req.url).searchParams.get('view')==='orders';
  const available=!desk&&(user.isPro||!!await diagnosticProduct());
  const environment=mode==='test'?'sandbox':'production';
  if(!user.userId)return json({available,environment});
  const db=createAdminClient();
  const {data,error}=await db.from(table)
    .select('task_id,state,paid_at,completed_at,retested_at,created_at,cleared_at,baseline')
    .eq('user_id',user.userId).eq('mode',mode).order('created_at',{ascending:false}).limit(250);
  if(error)return json({available:false},503);
  const orders=data.map(({baseline,...entry})=>({...entry,dpi:baseline?.dpi,sens:baseline?.sens}));
  return json({available,environment,orders,included:user.isPro});
}
export async function POST(req:Request){
  const mode=creemMode();
  const origin=new URL(req.url).origin;
  if(!mode)return json({error:'closed'},503);
  if(req.headers.get('origin')!==origin || !req.headers.get('content-type')?.startsWith('application/json'))return json({error:'bad_origin'},403);
  const user=await getEntitlements();
  if(!user.userId || user.lookupFailed)return json({error:'sign_in'},401);
  const body=await req.json().catch(()=>null);
  const db=createAdminClient();
  const owner=user.userId;
  try{
    if(body?.action==='refresh'||body?.action==='resume'){
      if(body.action==='refresh'){
        await db.rpc('clear_expired_aim_reports',{p_mode:mode});
        return json(await recoverDiagnostic(owner,mode));
      }
      if(user.isPro||!uuid.test(body.task))return json({error:'review_order'},409);
      return json(await recoverDiagnostic(owner,mode,body.task));
    }
    if(!body || typeof body.task!=='string'||!uuid.test(body.task)||!validSettings(body.dpi,body.sens)
      || Object.keys(body).some(k=>!['task','dpi','sens','included'].includes(k)))return json({error:'invalid_task'},400);
    if(user.isPro!==body.included)return json({error:'reload_offer'},409);
    const {data:existing,error}=await db.from(table).select('state,baseline').eq('mode',mode).eq('user_id',owner).eq('task_id',body.task).maybeSingle();
    if(error)throw new Error();
    if(existing){
      if(existing.state!=='pending'||user.isPro)return json({state:existing.state});
      if(existing.baseline.sens!==body.sens||existing.baseline.dpi!==body.dpi)return json({error:'review_order'},409);
      return json(await recoverDiagnostic(owner,mode,body.task));
    }
    const fields={mode,user_id:owner,task_id:body.task,baseline:course(body.dpi,body.sens)};
    if(user.isPro){
      const {error}=await db.from(table).insert({...fields,product_id:'pro-included',state:'included'});
      return error?json({error:'check_open_order'},409):json({state:'included'});
    }
    if(mode==='prod'&&origin!==siteOrigin())return json({error:'bad_origin'},403);
    const product=await diagnosticProduct();
    if(!product)return json({error:'closed'},503);
    const {data:row,error:insertError}=await db.from(table).insert({...fields,product_id:product}).select('id').single();
    if(insertError || !row)return json({error:'check_open_order'},409);
    const checkout=await createCheckout({productId:product,requestId:row.id,email:user.email,
      successUrl:siteOrigin()+'/account/diagnostics',metadata:{sku,userId:owner,orderId:row.id}});
    const url=checkoutLink(checkout.url,mode,product,checkout.id);
    const {error:attachError}=await db.from(table).update({checkout_id:checkout.id,checkout_url:url}).eq('id',row.id)
      .eq('user_id',owner).eq('state','pending').select('id').single();
    if(attachError)throw new Error();
    return json({url});
  }catch{return json({error:'order_needs_review'},503)}
}
