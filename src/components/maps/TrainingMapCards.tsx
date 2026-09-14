import Link from 'next/link';
import { trainingMaps, workshopUrl } from '@/data/map-practice';
import MapFeedback from './MapFeedback';
export default function TrainingMapCards({kind,zh}:{kind:'aim'|'prefire';zh:boolean}) {
  return <div className="grid gap-5 md:grid-cols-2">{trainingMaps.filter(m=>m.kind===kind).map(m=><article id={`map-${m.id}`} key={m.id} className="rounded-2xl border border-gray-700 bg-gray-900/60 p-6 space-y-4">
    <p className={`text-sm font-semibold ${m.issue?'text-amber-300':'text-blue-300'}`}>{m.issue?(zh?'社区问题反馈':'Community issue reports'):(zh?'CS2 Workshop 训练地图':'CS2 Workshop training map')}</p>
    <h2 className="text-2xl font-bold text-white">{m.name}</h2><p className="text-sm text-gray-400">{m.creator} · Workshop ID {m.id}</p><p>{m.purpose[zh?'zh':'en']}</p><p className="text-sm text-amber-100">{m.caveat[zh?'zh':'en']}</p>
    <div className="flex flex-wrap gap-4 text-blue-300 underline"><a href={workshopUrl(m.id)} target="_blank" rel="noopener noreferrer">{zh?'查看作者 Workshop 页面':'Open creator Workshop listing'}</a><Link href={`/maps/workshop-troubleshooting?item=${m.id}`}>{zh?'检查此地图兼容性':'Check this map’s compatibility'}</Link>{m.map?<Link href={`/maps/${m.map}/callouts`}>{zh?'先练报点':'Learn callouts first'}</Link>:null}</div>
    <p className="text-xs text-gray-400">{zh?'资料核对日期':'Reference checked'}: {m.sourceChecked}. {zh?'兼容性可能随 CS2 更新变化，遇到问题请反馈地图和游戏版本。':'Compatibility may change after CS2 updates. Report issues with the map and game build.'}</p>
    <MapFeedback zh={zh} workshopId={m.id} mapSlug={m.map}/>
  </article>)}</div>;
}
