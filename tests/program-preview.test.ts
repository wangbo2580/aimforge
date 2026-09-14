import test from 'node:test';
import assert from 'node:assert/strict';
import {buildProgramPreview} from '../src/lib/program-preview.ts';
import {buildPersonalProgram} from '../src/lib/personal-program.ts';
import {buildTrainingComparisonKey} from '../src/lib/training-comparison.ts';
import type {TrainingResult} from '../src/types/game';
const now=Date.parse('2026-09-14T12:00:00Z');
const history:TrainingResult[]=Array.from({length:3},(_,i)=>{
 const r:TrainingResult={trainingType:'flicking',timestamp:now-i*86400000,score:70,accuracy:70,hits:7,clickMisses:3,expiredTargets:0,misses:3,totalTargets:10,avgReactionTime:400,bestReactionTime:200,duration:30,config:{duration:30,targetSize:'medium',targetDistance:'medium',targetLifetimeMs:2000,difficultyLevel:'custom'},inputMode:'raw',aimEngine:'angular',engineVersion:'angular-v2',scoringVersion:'flicking-v1',sensitivityFactor:0.044,runValidity:'valid',sensitivityProfile:{game:'cs2',sensitivity:2,dpi:800,cm360:26,calibrationMultiplier:1}};
 r.comparisonKey=buildTrainingComparisonKey({...r,engineVersion:r.engineVersion!,scoringVersion:r.scoringVersion!});return r;
});
test('preview deduplicates current result and uses exactly the Pro rules',()=>{
 const p=buildProgramPreview(history,history[0],now);
 const paid=buildPersonalProgram(history.map(r=>({...r,id:`${r.trainingType}:${r.timestamp}`})),'flicking',now);
 assert.equal(p.baselineCount,3);assert.deepEqual(p.evidence,paid.evidence);assert.deepEqual(p.adjustment,paid.adjustment);
});
test('preview never borrows another configuration or invents same-day diagnosis',()=>{
 const changed={...history[0],comparisonKey:'different'};
 assert.equal(buildProgramPreview(history,changed,now).tasks.length,0);
 const sameDay=history.map((r,i)=>({...r,timestamp:now-i*1000}));
 assert.equal(buildProgramPreview(sameDay,sameDay[0],now).tasks.length,0);
});
test('old scoring contracts and fallback input cannot unlock an offer',()=>{
 assert.equal(buildProgramPreview(history.map(r=>({...r,scoringVersion:'legacy'})),{...history[0],scoringVersion:'legacy'},now).tasks.length,0);
 assert.equal(buildProgramPreview(history.map(r=>({...r,inputMode:'browser-fallback'})),{...history[0],inputMode:'browser-fallback'},now).tasks.length,0);
});
