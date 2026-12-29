import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/tracking-recovery.json';
import RecoveryPad from '@/components/play/RecoveryPad';
import Header from '@/components/layout/Header';
import {cookies} from 'next/headers';

async function isChinese(){
  return (await cookies()).get('aimforge-locale')?.value==='zh';
}
export async function generateMetadata(){
  const zh=await isChinese();
  return {title:zh?'CS2 跟枪失靶重捕训练':'CS2 Tracking Recovery Drill',description:zh?'跟随移动目标 30 秒，查看每次失靶、回靶时间和未追回的间隔。可以沿同一路线复测。':'Follow a moving target for 30 seconds. See each loss, time to regain contact and unfinished gaps, then repeat the same route.',alternates:{canonical:'/play/tracking-recovery'}};
}
export default async function Page(){
  const zh=await isChinese();
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main lang={zh?'zh':'en'} className="mx-auto max-w-4xl px-4 py-5">
      <h1 className="text-3xl font-black sm:text-5xl">{zh?'CS2 跟枪失靶重捕训练':'CS2 Tracking Recovery Drill'}</h1>
      <p className="mt-3 leading-7 text-slate-300">{zh?'跟随移动目标 30 秒，查看每次失靶、回靶时间和未追回的间隔。可以沿同一路线复测。':'Follow a moving target for 30 seconds. See each loss, time to regain contact and unfinished gaps, then repeat the same route.'}</p>
      <RecoveryPad zh={zh} drill={true}/>
      <FieldNotes language={zh?'zh':'en'} notes={notes}/>
    </main>
  </div>;
}
