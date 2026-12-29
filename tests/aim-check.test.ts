import test from 'node:test';
import assert from 'node:assert/strict';
import {replaceRound,sufficient,compare,consistentChoice,plan,target,validSettings, type Stage} from '../src/lib/aim-check.ts';

const score=(s:Stage,hits:number,attempts=25)=>({...s,time:390,attempts,hits,accuracy:100*hits/attempts,pace:60*hits/s.seconds});
test('fair pair with a blinded order, unchanged original and repeatable target list',()=>{
 const [a,b]=plan(1.2,'trial',-5,()=>0);
 assert.deepEqual([a.sens,b.sens],[1.14,1.2]);
 for(let i=0;i<40;i++)assert.deepEqual(target(a,i,140),target(b,i,140));
 assert.equal(compare(score(b,19),score(a,20)),'candidate');
 assert.equal(compare(score(b,20),score(a,19,22)),'tradeoff');
 assert.equal(compare(score(b,19),score(a,19,19)),'insufficient');
 assert.equal(compare(score(b,20),score(a,20)),'close');
});
test('two complete five-setting blocks with independent seeds and no repeat at the boundary',()=>{
 const sequence=plan(1,'full',5,()=>0.999);
 assert.equal(sequence.length,10);
 assert.notEqual(sequence[4].sens,sequence[5].sens);
 for (const half of [sequence.slice(0,5),sequence.slice(5)])assert.equal(new Set(half.map(s=>s.sens)).size,5);
 assert.notEqual(sequence[0].seed,sequence[5].seed);
 const samples=sequence.map(s=>score(s,s.sens===1?18:20));
 assert.equal(consistentChoice(samples,1),0.95);
 assert.equal(consistentChoice(samples.map((s,i)=>i<5?s:score(s,20)),1),null);
});
test('assessment covers six distinct checks, bounded targets and rejects bad input',()=>{
 const seq=plan(1,'assessment',5);
 assert.equal(new Set(seq.map(s=>s.task)).size,6);
 for(const s of seq)for(let i=0;i<80;i++){
 const {x,y,radius:r}=target(s,i,410*i);
 assert.ok(x>=r && x<=960-r && y>=r && y<=440-r);
 }
 assert.equal(validSettings(800,1.2),true);
 for(const n of [0,-1,NaN,Infinity]) assert.equal(validSettings(n,1.2)||validSettings(800,n),false);
});
test('repair a short sample, keep the blind order and reject substitutions',()=>{
 const [base,other]=plan(1.2,'trial',5,()=>.8);
 const pair=[score(base,15,20),score(other,12,19)];
 assert.ok(!sufficient(pair[1]));
 const fixed=replaceRound(pair,1,score(other,16,20));
 assert.equal(fixed[0],pair[0]);
 assert.equal(fixed[1].attempts,20);
 assert.ok(fixed.every(sufficient));
 assert.equal(replaceRound(fixed,0,score(base,20,20)),fixed);
 for(const changed of [{seconds:30},{seed:1},{sens:2},{task:'tracking' as const}]){
   assert.equal(replaceRound(pair,1,score({...other,...changed},16,20)),pair);
 }
 assert.equal(sufficient(score({...other,task:'tracking'},0,500)),true);
});

import {challengeFromHash,challengeHash,challengeStage} from '../src/lib/aim-check.ts';
test('public challenge has a strict version, task only and reproducible positions',()=>{
  assert.equal(challengeFromHash('#drill-v2-wide'),null);
  assert.equal(challengeFromHash('#drill-v1-wide?email=x'),null);
  assert.equal(challengeFromHash('#drill-v1-constructor'),null);
  assert.equal(challengeFromHash(challengeHash('wide')),'wide');
  assert.deepEqual(challengeStage('wide',1.2),{task:'wide',sens:1.2,seed:47,seconds:30});
});
