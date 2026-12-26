import {course} from '@/lib/diagnostic-course';
import {getEntitlements} from '@/lib/entitlements';
import {createAdminClient} from '@/lib/supabase/admin';
import {createCheckout,getCheckout} from '@/lib/creem/client';
import {creemMode,siteOrigin} from '@/lib/creem/config';
import {diagnosticProduct,handleDiagnostic,table} from '@/lib/billing/diagnostic-repository';
import {sku} from '@/lib/billing/diagnostic';
import {validSettings} from '@/lib/aim-check';

const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export async function GET(){
  const mode=creemMode();
  if(!mode || !process.env.CREEM_PRODUCT_DIAGNOSTIC)return json({available:false});
  const user=await getEntitlements();
  if(!user.userId)return json({available:!!diagnosticProduct()});
  if(user.lookupFailed)return json({available:false},503);
  const {data,error}=await createAdminClient().from(table)
    .select('task_id,state,paid_at,completed_at,retested_at,created_at')
    .eq('user_id',user.userId).eq('mode',mode).order('created_at',{ascending:false}).limit(50);
  return error?json({available:false},503):json({available:!!diagnosticProduct()&&!user.isPro,orders:data});
}
export async function POST(req:Request){
  const mode=creemMode(),product=diagnosticProduct();
  const origin=new URL(req.url).origin;
  if(!mode || !product)return json({error:'closed'},503);
  if(req.headers.get('origin')!==origin || !req.headers.get('content-type')?.startsWith('application/json'))return json({error:'bad_origin'},403);
  const user=await getEntitlements();
  if(!user.userId || user.lookupFailed)return json({error:'sign_in'},401);
  if(user.isPro)return json({error:'included'},409);
  const body=await req.json().catch(()=>null);
  if(!body || typeof body.task!=='string'|| !uuid.test(body.task)||!validSettings(body.dpi,body.sens)
      || Object.keys(body).some(k=>!['task','dpi','sens'].includes(k)))return json({error:'invalid_task'},400);
  const db=createAdminClient();
  const owner=user.userId;
  try{
    const {data:existing,error}=await db.from(table).select('*').eq('mode',mode).eq('user_id',owner).eq('task_id',body.task).maybeSingle();
    if(error)throw new Error();
    if(existing){
      if(existing.state!=='pending')return json({state:existing.state});
      if(existing.product_id!==product || !existing.checkout_id || !existing.checkout_url ||
        existing.baseline.sens!==body.sens || existing.baseline.dpi!==body.dpi)return json({error:'review_order'},409);
      const checkout=await getCheckout(existing.checkout_id);
      if(checkout.status==='completed'){
        if(!await handleDiagnostic('checkout.completed',{...checkout},mode))throw new Error();
        return json({state:'check_access'});
      }
      if(checkout.status!=='pending')return json({error:'review_order'},409);
      return json({url:existing.checkout_url});
    }
    const {data:row,error:insertError}=await db.from(table).insert({mode,user_id:owner,task_id:body.task,product_id:product,baseline:course(body.dpi,body.sens)}).select('id').single();
    if(insertError || !row)return json({error:'check_open_order'},409);
    const checkout=await createCheckout({productId:product,requestId:row.id,email:user.email,
      successUrl:siteOrigin()+'/account/diagnostics',metadata:{sku,userId:owner,orderId:row.id}});
    const {error:attachError}=await db.from(table).update({checkout_id:checkout.id,checkout_url:checkout.url}).eq('id',row.id)
      .eq('user_id',owner).eq('state','pending').select('id').single();
    if(attachError)throw new Error();
    return json({url:checkout.url});
  }catch{return json({error:'order_needs_review'},503)}
}
