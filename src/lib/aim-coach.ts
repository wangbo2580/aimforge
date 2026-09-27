import type { SensitivityProfile, TrainingResult } from '../types/game';
import { areTrainingRunsComparable } from './training-comparison.ts';

export type AimCoachHistorySource = 'current' | 'local' | 'cloud' | 'hybrid';

export interface AimCoachInput {
  locale?: 'en' | 'zh';
  routineId?: string;
  routineLabel?: string;
  results: TrainingResult[];
  summary: {
    avgAccuracy: number;
    avgScore: number;
    avgReaction: number;
    rawInputRuns: number;
    weakMode: string;
    weakModeLabel: string;
    recommendation: string;
  };
  localRuns?: number;
  streak?: number;
  history?: TrainingResult[];
  sensitivityHistory?: TrainingResult[];
  historySource?: AimCoachHistorySource;
  sensitivityProfile?: SensitivityProfile;
}

export interface AimCoachDiagnosis {
  source: 'local' | 'ai';
  headline: string;
  diagnosis: string;
  nextDrill: string;
  caution: string;
  confidence: 'high' | 'medium' | 'low';
  evidence?: string;
  model?: string;
  analysisRunCount?: number;
  historySource?: AimCoachHistorySource;
}

export interface AimCoachMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function formatAnalysisScope(diagnosis: Pick<AimCoachDiagnosis, 'analysisRunCount' | 'historySource'>, locale: 'en' | 'zh', currentRunFallback = 1) {
  const count = diagnosis.analysisRunCount ?? currentRunFallback;
  const source = diagnosis.historySource ?? (count > currentRunFallback ? 'local' : 'current');
  if (locale === 'zh') {
    const label = source === 'cloud' ? 'Pro 云端历史' : source === 'hybrid' ? 'Pro 云端与本地历史' : source === 'local' ? '本设备记录' : '仅本次训练';
    return `分析范围：${count} 轮（${label}）`;
  }
  const label = source === 'cloud' ? 'Pro cloud history' : source === 'hybrid' ? 'Pro cloud and device history' : source === 'local' ? 'this device' : 'current training only';
  return `Based on ${count} run${count === 1 ? '' : 's'} (${label})`;
}

export interface AimCoachFollowUpInput {
  clientRunId: string;
  locale: 'en' | 'zh';
  question: string;
  training: AimCoachInput;
  diagnosis: AimCoachDiagnosis;
}

export function shouldUseDeepCoach(question: string) {
  const normalized = question.toLowerCase();
  return [
    '7 day', '7-day', 'weekly', 'trend', 'compare', 'history', 'plan', 'schedule',
    'why did', 'root cause', 'sensitivity', '七天', '一周', '趋势', '对比', '历史',
    '计划', '安排', '为什么', '根因', '灵敏度',
  ].some((term) => normalized.includes(term));
}

function getAccuracyTrend(results: TrainingResult[], zh: boolean) {
  if (results.length < 2) return zh ? '目前只有一轮数据，暂时不能判断长期趋势' : 'There is only one run, so a longer-term trend cannot be judged yet';
  const first = results[0].accuracy;
  const last = results[results.length - 1].accuracy;
  if (last - first >= 5) return zh ? '近期可比训练的准确率整体上升' : 'accuracy improved across the recent comparable runs';
  if (first - last >= 5) return zh ? '近期可比训练的准确率整体下降' : 'accuracy declined across the recent comparable runs';
  return zh ? '近期可比训练的准确率相对稳定' : 'accuracy was relatively stable across the recent comparable runs';
}

