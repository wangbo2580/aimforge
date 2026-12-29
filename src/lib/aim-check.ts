export type Task = 'precision' | 'micro' | 'wide' | 'tracking' | 'switch' | 'timing';
export const tasks: Task[] = ['precision','micro','wide','tracking','switch','timing'];
export type Stage = { task: Task; sens: number; seed: number; seconds: number };
export type Sample = Stage & { hits: number; attempts: number; short?:number; long?:number; time: number; accuracy: number; pace: number };
export function validSettings(dpi: number, sens: number) {
  return Number.isInteger(dpi) && dpi >= 100 && dpi <= 32000 && Number.isFinite(sens) && sens >= 0.05 && sens <= 20;
}
export function order(values: number[], random = Math.random) {
  const list = [...values];
  for (let i = list.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
export function plan(sens: number, mode:'assessment'|'trial'|'full', delta: number, random = Math.random): Stage[] {
  if (mode === 'assessment') return tasks.map((task,i)=>({task,sens,seed:i+1,seconds:20}));
  const values = mode === 'trial' ? [sens,sens*(1+delta/100)] : [.9,.95,1,1.05,1.1].map(x=>x*sens);
  const a=order(values,random), b=order(values,random);
  if (b[0]===a.at(-1)) b.push(b.shift()!);
  return (mode==='trial'?a:[...a,...b]).map((s,i)=>({
    task:'precision',sens:s,seed:Math.floor(i/values.length)+31,seconds:15
  }));
}
export const minimumClicks = 20;

// Only the version and a public task name travel between browsers.
export function challengeHash(task: Task) {
  return '#drill-v1-' + task;
}

export function challengeFromHash(hash: string) {
  return tasks.find(task=>challengeHash(task)===hash) ?? null;
}

export function challengeStage(task: Task, sens: number): Stage {
  return {task, sens, seed:47, seconds:30};
}

export function sufficient(s: Sample) {
  return s.task === 'tracking' ? s.attempts > 0 : s.attempts >= minimumClicks;
}

// A replacement uses the original target sequence and a fresh full timer.
// Never combine fragments or allow cherry-picking an already sufficient run.
export function replaceRound(all: Sample[], index: number, sample: Sample) {
  const prev = all[index];
  if (!prev || sufficient(prev) || prev.seed !== sample.seed || prev.task !== sample.task ||
      prev.seconds !== sample.seconds || prev.sens !== sample.sens) return all;
  return all.map((row, i) => i === index ? sample : row);
}

export function compare(base: Sample, other: Sample) {
  if (base.task!==other.task || base.seed!==other.seed || base.seconds!==other.seconds ||
      Math.min(base.attempts,other.attempts)<minimumClicks) return 'insufficient';
  const diff=other.accuracy-base.accuracy;
  if (Math.abs(diff)<3) return 'close';
  if ((other.pace-base.pace)*diff<0) return 'tradeoff';
  return diff>0 ? 'candidate' : 'baseline';
}
export function consistentChoice(samples: Sample[], sens: number) {
  if (samples.length!==10) return null;
  const first=samples.slice(0,5), next=samples.slice(5);
  const baseline=first.find(x=>x.sens===sens), repeat=next.find(x=>x.sens===sens);
  if(!baseline || !repeat || baseline.seed===repeat.seed) return null;
  const wins=first.filter(x=>{
    const again=next.find(y=>x.sens===y.sens);
    return again && compare(baseline,x)==='candidate' && compare(repeat,again)==='candidate';
  });
  return wins.sort((a,b)=>Math.abs(a.sens-sens)-Math.abs(b.sens-sens))[0]?.sens ?? null;
}
// All geometry uses a 960 x 440 logical field. Targets reset to a common origin after each shot.
export function target(stage: Stage, i:number, elapsed:number) {
  const angle=(stage.seed*37+i*137.50776)*Math.PI/180;
  const radius=stage.task==='precision'?18:stage.task==='micro'?12:23;
  if(stage.task==='tracking') return {x:480+315*Math.sin(elapsed/800),y:220+122*Math.sin(elapsed/430),radius:38};
  const wide=stage.task==='wide'||stage.task==='switch';
  return {x:480+(wide? (i%2?-1:1)*(240+135*Math.abs(Math.cos(angle))):Math.cos(angle)*(stage.task==='micro'?54:165)),
    y:220+Math.sin(angle)*(stage.task==='micro'?45:155),radius};
}
