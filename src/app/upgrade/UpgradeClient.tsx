'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthButton from '@/components/auth/AuthButton';

export default function UpgradeClient({ signedIn, isPro }: { signedIn: boolean; isPro: boolean }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [err, setErr] = useState('');

  const subscribe = async (plan: 'monthly' | 'annual') => {
    setErr('');
    setLoading(plan);
    try {
      const res = await fetch('/api/paypal/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.approveUrl) {
        window.location.href = data.approveUrl;
        return;
      }
      setErr(data.error === 'plan_not_configured' ? 'Checkout is not available yet.' : 'Could not start checkout.');
    } catch {
      setErr('Could not start checkout.');
    }
    setLoading(null);
  };

  if (isPro) {
    return (
      <div className="rounded-lg bg-blue-600/15 px-4 py-3 text-center text-sm text-blue-200">
        You&apos;re on Pro.{' '}
        <Link href="/account/report" className="font-semibold underline">
          View your weekly report →
        </Link>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="text-center">
        <p className="mb-3 text-sm text-gray-400">Sign in to upgrade</p>
        <AuthButton />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => subscribe('monthly')}
        disabled={!!loading}
        className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
      >
        {loading === 'monthly' ? 'Starting checkout…' : 'Go Pro — $4.99/mo'}
      </button>
      <button
        onClick={() => subscribe('annual')}
        disabled={!!loading}
        className="w-full rounded-lg border border-blue-600 px-6 py-3 font-semibold text-blue-300 transition-colors hover:bg-blue-600/10 disabled:opacity-60"
      >
        {loading === 'annual' ? 'Starting checkout…' : 'Annual — $39.99/yr'}
      </button>
      {err && <div className="text-center text-sm text-red-400">{err}</div>}
    </div>
  );
}
