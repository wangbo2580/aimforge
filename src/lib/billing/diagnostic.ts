export const sku='aim-diagnostic-v1';
export const cents=299;
type Data=Record<string,unknown>;
export type DiagnosticRow={id:string;user_id:string;mode:'prod'|'test';product_id:string;checkout_id:string|null;state:'pending'|'paid'|'refunded'|'disputed';provider_order:string|null;transaction_id:string|null};
const obj=(v:unknown):Data=>v&&typeof v==='object'&&!Array.isArray(v)?v as Data:{};
const id=(v:unknown)=>typeof v==='string'?v:obj(v).id;
export function grantFromCheckout(row:DiagnosticRow, c:Data, mode:'prod'|'test') {
  const order=obj(c.order), meta=obj(c.metadata), txn=id(order.transaction);
  const expected=mode==='test'?['test','sandbox']:['prod','live','production'];
  if(row.mode!==mode || !expected.includes(String(c.mode)) ||
     (order.mode!=null && !expected.includes(String(order.mode))) ||
     !row.checkout_id || c.id!==row.checkout_id || c.request_id!==row.id ||
     c.status!=='completed' || c.subscription || order.subscription || order.type!=='onetime' ||
     meta.userId!==row.user_id || meta.orderId!==row.id || meta.sku!==sku ||
     id(c.product)!==row.product_id || id(order.product)!==row.product_id ||
     order.status!=='paid' || order.amount!==cents || order.amount_paid!==cents || order.amount_due!==cents || order.currency!=='USD' ||
     (c.units!=null && c.units!==1) || (order.discount!=null && order.discount!==0) ||
     typeof order.id!=='string'||!order.id|| typeof txn!=='string'||!txn ||
     (row.provider_order && row.provider_order!==order.id) || (row.transaction_id && row.transaction_id!==txn))
      throw new Error('diagnostic_payment_mismatch');
  if(row.state!=='pending')return null;
  return {state:'paid' as const,provider_order:order.id,transaction_id:txn};
}
export function reversal(row:DiagnosticRow, event:string, data:Data){
  const transaction=obj(data.transaction);
  if(row.transaction_id!==transaction.id || !row.transaction_id ||
    (transaction.order && id(transaction.order)!==row.provider_order)) throw new Error('diagnostic_transaction_mismatch');
  if(row.state!=='paid') return null;
  if(event==='dispute.created')return 'disputed';
  if(event!=='refund.created'||data.status!=='succeeded'||!data.refund_currency||
     data.refund_currency!==transaction.currency || typeof transaction.amount_paid!=='number' ||
     transaction.amount_paid<=0 || typeof data.refund_amount!=='number' ||data.refund_amount<transaction.amount_paid)return null;
  return 'refunded';
}
