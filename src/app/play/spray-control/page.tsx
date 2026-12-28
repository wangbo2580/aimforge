import LocaleSection from '@/components/LocaleSection';
import PracticeReading from '@/components/play/PracticeReading';
import copy from './practice.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {SprayCheck} from '@/components/play/PracticeLab';
export const metadata={"title": "CS2 Spray Control Practice", "description": "Practice a short pull and sideways correction with a repeatable browser movement exercise.", "alternates": {"canonical": "/play/spray-control"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/><main className="[overflow-wrap:anywhere] max-sm:[&>section_label]:flex max-sm:[&>section_label]:flex-col max-sm:[&>section_label]:gap-1 max-sm:[&>section>p[role=status]]:min-h-12 mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="max-sm:min-h-[72px] text-3xl font-black sm:text-4xl"><LocaleSection zh="CS2 压枪控制练习">CS2 Spray Control Practice</LocaleSection></h1><p className="max-sm:min-h-[112px] text-lg text-slate-300"><LocaleSection zh="使用原创曲线练习短距离下拉和横向修正，按相同条件比较首点与末段。">Practice a short pull and sideways correction with a repeatable browser movement exercise.</LocaleSection></p>
 <SprayCheck/>
 <LocaleSection zh={<PracticeReading lang="zh" sections={copy.zh} />}><PracticeReading lang="en" sections={copy.en} /></LocaleSection>
 <nav className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/counter-strafe"><LocaleSection zh="检查松键时机">Check release timing</LocaleSection></Link>
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </nav></main></div>
}
