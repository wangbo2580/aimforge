import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readiness,recovery} from '../src/lib/warmup-review.ts';

test('median and bounds remain exact across odd and even counts',()=>{
  assert.deepEqual(readiness('78, 82 80，81 79','75'),{band:'below',low:78,high:82,median:80,delta:-5,size:5});
  assert.deepEqual(readiness('76.2 78.3 80 81','78.3'),{band:'inside',low:76.2,high:81,median:79.15,delta:-.85,size:4});
  assert.equal(readiness('0 1 1','0').band,'inside');
  assert.equal(readiness('1 2 3','3.1').band,'above');
});
test('reject missing and invalid scores',()=>{
  for(const value of ['','-2','100.1','22.21','8e1','80%'])assert.equal(readiness('0,1,100',value).error,'value');
  for(const value of ['1 2','1 2 3 4 5 6 7 8'])assert.equal(readiness(value,'40').error,'count');
});
test('only one living pause is resumable and prior clean blocks are preserved',()=>{
  assert.equal(recovery(true,['paused','paused','keep'],true),null);
  for(const open of [true,false]){
    const plan=recovery(true,['keep','paused','todo'],open)!;
    assert.equal(plan.budget,60);assert.equal(plan.kept,1);
    assert.equal(plan.tasks[0].action,open?'resume':'retry');
    assert.equal(plan.tasks[1].name,'flicking');
  }
  assert.equal(recovery(false,['lag','keep','lag'],false)?.budget,180);
  assert.equal(recovery(false,['keep','keep','keep'],false)?.budget,0);
  assert.equal(recovery(false,['keep'],false),null);
});
