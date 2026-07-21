'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { getCommunityAttributionParams } from '@/lib/community-attribution';

type ActivationState = 'checking' | 'active' | 'pending';

export default function BillingReturnClient() {
  const { locale } = useI18n();
  const [state, setState] = useState<ActivationState>('checking');
  const attempts = useRef(0);
  const trackedActive = useRef(false);
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const subscriptionReference = currentUrl.searchParams.get('subscription_id')
      ?? currentUrl.searchParams.get('ba_token')
      ?? 'billing_return';
    trackEvent('billing_return_view', { provider: 'paypal' });

    let stopped = false;
    let timerId: number | undefined;
    const check = async () => {
      attempts.current += 1;
      try {
        const response = await fetch('/api/me', { cache: 'no-store' });
        const data = response.ok ? await response.json() : null;
        if (stopped) return;
        if (data?.isPro) {
          setState('active');
          const storageKey = `cs2practice-subscription-active:${subscriptionReference}`;
          if (!trackedActive.current && window.sessionStorage.getItem(storageKey) !== '1') {
            trackedActive.current = true;
            window.sessionStorage.setItem(storageKey, '1');
            trackEvent('subscription_active', {
              provider: 'paypal',
              source: 'billing_return',
              ...getCommunityAttributionParams(),
            });
          }
          return;
        }
      } catch {
        // A transient status failure should not turn a successful PayPal return into an error page.
      }

      if (attempts.current >= 12) {
        setState('pending');
        return;
      }
      timerId = window.setTimeout(check, 2000);
    };

    void check();
    return () => {
      stopped = true;
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <div className="container mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-4 text-2xl font-bold text-white">
        {state === 'active'
          ? text('Pro is active', 'Pro 已生效')
          : text('Payment received', '已收到支付返回')}
      </h1>
      <p className="mb-6 leading-7 text-gray-400">
        {state === 'active'
          ? text('Your account now has full cloud history, weekly reports, personal plans, and unlimited AI Coach follow-ups.', '你的账号现在已解锁完整云端历史、每周报告、个性化计划和不限次数的 AI Coach 追问。')
          : state === 'checking'
          ? text('PayPal has returned you to CS2 Practice. We are confirming the subscription status now; this usually takes only a few seconds.', 'PayPal 已返回 CS2 Practice。我们正在确认订阅状态，通常只需几秒。')
          : text('PayPal confirmation is still processing. Your payment is not lost. Check Account again shortly; access activates automatically after the webhook is confirmed.', 'PayPal 仍在确认订阅。你的支付不会丢失，请稍后在账号页重新查看；Webhook 确认后权益会自动生效。')}
      </p>
      {state === 'checking' && (
        <div className="mx-auto mb-6 h-2 w-48 overflow-hidden rounded-full bg-gray-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-500" />
        </div>
      )}
      <Link
        href={state === 'active' ? '/account/report' : '/account'}
        className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500"
      >
        {state === 'active' ? text('Open weekly report', '打开每周报告') : text('Open account', '打开账号页')}
      </Link>
    </div>
  );
}
