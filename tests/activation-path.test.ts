import { CS2_QUICK_WARMUP_STEPS, CS2_WARMUP_STEPS, RIFLE_ENTRY_STEPS, AWP_FLICK_STEPS,
  SPRAY_TRANSFER_STEPS, getAdaptiveStepConfig } from '../src/lib/training-routines.ts';
import { resolveTrainingConfigForMode } from '../src/lib/training-difficulty.ts';
import { SCORING_VERSION } from '../src/lib/game/runtime.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { trainingCapability, pointerLockOutcomeEvent } from '../src/lib/training-capability.ts';
import { buildResumeSetup } from '../src/lib/resume-training.ts';
import { firstSessionGuidance } from '../src/lib/first-session-guidance.ts';
import { buildTrainingComparisonKey } from '../src/lib/training-comparison.ts';
import { isQualifiedHistoryOffer } from '../src/lib/qualified-offer.ts';
import type { TrainingResult } from '../src/types/game';

const now = Date.parse('2026-09-19T12:00:00Z');
function run(patch: Partial<TrainingResult> = {}): TrainingResult {
  const value: TrainingResult = { trainingType:'flicking', timestamp:now, duration:30, config:{duration:30,targetSize:'medium',targetDistance:'medium',targetLifetimeMs:2000}, score:70, accuracy:70, hits:7, clickMisses:3, expiredTargets:0, misses:3,totalTargets:10,avgReactionTime:400,bestReactionTime:200,inputMode:'raw',aimEngine:'angular',engineVersion:'angular-v2',scoringVersion:'flicking-v2',sensitivityFactor:0.044,runValidity:'valid',sensitivityProfile:{game:'cs2',sensitivity:2,dpi:800,cm360:26,calibrationMultiplier:1},...patch };
  value.comparisonKey=buildTrainingComparisonKey({...value,engineVersion:value.engineVersion!,scoringVersion:value.scoringVersion!});
  return value;
}
test('capability gate uses actual input APIs and does not blacklist tablets with mice',()=>{
  assert.equal(trainingCapability({pointerLock:true,coarsePointer:true,finePointer:false}),'touch-only');
  assert.equal(trainingCapability({pointerLock:false,coarsePointer:false,finePointer:true}),'capture-unavailable');
  assert.equal(trainingCapability({pointerLock:true,coarsePointer:true,finePointer:true}),'mouse-ready');
  assert.equal(trainingCapability({pointerLock:true,coarsePointer:false,finePointer:true}),'mouse-ready');
});
test('cancelled and unavailable capture are separate from real failures',()=>{
  assert.equal(pointerLockOutcomeEvent('cancelled'),'pointer_lock_cancelled');
  assert.equal(pointerLockOutcomeEvent('unsupported'),'pointer_lock_unavailable');
  for(const reason of ['permission','timeout','browser_error','input_mode_changed'])assert.equal(pointerLockOutcomeEvent(reason),'pointer_lock_failed');
});
test('resume restores immutable drill and exact sensitivity without mutating history',()=>{
  const value=run(); const original=structuredClone(value); const setup=buildResumeSetup(value)!;
  assert.equal(setup.config.difficultyLevel,'custom');
  assert.equal(setup.sensitivity.sensitivity*setup.sensitivity.mYaw!*setup.sensitivity.calibrationMultiplier!,value.sensitivityFactor);
  assert.equal(setup.expectedInput,'raw');
  assert.deepEqual(value,original);
  assert.equal(buildTrainingComparisonKey({...value,config:setup.config,engineVersion:value.engineVersion!,scoringVersion:value.scoringVersion!}),value.comparisonKey);
});
test('missing, old, forged or invalid snapshots never claim automatic restoration',()=>{
  const good=run();
  for(const value of [{trainingType:'flicking' as const}, {...good,sensitivityProfile:undefined}, {...good,comparisonKey:'forged'}, {...good,engineVersion:'legacy'},run({runValidity:'incomplete'}),run({inputMode:'browser-fallback'}),run({sensitivityProfile:{...good.sensitivityProfile!,dpi:NaN}}),run({config:{...good.config,targetLifetimeMs:0}})])assert.equal(buildResumeSetup(value),null);
});
test('single-run cue distinguishes missed clicks from expirations without changing sensitivity',()=>{
  assert.deepEqual(firstSessionGuidance(run(),now),{focus:'click-control',observed:30});
  const expired=run({hits:10,clickMisses:0,accuracy:100,expiredTargets:5});
  assert.equal(firstSessionGuidance(expired,now).focus,'target-window');
  assert.deepEqual(firstSessionGuidance(run({hits:10,clickMisses:0,accuracy:100}),now),{focus:'repeat-control',observed:100});
});
test('low-confidence or incomplete evidence receives no measured weakness cue',()=>{
  for(const validity of ['incomplete','low-confidence'] as const)assert.deepEqual(firstSessionGuidance(run({runValidity:validity}),now),{focus:'input-check',observed:null});
  assert.equal(firstSessionGuidance(run({timestamp:now+1000}),now).focus,'input-check');
});
test('tracking cue requires sustained input and consistent measured accuracy',()=>{
  const tracking=run({trainingType:'tracking',scoringVersion:'tracking-v2',config:{duration:30,targetSize:'medium',speed:'medium',movePattern:'strafe'},totalActiveTime:24000,trackingTime:16800,accuracy:70});
  assert.deepEqual(firstSessionGuidance(tracking,now),{focus:'tracking-control',observed:70});
  assert.equal(firstSessionGuidance({...tracking,totalActiveTime:1000},now).focus,'input-check');
});
test('qualified offers reject non-finite or fractional day counts',()=>{
  for(const days of [Infinity,NaN,2.5,-1])assert.equal(isQualifiedHistoryOffer({trigger:'cross_day_history_ready',training_day_count:days,has_cross_day_comparison:true}),false);
});

test('all warm-up and role drills can restore their exact settings, including 90s', () => {
  for (const step of [...CS2_QUICK_WARMUP_STEPS, ...CS2_WARMUP_STEPS, ...RIFLE_ENTRY_STEPS,
    ...AWP_FLICK_STEPS, ...SPRAY_TRANSFER_STEPS]) {
    const adaptive = getAdaptiveStepConfig(step, []);
    assert.ok(adaptive.duration && adaptive.targetSize, step.id);
    const config = resolveTrainingConfigForMode({
      ...adaptive, duration: adaptive.duration, targetSize: adaptive.targetSize, difficultyLevel: 'custom',
    }, step.type);
    const value = run({ trainingType: step.type, scoringVersion: SCORING_VERSION[step.type],
      duration: config.duration, config });
    const setup = buildResumeSetup(value);
    assert.ok(setup, step.id);
    assert.deepEqual(setup.config, config);
  }
});
