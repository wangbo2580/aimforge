'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

interface PlanDay { day: number; focus: string; drills: string }
interface ModeStat { runs: number; avgAccuracy: number; bestScore: number }
interface Content { source: 'local' | 'ai'; summary: string; weakFocus: string; nextWeekPlan: PlanDay[]; model?: string }
interface Metrics { weekStart: string; weekEnd: string; totalRuns: number; activeDays: number; overallAvgAccuracy: number; bestAccuracy: number; firstAccuracy: number | null; latestAccuracy: number | null; accuracyDelta: number | null; byMode: Record<string, ModeStat>; weakestMode: string | null; accuracyTrend: 'up' | 'down' | 'flat' | 'insufficient'; comparisonRunCount?: number }
interface ApiResponse { notEnough?: boolean; needed?: number; reason?: 'volume' | 'comparable'; cached?: boolean; metrics?: Metrics; content?: Content; error?: string }

export default function ReportClient() {
  const { locale } = useI18n();
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const zh = locale === 'zh';
  const text = (en: string, chinese: string) => zh ? chinese : en;

  useEffect(() => {
    let active = true;
    fetch(`/api/weekly-report?locale=${locale}`)
      .then((response) => response.json())
      .then((result) => { if (active) { setData(result); setLoading(false); } })
      .catch(() => { if (active) { setData({ error: 'failed' }); setLoading(false); } });
    return () => { active = false; };
  }, [locale]);

  if (loading) return <div className="text-gray-400">{text('Generating your weekly report…', '正在生成你的每周训练报告…')}</div>;
  if (data?.error) return <div className="text-gray-400">{text('Could not load your report right now. Please try again later.', '暂时无法加载报告，请稍后再试。')}</div>;
  if (data?.notEnough) return <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 text-center">
    <p className="text-gray-300">{data.reason === 'comparable'
      ? text('Repeat the same drill with the same settings and input mode once more to unlock an honest comparison.', '请使用相同设置和相同输入模式，再完成一次同类训练，以解锁可信的同口径对比。')
      : text(`Complete at least ${data.needed ?? 3} training runs this week to unlock your report.`, `本周至少完成 ${data.needed ?? 3} 次训练后，即可生成有意义的周报。`)}</p>
    <Link href="/play/warmup" className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500">{text('Start a warm-up', '开始热身')}</Link>
  </div>;

  const { metrics, content } = data ?? {};
  if (!metrics || !content) return <div className="text-gray-400">{text('No report available yet.', '暂时没有可用报告。')}</div>;
  const modeNames: Record<string, string> = zh ? { gridshot: 'Gridshot 点击', tracking: 'Tracking 跟枪', flicking: 'Flicking 甩枪' } : { gridshot: 'Gridshot', tracking: 'Tracking', flicking: 'Flicking' };
  const trend = metrics.accuracyTrend === 'up' ? text('Improving', '上升') : metrics.accuracyTrend === 'down' ? text('Needs recovery', '需要恢复') : metrics.accuracyTrend === 'flat' ? text('Stable', '稳定') : text('More data needed', '需要更多数据');

  return <div className="space-y-6">
    <Link href="/account/program" className="block rounded-xl border border-blue-500/40 bg-blue-500/10 p-4 font-semibold text-blue-300">{text('Open your executable personal training program →', '打开可执行的个性化训练计划 →')}</Link>
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">{text('Pro performance review', 'Pro 训练复盘')}</p>
      <h1 className="mt-2 text-3xl font-black text-white">{text('Your weekly improvement report', '你的每周进步报告')}</h1>
      <p className="mt-2 text-sm text-gray-400">{metrics.weekStart} → {metrics.weekEnd} · {data?.cached ? text('Saved report', '已保存报告') : text('Fresh analysis', '最新分析')}</p>
    </div>

    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4"><p className="text-xs text-gray-400">{text('Training volume', '训练量')}</p><p className="mt-2 text-2xl font-bold text-white">{metrics.totalRuns}</p><p className="text-xs text-gray-500">{text(`${metrics.activeDays} active day(s)`, `覆盖 ${metrics.activeDays} 天`)}</p></div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4"><p className="text-xs text-gray-400">{text('Comparable accuracy', '同口径平均准确率')}</p><p className="mt-2 text-2xl font-bold text-white">{metrics.overallAvgAccuracy}%</p><p className="text-xs text-gray-500">{text(`${metrics.comparisonRunCount ?? 0} runs with matching settings`, `${metrics.comparisonRunCount ?? 0} 次设置一致的训练`)}</p></div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4"><p className="text-xs text-gray-400">{text('Accuracy trend', '准确率趋势')}</p><p className="mt-2 text-2xl font-bold text-blue-300">{trend}</p><p className="text-xs text-gray-500">{text('First half vs second half', '前半周与后半周对比')}</p></div>
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4"><p className="text-xs text-gray-400">{text('Best accuracy', '本周最佳准确率')}</p><p className="mt-2 text-2xl font-bold text-green-300">{metrics.bestAccuracy}%</p><p className="text-xs text-gray-500">{metrics.accuracyDelta === null ? text('More runs needed', '需要更多训练记录') : text(`${metrics.accuracyDelta >= 0 ? '+' : ''}${metrics.accuracyDelta}% first to latest`, `首轮到最新 ${metrics.accuracyDelta >= 0 ? '+' : ''}${metrics.accuracyDelta}%`)}</p></div>
    </section>

    <section className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-5">
      <h2 className="text-lg font-bold text-white">{text('What changed and what matters', '本周发生了什么，为什么重要')}</h2>
      <p className="mt-3 leading-7 text-gray-200">{content.summary}</p>
      <div className="mt-4 rounded-lg bg-gray-950/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-yellow-300">{text('Priority weakness', '优先弱项')}</p><p className="mt-2 text-gray-200">{content.weakFocus}</p></div>
    </section>

    <section className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h2 className="text-lg font-semibold text-white">{text('Performance by drill', '各训练模式表现')}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{Object.entries(metrics.byMode).map(([mode, stat]) => <div key={mode} className={`rounded-lg border p-4 ${metrics.weakestMode === mode ? 'border-yellow-500/40 bg-yellow-500/10' : 'border-gray-700 bg-gray-800/60'}`}><p className="font-semibold text-white">{modeNames[mode] ?? mode}</p>{stat.runs > 0 ? <><p className="mt-2 text-sm text-gray-300">{stat.avgAccuracy}% · {stat.runs} {text('comparable runs', '次同口径训练')}</p><p className="text-xs text-gray-500">{text('Best score', '最高分')} {stat.bestScore}</p></> : <p className="mt-2 text-sm text-gray-500">{text('No comparable runs yet', '暂无同口径训练')}</p>}</div>)}</div>
    </section>

    <section className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h2 className="mb-4 text-lg font-semibold text-white">{text('Your next 7 days', '接下来 7 天怎么练')}</h2>
      <div className="space-y-2">{content.nextWeekPlan.map((day) => <div key={day.day} className="flex gap-4 rounded-lg bg-gray-800/50 p-3"><div className="w-14 shrink-0 text-sm font-semibold text-blue-300">{text(`Day ${day.day}`, `第 ${day.day} 天`)}</div><div><div className="text-sm font-medium text-white">{day.focus}</div><div className="mt-1 text-sm text-gray-400">{day.drills}</div></div></div>)}</div>
    </section>

    <section className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-5"><h2 className="font-bold text-white">{text('Need to adjust the plan?', '计划不适合你？继续问教练')}</h2><p className="mt-2 text-sm text-gray-300">{text('Complete your next run and ask AI Coach why a metric changed or how to adjust tomorrow’s drill. Pro follow-ups are unlimited.', '完成下一次训练后，可以继续追问指标为什么变化，或者让 AI 教练调整明天的安排。Pro 追问不限次数。')}</p><Link href="/play/warmup" className="mt-4 inline-flex rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500">{text('Train and ask AI Coach', '训练并追问 AI 教练')}</Link></section>

    <div className="text-right text-xs text-gray-600">{content.source === 'ai' ? text('Generated by AI Coach', '由 AI Coach 生成') : text('Rule-based fallback report', '规则生成的备用报告')}</div>
  </div>;
}
