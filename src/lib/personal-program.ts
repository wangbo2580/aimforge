import type { TrainingConfig, TrainingResult, TrainingType, SensitivityConfig } from '../types/game';
import { buildTrainingComparisonKey } from './training-comparison.ts';
import { getSingleStepChallenge } from './training-difficulty.ts';
import { AIM_ENGINE_VERSION, SCORING_VERSION } from './game/runtime.ts';
import { aimEvidenceCue } from './game/aim-evidence.ts';

export type ProgramRun = TrainingResult & { id: string };
export type ProgramSignal = 'baseline' | 'click-control' | 'target-window' | 'tracking-control' | 'consolidate';
export interface ProgramTask {
  id: string; day: number; date: string; kind: 'baseline' | 'practice' | 'rest' | 'retest';
  config: TrainingConfig; comparisonKey: string; completed: number; required: number;
}
export interface PersonalProgram {
  continuity?: {cycle:number; previousId:string; outcome:'improved'|'stable'|'declined'|'mixed'|'incomplete'; completed:number; required:number; strategy:'advance'|'repeat'|'recover'|'rebuild'};
  schedule?: string[];
  version: 'personal-v1'|'personal-v2'; id: string; mode: TrainingType; signal: ProgramSignal;
  baseline: ProgramRun | null; baselineCount: number; baselineDays: number;
  baselineRuns: ProgramRun[];
  evidence: { accuracy: number; missedClickRate: number | null; expiryRate: number | null; activeFraction: number | null } | null;
  adjustment: { field: string; from: string | number; to: string | number } | null;
  tasks: ProgramTask[]; acceptedRuns: number; excludedRuns: number;
  review: { state: 'awaiting-retest' | 'improved' | 'mixed' | 'declined' | 'stable'; baselineAccuracy: number; retestAccuracy: number | null; scoreChangePercent: number | null; runs: number } | null;
}
const DAY = 86400000;
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const date = (time: number) => new Date(time).toISOString().slice(0, 10);
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
export function restoreProgramSensitivity(run: Pick<TrainingResult, 'sensitivityProfile' | 'sensitivityFactor'>): SensitivityConfig | null {
  const p=run.sensitivityProfile; const factor=run.sensitivityFactor;
  if(!p || !finite(factor) || factor<=0 || !finite(p.calibrationMultiplier) || p.calibrationMultiplier<=0 || !finite(p.sensitivity) || p.sensitivity<=0)return null;
  const base={game:p.game,sensitivity:p.sensitivity,dpi:p.dpi,cm360:p.cm360,calibrationMultiplier:p.calibrationMultiplier};
  // Display snapshots are rounded. Reconstruct the exact recorded movement factor.
  if(p.game==='cs2')return {...base,mYaw:factor/(p.sensitivity*p.calibrationMultiplier)};
  if(p.game==='valorant')return {...base,sensitivity:factor/(0.07*p.calibrationMultiplier)};
  return {...base,cm360:30*0.044*p.calibrationMultiplier/factor};
}
export function eligibleProgramRun(run: ProgramRun, now: number, oldestTimestamp = now - 90 * DAY) {
  if (!run || !['gridshot', 'tracking', 'flicking'].includes(run.trainingType) || !run.config) return false;
  if (!finite(run.timestamp) || run.timestamp > now || run.timestamp < oldestTimestamp) return false;
  if (run.runValidity !== 'valid' || !['raw', 'pointer-lock'].includes(run.inputMode ?? '') || run.aimEngine !== 'angular') return false;
  if (!run.comparisonKey || !run.engineVersion || !run.scoringVersion || !finite(run.sensitivityFactor) || run.sensitivityFactor <= 0) return false;
  if (run.engineVersion !== AIM_ENGINE_VERSION || run.scoringVersion !== SCORING_VERSION[run.trainingType]) return false;
  if (!finite(run.accuracy) || run.accuracy < 0 || run.accuracy > 100 || !finite(run.score) || run.score < 0) return false;
  if (![15, 30, 60, 90, 120].includes(run.duration) || run.duration !== run.config.duration || !['large','medium','small','micro'].includes(run.config.targetSize)) return false;
  if (run.trainingType === 'tracking') {
    if (!['linear','strafe','curve','random'].includes(run.config.movePattern ?? '') || !['slow','medium','fast','extreme'].includes(run.config.speed ?? '')) return false;
    if (!finite(run.totalActiveTime) || !finite(run.trackingTime) || run.totalActiveTime < run.duration * 600 || run.totalActiveTime > run.duration * 1100 || run.trackingTime < 0 || run.trackingTime > run.totalActiveTime) return false;
    if (Math.abs(run.accuracy - run.trackingTime / run.totalActiveTime * 100) > 1) return false;
  } else {
    if (!finite(run.hits) || !finite(run.clickMisses) || !finite(run.expiredTargets) || ![run.hits,run.clickMisses,run.expiredTargets].every(Number.isInteger) || run.hits < 0 || run.clickMisses < 0 || run.expiredTargets < 0 || run.hits + run.clickMisses < 5) return false;
    if (Math.abs(run.accuracy - run.hits / (run.hits + run.clickMisses) * 100) > 1) return false;
    if (!finite(run.config.targetLifetimeMs) || run.config.targetLifetimeMs < 900 || run.config.targetLifetimeMs > 4000) return false;
    if (run.trainingType === 'gridshot' && ![1,2,3,5,7].includes(run.config.targetCount ?? 0)) return false;
    if (run.trainingType === 'flicking' && !['close','medium','far','extreme'].includes(run.config.targetDistance ?? '')) return false;
  }
  const profile = run.sensitivityProfile;
  if (!profile || !['cs2','valorant','custom'].includes(profile.game) || !finite(profile.sensitivity) || profile.sensitivity <= 0 || !finite(profile.dpi) || profile.dpi <= 0 || !finite(profile.cm360) || profile.cm360 <= 0 || !finite(profile.calibrationMultiplier) || profile.calibrationMultiplier <= 0) return false;
  return buildTrainingComparisonKey({ ...run, engineVersion: run.engineVersion, scoringVersion: run.scoringVersion }) === run.comparisonKey;
}

