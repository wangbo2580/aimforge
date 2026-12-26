import Header from '@/components/layout/Header';
import Link from 'next/link';
import {MatchNotes} from '@/components/play/PracticeLab';
export const metadata={robots:{index:false,follow:true},"title": "CS2 Demo Header & Round Review", "description": "Check the map and build of a supported local .dem file, then mark the rounds you want to review.", "alternates": {"canonical": "/tools/demo-analyzer"}};
export default function Page(){
 return <div className="min-h-screen bg-gray-950 text-white"><Header/><main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
 <h1 className="text-4xl font-black">CS2 Demo Header & Round Review</h1><p className="text-lg text-slate-300">Check the map and build of a supported local .dem file, then mark the rounds you want to review.</p>
 <MatchNotes/>
 <h2 className="text-xl font-bold">Manual review</h2><p className="leading-7 text-slate-300">Replay your own match, pause at a missed duel and note the tick. Pick a problem and save the marker. The header reader does not detect kills or parse rounds automatically. Export before leaving this page.</p>
 <div className="flex flex-wrap gap-5 text-blue-300 underline">
 <Link href="/play/first-shot-accuracy">First shot</Link>
 <Link href="/guides/grenade-practice-cs2">Practice setup</Link>
 <Link href="/maps/aim-training">Training maps</Link>
 </div></main></div>
}
