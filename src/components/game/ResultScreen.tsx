'use client';

// 训练结果展示组件 (F005)

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NativeAdSlot from '@/components/ads/NativeAdSlot';
import { useRef, useState } from 'react';
import { TrainingResult } from '@/types/game';
import { AimCoachDiagnosis, AimCoachInput, formatAnalysisScope } from '@/lib/aim-coach';
import AiCoachFeedback from '@/components/game/AiCoachFeedback';
import AiCoachFollowUp from '@/components/game/AiCoachFollowUp';
import { useI18n, useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { useGameStore } from '@/store/game-store';
import { calculateCm360 } from '@/lib/sensitivity';
import {
  buildFeedbackContext,
  FeedbackCategory,
  submitFeedback,
} from '@/lib/feedback';
import BaselineSaveCard from '@/components/training/BaselineSaveCard';
import PersonalProgramPreview from '@/components/training/PersonalProgramPreview';
import FirstShotMap from './FirstShotMap';
import type { FirstShot } from '@/lib/game/first-shot';
import { areTrainingRunsComparable } from '@/lib/training-comparison';
import { buildCoachDecision } from '@/lib/coach-decision';

// 导流到已变现内容页（/pro Amazon 联盟、/crosshairs native ads）+ GA 事件埋点，
// 用于衡量「训练页 → 变现内容页」导流效果（复盘实验 #2）。
function trackContentCta(target: 'pro' | 'crosshairs') {
  trackEvent('content_cta_click', {
    cta_location: 'result_screen',
    cta_target: target,
  });
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function gradeFromScore(score: number): { grade: string; color: string; band: string } {
  if (score >= 95) return { grade: 'S', color: 'text-yellow-400', band: 'Elite' };
  if (score >= 90) return { grade: 'A', color: 'text-green-400', band: 'Strong' };
  if (score >= 80) return { grade: 'B', color: 'text-blue-400', band: 'Solid' };
  if (score >= 70) return { grade: 'C', color: 'text-purple-400', band: 'Developing' };
  if (score >= 60) return { grade: 'D', color: 'text-orange-400', band: 'Unstable' };
  return { grade: 'F', color: 'text-red-400', band: 'Needs work' };
}

function IncompleteResult({ result, onRestart, onBack }: Pick<ResultScreenProps, 'result' | 'onRestart' | 'onBack'>) {
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const tracking = result.invalidReason === 'no_tracking_input';
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-gray-950/95 px-4 py-6">
      <div className="w-full max-w-xl rounded-xl border border-yellow-500/30 bg-gray-900 p-6 shadow-2xl md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow-300">{text('Run not scored', '本轮不计分')}</p>
        <h2 className="mt-3 text-3xl font-black text-white">{text('This run was incomplete', '这次训练没有形成有效成绩')}</h2>
        <p className="mt-3 leading-7 text-gray-300">
          {tracking
            ? text('Tracking was active for less than half of the session. Hold the left mouse button while keeping the crosshair on the target.', '本轮有效跟枪操作不足训练时间的一半。请按住鼠标左键，并让准星持续跟随目标。')
            : text('There were too few click attempts to produce a useful score. Complete several target attempts before the timer ends.', '本轮有效点击次数太少，无法形成可信成绩。请在倒计时结束前完成多次目标尝试。')}
        </p>
        <div className="mt-4 rounded-lg bg-gray-950/70 p-4 text-sm text-gray-400">
          {text('Nothing was saved to your baseline, progress trend, or Coach history.', '本轮不会写入基线、进步趋势或 Coach 历史。')}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onRestart} className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500">{text('Retry this setup', '使用当前设置重试')}</button>
          <button type="button" onClick={onBack} className="rounded-lg bg-gray-700 px-5 py-3 font-semibold text-white hover:bg-gray-600">{text('Back', '返回')}</button>
        </div>
      </div>
    </div>
  );
}

interface ResultScreenProps {
  firstShots?: FirstShot[];
  clearPaths?:()=>void;
  fixedPreset?: boolean;
  result: TrainingResult;
  onRestart: () => void;
  onBack: () => void;
  routineAction?: {
    label: string;
    description: string;
    onClick: () => void;
  };
  hideRoutineRecommendation?: boolean;
}

export default function ResultScreen({
  result,
  ...props
}: ResultScreenProps) {
  return <ResultScreenContent key={result.timestamp} result={result} {...props} />;
}

// The canvas is also embedded in routines, account tools and practice demos.
const standaloneResults = new Set(['/play/first-shot-accuracy', '/play/flicking', '/play/gridshot', '/play/tracking']);

