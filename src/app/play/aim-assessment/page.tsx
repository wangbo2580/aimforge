import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/aim-assessment.json';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AimCheck from '@/components/play/AimCheck';
export const metadata = {"title": "CS2 Aim Assessment", "description": "Six 20-second checks for timing, precision, small corrections, wide flicks, tracking and target switching. No account required.", "alternates": {"canonical": "/play/aim-assessment"}};

export default function Page(){
  return <div className="min-h-screen bg-gray-950 text-white max-md:[&>header]:min-h-[129px]"><Header/>
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">CS2 Practice</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">CS2 Aim Assessment</h1>
      <p className="mb-7 mt-4 max-w-3xl text-lg text-gray-300">Six 20-second checks for timing, precision, small corrections, wide flicks, tracking and target switching. No account required.</p>
      <AimCheck assessment/>
      <article className="mt-10 max-w-3xl space-y-4 leading-7 text-gray-300">
        <h2 className="text-xl font-semibold text-white">Six different movements</h2><p>Start with first-click precision. Move between short and wide offsets, then follow a moving target. The switching round keeps your previous cursor position. In the timing round the next target is delayed.</p>
        <h2 className="text-xl font-semibold text-white">Make a fair comparison</h2><p>Repeat the same drill at the same DPI, sensitivity, zoom and window size. Tracking reports the time spent on target. The other rounds show accuracy, hits per minute and mean time from target to click. They do not predict your rank.</p>
      </article>
      <nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/tools/sensitivity-finder">CS2 Sensitivity Finder</Link><Link href="/guides/sensitivity-blind-test">How to blind test your CS2 sensitivity</Link><Link href="/guides/measurement-method">How CS2 Practice measures aim</Link><Link href="/guides/diagnostic-example">Example CS2 aim report</Link></nav><Link className="text-blue-300 underline" href="/tools/sensitivity-converter">Convert sensitivity</Link> · <Link className="text-blue-300 underline" href="/play/flicking">Practice flicks</Link>
    <div className="my-4 flex flex-wrap gap-4 text-sky-300 underline">
      <Link href="/play/tracking-recovery">Tracking recovery drill</Link>
      <Link href="/guides/mouse-lock-fix">Test browser mouse lock</Link>
    </div>
    <FieldNotes notes={notes}/>
    </main>
  </div>;
}
