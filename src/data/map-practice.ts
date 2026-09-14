export type Localized = { en: string; zh: string };
export const words = (en: string, zh: string): Localized => ({ en, zh });
export const MAP_REVIEW_DATE = '2026-09-14';
export type Callout = { id: string; name: string; aliases: string[]; area: 'A' | 'Mid' | 'B'; clue: Localized };
export type CalloutMap = { slug: string; name: string; intro: Localized; callouts: Callout[]; routes: { name: Localized; stops: string[] }[]; caution: Localized; sources: { name: string; url: string }[] };
const c = (id: string, name: string, area: Callout['area'], en: string, zh: string, aliases: string[] = []): Callout => ({ id, name, area, clue: words(en, zh), aliases });

// Original concise learning cues and route sequences, not extracted radar geometry.
// Names are factual community terminology; sources/version limits are rendered on each page.
export const calloutMaps: CalloutMap[] = [
  {
    slug: 'mirage', name: 'Mirage',
    intro: words('Learn A entrances, Mid connections and B approaches in separate passes. Then test whether you can name a position without reading the answer.', '分开学习 A 区入口、中路连接和 B 区通道，再测试能否不看答案说出位置。'),
    callouts: [
      c('ramp','A Ramp','A','Ground-level T entrance to A.','T 方进入 A 区的地面坡道。',['Ramp']),
      c('palace','Palace','A','Elevated indoor approach to A.','通往 A 区高台的室内宫殿。'),
      c('balcony','Balcony','A','Raised exit outside Palace.','宫殿出口外的高台。'),
      c('shadow','Shadows','A','Space below Palace balcony.','宫殿高台下方。',['Under Palace']),
      c('tetris','Tetris','A','Boxes near the A Ramp exit.','A 坡出口附近的箱堆。'),
      c('stairs','Stairs','A','Steps beside Connector on A.','A 区连接口旁的楼梯。'),
      c('jungle','Jungle','A','A-side area beside Window room.','窗口房间旁、面向 A 区的区域。'),
      c('ticket','Ticket Booth','A','Booth beside the CT approach to A.','CT 方向进入 A 区旁的售票亭。',['Ticket']),
      c('connector','Connector','Mid','Passage joining Mid and A.','连接中路与 A 区的通道。',['Con']),
      c('window','Window','Mid','Elevated opening overlooking Mid.','俯瞰中路的高处窗口。',["Sniper’s Nest"]),
      c('topmid','Top Mid','Mid','T-side end of the open middle lane.','中路开阔通道靠 T 方的一端。'),
      c('underpass','Underpass','Mid','Lower passage between apartments side and Mid.','公寓方向通向中路的地下通道。'),
      c('short','B Short','B','Mid-side raised approach to B.','从中路方向进入 B 区的高架通道。',['Catwalk']),
      c('ladder','Ladder Room','B','Ladder room beside B Short.','B 小旁带梯子的房间。'),
      c('apartments','B Apartments','B','Indoor T approach above B.','T 方进入 B 区上方的室内公寓。',['B Apps']),
      c('van','Van','B','Vehicle below the apartments exit.','公寓出口下方的车辆。'),
      c('market','Market','B','Room between CT side and B.','CT 方向与 B 区之间的房间。',['Kitchen']),
      c('bench','Bench','B','Bench-side cover at B.','B 区长椅一侧的掩体。'),
    ],
    routes: [
      {name:words('A: lower entrance','A：地面入口'),stops:['ramp','tetris','stairs','jungle']},
      {name:words('A: high and low','A：区分上下层'),stops:['palace','balcony','shadow']},
      {name:words('Mid to A','中路转 A'),stops:['topmid','connector','stairs']},
      {name:words('B entry landmarks','B 区入口地标'),stops:['apartments','van','bench','market']},
    ],
    caution: words('Kitchen/Market can mean the same room, but “window” without a site can be ambiguous. Say “Mid Window” or “Market Window”. Balcony and Shadows are different vertical positions; do not merge them.', 'Kitchen/Market 可能指同一个房间，但单说 window 容易混淆。明确说 Mid Window 或 Market Window；Balcony 与 Shadows 是不同高度，不能混为一处。'),
    sources:[{name:'Total CS terminology reference',url:'https://totalcsgo.com/callouts/mirage'},{name:'CSNADES map reference',url:'https://csnades.gg/mirage/callouts'},{name:'Refrag regional terminology note',url:'https://refrag.gg/blog/cs2-map-callouts/'}],
  },
  {
    slug:'dust2',name:'Dust 2',
    intro:words('Separate Long, Short and tunnels before learning small cover positions. Practice calls that include the site, so teammates do not have to guess which doors or car you mean.', '先分清 A 大、A 小和隧道，再学习细分掩体。报点带上区域，避免队友猜测你说的是哪扇门或哪辆车。'),
    callouts:[
      c('longdoors','Long Doors','A','Double-door passage into A Long.','进入 A 大的双门通道。'),
      c('pit','Pit','A','Depression near the Long Doors exit.','A 大门出口附近的下沉坑位。'),
      c('long','A Long','A','Long lane leading toward A.','沿长通道通向 A 区。',['Long']),
      c('acar','A Car','A','Vehicle cover on the Long side.','A 大一侧的车辆掩体。'),
      c('cross','A Cross','A','Exposed crossing before the A ramp.','A 坡前的开阔过点区域。'),
      c('ramp','A Ramp','A','Slope rising to the A platform.','上到 A 平台的坡道。'),
      c('goose','Goose','A','Back-A corner by the goose marking.','A 区后方鹅图案附近的角落。'),
      c('short','A Short','A','Upper approach from Catwalk to A.','从猫道通向 A 区的高处通道。',['Short']),
      c('catwalk','Catwalk','Mid','Raised walkway beside Mid.','中路旁的高架步道。',['Cat']),
      c('xbox','Xbox','Mid','Mid box near Lower Tunnels exit.','中路、下层隧道出口附近的箱子。'),
      c('middoors','Mid Doors','Mid','Doors between Mid and CT side.','中路通往 CT 方向的双门。'),
      c('topmid','Top Mid','Mid','Upper end of Mid toward T side.','中路靠 T 方的上端区域。'),
      c('lower','Lower Tunnels','Mid','Lower tunnel section opening onto Mid.','通往中路的下层隧道。',['Lower']),
      c('upper','Upper Tunnels','B','Upper tunnel section opening toward B.','通往 B 区的上层隧道。',['Upper']),
      c('bdoors','B Doors','B','Doorway between B and CT-side approach.','B 区通往 CT 方向的门。'),
      c('bwindow','B Window','B','Raised opening beside the B entrance wall.','B 区入口墙上的高处洞口。'),
      c('bcar','B Car','B','Vehicle cover within B.','B 区内的车辆掩体。'),
      c('backplat','Back Plat','B','Rear platform within B.','B 区后方的平台。',['Back Platform']),
    ],
    routes:[
      {name:words('Long to A','A 大到 A 区'),stops:['longdoors','pit','long','cross','ramp']},
      {name:words('Mid to Short','中路到 A 小'),stops:['topmid','catwalk','short']},
      {name:words('Tunnel split','隧道分路'),stops:['upper','lower','xbox']},
      {name:words('B-site orientation','B 区位置辨认'),stops:['upper','bcar','backplat','bwindow','bdoors']},
    ],
    caution:words('“Car” and “doors” are incomplete calls on Dust 2: add A/B or Long/Mid. Catwalk and Short overlap in casual speech; agree where your team changes names. These sequences are learning orders, not safe entry paths.', 'Dust 2 上单说 car 或 doors 不够：加上 A/B 或 Long/Mid。Catwalk 与 Short 在口语中可能混用，提前约定。这里的顺序是学习顺序，不是安全进攻路线。'),
    sources:[{name:'Total CS terminology reference',url:'https://totalcsgo.com/callouts/dust2'},{name:'CSNADES map reference',url:'https://csnades.gg/dust2/callouts'}],
  },
];

