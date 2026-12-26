import {consistentChoice,plan,type Sample,type Stage} from './aim-check.ts';
export type Course={dpi:number;sens:number;stages:Stage[]};
export function course(dpi:number,sens:number):Course{return {dpi,sens,stages:plan(sens,'full',5)}}
export function nextStage(c:Course,history:Sample[]):Stage|null{
 const n=history.length;
 if(n<10)return c.stages[n];
 const winner=consistentChoice(history.slice(0,10),c.sens);
 const chosen=winner??c.sens;
 // Compare a practice set with a fresh set under the same setting.
 if(n===10)return {task:'precision',sens:chosen,seconds:30,seed:61};
 if(n===11)return {task:'precision',sens:chosen,seconds:15,seed:61};
 if(n===12)return {task:'precision',sens:chosen,seconds:15,seed:83};
 if(n===13 && winner!==null)return {task:'precision',sens:c.sens,seconds:15,seed:83};
 return null;
}
export function acceptSample(c:Course,history:Sample[],raw:unknown){
 const stage=nextStage(c,history);
 if(!stage || !raw || typeof raw!=='object')return null;
 const x=raw as Sample;
 if(x.seed!==stage.seed||x.sens!==stage.sens||x.seconds!==stage.seconds||x.task!==stage.task||
  !Number.isInteger(x.hits)||!Number.isInteger(x.attempts)||!Number.isFinite(x.time)||
  x.hits<0||x.attempts<20||x.attempts>stage.seconds*25||x.hits>x.attempts||x.time<0||x.time>stage.seconds*1000)return null;
 const short=x.short??0,long=x.long??0;
 if(!Number.isInteger(short)||!Number.isInteger(long)||short<0||long<0||short+long>x.attempts-x.hits)return null;
 return {...stage,short,long,hits:x.hits,attempts:x.attempts,time:Math.round(x.time),accuracy:100*x.hits/x.attempts,pace:x.hits*60/stage.seconds};
}
export function coaching(history:Sample[]){
 const block=history.slice(0,10);
 const short=block.reduce((n,s)=>n+(s.short??0),0),long=block.reduce((n,s)=>n+(s.long??0),0);
 const misses=block.reduce((n,s)=>n+s.attempts-s.hits,0);
 const other=misses-short-long;
 if(misses<6||block.some(s=>s.short==null||s.long==null))
   return 'No clear directional pattern. Pause on the center before clicking, then shorten that pause without losing accuracy.';
 const counts=short+' short, '+long+' past the target and '+other+' other misses in the first ten rounds. ';
 if(long>misses/2)return counts+'Brake a little earlier. Move most of the distance quickly, then glide into the center for the final few pixels.';
 if(short>misses/2)return counts+'Finish the movement before clicking. Look at the center of the circle and wait for your cursor to arrive.';
 return counts+'Trace a direct line to the center. Start slower and avoid a second sideways correction before the click.';
}
export function windowFor(paid:string,completed:string|null,retested:string|null,now:number){
 if(retested)return 'done';
 const end=Date.parse(completed||paid)+(completed?7:30)*86400000;
 if(!Number.isFinite(end)||now>=end)return 'expired';
 return completed?'retest':'initial';
}
