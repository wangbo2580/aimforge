import type { Metadata } from 'next';
import { getEntitlements } from '@/lib/entitlements';
import UpgradeClient from './UpgradeClient';

export const metadata: Metadata = {
  title: 'CS2 Practice Pro — Weekly AI Coaching & Ad-Free',
  description:
    'Go Pro for a weekly progress report, a personalised next-week warm-up plan, unlimited AI Coach, cloud-synced history, and an ad-free CS2 Practice.',
};

const PRO_FEATURES = [
  'Weekly progress report from your real training history',
  'Personalised 7-day next-week warm-up plan',
  'Unlimited AI Aim Coach',
  'Cloud-synced history across devices',
  '7 / 30 / 90-day trends',
  'Ad-free across the whole site',
];

const FREE_FEATURES = [
  'All core drills: Gridshot, Tracking, Flicking',
  '90-second & 5-minute CS2 warm-ups',
  'Local history & basic stats',
  'A few AI Coach results each week',
  'No account required',
];

export default async function UpgradePage() {
  const ent = await getEntitlements();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-14">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-white">CS2 Practice Pro</h1>
        <p className="text-gray-400">
          Keep the core trainer free forever. Pro turns your training into weekly, personalised
          improvement.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Free */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <div className="text-sm font-semibold uppercase tracking-wide text-gray-500">Free</div>
          <div className="mt-1 text-3xl font-bold text-white">$0</div>
          <ul className="mt-5 space-y-2 text-sm text-gray-300">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-gray-500">•</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Pro */}
        <div className="rounded-2xl border border-blue-600 bg-gray-900 p-6 shadow-lg shadow-blue-600/10">
          <div className="text-sm font-semibold uppercase tracking-wide text-blue-400">Pro</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="text-3xl font-bold text-white">$4.99</span>
            <span className="mb-1 text-sm text-gray-400">/ month</span>
          </div>
          <div className="text-xs text-gray-500">or $39.99 / year (save ~33%)</div>
          <ul className="mt-5 space-y-2 text-sm text-gray-200">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-blue-400">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <UpgradeClient signedIn={Boolean(ent.userId)} isPro={ent.isPro} />
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-gray-600">
        Cancel anytime. Your Pro access stays active until the end of the billing period. Payments are
        handled by PayPal.
      </p>
    </div>
  );
}
