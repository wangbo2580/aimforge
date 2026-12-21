import test from 'node:test';
import assert from 'node:assert/strict';
import { programNextAction } from '../src/lib/program-next-action.ts';
import type { ProgramTask } from '../src/lib/personal-program';
import { trackEvent, trackLandingTaskCtaClick } from '../src/lib/analytics.ts';
import { matchingRetestContext } from '../src/lib/retest-measurement.ts';
import type { TrainingResult } from '../src/types/game';

const now=Date.parse('2026-09-27T12:00:00Z');
test('retest requires earlier valid same-contract evidence and does not imply account retention',()=>{
  const current={timestamp:now,runValidity:'valid',comparisonKey:'same',trainingType:'flicking'} as TrainingResult;
  assert.equal(matchingRetestContext(current,[current]),null);
  assert.equal(matchingRetestContext(current,[{...current,timestamp:now-1,runValidity:'low-confidence'}]),null);
  assert.equal(matchingRetestContext(current,[{...current,timestamp:now-1,comparisonKey:'other'}]),null);
  assert.equal(matchingRetestContext(current,[{...current,timestamp:now-1}])?.cross_day,false);
  assert.deepEqual(matchingRetestContext(current,[{...current,timestamp:now-86400000}]),{cross_day:true,comparison_scope:'available_browser_history',day_basis:'utc'});
});
const task=(date:string,completed=0):ProgramTask=>({id:date,date,completed,required:2,day:1,kind:'practice',config:{duration:30,targetSize:'medium'},comparisonKey:'fixed'});
test('next action prioritizes today without silently crediting overdue tasks',()=>{
  const tasks=[task('2026-09-26'),task('2026-09-27'),task('2026-09-28')];
  assert.equal(programNextAction(tasks,false,now).task?.date,'2026-09-27');
  assert.equal(programNextAction([tasks[0],task('2026-09-27',2)],false,now).state,'missed');
  assert.equal(programNextAction([task('2026-09-27',2),tasks[2]],false,now).state,'scheduled');
  assert.equal(programNextAction(tasks,true,now).state,'review');
  assert.equal(programNextAction([task('2026-09-27',2)],false,now).state,'complete');
});
test('attribution reaches valid training and retests, expires, and keeps acquisition names separate',()=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'window');
  const storage=new Map<string,string>();
  const events:{name:string;params:Record<string,unknown>}[]=[];
  Object.defineProperty(globalThis,'window',{configurable:true,value:{
      location: { pathname: '/', search: '', hostname: 'localhost' },
      fetch: async () => ({ ok: true }),sessionStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)},gtag:(_cmd:string,name:string,params:Record<string,unknown>)=>events.push({name,params})}});
  try{
    trackLandingTaskCtaClick({source_page:'/tools/viewmodel-generator',query_cluster:'viewmodel-generator',destination:'/play/flicking',ui_source:'tool_footer'});
    for(const name of ['valid_training_completed','personal_program_retest_saved','next_session_cta_click']){
      trackEvent(name,{source:'program',run_validity:'valid'});
      assert.equal(events.at(-1)?.params.source_page,'/tools/viewmodel-generator');
      assert.equal(events.at(-1)?.params.ui_source,'tool_footer');
      assert.equal(events.at(-1)?.params.source,undefined);
    }
    trackEvent('unrelated');assert.equal(events.at(-1)?.params.source_page,undefined);
    for(const captured_at of [Date.now()-31*60*1000,Date.now()+60*1000]){
      storage.set('cs2_landing_task_attribution_v1',JSON.stringify({source_page:'/old',query_cluster:'old',destination:'/play/flicking',ui_source:'old',captured_at}));
      trackEvent('valid_training_completed');assert.equal(events.at(-1)?.params.source_page,undefined);
    }
  }finally{if(original)Object.defineProperty(globalThis,'window',original);else Reflect.deleteProperty(globalThis,'window');}
});
