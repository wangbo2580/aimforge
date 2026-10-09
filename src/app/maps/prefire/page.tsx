import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import MapShell from '@/components/maps/MapShell';
import TrainingMapCards from '@/components/maps/TrainingMapCards';
import PracticeWorksheet from '@/components/maps/PracticeWorksheet';
export const metadata:Metadata={title:'CS2 Prefire Maps — Mirage, Dust 2 & Angle-Clearing Routine',description:'Find creator-linked Mirage and Dust 2 prefire maps, check compatibility and practice angle clearing without merely memorizing bot spawns.',alternates:{canonical:'/maps/prefire'}};
export default async function Page(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return <MapShell zh={zh} title={zh?'CS2 预瞄地图与清角练习':'CS2 Prefire Maps & Angle-Clearing Practice'} intro={zh?'预瞄练习的目标是认出下一个可能出现敌人的位置，并提前放好准星，而不是背熟固定机器人后刷速度。先看报点，再选择对应地图。':'The task is to recognize the next possible enemy position and prepare your crosshair—not memorize fixed bots for a faster score. Learn the callouts, then choose the matching map.'}>
    <TrainingMapCards kind="prefire" zh={zh}/>
    <PracticeWorksheet kind="prefire" zh={zh}/>
    <section className="space-y-4"><h2 className="text-2xl font-bold text-white">{zh?'三轮练习，比一次计时更有用':'Three passes with different purposes'}</h2><div className="grid gap-4 md:grid-cols-3">{[
      [zh?'1 · 找到位置':'1 · Find the position',zh?'用最低可控难度慢走一小段。每次停下，说出正在检查的地标，不为速度跳过角落。':'Walk a short section at a manageable difficulty. Pause and name the landmark you are checking; do not skip corners for speed.'],
      [zh?'2 · 保持顺序':'2 · Keep the sequence',zh?'同一武器、同一路线再练一轮。记录漏查、准星高度和多角度同时暴露三个问题，不只记击杀数。':'Repeat the same route and weapon. Track skipped checks, crosshair height and exposure to multiple angles, not just kills.'],
      [zh?'3 · 打破记忆':'3 · Break the memorization',zh?'如果地图支持动态机器人，确认该功能有效后再开启；或换路线。从“知道机器人在哪”切换到“知道该检查哪里”。':'If the map supports changing bot positions, verify and enable that option, or change routes. Move from knowing where the bot is to knowing where to check.'],
    ].map(([title,copy])=><article key={title} className="rounded-xl border border-gray-700 p-5"><h3 className="font-bold text-white">{title}</h3><p className="mt-3">{copy}</p></article>)}</div></section>
    <section className="space-y-3"><h2 className="text-2xl font-bold text-white">{zh?'预瞄不是提前穿墙乱射':'Prefire does not mean firing blindly'}</h2><p>{zh?'先将准星放到下一个合理威胁位置，控制身位，再确认目标。这里不提供透视、作弊脚本或比赛自动操作；Workshop 练习也不保证真实对手站在同样位置。':'Prepare the crosshair at the next plausible threat, control your exposure, then identify the target. No wallhacks, cheating scripts or match automation are provided. Workshop practice cannot guarantee where a real opponent will stand.'}</p></section>
    <section className="rounded-xl border border-gray-700 p-5 space-y-3"><h2 className="text-xl font-bold text-white">{zh?'免费地图、合集和付费服务器有何区别？':'Map, collection or paid server?'}</h2><p>{zh?'上面两个链接是单张地图。作者合集是地图目录，不是另一张可运行的地图；付费服务器模式则是另一项外部服务，不能认为安装地图就获得订阅权益。':'The two links above are individual maps. A creator collection is a directory, not another playable map. Paid server modes are a separate external service; installing a map does not grant a subscription.'}</p><a className="text-blue-300 underline" href="https://steamcommunity.com/sharedfiles/filedetails/?id=3267950153" target="_blank" rel="noopener noreferrer">{zh?'作者地图合集（目录）':'Creator collection (directory)'}</a><p className="text-sm text-gray-400">{zh?'本文练习由本站编写。功能说明依据作者项目页；Workshop 路线可能随更新变化，练习时请对照当前官方地图。':'Practice instructions are original. Feature references come from creator listings. Workshop routes may change with updates; compare your practice with the current official map.'}</p></section>
  </MapShell>;
}
