import Header from '@/components/layout/Header';
import Link from 'next/link';
import {StopCheck} from '@/components/play/PracticeLab';
export const metadata={"title": "CS2 Counter-Strafe Timing Check", "description": "Measure the interval from releasing your movement keys to clicking. Use a desktop keyboard and mouse.", "alternates": {"canonical": "/play/counter-strafe"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">CS2 Counter-Strafe Timing Check</h1><p className="text-lg text-slate-300">Measure the interval from releasing your movement keys to clicking. Use a desktop keyboard and mouse.</p>
 <StopCheck/>
 <h2 className="text-xl font-bold">Verify movement in game</h2><p className="leading-7 text-slate-300">Use the same direction and weapon in a private map. Alternate release-only and opposite-key stops. Check first-shot impacts in game before changing your timing. A lower browser number is not necessarily better.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </div></main></div>
}
