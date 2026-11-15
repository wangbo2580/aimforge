'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { getCommunityAttributionParams } from '@/lib/community-attribution';

export default function UpgradeClient({ signedIn, isPro }: { signedIn: boolean; isPro: boolean }) {
  const { locale, t } = useI18n();
  const zh = locale === 'zh';

  useEffect(() => {
    trackEvent('upgrade_view', {
      signed_in: signedIn,
      is_pro: isPro,
      source: 'upgrade_page',
      checkout_paused: true,
      ...getCommunityAttributionParams(),
    });
  }, [isPro, signedIn]);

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

  return (
    <div className="space-y-3">
      <p className="text-center text-sm leading-6 text-gray-300">{t('checkout_paused_detail')}</p>
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white opacity-70"
      >
        {t('checkout_integration_in_progress')} — {zh ? '每月 $4.99' : '$4.99/mo'}
      </button>
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-lg border border-blue-600 px-6 py-3 font-semibold text-blue-300 opacity-70"
      >
        {t('checkout_integration_in_progress')} — {zh ? '每年 $39.99' : '$39.99/yr'}
      </button>
      <p className="text-center text-xs leading-5 text-gray-500">
        {zh
          ? '计划中的 Pro 权益暂时无法购买。核心训练仍然免费。'
          : 'Planned Pro benefits are temporarily unavailable to purchase. Core training stays free.'}
      </p>
      {!signedIn && (
        <p className="text-center text-xs text-gray-500">
          <Link href="/login?next=%2Fupgrade" className="text-blue-300 underline">
            {zh ? '已经购买过 Pro？登录查看账号' : 'Already purchased Pro? Sign in to view your account'}
          </Link>
        </p>
      )}
    </div>
  );
}
