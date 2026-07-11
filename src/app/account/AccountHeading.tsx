'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export default function AccountHeading() {
  const { locale } = useI18n();
  return <>
    <Link href="/" className="mb-5 inline-flex text-sm font-medium text-gray-400 hover:text-white">← {locale === 'zh' ? '返回首页' : 'Back to home'}</Link>
    <h1 className="mb-6 text-2xl font-bold text-white">{locale === 'zh' ? '你的账号' : 'Your account'}</h1>
  </>;
}
