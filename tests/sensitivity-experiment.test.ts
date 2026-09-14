import test from 'node:test';import assert from 'node:assert/strict';
import {acceptsExperimentTrial,experimentSummary,experimentFactor,type SensitivityExperiment} from '../src/lib/sensitivity-experiment.ts';
import {buildTrainingComparisonKey} from '../src/lib/training-comparison.ts';
import type {ProgramRun} from '../src/lib/personal-program';
const start=Date.parse('2026-09-14T12:00:00Z');
const baseline:ProgramRun={id:'base',trainingType:'flicking',score:90,accuracy:90,avgReactionTime:500,bestReactionTime:200,totalTargets:100,hits:90,misses:10,clickMisses:10,expiredTargets:0,duration:30,timestamp:start-1000,config:{duration:30,targetSize:'medium',targetLifetimeMs:2000,targetDistance:'medium'},inputMode:'raw',aimEngine:'angular',engineVersion:'angular-v2',scoringVersion:'flicking-v1',sensitivityFactor:0.044,sensitivityProfile:{game:'cs2',sensitivity:2,dpi:800,cm360:26,calibrationMultiplier:1},runValidity:'valid'};
baseline.comparisonKey=buildTrainingComparisonKey({...baseline,engineVersion:baseline.engineVersion!,scoringVersion:baseline.scoringVersion!});
baseline.viewportWidth=1280;baseline.viewportHeight=720;baseline.devicePixelRatio=1;
function experiment():SensitivityExperiment{return {id:'e',createdAt:start,baseline,factorB:0.0396,hardware:'test',trials:[],revision:0};}
function trial(e:SensitivityExperiment):ProgramRun{const i=e.trials.length;const r={...baseline,id:String(i),timestamp:start+(i<4?0:86400000)+i*60000+1000,sensitivityFactor:experimentFactor(e,i)};r.comparisonKey=buildTrainingComparisonKey({...r,engineVersion:r.engineVersion!,scoringVersion:r.scoringVersion!});return r;}
test('ABBA / BAAB requires distinct days, exact contract, DPI and unique ordered runs',()=>{
 const e=experiment();for(let i=0;i<8;i++){const r=trial(e);assert.equal(acceptsExperimentTrial(e,r,start+2*86400000),true);assert.equal(acceptsExperimentTrial(e,{...r,comparisonKey:'forged'},start+2*86400000),false);e.trials.push(r);assert.equal(acceptsExperimentTrial(e,r,start+2*86400000),false);}
 assert.equal(experimentSummary(e).state,'inconclusive');
 const x=experiment();x.trials=[trial(x)];const next=trial(x);assert.equal(acceptsExperimentTrial(x,{...next,timestamp:next.timestamp+86400000},start+2*86400000),false);
});
test('contradictory days never become a recommended sensitivity',()=>{
 const e=experiment();for(let i=0;i<8;i++){const r=trial(e);const b=experimentFactor(e,i)===e.factorB;r.accuracy=b?(i<4?96:84):90;r.hits=r.accuracy;r.clickMisses=100-r.hits;e.trials.push(r);}
 assert.equal(experimentSummary(e).state,'inconclusive');
 for(let i=0;i<8;i++){if(experimentFactor(e,i)===e.factorB){e.trials[i].accuracy=96;e.trials[i].hits=96;e.trials[i].clickMisses=4;}}
 assert.equal(experimentSummary(e).state,'B-promising');
 e.trials.pop();assert.equal(experimentSummary(e).state,'collecting');
});
test('experiment rejects changed or missing viewport and display scaling',()=>{
 const e=experiment(),r=trial(e);
 assert.equal(acceptsExperimentTrial(e,r,start+86400000),true);
 e.trials.push(r);const next=trial(e);
 for(const patch of [{viewportWidth:900},{viewportHeight:600},{devicePixelRatio:2},{viewportWidth:undefined}])
  assert.equal(acceptsExperimentTrial(e,{...next,...patch},start+86400000),false);
});
