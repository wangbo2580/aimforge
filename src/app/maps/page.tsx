import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import MapShell from '@/components/maps/MapShell';
import { calloutMaps } from '@/data/map-practice';
export const metadata: Metadata = { title: 'CS2 Map Callouts & Training Maps — Learn, Quiz, Practice', description: 'Learn Mirage and Dust 2 starter callouts, test recall, choose aim or prefire Workshop maps and check installation compatibility.', alternates: {canonical:'/maps'} };
export default async function Page() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  return <MapShell zh={zh} title={zh ? 'CS2 报点与训练地图' : 'CS2 Map Callouts & Training Maps'} intro={zh ? '先记住位置，再练习沟通和清角。每个入口对应不同任务，不把安装地图、背出名字和实战进步混为一谈。' : 'Learn the location, practice the call, then rehearse the angle. Installing a map, recalling a name and improving in a match are different outcomes.'}>
<nav className="my-5 flex flex-wrap gap-4 text-blue-300 underline"><Link href="/tools/demo-analyzer">CS2 Demo Header & Round Review</Link><Link href="/maps/utility">CS2 Utility Practice Log</Link><Link href="/play/counter-strafe">CS2 Counter-Strafe Timing Check</Link><Link href="/play/spray-control">CS2 Spray Control Practice</Link></nav>
    <div className="grid gap-5 md:grid-cols-2">{calloutMaps.map(map => <Link className="rounded-2xl border border-gray-700 bg-gray-900 p-6 hover:border-blue-400" href={`/maps/${map.slug}/callouts`} key={map.slug}><h2 className="text-2xl font-bold text-white">{map.name} {zh ? '报点与测验' : 'callouts & quiz'}</h2><p className="mt-3">{map.intro[zh ? 'zh' : 'en']}</p><p className="mt-4 text-blue-300">18 {zh ? '个核心地标 · 搜索 · 错题重练' : 'core landmarks · search · missed-item retry'} →</p></Link>)}</div>
    <section className="space-y-4"><h2 className="text-2xl font-bold text-white">{zh ? '按问题选择练习' : 'Choose practice by the problem'}</h2><div className="grid gap-4 md:grid-cols-3">{[
      ['/maps/aim-training',zh ? '准星到位但开枪慌乱' : 'Your crosshair arrives, but shots are rushed',zh ? '从可控机器人练习开始，保持同一武器与距离。' : 'Start with controlled bot practice using a fixed weapon and distance.'],
      ['/maps/prefire',zh ? '不知道下一个角度在哪里' : 'You do not know the next angle',zh ? '先学地标，再慢速清角，最后尝试动态机器人。' : 'Learn landmarks, clear slowly, then introduce changing bot positions.'],
      ['/maps/workshop-troubleshooting',zh ? '地图不能加载或设置不对' : 'The map will not load or settings behave oddly',zh ? '分开检查订阅、下载、启动和地图内功能。' : 'Separate subscription, download, launch and in-map feature checks.'],
    ].map(([href,title,copy]) => <Link key={href} href={href} className="rounded-xl border border-gray-800 p-5 hover:border-blue-400"><h3 className="font-bold text-white">{title}</h3><p className="mt-3 text-sm">{copy}</p></Link>)}</div></section>
    <section className="max-w-3xl space-y-3"><h2 className="text-2xl font-bold text-white">{zh ? '报点时说什么？' : 'What should a call contain?'}</h2><p>{zh ? '说清位置、确认看到的人数，以及最后观察到的动作。例如“B Apps，两人，最后看到向出口走”。没有看到炸弹就不要推断全队转点；旧信息要说“最后看到”，而不是当成现在仍在原处。' : 'Give a location, a count you actually saw and the last observed action: “B Apps, two, last seen approaching the exit.” Do not infer a full rotation from an unseen bomb. Mark old information as “last seen” rather than treating it as a current position.'}</p><p>{zh ? '本批覆盖 Mirage 与 Dust 2 的核心学习集，不宣称覆盖全部现役地图、全部微点位或当前赛季地图池。' : 'This release covers core learning sets for Mirage and Dust 2, not every map, micro-position or the current competitive map pool.'}</p></section>
  </MapShell>;
}
