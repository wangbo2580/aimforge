'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { syncLocalHistory } from '@/lib/sync/history-sync';
import AuthButton from '@/components/auth/AuthButton';

interface Props {
  user: { id: string; email: string; name: string; avatarUrl: string } | null;
  plan: 'free' | 'pro';
}

export default function AccountClient({ user, plan }: Props) {
  const [localCount, setLocalCount] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem('aimforge-storage');
        const parsed = raw ? JSON.parse(raw) : null;
        setLocalCount(parsed?.state?.trainingHistory?.length ?? 0);
      } catch {
        setLocalCount(0);
      }
    }, 0);
    return () => window.clearTimeout(timerId);
  }, []);

  // 登录后首次进账号页自动同步一次
  useEffect(() => {
    if (user) void syncLocalHistory();
  }, [user]);

  if (!user) {
    return <AuthButton />;
  }

  const doSync = async () => {
    setSyncing(true);
    setSyncMsg('');
    const r = await syncLocalHistory();
    setSyncing(false);
    setSyncMsg(
      'synced' in r
        ? `${r.synced} new, ${r.existing} already synced. ${r.cloudTotal} runs are now in your cloud history${r.failed ? `; ${r.failed} invalid runs skipped` : ''}.`
        : `Sync error: ${r.error}`
    );
  };

  const signOut = async () => {
    if (!isSupabaseConfigured()) return;
    await createClient().auth.signOut();
    window.location.href = '/';
  };

  const doCancel = async () => {
    if (!window.confirm('Cancel your Pro subscription? You keep Pro until the end of the current billing period.')) {
      return;
    }
    setCancelling(true);
    setCancelMsg('');
    try {
      const res = await fetch('/api/paypal/cancel', { method: 'POST' });
      const data = await res.json();
      setCancelMsg(
        data.cancelled
          ? 'Subscription cancelled. Pro stays active until the period ends.'
          : `Could not cancel: ${data.error ?? 'error'}`
      );
    } catch {
      setCancelMsg('Could not cancel right now.');
    }
    setCancelling(false);
  };

  const planBadge =
    plan === 'pro' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-600 bg-cover bg-center text-lg font-bold text-white ring-2 ring-blue-400/40"
            style={user.avatarUrl ? { backgroundImage: `url(${user.avatarUrl})` } : undefined}
          >
            {!user.avatarUrl && (user.name || user.email).slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="text-sm text-gray-400">Signed in as</div>
            {user.name && <div className="truncate text-lg font-semibold text-white">{user.name}</div>}
            <div className="truncate text-sm text-gray-300">{user.email}</div>
            <div className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${planBadge}`}>
              {plan === 'pro' ? 'Pro active' : 'Free plan'}
            </div>
          </div>
        </div>
      </div>

      {plan === 'pro' ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="font-medium text-white">CS2 Practice Pro</div>
          <div className="mt-1 text-sm text-gray-400">
            Weekly reports, personal plans, unlimited AI Coach, ad-free.
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              href="/account/report"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
            >
              View weekly report
            </Link>
            <button
              onClick={doCancel}
              disabled={cancelling}
              className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 disabled:opacity-60"
            >
              {cancelling ? 'Cancelling…' : 'Cancel subscription'}
            </button>
          </div>
          {cancelMsg && <div className="mt-2 text-sm text-gray-400">{cancelMsg}</div>}
        </div>
      ) : (
        <div className="rounded-xl border border-blue-600/40 bg-gray-900 p-5">
          <div className="font-medium text-white">Upgrade to Pro</div>
          <div className="mt-1 text-sm text-gray-400">
            Weekly AI progress report + personalised plan + ad-free site.
          </div>
          <Link
            href="/upgrade"
            className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            Go Pro — $4.99/mo
          </Link>
        </div>
      )}

      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="font-medium text-white">Training history</div>
        <div className="mt-1 text-sm text-gray-400">
          {localCount === null ? '…' : `${localCount} runs stored on this device`}
        </div>
        <button
          onClick={doSync}
          disabled={syncing}
          className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
        >
          {syncing ? 'Syncing…' : 'Sync to cloud'}
        </button>
        {syncMsg && <div className="mt-2 text-sm text-gray-400">{syncMsg}</div>}
      </div>

      <button onClick={signOut} className="text-sm text-gray-400 transition-colors hover:text-white">
        Sign out
      </button>
    </div>
  );
}
