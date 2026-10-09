import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeCrosshair } from 'csgo-sharecode';
import { CURRENT_CROSSHAIR, readCurrentCrosshair, writeCurrentCrosshair } from '../src/lib/current-crosshair.ts';
import { decodeShareCode, encodeShareCode, DEFAULT_CROSSHAIR } from '../src/lib/crosshair-sharecode.ts';
import { buildLocalAimCoachDiagnosis, type AimCoachInput } from '../src/lib/aim-coach.ts';
import { interpretProgress } from '../src/lib/progress-interpretation.ts';
import { findPreviousDayComparableRun } from '../src/lib/training-days.ts';
import type { TrainingResult } from '../src/types/game';

const run: TrainingResult = { trainingType:'gridshot',score:100,accuracy:80,avgReactionTime:400,bestReactionTime:200,totalTargets:25,hits:20,misses:5,duration:30,timestamp:1,config:{duration:30,targetSize:'medium'},inputMode:'raw',runValidity:'valid',comparisonKey:'same-contract' };
const input: AimCoachInput = { results:[run],summary:{avgAccuracy:80,avgScore:100,avgReaction:400,rawInputRuns:1,weakMode:'gridshot',weakModeLabel:'Gridshot',recommendation:''} };

test('published current CS example is decoded and exported without loss',()=>{
  const sample='CSvbPubOq37zTGqtsPTP5QTrp5CB4xFXiKRLfzJsm49ZRe';
  const c=readCurrentCrosshair(sample);
  assert.equal(c.screenHeight,768);assert.equal(c.length,5);assert.equal(c.format,'cs2-v1');
  assert.equal(writeCurrentCrosshair(c),sample);
  assert.throws(()=>decodeShareCode('CSGO-sP6xU-TSyN9-sZcO5-2D48M-UppkP'),/current-format editor/);
});
test('V3 import upgrades outline and retains dimensions',()=>{
  const { outlineMode: _outlineMode,...c }=CURRENT_CROSSHAIR;void _outlineMode;
  const result=readCurrentCrosshair(encodeCrosshair({...c,format:'legacy-v3',outlineEnabled:true,screenHeight:1440}));
  assert.equal(result.format,'cs2-v1');assert.equal(result.outlineMode,1);assert.equal(result.screenHeight,1440);assert.equal(result.gap,c.gap);
});
test('old codes are preserved, not silently converted to pixel settings',()=>{
  const code=encodeShareCode(DEFAULT_CROSSHAIR);
  assert.equal(decodeShareCode(code).valid,true);
  assert.throws(()=>readCurrentCrosshair(code),/legacy V1/);
});
test('current editor rejects corrupt and out-of-range inputs',()=>{
  assert.throws(()=>readCurrentCrosshair('invalid'));
  assert.throws(()=>writeCurrentCrosshair({...CURRENT_CROSSHAIR,screenHeight:0}));
  assert.throws(()=>writeCurrentCrosshair({...CURRENT_CROSSHAIR,thickness:33}));
  assert.deepEqual(readCurrentCrosshair(writeCurrentCrosshair({...CURRENT_CROSSHAIR,style:8,outlineMode:2})),{...CURRENT_CROSSHAIR,style:8,outlineMode:2});
});
test('one run and duplicate current history cannot establish a trend',()=>{
  const result=buildLocalAimCoachDiagnosis({...input,history:[run]});
  assert.equal(result.confidence,'low');assert.equal(result.analysisRunCount,1);
  assert.doesNotMatch(result.headline,/weak point/i);
});
test('invalid latest run cannot borrow confidence from good history',()=>{
  for(const validity of ['incomplete','low-confidence'] as const){
    const result=buildLocalAimCoachDiagnosis({...input,results:[{...run,timestamp:3,runValidity:validity}],history:[run,{...run,timestamp:2}]});
    assert.equal(result.confidence,'low');assert.match(result.diagnosis,/cannot establish/i);
  }
});
test('reliable same-condition evidence is sorted chronologically',()=>{
  const result=buildLocalAimCoachDiagnosis({...input,results:[{...run,timestamp:3,accuracy:95}],history:[{...run,timestamp:2,accuracy:85},run]});
  assert.equal(result.analysisRunCount,3);assert.equal(result.confidence,'high');assert.match(result.diagnosis,/accuracy improved/);
});
test('pointer fallback and missing validity stay conservative in both languages',()=>{
  for(const locale of ['en','zh'] as const){
    const result=buildLocalAimCoachDiagnosis({...input,locale,results:[{...run,runValidity:undefined,inputMode:'browser-fallback'}],history:[run]});
    assert.equal(result.confidence,'low');
  }
});
test('progress explanation separates trade-offs from proof of improvement',()=>{
  assert.match(interpretProgress(10,-2),/trade-off/);
  assert.match(interpretProgress(-10,2),/cautious/);
  assert.match(interpretProgress(10,2),/not a lasting trend/);
});
test('cross-day progress refuses an incomplete or legacy-unknown baseline',()=>{
  const older={...run,timestamp:new Date(2026,8,20,12).getTime()};
  const newer={...run,timestamp:new Date(2026,8,21,12).getTime()};
  assert.ok(findPreviousDayComparableRun([older,newer]));
  assert.equal(findPreviousDayComparableRun([older,{...newer,runValidity:'incomplete'}]),null);
  assert.equal(findPreviousDayComparableRun([{...older,runValidity:undefined},newer]),null);
});
