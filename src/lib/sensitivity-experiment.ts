import type { ProgramRun } from './personal-program';
import {eligibleProgramRun} from './personal-program.ts';
import {buildTrainingComparisonKey} from './training-comparison.ts';
export const EXPERIMENT_ORDER=['A','B','B','A','B','A','A','B'] as const;
export interface SensitivityExperiment {id:string;createdAt:number;baseline:ProgramRun;factorB:number;hardware:string;trials:ProgramRun[];revision:number}
const day=(time:number)=>new Date(time).toISOString().slice(0,10);
export function hasExperimentViewport(run:ProgramRun) {
 return [run.viewportWidth,run.viewportHeight,run.devicePixelRatio].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>0);
}
export function experimentFactor(e:SensitivityExperiment,index:number){return EXPERIMENT_ORDER[index]==='B'?e.factorB:e.baseline.sensitivityFactor!;}
export function acceptsExperimentTrial(e:SensitivityExperiment,run:ProgramRun,now:number) {
 const index=e.trials.length;
 if(index>=8||e.trials.some(t=>t.id===run.id)||run.timestamp<e.createdAt||!eligibleProgramRun(run,now)||run.trainingType!=='flicking')return false;
 const key=buildTrainingComparisonKey({...e.baseline,engineVersion:e.baseline.engineVersion!,scoringVersion:e.baseline.scoringVersion!,sensitivityFactor:experimentFactor(e,index)});
 if(run.comparisonKey!==key||run.sensitivityProfile?.dpi!==e.baseline.sensitivityProfile?.dpi)return false;
 // The setup run can use the full-page trainer. The first actual A trial pins
 // the experiment canvas, which must then stay identical across all eight runs.
 const viewport=e.trials[0];
 if(!hasExperimentViewport(run)||(viewport&&(!hasExperimentViewport(viewport)||run.viewportWidth!==viewport.viewportWidth||run.viewportHeight!==viewport.viewportHeight||run.devicePixelRatio!==viewport.devicePixelRatio)))return false;
 if(e.trials.length&&run.timestamp<=e.trials.at(-1)!.timestamp)return false;
 // One block per UTC day. Block two reverses the order on a later date.
 if(index<4&&e.trials.length&&day(run.timestamp)!==day(e.trials[0].timestamp))return false;
 if(index>=4&&day(run.timestamp)<=day(e.trials[0].timestamp))return false;
 if(index>4&&day(run.timestamp)!==day(e.trials[4].timestamp))return false;
 return true;
}
export function experimentSummary(e:SensitivityExperiment) {
 if(e.trials.length!==8)return {state:'collecting' as const,blocks:[]};
 const blocks=[0,4].map(offset=>{
  const aggregate=(label:'A'|'B')=>{
   const runs=e.trials.slice(offset,offset+4).filter((_,i)=>EXPERIMENT_ORDER[offset+i]===label);
   return {accuracy:runs.reduce((n,r)=>n+r.accuracy,0)/2,hitsPerMinute:runs.reduce((n,r)=>n+r.hits/r.duration*60,0)/2};
  };
  const a=aggregate('A'),b=aggregate('B');return {a,b,accuracyDelta:b.accuracy-a.accuracy,paceDelta:b.hitsPerMinute-a.hitsPerMinute};
 });
 const state=blocks.every(b=>b.accuracyDelta>=3&&b.paceDelta>=0)?'B-promising':blocks.every(b=>b.accuracyDelta<=-3&&b.paceDelta<=0)?'A-promising':blocks.some(b=>b.accuracyDelta*b.paceDelta<0)?'tradeoff':'inconclusive';
 return {state,blocks};
}
