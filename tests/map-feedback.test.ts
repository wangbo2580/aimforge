import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMapFeedback } from '../src/lib/map-feedback.ts';
import { readFeedbackJson } from '../src/lib/feedback-request.ts';

test('map context is bounded and never trusts a submitted verified status',()=>{
  const value=cleanMapFeedback({mapSlug:'mirage',calloutId:'market',mapIssue:'callout_correction',evidenceStatus:'verified',secret:'discard'});
  assert.deepEqual(value,{mapIssue:'callout_correction',evidenceStatus:'user_report_unverified',mapSlug:'mirage',calloutId:'market'});
  assert.equal(cleanMapFeedback({mapIssue:'works'}),null);
  assert.equal(cleanMapFeedback({mapSlug:'mirage',calloutId:'bwindow',mapIssue:'works'}),null);
  assert.equal(cleanMapFeedback({mapSlug:'mirage',workshopId:'3295650711',mapIssue:'launch'}),null);
  assert.equal(cleanMapFeedback({workshopId:'999',mapIssue:'launch'}),null);
  assert.equal(cleanMapFeedback({workshopId:'3070244462',mapIssue:'unknown'}),null);
  assert.equal(cleanMapFeedback({workshopId:'3070244462',mapIssue:'launch',gameBuild:'x'.repeat(101)}),null);
  assert.ok(cleanMapFeedback({workshopId:'3070244462',mapIssue:'works',gamePlatform:'linux'}));
});
test('JSON feedback size limit works without content-length and counts bytes',async()=>{
  const request=(body:string)=>new Request('https://example.com',{method:'POST',body});
  assert.deepEqual(await readFeedbackJson(request('{"ok":true}')),{ok:true,value:{ok:true}});
  assert.deepEqual(await readFeedbackJson(request('{broken')),{ok:false,status:400});
  assert.deepEqual(await readFeedbackJson(request(JSON.stringify({text:'中'.repeat(6000)}))),{ok:false,status:413});
});
