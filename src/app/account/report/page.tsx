import type { Metadata } from 'next';
import Link from 'next/link';
import { getEntitlements } from '@/lib/entitlements';
import AuthButton from '@/components/auth/AuthButton';
import ReportClient from './ReportClient';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Weekly Report — CS2 Practice Pro',
  robots: { index: false, follow: false },
};

export default async function WeeklyReportPage() {
  const ent = await getEntitlements();

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !ent.userId) {
    return (<><Header />
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold text-white">Weekly progress report</h1>
        <p className="mb-6 text-gray-400">
          Sign in and go Pro to get a weekly report and a personalised next-week plan built from your
          real training history.
        </p>
        <AuthButton />
      </div>
    </>);
  }

  if (!ent.isPro) {
    return (<><Header />
      <div className="container mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mb-3 inline-block rounded-full bg-blue-600/20 px-3 py-1 text-xs font-semibold text-blue-300">
          Pro feature
        </div>
        <h1 className="mb-4 text-2xl font-bold text-white">Your weekly progress report</h1>
        <p className="mb-6 text-gray-400">
          Every week, Pro turns your real training history into a progress report and a 7-day
          personalised warm-up plan — plus unlimited AI Coach and an ad-free site.
        </p>
        <Link
          href="/upgrade"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500"
        >
          Go Pro — $4.99/mo
        </Link>
      </div>
    </>);
  }

  return (<><Header />
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="mb-5 flex flex-wrap gap-4 text-sm font-medium">
        <Link href="/account" className="text-gray-400 hover:text-white">← Back to account</Link>
        <Link href="/" className="text-gray-400 hover:text-white">Home</Link>
      </div>
      <h1 className="mb-6 text-2xl font-bold text-white">Your weekly report</h1>
      <ReportClient />
    </div>
  </>);
}
