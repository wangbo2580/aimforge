import test from 'node:test';
import assert from 'node:assert/strict';
import { observeActivity, trainingOutcomeEvent, type ActivityStorage } from '../src/lib/activity-measurement.ts';
import { paypalApprovalUrl, subscriptionPlan } from '../src/lib/checkout-response.ts';
import { isQualifiedHistoryOffer } from '../src/lib/qualified-offer.ts';
const at = (day: number) => Date.UTC(2026, 8, day, 12);
function memory(): ActivityStorage {
  const data = new Map<string,string>();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v);}};
}
test('visits and completed training have separate cohorts; same day is deduplicated', () => {
  const storage=memory();
  assert.equal(observeActivity(storage,'visit',at(1))[0].params.observed_day_number,1);
  assert.deepEqual(observeActivity(storage,'visit',at(1)),[]);
  assert.equal(observeActivity(storage,'training',at(3))[0].params.days_since_cohort_start,0);
  assert.deepEqual(observeActivity(storage,'training',at(3)),[]);
  const next=observeActivity(storage,'training',at(6))[0];
  assert.equal(next.params.days_since_cohort_start,3);
  assert.equal(next.params.observed_day_number,2);
  assert.equal(next.name,'training_day_completed_v2');
});
test('day rollover does not depend on tab session or old return flags',()=>{
  const storage=memory(); storage.setItem('cs2practice:visitTracked','1');
  observeActivity(storage,'visit',Date.UTC(2026,8,1,23,59));
  assert.equal(observeActivity(storage,'visit',Date.UTC(2026,8,2,0,1))[0].params.days_since_cohort_start,1);
});
test('blocked reads/writes and invalid dates do not break interactions',()=>{
  assert.deepEqual(observeActivity({getItem(){throw Error();},setItem(){}},'visit',at(1)),[]);
  assert.deepEqual(observeActivity({getItem(){return null;},setItem(){throw Error();}},'training',at(1)),[]);
  assert.deepEqual(observeActivity(memory(),'training',NaN),[]);
});
test('corrupt and future state start a new observed cohort, not a fake return',()=>{
  for(const raw of ['{','null',JSON.stringify({first:'2026-02-30',last:'2026-09-01',days:2}),JSON.stringify({first:'2099-01-01',last:'2099-01-01',days:1})]) {
    const storage=memory(); storage.setItem('cs2practice:training-observation:v2',raw);
    assert.equal(observeActivity(storage,'training',at(3))[0].params.observed_day_number,1);
  }
});
test('incomplete runs cannot inflate the completion event',()=>{
  assert.equal(trainingOutcomeEvent('incomplete'),'training_incomplete');
  assert.equal(trainingOutcomeEvent('valid'),'complete_training');
  assert.equal(trainingOutcomeEvent('low-confidence'),'complete_training');
});
test('checkout accepts only official HTTPS approval destinations',()=>{
  assert.ok(paypalApprovalUrl('https://www.paypal.com/webapps/billing/subscriptions?ba_token=example'));
  assert.ok(paypalApprovalUrl('https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=example'));
  for(const value of [null,'javascript:alert(1)','https://www.paypal.com.evil.test/','https://www.paypal.com@evil.test/','http://www.paypal.com/','https://www.paypal.com:8443/','/account']) assert.equal(paypalApprovalUrl(value),null);
});
test('generic or incomparable Pro impressions are excluded from qualified offers',()=>{
  const qualified={trigger:'cross_day_history_ready',training_day_count:2,has_cross_day_comparison:true};
  assert.equal(isQualifiedHistoryOffer(qualified),true);
  for(const params of [{}, {...qualified,training_day_count:1},{...qualified,has_cross_day_comparison:false},{...qualified,trigger:'header'}]) assert.equal(isQualifiedHistoryOffer(params),false);
});
test('missing or invalid plans cannot silently select monthly billing',()=>{
  assert.equal(subscriptionPlan({plan:'monthly'}),'monthly');
  assert.equal(subscriptionPlan({plan:'annual'}),'annual');
  for (const value of [null, {}, [], 'annual', {plan:'invalid'}]) assert.equal(subscriptionPlan(value),null);
});
