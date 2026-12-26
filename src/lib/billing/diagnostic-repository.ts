import {createAdminClient} from '@/lib/supabase/admin';
import {grantFromCheckout,reversal,sku,cents} from './diagnostic';
import {checkoutConfiguration,creemApiBase,creemMode,planForProductId,productIdFor,siteOrigin} from '@/lib/creem/config';
import {getCheckout} from '@/lib/creem/client';

export const table='aim_diagnostic_orders';
// Server-only merchant lookup. An archived or ambiguous catalog must never produce a checkout.
export async function diagnosticProduct(){
  const mode=creemMode();
  if(!mode || !checkoutConfiguration().enabled || process.env.DIAGNOSTIC_CHECKOUT==='off' ||
     (mode==='test' && process.env.DIAGNOSTIC_CHECKOUT!=='sandbox') ||
     (mode==='prod' && (process.env.DIAGNOSTIC_CHECKOUT==='sandbox' ||
       siteOrigin()!=='https://www.cs2practice.com')))return null;
  try{
    const res=await fetch(creemApiBase(mode)+'/v1/products/search?page_number=1&page_size=100',{
      headers:{'x-api-key':process.env.CREEM_API_KEY!},cache:'no-store',signal:AbortSignal.timeout(7500)});
    if(!res.ok)return null;
    const {items}:{items:Data[]}=await res.json();
    if(!Array.isArray(items)||!items.some(p=>p.id===productIdFor('monthly')&&p.price===499&&p.currency==='USD'))return null;
    const name=(mode==='test'?'TEST — ':'')+'CS2 Practice — Aim Diagnostic';
    const matches=items.filter(p=>p.name===name);
    if(matches.length!==1)return null;
    const p=matches[0];
    if(typeof p.id!=='string'||!p.id.startsWith('prod_')||planForProductId(p.id)||
      p.status!=='active'||p.billing_type!=='onetime'||p.price!==cents||p.currency!=='USD'||
      p.tax_mode!=='inclusive'||p.mode!==mode||
      (process.env.CREEM_PRODUCT_DIAGNOSTIC && p.id!==process.env.CREEM_PRODUCT_DIAGNOSTIC))return null;
    return p.id;
  }catch{return null}
}

export function checkoutLink(value:string,mode:'prod'|'test',product:string,checkout:string){
  const link=new URL(value);
  const path=(mode==='test'?'/test':'')+'/checkout/'+product+'/'+checkout;
  if(!['https://creem.io','https://www.creem.io'].includes(link.origin)||link.username||link.password||
     link.pathname!==path)throw new Error('invalid_diagnostic_url');
  return link.toString();
}

// Use the account's stored checkout ID. A return URL or a browser-supplied order number is never proof.
export async function recoverDiagnostic(owner:string,mode:'prod'|'test',task?:string){
  const db=createAdminClient();
  const query=db.from(table).select('*').eq('mode',mode).eq('user_id',owner).eq('state','pending');
  const {data:row,error}=await (task?query.eq('task_id',task):query).maybeSingle();
  if(error)throw new Error('lookup_failed');
  if(!row)return {state:'none'};
  if(!row.checkout_id)throw new Error('review_needed');
  const checkout=await getCheckout(row.checkout_id);
  if(checkout.request_id!==row.id||checkout.metadata?.userId!==owner||checkout.metadata?.sku!==sku||
     checkout.metadata.orderId!==row.id||checkout.mode!==mode)throw new Error('order_mismatch');
  if(checkout.status==='completed'){
    await handleDiagnostic('checkout.completed',{...checkout},mode);
    return {state:'refreshed'};
  }
  if(checkout.status!=='pending'||!row.checkout_url)throw new Error('review_needed');
  if(!task)return {state:'pending'};
  if(row.product_id!==await diagnosticProduct())throw new Error('closed');
  return {state:'pending',url:checkoutLink(row.checkout_url,mode,row.product_id,row.checkout_id)};
}
type Data=Record<string,unknown>;
function data(o:unknown):Data{return o && typeof o==='object'?o as Data:{};}
export async function handleDiagnostic(type:string, object:Data, mode:'prod'|'test'){
  if (type==='checkout.completed' && data(object.metadata).sku===sku){
    const db=createAdminClient();
    const {data:row,error}=await db.from(table).select('*').eq('mode',mode).eq('id',object.request_id).single();
    if(error || !row) throw new Error('diagnostic_order_unavailable');
    const change=grantFromCheckout(row,object,mode);
    if(change){
      const {error}=await db.from(table).update({...change,paid_at:new Date().toISOString(),checkout_url:null})
        .eq('id',row.id).eq('state','pending').eq('checkout_id',row.checkout_id);
      if(error)throw new Error('diagnostic_grant_failed');
    }
    return true;
  }
  if((type==='refund.created'||type==='dispute.created') && !object.subscription &&
    !data(object.transaction).subscription){
    const txn=data(object.transaction);
    if(typeof txn.id!=='string')return false;
    const db=createAdminClient();
    const {data:row,error}=await db.from(table).select('*').eq('mode',mode).eq('transaction_id',txn.id).maybeSingle();
    if(error||!row)throw new Error('diagnostic_reversal_needs_review');
    const change=reversal(row,type,object);
    if(change){
      const {error}=await db.from(table).update({state:change,revoked_at:new Date().toISOString()}).eq('id',row.id).eq('state','paid');
      if(error)throw new Error('diagnostic_revoke_failed');
    }
    return true;
  }
  return false;
}
