import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/cm360.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {Suspense} from 'react';
import SetupCompare from '@/components/play/SetupCompare';
export const metadata={"title": "CS2 cm/360 Calculator", "description": "Convert CS2 sensitivity into centimeters per full turn or use two ruler measurements to work backward.", "alternates": {"canonical": "/tools/cm360"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">CS2 cm/360 Calculator</h1><p className="text-lg text-slate-300">Convert CS2 sensitivity into centimeters per full turn or use two ruler measurements to work backward.</p>
 <Suspense fallback={<p>Loading inputs…</p>}><SetupCompare /></Suspense>
 <h2 className="text-xl font-bold">Check it in game</h2><p className="leading-7 text-slate-300">In an offline map, line up with a corner and mark your mouse position. Turn once until the same corner is centered. Measure the distance in centimeters, then repeat. This uses default CS2 yaw 0.022. The two distances are averaged. A difference above 5% prompts another measurement.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/tools/sensitivity-finder">Sensitivity finder</Link>
 <Link href="/tools/sensitivity-converter">Convert between games</Link>
 <Link href="/guides/sensitivity-blind-test">Blind test guide</Link>
 </div><FieldNotes notes={notes}/>
    </main></div>
}
