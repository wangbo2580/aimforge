'use client';

import DiagnosisOffer from './DiagnosisOffer';
import { validSettings } from '@/lib/aim-check';
import NativeAdSlot from '@/components/ads/NativeAdSlot';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from '@/components/layout/Header';
import GameCanvas from '@/components/game/GameCanvas';
import SensitivityConfig from '@/components/game/SensitivityConfig';
import AiCoachFeedback from '@/components/game/AiCoachFeedback';
import AiCoachFollowUp from '@/components/game/AiCoachFollowUp';
import SensitivityCoachCard from '@/components/game/SensitivityCoachCard';
import BaselineSaveCard from '@/components/training/BaselineSaveCard';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import CheckoutPausedLabel from '@/components/billing/CheckoutPausedLabel';
import { buildResumeSetup } from '@/lib/resume-training';
import { trackEvent } from '@/lib/analytics';
import { AimCoachDiagnosis, AimCoachInput, buildLocalAimCoachDiagnosis, formatAnalysisScope } from '@/lib/aim-coach';
import { useI18n } from '@/lib/i18n';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';
import {
  CS2_WARMUP_ROUTINE_ID,
  getAdaptiveStepConfig,
  getDailyChallenge,
  getRoutineById,
  getRoutineDuration,
  getWarmupSummary,
  readWarmupProgress,
  recordWarmupCompletion,
  WarmupProgress,
} from '@/lib/training-routines';
import { useGameStore } from '@/store/game-store';
import { TrainingResult, TrainingType } from '@/types/game';
import { useEntitlements } from '@/lib/entitlements/context';
import {
  buildSensitivityProfile,
  buildSensitivityRunComparisons,
  buildSensitivityVariant,
  countComparableSensitivityRuns,
  type SensitivityTestDirection,
} from '@/lib/sensitivity-coach';
import type { SensitivityProfile } from '@/types/game';

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder === 0 ? `${minutes} min` : `${minutes}:${String(remainder).padStart(2, '0')}`;
}

function getInputBadge(result: TrainingResult) {
  if (result.inputMode === 'raw') {
    return {
      label: 'Raw input',
      detail: 'Best browser confidence for CS2-style mouse movement',
      className: 'border-green-500/30 bg-green-500/10 text-green-200',
    };
  }

  if (result.inputMode === 'pointer-lock') {
    return {
      label: 'Pointer lock',
      detail: 'Mouse was captured, but raw input was not confirmed',
      className: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-100',
    };
  }

  return {
    label: 'Fallback',
    detail: 'Browser cursor mode was used, so this run may feel less like CS2',
    className: 'border-red-500/30 bg-red-500/10 text-red-100',
  };
}

function getStepPerformanceLabel(result: TrainingResult) {
  if (result.accuracy >= 90 && result.misses <= Math.max(3, result.hits * 0.15)) return 'Clean run';
  if (result.accuracy >= 75) return 'Usable warm-up';
  return 'Needs another pass';
}

type CoachRole = 'rifler' | 'awper' | 'entry' | 'support';

const ROLE_OPTIONS: Array<{ id: CoachRole; label: string; description: string }> = [
  {
    id: 'rifler',
    label: 'Rifler',
    description: 'Balanced crosshair placement, tracking, and fast correction reps.',
  },
  {
    id: 'awper',
    label: 'AWPer',
    description: 'First-shot precision, flick reset, and calm hold-angle timing.',
  },
  {
    id: 'entry',
    label: 'Entry',
    description: 'Explosive target switching and wide-swing reaction routines.',
  },
  {
    id: 'support',
    label: 'Support',
    description: 'Stable spray control, trade spacing, and repeatable utility follow-ups.',
  },
];

function getModePlanLabel(mode: TrainingType) {
  switch (mode) {
    case 'tracking':
      return 'Smooth tracking control';
    case 'flicking':
      return 'Flick reset and first-shot precision';
    case 'gridshot':
    default:
      return 'Target acquisition and clean click rhythm';
  }
}

function buildProPlanPreview(weakMode: TrainingType, role: CoachRole) {
  const roleFocus: Record<CoachRole, string> = {
    rifler: 'rifle duels',
    awper: 'AWP opening picks',
    entry: 'entry pathing',
    support: 'trade support',
  };
  const weakFocus = getModePlanLabel(weakMode);

  return [
    {
      day: 'Day 1',
      title: `Fix today’s weakest signal: ${weakFocus}`,
      detail: `Repeat a 90-second check, then add one focused ${weakMode} block before queueing.`,
    },
    {
      day: 'Day 3',
      title: `Role routine for ${ROLE_OPTIONS.find((item) => item.id === role)?.label}`,
      detail: `Turn your warm-up into ${roleFocus[role]} reps instead of generic aim practice.`,
    },
    {
      day: 'Day 5',
      title: 'Compare against your saved baseline',
      detail: 'Use accuracy, score, and input confidence to decide whether to increase difficulty.',
    },
    {
      day: 'Day 7',
      title: 'Weekly report and next weak point',
      detail: 'Summarize progress, identify the next bottleneck, and choose a focus for next week.',
    },
  ];
}

interface WarmupClientProps {
  routineId?: string;
}

