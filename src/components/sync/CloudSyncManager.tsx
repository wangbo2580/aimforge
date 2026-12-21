'use client';

import { useEffect, useRef, useState } from 'react';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';
import { syncLocalHistory } from '@/lib/sync/history-sync';
import { useCloudSyncPreference } from '@/lib/sync/preference';
import { useGameStore } from '@/store/game-store';
import { useAuthSession } from '@/components/analytics/AuthSessionTracker';
import { trackAccountActivation } from '@/lib/account-activation';
import { trackTrainingDayMilestones } from '@/lib/training-retention';

export default function CloudSyncManager() {
  const { signedIn, isPro, loaded } = useEntitlements();
  const { user } = useAuthSession();
  const { locale } = useI18n();
  const { preference, setPreference } = useCloudSyncPreference();
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const [syncing, setSyncing] = useState(false);
  const lastAttemptedRun = useRef<string | null>(null);

  useEffect(() => {
    if (!loaded || !signedIn || !user?.id || preference !== 'enabled' || trainingHistory.length === 0) return;
    const newestRun = [user.id, isPro, trainingHistory[0]?.timestamp ?? trainingHistory.length].join('|');
    if (lastAttemptedRun.current === newestRun) return;
    const timer = window.setTimeout(async () => {
      lastAttemptedRun.current = newestRun;
      const result = await syncLocalHistory(isPro);
      if ('cloudTotal' in result) {
        trackAccountActivation({
          userId: user.id,
          activationMethod: 'save',
          source: 'automatic_sync',
          baselineCount: result.cloudTotal,
        });
        trackTrainingDayMilestones({
          userId: user.id,
          runs: trainingHistory,
          source: 'automatic_sync',
        });
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [loaded, preference, signedIn, trainingHistory, user?.id, isPro]);

  if (!loaded || !isPro || preference !== 'unset') return null;

  const enable = async () => {
    setSyncing(true);
    setPreference('enabled');
    await syncLocalHistory(isPro);
    setSyncing(false);
  };

  return (
    <aside className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-xl border border-blue-500/50 bg-gray-950 p-4 shadow-2xl shadow-black/60">
      <p className="font-semibold text-white">
        {locale === 'zh' ? '开启 Pro 云端同步？' : 'Enable Pro cloud sync?'}
      </p>
      <p className="mt-1 text-sm leading-6 text-gray-300">
        {locale === 'zh'
          ? '确认后，本设备已有及后续训练记录会上传到你的账号，用于跨设备历史、趋势和每周报告。你可以稍后在账号页关闭同步或删除云端记录。'
          : 'Once confirmed, existing and future runs on this device are uploaded to your account for cross-device history, trends, and weekly reports. You can disable sync or delete cloud history from Account.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={enable} disabled={syncing} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
          {syncing ? (locale === 'zh' ? '正在同步…' : 'Syncing…') : (locale === 'zh' ? '同步并继续' : 'Sync and continue')}
        </button>
        <button type="button" onClick={() => setPreference('disabled')} className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800">
          {locale === 'zh' ? '暂不同步' : 'Not now'}
        </button>
      </div>
    </aside>
  );
}