function ResultScreenContent({
  firstShots, clearPaths,
  fixedPreset,
  result,
  onRestart,
  onBack,
  routineAction,
  hideRoutineRecommendation = false,
}: ResultScreenProps) {
  const path = usePathname();
  const chooseNext = (reason: 'repeat' | 'compare_free' | 'six_checks', at?: number) => {
    trackEvent('problem_selected', {kind:'single',mode:result.trainingType,reason,flow_version:4});
    if(reason==='repeat')return;
    const profile=result.sensitivityProfile??settings.sensitivity;
    try {
      if(profile.game==='cs2')sessionStorage.setItem('cs2:trial',JSON.stringify({dpi:profile.dpi,sens:profile.sensitivity,at}));
      else sessionStorage.removeItem('cs2:trial');
    } catch { /* Manual entry remains available. */ }
  }
  const { t } = useTranslation();
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const settings = useGameStore((state) => state.settings);
  const updateTrainingConfig = useGameStore((state) => state.updateTrainingConfig);
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);
  const [quickNote, setQuickNote] = useState('');
  const [quickStatus, setQuickStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [retentionAnswer, setRetentionAnswer] = useState<string | null>(null);
  const [retentionStatus, setRetentionStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [aiDiagnosis, setAiDiagnosis] = useState<AimCoachDiagnosis | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');
  const [coachSuggestionState, setCoachSuggestionState] = useState<'pending' | 'applied' | 'declined' | 'reverted'>('pending');
  const aiRequestedRef = useRef(false);

  if (result.runValidity === 'incomplete') {
    return <IncompleteResult result={result} onRestart={onRestart} onBack={onBack} />;
  }

  const previousSameMode = trainingHistory.filter(
    (record) =>
      areTrainingRunsComparable(record, result) &&
      record.timestamp !== result.timestamp
  );
  const previousBest =
    previousSameMode.length > 0
      ? Math.max(...previousSameMode.map((record) => record.score))
      : null;
  const bestDelta = previousBest === null ? null : result.score - previousBest;
  const coachDecision = buildCoachDecision(result, [...previousSameMode].reverse());

  const getTrainingTypeLabel = (type: string) => {
    switch (type) {
      case 'gridshot':
        return t('mode_gridshot');
      case 'tracking':
        return t('mode_tracking');
      case 'flicking':
        return t('mode_flicking');
      default:
        return type;
    }
  };

  const hitsPerSecond = result.duration > 0 ? result.hits / result.duration : 0;
  const precisionScore = clampScore(result.accuracy);
  const activeRatio = result.duration > 0
    ? (result.totalActiveTime ?? 0) / (result.duration * 1000)
    : 0;
  const effectiveTrackingRatio = result.duration > 0
    ? (result.trackingTime ?? 0) / (result.duration * 1000)
    : 0;
  const speedScore = clampScore(
    result.trainingType === 'gridshot'
      ? (hitsPerSecond / 1.5) * 100
      : result.trainingType === 'flicking' && result.avgReactionTime > 0
      ? ((1250 - result.avgReactionTime) / 950) * 100
      : activeRatio * 100
  );
  const recentSameModeHistory = trainingHistory
    .filter((item) => areTrainingRunsComparable(item, result) && item.timestamp !== result.timestamp)
    .slice(0, 5)
    .reverse();
  const controlScore = clampScore(
    result.trainingType === 'gridshot'
      ? typeof result.expiredTargets === 'number'
        ? (result.hits / Math.max(1, result.hits + result.expiredTargets)) * 100
        : result.totalTargets > 0
        ? 100 - (result.misses / result.totalTargets) * 100
        : result.accuracy
      : result.trainingType === 'flicking'
      ? typeof result.expiredTargets === 'number'
        ? (result.hits / Math.max(1, result.hits + result.expiredTargets)) * 100
        : result.accuracy
      : effectiveTrackingRatio * 100
  );
  const drillScore = clampScore(
    result.trainingType === 'tracking'
      ? precisionScore * 0.5 + speedScore * 0.15 + controlScore * 0.35
      : result.trainingType === 'flicking'
      ? precisionScore * 0.5 + speedScore * 0.35 + controlScore * 0.15
      : precisionScore * 0.5 + speedScore * 0.35 + controlScore * 0.15
  );
  const { grade, color, band } = gradeFromScore(drillScore);
  const cm360 = calculateCm360(settings.sensitivity);

  const scoreMetrics = result.trainingType === 'gridshot'
    ? [
        { label: text('Accuracy', '准确性'), score: precisionScore, hint: text(`${result.accuracy.toFixed(1)}% shot accuracy`, `${result.accuracy.toFixed(1)}% 点击准确率`) },
        { label: text('Pace', '点击节奏'), score: speedScore, hint: `${hitsPerSecond.toFixed(2)} hits/s` },
        { label: text('Target coverage', '目标处理'), score: controlScore, hint: text(`${result.expiredTargets ?? 0} expired`, `${result.expiredTargets ?? 0} 个目标超时`) },
      ]
    : result.trainingType === 'flicking'
    ? [
        { label: text('Accuracy', '准确性'), score: precisionScore, hint: text(`${result.accuracy.toFixed(1)}% shot accuracy`, `${result.accuracy.toFixed(1)}% 点击准确率`) },
        { label: text('Reaction speed', '反应速度'), score: speedScore, hint: result.avgReactionTime > 0 ? `${result.avgReactionTime}ms avg` : '—' },
        { label: text('Target coverage', '目标处理'), score: controlScore, hint: text(`${result.expiredTargets ?? 0} expired`, `${result.expiredTargets ?? 0} 个目标超时`) },
      ]
    : [
        { label: text('On-target control', '跟枪准确率'), score: precisionScore, hint: `${result.accuracy.toFixed(1)}%` },
        { label: text('Engagement', '有效操作时间'), score: speedScore, hint: text(`${((result.totalActiveTime ?? 0) / 1000).toFixed(1)}s active`, `操作 ${((result.totalActiveTime ?? 0) / 1000).toFixed(1)} 秒`) },
        { label: text('Effective tracking', '有效跟枪时间'), score: controlScore, hint: text(`${((result.trackingTime ?? 0) / 1000).toFixed(1)}s on target`, `命中目标 ${((result.trackingTime ?? 0) / 1000).toFixed(1)} 秒`) },
      ];
  const weakestMetric = [...scoreMetrics].sort((a, b) => a.score - b.score)[0]?.label ?? text('accuracy', '准确性');

  const gradeReason =
    result.trainingType === 'tracking'
      ? text(`This tracking grade combines on-target control, active engagement, and effective tracking time. Your weakest signal was ${weakestMetric}.`, `Tracking 评级综合跟枪准确率、有效操作时间和有效跟枪时间。你本轮最弱的信号是${weakestMetric}。`)
      : result.trainingType === 'gridshot'
      ? text(`This Gridshot grade combines shot accuracy, hits per second, and expired-target control. Your weakest signal was ${weakestMetric}.`, `Gridshot 评级综合点击准确率、每秒命中数和目标超时控制。你本轮最弱的信号是${weakestMetric}。`)
      : text(`This Flicking grade combines shot accuracy, reaction speed, and expired-target control. Your weakest signal was ${weakestMetric}.`, `Flicking 评级综合点击准确率、反应速度和目标超时控制。你本轮最弱的信号是${weakestMetric}。`);

  const coachHeadline = coachDecision.stage === 'change'
    ? text('You are ready for a harder test', '你已经可以接受更高难度')
    : coachDecision.stage === 'reduce'
    ? text('Step back one variable and rebuild control', '降低一个变量，重新建立稳定控制')
    : coachDecision.stage === 'challenge-ceiling'
    ? text('You are holding the Challenge ceiling', '你正在挑战最高难度')
    : coachDecision.reason === 'low-confidence'
    ? text('Keep this difficulty until input confidence improves', '先保持当前难度，等待更可信的输入数据')
    : coachDecision.stage === 'hold'
    ? text('Hold this setup and stabilize it', '保持当前设置，先稳定表现')
    : coachDecision.comparableRuns === 1
    ? result.runValidity === 'valid'
      ? text('Baseline created — repeat this exact setup', '基线已建立，请用完全相同的设置再练一次')
      : text('Browser-practice baseline recorded — repeat before judging', '已记录浏览器练习基线，请重复训练后再判断')
    : text('First comparison recorded — one more run before a trend', '第一次对比已记录，再练一次才能判断趋势');
  const difficultyLabel = {
    foundation: text('Foundation', '基础'),
    standard: text('Standard', '标准'),
    advanced: text('Advanced', '进阶'),
    challenge: text('Challenge', '挑战'),
    custom: text('Custom', '自定义'),
  }[result.config.difficultyLevel ?? 'custom'];
  const targetSizeLabel = coachDecision.suggestedConfig?.targetSize
    ? {
        micro: text('micro', '微型'),
        small: text('small', '小型'),
        medium: text('medium', '中型'),
        large: text('large', '大型'),
      }[coachDecision.suggestedConfig.targetSize]
    : null;
  const speedLabel = coachDecision.suggestedConfig?.speed
    ? {
        slow: text('slow', '慢速'),
        medium: text('medium', '中速'),
        fast: text('fast', '快速'),
        extreme: text('extreme', '极速'),
      }[coachDecision.suggestedConfig.speed]
    : null;
  const distanceLabel = coachDecision.suggestedConfig?.targetDistance
    ? {
        close: text('close', '近角度'),
        medium: text('medium', '中角度'),
        far: text('far', '大角度'),
        extreme: text('extreme', '极限角度'),
      }[coachDecision.suggestedConfig.targetDistance]
    : null;
  const patternLabel = coachDecision.suggestedConfig?.movePattern
    ? {
        linear: text('linear', '直线'),
        strafe: text('strafe', '左右闪避'),
        curve: text('curve', '曲线'),
        random: text('random', '随机'),
      }[coachDecision.suggestedConfig.movePattern]
    : null;
  const coachEvidence = coachDecision.reason === 'low-confidence'
    ? text(
        `The last ${coachDecision.comparableRuns} matching runs include browser-fallback or unstable-frame evidence, so Coach will not raise difficulty yet.`,
        `最近 ${coachDecision.comparableRuns} 次同口径训练包含浏览器兼容输入或不稳定帧数据，Coach 暂时不会提高难度。`
      )
    : coachDecision.scoreDelta === null
    ? result.runValidity === 'valid'
      ? text(`Based on 1 valid ${difficultyLabel} run. No trend is claimed yet.`, `目前只有 1 次有效的${difficultyLabel}难度训练，暂不判断趋势。`)
      : text(`Based on 1 lower-confidence ${difficultyLabel} browser-practice run. No trend is claimed.`, `目前只有 1 次低可信的${difficultyLabel}浏览器练习，不据此判断趋势。`)
    : text(
        `Based on ${coachDecision.comparableRuns} matching run(s): score ${coachDecision.scoreDelta >= 0 ? '+' : ''}${coachDecision.scoreDelta}, accuracy ${coachDecision.accuracyDelta && coachDecision.accuracyDelta >= 0 ? '+' : ''}${(coachDecision.accuracyDelta ?? 0).toFixed(1)} pp vs the previous run.`,
        `基于 ${coachDecision.comparableRuns} 次同口径训练：分数较上次${coachDecision.scoreDelta >= 0 ? '+' : ''}${coachDecision.scoreDelta}，准确率${coachDecision.accuracyDelta && coachDecision.accuracyDelta >= 0 ? '+' : ''}${(coachDecision.accuracyDelta ?? 0).toFixed(1)} 个百分点。`
      );
  const isReduction = coachDecision.stage === 'reduce';
  const suggestedChangeLabel = coachDecision.suggestedConfig?.targetSize
    ? text(`Use ${targetSizeLabel} targets`, `目标调整为${targetSizeLabel}`)
    : coachDecision.suggestedConfig?.speed
    ? isReduction
      ? text(`Reduce speed to ${speedLabel}`, `速度降低为${speedLabel}`)
      : text(`Increase speed to ${speedLabel}`, `速度提高为${speedLabel}`)
    : coachDecision.suggestedConfig?.movePattern
    ? text(`Switch movement to ${patternLabel}`, `移动模式调整为${patternLabel}`)
    : coachDecision.suggestedConfig?.targetCount
    ? text(`Use ${coachDecision.suggestedConfig.targetCount} targets`, `调整为 ${coachDecision.suggestedConfig.targetCount} 个目标`)
    : coachDecision.suggestedConfig?.targetDistance
    ? text(`Use ${distanceLabel} target angles`, `目标角度调整为${distanceLabel}`)
    : coachDecision.suggestedConfig?.targetLifetimeMs
    ? isReduction
      ? text(`Extend target window to ${(coachDecision.suggestedConfig.targetLifetimeMs / 1000).toFixed(1)}s`, `目标停留时间延长到 ${(coachDecision.suggestedConfig.targetLifetimeMs / 1000).toFixed(1)} 秒`)
      : text(`Reduce target window to ${(coachDecision.suggestedConfig.targetLifetimeMs / 1000).toFixed(1)}s`, `目标停留时间缩短到 ${(coachDecision.suggestedConfig.targetLifetimeMs / 1000).toFixed(1)} 秒`)
    : null;

  const getNextDrill = () => {
    return {
      type: result.trainingType,
      label: getTrainingTypeLabel(result.trainingType),
      reason: text('Repeat the same comparison contract before changing modes or multiple settings.', '先使用相同的比较口径再练一次，不要立即切换模式或同时改变多个设置。'),
      isSameMode: true,
    };
  };

  const nextDrill = getNextDrill();

  const aiCoachInput: AimCoachInput = {
    results: [result],
    summary: {
      avgAccuracy: result.accuracy,
      avgScore: result.score,
      avgReaction: result.avgReactionTime,
      rawInputRuns: result.inputMode === 'raw' ? 1 : 0,
      weakMode: result.trainingType,
      weakModeLabel: getTrainingTypeLabel(result.trainingType),
      recommendation: nextDrill.reason,
    },
    localRuns: trainingHistory.length,
    history: recentSameModeHistory,
    historySource: 'local',
  };

  const requestDeepDiagnosis = () => {
    if (aiRequestedRef.current) return; // 一局仅一次
    aiRequestedRef.current = true;
    setAiStatus('loading');

    trackEvent('ai_coach_deep_click', {
      mode: result.trainingType,
      score: result.score,
      accuracy: Number(result.accuracy.toFixed(1)),
      local_runs: trainingHistory.length,
    });

    fetch('/api/aim-coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...aiCoachInput, locale }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data?.diagnosis) {
          setAiDiagnosis(data.diagnosis);
          setAiStatus(data.usedFallback ? 'fallback' : 'ready');
          trackEvent('ai_coach_result', {
            mode: result.trainingType,
            source: data.diagnosis.source,
            used_fallback: Boolean(data.usedFallback),
            model: data.diagnosis.model,
          });
        } else {
          setAiStatus('fallback');
        }
      })
      .catch(() => {
        setAiStatus('fallback');
      });
  };

  const trackRoutineContinue = () => {
    trackEvent('routine_continue_click', {
      from_mode: result.trainingType,
      next_mode: nextDrill.type,
      score: result.score,
      accuracy: Number(result.accuracy.toFixed(1)),
      best_delta: bestDelta ?? 0,
    });
  };

  const trackStatsView = () => {
    trackEvent('stats_view_click', {
      source: 'result_screen',
      mode: result.trainingType,
      sessions_saved: trainingHistory.length,
    });
  };

  const feedbackContext = (source: string, selectedOption?: string) =>
    buildFeedbackContext(source, {
      trainingMode: result.trainingType,
      score: result.score,
      accuracy: Number(result.accuracy.toFixed(1)),
      duration: result.duration,
      targetSize: result.config.targetSize,
      targetCount: result.config.targetCount,
      movePattern: result.config.movePattern,
      speed: result.config.speed,
      targetDistance: result.config.targetDistance,
      targetLifetimeMs: result.config.targetLifetimeMs,
      difficultyLevel: result.config.difficultyLevel,
      runValidity: result.runValidity,
      comparisonKey: result.comparisonKey,
      sessionsSaved: trainingHistory.length,
      localRuns: trainingHistory.length,
      selectedOption,
      inputMode: result.inputMode,
      aimEngine: result.aimEngine,
      calibrationMultiplier: result.calibrationMultiplier,
      sensitivityGame: settings.sensitivity.game,
      sensitivity: settings.sensitivity.sensitivity,
      dpi: settings.sensitivity.dpi,
      cm360: Number(cm360.toFixed(1)),
      routineId: result.routineId,
      routineStepId: result.routineStepId,
      routineStepName: result.routineStepName,
    });

  const quickFeedbackOptions: {
    value: string;
    label: string;
    category: FeedbackCategory;
    message: string;
  }[] = [
    {
      value: 'good',
      label: t('quick_feedback_good'),
      category: 'positive',
      message: 'The drill felt good.',
    },
    {
      value: 'too_easy',
      label: t('quick_feedback_too_easy'),
      category: 'missing_feature',
      message: 'The drill felt too easy.',
    },
    {
      value: 'too_hard',
      label: t('quick_feedback_too_hard'),
      category: 'missing_feature',
      message: 'The drill felt too hard.',
    },
    {
      value: 'laggy',
      label: t('quick_feedback_laggy'),
      category: 'lag_or_controls',
      message: 'The drill felt laggy or choppy.',
    },
    {
      value: 'aim_wrong',
      label: t('quick_feedback_aim_wrong'),
      category: 'aim_feels_off',
      message: 'Aim or sensitivity felt wrong.',
    },
    {
      value: 'want_progress',
      label: t('quick_feedback_progress'),
      category: 'stats_confusing',
      message: 'I want better progress tracking.',
    },
  ];

  const retentionOptions = [
    { value: 'daily_warmup_plan', label: t('retention_daily_plan') },
    { value: 'progress_chart', label: t('retention_progress_chart') },
    { value: 'leaderboard', label: t('retention_leaderboard') },
    { value: 'shareable_score_card', label: t('retention_share_card') },
    { value: 'more_drills', label: t('retention_more_drills') },
    { value: 'better_cs2_sensitivity', label: t('retention_better_sens') },
    { value: 'pro_routines', label: t('retention_pro_routines') },
    { value: 'one_time_use', label: t('retention_one_time') },
  ];

  const handleQuickFeedback = async () => {
    const option = quickFeedbackOptions.find((item) => item.value === quickFeedback);
    if (!option) return;
    setQuickStatus('sending');

    try {
      const success = await submitFeedback({
        category: option.category,
        message: quickNote.trim()
          ? `${option.message}\n\nNote: ${quickNote.trim()}`
          : option.message,
        context: feedbackContext('result_screen_quick_feedback', option.value),
      });

      setQuickStatus(success ? 'success' : 'error');
    } catch {
      setQuickStatus('error');
    }
  };

  const handleRetentionFeedback = async () => {
    const option = retentionOptions.find((item) => item.value === retentionAnswer);
    if (!option) return;
    setRetentionStatus('sending');

    try {
      const success = await submitFeedback({
        category: 'retention_reason',
        message: `What would make me come back tomorrow: ${option.value}`,
        context: feedbackContext('result_screen_retention_question', option.value),
      });

      setRetentionStatus(success ? 'success' : 'error');
    } catch {
      setRetentionStatus('error');
    }
  };

  return (
    <div className="absolute inset-0 overflow-y-auto bg-gray-950/95 px-4 py-6">
      <div className="mx-auto w-full max-w-4xl rounded-lg border border-gray-800 bg-gray-900 p-5 shadow-2xl md:p-7">
        {/* 标题 */}
        <div className="mb-6 flex flex-col gap-4 border-b border-gray-800 pb-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
              {getTrainingTypeLabel(result.trainingType)}
            </p>
            <h2 className="mt-2 text-3xl font-black text-white">{t('result_complete')}</h2>
            <p className="mt-2 max-w-xl text-sm text-gray-400">
              {text('This is a drill score for this browser session, not a CS2 rank.', '这是本次浏览器训练得分，不代表你的 CS2 段位。')}
            </p>
          </div>
          <div className="rounded-lg bg-gray-950 px-4 py-3 text-left md:text-right">
            <div className="text-xs text-gray-500">{text('Drill score', '训练评分')}</div>
            <div className="mt-1 text-2xl font-black text-white">{drillScore}/100</div>
          </div>
        </div>

        {!routineAction && standaloneResults.has(path) && (
          <>
            <div className="mb-4 rounded-lg bg-gray-950 p-4" data-result-actions>
              <h3 className="font-semibold">{text('What would you like to improve?', '下一轮想改善什么？')}</h3>
              <div className="mt-3 flex flex-wrap gap-3">
                <button className="rounded-lg bg-blue-600 px-4 py-2" onClick={()=>{
                  chooseNext('repeat');
                  onRestart();
                }}>{text('Repeat free','免费重练')}</button>
                <Link className="rounded-lg border border-blue-500 px-4 py-2" onClick={()=>chooseNext('compare_free',Date.now())} href="/tools/sensitivity-finder">{text('Check my sensitivity','免费对照灵敏度')}</Link>
                <Link className="py-2 text-sky-200 underline" onClick={()=>chooseNext('six_checks',Date.now())} href="/play/aim-assessment">{text('Find a weak skill','检测六项能力')}</Link>
              </div>
            </div>
            <NativeAdSlot slotId="training_result" />
          </>
        )}

        {/* Put the actionable next step before the detailed score breakdown. */}
        {result.trainingType === 'flicking' && firstShots && (
          <FirstShotMap shots={firstShots} clearPaths={clearPaths}
            profile={result.sensitivityProfile} mode={result.inputMode} engine={result.engineVersion} scoring={result.scoringVersion} zh={locale === 'zh'} evidence={result.aimEvidence}
            limit={result.config.targetLifetimeMs ?? 2000} factor={result.sensitivityFactor ?? 0}
            expired={result.expiredTargets ?? 0} onRepeat={onRestart} />
        )}

        <PersonalProgramPreview result={result} onRepeat={!routineAction ? onRestart : undefined} />

        {/* 评级 */}
        <div className="mb-6 rounded-lg border border-gray-800 bg-gray-950/60 p-5 text-center">
          <div className={`text-7xl font-black ${color}`}>{grade}</div>
          <div className="mt-1 text-sm font-semibold text-white">{text('Drill Grade', '训练评级')}: {locale === 'zh' ? ({ Elite: '顶尖', Strong: '优秀', Solid: '稳定', Developing: '进步中', Unstable: '不稳定', 'Needs work': '需要加强' }[band] ?? band) : band}</div>
          <p className="mx-auto mt-2 max-w-xl text-xs text-gray-400">{gradeReason}</p>
        </div>

        <div className="mb-6 rounded-lg border border-gray-800 bg-gray-950/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">{text('Why this grade?', '为什么是这个评级？')}</p>
              <p className="mt-1 text-xs text-gray-400">
                {text('S 95+, A 90-94, B 80-89, C 70-79, D 60-69, F below 60.', 'S 为 95 分以上，A 为 90–94，B 为 80–89，C 为 70–79，D 为 60–69，F 为 60 以下。')}
              </p>
            </div>
            <span className="rounded bg-gray-950 px-2 py-1 text-sm font-bold text-gray-200">
              {drillScore}/100
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {scoreMetrics.map((metric) => (
              <div key={metric.label} className="rounded-lg bg-gray-800/80 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-300">{metric.label}</span>
                  <span className="font-semibold text-white">{metric.score}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-700">
                  <div
                    className="h-full rounded-full bg-blue-400"
                    style={{ width: `${metric.score}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-gray-500">{metric.hint}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-lg border border-blue-400/35 bg-blue-500/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">{text('Coach verdict', 'Coach 本轮判断')}</p>
            <span className={`rounded px-2 py-1 text-xs font-semibold ${result.runValidity === 'valid' ? 'bg-green-500/15 text-green-300' : 'bg-yellow-500/15 text-yellow-200'}`}>
              {result.runValidity === 'valid' ? text('High-confidence run', '高可信训练') : text('Browser-practice confidence', '浏览器练习可信度')}
            </span>
          </div>
          {fixedPreset && <Link className="mt-3 block text-violet-200 underline" href="/play/flicking">
            {text('This test keeps difficulty fixed. Adjust it in the flick trainer.', '此测试固定难度。前往甩枪训练调整。')}
          </Link>}
          <h3 className="mt-3 text-xl font-black text-white">{coachHeadline}</h3>
          <p className="mt-2 text-sm leading-6 text-blue-100">{coachEvidence}</p>
          <div className="mt-4 rounded-lg bg-gray-950/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{text('One next action', '唯一下一步')}</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {suggestedChangeLabel ?? (coachDecision.stage === 'challenge-ceiling'
                ? text('Stay on Challenge and try to beat your comparable personal best.', '保持挑战档，继续突破同口径个人最佳。')
                : coachDecision.reason === 'low-confidence'
                ? text('Repeat this setup with raw or stable pointer-lock input before changing difficulty.', '保持当前设置，使用原始输入或稳定的指针锁定再练一次。')
                : text('Repeat this exact setup. Do not change multiple variables yet.', '使用完全相同的设置再练一次，暂时不要同时改变多个变量。'))}
            </p>
          </div>
          {!fixedPreset && coachDecision.suggestedConfig && coachSuggestionState === 'pending' && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  updateTrainingConfig({ ...result.config, ...coachDecision.suggestedConfig, difficultyLevel: 'custom' });
                  setCoachSuggestionState('applied');
                  trackEvent('coach_difficulty_change_apply', {
                    mode: result.trainingType,
                    comparison_runs: coachDecision.comparableRuns,
                    direction: coachDecision.stage === 'reduce' ? 'easier' : 'harder',
                    from_difficulty: result.config.difficultyLevel,
                  });
                }}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
              >
                {coachDecision.stage === 'reduce'
                  ? text('Apply this easier setting', '应用这项降难设置')
                  : text('Apply this harder setting', '应用这项更高难度设置')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoachSuggestionState('declined');
                  trackEvent('coach_difficulty_change_decline', {
                    mode: result.trainingType,
                    comparison_runs: coachDecision.comparableRuns,
                    direction: coachDecision.stage === 'reduce' ? 'easier' : 'harder',
                    from_difficulty: result.config.difficultyLevel,
                  });
                }}
                className="rounded-lg bg-gray-800 px-4 py-2.5 text-sm font-semibold text-gray-200 hover:bg-gray-700"
              >
                {text('Keep current setup', '保留当前设置')}
              </button>
            </div>
          )}
          {coachSuggestionState === 'applied' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="font-semibold text-green-300">{text('Applied for your next run. This will start a new comparison baseline.', '已应用到下一轮，并将建立新的比较基线。')}</p>
              <button
                type="button"
                onClick={() => {
                  updateTrainingConfig({
                    duration: result.config.duration,
                    targetSize: result.config.targetSize,
                    targetCount: result.config.targetCount,
                    movePattern: result.config.movePattern,
                    speed: result.config.speed,
                    targetDistance: result.config.targetDistance,
                    targetLifetimeMs: result.config.targetLifetimeMs,
                    difficultyLevel: result.config.difficultyLevel,
                  });
                  setCoachSuggestionState('reverted');
                  trackEvent('coach_difficulty_change_reverse', {
                    mode: result.trainingType,
                    comparison_runs: coachDecision.comparableRuns,
                    direction: coachDecision.stage === 'reduce' ? 'easier' : 'harder',
                    from_difficulty: result.config.difficultyLevel,
                  });
                }}
                className="rounded px-3 py-1.5 font-semibold text-blue-200 hover:bg-blue-500/10 hover:text-white"
              >
                {text('Undo change', '撤销调整')}
              </button>
            </div>
          )}
          {coachSuggestionState === 'declined' && <p className="mt-3 text-sm font-semibold text-gray-300">{text('Keeping your current setup for the next run.', '下一轮继续使用当前设置。')}</p>}
          {coachSuggestionState === 'reverted' && <p className="mt-3 text-sm font-semibold text-gray-300">{text('Change undone. Your current setup is restored.', '调整已撤销，当前设置已恢复。')}</p>}
        </div>

        <div className="mb-6">
          <BaselineSaveCard source="result_screen" onResume={!routineAction && !fixedPreset ? onRestart : undefined} resumeMode={result.trainingType} />
        </div>

        {/* AI 深度诊断：训练完才出现，点击才调 AI，一局仅一次（成本可控）。 */}
        <div className="mb-6 rounded-lg border border-blue-500/30 bg-blue-500/10 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
              {text('AI Aim Coach', 'AI 瞄准教练')}
            </p>
            {aiDiagnosis && (
              <span className="rounded bg-gray-950/70 px-2 py-1 text-xs font-semibold text-blue-200">
                {aiStatus === 'ready' ? 'AI' : 'Local coach'}
              </span>
            )}
          </div>

          {!aiDiagnosis && aiStatus !== 'loading' && (
            <>
              <p className="mt-2 text-sm text-gray-300">
                {text('Get an AI read on this run — what looked solid, your weakest signal, and what to drill next.', '让 AI 分析本轮哪些表现稳定、最弱的信号是什么，以及下一步应该练什么。')}
              </p>
              <button
                type="button"
                onClick={requestDeepDiagnosis}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                {text('Get AI deep analysis', '获取 AI 深度分析')}
              </button>
              <p className="mt-2 text-xs text-gray-500">{text('One initial analysis per run; signed-in users can follow up below.', '每轮可生成一次初始分析；登录后可在下方继续追问。')}</p>
            </>
          )}

          {aiStatus === 'loading' && (
            <p className="mt-3 text-sm text-blue-200">{text('Analyzing your run with AI…', 'AI 正在分析本轮训练…')}</p>
          )}

          {aiDiagnosis && (
            <div className="mt-3">
              <p className="mb-2 text-xs font-medium text-blue-300">
                {formatAnalysisScope(aiDiagnosis, locale, 1)}
              </p>
              <h3 className="text-lg font-bold text-white">{aiDiagnosis.headline}</h3>
              {aiDiagnosis.evidence && <p className="mt-2 text-sm font-medium text-blue-200">{aiDiagnosis.evidence}</p>}
              <p className="mt-2 text-sm text-gray-300">{aiDiagnosis.diagnosis}</p>
              <div className="mt-3 rounded-lg bg-gray-950/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  {text('Next drill', '下一项训练')}
                </p>
                <p className="mt-1 text-sm text-white">{aiDiagnosis.nextDrill}</p>
              </div>
              {aiDiagnosis.caution && (
                <p className="mt-3 text-xs text-gray-400">{aiDiagnosis.caution}</p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                {aiStatus === 'fallback'
                  ? text('AI was unavailable — a local coach analysis is shown.', 'AI 暂时不可用，当前显示本地教练分析。')
                  : text('Initial AI analysis complete. Continue with a follow-up below.', '初始 AI 分析已完成，可以在下方继续追问。')}
              </p>

              {aiStatus === 'ready' && (
                <AiCoachFollowUp
                  clientRunId={String(result.timestamp)}
                  training={aiCoachInput}
                  diagnosis={aiDiagnosis}
                />
              )}
              <AiCoachFeedback
                source="drill_ai_coach"
                diagnosisHeadline={aiDiagnosis.headline}
                diagnosisSource={aiDiagnosis.source}
                model={aiDiagnosis.model}
                context={{
                  trainingMode: result.trainingType,
                  weakMode: result.trainingType,
                  score: result.score,
                  accuracy: Number(result.accuracy.toFixed(1)),
                  inputMode: result.inputMode,
                  routineId: result.routineId,
                  localRuns: trainingHistory.length,
                }}
              />
            </div>
          )}
        </div>

        <div className="mb-6 rounded-lg border border-gray-700 bg-gray-900/70 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
            <p className="text-sm font-semibold text-white">{text('Mouse input confidence', '鼠标输入可信度')}</p>
              <p className="mt-1 text-xs text-gray-400">
                {result.inputMode === 'raw'
                  ? text('Raw mouse input was active for this run.', '本轮已启用原始鼠标输入。')
                  : result.inputMode === 'pointer-lock'
                  ? text('Pointer Lock was active, but raw input was not confirmed.', '本轮启用了指针锁定，但未确认原始输入。')
                  : text('Browser fallback was used; this run may not feel like CS2.', '本轮使用浏览器兼容输入，手感可能与 CS2 不同。')}
              </p>
            </div>
            <span
              className={`shrink-0 rounded px-2 py-1 text-xs font-semibold ${
                result.inputMode === 'raw'
                  ? 'bg-green-500/15 text-green-300'
                  : result.inputMode === 'pointer-lock'
                  ? 'bg-yellow-500/15 text-yellow-200'
                  : 'bg-red-500/15 text-red-200'
              }`}
            >
              {result.inputMode === 'raw'
                ? 'Raw'
                : result.inputMode === 'pointer-lock'
                ? 'Pointer Lock'
                : 'Fallback'}
            </span>
          </div>
          <div className="mt-3 text-xs text-gray-500">
            {text('Aim model', '瞄准模型')}: {result.aimEngine === 'angular' ? text('CS2-like angular', '类似 CS2 的角度模型') : text('cursor', '光标模型')} - {text('Browser calibration', '浏览器校准')}: {(result.calibrationMultiplier ?? 1).toFixed(2)}x
            {' '}- Sens: {settings.sensitivity.game.toUpperCase()} {settings.sensitivity.sensitivity} @ {settings.sensitivity.dpi} DPI ({cm360.toFixed(1)} cm/360)
          </div>
          <Link
            href="/settings"
            className="mt-4 inline-flex rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
          >
            {text('Open calibration helper', '打开灵敏度校准')}
          </Link>
        </div>

        {/* 主要数据 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-white">{result.score}</div>
            <div className="text-sm text-gray-400">{t('result_score')}</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-white">{result.accuracy.toFixed(1)}%</div>
            <div className="text-sm text-gray-400">{t('result_accuracy')}</div>
          </div>
        </div>

        {/* 详细数据 */}
        <div className="space-y-3 mb-8">
          {result.avgReactionTime > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">{t('result_avg_reaction')}</span>
              <span className="text-white font-medium">{result.avgReactionTime}ms</span>
            </div>
          )}
          {result.bestReactionTime > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">{t('result_best_reaction')}</span>
              <span className="text-green-400 font-medium">{result.bestReactionTime}ms</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">{t('result_hits')}</span>
            <span className="text-white font-medium">
              {result.hits}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">{t('result_duration')}</span>
            <span className="text-white font-medium">{result.duration}s</span>
          </div>
        </div>

        {routineAction && (
          <div className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-300">
              Warm-up routine
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">{routineAction.description}</h3>
            <p className="mt-2 text-sm text-gray-300">
              Keep the flow going while your hand is warm. The full summary comes after the last step.
            </p>
            <button
              type="button"
              onClick={routineAction.onClick}
              className="mt-4 w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-500"
            >
              {routineAction.label}
            </button>
          </div>
        )}

        {/* 留存实验：把一次训练变成下一次训练的入口。 */}
        {!hideRoutineRecommendation && (
          <div className="mb-6 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                  {t('routine_title')}
                </p>
                <h3 className="mt-1 text-lg font-bold text-white">{nextDrill.label}</h3>
              </div>
              <div className="rounded-lg bg-gray-950/60 px-3 py-2 text-right">
                <div className="text-xs text-gray-400">{t('routine_best_delta')}</div>
                <div
                  className={`text-sm font-bold ${
                    bestDelta === null
                      ? 'text-gray-300'
                      : bestDelta >= 0
                      ? 'text-green-400'
                      : 'text-orange-300'
                  }`}
                >
                  {bestDelta === null
                    ? t('routine_first_run')
                    : `${bestDelta >= 0 ? '+' : ''}${bestDelta}`}
                </div>
              </div>
            </div>
            <p className="mb-4 text-sm text-gray-300">{nextDrill.reason}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {nextDrill.isSameMode ? (
                <button
                  onClick={() => {
                    trackRoutineContinue();
                    onRestart();
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  {t('routine_continue')}
                </button>
              ) : (
                <Link
                  href={`/play/${nextDrill.type}`}
                  onClick={trackRoutineContinue}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  {t('routine_continue')}
                </Link>
              )}
              <Link
                href="/stats#seven-day-plan"
                onClick={() => {
                  trackStatsView();
                  trackEvent('training_plan_cta_click', {
                    source: 'result_screen',
                    mode: result.trainingType,
                    sessions_saved: trainingHistory.length,
                  });
                }}
                className="rounded-lg bg-gray-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-gray-600"
              >
                {text('View progress & 7-session plan', '查看进步与 7 次训练计划')}
              </Link>
            </div>
          </div>
        )}

        {/* 结果页微反馈：刚用完工具时收集真实手感。 */}
        <div className="mb-6 rounded-lg border border-gray-700 bg-gray-900/70 p-4">
          <div className="mb-3">
            <p className="text-sm font-semibold text-white">{t('quick_feedback_title')}</p>
            <p className="mt-1 text-xs text-gray-400">{t('quick_feedback_subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickFeedbackOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => { setQuickFeedback(option.value); setQuickStatus('idle'); }}
                disabled={quickStatus === 'sending'}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                  quickFeedback === option.value
                    ? 'border-green-500 bg-green-500/15 text-white'
                    : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-500'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <textarea
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            placeholder={t('quick_feedback_note')}
            rows={2}
            className="mt-3 w-full resize-none rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleQuickFeedback}
            disabled={!quickFeedback || quickStatus === 'sending' || quickStatus === 'success'}
            className="mt-3 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {quickStatus === 'sending' ? t('feedback_sending') : t('feedback_submit')}
          </button>
          {quickStatus === 'success' && (
            <p className="mt-2 text-xs text-green-400">{t('quick_feedback_thanks')}</p>
          )}
          {quickStatus === 'error' && (
            <p className="mt-2 text-xs text-red-400">{t('quick_feedback_error')}</p>
          )}
          {quickFeedback === 'aim_wrong' && (
            <div className="mt-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
              <p className="text-sm font-semibold text-yellow-100">Mouse feel needs calibration?</p>
              <p className="mt-1 text-xs text-gray-300">
                Your feedback was recorded. Next, check your CS2 sens, DPI, cm/360, and browser calibration multiplier.
              </p>
              <Link
                href="/settings"
                className="mt-3 inline-flex rounded-lg bg-yellow-500 px-4 py-2 text-sm font-bold text-gray-950 transition-colors hover:bg-yellow-400"
              >
                Calibrate sensitivity
              </Link>
            </div>
          )}
        </div>

        {trainingHistory.length >= 2 && (
          <div className="mb-6 rounded-lg border border-purple-500/30 bg-purple-500/10 p-4">
            <p className="text-sm font-semibold text-white">{t('retention_question_title')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {retentionOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => { setRetentionAnswer(option.value); setRetentionStatus('idle'); }}
                  disabled={retentionStatus === 'sending'}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    retentionAnswer === option.value
                      ? 'border-purple-400 bg-purple-500/20 text-white'
                      : 'border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRetentionFeedback}
              disabled={!retentionAnswer || retentionStatus === 'sending' || retentionStatus === 'success'}
              className="mt-3 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {retentionStatus === 'sending' ? t('feedback_sending') : t('feedback_submit')}
            </button>
            {retentionStatus === 'success' && (
              <p className="mt-2 text-xs text-green-400">{t('quick_feedback_thanks')}</p>
            )}
            {retentionStatus === 'error' && (
              <p className="mt-2 text-xs text-red-400">{t('quick_feedback_error')}</p>
            )}
            {(retentionAnswer === 'more_drills' || retentionAnswer === 'pro_routines') && (
              <div className="mt-4 rounded-lg bg-gray-950/60 p-4">
                <p className="text-sm font-semibold text-white">Try a role-based routine next</p>
                <p className="mt-1 text-xs text-gray-400">
                  We added guided routines for riflers, AWPers, and spray transfer practice.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <Link
                    href="/play/routines/rifle-entry"
                    className="rounded-lg bg-gray-800 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-gray-700"
                  >
                    Rifle entry
                  </Link>
                  <Link
                    href="/play/routines/awp-flick"
                    className="rounded-lg bg-gray-800 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-gray-700"
                  >
                    AWP flick
                  </Link>
                  <Link
                    href="/play/routines/spray-transfer"
                    className="rounded-lg bg-gray-800 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-gray-700"
                  >
                    Spray transfer
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 导流：刚练完瞄准的用户 → 抄 pro 设置/准星（已变现内容页）。
            放在结算屏 = 全训练页覆盖 + 每回合一次 + 自然停顿。 */}
        <div className="mb-6 rounded-lg border border-gray-700 bg-gray-700/30 p-4">
          <p className="mb-3 text-center text-sm font-medium text-gray-300">
            {t('result_cta_title')}
          </p>
          <div className="space-y-2">
            <Link
              href="/pro"
              onClick={() => trackContentCta('pro')}
              className="flex items-center justify-between rounded-lg bg-gray-700/60 px-4 py-2.5 text-sm text-white transition-colors hover:bg-gray-700"
            >
              <span>⭐ {t('result_cta_pro')}</span>
              <span className="text-blue-400">→</span>
            </Link>
            <Link
              href="/crosshairs"
              onClick={() => trackContentCta('crosshairs')}
              className="flex items-center justify-between rounded-lg bg-gray-700/60 px-4 py-2.5 text-sm text-white transition-colors hover:bg-gray-700"
            >
              <span>🎯 {t('result_cta_crosshair')}</span>
              <span className="text-blue-400">→</span>
            </Link>
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex gap-4">
          <button
            onClick={onBack}
            className="flex-1 py-3 px-6 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            {t('result_back')}
          </button>
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors font-medium"
          >
            {t('result_restart')}
          </button>
        </div>
      </div>
    </div>
  );
}
