import assert from 'node:assert/strict';
import test from 'node:test';
import {outcomes,paceChoice} from '../src/lib/decisions';
test('assign each resolved target once, distinguish first attempts from closed targets',()=>{
  assert.deepEqual(outcomes(['24','15','20','7']),{total:27,recovered:5,late:4,untouched:3,initial:15/24,eventual:20/24,recovery:5/9,cleared:20/27});
  for(let f=0;f<=16;f++)for(let h=0;h<=f;h++)for(let t=h;t<=f;t++)for(let missing=0;missing<=3;missing++){
    if(!f&&!missing)continue;
    const result=outcomes([f,h,t,f-t+missing].map(String))!;
    assert.equal(result.untouched,missing);
    assert.equal(h+result.recovered+result.late+result.untouched,result.total);
    assert.equal(result.recovery===null,f===h);
  }
});
test('reject double counting and invalid whole counts',()=>{
  for(const x of ['1 1 0 0','3 0 1 1','1 0 2 2','0 0 0 0','2.5 0 0 3','-1 0 0 2',' 0 0 3'])assert.equal(outcomes(x.split(' ')),null);
});
test('pace comparison uses integer thresholds, minimum accuracy before volume',()=>{
  const pick=(s:string)=>paceChoice(s.split(' '));
  assert.equal(pick('30 75 18 22 21 30')?.winner,'A');
  assert.equal(pick('30 75 18 22 21 30')?.b.margin,-2);
  assert.equal(pick('30 70 18 22 21 30')?.winner,'B');
  assert.equal(pick('30 80 4 5 4 4')?.winner,'tie');
  assert.equal(pick('30 80 79999 100000 0 1')?.winner,'reset');
  assert.equal(pick('30 100 0 2 1 1')?.winner,'B');
  for(const x of ['0 1 2 2 2 2','1 0 0 1 0 1','1 101 0 1 0 1','1 2 3 2 2 2','1 2 0 0 1 2'])assert.equal(pick(x),null);
});
