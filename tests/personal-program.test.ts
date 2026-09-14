import assert from 'node:assert/strict';
import test from 'node:test';
import {buildPersonalProgram,eligibleProgramRun,restoreProgramSensitivity,nextProgramSeed,resumeProgramSchedule,type ProgramRun} from '../src/lib/personal-program.ts';
import {sensitivityToAngularDegrees} from '../src/lib/sensitivity.ts';
import {buildTrainingComparisonKey} from '../src/lib/training-comparison.ts';
const now=Date.parse('2026-09-14T12:00:00Z');
function run(id:number,patch:Partial<ProgramRun>={}):ProgramRun{
  const value:ProgramRun={id:String(id),trainingType:'flicking',score:70,accuracy:70,avgReactionTime:500,bestReactionTime:300,totalTargets:10,hits:7,misses:3,clickMisses:3,expiredTargets:0,duration:30,timestamp:now-(4-id)*86400000,config:{duration:30,targetSize:'medium',targetLifetimeMs:2000,targetDistance:'medium',difficultyLevel:'custom'},inputMode:'raw',aimEngine:'angular',engineVersion:'angular-v2',scoringVersion:'click-v2',sensitivityFactor:0.044,sensitivityProfile:{game:'cs2',sensitivity:2,dpi:800,cm360:26,calibrationMultiplier:1},runValidity:'valid',...patch};
  value.scoringVersion=patch.scoringVersion ?? `${value.trainingType}-v1`;
  value.comparisonKey=buildTrainingComparisonKey({...value,engineVersion:value.engineVersion!,scoringVersion:value.scoringVersion!});return value;
}
const seed=[run(1),run(2),run(3)];
test('measured endpoint evidence changes v2 prescription but never rewrites saved v1',()=>{
 const measured=seed.map(r=>({...r,hits:19,clickMisses:1,accuracy:95,aimEvidence:{version:'endpoint-v1' as const,samples:20,over:12,under:0,lateral:0,centered:8,pathSamples:20,efficiencySum:15}}));
 const preview=buildPersonalProgram(measured,'flicking',now);
 assert.equal(preview.signal,'click-control');assert.equal(preview.tasks[1].config.targetSize,'large');
 const pinned={runs:measured,start:'2026-09-14'};
 assert.equal(buildPersonalProgram(measured,'flicking',now,pinned).tasks[1].config.targetSize,'small');
 assert.equal(buildPersonalProgram(measured,'flicking',now,{...pinned,version:'personal-v2'}).tasks[1].config.targetSize,'large');
});
test('next-cycle strategy distinguishes incomplete, stable, mixed, declined and improved',()=>{
 const previous=buildPersonalProgram(seed,'flicking',now);
 assert.equal(nextProgramSeed(previous,seed,now+8*86400000).continuity.strategy,'rebuild');
 for(const [outcome,strategy] of [['stable','repeat'],['mixed','repeat'],['declined','recover'],['improved','advance']] as const){
  const p={...previous,tasks:previous.tasks.map(t=>({...t,completed:t.required})),review:{...previous.review!,state:outcome}};
  assert.equal(nextProgramSeed(p,seed,now+8*86400000).continuity.strategy,strategy);
 }
});
test('incomplete next cycle holds a controlled baseline rather than raising difficulty',()=>{
 const controlled=seed.map(r=>({...r,hits:19,clickMisses:1,accuracy:95}));
 const first=buildPersonalProgram(controlled,'flicking',now);
 const next=buildPersonalProgram(controlled,'flicking',now+8*86400000,nextProgramSeed(first,controlled,now+8*86400000));
 assert.equal(next.continuity?.cycle,2);assert.equal(next.adjustment,null);assert.equal(next.baseline?.id,first.baseline?.id);
});
test('reschedule moves incomplete rows without fabricating credit or altering baseline',()=>{
 const p=buildPersonalProgram(seed,'flicking',now);p.tasks[0].completed=2;
 const schedule=resumeProgramSchedule(p,now+2*86400000)!;
 assert.equal(schedule[0],'2026-09-14');assert.equal(schedule[1],'2026-09-16');
 const restored=buildPersonalProgram(seed,'flicking',now+2*86400000,{runs:seed,start:'2026-09-14',schedule});
 assert.equal(restored.tasks[1].completed,0);assert.equal(restored.baseline?.id,p.baseline?.id);
 p.tasks[2].completed=1;assert.equal(resumeProgramSchedule(p,now+3*86400000),null);
 assert.equal(resumeProgramSchedule(buildPersonalProgram(seed,'flicking',now),now+40*86400000),null);
});
test('all supported sensitivity profiles restore the exact factor despite rounded snapshots',()=>{
 for(const game of ['cs2','valorant','custom'] as const){
  const r=run(1,{sensitivityFactor:0.034567891,sensitivityProfile:{game,sensitivity:1.234,dpi:800,cm360:38.2,calibrationMultiplier:1.03}});
  const restored=restoreProgramSensitivity(r);assert.ok(restored);assert.ok(Math.abs(sensitivityToAngularDegrees(restored)-r.sensitivityFactor!)<1e-12);
 }
});
test('saved baseline survives the rolling history cutoff during its seven-day program',()=>{
 const old=seed.map((r,i)=>({...r,timestamp:now-(89.9-i)*86400000}));
 const initial=buildPersonalProgram(old,'flicking',now);
 const later=buildPersonalProgram([],'flicking',now+6*86400000,{runs:initial.baselineRuns,start:'2026-09-14'});
 assert.equal(later.tasks.length,7);assert.equal(later.baselineCount,3);assert.deepEqual(later.evidence,initial.evidence);
});
test('saved mixed-contract or duplicate-only seeds cannot produce a prescription',()=>{
 const other=run(3,{config:{...seed[0].config,targetSize:'large'}});
 assert.equal(buildPersonalProgram([],'flicking',now,{runs:[seed[0],seed[1],other],start:'2026-09-14'}).tasks.length,0);
 assert.equal(buildPersonalProgram([],'flicking',now,{runs:[seed[0],seed[0],seed[1]],start:'2026-09-14'}).tasks.length,0);
 assert.equal(eligibleProgramRun(run(1,{hits:7.5,accuracy:100*7.5/10.5}),now),false);
});
test('three multi-day matching runs produce one-field click prescription and seven tasks',()=>{
 const p=buildPersonalProgram(seed,'flicking',now);assert.equal(p.signal,'click-control');assert.equal(p.tasks.length,7);assert.equal(p.adjustment?.field,'targetSize');assert.equal(p.tasks[1].config.targetSize,'large');assert.equal(p.tasks[5].config.targetSize,'medium');assert.equal(p.tasks[3].required,0);
});
test('missing snapshots, unknown input, invalid rows and forged comparison keys are excluded',()=>{
 assert.equal(eligibleProgramRun(run(1,{scoringVersion:'legacy-v1'}),now),false);
 for(const bad of [run(1,{inputMode:'browser-fallback'}),run(1,{sensitivityProfile:undefined}),run(1,{runValidity:'low-confidence'}),run(1,{accuracy:100}),{...run(1),comparisonKey:'forged'}])assert.equal(eligibleProgramRun(bad,now),false);
});
test('same-day repetitions are not enough for personalized diagnosis',()=>{
 const p=buildPersonalProgram(seed.map((r,i)=>({...r,timestamp:now-i*1000})),'flicking',now);assert.equal(p.signal,'baseline');assert.equal(p.tasks.length,0);
});
test('a later second day unlocks a baseline even after many same-day runs',()=>{
 const repeats=Array.from({length:8},(_,i)=>run(i+10,{timestamp:now-86400000+i*1000}));
 const p=buildPersonalProgram([...repeats,run(30,{timestamp:now-1000})],'flicking',now);assert.equal(p.baselineDays,2);assert.equal(p.tasks.length,7);
});
test('sustained control offers only one harder parameter while keeping the retest unchanged',()=>{
 const controlled=seed.map(r=>({...r,hits:19,clickMisses:1,accuracy:95}));
 const p=buildPersonalProgram(controlled,'flicking',now);assert.equal(p.signal,'consolidate');assert.equal(p.adjustment?.field,'targetSize');assert.equal(p.tasks[1].config.targetSize,'small');assert.equal(p.tasks[5].config.targetSize,'medium');
});
test('expiry pressure is not mislabeled as missed-click control',()=>{
 const p=buildPersonalProgram(seed.map(r=>({...r,expiredTargets:7})),'flicking',now);assert.equal(p.signal,'target-window');assert.equal(p.adjustment?.field,'targetLifetimeMs');assert.equal(p.tasks[1].config.targetLifetimeMs,2300);
});
test('tracking prescription changes speed only and rejects short-held sampling',()=>{
 const tracking=seed.map((r,i)=>run(i+1,{trainingType:'tracking',config:{duration:30,targetSize:'medium',movePattern:'strafe',speed:'fast',difficultyLevel:'custom'},accuracy:60,totalActiveTime:30000,trackingTime:18000}));
 const p=buildPersonalProgram(tracking,'tracking',now);assert.equal(p.signal,'tracking-control');assert.equal(p.adjustment?.field,'speed');assert.equal(p.tasks[1].config.speed,'medium');assert.equal(eligibleProgramRun({...tracking[0],totalActiveTime:1000,trackingTime:600},now),false);
});
test('pinned baseline survives new easier-task scores and counts only matching dates',()=>{
 const initial=buildPersonalProgram(seed,'flicking',now);const task=initial.tasks[1];
 const work=run(20,{timestamp:Date.parse(task.date)+3600000,config:task.config});
 const later=now+2*86400000;
 const p=buildPersonalProgram([...seed,work,work,run(21,{timestamp:work.timestamp,config:seed[0].config})],'flicking',later,{runs:initial.baselineRuns,start:'2026-09-14'});
 assert.equal(p.id,initial.id);assert.equal(p.baseline?.id,initial.baseline?.id);assert.equal(p.tasks[1].completed,1);assert.equal(p.review?.retestAccuracy,null);
});
test('cross-day baseline-condition retests produce review; work configuration cannot contaminate it',()=>{
 const initial=buildPersonalProgram(seed,'flicking',now);
 const retests=[run(21,{timestamp:Date.parse('2026-09-19T12:00:00Z'),hits:9,clickMisses:1,accuracy:90,score:90}),run(22,{timestamp:Date.parse('2026-09-20T11:00:00Z'),hits:9,clickMisses:1,accuracy:90,score:90}),run(23,{timestamp:Date.parse('2026-09-20T12:00:00Z'),hits:9,clickMisses:1,accuracy:90,score:90})];
 const p=buildPersonalProgram([...seed,...retests],'flicking',Date.parse('2026-09-20T14:00:00Z'),{runs:initial.baselineRuns,start:'2026-09-14'});assert.equal(p.review?.state,'improved');assert.equal(p.review?.retestAccuracy,90);
});