export function buildLocalAimCoachDiagnosis(input: AimCoachInput): AimCoachDiagnosis {
  const { summary, results } = input;
  const zh = input.locale === 'zh';
  const lowInputConfidence = summary.rawInputRuns < Math.max(1, Math.ceil(results.length / 2));
  const isReliable = (run: TrainingResult) => run.runValidity === 'valid'
    && run.inputMode === 'raw' && run.duration > 0
    && Number.isFinite(run.accuracy) && run.accuracy >= 0 && run.accuracy <= 100;
  // History enrichment may include the current run. Count each observation once.
  const comparableResults = [...new Map([...(input.history ?? []), ...results]
    .filter(isReliable).map(run => [`${run.trainingType}:${run.timestamp}`, run])).values()]
    .sort((a, b) => a.timestamp - b.timestamp);
  const comparisonAnchor = [...results].reverse().find((result) => result.trainingType === summary.weakMode);
  const sameModeResults = comparisonAnchor
    ? comparableResults.filter((result) => areTrainingRunsComparable(result, comparisonAnchor))
    : [];
  const trend = getAccuracyTrend(sameModeResults, zh);
  const latest = results.at(-1);
  const unreliableCurrent = results.length === 0 || results.some(run => !isReliable(run));
  if (unreliableCurrent || sameModeResults.length < 2 || lowInputConfidence) {
    return {
      source: 'local', confidence: 'low', analysisRunCount: sameModeResults.length,
      historySource: input.historySource,
      headline: zh ? '先建立可信的训练基线' : 'Build a reliable baseline first',
      diagnosis: unreliableCurrent
        ? (zh ? '本次训练的有效性或输入条件不足，不能据此判断你的瞄准弱点。' : 'This run lacks reliable input or validity evidence. It cannot establish an aim weakness.')
        : (zh ? '同条件有效记录还不足两轮，暂时不能判断趋势或长期弱点。' : 'There are fewer than two reliable, matching runs. A trend or lasting weakness cannot be established yet.'),
      evidence: latest ? (zh ? `记录到 ${latest.hits} 次命中、${latest.misses} 次失误；这些是本轮观察，不是技能评级。` : `${latest.hits} hits and ${latest.misses} misses were recorded; these are observations, not a skill rating.`) : '',
      nextDrill: zh ? '先确认鼠标锁定与输入正常，保持本轮模式、时长和灵敏度再完成一轮；不要为追分改变难度。' : 'Check mouse lock and input, then repeat this drill with the same duration and sensitivity. Keep difficulty unchanged.',
      caution: zh ? '仅供浏览器训练参考，不推断 CS2 实战水平或最佳灵敏度。' : 'Browser practice only; this does not establish CS2 match skill or an optimal sensitivity.',
    };
  }
  const sensitivityContext = input.sensitivityProfile
    ? (zh
      ? `本轮灵敏度快照为 ${input.sensitivityProfile.sensitivity} @ ${input.sensitivityProfile.dpi} DPI（${input.sensitivityProfile.cm360} cm/360，浏览器校准 ${input.sensitivityProfile.calibrationMultiplier.toFixed(2)}x）。`
      : `This run used ${input.sensitivityProfile.sensitivity} @ ${input.sensitivityProfile.dpi} DPI (${input.sensitivityProfile.cm360} cm/360, ${input.sensitivityProfile.calibrationMultiplier.toFixed(2)}x browser calibration).`)
    : '';
  const evidence = latest
    ? (zh
      ? `本轮准确率 ${latest.accuracy.toFixed(1)}%，命中 ${latest.hits} 次，失误 ${latest.misses} 次。`
      : `This run recorded ${latest.accuracy.toFixed(1)}% accuracy, ${latest.hits} hits, and ${latest.misses} misses.`)
    : '';

  const weakModeCopy = zh
    ? summary.weakMode === 'tracking'
      ? { headline: '目前更值得关注持续跟枪控制', diagnosis: `现有数据中 Tracking 表现相对较弱，但${results.length < 2 ? '单轮结果不足以确认这是长期弱点' : '仍需结合后续训练确认是否稳定出现'}。`, nextDrill: '使用与本轮相同设置再完成一次 Tracking，先保持准星稳定接触目标，再追求分数。' }
      : summary.weakMode === 'flicking'
      ? { headline: '目前更值得关注甩枪落点稳定性', diagnosis: `现有数据中 Flicking 表现相对较弱，但${results.length < 2 ? '单轮结果不足以确认这是长期弱点' : '仍需结合后续训练确认是否稳定出现'}。`, nextDrill: '使用与本轮相同设置再完成一次 Flicking，先确认准星落稳再点击。' }
      : { headline: '目前先稳定点击准确率', diagnosis: `现有数据更适合先观察点击准确率和失误数量，${results.length < 2 ? '还不能据此判断点击节奏是长期弱点' : '再根据多轮变化判断是否需要加速'}。`, nextDrill: '使用与本轮相同设置再完成一次 Gridshot，优先减少失误，暂时不要提高难度。' }
    :
    summary.weakMode === 'tracking'
      ? {
          headline: 'Review your matching Tracking runs',
          diagnosis:
            'Compare on-target accuracy across these matching browser runs. These measurements do not diagnose spray transfers or match performance.',
          nextDrill: 'Repeat Tracking with the same speed and settings. Compare on-target accuracy before chasing score.',
        }
      : summary.weakMode === 'flicking'
      ? {
          headline: 'Review accuracy and pace together',
          diagnosis:
            'Compare accuracy alongside reaction time in matching Flicking runs. A faster score alone does not establish better control or explain the cause of misses.',
          nextDrill: 'Repeat Flicking once with accuracy-first pacing. Slow the first half down, then speed up only if accuracy stays above 80%.',
        }
      : {
          headline: 'Compare clean hits before adding speed',
          diagnosis:
            'Review accuracy and misses across matching Gridshot runs. These observations do not establish click rhythm as a lasting weakness.',
          nextDrill: 'Repeat Gridshot once with clean timing. Do not rush misses; make the next click deliberate.',
        };

  return {
    source: 'local',
    headline: weakModeCopy.headline,
    diagnosis: `${weakModeCopy.diagnosis} ${trend}${zh ? '。' : '.'}`,
    evidence,
    nextDrill: weakModeCopy.nextDrill,
    caution: `${lowInputConfidence
      ? (zh ? '本轮输入可信度有限，只能作为浏览器训练参考，不能等同于 CS2 实战手感。' : 'Input confidence was limited. Treat this as a browser practice result, not a precise CS2 hand-feel benchmark.')
      : (zh ? '本轮输入状态正常。建议保持当前灵敏度和训练设置，先积累可比较的数据。' : 'Input confidence looked acceptable. Keep the same sensitivity and settings while building comparable history.')} ${sensitivityContext}`.trim(),
    confidence: sameModeResults.length < 2 || lowInputConfidence ? 'low' : 'high',
    analysisRunCount: sameModeResults.length,
    historySource: input.historySource,
  };
}

