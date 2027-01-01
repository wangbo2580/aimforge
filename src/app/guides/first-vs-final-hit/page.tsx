import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/first-vs-final-hit.json';
import DecisionDesk from '@/components/play/DecisionDesk';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 首击和最终命中对照':'CS2 First vs Final Hit Calculator',description:zh?'用一轮记录区分首击、补中、点过后超时和来不及点击的靶，再核对首击与最终命中的差距。':'Separate first hits, corrected misses and untouched timeouts in one target log. Compare the same targets before including skipped ones.',alternates:{canonical:'/guides/first-vs-final-hit'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-bold sm:text-4xl">{zh?'CS2 首击和最终命中对照':'CS2 First vs Final Hit Calculator'}</h1>
      <p className="mt-2 leading-6 text-slate-300">{zh?'用一轮记录区分首击、补中、点过后超时和来不及点击的靶，再核对首击与最终命中的差距。':'Separate first hits, corrected misses and untouched timeouts in one target log. Compare the same targets before including skipped ones.'}</p>
      <DecisionDesk zh={zh} pace={false}/>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
