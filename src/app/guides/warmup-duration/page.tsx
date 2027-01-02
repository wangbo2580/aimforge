import Link from 'next/link';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/warmup-duration.json';
import { Budget } from '@/components/play/PracticeWindow';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function copy(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return {zh,title:zh?'CS2 开局前热身时长规划':'CS2 Warmup Duration Planner',description:zh?'填入开局前剩余的秒数，留出进服时间，选择专项，生成一份可以带到电脑继续使用的热身清单。':'Enter the seconds before your match. Reserve time to join, choose a focus and get a checklist you can open on desktop.'};
}
export async function generateMetadata(){
 const {title,description}=await copy();
 return {title,description,alternates:{canonical:'/guides/warmup-duration'}};
}
export default async function Page(){
 const {zh,title,description}=await copy();
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
  <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-6 [overflow-wrap:anywhere]">
   <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
   <p className="mb-5 mt-3 max-w-3xl leading-7 text-slate-300">{description}</p>
   <Budget zh={zh}/>
   <nav aria-label={zh?'复练选择':'Review a run'} className="my-5 flex flex-wrap gap-5 text-sky-200 underline">
        <Link href="/guides/warmup-readiness">{zh?'检查近期热身波动':'Check your recent warmup range'}</Link>
        <Link href="/guides/incomplete-warmup">{zh?'恢复中断的练习':'Recover an incomplete warmup'}</Link>
      </nav>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
  </main>
 </div>;
}
