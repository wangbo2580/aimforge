import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Subscription — CS2 Practice',
  robots: { index: false, follow: false },
};

export default function BillingReturnPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-4 text-2xl font-bold text-white">Thanks for subscribing! 🎉</h1>
      <p className="mb-6 text-gray-400">
        Your Pro access is being activated. Confirming your payment can take a few moments — refresh
        your account if you don&apos;t see Pro yet.
      </p>
      <Link
        href="/account/report"
        className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500"
      >
        Go to your weekly report →
      </Link>
    </div>
  );
}
