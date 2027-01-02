import Link from 'next/link';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/retest-after-warmup.json';
import RoundCheck from '@/components/play/RoundCheck';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 热身后复测':'CS2 Retest After Warmup',description:zh?'核对两轮点击训练的条件，比较命中率与每分钟命中数，再决定是否调整设置。':'Compare two click drills under fixed conditions. Check accuracy and hits per minute together before adjusting your setup.',alternates:{canonical:'/guides/retest-after-warmup'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-black sm:text-5xl">{zh?'CS2 热身后复测':'CS2 Retest After Warmup'}</h1>
      <p className="mt-2 leading-6 text-slate-300">{zh?'核对两轮点击训练的条件，比较命中率与每分钟命中数，再决定是否调整设置。':'Compare accuracy and hits per minute on the same drill.'}</p>
      <RoundCheck zh={zh} sample={false}/>
      <nav aria-label={zh?'复练选择':'Review a run'} className="my-5 flex flex-wrap gap-5 text-sky-200 underline">
        <Link href="/guides/warmup-readiness">{zh?'检查近期热身波动':'Check your recent warmup range'}</Link>
        <Link href="/guides/incomplete-warmup">{zh?'恢复中断的练习':'Recover an incomplete warmup'}</Link>
      </nav>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
