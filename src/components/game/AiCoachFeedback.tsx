'use client';

// AI 诊断反馈：收集「这份诊断有没有用 + 你还想要哪个维度的分析」。
// 复用现有 feedback 管道（submitFeedback → /api/notify → Slack），几乎零新基础设施。
// 反馈不额外调 AI，可随便点，不受「一局一次」限制。
// 维度勾选 = 可统计的需求投票，票高者进下一版 / Pro 的可定制深度分析（B）。

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { buildFeedbackContext, submitFeedback, type FeedbackContext } from '@/lib/feedback';
import { useI18n } from '@/lib/i18n';

const ANALYSIS_DIMENSIONS = [
  { value: 'sensitivity', label: 'Sensitivity & cm/360' },
  { value: 'progress_trend', label: 'Progress vs past runs' },
  { value: 'reaction_benchmark', label: 'Reaction-time benchmark' },
  { value: 'drill_mix', label: 'Drill mix / balance' },
  { value: 'role_specific', label: 'Role-specific (rifler, AWPer…)' },
  { value: 'other', label: 'Something else' },
];

interface AiCoachFeedbackProps {
  source: string; // 'warmup_ai_coach' | 'drill_ai_coach'
  diagnosisHeadline?: string;
  diagnosisSource?: 'local' | 'ai';
  model?: string;
  context?: Partial<FeedbackContext>;
}

export default function AiCoachFeedback({
  source,
  diagnosisHeadline,
  diagnosisSource,
  model,
  context = {},
}: AiCoachFeedbackProps) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const zhDimensionLabels: Record<string, string> = {
    sensitivity: '灵敏度与 cm/360', progress_trend: '与历史训练的进步趋势',
    reaction_benchmark: '反应时间基准', drill_mix: '训练项目搭配',
    role_specific: '位置专项（步枪手、狙击手等）', other: '其他内容',
  };
  const [helpful, setHelpful] = useState<'up' | 'down' | null>(null);
  const [dims, setDims] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const toggleDim = (value: string) => {
    setDims((prev) => (prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]));
  };

  const vote = (value: 'up' | 'down') => {
    setHelpful(value);
    trackEvent('ai_coach_feedback_vote', { source, helpful: value });
  };

  const send = async () => {
    if (status === 'sending') return;
    setStatus('sending');

    const dimLabels = dims
      .map((d) => ANALYSIS_DIMENSIONS.find((x) => x.value === d)?.label ?? d)
      .join(', ');

    // 额外埋点：维度投票直接进 GA，方便看分布，不用去 Slack 数（数据做裁判）。
    trackEvent('ai_coach_analysis_request', {
      source,
      helpful: helpful ?? 'none',
      dimensions: dims.join(',') || 'none',
    });

    try {
      const ok = await submitFeedback({
        category: helpful === 'down' || dims.length > 0 ? 'missing_feature' : 'positive',
        message: [
          `AI coach rating: ${
            helpful === 'up' ? '👍 helpful' : helpful === 'down' ? '👎 not enough' : '(no vote)'
          }`,
          dimLabels ? `Wants analysis on: ${dimLabels}` : '',
          note.trim() ? `Note: ${note.trim()}` : '',
          diagnosisHeadline ? `On diagnosis: "${diagnosisHeadline}"` : '',
          `Diagnosis source: ${diagnosisSource ?? 'unknown'}${model ? ` (${model})` : ''}`,
        ]
          .filter(Boolean)
          .join('\n'),
        context: buildFeedbackContext(source, {
          ...context,
          selectedOption: dims.join(',') || helpful || undefined,
        }),
      });
      setStatus(ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <p className="mt-4 border-t border-gray-800 pt-3 text-xs text-green-400">
        {zh ? '谢谢，你的反馈会帮助我们改进 AI 教练。' : 'Thanks — this tells us what to add to the AI coach next.'}
      </p>
    );
  }

  const canSend = helpful !== null || dims.length > 0 || note.trim().length > 0;

  return (
    <div className="mt-4 border-t border-gray-800 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium text-gray-300">{zh ? '这份分析有帮助吗？' : 'Was this helpful?'}</span>
        <button
          type="button"
          onClick={() => vote('up')}
          className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${
            helpful === 'up'
              ? 'border-green-500 bg-green-500/15 text-green-200'
              : 'border-gray-700 text-gray-300 hover:border-gray-500'
          }`}
        >
          👍
        </button>
        <button
          type="button"
          onClick={() => vote('down')}
          className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${
            helpful === 'down'
              ? 'border-orange-500 bg-orange-500/15 text-orange-200'
              : 'border-gray-700 text-gray-300 hover:border-gray-500'
          }`}
        >
          👎
        </button>
      </div>

      <p className="mt-3 text-xs font-medium text-gray-300">
        {zh ? '还希望 AI 分析哪些内容？（帮助我们持续改进）' : 'Want the AI to analyze something else? (helps us improve it)'}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ANALYSIS_DIMENSIONS.map((dim) => (
          <button
            key={dim.value}
            type="button"
            onClick={() => toggleDim(dim.value)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              dims.includes(dim.value)
                ? 'border-blue-500 bg-blue-500/15 text-blue-200'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            {zh ? zhDimensionLabels[dim.value] : dim.label}
          </button>
        ))}
      </div>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={zh ? '你还希望 AI 告诉你什么？（选填）' : 'Anything specific you wish the AI told you? (optional)'}
        rows={2}
        className="mt-3 w-full resize-none rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
      />

      <button
        type="button"
        onClick={send}
        disabled={!canSend || status === 'sending'}
        className="mt-3 rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
      >
        {status === 'sending' ? (zh ? '正在发送…' : 'Sending…') : (zh ? '发送反馈' : 'Send feedback')}
      </button>
      {status === 'error' && (
        <p className="mt-2 text-xs text-red-400">{zh ? '暂时无法发送，请稍后再试。' : 'Could not send — try again in a moment.'}</p>
      )}
    </div>
  );
}