export type TrainingMap = { id: string; name: string; creator: string; kind: 'aim' | 'prefire'; map?: string; purpose: Localized; caveat: Localized; sourceChecked: string; runtime: 'NOT_TESTED'; issue: boolean };
export const trainingMaps: TrainingMap[] = [
  {id:'3070244462',name:'Aim Botz — Aim Training (CS2)',creator:'Mr. uLLeticaL™-S / S O Λ P H Y',kind:'aim',purpose:words('Stationary or moving bot practice; begin with a single-shot baseline.','静止或移动机器人练习；先做单发基线。'),caveat:words('The author identifies this as CS2 but warns some features may not work. Web availability is not an in-game test.','作者明确标注 CS2，但提醒部分功能可能尚不可用。网页可访问不等于游戏内实测通过。'),sourceChecked:MAP_REVIEW_DATE,runtime:'NOT_TESTED',issue:false},
  {id:'3416003536',name:'Refrag.gg — Aim, Movement, Crosshair, Prefire!',creator:'CatLoaf Kory / OfficialRefrag',kind:'aim',purpose:words('A mixed Workshop warmup with moving bots and a prefire mode.','包含移动机器人和预瞄模式的综合 Workshop 热身。'),caveat:words('This Workshop item is separate from Refrag’s paid server platform. Do not assume its subscription modes are included here.','这个 Workshop 项目与 Refrag 付费服务器平台不同，不要认为包含其订阅模式。'),sourceChecked:MAP_REVIEW_DATE,runtime:'NOT_TESTED',issue:false},
  {id:'3105821815',name:'Aim_Rush / Aim training map',creator:'JoeyyBiden$$',kind:'aim',purpose:words('Dynamic target pressure with selectable weapons and arenas.','可选武器与场景，练习动态目标压力。'),caveat:words('Public discussions include a September 12 crash report and an August pistol-selection report. These are unresolved user reports, not our reproduction; test before relying on this map.','公开讨论含 9 月 12 日崩溃反馈和 8 月手枪选择反馈。属于未由本站复现的用户报告；依赖此图前请先测试。'),sourceChecked:MAP_REVIEW_DATE,runtime:'NOT_TESTED',issue:true},
  {id:'3267302800',name:'Mirage Prefire',creator:'leander / lmtlss',kind:'prefire',map:'mirage',purpose:words('Map-specific angle clearing with selectable difficulty and changing bot positions.','Mirage 地图角度清理，支持难度与动态机器人位置。'),caveat:words('Confirm the selected route, reset and bot settings in your client. Workshop geometry may lag behind the official map.','在客户端确认路线、复位和机器人设置；Workshop 几何可能落后于官方地图。'),sourceChecked:MAP_REVIEW_DATE,runtime:'NOT_TESTED',issue:false},
  {id:'3295650711',name:'Dust 2 Prefire',creator:'leander / lmtlss',kind:'prefire',map:'dust2',purpose:words('Dust 2 angle-clearing repetitions with adjustable bot difficulty.','Dust 2 清角重复练习，可调整机器人难度。'),caveat:words('Check doors, cover and reset behavior against your current official map. A familiar name does not establish current geometry parity.','与当前官方地图对照门、掩体和复位行为；同名不等于当前几何完全一致。'),sourceChecked:MAP_REVIEW_DATE,runtime:'NOT_TESTED',issue:false},
];
export const workshopUrl = (id: string) => `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
export const mapRoutes = ['/maps','/maps/mirage/callouts','/maps/dust2/callouts','/maps/aim-training','/maps/prefire','/maps/workshop-troubleshooting'];

export function calloutOptions(map: CalloutMap, id: string, index: number): Callout[] {
  const correct = map.callouts.find(c => c.id === id);
  if (!correct) return [];
  const others = map.callouts.filter(c => c.id !== id);
  const wrong = Array.from({length: Math.min(3, others.length)}, (_, i) => others[(index * 3 + i) % others.length]);
  const options = [...wrong];
  options.splice(index % (wrong.length + 1), 0, correct);
  return options;
}
export function compatibilityState(results: string[], build: string) {
  if(results.some(r=>r==='fail')) return 'SELF_REPORTED_FAILURE';
  if(results.length===5 && results.every(r=>r==='pass') && build.trim()) return 'SELF_REPORTED_PASS';
  return 'INCOMPLETE';
}
