'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export default function ReportNav() {
  const { locale } = useI18n();
  return <div className="mb-5 flex flex-wrap gap-4 text-sm font-medium">
    <Link href="/account" className="text-gray-400 hover:text-white">← {locale === 'zh' ? '返回账号' : 'Back to account'}</Link>
    <Link href="/" className="text-gray-400 hover:text-white">{locale === 'zh' ? '首页' : 'Home'}</Link>
  </div>;
}
