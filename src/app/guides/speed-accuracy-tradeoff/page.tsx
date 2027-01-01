import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/speed-accuracy-tradeoff.json';
import DecisionDesk from '@/components/play/DecisionDesk';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 速度与准度取舍计算':'CS2 Speed and Accuracy Tradeoff Calculator',description:zh?'先定最低命中率，再比较相同时间内两种节奏的有效命中数，算出还差几枪达标或剩下多少余量。':'Choose between two practice rhythms. Set an accuracy floor, compare hits in equal time and see how many misses you can afford.',alternates:{canonical:'/guides/speed-accuracy-tradeoff'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-bold sm:text-4xl">{zh?'CS2 速度与准度取舍计算':'CS2 Speed and Accuracy Tradeoff Calculator'}</h1>
      <p className="mt-2 leading-6 text-slate-300">{zh?'先定最低命中率，再比较相同时间内两种节奏的有效命中数，算出还差几枪达标或剩下多少余量。':'Choose between two practice rhythms. Set an accuracy floor, compare hits in equal time and see how many misses you can afford.'}</p>
      <DecisionDesk zh={zh} pace={true}/>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
