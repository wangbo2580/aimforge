/** Aggregate-only angular measurements. No cursor trajectory leaves the engine. */
export interface AimEvidence {
  version: 'endpoint-v1'; samples: number; over: number; under: number; lateral: number; centered: number;
  pathSamples: number; efficiencySum: number;
}
type Point = { yaw: number; pitch: number };
const empty = (): AimEvidence => ({version:'endpoint-v1',samples:0,over:0,under:0,lateral:0,centered:0,pathSamples:0,efficiencySum:0});
export function readAimEvidence(value: unknown): AimEvidence | null {
  if (!value || typeof value !== 'object') return null;
  const v=value as AimEvidence;
  if(v.version!=='endpoint-v1')return null;
  for(const key of ['samples','over','under','lateral','centered','pathSamples'] as const)
    if(!Number.isInteger(v[key]) || v[key]<0 || v[key]>100000)return null;
  if(v.over+v.under+v.lateral+v.centered!==v.samples || v.pathSamples>v.samples || !Number.isFinite(v.efficiencySum) || v.efficiencySum<0 || v.efficiencySum>v.pathSamples)return null;
  return {version:v.version,samples:v.samples,over:v.over,under:v.under,lateral:v.lateral,centered:v.centered,pathSamples:v.pathSamples,efficiencySum:v.efficiencySum};
}
export class AimEvidenceSampler {
  private totals=empty();
  private trial: {start:Point;target:Point;last:Point;radius:number;path:number} | null=null;
  begin(start:Point,target:Point,radius:number) {
    this.trial=Number.isFinite(radius)&&radius>0 ? {start:{...start},target:{...target},last:{...start},radius,path:0}:null;
  }
  abandon(){this.trial=null;}
  move(point:Point) {
    const t=this.trial;if(!t)return;
    const distance=Math.hypot(point.yaw-t.last.yaw,point.pitch-t.last.pitch);
    if(!Number.isFinite(distance)){this.abandon();return;}
    t.path+=distance;t.last={...point};
  }
  // Exactly one sample per target: repeated misses must not overweight one target.
  firstClick(point:Point) {
    const t=this.trial;if(!t)return;this.move(point);if(!this.trial)return;
    const dx=t.target.yaw-t.start.yaw,dy=t.target.pitch-t.start.pitch,d=Math.hypot(dx,dy);
    if(!Number.isFinite(d)||d<=t.radius){this.abandon();return;}
    const ex=point.yaw-t.target.yaw,ey=point.pitch-t.target.pitch;
    const along=(ex*dx+ey*dy)/d;
    const side=Math.abs(ex*dy-ey*dx)/d;
    const kind=Math.hypot(ex,ey)<=t.radius?'centered':side>t.radius || side>Math.abs(along)?'lateral':along>0?'over':'under';
    this.totals.samples++;this.totals[kind]++;
    if(t.path>0){this.totals.pathSamples++;this.totals.efficiencySum+=Math.min(1,Math.hypot(point.yaw-t.start.yaw,point.pitch-t.start.pitch)/t.path);}
    this.abandon();
  }
  summary(){return {...this.totals};}
}
export function aimEvidenceCue(values: unknown[]) {
  const valid=values.map(readAimEvidence).filter((v):v is AimEvidence=>v!==null);
  const total=valid.reduce((sum,v)=>({samples:sum.samples+v.samples,over:sum.over+v.over,under:sum.under+v.under,lateral:sum.lateral+v.lateral}),{samples:0,over:0,under:0,lateral:0});
  if(total.samples<20)return {kind:'insufficient' as const,...total};
  const [first, second] = (['over','under','lateral'] as const).slice().sort((a,b)=>total[b]-total[a]);
  if (total[first] / total.samples >= 0.3 && total[first] > total[second]) {
    return { kind: first, ...total };
  }
  const misses = total.over + total.under + total.lateral;
  return misses / total.samples >= 0.3
    ? { kind: 'mixed' as const, ...total }
    : { kind: 'controlled' as const, ...total };
}
