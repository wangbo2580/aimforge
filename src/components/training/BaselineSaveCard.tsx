'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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

export default function BaselineSaveCard({ source }: { source: 'result_screen' | 'warmup_complete' }) {
  const { locale } = useI18n();
  const { signedIn, loaded } = useEntitlements();
  const history = useGameStore((state) => state.trainingHistory);
  const cloudBaseline = useCloudBaseline(loaded && signedIn);
  const latestTimestamp = history[0]?.timestamp ?? null;
  const { preference, setPreference } = useCloudSyncPreference();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    preference === 'enabled' ? 'saved' : 'idle'
  );
  const snapshot = useMemo(
    () => buildBaselineSnapshot(mergeBaselineRuns(history, cloudBaseline.runs)),
    [cloudBaseline.runs, history]
  );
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
    const result = await syncLocalHistory();
    if ('error' in result) {
      setStatus('error');
      trackEvent('baseline_save_error', {
        source,
        error_code: result.error.slice(0, 80),
        ...getCommunityAttributionParams(),
      });
      return;
    }
    setStatus('saved');
    trackEvent('baseline_save_success', {
      source,
      synced: result.synced,
      existing: result.existing,
      cloud_total: result.cloudTotal,
      scope: result.scope,
      ...getCommunityAttributionParams(),
    });
  };

  const delta = snapshot.scoreDelta;
  const comparisonCopy = delta === null
    ? text('One more comparable run will reveal your first change.', '再完成一次同类训练，就能看到第一次变化。')
    : delta > 0
    ? text(`${delta} points above your recent baseline.`, `比近期基线高 ${delta} 分。`)
    : delta < 0
    ? text(`${Math.abs(delta)} points below your recent baseline.`, `比近期基线低 ${Math.abs(delta)} 分。`)
    : text('Exactly level with your recent baseline.', '与近期基线持平。');

  return (
    <section className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-300">
        {text('Your free baseline', '你的免费训练基线')}
      </p>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-white">
            {text('Keep this result. See if the next one is better.', '保存这次成绩，下次直接看有没有进步。')}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
            {text(
              `Latest ${baselineModeLabel(snapshot.mode, 'en')} score: ${snapshot.latestScore}, ${snapshot.latestAccuracy.toFixed(1)}% accuracy. ${comparisonCopy}`,
              `最近一次 ${baselineModeLabel(snapshot.mode, 'zh')}：${snapshot.latestScore} 分，准确率 ${snapshot.latestAccuracy.toFixed(1)}%。${comparisonCopy}`
            )}
          </p>
          <p className="mt-2 text-xs leading-5 text-gray-400">
            {text(
              'Only when you choose Save does a free account keep your latest 3 runs as a cloud baseline. Pro adds complete cross-device history, long-term trends, plans, weekly reports, and an ad-free site.',
              '只有你主动选择保存时，免费账号才会在云端保留最近 3 次训练作为基线；Pro 提供完整跨设备历史、长期趋势、训练计划、每周报告和无广告体验。'
            )}
          </p>
        </div>

        <div className="shrink-0">
          {!loaded ? null : !signedIn ? (
            <AuthButton
              source={source}
              intent="save_baseline"
              nextPath={`/account?save=baseline&source=${source}`}
              label={{ en: 'Save result & build baseline', zh: '保存成绩并建立基线' }}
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
              {status === 'saving' ? text('Saving…', '正在保存…') : text('Save to my baseline', '保存到我的基线')}
            </button>
          )}
          {status === 'error' && (
            <p className="mt-2 max-w-52 text-xs text-red-300">
              {text('Could not save yet. Your local result is safe; try again.', '暂时无法保存到账号。本地成绩仍然安全，请重试。')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
