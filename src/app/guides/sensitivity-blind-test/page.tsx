import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/sensitivity-blind-test.json';
import Link from 'next/link';
import Header from '@/components/layout/Header';
export const metadata = {"title": "How to blind test your CS2 sensitivity", "description": "Test a single sensitivity change without seeing which value comes first. Separate a faster flick from a more accurate one.", "alternates": {"canonical": "/guides/sensitivity-blind-test"}};

export default function Page(){
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">CS2 Practice</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">How to blind test your CS2 sensitivity</h1>
      <p className="mb-7 mt-4 max-w-3xl text-lg text-gray-300">Test a single sensitivity change without seeing which value comes first. Separate a faster flick from a more accurate one.</p>

      <article className="mt-10 max-w-3xl space-y-4 leading-7 text-gray-300">
        <h2 className="text-xl font-semibold text-white">Choose two settings</h2><p>At 800 DPI, try 1.20 against 1.14. Keep the mouse, physical DPI, posture, zoom and screen size unchanged. Run each for 15 seconds without reading its value. If you lose mouse capture, discard that round.</p>
        <h2 className="text-xl font-semibold text-white">Check the order effect</h2><p>Imagine 20 hits from 25 clicks versus 19 from 22. Accuracy improves from 80% to 86.4%, but hits per minute fall from 80 to 76. That is a trade-off. Repeat after a break to see whether the second setting only benefited from warm-up.</p>
      </article>
      <nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/tools/sensitivity-finder">CS2 Sensitivity Finder</Link><Link href="/play/aim-assessment">CS2 Aim Assessment</Link><Link href="/guides/measurement-method">How CS2 Practice measures aim</Link><Link href="/guides/diagnostic-example">Example CS2 aim report</Link></nav><Link className="text-blue-300 underline" href="/tools/sensitivity-converter">Convert sensitivity</Link> · <Link className="text-blue-300 underline" href="/play/flicking">Practice flicks</Link>
    <FieldNotes notes={notes}/>
    </main>
  </div>;
}
