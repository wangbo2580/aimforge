'use client';

import { useTranslation } from '@/lib/i18n';

export default function CheckoutPausedLabel() {
  const { t } = useTranslation();
  return <>{t('checkout_integration_in_progress')}</>;
}
