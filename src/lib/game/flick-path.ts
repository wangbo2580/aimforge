import { validExercise, type Exercise } from './flick-retest';

// Time from first draw, angular offsets from start, trigger flag.
// Only the local first-shot buffer owns this object. No TrainingResult field.
export type Sample = [number, number, number, boolean];
export type Clip = {
  version: 1;
  number: number;
  drill: Exercise;
  engine: string;
  scoring: string;
  mode: string;
  profile?:import('@/types/game').SensitivityProfile;
  samples: Sample[];
  end: 'hit'|'expired'|'round';
  savedAt: number;
};

export const PATH_LIMIT = 1024;
export const SHELF_LIMIT = 8;
export function readClips(raw: string | null): Clip[] {
  if (!raw) return [];
  if (raw.length > 1000000) throw Error('Oversized library');
  const clips: Clip[] = JSON.parse(raw);
  if (!Array.isArray(clips) || clips.length > SHELF_LIMIT) throw Error('Invalid library');
  for (const c of clips) {
    if (!c || c.version !== 1 || !validExercise(c.drill) ||
        !Number.isSafeInteger(c.number) || c.number < 1 || !Number.isSafeInteger(c.savedAt) ||
        !['hit','expired','round'].includes(c.end) ||
        !['raw','pointer-lock','browser-fallback'].includes(c.mode) ||
        ![c.engine,c.scoring].every(s=>typeof s==='string' && s.length>0 && s.length<=100) ||
        !Array.isArray(c.samples) || c.samples.length < 2 || c.samples.length > PATH_LIMIT) throw Error('Invalid clip');
    if (c.profile!==undefined && (!c.profile || typeof c.profile.game!=='string'
      || ![c.profile.sensitivity,c.profile.dpi,c.profile.cm360,c.profile.calibrationMultiplier].every(Number.isFinite))) throw Error('Invalid settings');
    let last = 0, clicks = 0;
    for (const p of c.samples) {
      if (!Array.isArray(p) || p.length !== 4 || !p.slice(0,3).every(Number.isFinite)
        || p[0]<last || p[0]>c.drill.limit+1000 || Math.max(Math.abs(p[1]),Math.abs(p[2]))>3600
        || typeof p[3] !== 'boolean') throw Error('Invalid motion');
      if (p[3]) clicks++;
      last=p[0];
    }
    if (!clicks || c.samples[0].some(Boolean)) throw Error('Missing trigger or start');
  }
  return clips;
}

export class LocalPath {
  private start: {yaw:number;pitch:number};
  private origin: number;
  readonly samples:Sample[]=[[0,0,0,false]];
  invalid=false;
  constructor(start:{yaw:number;pitch:number}, shown:number) {
    this.start=start;
    this.origin=shown;
  }
  add(point:{yaw:number;pitch:number}, now:number, press:boolean) {
    if (this.invalid) return;
    const time=now-this.origin;
    const last=this.samples[this.samples.length-1];
    if (!press && time-last[0]<4) return;
    if (this.samples.length>=PATH_LIMIT || time<last[0]) {this.invalid=true;return;}
    this.samples.push([time,point.yaw-this.start.yaw,point.pitch-this.start.pitch,press]);
  }
}
