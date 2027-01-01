import test from 'node:test';
import assert from 'node:assert/strict';
import {split,fromLog,makePlan,readPlanHash,focuses} from '../src/lib/practice-window.ts';

test('first shots split on vector length at ten degrees inclusive',()=>{
 const r=fromLog('6,8,1\n10.01,0\n8，1\n-9 12 1').result;
 assert.deepEqual(r?.micro,{hits:2,n:2});
 assert.deepEqual(r?.wide,{hits:1,n:2});
 assert.deepEqual(r?.total,{hits:3,n:4});
 assert.equal(r?.focus,null);
 assert.equal(r?.gap,50);
});
test('invalid or clipped logs are rejected as a whole',()=>{
 for(const bad of ['','2,','10,1.5','2,9,0,0','-5,1','0,0,1','360,1,0','1.000001,0','1,1\n'.repeat(501),' '.repeat(16000)+'3,0'])assert.ok(!fromLog(bad).result);
 assert.equal(fromLog('2,1\n3,c').line,2);
 assert.equal(fromLog('360,1\n'.repeat(500)).result?.wide.n,500);
});
test('both samples must qualify and unequal denominators are weighted',()=>{
 const s=(hits:number,n:number)=>split({hits,n},{hits:11,n:20});
 assert.equal(s(16,20)?.focus,'wide');
 assert.equal(s(16,19)?.focus,null);
 assert.equal(s(0,0)?.gap,null);
 assert.equal(s(22,40)?.focus,null);
 assert.equal(s(3,20)?.focus,'micro');
 assert.equal(s(16,20)?.total.hits,27);
 assert.equal(s(1,0),null);
 assert.equal(s(1,1.5),null);
 assert.equal(s(0,10000),null);
 assert.equal(split({hits:0,n:0},{hits:0,n:0}),null);
});
test('timed schedule includes each transition, protects buffer and caps repeats',()=>{
 for(const [n,items] of [[29,''],[30,'micro'],[74,'micro'],[75,'micro micro'],[90,'quick'],[135,'quick micro'],[299,'quick micro micro'],[300,'full'],[479,'full micro micro'],[480,'full assessment micro'],[525,'full assessment micro micro']] as const)
 assert.equal(makePlan(n+30,30,'micro')?.steps.map(x=>x.slug).join(' '),items);
 for(const focus of focuses)for(let n=1;n<=3600;n++){
  const p=makePlan(n,Math.floor(n/8),focus)!;
  assert.equal(p.active+p.switches+p.left+p.reserve,n);
  assert.ok(p.left>=0&&p.steps.length<=4);
  assert.equal(p.switches,Math.max(0,p.steps.length-1)*15);
 }
});
test('share link validates the full schedule',()=>{
 assert.deepEqual(readPlanHash('#plan-1-180-30-wide'),{seconds:'180',reserve:'30',focus:'wide'});
 for(const raw of ['#plan-1-30-31-wide','#plan-2-30-0-wide','#plan-1-3601-0-wide','#plan-1-0-0-wide','#plan-1-30-0-other','#plan-1-50-0-wide/'])assert.equal(readPlanHash(raw),null);
});
