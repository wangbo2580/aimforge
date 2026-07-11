'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { syncLocalHistory } from '@/lib/sync/history-sync';
import { useCloudSyncPreference } from '@/lib/sync/preference';
import AuthButton from '@/components/auth/AuthButton';
import { useI18n } from '@/lib/i18n';

interface Props {
  user: { id: string; email: string; name: string; avatarUrl: string } | null;
  plan: 'free' | 'pro';
}

export default function AccountClient({ user, plan }: Props) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const [localCount, setLocalCount] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');
  const [deletingCloud, setDeletingCloud] = useState(false);
  const { preference, setPreference } = useCloudSyncPreference();

  const formatSyncResult = (result: Awaited<ReturnType<typeof syncLocalHistory>>, automatic = false) => {
    if (!('synced' in result)) return text(`Sync error: ${result.error}`, `同步失败：${result.error}`);
    if (automatic) {
      return text(
        `Automatic sync: ${result.synced} new, ${result.existing} already in cloud. ${result.cloudTotal} total.`,
        `刚刚自动同步：新增 ${result.synced} 条，已有 ${result.existing} 条。云端目前共 ${result.cloudTotal} 条训练记录。`
      );
    }
    if (result.synced === 0) {
      return text(
        `No new runs this time. All ${result.existing} local runs are already in cloud; ${result.cloudTotal} total.`,
        `本次没有新增记录，本地 ${result.existing} 条均已在云端。云端目前共 ${result.cloudTotal} 条训练记录。`
      );
    }
    return text(
      `${result.synced} new, ${result.existing} already synced. ${result.cloudTotal} runs are now in cloud.`,
      `新增 ${result.synced} 条，已有 ${result.existing} 条。云端目前共 ${result.cloudTotal} 条训练记录。`
    );
  };

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem('aimforge-storage');
        const parsed = raw ? JSON.parse(raw) : null;
        setLocalCount(parsed?.state?.trainingHistory?.length ?? 0);
      } catch {
        setLocalCount(0);
      }
    }, 0);
    return () => window.clearTimeout(timerId);
  }, []);

  if (!user) {
    return <AuthButton />;
  }

  const doSync = async () => {
    setPreference('enabled');
    setSyncing(true);
    setSyncMsg('');
    const r = await syncLocalHistory();
    setSyncing(false);
    setSyncMsg(formatSyncResult(r));
  };

  const deleteCloudHistory = async () => {
    if (!window.confirm(text('Delete all training records stored in your account? Local records on this device will remain.', '确定删除账号中的全部云端训练记录吗？本设备上的本地记录会保留。'))) return;
    setDeletingCloud(true);
    const response = await fetch('/api/sync/runs', { method: 'DELETE' });
    setDeletingCloud(false);
    if (response.ok) {
      setPreference('disabled');
      setSyncMsg(text('Cloud history deleted. Automatic sync is off.', '云端训练记录已删除，自动同步已关闭。'));
    } else {
      setSyncMsg(text('Could not delete cloud history. Please try again.', '暂时无法删除云端记录，请稍后重试。'));
    }
  };

  const signOut = async () => {
    if (!isSupabaseConfigured()) return;
    await createClient().auth.signOut();
    window.location.href = '/';
  };

  const doCancel = async () => {
    if (!window.confirm('Cancel your Pro subscription? You keep Pro until the end of the current billing period.')) {
      return;
    }
    setCancelling(true);
    setCancelMsg('');
    try {
      const res = await fetch('/api/paypal/cancel', { method: 'POST' });
      const data = await res.json();
      setCancelMsg(
        data.cancelled
          ? 'Subscription cancelled. Pro stays active until the period ends.'
          : `Could not cancel: ${data.error ?? 'error'}`
      );
    } catch {
      setCancelMsg('Could not cancel right now.');
    }
    setCancelling(false);
  };

  const planBadge =
    plan === 'pro' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-600 bg-cover bg-center text-lg font-bold text-white ring-2 ring-blue-400/40"
            style={user.avatarUrl ? { backgroundImage: `url(${user.avatarUrl})` } : undefined}
          >
            {!user.avatarUrl && (user.name || user.email).slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="text-sm text-gray-400">{text('Signed in as', '当前登录账号')}</div>
            {user.name && <div className="truncate text-lg font-semibold text-white">{user.name}</div>}
            <div className="truncate text-sm text-gray-300">{user.email}</div>
            <div className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${planBadge}`}>
              {plan === 'pro' ? text('Pro active', 'Pro 已生效') : text('Free plan', '免费版')}
            </div>
          </div>
        </div>
      </div>

      {plan === 'pro' ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="font-medium text-white">CS2 Practice Pro</div>
          <div className="mt-1 text-sm text-gray-400">
            {text('Weekly reports, personal plans, unlimited AI Coach, ad-free.', '每周报告、个性化计划、不限次数 AI Coach、无广告。')}
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              href="/account/report"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
            >
              {text('View weekly report', '查看每周报告')}
            </Link>
            <button
              onClick={doCancel}
              disabled={cancelling}
              className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 disabled:opacity-60"
            >
              {cancelling ? text('Cancelling…', '正在取消…') : text('Cancel subscription', '取消订阅')}
            </button>
          </div>
          {cancelMsg && <div className="mt-2 text-sm text-gray-400">{cancelMsg}</div>}
        </div>
      ) : (
        <div className="rounded-xl border border-blue-600/40 bg-gray-900 p-5">
          <div className="font-medium text-white">{text('Upgrade to Pro', '升级到 Pro')}</div>
          <div className="mt-1 text-sm text-gray-400">
            {text('Weekly AI progress report + personalised plan + ad-free site.', '每周 AI 进步报告、个性化计划和无广告体验。')}
          </div>
          <Link
            href="/upgrade"
            className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            {text('Go Pro — $4.99/mo', '升级 Pro — 每月 $4.99')}
          </Link>
        </div>
      )}

      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="font-medium text-white">{text('Training history', '训练历史')}</div>
        <div className="mt-1 text-sm text-gray-400">
          {localCount === null ? '…' : text(`${localCount} runs stored on this device`, `此设备保存了 ${localCount} 条训练记录`)}
        </div>
        {plan === 'pro' ? (
          <>
            <p className="mt-2 text-sm text-gray-300">
              {preference === 'enabled'
                ? text('Automatic cloud sync is on. New runs are synced after training.', '自动云同步已开启，后续训练完成后会自动同步。')
                : text('Cloud sync is off. Your training stays on this device until you enable it.', '云同步已关闭，开启前训练记录只保存在本设备。')}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {preference !== 'enabled' ? (
                <button onClick={doSync} disabled={syncing} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-60">
                  {syncing ? text('Syncing…', '同步中…') : text('Enable sync and upload', '开启同步并上传')}
                </button>
              ) : (
                <button onClick={() => { setPreference('disabled'); setSyncMsg(text('Automatic sync is off.', '自动同步已关闭。')); }} className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800">
                  {text('Turn off automatic sync', '关闭自动同步')}
                </button>
              )}
              <button onClick={deleteCloudHistory} disabled={deletingCloud} className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-60">
                {deletingCloud ? text('Deleting…', '正在删除…') : text('Delete cloud history', '删除云端记录')}
              </button>
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-gray-300">
            {text('Free accounts keep training history on this device. Upgrade to Pro for automatic cross-device sync.', '免费账号的训练历史仅保存在本设备。升级 Pro 后可自动跨设备同步。')}
          </p>
        )}
        {syncMsg && <div className="mt-2 text-sm text-gray-400">{syncMsg}</div>}
      </div>

      <button onClick={signOut} className="text-sm text-gray-400 transition-colors hover:text-white">
        {text('Sign out', '退出登录')}
      </button>
    </div>
  );
}
