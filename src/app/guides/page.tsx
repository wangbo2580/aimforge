import Link from 'next/link';
import { Metadata } from 'next';
import Header from '@/components/layout/Header';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import GuidesContent from '@/components/pages/GuidesContent';
import { guides } from '@/data/guides';

export const metadata: Metadata = {
  title: 'CS2 Aim Training Guides & Tips | CS2 Practice',
  description: 'Practical CS2 guides covering aim improvement, spray control, sensitivity setup, crosshair selection, gear recommendations and more. Written from years of CS experience.',
  keywords: [
    'cs2 aim guide',
    'how to aim cs2',
    'cs2 training guide',
    'improve aim fps',
    'cs2 sensitivity guide',
    'aim training tips',
  ],
  alternates: { canonical: '/guides' },
};

export default function GuidesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="mx-auto max-w-5xl px-5"><nav aria-label="Practice resources" className="my-6 flex flex-wrap gap-x-6 gap-y-3 text-blue-300 underline"><Link href="/tools/sensitivity-finder">CS2 Sensitivity Finder</Link><Link href="/play/aim-assessment">CS2 Aim Assessment</Link><Link href="/guides/sensitivity-blind-test">How to blind test your CS2 sensitivity</Link><Link href="/guides/measurement-method">How CS2 Practice measures aim</Link><Link href="/guides/diagnostic-example">Example CS2 aim report</Link></nav></div>
        <GuidesContent guides={guides} />
        <AdsterraAdSlot />
      </main>
    </div>
  );
}
