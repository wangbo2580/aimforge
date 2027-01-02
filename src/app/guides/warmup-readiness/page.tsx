import Link from 'next/link';
import { cookies } from 'next/headers';
import Header from '@/components/layout/Header';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/warmup-readiness.json';
import { Readiness } from '@/components/play/WarmupReview';

async function copy(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return {zh,title:zh?'CS2 热身状态对照':'CS2 Warmup Readiness Check',
    description:zh?'选同一项练习，用过去三至七次的成绩对照今天的表现。结合中位数、波动范围和节奏判断是否需要复练。':'Compare today’s accuracy with three to seven earlier runs of the same drill. Check the median, recent range and pace before deciding to repeat.'};
}
export async function generateMetadata(){
  const {title,description}=await copy();
  return {title,description,alternates:{canonical:'/guides/warmup-readiness'}};
}
export default async function Page(){
  const {zh,title,description}=await copy();
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]">
    <Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-6 [overflow-wrap:anywhere]">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mb-5 mt-3 leading-7 text-slate-300">{description}</p>
      <Readiness zh={zh}/>
      <nav aria-label={zh?'相关训练':'Related practice'} className="my-5 flex flex-wrap gap-x-5 gap-y-3 text-sky-200 underline">
        <Link href="/play/quick-warmup">{zh?'快速热身':'Quick warm-up'}</Link>
        <Link href="/play/warmup">{zh?'完整热身':'Full warm-up'}</Link>
      <Link href="/guides/incomplete-warmup">{zh?'CS2 热身中断恢复清单':'Incomplete CS2 Warmup Recovery'}</Link>
      <Link href="/guides/retest-after-warmup">{zh?'热身后复测':'Retest after warmup'}</Link>
      <Link href="/guides/warmup-duration">{zh?'时间规划':'Time planner'}</Link>
      <Link href="/guides/mouse-lock-fix">{zh?'鼠标锁定排查':'Mouse capture help'}</Link>
      </nav>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