export function buildAimCoachPrompt(input: AimCoachInput) {
  const compactResults = input.results.map((result) => ({
    mode: result.trainingType,
    step: result.routineStepName,
    score: result.score,
    accuracy: Number(result.accuracy.toFixed(1)),
    avgReactionTime: result.trainingType === 'flicking' ? result.avgReactionTime : null,
    hitsPerSecond: result.trainingType === 'gridshot' && result.duration > 0
      ? Number((result.hits / result.duration).toFixed(2))
      : null,
    clickMisses: result.clickMisses,
    expiredTargets: result.expiredTargets,
    activeSeconds: result.trainingType === 'tracking' ? Number(((result.totalActiveTime ?? 0) / 1000).toFixed(1)) : null,
    onTargetSeconds: result.trainingType === 'tracking' ? Number(((result.trackingTime ?? 0) / 1000).toFixed(1)) : null,
    hits: result.hits,
    misses: result.misses,
    duration: result.duration,
    config: result.config,
    sensitivityProfile: result.sensitivityProfile,
    inputMode: result.inputMode,
    aimEngine: result.aimEngine,
  }));
  const reliableHistory = [...new Map((input.history ?? [])
    .filter(result => result.runValidity === 'valid' && result.inputMode === 'raw'
      && !input.results.some(current => current.timestamp === result.timestamp && current.trainingType === result.trainingType)
      && input.results.some(current => areTrainingRunsComparable(result, current)))
    .map(result => [`${result.trainingType}:${result.timestamp}`, result])).values()]
    .sort((a, b) => a.timestamp - b.timestamp);
  const compactHistory = reliableHistory.map((result) => ({
    mode: result.trainingType,
    score: result.score,
    accuracy: Number(result.accuracy.toFixed(1)),
    avgReactionTime: result.trainingType === 'flicking' ? result.avgReactionTime : null,
    hitsPerSecond: result.trainingType === 'gridshot' && result.duration > 0 ? Number((result.hits / result.duration).toFixed(2)) : null,
    hits: result.hits,
    misses: result.misses,
    duration: result.duration,
    timestamp: result.timestamp,
    sensitivityProfile: result.sensitivityProfile,
  }));
  const compactSensitivityHistory = (input.sensitivityHistory ?? []).map((result) => ({
    mode: result.trainingType,
    accuracy: Number(result.accuracy.toFixed(1)),
    avgReactionTime: result.trainingType === 'flicking' ? result.avgReactionTime : null,
    hitsPerSecond: result.trainingType === 'gridshot' && result.duration > 0 ? Number((result.hits / result.duration).toFixed(2)) : null,
    duration: result.duration,
    timestamp: result.timestamp,
    config: result.config,
    inputMode: result.inputMode,
    aimEngine: result.aimEngine,
    engineVersion: result.engineVersion,
    scoringVersion: result.scoringVersion,
    runValidity: result.runValidity,
    sensitivityProfile: result.sensitivityProfile,
  }));

  return [
    'You are an AI warm-up coach for a browser-based CS2-style aim trainer.',
    'Give a concise, honest diagnosis based only on the provided drill data.',
    'Do not claim to know the user CS2 rank, match performance, recoil skill, game sense, or real in-game improvement.',
    'Mention input confidence if raw input was not active for most runs.',
    `Reply in ${input.locale === 'zh' ? 'Simplified Chinese' : 'English'}.`,
    'Cite concrete run metrics. With only one run, never declare a long-term weakness; state that more data is needed.',
    `Analysis scope: ${compactResults.length} current run(s) plus ${compactHistory.length} recent comparable ${input.historySource ?? 'local'} run(s). State the scope honestly and do not claim a trend beyond it.`,
    'Recommend only a drill that exists in the supplied results and only settings present in its config. Never invent a mode or setting.',
    'Use the supplied sensitivity profile only as the setting that produced these browser-training results. Never claim it is the player best CS2 sensitivity from a single routine. Recommend a sensitivity change only as a controlled ±5% comparison with otherwise identical settings.',
    'Sensitivity experiment history may contain a different sensitivity, but it is comparable only when mode, duration, target config, input mode, aim engine, engine version, and scoring version are identical and runValidity is valid. Do not infer across unmatched records.',
    'The next drill must be immediately executable in this product and should include one measurable target.',
    'Metric definitions: Gridshot speed is hits per second; do not use its target-age reaction time. Flicking speed uses average single-target reaction time. Tracking uses on-target accuracy, active seconds, and on-target seconds.',
    'Return strict JSON with keys: headline, evidence, diagnosis, nextDrill, caution, confidence.',
    'confidence must be high, medium, or low.',
    '',
    JSON.stringify(
      {
        routineId: input.routineId,
        routineLabel: input.routineLabel,
        summary: input.summary,
        localRuns: input.localRuns,
        streak: input.streak,
        results: compactResults,
        recentHistory: compactHistory,
        sensitivityExperimentHistory: compactSensitivityHistory,
        sensitivityProfile: input.sensitivityProfile,
        supportedCapabilities: {
          gridshot: ['duration', 'targetSize', 'targetCount'],
          tracking: ['duration', 'targetSize', 'movePattern', 'speed'],
          flicking: ['duration', 'targetSize', 'targetDistance'],
        },
      },
      null,
      2
    ),
  ].join('\n');
}

