'use client';

// 客户端 Provider 包装器

import { ReactNode } from 'react';
import { I18nProvider } from '@/lib/i18n';
import { EntitlementsProvider } from '@/lib/entitlements/context';
import CloudSyncManager from '@/components/sync/CloudSyncManager';
import AuthFlowTracker from '@/components/auth/AuthFlowTracker';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <EntitlementsProvider>
        {children}
        <AuthFlowTracker />
        <CloudSyncManager />
      </EntitlementsProvider>
    </I18nProvider>
  );
}
