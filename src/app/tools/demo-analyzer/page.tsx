import MatchReview from '@/components/play/MatchReview';
import LocaleSection from '@/components/LocaleSection';
import PracticeReading from '@/components/play/PracticeReading';
import copy from './practice.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {MatchNotes} from '@/components/play/PracticeLab';
export const metadata={robots:{index:false,follow:true},"title": "CS2 Demo Header & Round Review", "description": "Check the map and build of a supported local .dem file, then mark the rounds you want to review.", "alternates": {"canonical": "/tools/demo-analyzer"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/><main className="[overflow-wrap:anywhere] max-sm:[&>section_label]:flex max-sm:[&>section_label]:flex-col max-sm:[&>section_label]:gap-1 max-sm:[&>section>p[role=status]]:min-h-12 mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="max-sm:min-h-[72px] text-3xl font-black sm:text-4xl"><LocaleSection zh="CS2 录像文件头检查与回合复盘">CS2 Demo Header & Round Review</LocaleSection></h1><p className="max-sm:min-h-[112px] text-lg text-slate-300"><LocaleSection zh="在本机检查支持的 .dem 文件头，手动保存回合与 Tick，按录像分组导出练习线索。">Check the map and build of a supported local .dem file, then mark the rounds you want to review.</LocaleSection></p>
 <MatchReview/>
 <MatchNotes/>
 <LocaleSection zh={<PracticeReading lang="zh" sections={copy.zh} />}><PracticeReading lang="en" sections={copy.en} /></LocaleSection>
 <nav className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/maps/utility"><LocaleSection zh="记录投掷练习">Log utility attempts</LocaleSection></Link>
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </nav></main></div>
}