export function buildPersonalProgram(input: ProgramRun[], mode: TrainingType, now = Date.now(), pinned?: { runs: ProgramRun[]; start: string; continuity?: PersonalProgram['continuity']; schedule?:string[]; version?:PersonalProgram['version'] }): PersonalProgram {
  const unique = [...new Map(input.filter(run => run.trainingType === mode).map(run => [run.id, run])).values()];
  const valid = unique.filter(run => eligibleProgramRun(run, now)).sort((a,b) => a.timestamp-b.timestamp || a.id.localeCompare(b.id));
  const today = new Date(now); const weekday = (today.getUTCDay()+6)%7;
  const monday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()-weekday);
  const groups = new Map<string, ProgramRun[]>();
  // Freeze the weekly baseline from pre-week history, or first three matching runs this week.
  for (const run of valid) groups.set(run.comparisonKey!, [...(groups.get(run.comparisonKey!) ?? []), run]);
  const cohorts = [...groups.values()].map(group => {
    const prior = group.filter(run => run.timestamp < monday);
    const selected = prior.length >= 3 ? prior.slice(-6) : group.slice(0,3);
    if(selected.length>=3 && new Set(selected.map(run=>date(run.timestamp))).size<2){
      const anotherDay=group.find(run=>date(run.timestamp)!==date(selected[0].timestamp));
      if(anotherDay)return [...selected.slice(0,2),anotherDay].sort((a,b)=>a.timestamp-b.timestamp);
    }
    return selected;
  }).sort((a,b) => Number(b.length>=3 && new Set(b.map(run=>date(run.timestamp))).size>=2)-Number(a.length>=3 && new Set(a.map(run=>date(run.timestamp))).size>=2) || (b.at(-1)?.timestamp ?? 0)-(a.at(-1)?.timestamp ?? 0));
  // A saved baseline is evaluated at its start date, not against a moving 90-day cutoff.
  const seedClock = pinned ? Math.min(now, Date.parse(pinned.start)+DAY-1) : now;
  const pinnedRuns = pinned ? [...new Map(pinned.runs.filter(run=>run?.trainingType===mode && eligibleProgramRun(run,seedClock,Date.parse(pinned.start)-90*DAY)).map(run=>[run.id,run])).values()].sort((a,b)=>a.timestamp-b.timestamp) : [];
  const seed = pinned ? (new Set(pinnedRuns.map(run=>run.comparisonKey)).size===1 ? pinnedRuns : []) : (cohorts[0] ?? []);
  const baseline = seed.at(-1) ?? null;
  const days = new Set(seed.map(run => date(run.timestamp))).size;
  const result: PersonalProgram = { version:'personal-v1', id:`${pinned?.start ?? date(now)}:${mode}:${baseline?.id ?? 'new'}`, mode, signal:'baseline', baseline, baselineRuns:seed, baselineCount:seed.length, baselineDays:days, evidence:null, adjustment:null, tasks:[], acceptedRuns:valid.length, excludedRuns:unique.length-valid.length, review:null };
  if (!baseline || seed.length < 3 || days < 2) return result;
  result.version=pinned ? pinned.version??'personal-v1' : 'personal-v2';
  result.continuity=pinned?.continuity;
  const accuracy = mean(seed.map(run => run.accuracy));
  const missed = mode === 'tracking' ? null : mean(seed.map(run => run.clickMisses!/(run.hits+run.clickMisses!)));
  const expired = mode === 'tracking' ? null : mean(seed.map(run => run.expiredTargets!/Math.max(1,run.hits+run.expiredTargets!)));
  const activeFraction = mode === 'tracking' ? mean(seed.map(run => run.totalActiveTime!/(run.duration*1000))) : null;
  result.evidence = { accuracy, missedClickRate:missed, expiryRate:expired, activeFraction };
  let config: TrainingConfig = { ...baseline.config, difficultyLevel:'custom' };
  // Explicit product heuristics, not population benchmarks or a diagnosis of real match skill.
  const change = (field: 'speed' | 'targetSize' | 'targetLifetimeMs', value: string | number) => {
    const previous = config[field];
    if (previous === value || previous === undefined) return;
    result.adjustment = { field, from:previous, to:value };
    config = { ...config, [field]:value };
  };
  if (mode === 'tracking' && accuracy < 72) {
    result.signal = 'tracking-control';
    const speeds = ['slow','medium','fast','extreme']; const index = speeds.indexOf(config.speed!);
    if (index > 0) change('speed', speeds[index-1]);
  } else if (expired !== null && expired >= 0.2) {
    result.signal = 'target-window'; change('targetLifetimeMs', Math.min(4000,config.targetLifetimeMs!+300));
  } else if (missed !== null && missed >= 0.2) {
    result.signal = 'click-control';
    const sizes = ['large','medium','small','micro']; const index = sizes.indexOf(config.targetSize);
    if (index > 0) change('targetSize',sizes[index-1]);
  } else {
    result.signal = 'consolidate';
    const controlled = seed.every(run=>run.accuracy >= (mode==='tracking'?82:90))
      && (expired===null || expired<0.1) && seed.at(-1)!.score>=seed[0].score;
    if(controlled){
      const step=getSingleStepChallenge(config,mode);
      const entry=Object.entries(step??{}).find(([field])=>field!=='difficultyLevel');
      if(entry){result.adjustment={field:entry[0],from:String(config[entry[0] as keyof TrainingConfig]??''),to:entry[1] as string|number};config={...config,...step};}
    }
  }
  // Detailed endpoint evidence influences the prescription without changing sensitivity.
  // Legacy saved cycles retain their original v1 prescription.
  const cue=aimEvidenceCue(seed.map(run=>run.aimEvidence));
  if(result.version==='personal-v2' && mode==='flicking' && ['over','under','lateral'].includes(cue.kind) && result.signal==='consolidate') {
    config={...baseline.config,difficultyLevel:'custom'};result.adjustment=null;
    result.signal='click-control';
    if(cue.kind==='under')change('targetLifetimeMs',Math.min(4000,config.targetLifetimeMs!+300));
    else {const sizes=['large','medium','small','micro'];const index=sizes.indexOf(config.targetSize);if(index>0)change('targetSize',sizes[index-1]);}
  }
  if(result.continuity && result.continuity.strategy!=='advance' && result.signal==='consolidate') {
    config={...baseline.config,difficultyLevel:'custom'};result.adjustment=null;
    if(result.continuity.strategy==='recover') {
      if(mode==='tracking'){const speeds=['slow','medium','fast','extreme'];const index=speeds.indexOf(config.speed!);if(index>0)change('speed',speeds[index-1]);}
      else change('targetLifetimeMs',Math.min(4000,config.targetLifetimeMs!+300));
    }
  }
  const start = Date.parse(pinned?.start ?? date(now));
  const kinds: ProgramTask['kind'][] = ['baseline','practice','practice','rest','practice','retest','retest'];
  result.tasks = kinds.map((kind,index) => {
    const taskConfig = kind === 'practice' ? config : { ...baseline.config, difficultyLevel:'custom' as const };
    const key = buildTrainingComparisonKey({ ...baseline, config:taskConfig, engineVersion:baseline.engineVersion!, scoringVersion:baseline.scoringVersion! });
    const taskDate = pinned?.schedule?.[index] ?? date(start+index*DAY);
    const completed = kind === 'rest' ? 0 : valid.filter(run => run.timestamp > baseline.timestamp && date(run.timestamp)===taskDate && run.comparisonKey===key).length;
    return { id:`${result.id}:${index+1}`,day:index+1,date:taskDate,kind,config:taskConfig,comparisonKey:key,completed:Math.min(2,completed),required:kind==='rest'?0:2 };
  });
  const retestDates = new Set(result.tasks.filter(task=>task.kind==='retest').map(task=>task.date));
  const retests = valid.filter(run => run.timestamp > baseline.timestamp && retestDates.has(date(run.timestamp)) && run.comparisonKey===baseline.comparisonKey);
  const scoreBase = mean(seed.map(run=>run.score));
  const nextAccuracy = retests.length >= 3 && new Set(retests.map(run=>date(run.timestamp))).size>=2 ? mean(retests.map(run=>run.accuracy)) : null;
  const scoreChange = nextAccuracy === null || scoreBase===0 ? null : (mean(retests.map(run=>run.score))-scoreBase)/scoreBase*100;
  const delta = nextAccuracy===null ? null : nextAccuracy-accuracy;
  result.review = { state:delta===null?'awaiting-retest':delta>=3 && scoreChange!==null && scoreChange>=0?'improved':delta<=-3 && scoreChange!==null && scoreChange<0?'declined':Math.abs(delta)<3 && scoreChange!==null && Math.abs(scoreChange)<5?'stable':'mixed',baselineAccuracy:accuracy,retestAccuracy:nextAccuracy,scoreChangePercent:scoreChange,runs:retests.length };
  return result;
}

