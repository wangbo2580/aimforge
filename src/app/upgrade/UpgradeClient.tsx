'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AuthButton from '@/components/auth/AuthButton';
import { useI18n } from '@/lib/i18n';
import { trackEvent, trackEventAwaitable } from '@/lib/analytics';
import { paypalApprovalUrl } from '@/lib/checkout-response';
import { getCommunityAttributionParams } from '@/lib/community-attribution';

export default function UpgradeClient({ signedIn, isPro }: { signedIn: boolean; isPro: boolean }) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const [loading, setLoading] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const pending = useRef(false);

  useEffect(() => {
    trackEvent('upgrade_view', {
      signed_in: signedIn,
      is_pro: isPro,
      source: 'upgrade_page',
      ...getCommunityAttributionParams(),
    });
  }, [isPro, signedIn]);

  const subscribe = async (plan: 'monthly' | 'annual') => {
    if (pending.current) return;
    pending.current = true;
    trackEvent('plan_select', {
      plan,
      source: 'upgrade_page',
      price_usd: plan === 'annual' ? 39.99 : 4.99,
      ...getCommunityAttributionParams(),
    });
    setErr('');
    setLoading(plan);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    let redirecting = false;
    try {
      const res = await fetch('/api/paypal/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
        signal: controller.signal,
      });
      const data = await res.json();
      const approvalUrl = res.ok ? paypalApprovalUrl(data?.approveUrl) : null;
      if (approvalUrl) {
        await trackEventAwaitable('checkout_start', {
          plan,
          source: 'upgrade_page',
          provider: 'paypal',
          ...getCommunityAttributionParams(),
        });
        window.location.assign(approvalUrl);
        redirecting = true;
        return;
      }
      trackEvent('checkout_error', {
        plan,
        source: 'upgrade_page',
        error_code: res.ok ? 'invalid_approval_response' : `http_${res.status}`,
        ...getCommunityAttributionParams(),
      });
      setErr(data?.error === 'plan_not_configured' ? (zh ? '当前暂时无法发起支付。' : 'Checkout is not available yet.') : (zh ? '暂时无法发起支付。' : 'Could not start checkout.'));
    } catch {
      trackEvent('checkout_error', {
        plan,
        source: 'upgrade_page',
        error_code: controller.signal.aborted ? 'request_timeout' : 'network_or_response_error',
        ...getCommunityAttributionParams(),
      });
      setErr(zh ? '暂时无法发起支付。' : 'Could not start checkout.');
    } finally {
      window.clearTimeout(timeout);
      if (!redirecting) {
        pending.current = false;
        setLoading(null);
      }
    }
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
        <p className="text-sm leading-6 text-gray-300">
          {zh
            ? '核心训练无需账号。订阅 Pro 时请使用 Google（目前唯一的登录方式）继续。'
            : 'Core training works without an account. To subscribe to Pro, continue with Google, our only sign-in method.'}
        </p>
        <p className="mb-4 mt-2 text-xs leading-5 text-gray-500">
          {zh
            ? '免费账号只在你主动保存基线时保留最近 3 次；Pro 提供完整跨设备历史、长期趋势、计划、每周报告和无广告体验。'
            : 'Free keeps the latest 3 runs only when you save a baseline; Pro adds complete cross-device history, long-term trends, plans, weekly reports, and an ad-free site.'}
        </p>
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
