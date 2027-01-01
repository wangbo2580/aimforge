import {MICRO_LIMIT,MIN_FIRST_SHOTS} from './game/first-shot.ts';
export const focuses=['micro','wide','tracking','switch','precision'] as const;
export type Focus=typeof focuses[number];
export type Totals={hits:number;n:number};
function integer(n:number,max=9999){return Number.isInteger(n)&&n>=0&&n<=max}
export function split(micro:Totals,wide:Totals){
 for(const g of [micro,wide])if(!integer(g.n)||!integer(g.hits)||g.hits>g.n)return null;
 const n=micro.n+wide.n;
 if(!n)return null;
 const total={hits:micro.hits+wide.hits,n};
 const gap=micro.n&&wide.n?100*(micro.hits/micro.n-wide.hits/wide.n):null;
 const ready=micro.n>=MIN_FIRST_SHOTS&&wide.n>=MIN_FIRST_SHOTS;
 return {micro,wide,total,gap,ready,focus:!ready||gap===null||gap===0?null:gap<0?'micro' as const:'wide' as const};
}
export function fromLog(value:string){
 const rows=value.trim().split(/\r?\n/);
 if(!value.trim()||rows.length>500||value.length>16000)return {line:0};
 const micro={hits:0,n:0},wide={hits:0,n:0};
 for(const [i,row] of rows.entries()){
   const fields=row.trim().split(/\s*[,，]\s*|\s+/);
   const flag=fields.pop();
   if(!flag||!/^[01]$/.test(flag)||![1,2].includes(fields.length)||
     fields.some(v=>!/^[-+]?\d{1,3}(?:\.\d{1,5})?$/.test(v)||Math.abs(+v)>360))return {line:i+1};
   const distance=fields.length===1?Number(fields[0]):Math.hypot(...fields.map(Number));
   if(distance<=0||distance>360)return {line:i+1};
   const group=distance<=MICRO_LIMIT?micro:wide;
   group.n++;group.hits+=Number(flag);
 }
 return {result:split(micro,wide)};
}
export function makePlan(seconds:number,reserve:number,focus:Focus){
 if(!integer(seconds,3600)||seconds<1||!integer(reserve,3600)||reserve>seconds||!focuses.includes(focus))return null;
 const usable=seconds-reserve;
 const steps:{seconds:number;slug:string;link:string}[]=[];
 const add=(duration:number,slug:string,link:string)=>steps.push({seconds:duration,slug,link});
 const single=()=>add(30,focus,'/play/aim-assessment#drill-v1-'+focus);
 // At most one broad routine, one assessment, and two repeats.
 // Budget 15s between separate page starts. User reserve covers setup inside each routine.
 if(usable>=300)add(300,'full','/play/warmup');
 else if(usable>=90)add(90,'quick','/play/quick-warmup');
 else if(usable>=30)single();
 const used=()=>steps.reduce((s,p)=>s+p.seconds,0)+Math.max(0,steps.length-1)*15;
 if(usable>=300&&usable-used()>=180)add(120,'assessment','/play/aim-assessment');
 while(steps.filter(p=>p.slug===focus).length<2&&usable-used()>=45)single();
 const active=steps.reduce((s,p)=>s+p.seconds,0),switches=used()-active;
 return {steps,active,switches,reserve,left:usable-used(),total:seconds};
}
export function readPlanHash(hash:string){
 const m=/^#plan-1-(\d{1,4})-(\d{1,4})-([a-z]+)$/.exec(hash);
 if(!m||!makePlan(+m[1],+m[2],m[3] as Focus))return null;
 return {seconds:m[1],reserve:m[2],focus:m[3] as Focus};
}
