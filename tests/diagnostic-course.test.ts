import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptSample,coaching,course,nextStage,windowFor} from '../src/lib/diagnostic-course.ts';
import type {Sample} from '../src/lib/aim-check.ts';
test('two five-setting blocks, correction, repeat, fresh transfer, independent baseline',()=>{
 const c=course(800,1);const history:Sample[]=[];
 for(let round=0;round<14;round++){
  const s=nextStage(c,history)!;
  const incoming={...s,attempts:25,hits:s.sens===1.05?24:19,time:440,accuracy:100,pace:9999};
  assert.equal(acceptSample(c,history,{...incoming,seed:-1}),null);
  assert.equal(acceptSample(c,history,{...incoming,attempts:19}),null);
  const sample=acceptSample(c,history,incoming)!;
  assert.ok(sample.accuracy<100 && sample.pace<100);
  history.push(sample);
 }
 assert.equal(history[10].seconds,30);
 assert.equal(history[10].sens,1.05);
 assert.notEqual(history[11].seed,history[12].seed);
 assert.equal(history[12].seed,history[13].seed);
 assert.equal(nextStage(c,history),null);
});
test('direction counts must fit within misses and change the correction cue',()=>{
 const c=course(800,1),s={...c.stages[0],attempts:25,hits:17,time:330};
 assert.equal(acceptSample(c,[],{...s,short:9}),null);
 assert.equal(acceptSample(c,[],{...s,long:-1}),null);
 assert.match(coaching([acceptSample(c,[],{...s,long:6})!]),/Brake/);
 assert.match(coaching([acceptSample(c,[],{...s,short:6})!]),/Finish/);
 assert.match(coaching([acceptSample(c,[],{...s,short:3,long:3})!]),/direct line/);
});
test('full 7-day retest window even after day 30; invalid dates fail closed',()=>{
 const paid='2026-01-01T12:00:00Z',finished='2026-01-31T11:59:59Z';
 const at=Date.parse('2026-02-06T12:00:00Z');
 assert.equal(windowFor(paid,null,null,Date.parse(finished)),'initial');
 assert.equal(windowFor(paid,null,null,at),'expired');
 assert.equal(windowFor(paid,finished,null,at),'retest');
 assert.equal(windowFor(paid,finished,null,at+86400000),'expired');
 assert.equal(windowFor(paid,finished,new Date(at).toISOString(),at),'done');
 assert.equal(windowFor('invalid',null,null,at),'expired');
});