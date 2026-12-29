import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/pro-settings-compare.json';
import Header from '@/components/layout/Header';
import Link from 'next/link';
import {Suspense} from 'react';
import SetupCompare from '@/components/play/SetupCompare';
import {proPlayers} from '@/data/pro-players';
export const metadata={"title": "Compare CS2 Pro Settings at Your DPI", "description": "Translate a player\u2019s sensitivity to your mouse DPI. Compare the result to your own setting without overwriting it.", "alternates": {"canonical": "/tools/pro-settings-compare"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">Compare CS2 Pro Settings at Your DPI</h1><p className="text-lg text-slate-300">Translate a player’s sensitivity to your mouse DPI. Compare the result to your own setting without overwriting it.</p>
 <Suspense fallback={<p>Loading inputs…</p>}><SetupCompare players={proPlayers.map(({name,slug,sensitivity,dpi,settingsSource,lastUpdated})=>({name,slug,sensitivity,dpi,source:settingsSource?.url,date:settingsSource?.checkedAt||lastUpdated}))}/></Suspense>
 <h2 className="text-xl font-bold">Check it in game</h2><p className="leading-7 text-slate-300">For the same game and yaw, divide the player’s eDPI by your DPI. A player using 400 × 2.40 and someone using 800 × 1.20 both have 960 eDPI. Compare movement in the same task before changing your setup. Historical examples are not recommendations.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/tools/sensitivity-finder">Sensitivity finder</Link>
 <Link href="/tools/sensitivity-converter">Convert between games</Link>
 <Link href="/guides/sensitivity-blind-test">Blind test guide</Link>
 </div><FieldNotes notes={notes}/>
    </main></div>
}
