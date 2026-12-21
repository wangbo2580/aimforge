'use client';

import { useI18n } from '@/lib/i18n';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

interface Props {
  /** Optional live-checkout label for entry points that describe a specific Pro benefit. */
  label?: string;
}

/**
 * Label for every "go Pro" entry point. Live (default): a real upgrade CTA that links to
 * /upgrade where the Creem checkout starts. Paused (NEXT_PUBLIC_CHECKOUT_DISABLED=true):
 * the "integration in progress" label so no button promises a checkout that is off.
 */
export default function CheckoutPausedLabel({ label }: Props) {
  const { locale, t } = useI18n();
  if (CHECKOUT_DISABLED) return <>{t('checkout_integration_in_progress')}</>;
  if (label) return <>{label}</>;
  return <>{locale === 'zh' ? '解锁 Pro — 每月 $4.99' : 'Unlock Pro — $4.99/mo'}</>;
}
