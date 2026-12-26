import test from 'node:test';
import assert from 'node:assert/strict';
import {grantFromCheckout,reversal,sku,type DiagnosticRow} from '../src/lib/billing/diagnostic.ts';
import {checkoutLink} from '../src/lib/billing/diagnostic-repository.ts';
test('checkout must belong to Creem and match the stored product, mode and checkout',()=>{
 const path='/checkout/prod_a/ch_b',host='https://creem.io';
 assert.equal(checkoutLink(host+path,'prod','prod_a','ch_b'),host+path);
 for(const bad of [host+'/test'+path,host+'.example'+path,host+path+'x'])
  assert.throws(()=>checkoutLink(bad,'prod','prod_a','ch_b'));
});
const row:DiagnosticRow={id:'local',user_id:'owner',mode:'test',product_id:'test_product',checkout_id:'ch_fixture',state:'pending',provider_order:null,transaction_id:null};
const order={id:'order',transaction:'txn',status:'paid',amount:299,amount_paid:299,amount_due:299,type:'onetime',currency:'USD',product:row.product_id};
const c={id:row.checkout_id,mode:'sandbox',request_id:row.id,status:'completed',product:{id:row.product_id},order,metadata:{sku,userId:row.user_id,orderId:row.id}};
const paid:DiagnosticRow={...row,...grantFromCheckout(row,c,'test')};
test('one-time grant is bound to a single signed checkout and cannot revive a reversed order',()=>{
 assert.equal(paid.state,'paid');
 for(const state of ['paid','refunded','disputed'] as const)assert.equal(grantFromCheckout({...paid,state},c,'test'),null);
});
test('mismatch or subscription cannot grant diagnosis',()=>{
 for(const patch of [{id:'other'},{request_id:'wrong'},{mode:'prod'},{metadata:{...c.metadata,userId:'someone'}},{subscription:{}},{units:2},{product:'monthly'},{status:'pending'},
 ...[{status:'unpaid'},{product:'annual'},{currency:'EUR'},{amount:499},{amount_paid:0},{amount_due:99},{type:'recurring'},{transaction:null}].map(p=>({order:{...order,...p}}))])
  assert.throws(()=>grantFromCheckout(row,{...c,...patch},'test'));
 assert.throws(()=>grantFromCheckout(row,c,'prod'));
});
test('full refund is based on transaction currency, partial refund stays pending review',()=>{
 const refund={transaction:{order:'order',id:'txn',currency:'EUR',amount_paid:319},refund_amount:319,status:'succeeded',refund_currency:'EUR'};
 assert.equal(reversal(paid,'refund.created',refund),'refunded');
 assert.equal(reversal(paid,'refund.created',{...refund,refund_currency:'USD'}),null);
 assert.equal(reversal(paid,'refund.created',{...refund,refund_amount:299}),null);
 assert.equal(reversal(paid,'dispute.created',refund),'disputed');
 assert.throws(()=>reversal(paid,'dispute.created',{transaction:{id:'other'}}));
});
