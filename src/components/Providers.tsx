'use client';

// 客户端 Provider 包装器

import { ReactNode, Suspense } from 'react';
import { I18nProvider } from '@/lib/i18n';
import { EntitlementsProvider } from '@/lib/entitlements/context';
import CloudSyncManager from '@/components/sync/CloudSyncManager';
import AuthFlowTracker from '@/components/auth/AuthFlowTracker';
import CommunityAttributionTracker from '@/components/analytics/CommunityAttributionTracker';
import AuthSessionTracker from '@/components/analytics/AuthSessionTracker';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <AuthSessionTracker>
        <EntitlementsProvider>
          <Suspense fallback={null}>
            <CommunityAttributionTracker />
          </Suspense>
          {children}
          <AuthFlowTracker />
          <CloudSyncManager />
        </EntitlementsProvider>
      </AuthSessionTracker>
    </I18nProvider>
  );
}
