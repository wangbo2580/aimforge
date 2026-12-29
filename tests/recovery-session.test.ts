import assert from 'node:assert/strict';
import test from 'node:test';
import {RecoverySession,routeAt} from '../src/lib/recovery-session.ts';

test('acquisition, small gaps, a boundary loss and an open tail remain distinct',()=>{
  const s=new RecoverySession();
  for(let n=0;n<5;n++)s.move(n*1000);
  for(const [held,ms] of [[false,2000],[true,10000],[false,80],[true,5000],[false,100],[true,4000],[false,500],[true,7320],[false,1000]] as const)s.tick(held,ms);
  assert.deepEqual(s.result(),{valid:true,acquired:true,coverage:5,percent:87.7,losses:3,closed:[100,500],open:1000,mean:300,longest:500});
});
test('a run needs motion across distinct seconds, acquisition and full time',()=>{
  const s=new RecoverySession();
  s.tick(true,30000);
  for(let n=0;n<10;n++)s.move(n);
  assert.equal(s.result().valid,false);
  for(let n=1;n<5;n++)s.move(n*1000);
  assert.equal(s.result().valid,true);
  assert.equal(s.result().mean,null);
  const empty=new RecoverySession();
  for(let n=0;n<10;n++)empty.move(n*1000);
  empty.tick(false,30000);
  assert.equal(empty.result().valid,false);
  assert.equal(empty.result().losses,0);
  assert.equal(empty.result().open,null);
});
test('same route stays within the field and starts outside the cross',()=>{
  assert(routeAt(0).x>432);
  for(let i=0;i<=30000;i+=16){
    const point=routeAt(i);
    assert(point.x>=32&&point.x<=768&&point.y>=32&&point.y<=328);
    assert.deepEqual(point,routeAt(i));
  }
});
