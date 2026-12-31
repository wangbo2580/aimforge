/* Local, one-shot worker. Never send the demo to a server. */
const exports={};
importScripts('./demoparser2.js','./snappy_decompressor.js','./timeline.js');
self.onmessage = async ({data:file}) => {
  let bytes, timeline=[];
  try {
    bytes=new Uint8Array(await file.arrayBuffer());
    try{timeline=readTimeline(bytes,exports.SnappyDecompressor)}catch{/* optional standalone index */}
    await wasm_bindgen({module_or_path:new URL('./demoparser2_bg.wasm',self.location.href)});

    const events = wasm_bindgen.parseEvents(bytes,[
      'round_start','round_end','player_death','smokegrenade_detonate','flashbang_detonate',
      'hegrenade_detonate','inferno_startburn','decoy_started'
    ],['team_num','X','Y','Z'],['total_rounds_played']);
    const rows=[], roster=new Map(), kills=new Map();
    const point=(e,prefix)=> {
      const a=['X','Y','Z'].map(k=>e[prefix+k]);
      return a.every(Number.isFinite)?a.map(Math.round):[];
    };
    for(const item of events){
      const e=Object.fromEntries(item),round=e.total_rounds_played+1,tick=e.tick;
      if(!Number.isInteger(round)||round<=0||!Number.isInteger(tick)||tick<0)continue;
      const player=prefix=>{
        const id=String(e[prefix+'steamid']||''),name=e[prefix+'name'];
        if(!name||!id||id==='0')return '';
        roster.set(id,String(name).slice(0,64));
        return id;
      };
      const user=player('user_'),attacker=player('attacker_'),team=e.user_team_num,other=e.attacker_team_num;
      if(!user||![2,3].includes(team))continue;
      const pos=point(e,'user_');
      if(e.event_name==='player_death'){
        if(!attacker||attacker===user||![2,3].includes(other)||other===team)continue;
        const prev=kills.get(round)||[];
        const trade=prev.some(k=>k.attacker===user&&k.victimTeam===other&&tick>=k.tick&&tick-k.tick<=320);
        const common={tick,round,weapon:e.weapon||'?',opening:prev.length===0,trade};
        rows.push({...common,id:user,team,pos,kind:'death',opponent:point(e,'attacker_')},
          {...common,id:attacker,team:other,pos:point(e,'attacker_'),kind:'kill',opponent:pos});
        prev.push({attacker,victimTeam:team,tick});kills.set(round,prev);
      }else if(e.event_name.endsWith('_detonate')||e.event_name==='inferno_startburn'||e.event_name==='decoy_started'){
        rows.push({tick,round,id:user,team,pos,kind:'utility',weapon:e.event_name,opponent:[e.x,e.y,e.z].every(Number.isFinite)?[e.x,e.y,e.z].map(Math.round):[]});
      }
    }
    if(!rows.length)throw Error('No supported events');
    self.postMessage({timeline,rows,players:[...roster].filter(([id])=>rows.some(r=>r.id===id))});
  }catch{self.postMessage(timeline.length?{timeline,rows:[],players:[]}:{error:true})}
};
