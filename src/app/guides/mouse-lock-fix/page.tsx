import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/mouse-lock-fix.json';
import RecoveryPad from '@/components/play/RecoveryPad';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 网页训练鼠标锁定排错':'CS2 Mouse Lock Fix for Browser Training',description:zh?'分开实测指针锁定和可见指针移动，排查启动受阻、提前退出和鼠标没有响应，再返回热身。':'Test pointer lock and visible cursor movement separately. Check blocked input, early exits and missing movement before starting your warm-up.',alternates:{canonical:'/guides/mouse-lock-fix'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-black sm:text-5xl">{zh?'CS2 网页训练鼠标锁定排错':'CS2 Mouse Lock Fix for Browser Training'}</h1>
      <p className="mt-3 leading-7 text-slate-300">{zh?'分开实测指针锁定和可见指针移动，排查启动受阻、提前退出和鼠标没有响应，再返回热身。':'Test pointer lock and visible cursor movement separately. Check blocked input, early exits and missing movement before starting your warm-up.'}</p>
      <RecoveryPad zh={zh} drill={false}/>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