export default function WarmupClient({ routineId = CS2_WARMUP_ROUTINE_ID }: WarmupClientProps) {
  const { locale } = useI18n();
  const { isPro } = useEntitlements();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  const updateTrainingConfig = useGameStore((state) => state.updateTrainingConfig);
  const settings = useGameStore((state) => state.settings);
  const updateSettings = useGameStore((state) => state.updateSettings);
  const trainingHistory = useGameStore((state) => state.trainingHistory);
  const [activeIndex, setActiveIndex] = useState(0);
  const [results, setResults] = useState<TrainingResult[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [progress, setProgress] = useState<WarmupProgress>({
    completions: 0,
    streak: 0,
    lastCompletedDate: null,
  });
  const [showSettings, setShowSettings] = useState(false);
  const [aiDiagnosis, setAiDiagnosis] = useState<AimCoachDiagnosis | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'shared' | 'error'>('idle');
  const [stepReviewResult, setStepReviewResult] = useState<TrainingResult | null>(null);
  const [selectedRole, setSelectedRole] = useState<CoachRole>('rifler');
  const [pendingSensitivityProfile, setPendingSensitivityProfile] = useState<SensitivityProfile | null>(null);
  const resultsRef = useRef<TrainingResult[]>([]);
  const finishRecordedRef = useRef(false);
  const planPreviewTrackedRef = useRef(false);
  const aiRequestedRef = useRef(false);
  const sensitivityComparisonTrackedRef = useRef(false);

  const routine = useMemo(() => getRoutineById(routineId), [routineId]);
  const routineSteps = routine.steps;
  const activeStep = routineSteps[activeIndex];
  const adaptiveConfig = useMemo(
    () => getAdaptiveStepConfig(activeStep, results),
    [activeStep, results]
  );
  const totalDuration = getRoutineDuration(routineSteps);
  const isQuickRoutine = routine.id === 'cs2-90-second-quick-warmup';
  const summary = useMemo(() => getWarmupSummary(results), [results]);
  const dailyChallenge = useMemo(() => getDailyChallenge(), []);
  const proPlanPreview = useMemo(
    () => buildProPlanPreview(summary.weakMode, selectedRole),
    [selectedRole, summary.weakMode]
  );
  const sensitivityProfile = useMemo(
    () => buildSensitivityProfile(settings.sensitivity),
    [settings.sensitivity]
  );
  const coachSensitivityProfile = useMemo(
    () => results.at(-1)?.sensitivityProfile ?? sensitivityProfile,
    [results, sensitivityProfile]
  );
  const coachEvidenceRun = useMemo(
    () => [...results].reverse().find((result) => result.trainingType === summary.weakMode) ?? results.at(-1),
    [results, summary.weakMode]
  );
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setProgress(readWarmupProgress());
    }, 0);

    trackEvent('warmup_view', {
      routine_id: routine.id,
      total_duration: totalDuration,
    });

    return () => window.clearTimeout(timerId);
  }, [routine.id, totalDuration]);

  useEffect(() => {
    updateTrainingConfig({ ...adaptiveConfig, difficultyLevel: 'custom' });
    trackEvent('warmup_step_view', {
      routine_id: routine.id,
      step_id: activeStep.id,
      step_index: activeIndex + 1,
      mode: activeStep.type,
      adaptive_target_size: adaptiveConfig.targetSize,
      adaptive_speed: adaptiveConfig.speed,
      adaptive_distance: adaptiveConfig.targetDistance,
    });
  }, [activeIndex, activeStep, adaptiveConfig, routine.id, updateTrainingConfig]);

  const handleComplete = useCallback(
    (result: TrainingResult) => {
      const resultWithRoutine = {
        ...result,
        routineId: routine.id,
        routineStepId: activeStep.id,
        routineStepName: activeStep.name,
      };
      const nextResults = [
        ...resultsRef.current.filter((item) => item.routineStepId !== activeStep.id),
        resultWithRoutine,
      ];
      resultsRef.current = nextResults;
      setResults(nextResults);
      setStepReviewResult(resultWithRoutine);
      trackEvent('warmup_step_complete', {
        routine_id: routine.id,
        step_id: activeStep.id,
        step_index: activeIndex + 1,
        mode: activeStep.type,
        score: result.score,
        accuracy: Number(result.accuracy.toFixed(1)),
        input_mode: result.inputMode,
      });
    },
    [activeIndex, activeStep, routine.id]
  );

  const finishWarmup = useCallback(() => {
    setIsFinished(true);

    if (!finishRecordedRef.current) {
      finishRecordedRef.current = true;
      const nextProgress = recordWarmupCompletion();
      setProgress(nextProgress);

      const currentSummary = getWarmupSummary(resultsRef.current);
      const completedProfile = resultsRef.current.at(-1)?.sensitivityProfile ?? sensitivityProfile;
      setAiDiagnosis(
        buildLocalAimCoachDiagnosis({
          routineId: routine.id,
          routineLabel: routine.label,
          results: resultsRef.current,
          summary: currentSummary,
          localRuns: trainingHistory.length,
          streak: nextProgress.streak,
          sensitivityProfile: completedProfile,
        })
      );
      trackEvent('last_step_done', { routine_id: routine.id, flow_version: 4 });
      trackEvent('warmup_complete', {
        flow_version: 4,
        routine_id: routine.id,
        avg_accuracy: Number(currentSummary.avgAccuracy.toFixed(1)),
        avg_score: Math.round(currentSummary.avgScore),
        weak_mode: currentSummary.weakMode,
        raw_input_runs: currentSummary.rawInputRuns,
        streak: nextProgress.streak,
      });
    }
  }, [routine.id, routine.label, sensitivityProfile, trainingHistory.length]);

  // Keep the existing review/redo flow on full-length and role routines.
  useEffect(() => {
    if (!isQuickRoutine || isFinished || !stepReviewResult || activeIndex !== routineSteps.length - 1
      || results.length !== routineSteps.length || finishRecordedRef.current) return;
    finishWarmup();
  }, [activeIndex, finishWarmup, isFinished, isQuickRoutine, results.length, routine.id, routineSteps.length, stepReviewResult]);

  const visibilityRecorded = useRef(false);
  const resultPanel = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = resultPanel.current;
    if (!isFinished || !heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'center' });
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      record();
    }, { threshold: 0.5 });
    let visible = false;
    function record() {
      if (!visible || document.hidden || visibilityRecorded.current) return;
      visibilityRecorded.current = true;
      observer.disconnect();
      trackEvent('diagnosis_visible', { routine_id: routine.id, flow_version: 4 });
    }
    document.addEventListener('visibilitychange', record);
    observer.observe(heading);
    return () => {
      document.removeEventListener('visibilitychange', record);
      observer.disconnect();
    };
  }, [isFinished, routine.id]);

  const continueRoutine = useCallback(() => {
    setStepReviewResult(null);

    if (activeIndex >= routineSteps.length - 1) {
      finishWarmup();
      return;
    }

    setActiveIndex((index) => index + 1);
  }, [activeIndex, finishWarmup, routineSteps.length]);

  const repeatStep = useCallback(() => {
    setStepReviewResult(null);
    trackEvent('warmup_step_repeat', {
      routine_id: routine.id,
      step_id: activeStep.id,
      step_index: activeIndex + 1,
      mode: activeStep.type,
    });
  }, [activeIndex, activeStep, routine.id]);

  const restartWarmup = () => {
    resultsRef.current = [];
    finishRecordedRef.current = false;
    visibilityRecorded.current = false;
    planPreviewTrackedRef.current = false;
    aiRequestedRef.current = false;
    sensitivityComparisonTrackedRef.current = false;
    setResults([]);
    setIsFinished(false);
    setActiveIndex(0);
    setAiDiagnosis(null);
    setAiStatus('idle');
    setShareStatus('idle');
    setStepReviewResult(null);
    setPendingSensitivityProfile(null);
    trackEvent('warmup_restart', {
      routine_id: routine.id,
    });
  };

  const applySensitivityTest = useCallback((direction: SensitivityTestDirection) => {
    // Always branch from the setting that produced the completed run. This keeps
    // both buttons at a true +/-5% from the same baseline even after one variant
    // has already been selected.
    const baselineConfig = {
      ...settings.sensitivity,
      game: coachSensitivityProfile.game,
      sensitivity: coachSensitivityProfile.sensitivity,
      dpi: coachSensitivityProfile.dpi,
      cm360: coachSensitivityProfile.game === 'custom' ? coachSensitivityProfile.cm360 : settings.sensitivity.cm360,
      calibrationMultiplier: coachSensitivityProfile.calibrationMultiplier,
    };
    const nextConfig = buildSensitivityVariant(baselineConfig, direction);
    const nextProfile = buildSensitivityProfile(nextConfig);
    updateSettings({ sensitivity: nextConfig });
    setPendingSensitivityProfile(nextProfile);
    trackEvent('sensitivity_coach_variant_apply', {
      direction,
      previous_cm360: coachSensitivityProfile.cm360,
      next_cm360: nextProfile.cm360,
      previous_edpi: coachSensitivityProfile.edpi,
      next_edpi: nextProfile.edpi,
      weak_mode: summary.weakMode,
      source: 'warmup_complete',
    });
  }, [coachSensitivityProfile, settings.sensitivity, summary.weakMode, updateSettings]);

  useEffect(() => {
    if (!isFinished || results.length === 0) return;

    if (!planPreviewTrackedRef.current) {
      planPreviewTrackedRef.current = true;
      trackEvent('training_plan_preview_view', {
        routine_id: routine.id,
        weak_mode: summary.weakMode,
        selected_role: selectedRole,
        local_runs: trainingHistory.length,
      });
    }
  }, [isFinished, results.length, routine.id, selectedRole, summary.weakMode, trainingHistory.length]);

  const recentCoachHistory = useMemo(() => {
    const currentResultTimestamps = new Set(results.map((result) => result.timestamp));
    const relevantResultModes = new Set(results.map((result) => result.trainingType));
    return trainingHistory
      .filter((result) => relevantResultModes.has(result.trainingType) && !currentResultTimestamps.has(result.timestamp))
      .slice(0, 5)
      .reverse();
  }, [results, trainingHistory]);
  const comparableSensitivityRuns = useMemo(
    () => countComparableSensitivityRuns(results, recentCoachHistory),
    [recentCoachHistory, results]
  );
  const sensitivityComparisons = useMemo(
    () => buildSensitivityRunComparisons(results, recentCoachHistory),
    [recentCoachHistory, results]
  );

  useEffect(() => {
    if (!isFinished || sensitivityComparisons.length === 0 || sensitivityComparisonTrackedRef.current) return;
    sensitivityComparisonTrackedRef.current = true;
    trackEvent('warmup_sensitivity_history_match', {
      routine_id: routine.id,
      compared_modes: sensitivityComparisons.map((comparison) => comparison.mode).join(','),
      comparison_count: sensitivityComparisons.length,
      current_cm360: coachSensitivityProfile.cm360,
      current_edpi: coachSensitivityProfile.edpi,
    });
  }, [coachSensitivityProfile, isFinished, routine.id, sensitivityComparisons]);

  const requestDeepDiagnosis = useCallback(() => {
    if (aiRequestedRef.current) return; // 一局仅一次：点过即锁，换新一局（restart）才解锁
    aiRequestedRef.current = true;
    setAiStatus('loading');

    const input: AimCoachInput = {
      routineId: routine.id,
      routineLabel: routine.label,
      results,
      summary,
      localRuns: trainingHistory.length,
      streak: progress.streak,
      history: recentCoachHistory,
      sensitivityHistory: recentCoachHistory,
      historySource: 'local',
      sensitivityProfile: coachSensitivityProfile,
    };

    trackEvent('ai_coach_deep_click', {
      routine_id: routine.id,
      weak_mode: summary.weakMode,
      local_runs: trainingHistory.length,
      sensitivity_cm360: coachSensitivityProfile.cm360,
      sensitivity_edpi: coachSensitivityProfile.edpi,
    });

    fetch('/api/aim-coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, locale }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data?.diagnosis) {
          setAiDiagnosis(data.diagnosis);
          setAiStatus(data.usedFallback ? 'fallback' : 'ready');
          trackEvent('ai_coach_result', {
            routine_id: routine.id,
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
  }, [coachSensitivityProfile, locale, progress.streak, recentCoachHistory, results, routine.id, routine.label, summary, trainingHistory.length]);

  const handleRoleSelect = (role: CoachRole) => {
    setSelectedRole(role);
    trackEvent('training_plan_role_select', {
      routine_id: routine.id,
      weak_mode: summary.weakMode,
      selected_role: role,
      local_runs: trainingHistory.length,
    });
  };

  const sharePath = isQuickRoutine ? '/play/quick-warmup'
    : routine.id === 'rifle-entry-routine' ? '/play/routines/rifle-entry'
    : routine.id === 'awp-flick-routine' ? '/play/routines/awp-flick'
    : routine.id === 'spray-transfer-routine' ? '/play/routines/spray-transfer'
    : '/play/warmup';
  const handleShareSummary = async () => {
    setShareStatus('idle');
    const text = [
      `CS2 Practice ${routine.label}`,
      `Avg accuracy: ${summary.avgAccuracy.toFixed(1)}%`,
      `https://www.cs2practice.com${sharePath}`,
    ].join('\n');

    trackEvent('warmup_share_click', {
      routine_id: routine.id,
      weak_mode: summary.weakMode,
    });

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CS2 Practice warm-up',
          text,
        });
        setShareStatus('shared');
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setShareStatus('copied');
    } catch {
      setShareStatus('error');
    }
  };

  const downloadShareCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.fillStyle = '#020617';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#1d4ed8';
    context.fillRect(0, 0, canvas.width, 14);
    context.fillStyle = '#ffffff';
    context.font = '700 54px Arial';
    context.fillText('CS2 Practice Warm-up', 70, 110);
    context.font = '700 86px Arial';
    context.fillText(`${summary.avgAccuracy.toFixed(1)}%`, 70, 250);
    context.font = '400 30px Arial';
    context.fillStyle = '#94a3b8';
    context.fillText('Average accuracy', 78, 295);
    context.fillStyle = '#ffffff';
    context.font = '700 42px Arial';
    context.fillText(routine.label, 70, 390);
    context.font = '400 28px Arial';
    context.fillStyle = '#cbd5e1';
    context.fillText('Try the same routine with your own settings.', 70, 450, 1040);
    context.fillStyle = '#60a5fa';
    context.font = '700 26px Arial';
    context.fillText(`cs2practice.com${sharePath}`, 70, 565);

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'cs2practice-warmup-card.png';
    link.click();

    trackEvent('warmup_share_card_download', {
      routine_id: routine.id,
      weak_mode: summary.weakMode,
    });
  };

  if (isFinished) {
    const weakRun = [...results].reverse().find(run =>
      run.trainingType === summary.weakMode && run.runValidity === 'valid');
    const repeatSetup = weakRun ? buildResumeSetup(weakRun) : null;
    // Use the measured run, even if the player changed settings later.
    const profile = isQuickRoutine ? weakRun?.sensitivityProfile : coachSensitivityProfile;
    const readyProfile = profile?.game === 'cs2' && validSettings(profile.dpi, profile.sensitivity)
      ? profile : undefined;
    const selectProblem = (reason: string) => {
      trackEvent('problem_selected', { kind:'warmup', routine_id:routine.id, reason, flow_version:4 });
      if (reason === 'repeat') return;
      try {
        if (readyProfile) {
          const { dpi, sensitivity } = readyProfile;
          sessionStorage.setItem('cs2:trial', JSON.stringify({ dpi, sens:sensitivity, at:new Date().getTime() }));
        } else sessionStorage.removeItem('cs2:trial');
      } catch { /* The player can always enter their own settings. */ }
    }
    const focusMode = weakRun?.trainingType;
    const focusTarget = focusMode==='flicking'?'/tools/sensitivity-finder':'/play/aim-assessment';
    const repeatFocus = () => {
      selectProblem('repeat');
      if (repeatSetup) {
        updateSettings({ sensitivity: repeatSetup.sensitivity });
        updateTrainingConfig(repeatSetup.config);
      }
      trackEvent('warmup_focus_practice_click', {
        routine_id: routine.id,
        mode: summary.weakMode,
        restored_setup: Boolean(repeatSetup),
      });
    };
    return (
      <div className="min-h-screen bg-gray-950">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10">
          <div className="mb-8">
            <Link href="/play" className="text-sm text-gray-400 transition-colors hover:text-white">
              {text('Back to training', '返回训练')}
            </Link>
            <h1 ref={resultPanel} tabIndex={-1} className="mt-3 text-4xl font-black text-white">{text('Warm-up complete', '热身完成')}</h1>
            <p className="mt-3 max-w-2xl text-gray-400">
              {text('Check one signal, then repeat it or compare settings.', '查看本轮信号，选择复练或对照设置。')}
            </p>
            {isQuickRoutine&&weakRun&&focusMode&&<section className="mt-5 rounded-xl border border-sky-500/40 bg-sky-950/40 p-5">
              <h2 className="text-lg font-bold text-sky-100">{summary.weakModeLabel} · {weakRun.accuracy.toFixed(1)}%</h2>
              <p className="my-3 text-slate-200">{focusMode==='tracking'
                ?text('Check whether you lose contact on a direction change. Watch time on target in the fourth check.','变向时是否容易脱靶？重点看第四段在靶时间。')
                :(weakRun.clickMisses!=null&&weakRun.expiredTargets!=null?text((weakRun.clickMisses??0)+' missed clicks · '+(weakRun.expiredTargets??0)+' expired targets. ',(weakRun.clickMisses??0)+' 次点击落空，'+(weakRun.expiredTargets??0)+' 个目标超时。'):'')+
                 (focusMode==='flicking'?text('Compare first clicks at two settings before changing your sensitivity.','先比较两档首击表现，再决定要不要改灵敏度。'):text('Test switching and timing separately before adjusting speed.','分别检查切靶与点击时机，再决定是否调整节奏。'))}</p>
              <Link className="inline-block rounded-lg bg-sky-300 px-4 py-3 font-bold text-slate-950" href={focusTarget+'#quick-'+focusMode} onClick={()=>selectProblem('quick-'+focusMode)}>{focusMode==='flicking'?text('Free first-click comparison · 30s','免费首击对照 · 30 秒'):text('Free six-skill check · 2 min','免费六项检测 · 2 分钟')} →</Link>
              <Link onNavigate={repeatFocus} className="inline-block px-3 py-3 text-sky-100 underline" href={'/play/'+focusMode}>
                {text('Practice again', '免费复练')} · {summary.weakModeLabel}
              </Link>
              <p className="mt-3 text-sm text-slate-300">{readyProfile
                ? readyProfile.dpi+' DPI × '+readyProfile.sensitivity+' · '+text('Only your settings carry over. The next test starts with fresh targets.', '只带入设置，新测试重新采样。')
                : text('Check your DPI and CS2 sensitivity on the next screen.', '下一步请手动确认 DPI 和 CS2 灵敏度。')}</p>
              {readyProfile && <DiagnosisOffer source="warmup" entry={'quick-'+focusMode}
                dpi={readyProfile.dpi} sens={readyProfile.sensitivity} />}
              <details className="mt-4">
                <summary className="cursor-pointer text-sky-200">{text('My free practice plan for today','今天的免费练习安排')}</summary>
                <ol className="ml-5 mt-3 list-decimal space-y-3">
                  <li>{text('Keep this setup. Record your first score: ','保留原配置，记下起始准确率：')}{weakRun.accuracy.toFixed(1)}%</li>
                  <li><Link className="underline" target="_blank" rel="noopener" href={'/play/'+focusMode}>{text('Repeat your focus mode','重练本轮重点')} · {summary.weakModeLabel}</Link> — {focusMode==='tracking'?text('follow the first turn','盯紧第一次变向'):focusMode==='gridshot'?text('finish the click before switching','完成点击后再切换'):text('settle before firing','停稳后再点')}</li>
                  <li><Link className="underline" target="_blank" rel="noopener" href="/play/quick-warmup">{text('Repeat the same 90 seconds','同条件复测九十秒')}</Link>. {text('Compare the same mode, keeping input and pace steady.','保持输入方式和节奏，对比同一项目。')}</li>
                </ol>
                <Link className="mr-4 inline-block py-3 underline" onClick={()=>selectProblem(focusMode==='flicking'?'six_checks':'compare_free')}
                  href={focusMode==='flicking'?'/play/aim-assessment':'/tools/sensitivity-finder'}>
                  {focusMode==='flicking'?text('Check all six skills', '六项检测'):text('Compare two settings free','免费对照两档设置')}
                </Link>
                <Link className="mt-3 inline-block underline" target="_blank" rel="noopener" href="/upgrade#personal-program">{text('How to save a week of practice','了解如何保存一周计划')}</Link>
              </details>
              <Link className="ml-3 inline-block py-3 underline" href="/guides/diagnostic-example"  target="_blank" rel="noopener">{text('Preview a personal report','查看个人报告样例')}</Link>
            </section>}
            {!(isQuickRoutine && weakRun && focusMode) && <div className="mt-4 flex flex-wrap gap-3">
              <Link onNavigate={repeatFocus} href={`/play/${summary.weakMode}`} className="rounded-lg bg-blue-600 px-4 py-3 font-bold text-white">{text('Practice again', '免费复练')} · {summary.weakModeLabel}</Link>
              <Link onClick={()=>selectProblem('compare_free')} href="/tools/sensitivity-finder" className="rounded-lg border border-blue-500 px-4 py-3 text-blue-200">{text('Compare two settings free', '免费对照两档设置')}</Link>
              <Link onClick={()=>selectProblem('six_checks')} href="/play/aim-assessment" className="rounded-lg border border-gray-600 px-4 py-3">{text('Check all six skills', '六项检测')}</Link>
            </div>}
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-gray-800 p-5">
              <div className="text-sm text-gray-400">Avg accuracy</div>
              <div className="mt-2 text-3xl font-bold text-white">
                {summary.avgAccuracy.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-gray-800 p-5">
              <div className="text-sm text-gray-400">Avg score</div>
              <div className="mt-2 text-3xl font-bold text-white">
                {Math.round(summary.avgScore)}
              </div>
            </div>
            <div className="rounded-lg bg-gray-800 p-5">
              <div className="text-sm text-gray-400">{text('Weakest signal', '最弱信号')}</div>
              <div className="mt-2 text-2xl font-bold text-white">{summary.weakModeLabel}</div>
            </div>
            <div className="rounded-lg bg-gray-800 p-5">
              <div className="text-sm text-gray-400">{text('Warm-up streak', '连续热身')}</div>
              <div className="mt-2 text-3xl font-bold text-white">{progress.streak} day</div>
            </div>
          </div>

          <NativeAdSlot slotId="warmup_summary" />

          <div className="mt-6">
            <BaselineSaveCard source="warmup_complete" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                {text('AI Aim Coach', 'AI 瞄准教练')}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-white">
                  {aiDiagnosis?.headline ?? summary.recommendation}
                </h2>
                <span className="rounded bg-gray-950/70 px-2 py-1 text-xs font-semibold text-blue-200">
                  {aiStatus === 'ready'
                    ? 'AI'
                    : aiStatus === 'loading'
                    ? 'AI loading'
                    : 'Local coach'}
                </span>
              </div>
              {aiDiagnosis && (
                <p className="mt-3 text-xs font-medium text-blue-300">
                  {formatAnalysisScope(aiDiagnosis, locale, results.length)}
                </p>
              )}
              {aiDiagnosis?.evidence && <p className="mt-3 text-sm font-medium text-blue-200">{aiDiagnosis.evidence}</p>}
              <p className="mt-3 text-sm text-gray-300">
                {aiDiagnosis?.diagnosis ?? summary.recommendation}
              </p>
              <div className="mt-4 rounded-lg bg-gray-950/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  {text('Next drill', '下一项训练')}
                </p>
                <p className="mt-1 text-sm text-white">
                  {aiDiagnosis?.nextDrill ?? summary.recommendation}
                </p>
              </div>
              <p className="mt-3 text-xs text-gray-400">
                {aiDiagnosis?.caution ??
                  `Raw input was active in ${summary.rawInputRuns}/${results.length} steps.`}
              </p>

              <SensitivityCoachCard
                locale={locale}
                profile={coachSensitivityProfile}
                weakModeLabel={summary.weakModeLabel}
                accuracy={summary.avgAccuracy}
                comparableRunCount={comparableSensitivityRuns}
                comparisons={sensitivityComparisons}
                pendingProfile={pendingSensitivityProfile}
                onApplyVariant={applySensitivityTest}
                onStartComparison={restartWarmup}
              />

              {/* AI 深度诊断：训练完才出现，点击才调 AI，一局仅一次（成本可控）。 */}
              {aiStatus === 'idle' && (
                <>
                  <button
                    type="button"
                    onClick={requestDeepDiagnosis}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    🧠 Get AI deep analysis
                  </button>
                  <p className="mt-2 text-xs text-gray-500">{text('One initial analysis per run; signed-in users can follow up.', '每轮可生成一次初始分析；登录用户可以继续追问。')}</p>
                </>
              )}
              {aiStatus === 'loading' && (
                <p className="mt-5 text-sm text-blue-200">{text('Analyzing your run with AI…', 'AI 正在分析本轮训练…')}</p>
              )}
              {(aiStatus === 'ready' || aiStatus === 'fallback') && (
                <p className="mt-5 text-xs text-gray-500">
                  {aiStatus === 'ready'
                    ? text('Initial AI analysis complete. Continue with a follow-up below.', '初始 AI 分析已完成，可以在下方继续追问。')
                    : text('AI was unavailable — a local coach analysis is shown.', 'AI 暂时不可用，当前显示本地教练分析。')}
                </p>
              )}

              {aiDiagnosis && (
                <>
                  {aiStatus === 'ready' && (
                    <AiCoachFollowUp
                      clientRunId={`routine-${routine.id}-${results[results.length - 1]?.timestamp ?? 'completed'}`}
                      training={{ routineId: routine.id, routineLabel: routine.label, results, summary, localRuns: trainingHistory.length, streak: progress.streak, history: recentCoachHistory, sensitivityHistory: recentCoachHistory, historySource: 'local', sensitivityProfile: coachSensitivityProfile }}
                      diagnosis={aiDiagnosis}
                    />
                  )}
                  <AiCoachFeedback
                    source="warmup_ai_coach"
                    diagnosisHeadline={aiDiagnosis.headline}
                    diagnosisSource={aiDiagnosis.source}
                    model={aiDiagnosis.model}
                    context={{
                      trainingMode: summary.weakMode,
                      weakMode: summary.weakMode,
                      accuracy: Number(summary.avgAccuracy.toFixed(1)),
                      routineId: routine.id,
                      localRuns: trainingHistory.length,
                      inputMode: coachEvidenceRun?.inputMode,
                      aimEngine: coachEvidenceRun?.aimEngine,
                      targetSize: coachEvidenceRun?.config.targetSize,
                      targetCount: coachEvidenceRun?.config.targetCount,
                      movePattern: coachEvidenceRun?.config.movePattern,
                      speed: coachEvidenceRun?.config.speed,
                      targetDistance: coachEvidenceRun?.config.targetDistance,
                      targetLifetimeMs: coachEvidenceRun?.config.targetLifetimeMs,
                      difficultyLevel: coachEvidenceRun?.config.difficultyLevel,
                      runValidity: coachEvidenceRun?.runValidity,
                      comparisonKey: coachEvidenceRun?.comparisonKey ?? undefined,
                      sensitivityGame: coachSensitivityProfile.game,
                      sensitivity: coachSensitivityProfile.sensitivity,
                      dpi: coachSensitivityProfile.dpi,
                      edpi: coachSensitivityProfile.edpi,
                      cm360: coachSensitivityProfile.cm360,
                      calibrationMultiplier: coachSensitivityProfile.calibrationMultiplier,
                    }}
                  />
                </>
              )}
            </section>

            <section className="rounded-lg bg-gray-800 p-6">
              <p className="text-sm font-semibold text-white">{text('Routine progress', '训练流程进度')}</p>
              <div className="mt-4 space-y-3">
                {routineSteps.map((step) => {
                  const result = results.find((item) => item.routineStepId === step.id);
                  return (
                    <div key={step.id} className="flex items-center justify-between gap-4 text-sm">
                      <div>
                        <div className="font-medium text-white">{step.name}</div>
                        <div className="text-gray-500">{step.focus}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-white">{result?.score ?? '-'}</div>
                        <div className="text-gray-500">
                          {result ? `${result.accuracy.toFixed(1)}%` : '-'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="rounded-lg bg-gray-800 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-300">
                Daily challenge
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">{dailyChallenge.title}</h2>
              <p className="mt-2 text-sm text-gray-400">{dailyChallenge.description}</p>
              <div className="mt-4 rounded bg-gray-900 px-3 py-2 text-sm font-semibold text-white">
                {dailyChallenge.target}
              </div>
            </section>

            <section className="rounded-lg bg-gray-800 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-purple-300">
                Share card
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">Share today&apos;s warm-up</h2>
              <p className="mt-2 text-sm text-gray-400">
                {text('Only your routine, average accuracy and a link are shared. Your weak spots and coach notes stay private.', '只分享训练项目、平均准确率和链接，不包含弱项或教练建议。')}
              </p>
              <div className="mt-4 grid gap-2">
                <button
                  type="button"
                  onClick={handleShareSummary}
                  className="rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500"
                >
                  {shareStatus === 'shared' ? text('Shared', '已分享') : shareStatus === 'copied' ? text('Summary copied', '已复制') : text('Share / copy summary', '分享或复制结果')}
                </button>
                {shareStatus === 'error' && (
                  <p className="text-xs text-red-300">Could not copy the summary in this browser.</p>
                )}
                <button
                  type="button"
                  onClick={downloadShareCard}
                  className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
                >
                  Download score card
                </button>
              </div>
            </section>

            <section className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-yellow-300">
                {text('CS2 Practice Pro', 'CS2 Practice Pro')}
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">
                {text('Practice one skill. Retest it in a week.', '选一个专项练习，一周后按原条件复测')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-300">
                {text('Save three matching runs in one mode across two UTC dates to build a seven-day plan. You can collect your baseline for free.', '同一模式、相同设置，跨两个 UTC 日期保存三次有效训练后可生成七日计划。建立基线免费。')}
              </p>
              {isPro ? (
                <Link href="/account/program" className="mt-4 block rounded-lg bg-yellow-500 px-4 py-3 text-center font-bold text-gray-950 hover:bg-yellow-400">
                  {text('Open my training plan', '查看我的训练计划')}
                </Link>
              ) : (
                <UpgradeLink
                  href="/upgrade#personal-program"
                  source="warmup_complete_card"
                  variant="program_priced_v2"
                  trackingParams={{ routine_id: routine.id, weak_mode: summary.weakMode }}
                  className="mt-4 block rounded-lg bg-yellow-500 px-4 py-3 text-center font-bold text-gray-950 hover:bg-yellow-400"
                >
                  <CheckoutPausedLabel label={text('View Pro plans · $4.99/mo or $39.99/yr', '查看 Pro 方案 · 每月 $4.99 或每年 $39.99')} />
                </UpgradeLink>
              )}
              <Link href={`/play/${summary.weakMode}`} onNavigate={repeatFocus} className="mt-3 block rounded-lg border border-yellow-400/60 px-3 py-3 text-center text-sm font-semibold text-yellow-200 hover:bg-yellow-400/10">
                {repeatSetup
                  ? text(`Repeat ${summary.weakModeLabel} free · ${repeatSetup.config.duration}s`, `免费复练 ${summary.weakModeLabel} · ${repeatSetup.config.duration} 秒`)
                  : text(`Practice ${summary.weakModeLabel} free`, `免费练习 ${summary.weakModeLabel}`)}
              </Link>
              {repeatSetup && <p className="mt-2 text-xs text-gray-300">
                {text('Restores this drill’s difficulty and sensitivity. Use the same mouse DPI and input mode for a fair comparison.', '恢复本轮难度和灵敏度。请使用相同鼠标 DPI 和输入方式复测。')}
              </p>}
            </section>
          </div>

          <section className="mt-6 rounded-2xl border border-yellow-500/30 bg-gray-900 p-6">
            <h2 className="text-2xl font-black text-white">
              {text('Sample week', '一周训练示例')} · {summary.weakModeLabel}
            </h2>
            <p className="mt-2 text-sm text-gray-300">
              {text('Pick a role to explore example drills. Your saved plan uses your own matching runs.', '选择角色查看练习示例。实际保存的训练方案以你的同条件成绩为准。')}
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ROLE_OPTIONS.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSelect(role.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    selectedRole === role.id
                      ? 'border-yellow-400 bg-yellow-500/10'
                      : 'border-gray-700 bg-gray-950/50 hover:border-gray-500'
                  }`}
                >
                  <div className="font-bold text-white">{role.label}</div>
                  <p className="mt-1 text-xs leading-5 text-gray-400">{role.description}</p>
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-3">
              {proPlanPreview.map((item) => (
                <div key={item.day} className="rounded-xl border border-gray-800 bg-gray-950/60 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                    <div className="shrink-0 rounded-full bg-yellow-500/15 px-3 py-1 text-xs font-black text-yellow-200">
                      {item.day}
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm text-gray-400">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-gray-300">
              {CHECKOUT_DISABLED
                ? text(
                  'Planned Pro is $4.99/month or $39.99/year and includes unlimited text-only AI Coach follow-ups, automatic deep analysis, synced history, weekly reports, personal plans, and an ad-free site. Paid checkout is temporarily unavailable while payment integration is in progress.',
                  '计划中的 Pro 为每月 $4.99 或每年 $39.99，包含不限次数的纯文本 AI Coach 追问、自动深度分析、云端同步历史、每周报告、个性化计划和无广告站点。支付接入进行中，付费结账暂时不可用。',
                )
                : text(
                  'Pro is $4.99/month or $39.99/year and includes unlimited text-only AI Coach follow-ups, automatic deep analysis, synced history, weekly reports, personal plans, and an ad-free site. Secure checkout by Creem; cancel anytime from Account.',
                  'Pro 为每月 $4.99 或每年 $39.99，包含不限次数的纯文本 AI Coach 追问、自动深度分析、云端同步历史、每周报告、个性化计划和无广告站点。由 Creem 安全结账，可随时在账号页取消。',
                )}
            </div>
          </section>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={restartWarmup}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Run warm-up again
            </button>
            <Link
              href="/stats"
              className="rounded-lg bg-gray-800 px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-gray-700"
            >
              View saved progress
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-950">
      <div className="flex h-full flex-col">
        <header className="border-b border-gray-800 bg-gray-900">
          <div className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
            <div>
              <Link href="/play" className="text-sm text-gray-400 transition-colors hover:text-white">
                Back
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold text-white">{routine.label}</h1>
                <span className="rounded bg-blue-500/15 px-2 py-1 text-xs font-semibold text-blue-200">
                  Step {activeIndex + 1}/{routineSteps.length}
                </span>
                <span className="text-sm text-gray-400">{formatDuration(totalDuration)}</span>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {isQuickRoutine
                  ? 'Three 30-second checks. Complete all three to unlock your AI weak-point diagnosis.'
                  : 'One guided routine. Complete all three steps for today’s diagnosis and streak.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSettings((value) => !value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                showSettings
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {showSettings ? 'Hide settings' : 'Show settings'}
            </button>
          </div>
          <div className="grid border-t border-gray-800 md:grid-cols-3">
            {routineSteps.map((step, index) => (
              <div
                key={step.id}
                className={`border-b-2 px-4 py-3 ${
                  index === activeIndex
                    ? 'border-blue-400 bg-blue-500/10'
                    : index < activeIndex
                    ? 'border-green-400 bg-green-500/5'
                    : 'border-transparent bg-gray-900'
                }`}
              >
              <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-white">{step.name}</div>
                  <div className="text-xs text-gray-400">{formatDuration(step.duration)}</div>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {index === activeIndex ? step.reason : step.focus}
                </div>
              </div>
            ))}
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <main className="relative flex-1 overflow-hidden">
            {stepReviewResult ? (
              <div className="flex h-full items-center justify-center overflow-y-auto bg-gray-950 px-4 py-8">
                <section className="w-full max-w-4xl rounded-lg border border-gray-800 bg-gray-900 p-5 shadow-2xl md:p-7">
                  <div className="flex flex-col gap-4 border-b border-gray-800 pb-5 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                        Step {activeIndex + 1}/{routineSteps.length} complete
                      </p>
                      <h2 className="mt-2 text-3xl font-black text-white">{activeStep.name}</h2>
                      <p className="mt-2 max-w-2xl text-sm text-gray-400">{activeStep.type === 'tracking' ? text('Hold the left mouse button while following the target.', '跟随目标时请一直按住鼠标左键。') : activeStep.reason}</p>
                    </div>
                    <div className="rounded-lg bg-gray-950 px-4 py-3 text-left md:text-right">
                      <div className="text-xs text-gray-500">Result</div>
                      <div className="mt-1 text-xl font-bold text-white">
                        {getStepPerformanceLabel(stepReviewResult)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-4">
                    <div className="rounded-lg bg-gray-800 p-4">
                      <div className="text-xs text-gray-500">Score</div>
                      <div className="mt-2 text-3xl font-black text-white">{stepReviewResult.score}</div>
                    </div>
                    <div className="rounded-lg bg-gray-800 p-4">
                      <div className="text-xs text-gray-500">Accuracy</div>
                      <div className="mt-2 text-3xl font-black text-white">
                        {stepReviewResult.accuracy.toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-800 p-4">
                      <div className="text-xs text-gray-500">Misses</div>
                      <div className="mt-2 text-3xl font-black text-white">{stepReviewResult.misses}</div>
                    </div>
                    <div className="rounded-lg bg-gray-800 p-4">
                      <div className="text-xs text-gray-500">
                        {stepReviewResult.avgReactionTime > 0 ? 'Avg reaction' : 'Hits'}
                      </div>
                      <div className="mt-2 text-3xl font-black text-white">
                        {stepReviewResult.avgReactionTime > 0
                          ? `${stepReviewResult.avgReactionTime}ms`
                          : stepReviewResult.hits}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
                    {(() => {
                      const inputBadge = getInputBadge(stepReviewResult);
                      return (
                        <div className={`rounded-lg border p-4 ${inputBadge.className}`}>
                          <p className="text-sm font-bold">{inputBadge.label}</p>
                          <p className="mt-1 text-sm opacity-85">{inputBadge.detail}</p>
                        </div>
                      );
                    })()}

                    <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 p-4">
                      <p className="text-sm font-bold text-blue-200">
                        {activeIndex >= routineSteps.length - 1
                          ? 'Ready for your complete diagnosis'
                          : `Next: ${routineSteps[activeIndex + 1].name}`}
                      </p>
                      <p className="mt-1 text-sm text-gray-300">
                        {activeIndex >= routineSteps.length - 1
                          ? 'Finish the routine to get the AI Coach summary, weakest signal, and next drill.'
                          : routineSteps[activeIndex + 1].type === 'tracking'
                          ? text('Hold the left mouse button while following the target.', '跟随目标时请一直按住鼠标左键。')
                          : routineSteps[activeIndex + 1].reason}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={repeatStep}
                      className="rounded-lg bg-gray-800 px-5 py-3 text-sm font-semibold text-gray-200 transition-colors hover:bg-gray-700"
                    >
                      Repeat this step
                    </button>
                    <button
                      type="button"
                      onClick={continueRoutine}
                      className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-500"
                    >
                      {activeIndex >= routineSteps.length - 1
                        ? 'Show complete diagnosis'
                        : `Continue to ${routineSteps[activeIndex + 1].shortName}`}
                    </button>
                  </div>
                </section>
              </div>
            ) : (
              <GameCanvas
                key={activeStep.id}
                trainingType={activeStep.type}
                onComplete={handleComplete}
                renderResultScreen={false}
                routineContext={{
                  routineId: routine.id,
                  stepId: activeStep.id,
                  stepName: activeStep.name,
                  label:
                    activeIndex >= routineSteps.length - 1
                      ? 'Show complete warm-up diagnosis'
                      : `Next: ${routineSteps[activeIndex + 1].name}`,
                  isLastStep: activeIndex >= routineSteps.length - 1,
                  onContinue: continueRoutine,
                }}
              />
            )}
          </main>

          {showSettings && (
            <aside className="w-80 overflow-y-auto border-l border-gray-800 bg-gray-900 p-4">
              <SensitivityConfig />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
