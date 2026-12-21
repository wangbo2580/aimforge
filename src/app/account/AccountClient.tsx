'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { syncLocalHistory } from '@/lib/sync/history-sync';
import { useCloudSyncPreference } from '@/lib/sync/preference';
import AuthButton from '@/components/auth/AuthButton';
import { useI18n, useTranslation } from '@/lib/i18n';
import { useGameStore } from '@/store/game-store';
import { baselineModeLabel, buildBaselineSnapshot, mergeBaselineRuns } from '@/lib/baseline';
import { trackEvent } from '@/lib/analytics';
import { useCloudBaseline } from '@/hooks/useCloudBaseline';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { normalizeAuthSource } from '@/lib/auth-flow';
import { trackAccountActivation } from '@/lib/account-activation';
import BaselineProPreview from '@/components/training/BaselineProPreview';
import NextSessionCard from '@/components/training/NextSessionCard';
import { summarizeTrainingDays } from '@/lib/training-days';
import { trackTrainingDayMilestones } from '@/lib/training-retention';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

interface Props {
  user: { id: string; email: string; name: string; avatarUrl: string } | null;
  plan: 'free' | 'pro';
}

export default function AccountClient({ user, plan }: Props) {
  const { locale } = useI18n();
  const { t } = useTranslation();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const cloudBaseline = useCloudBaseline(Boolean(user));
  const baselineRuns = useMemo(
    () => mergeBaselineRuns(trainingHistory, cloudBaseline.runs),
    [cloudBaseline.runs, trainingHistory],
  );
  const baseline = useMemo(() => buildBaselineSnapshot(baselineRuns), [baselineRuns]);
  const trainingDays = useMemo(() => summarizeTrainingDays(baselineRuns), [baselineRuns]);
  const localCount = trainingHistory.length;
  const [cloudTotalOverride, setCloudTotalOverride] = useState<number | null>(null);
  const cloudTotal = cloudTotalOverride ?? cloudBaseline.total;
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');
  const [billingProvider, setBillingProvider] = useState<'creem' | 'paypal' | null>(null);
  const [managing, setManaging] = useState(false);
  const [manageMsg, setManageMsg] = useState('');
  const [deletingCloud, setDeletingCloud] = useState(false);
  const { preference, setPreference } = useCloudSyncPreference();
  const handledSaveReturn = useRef(false);
  const localeRef = useRef(locale);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  // Which provider manages this Pro account (Creem portal vs. legacy PayPal cancel).
  // Read from the server's billing records; the client never supplies a customer id.
  useEffect(() => {
    if (plan !== 'pro') return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch('/api/me', { cache: 'no-store' });
        const data = response.ok ? await response.json() : null;
        if (cancelled) return;
        setBillingProvider(
          data?.billingProvider === 'creem' || data?.billingProvider === 'paypal' ? data.billingProvider : null,
        );
      } catch {
        if (!cancelled) setBillingProvider(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [plan]);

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
    if (!user) return;
    let active = true;
    const url = new URL(window.location.href);
    if (url.searchParams.get('save') !== 'baseline' || handledSaveReturn.current) {
      return () => { active = false; };
    }

    handledSaveReturn.current = true;
    const source = normalizeAuthSource(url.searchParams.get('source'), 'account_return');
    url.searchParams.delete('save');
    url.searchParams.delete('source');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    const timerId = window.setTimeout(async () => {
      setPreference('enabled');
      setSyncing(true);
      const result = await syncLocalHistory(plan === 'pro');
      if (!active) return;
      setSyncing(false);
      if ('error' in result) {
        setSyncMsg(localeRef.current === 'zh' ? '登录成功，但基线暂时无法保存。本地成绩仍然安全，请重试。' : 'You are signed in, but the baseline could not be saved yet. Your local result is safe; please retry.');
        trackEvent('baseline_import_error', {
          source,
          error_code: result.error.slice(0, 80),
          ...getCommunityAttributionParams(),
        });
      } else if (result.cloudTotal < 1) {
        setCloudTotalOverride(0);
        setSyncMsg(localeRef.current === 'zh'
          ? '登录成功，但没有找到可保存的本地成绩。请完成一次训练后再保存基线。'
          : 'You are signed in, but no local result was available to save. Complete one drill, then save your baseline.');
        trackEvent('baseline_import_error', {
          source,
          error_code: 'no_local_result',
          ...getCommunityAttributionParams(),
        });
      } else {
        setCloudTotalOverride(result.cloudTotal);
        setSyncMsg(localeRef.current === 'zh'
          ? `基线已保存：账号中现有 ${result.cloudTotal} 次训练。下次再次完成同类训练后，即可看到变化。`
          : `Baseline saved: ${result.cloudTotal} recent run${result.cloudTotal === 1 ? '' : 's'} in your account. Complete the same drill next time to see the change.`);
        trackEvent('baseline_import_complete', {
          source,
          synced: result.synced,
          existing: result.existing,
          cloud_total: result.cloudTotal,
          scope: result.scope,
          ...getCommunityAttributionParams(),
        });
        trackAccountActivation({
          userId: user.id,
          activationMethod: 'import',
          source,
          baselineCount: result.cloudTotal,
        });
        trackTrainingDayMilestones({
          userId: user.id,
          runs: baselineRuns,
          source,
        });
      }
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [baselineRuns, setPreference, user]);

  if (!user) {
    return <AuthButton />;
  }

  const doSync = async () => {
    setPreference('enabled');
    setSyncing(true);
    setSyncMsg('');
    const r = await syncLocalHistory(plan === 'pro');
    setSyncing(false);
    setSyncMsg(formatSyncResult(r));
    if ('cloudTotal' in r) {
      setCloudTotalOverride(r.cloudTotal);
      trackEvent('baseline_save_success', {
        source: 'account',
        synced: r.synced,
        existing: r.existing,
        cloud_total: r.cloudTotal,
        scope: r.scope,
        ...getCommunityAttributionParams(),
      });
      trackAccountActivation({
        userId: user.id,
        activationMethod: 'save',
        source: 'account',
        baselineCount: r.cloudTotal,
      });
      trackTrainingDayMilestones({
        userId: user.id,
        runs: baselineRuns,
        source: 'account',
      });
    } else {
      trackEvent('baseline_save_error', {
        source: 'account',
        error_code: r.error.slice(0, 80),
        ...getCommunityAttributionParams(),
      });
    }
  };

  const deleteCloudHistory = async () => {
    if (!window.confirm(text('Delete all training records stored in your account? Local records on this device will remain.', '确定删除账号中的全部云端训练记录吗？本设备上的本地记录会保留。'))) return;
    setDeletingCloud(true);
    const response = await fetch('/api/sync/runs', { method: 'DELETE' });
    setDeletingCloud(false);
    if (response.ok) {
      setPreference('disabled');
      setCloudTotalOverride(0);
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

  const doManage = async () => {
    setManaging(true);
    setManageMsg('');
    try {
      const res = await fetch('/api/billing/portal', { method: 'POST' });
      const data = await res.json();
      if (res.ok && typeof data.url === 'string' && /^https:\/\//i.test(data.url)) {
        window.location.assign(data.url);
        return;
      }
      setManageMsg(
        data?.error === 'no_billing_customer'
          ? text('No billing record was found for this account. Contact us for help.', '未找到该账号的账单记录，请联系我们处理。')
          : text('Could not open the billing portal right now. Please try again later.', '暂时无法打开账单管理页，请稍后重试。'),
      );
    } catch {
      setManageMsg(text('Could not open the billing portal right now. Please try again later.', '暂时无法打开账单管理页，请稍后重试。'));
    }
    setManaging(false);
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
            {plan !== 'pro' &&
              (CHECKOUT_DISABLED ? (
                <p className="mt-3 text-sm leading-6 text-gray-300">
                  {t('checkout_integration_in_progress')} — {t('checkout_paused_detail')}{' '}
                  {text('Planned Pro prices are $4.99/month or $39.99/year.', '计划中的 Pro 价格为每月 $4.99 或每年 $39.99。')}
                </p>
              ) : (
                <p className="mt-3 text-sm leading-6 text-gray-300">
                  {text(
                    'Pro is $4.99/month or $39.99/year: weekly reports, personal plans, unlimited AI Coach and an ad-free site. Secure checkout by Creem.',
                    'Pro 为每月 $4.99 或每年 $39.99：每周报告、个性化计划、不限次数 AI Coach 和无广告站点。由 Creem 安全结账。',
                  )}{' '}
                  <Link href="/upgrade" className="font-semibold text-blue-300 underline">
                    {text('Upgrade to Pro', '升级 Pro')}
                  </Link>
                </p>
              ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-5">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-green-300">
          {text('Your baseline', '你的训练基线')}
        </div>
        {baseline ? (
          <>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-gray-950/60 p-3">
                <div className="text-xs text-gray-500">{text('Latest mode', '最近训练')}</div>
                <div className="mt-1 font-bold text-white">{baselineModeLabel(baseline.mode, locale)}</div>
              </div>
              <div className="rounded-lg bg-gray-950/60 p-3">
                <div className="text-xs text-gray-500">{text('Latest score', '最近得分')}</div>
                <div className="mt-1 text-xl font-black text-white">{baseline.latestScore}</div>
              </div>
              <div className="rounded-lg bg-gray-950/60 p-3">
                <div className="text-xs text-gray-500">{text('Change', '相对变化')}</div>
                <div className={`mt-1 text-xl font-black ${baseline.scoreDelta === null ? 'text-gray-300' : baseline.scoreDelta >= 0 ? 'text-green-300' : 'text-yellow-300'}`}>
                  {baseline.scoreDelta === null ? text('Need 1 more run', '还需 1 次训练') : `${baseline.scoreDelta >= 0 ? '+' : ''}${baseline.scoreDelta}`}
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-gray-300">
              {baseline.scoreDelta === null
                ? text('Your latest result is ready. Complete the same drill again to get your first personal comparison.', '最近一次成绩已经准备好。再次完成同类训练后，就能得到第一次个人对比。')
                : text(`Compared with the previous ${baseline.sessionCount - 1} comparable run${baseline.sessionCount > 2 ? 's' : ''}. This is a personal baseline, not a global rank.`, `与此前 ${baseline.sessionCount - 1} 次同类训练比较。这是你的个人基线，不是全球排名。`)}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm leading-6 text-gray-300">
            {text('Complete one drill to create your first baseline result.', '完成一次训练，即可建立第一条个人基线。')}
          </p>
        )}
      </div>

      {syncMsg && (
        <div role="status" className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-100">
          <p>{syncMsg}</p>
          {cloudTotal !== null && cloudTotal > 0 && (
            <a className="mt-2 inline-flex font-semibold text-green-300 hover:text-green-200" href="#training-history">
              {text('View account history →', '查看账号训练历史 →')}
            </a>
          )}
        </div>
      )}

      {cloudTotal !== null && cloudTotal > 0 && (
        <NextSessionCard runs={baselineRuns} source="account_baseline" />
      )}

      {plan === 'free'
        && trainingDays.dayCount >= 2
        && cloudTotal !== null
        && cloudTotal > 0
        && (
        <BaselineProPreview
          source="account_baseline"
          placement="account_baseline_pro_preview"
          baselineCount={cloudTotal}
          trainingCount={localCount}
          runs={baselineRuns}
        />
      )}

      {plan === 'pro' ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="font-medium text-white">CS2 Practice Pro</div>
          <div className="mt-1 text-sm text-gray-400">
            {text('Weekly reports, personal plans, unlimited AI Coach, ad-free.', '每周报告、个性化计划、不限次数 AI Coach、无广告。')}
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {plan === 'pro' && (
              <>
                <Link href="/account/program" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                  {text('My 7-day program', '我的 7 天训练计划')}
                </Link>
                <Link href="/account/experiments" className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white">
                  {text('Compare sensitivity over two days', '跨日灵敏度对照')}
                </Link>
              </>
            )}
            <Link
              href="/account/report"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
            >
              {text('View weekly report', '查看每周报告')}
            </Link>
            {billingProvider === 'paypal' ? (
              <button
                onClick={doCancel}
                disabled={cancelling}
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 disabled:opacity-60"
              >
                {cancelling ? text('Cancelling…', '正在取消…') : text('Cancel subscription (PayPal)', '取消订阅（PayPal）')}
              </button>
            ) : billingProvider === 'creem' ? (
              <button
                onClick={doManage}
                disabled={managing}
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 disabled:opacity-60"
              >
                {managing
                  ? text('Opening portal…', '正在打开管理页…')
                  : text('Manage subscription', '管理订阅')}
              </button>
            ) : null}
          </div>
          {cancelMsg && <div className="mt-2 text-sm text-gray-400">{cancelMsg}</div>}
          {manageMsg && <div className="mt-2 text-sm text-gray-400">{manageMsg}</div>}
          {billingProvider === 'creem' && (
            <p className="mt-3 text-xs leading-5 text-gray-500">
              {text(
                'Billing is managed by Creem, our Merchant of Record. Cancel from the portal; Pro stays active until the end of the paid period.',
                '账单由我们的商户记录方（Merchant of Record）Creem 管理。可在管理页取消；取消后 Pro 保留到已付周期结束。',
              )}
            </p>
          )}
        </div>
      ) : null}

      <div id="training-history" className="scroll-mt-24 rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="font-medium text-white">{text('Training history', '训练历史')}</div>
        <div className="mt-1 text-sm text-gray-400">
          {text(`${localCount} runs on this device${cloudTotal === null ? '' : ` · ${cloudTotal} in your account`}`, `此设备 ${localCount} 条${cloudTotal === null ? '' : ` · 账号中 ${cloudTotal} 条`}`)}
        </div>
        <p className="mt-2 text-sm leading-6 text-gray-300">
          {preference === 'enabled'
            ? plan === 'pro'
              ? text('Full-history cloud sync is on. New runs are saved automatically for cross-device trends and reports.', '完整历史云同步已开启。新训练会自动保存，用于跨设备趋势和报告。')
              : text('Free baseline saving is on. New opt-ins keep up to three runs per mode across training days. For older devices, switch saving off and back on to expand the original three-run limit.', '免费基线保存已开启。新开启的设备每个模式最多保留 3 次训练，优先保留跨日记录。旧设置仍为合计 3 次，关闭再开启即可扩展。')
            : plan === 'pro'
            ? text('Cloud sync is off. Enable it to upload this device history and keep future runs.', '云同步已关闭。开启后会上传本设备历史并保存后续训练。')
            : text('Enable your free baseline to save up to three runs per mode. Pro keeps your complete cross-device history.', '开启免费基线后会保存每种模式至多 3 次训练；Pro 会保留完整的跨设备历史。')}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {preference !== 'enabled' ? (
            <button onClick={doSync} disabled={syncing} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-60">
              {syncing ? text('Saving…', '正在保存…') : plan === 'pro' ? text('Enable full sync', '开启完整同步') : text('Save my free baseline', '保存免费基线')}
            </button>
          ) : (
            <button onClick={() => { setPreference('disabled'); setSyncMsg(text('Automatic saving is off.', '自动保存已关闭。')); }} className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800">
              {text('Turn off automatic saving', '关闭自动保存')}
            </button>
          )}
          <button onClick={deleteCloudHistory} disabled={deletingCloud} className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-60">
            {deletingCloud ? text('Deleting…', '正在删除…') : text('Delete account history', '删除账号中的训练记录')}
          </button>
        </div>
      </div>

      <button onClick={signOut} className="text-sm text-gray-400 transition-colors hover:text-white">
        {text('Sign out', '退出登录')}
      </button>
    </div>
  );
}
