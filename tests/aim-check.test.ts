import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,consistentChoice,plan,target,validSettings, type Stage} from '../src/lib/aim-check.ts';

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