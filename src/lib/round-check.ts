import { MIN_FIRST_SHOTS } from './game/first-shot';

function count(value: string) {
  return /^\d{1,6}$/.test(value.trim()) ? Number(value) : NaN;
}

const round = (v:number) => Math.round(v*10)/10;

export function sampleGap(total:string, repeat:string, hits:string) {
  const n=count(total), corrections=count(repeat);
  const first=n-corrections;
  const good=hits.trim()==='' ? null : count(hits);
  if (!Number.isFinite(first) || first<0 || (corrections>0 && first===0) ||
      (good!==null && (!Number.isFinite(good)||good>first))) return null;
  return {
    first, missing:Math.max(0,MIN_FIRST_SHOTS-first),
    rate:good===null||!first?null:round(100*good/first),
    hit:good===null?null:round(100*(good+1)/(first+1)),
    miss:good===null?null:round(100*good/(first+1))
  };
}

export function pairedChange(before:string[],after:string[]){
  function read(values:string[]){
    const [hits,attempts,seconds]=values.map(count);
    if(!Number.isFinite(hits+attempts+seconds)||!attempts||!seconds||hits>attempts)return null;
    return {rate:100*hits/attempts,pace:60*hits/seconds,seconds};
  }
  const a=read(before),b=read(after);
  if(!a||!b)return null;
  if(a.seconds!==b.seconds)return {durationMismatch:true} as const;
  return {durationMismatch:false,accuracy:round(b.rate-a.rate),pace:round(b.pace-a.pace),
    rates:[round(a.rate),round(b.rate)],paces:[round(a.pace),round(b.pace)]} as const;
}
