import Header from '@/components/layout/Header';
import Link from 'next/link';
import {UtilityBook} from '@/components/play/PracticeLab';
import {calloutMaps} from '@/data/map-practice';
export const metadata={"title": "CS2 Utility Practice Log", "description": "Choose a location on Mirage or Dust 2 and record five throws in a private practice map.", "alternates": {"canonical": "/maps/utility"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">CS2 Utility Practice Log</h1><p className="text-lg text-slate-300">Choose a location on Mirage or Dust 2 and record five throws in a private practice map.</p>
 <UtilityBook locations={calloutMaps.map(m=>({name:m.name,points:m.callouts.map(c=>c.name)}))}/>
 <h2 className="text-xl font-bold">Check the same throw five times</h2><p className="leading-7 text-slate-300">These are self-reported attempts. Keep the original spot, movement, crosshair and release type fixed. A destination is a practice goal, not a verified lineup. Export your counts before closing the tab.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </div></main></div>
}
