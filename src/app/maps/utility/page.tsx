import LocaleSection from '@/components/LocaleSection';
import PracticeReading from '@/components/play/PracticeReading';
import copy from './practice.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {UtilityBook} from '@/components/play/PracticeLab';
import {calloutMaps} from '@/data/map-practice';
export const metadata={"title": "CS2 Utility Practice Log", "description": "Choose a location on Mirage or Dust 2 and record five throws in a private practice map.", "alternates": {"canonical": "/maps/utility"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/><main className="[overflow-wrap:anywhere] max-sm:[&>section_label]:flex max-sm:[&>section_label]:flex-col max-sm:[&>section_label]:gap-1 max-sm:[&>section>p[role=status]]:min-h-12 mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="max-sm:min-h-[72px] text-3xl font-black sm:text-4xl"><LocaleSection zh="CS2 道具投掷练习记录">CS2 Utility Practice Log</LocaleSection></h1><p className="max-sm:min-h-[112px] text-lg text-slate-300"><LocaleSection zh="在 Mirage 或 Dust 2 选择目标，按起点、阵营、投法和版本分别记录五次投掷。">Choose a location on Mirage or Dust 2 and record five throws in a private practice map.</LocaleSection></p>
 <UtilityBook locations={calloutMaps.map(m=>({name:m.name,points:m.callouts.map(c=>c.name)}))}/>
 <LocaleSection zh={<PracticeReading lang="zh" sections={copy.zh} />}><PracticeReading lang="en" sections={copy.en} /></LocaleSection>
 <nav className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/tools/demo-analyzer"><LocaleSection zh="复盘录像中的投掷">Review a throw in a demo</LocaleSection></Link>
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </nav></main></div>
}
