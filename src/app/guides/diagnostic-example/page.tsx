import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/diagnostic-example.json';
import Link from 'next/link';
import Header from '@/components/layout/Header';
export const metadata = {"title": "Example CS2 aim report", "description": "Walk through an illustrative set of first clicks, choose a corrective drill and verify the change on unfamiliar targets.", "alternates": {"canonical": "/guides/diagnostic-example"}};

export default function Page(){
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">CS2 Practice</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Example CS2 aim report</h1>
      <p className="mb-7 mt-4 max-w-3xl text-lg text-gray-300">Walk through an illustrative set of first clicks, choose a corrective drill and verify the change on unfamiliar targets.</p>

      <article className="mt-10 max-w-3xl space-y-4 leading-7 text-gray-300">
        <h2 className="text-xl font-semibold text-white">Example only · 40 first clicks</h2><p>28 hits and 12 misses give 70% first-click accuracy. Seven misses passed the target. That pattern alone cannot tell us whether sensitivity is too high. Start with 30 seconds of stop control at your usual settings.</p>
        <h2 className="text-xl font-semibold text-white">Separate learning from adjustment</h2><p>On new angles, 30 of 40 hits is 75%. If the same attempt also took 20% longer, accuracy went up while pace fell. Keep the original setting until another comparison confirms the result. These numbers are examples, not a player record or a promise.</p>
      </article>
      <nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/tools/sensitivity-finder">CS2 Sensitivity Finder</Link><Link href="/play/aim-assessment">CS2 Aim Assessment</Link><Link href="/guides/sensitivity-blind-test">How to blind test your CS2 sensitivity</Link><Link href="/guides/measurement-method">How CS2 Practice measures aim</Link></nav><Link className="text-blue-300 underline" href="/tools/sensitivity-converter">Convert sensitivity</Link> · <Link className="text-blue-300 underline" href="/play/flicking">Practice flicks</Link>
    <FieldNotes notes={notes}/>
    </main>
  </div>;
}
