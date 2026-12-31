function count(s:string) { return /^\d{1,6}$/.test(s.trim()) ? Number(s.trim()) : NaN; }

export function outcomes(values:string[]) {
  const [tried,first,final,expired]=values.map(count);
  if(!Number.isFinite(tried+first+final+expired)||! (final+expired)) return null;
  if(first>final||final>tried||tried-final>expired) return null;
  const recovered=final-first, missed=tried-first;
  return {recovered,late:tried-final,untouched:expired-tried+final,total:final+expired,
    initial:tried?first/tried:null, eventual:tried?final/tried:null, recovery:missed?recovered/missed:null,
    cleared:final/(final+expired)};
}

export function paceChoice(values:string[]) {
  const [seconds,floor,ah,ac,bh,bc]=values.map(count);
  if(!Number.isFinite(seconds+floor+ah+ac+bh+bc)||!seconds||!floor||floor>100||
    !ac||!bc||ah>ac||bh>bc) return null;
  const score=(hits:number, clicks:number)=>{
    const margin=hits-Math.ceil(clicks*floor/100);
    return {hits,clicks,margin,rate:hits/clicks,hpm:hits*60/seconds,misses:clicks-hits};
  };
  const a=score(ah,ac),b=score(bh,bc);
  const winner=a.margin<0&&b.margin<0?'reset':a.margin<0?'B':b.margin<0?'A':
    ah===bh?'tie':ah>bh?'A':'B';
  return {a,b,winner};
}
