import test from 'node:test';
import assert from 'node:assert/strict';
import {AimEvidenceSampler,readAimEvidence,aimEvidenceCue} from '../src/lib/game/aim-evidence.ts';
test('first-click classification follows the start-to-target axis in both directions',()=>{
  for(const direction of [1,-1]) {
    const s=new AimEvidenceSampler();
    for(const x of [12,8,10]){s.begin({yaw:0,pitch:0},{yaw:10*direction,pitch:0},1);s.firstClick({yaw:x*direction,pitch:0});}
    s.begin({yaw:0,pitch:0},{yaw:10*direction,pitch:0},1);s.firstClick({yaw:12*direction,pitch:3});
    const v=s.summary();assert.equal(v.over,1);assert.equal(v.under,1);assert.equal(v.centered,1);assert.equal(v.lateral,1);
  }
});
test('diagonal projection, once-per-target, pause exclusion, path efficiency',()=>{
 const s=new AimEvidenceSampler();s.begin({yaw:0,pitch:0},{yaw:10,pitch:10},1);
 s.move({yaw:14,pitch:14});s.firstClick({yaw:10,pitch:10});s.firstClick({yaw:12,pitch:12});
 assert.equal(s.summary().samples,1);assert.ok(s.summary().efficiencySum<1);
 s.begin({yaw:0,pitch:0},{yaw:10,pitch:0},1);s.abandon();s.firstClick({yaw:12,pitch:0});assert.equal(s.summary().samples,1);
});
test('invalid geometry or aggregates do not become evidence; missing is not zero',()=>{
 const s=new AimEvidenceSampler();s.begin({yaw:0,pitch:0},{yaw:0,pitch:0},1);s.firstClick({yaw:0,pitch:0});assert.equal(s.summary().samples,0);
 assert.equal(readAimEvidence({...s.summary(),samples:1}),null);assert.equal(readAimEvidence({...s.summary(),efficiencySum:NaN}),null);
 assert.equal(aimEvidenceCue([undefined]).kind,'insufficient');
 for(let i=0;i<20;i++){s.begin({yaw:0,pitch:0},{yaw:10,pitch:0},1);s.firstClick({yaw:12,pitch:0});}
 assert.equal(aimEvidenceCue([s.summary()]).kind,'over');
});
