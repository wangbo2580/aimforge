import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/sensitivity-finder.json';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AimCheck from '@/components/play/AimCheck';
export const metadata = {"title": "CS2 Sensitivity Finder", "description": "Compare your current sensitivity with a hidden alternative in two 15-second rounds. See first-click accuracy and hits per minute together.", "alternates": {"canonical": "/tools/sensitivity-finder"}};

export default function Page(){
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">CS2 Practice</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">CS2 Sensitivity Finder</h1>
      <p className="mb-7 mt-4 max-w-3xl text-lg text-gray-300">Compare your current sensitivity with a hidden alternative in two 15-second rounds. See first-click accuracy and hits per minute together.</p>
      <AimCheck/>
      <article className="mt-10 max-w-3xl space-y-4 leading-7 text-gray-300">
        <h2 className="text-xl font-semibold text-white">Aim for the first click</h2><p>During each round the target returns you to the center. Shoot once per circle, even if you miss. Both settings use the same target order. The computer hides which one comes first.</p>
        <h2 className="text-xl font-semibold text-white">Read the trade-off</h2><p>At 20 clicks per round, a gain of three percentage points is only a prompt to check again. If accuracy improves while pace drops, repeat before changing anything. Browser movement is not a measurement of in-game yaw.</p>
      </article>
      <nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/play/aim-assessment">CS2 Aim Assessment</Link><Link href="/guides/sensitivity-blind-test">How to blind test your CS2 sensitivity</Link><Link href="/guides/measurement-method">How CS2 Practice measures aim</Link><Link href="/guides/diagnostic-example">Example CS2 aim report</Link></nav><Link className="text-blue-300 underline" href="/tools/sensitivity-converter">Convert sensitivity</Link> · <Link className="text-blue-300 underline" href="/play/flicking">Practice flicks</Link>
    <FieldNotes notes={notes}/>
    </main>
  </div>;
}
