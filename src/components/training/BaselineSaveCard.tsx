'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import AuthButton from '@/components/auth/AuthButton';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { baselineModeLabel, buildBaselineSnapshot, mergeBaselineRuns } from '@/lib/baseline';
import { syncLocalHistory } from '@/lib/sync/history-sync';
import { useCloudSyncPreference } from '@/lib/sync/preference';
import { useGameStore } from '@/store/game-store';
import { useCloudBaseline } from '@/hooks/useCloudBaseline';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { useAuthSession } from '@/components/analytics/AuthSessionTracker';
import { trackAccountActivation } from '@/lib/account-activation';
import BaselineProPreview from '@/components/training/BaselineProPreview';
import NextSessionCard from '@/components/training/NextSessionCard';
import { summarizeTrainingDays } from '@/lib/training-days';
import { trackTrainingDayMilestones } from '@/lib/training-retention';

export default function BaselineSaveCard({ source, onResume, resumeMode }: { source: 'result_screen' | 'warmup_complete'; onResume?: () => void; resumeMode?: 'gridshot' | 'flicking' | 'tracking' }) {
  const { locale } = useI18n();
  const { signedIn, isPro, loaded } = useEntitlements();
  const { user } = useAuthSession();
  const history = useGameStore((state) => state.trainingHistory);
  const cloudBaseline = useCloudBaseline(loaded && signedIn);
  const latestTimestamp = history[0]?.timestamp ?? null;
  const { preference, setPreference } = useCloudSyncPreference();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    preference === 'enabled' ? 'saved' : 'idle'
  );
  const [savedCloudTotal, setSavedCloudTotal] = useState<number | null>(null);
  const baselineRuns = useMemo(
    () => mergeBaselineRuns(history, cloudBaseline.runs),
    [cloudBaseline.runs, history],
  );
  const snapshot = useMemo(() => buildBaselineSnapshot(baselineRuns), [baselineRuns]);
  const trainingDays = useMemo(() => summarizeTrainingDays(baselineRuns), [baselineRuns]);
  const trackedPrompt = useRef<string | null>(null);
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;

  useEffect(() => {
    if (!loaded || !snapshot) return;
    const promptKey = `${source}:${latestTimestamp ?? snapshot.latestScore}`;
    if (trackedPrompt.current === promptKey) return;
    trackedPrompt.current = promptKey;
    trackEvent('baseline_save_prompt_view', {
      source,
      signed_in: signedIn,
      sessions_saved: history.length,
      mode: snapshot.mode,
    });
  }, [history.length, latestTimestamp, loaded, signedIn, snapshot, source]);

  if (!snapshot) return null;

  const save = async () => {
    setStatus('saving');
    setPreference('enabled');
    trackEvent('baseline_save_click', {
      source,
      signed_in: true,
      sessions_saved: history.length,
      mode: snapshot.mode,
    });
    const result = await syncLocalHistory(isPro);
    if ('error' in result) {
      setStatus('error');
      trackEvent('baseline_save_error', {
        source,
        error_code: result.error.slice(0, 80),
        ...getCommunityAttributionParams(),
      });
      return;
    }
    if (result.cloudTotal < 1) {
      setStatus('error');
      trackEvent('baseline_save_error', {
        source,
        error_code: 'no_persisted_baseline',
        ...getCommunityAttributionParams(),
      });
      return;
    }
    setSavedCloudTotal(result.cloudTotal);
    setStatus('saved');
    trackEvent('baseline_save_success', {
      source,
      synced: result.synced,
      existing: result.existing,
      cloud_total: result.cloudTotal,
      scope: result.scope,
      ...getCommunityAttributionParams(),
    });
    if (user?.id) {
      trackAccountActivation({
        userId: user.id,
        activationMethod: 'save',
        source,
        baselineCount: result.cloudTotal,
      });
      trackTrainingDayMilestones({
        userId: user.id,
        runs: baselineRuns,
        source,
      });
    }
  };

  const delta = snapshot.scoreDelta;
  const comparisonCopy = delta === null
    ? text('One more comparable run will reveal your first change.', '再完成一次同类训练，就能看到第一次变化。')
    : delta > 0
    ? text(`${delta} points above your recent baseline.`, `比近期基线高 ${delta} 分。`)
    : delta < 0
    ? text(`${Math.abs(delta)} points below your recent baseline.`, `比近期基线低 ${Math.abs(delta)} 分。`)
    : text('Exactly level with your recent baseline.', '与近期基线持平。');
  const persistedBaselineCount = savedCloudTotal ?? cloudBaseline.total;

  return (
    <div className="space-y-4">
      <NextSessionCard runs={baselineRuns} source={`${source}_training_history`} onResume={onResume} resumeMode={resumeMode} />

      <section className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-300">
          {text('Your free baseline', '你的免费训练基线')}
        </p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-black text-white">
              {text('This result is saved in this browser. Compare the next one.', '本次成绩已保存在当前浏览器，下次训练后直接对比。')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
              {text(
                `Latest ${baselineModeLabel(snapshot.mode, 'en')} score: ${snapshot.latestScore}, ${snapshot.latestAccuracy.toFixed(1)}% accuracy. ${comparisonCopy}`,
                `最近一次 ${baselineModeLabel(snapshot.mode, 'zh')}：${snapshot.latestScore} 分，准确率 ${snapshot.latestAccuracy.toFixed(1)}%。${comparisonCopy}`
              )}
            </p>
            {!loaded ? null : !signedIn ? (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
                {text(
                  'No account is required. Return in this browser tomorrow or next time and complete the same drill to see the change. Google sign-in is optional if you want a cloud backup.',
                  '无需账号。明天或下次使用当前浏览器回来，再完成一次同类训练即可看到变化；如需云端备份，可选择使用 Google 登录。'
                )}
              </p>
            ) : null}
            <p className="mt-2 text-xs leading-5 text-gray-400">
              {text(
                'This browser keeps up to 100 local runs. Only when you choose cloud backup does a free account keep up to three runs per mode across devices. Pro adds complete history, long-term trends, plans, weekly reports, and an ad-free site.',
                '当前浏览器最多保留 100 次本地训练记录。只有你主动选择云端备份时，免费账号才会跨设备保留每种模式至多 3 次训练；Pro 提供完整历史、长期趋势、训练计划、每周报告和无广告体验。'
              )}
            </p>
          </div>

          <div className="shrink-0">
            {!loaded ? null : !signedIn ? (
              <AuthButton
                source={source}
                intent="save_baseline"
                nextPath={`/account?save=baseline&source=${source}`}
                label={{ en: 'Optional: back up with Google', zh: '可选：使用 Google 云端备份' }}
                className="rounded-lg bg-green-500 px-4 py-3 text-sm font-black text-gray-950 transition-colors hover:bg-green-400 disabled:cursor-wait disabled:opacity-60"
              />
            ) : preference === 'enabled' && status !== 'error' ? (
              <div className="rounded-lg border border-green-400/30 bg-green-500/10 px-4 py-3 text-sm font-semibold text-green-200">
                {status === 'saving' ? text('Saving…', '正在保存…') : text('Baseline saving is on', '基线已开启自动保存')}
              </div>
            ) : (
              <button
                type="button"
                onClick={save}
                disabled={status === 'saving'}
                className="rounded-lg bg-green-500 px-4 py-3 text-sm font-black text-gray-950 transition-colors hover:bg-green-400 disabled:cursor-wait disabled:opacity-60"
              >
                {status === 'saving' ? text('Saving…', '正在保存…') : text('Save this run to my baseline', '把本次训练保存到基线')}
              </button>
            )}
            {status === 'error' && (
              <p className="mt-2 max-w-52 text-xs text-red-300">
                {text('Could not save yet. Your local result is safe; try again.', '暂时无法保存到账号。本地成绩仍然安全，请重试。')}
              </p>
            )}
          </div>
        </div>
        {savedCloudTotal !== null && savedCloudTotal > 0 && (
          <div role="status" className="mt-4 rounded-lg border border-green-400/30 bg-gray-950/40 p-4 text-sm text-green-100">
            <p className="font-semibold">
              {text('Baseline saved.', '基线已保存。')}
            </p>
            <p className="mt-1 text-gray-300">
              {text(
                'Complete the same drill next time to see the change.',
                '下次再次完成同类训练后，即可看到变化。'
              )}
            </p>
            <Link className="mt-2 inline-flex font-semibold text-green-300 hover:text-green-200" href="/account#training-history">
              {text('View account history →', '查看账号训练历史 →')}
            </Link>
          </div>
        )}
      </section>

      {!isPro
        && source !== 'result_screen'
        && trainingDays.dayCount >= 2
        && typeof persistedBaselineCount === 'number'
        && persistedBaselineCount > 0
        && (
        <BaselineProPreview
          source={`${source}_baseline`}
          placement="baseline_result_pro_preview"
          baselineCount={persistedBaselineCount}
          trainingCount={history.length}
          runs={baselineRuns}
        />
      )}
    </div>
  );
}