/** A new cycle must explain the previous cycle, not silently re-diagnose all history. */
export function nextProgramSeed(previous:PersonalProgram,input:ProgramRun[],now:number) {
  const completed=previous.tasks.reduce((n,t)=>n+t.completed,0);
  const required=previous.tasks.reduce((n,t)=>n+t.required,0);
  const outcome=previous.review?.state && previous.review.state!=='awaiting-retest' ? previous.review.state : 'incomplete';
  const strategy=outcome==='incomplete'?'rebuild':outcome==='declined'?'recover':outcome==='improved'&&completed>=required*0.75?'advance':'repeat';
  const continuity:NonNullable<PersonalProgram['continuity']>={cycle:(previous.continuity?.cycle??1)+1,previousId:previous.id,outcome,completed,required,strategy};
  const dates=new Set(previous.tasks.filter(t=>t.kind==='retest').map(t=>t.date));
  const seen=new Set<string>();
  const retests=input.filter(r=>!seen.has(r.id)&&Boolean(seen.add(r.id))&&eligibleProgramRun(r,now)&&r.trainingType===previous.mode&&r.comparisonKey===previous.baseline?.comparisonKey&&dates.has(date(r.timestamp))).sort((a,b)=>a.timestamp-b.timestamp);
  // Preserve the last known baseline when evidence is incomplete; never label it fresh.
  let runs=outcome==='incomplete'?previous.baselineRuns:retests.slice(-6);
  if(outcome!=='incomplete'&&runs.length>=3&&new Set(runs.map(r=>date(r.timestamp))).size<2){
    const other=retests.find(r=>date(r.timestamp)!==date(runs[0].timestamp));
    if(other)runs=[other,...runs.slice(-5)];
  }
  return {runs,start:date(now),continuity,version:'personal-v2' as const};
}

/** Move only unfinished tasks; historical partial counts remain historical, not credit. */
export function resumeProgramSchedule(program:PersonalProgram,now:number):string[]|null {
  const today=date(now);
  const first=program.tasks.findIndex(t=>t.date<today&&t.required>t.completed);
  if(first<0)return null;
  // Never move completed future rows or steal another day's already credited runs.
  if(program.tasks.slice(first+1).some(t=>t.completed>0))return null;
  const shift=Date.parse(today)-Date.parse(program.tasks[first].date);
  const schedule=program.tasks.map((t,i)=>i<first?t.date:date(Date.parse(t.date)+shift));
  return Date.parse(schedule.at(-1)!)-Date.parse(program.tasks[0].date)<=28*DAY?schedule:null;
}
