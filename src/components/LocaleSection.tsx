'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/lib/i18n';

export default function LocaleSection({ zh, children }: { zh: ReactNode; children?: ReactNode }) {
  const { locale } = useI18n();
  return <>{locale === 'zh' ? zh : children}</>;
}
