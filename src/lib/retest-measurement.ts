import type { TrainingResult } from '../types/game';
import { areTrainingRunsComparable } from './training-comparison.ts';

// This describes available browser history, not account retention. Clearing
// storage or changing device can remove the evidence; no missing run is zero.
export function matchingRetestContext(current: TrainingResult, history: TrainingResult[]) {
  if(current.runValidity!=='valid'||current.timestamp<=0||!Number.isFinite(new Date(current.timestamp).getTime()))return null;
  const previous=history.filter(run=>run.runValidity==='valid'
    && run.timestamp>0&&Number.isFinite(new Date(run.timestamp).getTime())&&run.timestamp<current.timestamp
    && areTrainingRunsComparable(run,current)).sort((a,b)=>b.timestamp-a.timestamp)[0];
  if(!previous)return null;
  return {
    comparison_scope:'available_browser_history',
    cross_day:new Date(previous.timestamp).toISOString().slice(0,10)!==new Date(current.timestamp).toISOString().slice(0,10),
    day_basis:'utc',
  };
}
