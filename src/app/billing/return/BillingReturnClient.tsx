'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PERSONAL_PROGRAM_OFFER_ENABLED } from '@/lib/program-release';
import { trackEvent } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { getCommunityAttributionParams } from '@/lib/community-attribution';

type ActivationState = 'checking' | 'active' | 'pending' | 'signed_out';

const MAX_POLLS = 15;
const POLL_INTERVAL_MS = 2000;
const CHECKOUT_ID_PATTERN = /^[\w-]{8,80}$/;

export default function BillingReturnClient() {
  const { locale } = useI18n();
  const [state, setState] = useState<ActivationState>('checking');
  const attempts = useRef(0);
  const trackedActive = useRef(false);
  const text = (en: string, zh: string) => (locale === 'zh' ? zh : en);

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const checkoutId = currentUrl.searchParams.get('checkout_id') ?? '';
    trackEvent('billing_return_view', { provider: 'creem', has_checkout_id: Boolean(checkoutId) });

    let stopped = false;
    let timerId: number | undefined;
    const storageKey = checkoutId
      ? `cs2practice-checkout-active:${checkoutId}`
      : 'cs2practice-checkout-active:latest';

    const check = async () => {
      attempts.current += 1;
      try {
        const response = await fetch('/api/me', { cache: 'no-store' });
        const data = response.ok ? await response.json() : null;
        if (stopped) return;
        if (response.ok && data && data.signedIn === false) {
          setState('signed_out');
          return;
        }
        if (data?.isPro) {
          setState('active');
          if (!trackedActive.current && window.sessionStorage.getItem(storageKey) !== '1') {
            trackedActive.current = true;
            window.sessionStorage.setItem(storageKey, '1');
            trackEvent('subscription_active', {
              provider: 'creem',
              source: 'billing_return',
              ...getCommunityAttributionParams(),
            });
          }
          return;
        }
      } catch {
        // A transient status failure must not turn a successful checkout return into an error page.
      }

      if (attempts.current >= MAX_POLLS) {
        setState('pending');
        return;
      }
      timerId = window.setTimeout(check, POLL_INTERVAL_MS);
    };

    // Recovery: if the webhook is delayed, ask the server to reconcile this user's own order
    // against Creem before the first poll. The route only acts on a local order that belongs
    // to the signed-in user; it never trusts the return URL for the grant itself.
    const run = async () => {
      if (checkoutId && CHECKOUT_ID_PATTERN.test(checkoutId)) {
        try {
          await fetch(`/api/billing/reconcile?checkout_id=${encodeURIComponent(checkoutId)}`, {
            cache: 'no-store',
          });
        } catch {
          // Reconcile is best-effort; the webhook remains the primary path.
        }
      }
      await check();
    };

    void run();
    return () => {
      stopped = true;
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  const heading =
    state === 'active'
      ? text('Pro is active', 'Pro 已生效')
      : state === 'signed_out'
        ? text('Sign in to continue', '登录后继续')
        : text('Payment received', '已收到支付返回');

  const body =
    state === 'active'
      ? text(
        'Your account now has full cloud history, weekly reports, personal plans, and unlimited AI Coach follow-ups.',
        '你的账号现在已解锁完整云端历史、每周报告、个性化计划和不限次数的 AI Coach 追问。',
      )
      : state === 'signed_out'
        ? text(
          'Your subscription is tied to your CS2 Practice account. Sign in with the same email to open it.',
          '你的订阅绑定在 CS2 Practice 账号上。请用同一邮箱登录后查看。',
        )
      : state === 'checking'
        ? text(
          'Creem has returned you to CS2 Practice. We are confirming the payment now; this usually takes only a few seconds.',
          'Creem 已返回 CS2 Practice。我们正在确认付款，通常只需几秒。',
        )
        : text(
          'Payment confirmation is still processing. Your payment is not lost. Check Account again shortly; access activates automatically once confirmation arrives. If it still does not appear after 10 minutes, contact us.',
          '付款确认仍在处理中，你的支付不会丢失。请稍后在账号页重新查看；确认到达后权益会自动生效。若 10 分钟后仍未生效，请联系我们。',
        );

  const primaryHref =
    state === 'active' ? (PERSONAL_PROGRAM_OFFER_ENABLED ? '/account/program' : '/account/report') : state === 'signed_out' ? '/login?next=%2Faccount' : '/account';
  const primaryLabel =
    state === 'active'
      ? PERSONAL_PROGRAM_OFFER_ENABLED ? text('Start my training plan', '开始我的训练计划') : text('Open weekly report', '打开每周报告')
      : state === 'signed_out'
        ? text('Sign in', '登录')
        : text('Open account', '打开账号页');

  return (
    <div className="container mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-4 text-2xl font-bold text-white">{heading}</h1>
      <p className="mb-6 leading-7 text-gray-400">{body}</p>
      {state === 'checking' && (
        <div className="mx-auto mb-6 h-2 w-48 overflow-hidden rounded-full bg-gray-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-500" />
        </div>
      )}
      <Link
        href={primaryHref}
        className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500"
      >
        {primaryLabel}
      </Link>
    </div>
  );
}
