import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/measurement-method.json';
import Link from 'next/link';
import Header from '@/components/layout/Header';
export const metadata = {"title": "How CS2 Practice measures aim", "description": "Understand exactly what the click tests measure, how the browser affects results and when to repeat a sample.", "alternates": {"canonical": "/guides/measurement-method"}};

export default function Page(){
  return <div className="min-h-screen bg-gray-950 text-white"><Header/>
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">CS2 Practice</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">How CS2 Practice measures aim</h1>
      <p className="mb-7 mt-4 max-w-3xl text-lg text-gray-300">Understand exactly what the click tests measure, how the browser affects results and when to repeat a sample.</p>

      <article className="mt-10 max-w-3xl space-y-4 leading-7 text-gray-300">
        <h2 className="text-xl font-semibold text-white">Click and movement measurements</h2><p>Each click in the six-check test ends one target. Accuracy is hits divided by clicks. Pace is hits divided by seconds times 60. For tracking, the browser samples the pointer once per animation frame. We count frame time over the target, not clicks.</p>
        <h2 className="text-xl font-semibold text-white">When to discard a round</h2><p>An interrupted test, a long frame gap or no mouse movement invalidates the round. Fewer than 20 clicks gives a small sample. Delay includes movement and display time. The 3-point threshold is a practice rule, not statistical significance or a clinical reaction measurement.</p>
      </article>
      <nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/tools/sensitivity-finder">CS2 Sensitivity Finder</Link><Link href="/play/aim-assessment">CS2 Aim Assessment</Link><Link href="/guides/sensitivity-blind-test">How to blind test your CS2 sensitivity</Link><Link href="/guides/diagnostic-example">Example CS2 aim report</Link></nav><Link className="text-blue-300 underline" href="/tools/sensitivity-converter">Convert sensitivity</Link> · <Link className="text-blue-300 underline" href="/play/flicking">Practice flicks</Link>
    <div className="my-4 flex flex-wrap gap-4 text-sky-300 underline">
      <Link href="/play/tracking-recovery">Tracking recovery drill</Link>
      <Link href="/guides/mouse-lock-fix">Test browser mouse lock</Link>
    </div>
    <Link className="my-4 block text-sky-300 underline" href="/guides/retest-after-warmup">Compare two rounds after warming up</Link>
    <FieldNotes notes={notes}/>
    </main>
  </div>;
}
