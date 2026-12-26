import {createAdminClient} from '@/lib/supabase/admin';
import {grantFromCheckout,reversal,sku} from './diagnostic';
import {checkoutConfiguration,creemMode,isPlaceholder,planForProductId} from '@/lib/creem/config';
export const table='aim_diagnostic_orders';
export function diagnosticProduct(){
  const mode=creemMode(), product=process.env.CREEM_PRODUCT_DIAGNOSTIC?.trim();
  // Sandbox gate until report delivery and recovery have been verified end to end.
  if(!mode || mode!=='test' || process.env.DIAGNOSTIC_CHECKOUT!=='sandbox' ||
    !checkoutConfiguration().enabled || !product || isPlaceholder(product) || planForProductId(product))return null;
  return product;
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
    (data(data(object.checkout).metadata).sku===sku || process.env.CREEM_PRODUCT_DIAGNOSTIC)){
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
