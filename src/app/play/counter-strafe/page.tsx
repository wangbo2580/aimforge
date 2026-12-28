import LocaleSection from '@/components/LocaleSection';
import PracticeReading from '@/components/play/PracticeReading';
import copy from './practice.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {StopCheck} from '@/components/play/PracticeLab';
export const metadata={"title": "CS2 Counter-Strafe Timing Check", "description": "Measure the interval from releasing your movement keys to clicking. Use a desktop keyboard and mouse.", "alternates": {"canonical": "/play/counter-strafe"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/><main className="[overflow-wrap:anywhere] max-sm:[&>section_label]:flex max-sm:[&>section_label]:flex-col max-sm:[&>section_label]:gap-1 max-sm:[&>section>p[role=status]]:min-h-12 mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="max-sm:min-h-[72px] text-3xl font-black sm:text-4xl"><LocaleSection zh="CS2 急停按键与开火计时">CS2 Counter-Strafe Timing Check</LocaleSection></h1><p className="max-sm:min-h-[112px] text-lg text-slate-300"><LocaleSection zh="用桌面键盘和鼠标，测量最后一次松开移动键与点击之间的间隔。">Measure the interval from releasing your movement keys to clicking. Use a desktop keyboard and mouse.</LocaleSection></p>
 <StopCheck/>
 <LocaleSection zh={<PracticeReading lang="zh" sections={copy.zh} />}><PracticeReading lang="en" sections={copy.en} /></LocaleSection>
 <nav className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/spray-control"><LocaleSection zh="练习连续控制">Practice a controlled burst</LocaleSection></Link>
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </nav></main></div>
}
