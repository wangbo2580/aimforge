import {demoHeader} from '../src/lib/demo-header.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
test('only map and build are extracted from a synthetic bounded demo header',()=>{
 const header=[...Buffer.from('PBDEMS2\0'),...Array(8).fill(0)];
 const fields=[26,4,...Buffer.from('name'),42,9,...Buffer.from('de_mirage'),104,123];
 const data=new Uint8Array([...header,1,0,fields.length,...fields]);
 assert.deepEqual(demoHeader(data),{map:'de_mirage',build:123});
 for(let i=0;i<data.length;i++)assert.throws(()=>demoHeader(data.slice(0,i)));
 data[16]=65;assert.throws(()=>demoHeader(data),/Compressed/);
 data[0]=0;assert.throws(()=>demoHeader(data),/Incomplete/);
});