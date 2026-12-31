export type Play={id:string;tick:number;round:number;kind:'death'|'kill'|'utility';weapon:string;team:number;opening?:boolean;trade?:boolean;pos:number[];opponent:number[]};
export type Match={key:string;map:string;build:number|null;players:[string,string][];rows:Play[]};
export function stats(rows:Play[]){
 const deaths=rows.filter(r=>r.kind==='death');
 const openings=rows.filter(r=>r.opening);
 const traded=deaths.filter(d=>rows.some(r=>r.kind==='kill'&&r.round===d.round&&r.tick<d.tick&&d.tick-r.tick<=320));
 return {loss:deaths.filter(d=>d.opening).length,duels:openings.length,deaths:deaths.length,quick:traded.length,utility:rows.filter(r=>r.kind==='utility').length};
}
export function schedule(rows:Play[],start:string){
 const a=stats(rows);
 const focus=a.loss>0?'first-shot-accuracy':a.quick>0?'gridshot':'tracking';
 const dates=['quick-warmup',focus,'aim-assessment','counter-strafe',focus,'sensitivity-finder',focus];
 const t=Date.parse(start+'T00:00:00Z');
 if(!/^\d{4}-\d\d-\d\d$/.test(start)||start>'9999-12-24'||start<'2000-01-01'||!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==start||!rows.length)return [];
 return dates.map((slug,i)=>({day:new Date(t+i*86400000).toISOString().slice(0,10),slug,
  href:slug==='sensitivity-finder'?'/tools/sensitivity-finder#match':'/play/'+slug+'#match'}));
}
export function matched(games:Match[],current:Match,player:string,team:number){
 if(!current.build||!player||![2,3].includes(team))return [];
 return games.filter(g=>g.map===current.map&&g.build===current.build)
  .map(g=>({key:g.key,rows:g.rows.filter(r=>r.id===player&&r.team===team)})).filter(g=>g.rows.length);
}
