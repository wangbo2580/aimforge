'use client';

import { useI18n } from '@/lib/i18n';

export default function AccountHeading() {
  const { locale } = useI18n();
  return <h1 className="mb-6 text-2xl font-bold text-white">{locale === 'zh' ? '你的账号' : 'Your account'}</h1>;
}
