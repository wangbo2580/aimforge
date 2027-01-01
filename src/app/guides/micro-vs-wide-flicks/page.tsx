import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/micro-vs-wide-flicks.json';
import { CompareAngles } from '@/components/play/PracticeWindow';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function copy(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return {zh,title:zh?'CS2 微调与远甩首击对照':'CS2 Micro vs Wide Flicks · First-Shot Comparison',description:zh?'按十度分界，对照近距离微调和远甩的首击命中率。可填两组总数或粘贴逐次角度记录，再打开三十秒专项。':'Compare first-click accuracy at up to 10° and beyond. Use totals or paste angle records, then open a focused 30-second drill.'};
}
export async function generateMetadata(){
 const {title,description}=await copy();
 return {title,description,alternates:{canonical:'/guides/micro-vs-wide-flicks'}};
}
export default async function Page(){
 const {zh,title,description}=await copy();
 return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
  <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-6 [overflow-wrap:anywhere]">
   <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
   <p className="mb-5 mt-3 max-w-3xl leading-7 text-slate-300">{description}</p>
   <CompareAngles zh={zh}/>
   <FieldNotes language={zh?'zh':'en'} notes={notes}/>
  </main>
 </div>;
}
