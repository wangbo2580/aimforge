'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthButton from '@/components/auth/AuthButton';
import { useI18n } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

export default function UpgradeClient({ signedIn, isPro }: { signedIn: boolean; isPro: boolean }) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const [loading, setLoading] = useState<string | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    trackEvent('upgrade_view', { signed_in: signedIn, is_pro: isPro, source: 'upgrade_page' });
  }, [isPro, signedIn]);

  const subscribe = async (plan: 'monthly' | 'annual') => {
    trackEvent('plan_select', { plan, source: 'upgrade_page', price_usd: plan === 'annual' ? 39.99 : 4.99 });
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
        trackEvent('checkout_start', { plan, source: 'upgrade_page', provider: 'paypal' });
        window.location.href = data.approveUrl;
        return;
      }
      trackEvent('checkout_error', { plan, source: 'upgrade_page', error_code: data.error ?? `http_${res.status}` });
      setErr(data.error === 'plan_not_configured' ? (zh ? '当前暂时无法发起支付。' : 'Checkout is not available yet.') : (zh ? '暂时无法发起支付。' : 'Could not start checkout.'));
    } catch {
      trackEvent('checkout_error', { plan, source: 'upgrade_page', error_code: 'network_error' });
      setErr(zh ? '暂时无法发起支付。' : 'Could not start checkout.');
    }
    setLoading(null);
  };

  if (isPro) {
    return (
      <div className="rounded-lg bg-blue-600/15 px-4 py-3 text-center text-sm text-blue-200">
        {zh ? '你的 Pro 权益已生效。' : "You're on Pro."}{' '}
        <Link href="/account/report" className="font-semibold underline">
          {zh ? '查看每周报告 →' : 'View your weekly report →'}
        </Link>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="text-center">
        <p className="mb-3 text-sm text-gray-400">{zh ? '登录后升级 Pro' : 'Sign in to upgrade'}</p>
        <AuthButton source="upgrade_page" intent="upgrade" nextPath="/upgrade" />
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
        {loading === 'monthly' ? (zh ? '正在前往支付…' : 'Starting checkout…') : (zh ? '升级 Pro — 每月 $4.99' : 'Go Pro — $4.99/mo')}
      </button>
      <button
        onClick={() => subscribe('annual')}
        disabled={!!loading}
        className="w-full rounded-lg border border-blue-600 px-6 py-3 font-semibold text-blue-300 transition-colors hover:bg-blue-600/10 disabled:opacity-60"
      >
        {loading === 'annual' ? (zh ? '正在前往支付…' : 'Starting checkout…') : (zh ? '年度订阅 — 每年 $39.99' : 'Annual — $39.99/yr')}
      </button>
      {err && <div className="text-center text-sm text-red-400">{err}</div>}
    </div>
  );
}
