import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import MapShell from '@/components/maps/MapShell';
import CalloutTrainer from '@/components/maps/CalloutTrainer';
import MapFeedback from '@/components/maps/MapFeedback';
import { calloutMaps, MAP_REVIEW_DATE } from '@/data/map-practice';
type Props = { params: Promise<{map:string}> };
export const dynamicParams = false;
export function generateStaticParams() { return calloutMaps.map(m => ({map:m.slug})); }
export async function generateMetadata({params}:Props): Promise<Metadata> {
  const {map:slug} = await params; const map = calloutMaps.find(m => m.slug === slug);
  if(!map) return {};
  return {title:`${map.name} Callouts — 18 Core Positions & Free Recall Quiz`,description:`Learn ${map.name} CS2 callouts with original position cues, learning routes, alias search and a free missed-answer quiz. Core positions, not a complete radar.`,alternates:{canonical:`/maps/${map.slug}/callouts`}};
}
export default async function Page({params}:Props) {
  const {map:slug} = await params; const map = calloutMaps.find(m => m.slug === slug); if(!map) notFound();
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  return <MapShell zh={zh} title={`${map.name} ${zh ? '报点与回忆测验' : 'Callouts & Recall Quiz'}`} intro={map.intro[zh?'zh':'en']}>
    <CalloutTrainer map={map} zh={zh}/>
    <section className="space-y-3 rounded-xl border border-blue-500/30 p-5">
      <h2 className="text-xl font-bold text-white">{zh ? '把地名变成能行动的报点' : 'Turn a place name into an actionable call'}</h2>
      <p>{zh ? '以下是假设练习场景，不是实况。只说你看到或明确听到的内容；不确定数量时不要编一个人数。' : 'These are hypothetical practice examples, not live match information. Say what you saw or clearly heard; do not invent a count.'}</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>{map.slug === 'mirage' ? (zh ? '一人 Palace，刚退回去。位置＋人数＋最后动作，不是只喊 A。' : 'One Palace, just fell back. Location, observed count and last action—not just A.') : (zh ? '一人 A Car，最后看到还在那里。补上 A，避免与 B Car 混淆。' : 'One A Car, last seen holding. Include A to distinguish it from B Car.')}</li>
        <li>{map.slug === 'mirage' ? (zh ? 'Market Window 有脚步，人数不明。与 Mid Window 区分，同时保留不确定性。' : 'Footsteps Market Window, count unknown. Distinguish Mid Window and retain uncertainty.') : (zh ? 'Mid Doors 有脚步，人数不明。不要只说 doors，也不要把声音推断成确定人数。' : 'Footsteps Mid Doors, count unknown. Avoid a bare doors or an invented headcount.')}</li>
      </ul>
      <p className="text-sm text-gray-400">{zh ? '遮住提示，为同一路线说三条不同情景的报点，再到私人地图核对位置。背出名称不等于掌握清角。' : 'Hide the cues and make three calls along one route, then locate them in a private map. Naming a landmark is not proof of angle-clearing skill.'}</p>
    </section>
    <MapFeedback zh={zh} mapSlug={map.slug}/>
    <section className="rounded-xl border border-amber-500/30 p-5 space-y-3"><h2 className="text-xl font-bold text-white">{zh ? '容易混淆的叫法' : 'Calls that need extra precision'}</h2><p>{map.caution[zh?'zh':'en']}</p></section>
    <section className="space-y-3"><h2 className="text-2xl font-bold text-white">{zh ? '五分钟验证法' : 'A five-minute transfer check'}</h2><ol className="list-decimal space-y-2 pl-6"><li>{zh ? '一分钟：选一组路线，在不看答案的情况下说出每个点。' : 'One minute: choose a learning route and name each landmark without looking.'}</li><li>{zh ? '三分钟：在私人地图中走到每个位置，确认实际高度与周围掩体。路线图不提供安全路线或穿点角度。' : 'Three minutes: locate each landmark in a private map and inspect its height and cover. The study sequence does not prescribe safe pathing or wallbang angles.'}</li><li>{zh ? '一分钟：用“区域＋人数＋最后动作”说出三条模拟报点，再重练错题。' : 'One minute: say three mock calls using location, count and last action; then retry missed quiz items.'}</li></ol><Link className="text-blue-300 underline" href="/maps/prefire">{zh ? '继续地图内预瞄练习' : 'Continue with in-map prefire practice'}</Link></section>
    <section className="space-y-3 text-sm text-gray-400"><h2 className="text-lg font-semibold text-white">{zh ? '来源、版本与素材' : 'Sources, version & assets'}</h2><p>{zh ? `资料核对：${MAP_REVIEW_DATE}。使用社区常用地名；提示、学习顺序与测验由本站编写。未复制地图图像、雷达或竞品正文。本页用于报点学习，不提供精确地形或投掷物点位；队伍叫法与地图更新可能存在差异。` : `Reference review: ${MAP_REVIEW_DATE}. Community place names; original cues, study sequences and quiz. No map images, radar assets or competitor prose reproduced. This is a callout learning resource, not exact geometry or grenade lineups; team terminology and map updates may differ.`}</p><ul className="list-disc pl-5">{map.sources.map(s => <li key={s.url}><a className="text-blue-300 underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul><p>{zh ? '发现不同叫法或位置变化？请通过站点反馈注明地图、报点和游戏版本；不要发送个人信息。' : 'Found a naming difference or changed location? Use site feedback with the map, callout and game build; omit personal information.'}</p></section>
  </MapShell>;
}
