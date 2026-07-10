'use client';

// 客户端 Provider 包装器

import { ReactNode } from 'react';
import { I18nProvider } from '@/lib/i18n';
import { EntitlementsProvider } from '@/lib/entitlements/context';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <EntitlementsProvider>
        {children}
      </EntitlementsProvider>
    </I18nProvider>
  );
}
