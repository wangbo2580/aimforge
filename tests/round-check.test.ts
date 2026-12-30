import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedChange,sampleGap} from '../src/lib/round-check.ts';

test('first presses exclude corrections and cross the map threshold at 20',()=>{
  assert.deepEqual(sampleGap('26','7','13'),{first:19,missing:1,rate:68.4,hit:70,miss:65});
  assert.equal(sampleGap('20','0','')?.missing,0);
  assert.equal(sampleGap('0','0','')?.missing,20);
  assert.equal(sampleGap('30','0','0')?.hit,3.2);
});
test('reject ambiguous counts and impossible hits',()=>{
  for (const s of ['-1','1.2','1e2','','NaN','1000000'])assert.equal(sampleGap(s,'0',''),null);
  assert.equal(sampleGap('5','5','0'),null);
  assert.equal(sampleGap('21','3','19'),null);
});
test('compare accuracy points and normalized hit pace without merging attempts',()=>{
  const a=['15','20','30'];
  assert.deepEqual(pairedChange(a,['18','25','30']),{durationMismatch:false,accuracy:-3,pace:6,rates:[75,72],paces:[30,36]});
  assert.deepEqual(pairedChange(a,['18','25','60']),{durationMismatch:true});
  for (const b of [['16','15','30'],['1','0','30'],['1','2','0'],['','2','3']])assert.equal(pairedChange(a,b),null);
});
