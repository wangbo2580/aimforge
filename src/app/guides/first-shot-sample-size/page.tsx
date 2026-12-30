import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/first-shot-sample-size.json';
import RoundCheck from '@/components/play/RoundCheck';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 首击样本量计算':'CS2 First Shot Sample Size',description:zh?'扣除同靶重复点击，计算单轮有效首击数和距离偏差图门槛还差几个目标。':'Count first presses in one round, subtract repeat clicks and see how many more targets you need for the first-shot map.',alternates:{canonical:'/guides/first-shot-sample-size'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-black sm:text-5xl">{zh?'CS2 首击样本量计算':'CS2 First Shot Sample Size'}</h1>
      <p className="mt-3 leading-7 text-slate-300">{zh?'扣除同靶重复点击，计算单轮有效首击数和距离偏差图门槛还差几个目标。':'Count first presses in one round, subtract repeat clicks and see how many more targets you need for the first-shot map.'}</p>
      <RoundCheck zh={zh} sample={true}/>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
