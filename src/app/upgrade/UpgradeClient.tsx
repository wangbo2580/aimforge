'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';
import type { PlanKey } from '@/lib/creem/config';

type Failure =
  | 'sign_in'
  | 'already_pro'
  | 'already_paid'
  | 'not_configured'
  | 'provider'
  | 'network'
  | 'invalid_response';

export default function UpgradeClient({ signedIn, isPro }: { signedIn: boolean; isPro: boolean }) {
  const { locale, t } = useI18n();
  const zh = locale === 'zh';
  const router = useRouter();
  const text = (en: string, chinese: string) => (zh ? chinese : en);
  const [starting, setStarting] = useState<PlanKey | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);

  useEffect(() => {
    trackEvent('upgrade_view', {
      signed_in: signedIn,
      is_pro: isPro,
      source: 'upgrade_page',
      checkout_disabled: CHECKOUT_DISABLED,
      ...getCommunityAttributionParams(),
    });
  }, [isPro, signedIn]);

  if (isPro) {
    return (
      <div className="rounded-lg bg-blue-600/15 px-4 py-3 text-center text-sm text-blue-200">
        {text("You're on Pro.", '你的 Pro 权益已生效。')}{' '}
        <Link href="/account/report" className="font-semibold underline">
          {text('View your weekly report →', '查看每周报告 →')}
        </Link>
      </div>
    );
  }

  // The browser sends only the plan key. The server selects the Creem product, creates the
  // local pending order first, and returns the hosted checkout URL; nothing in the response
  // other than that URL is trusted, and it must be https.
  const startCheckout = async (plan: PlanKey) => {
    setFailure(null);
    if (!signedIn) {
      router.push('/login?next=%2Fupgrade');
      return;
    }
    trackEvent('checkout_started', {
      plan,
      provider: 'creem',
      source: 'upgrade_page',
      ...getCommunityAttributionParams(),
    });
    setStarting(plan);
    try {
      const response = await fetch('/api/checkout/creem', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ plan }),
        cache: 'no-store',
      });
      const data = (await response.json().catch(() => null)) as { checkoutUrl?: unknown; error?: string } | null;
      if (response.ok) {
        const url = data?.checkoutUrl;
        if (typeof url === 'string' && /^https:\/\//i.test(url)) {
          window.location.assign(url);
          return; // keep the pressed button in its "Redirecting…" state
        }
        setFailure('invalid_response');
      } else if (response.status === 401) {
        setFailure('sign_in');
      } else if (response.status === 409) {
        setFailure(data?.error === 'already_paid' ? 'already_paid' : 'already_pro');
      } else if (response.status === 503) {
        setFailure('not_configured');
      } else {
        setFailure('provider');
      }
    } catch {
      setFailure('network');
    }
    setStarting(null);
  };

  const failureText: Record<Failure, string> = {
    sign_in: text('Your session expired. Sign in again to continue.', '登录状态已过期，请重新登录后继续。'),
    already_pro: text('Pro is already active on your account.', '你的账号已经是 Pro。'),
    already_paid: text(
      'We already received your payment and are activating Pro. Check Account again in a moment.',
      '我们已收到你的付款，正在开通 Pro。请稍后到账号页查看。',
    ),
    not_configured: text('Checkout is temporarily unavailable. Please try again later.', '结账暂时不可用，请稍后再试。'),
    provider: text('The payment provider could not start checkout. Please try again.', '支付服务暂时无法发起结账，请重试。'),
    network: text('Network error. Please try again.', '网络错误，请重试。'),
    invalid_response: text(
      'The payment provider returned an unexpected response. Please try again.',
      '支付服务返回了异常响应，请重试。',
    ),
  };

  const busy = starting !== null;
  const label = (plan: PlanKey, live: string, paused: string) =>
    starting === plan ? text('Redirecting…', '正在跳转…') : CHECKOUT_DISABLED ? paused : live;

  return (
    <div className="space-y-3">
      {CHECKOUT_DISABLED && (
        <p className="text-center text-sm leading-6 text-gray-300">{t('checkout_paused_detail')}</p>
      )}
      <button
        type="button"
        id="review-monthly"
        onClick={() => void startCheckout('monthly')}
        disabled={busy || CHECKOUT_DISABLED}
        className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {label(
          'monthly',
          `${text('Subscribe monthly', '按月订阅')} — ${text('$4.99/mo', '每月 $4.99')}`,
          `${t('checkout_integration_in_progress')} — ${text('$4.99/mo', '每月 $4.99')}`,
        )}
      </button>
      <button
        type="button"
        id="review-annual"
        onClick={() => void startCheckout('annual')}
        disabled={busy || CHECKOUT_DISABLED}
        className="w-full rounded-lg border border-blue-600 px-6 py-3 font-semibold text-blue-300 transition-colors hover:bg-blue-600/10 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {label(
          'annual',
          `${text('Subscribe annually', '按年订阅')} — ${text('$39.99/yr', '每年 $39.99')}`,
          `${t('checkout_integration_in_progress')} — ${text('$39.99/yr', '每年 $39.99')}`,
        )}
      </button>
      {CHECKOUT_DISABLED ? (
        <p className="text-center text-xs leading-5 text-gray-500">
          {text(
            'Planned Pro benefits are temporarily unavailable to purchase. Core training stays free.',
            '计划中的 Pro 权益暂时无法购买。核心训练仍然免费。',
          )}
        </p>
      ) : (
        <p className="text-center text-xs leading-5 text-gray-500">
          {text(
            'Secure checkout by Creem, our Merchant of Record. Taxes are calculated by Creem at checkout. Subscriptions renew automatically until you cancel from Account; you keep Pro until the end of the paid period.',
            '由我们的商户记录方（Merchant of Record）Creem 提供安全结账，税费由 Creem 在结账时计算。订阅会自动续费，直到你在账号页取消；取消后权益保留到已付周期结束。',
          )}
        </p>
      )}
      {failure && (
        <p role="alert" className="text-center text-sm leading-6 text-amber-200">
          {failureText[failure]}
        </p>
      )}
      {!signedIn && !CHECKOUT_DISABLED && (
        <p className="text-center text-xs text-gray-500">
          <Link href="/login?next=%2Fupgrade" className="text-blue-300 underline">
            {text('Sign in to upgrade', '登录后升级')}
          </Link>
        </p>
      )}
    </div>
  );
}
