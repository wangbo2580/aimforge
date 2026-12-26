import Header from '@/components/layout/Header';
import Link from 'next/link';
import {SprayCheck} from '@/components/play/PracticeLab';
export const metadata={"title": "CS2 Spray Control Practice", "description": "Practice a short pull and sideways correction with a repeatable browser movement exercise.", "alternates": {"canonical": "/play/spray-control"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">CS2 Spray Control Practice</h1><p className="text-lg text-slate-300">Practice a short pull and sideways correction with a repeatable browser movement exercise.</p>
 <SprayCheck/>
 <h2 className="text-xl font-bold">Carry the exercise into a practice map</h2><p className="leading-7 text-slate-300">Compare repeated sets of the same length. Once the finishing dots stay near the center, increase the length. Test the actual weapon at a fixed wall distance in game.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </div></main></div>
}
