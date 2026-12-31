import test from 'node:test';
import assert from 'node:assert/strict';
import {compareCost} from '../src/lib/practice-choice.ts';
import {readReport,compareReports} from '../src/lib/report-compare.ts';
import {schedule,matched,stats,type Match,type Play} from '../src/lib/review-practice.ts';

test('future spending uses cents and no prepaid credit',()=>{
 assert.deepEqual(compareCost(2,1),{single:598,monthly:499,best:1});
 assert.equal(compareCost(2,8)?.best,1);
 assert.equal(compareCost(2,9)?.best,2);
 assert.equal(compareCost(1,12)?.best,0);
 for(const v of [-1,0,1.5,NaN,31])assert.equal(compareCost(v,1),null);
 assert.equal(compareCost(1,13),null);
});
test('CSV uses matching original rounds only',()=>{
 const s=['DPI,800','Original sensitivity,1','Setting to check in game,1',
 'Round,Sensitivity,Hits,Clicks,Accuracy percent,Hits per minute,Mean time ms',
 ...Array.from({length:13},(_,i)=>[i+1,i%5===0?1:1.05,16,20,80,64,300].join(','))].join('\n');
 const data=readReport(s);assert.ok(data);assert.equal(data.hits,32);
 assert.equal(readReport(s.replace('80,64','90,64')),null);
 assert.equal(readReport(s.replace('1,1,16','1,1,#')),null);
 assert.equal(readReport(s.split('\n').slice(0,-1).join('\n')),null);
 const first={...data,device:'A',role:'rifle'};
 assert.equal(compareReports(first,{...first,role:'AWP',device:'B'}),null);
 assert.equal(compareReports(first,{...first,dpi:900}),null);
 assert.equal(compareReports(first,{...first,pace:63,accuracy:90,role:'AWP'})?.mixed,true);
});
test('same player, team, build and map only, including calendar rollover',()=>{
 const play:Play={id:'one',round:2,team:3,kind:'death',opening:true,weapon:'w',pos:[],opponent:[],tick:321};
 const game:Match={key:'A',map:'nuke',build:9842,players:[],rows:[play,{...play,team:2},{...play,id:'two'}]};
 const cohort=matched([game,{...game,key:'B'},{...game,map:'other'},{...game,build:1}],game,'one',3);
 assert.deepEqual(cohort.map(g=>g.rows.length),[1,1]);assert.equal(matched([game],{...game,build:null},'one',3).length,0);
 const plan=schedule([play],'2026-12-31');
 assert.equal(plan.length,7);assert.equal(plan[6].day,'2027-01-06');assert.equal(plan[6].slug,'first-shot-accuracy');assert.equal(plan[1].slug,plan[6].slug);
 assert.deepEqual(schedule([play],'2026-02-29'),[]);
 assert.equal(schedule([{...play,opening:false},{...play,opening:false,tick:1,kind:'kill'}],'2027-01-01')[1].slug,'gridshot');
 assert.equal(stats([play,{...play,tick:1,kind:'kill',round:1}]).quick,0);
});
