export const names = ['gridshot','tracking','flicking'] as const;
export type Status = 'keep'|'paused'|'discard'|'lag'|'todo';
export const choices: Status[] = ['keep','paused','discard','lag','todo'];

export function recovery(quick: boolean, states: Status[], open: boolean) {
  if (states.length !== 3 || states.some(s=>!choices.includes(s))) return null;
  const pauses = states.filter(s=>s==='paused').length;
  if (pauses>1) return null;
  const durations=quick?[30,30,30]:[120,120,60];
  const tasks=names.flatMap((name,i)=>{
    const state=states[i];
    if(state==='keep')return [];
    const action=state==='paused'&&open?'resume':state==='todo'?'start':'retry';
    return [{name,action,seconds:durations[i]}];
  });
  return {tasks, budget:tasks.reduce((sum,row)=>row.seconds+sum,0), kept:3-tasks.length};
}

export function readiness(log: string, current: string) {
  const scores=log.split(/[,，\s]+/).filter(Boolean);
  if(scores.length<3||scores.length>7)return {error:'count'} as const;
  const values=[...scores,current.trim()];
  if(values.some(v=>!/^\d{1,3}(\.\d)?$/.test(v)||Number(v)>100))return {error:'value'} as const;
  const sorted=scores.map(v=>Math.round(Number(v)*10)).sort((a,b)=>a-b);
  const mid=Math.floor(sorted.length/2);
  const center=(sorted[mid]+sorted[(sorted.length-1)-mid])/2;
  const last=Math.round(Number(current)*10);
  const high=sorted[sorted.length-1],low=sorted[0];
  const band=last<low?'below':last>high?'above':'inside';
  return {band,low:low/10,high:high/10,median:center/10,delta:(last-center)/10,size:scores.length} as const;
}
