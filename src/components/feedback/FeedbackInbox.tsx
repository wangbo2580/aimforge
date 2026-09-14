'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type FeedbackItem = {
  id: string;
  category: string;
  message: string | null;
  email: string | null;
  status: string;
  createdAt: string;
  sentiment: number | null;
  reason: string | null;
  followUpConsent: boolean;
  followUpStatus: string;
  usageFrequency: string | null;
  valueSignal: string | null;
  source: string;
  pagePath: string;
  plan: string | null;
  context: Record<string, unknown>;
};

const STATUS_OPTIONS = ['new', 'reviewed', 'planned', 'shipped', 'declined', 'resolved', 'closed'] as const;
const STATUS_LABELS: Record<string, string> = { new: '新反馈', reviewed: '已查看', planned: '已规划', shipped: '已上线', declined: '暂不做', resolved: '已解决', closed: '已关闭' };
const CATEGORY_LABELS: Record<string, string> = {
  missing_feature: '功能建议', service_request: '服务建议', bug: '故障', aim_feels_off: '瞄准体验',
  lag_or_controls: '延迟与控制', stats_confusing: '数据难懂', data_issue: '数据问题', positive: '正向反馈', other: '其他',
};
const FILTERS = [
  ['all', '全部'], ['new', '新反馈'], ['ideas', '功能建议'], ['services', '服务建议'], ['problems', '问题反馈'], ['maps', '地图测试'],
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function matchesFilter(item: FeedbackItem, filter: string) {
  if (filter === 'maps') return item.source === 'map_lab';
  if (filter === 'new') return item.status === 'new';
  if (filter === 'ideas') return item.category === 'missing_feature';
  if (filter === 'services') return item.category === 'service_request';
  if (filter === 'problems') return !['missing_feature', 'service_request', 'positive'].includes(item.category);
  return true;
}

export default function FeedbackInbox() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [authStatus, setAuthStatus] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const isPreview = new URLSearchParams(window.location.search).get('preview') === '1';
    fetch(`/api/admin/feedback${isPreview ? '?preview=1' : ''}`, { cache: 'no-store' })
      .then(async (response) => {
        const body = await response.json() as { items?: FeedbackItem[]; error?: string; preview?: boolean };
        if (!response.ok) { setAuthStatus(response.status); throw new Error(body.error || '加载失败'); }
        setItems(body.items ?? []);
        setPreview(body.preview === true);
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => matchesFilter(item, filter) && (!needle || [item.message, item.email, item.category, item.pagePath, item.reason, ...['mapSlug','workshopId','calloutId','mapIssue','gameBuild'].map(key=>typeof item.context[key]==='string'?item.context[key] as string:null)]
      .some((value) => value?.toLowerCase().includes(needle))));
  }, [filter, items, query]);

  async function updateStatus(id: string, status: string) {
    const previous = items;
    setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    if (preview) return;
    setSavingId(id);
    try {
      const response = await fetch('/api/admin/feedback', {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error('update failed');
    } catch {
      setItems(previous);
      setError('状态更新失败，请重试。');
    } finally {
      setSavingId(null);
    }
  }

  const counts = {
    new: items.filter((item) => item.status === 'new').length,
    ideas: items.filter((item) => item.category === 'missing_feature').length,
    services: items.filter((item) => item.category === 'service_request').length,
    replies: items.filter((item) => item.followUpConsent && item.email).length,
  };

  if (loading) return <main className="min-h-screen bg-gray-950 px-5 py-16 text-center text-gray-400">正在读取反馈…</main>;
  if (authStatus) return (
    <main className="min-h-screen bg-gray-950 px-5 py-16 text-white">
      <section className="mx-auto max-w-lg rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">Private workspace</p>
        <h1 className="mt-3 text-2xl font-bold">反馈收件箱需要管理员身份</h1>
        <p className="mt-3 text-sm leading-6 text-gray-400">{error}</p>
        {authStatus === 401 ? <Link href="/login?next=%2Fadmin%2Ffeedback&source=feedback_admin&intent=account" className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">使用 Google 登录</Link> : null}
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-gray-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-800 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">CS2 Practice · Private</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight">用户反馈收件箱</h1>
            <p className="mt-2 text-sm text-gray-400">最近 200 条反馈。这里不出现在导航、站点地图或搜索索引中。</p>
          </div>
          {preview ? <span className="w-fit rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-200">本地示例数据</span> : null}
        </div>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[[counts.new, '新反馈'], [counts.ideas, '功能建议'], [counts.services, '服务建议'], [counts.replies, '可回访']].map(([count, label]) => (
            <div key={label} className="rounded-xl border border-gray-800 bg-gray-900 p-4"><div className="text-2xl font-black">{count}</div><div className="mt-1 text-xs text-gray-500">{label}</div></div>
          ))}
        </section>

        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-gray-800 bg-gray-900 p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">{FILTERS.map(([value, label]) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-lg px-3 py-2 text-sm font-medium ${filter === value ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>{label}</button>)}</div>
          <label className="sr-only" htmlFor="feedback-search">搜索反馈</label>
          <input id="feedback-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索内容、邮箱或页面…" className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm outline-none placeholder:text-gray-600 focus:border-blue-500 lg:max-w-xs" />
        </div>

        {error && !authStatus ? <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">{error}</p> : null}

        <section className="mt-5 space-y-3">
          {visible.map((item) => (
            <article key={item.id} className="rounded-2xl border border-gray-800 bg-gray-900 p-5 shadow-lg shadow-black/10">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-blue-500/15 px-2.5 py-1 font-semibold text-blue-300">{CATEGORY_LABELS[item.category] ?? item.category}</span>
                  {item.usageFrequency ? <span className="rounded-full bg-gray-800 px-2.5 py-1 text-gray-300">频率 · {item.usageFrequency}</span> : null}
                  {item.valueSignal ? <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-300">价值 · {item.valueSignal}</span> : null}
                  {item.followUpConsent && item.email ? <a href={`mailto:${item.email}`} className="rounded-full bg-violet-500/10 px-2.5 py-1 text-violet-300 hover:bg-violet-500/20">可回访 · {item.email}</a> : null}
                </div>
                <select aria-label="反馈状态" disabled={savingId === item.id} value={item.status} onChange={(event) => void updateStatus(item.id, event.target.value)} className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500">
                  {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
                </select>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7 text-gray-100">{item.message || '（无文字说明）'}</p>
              {item.source==='map_lab'?<div className="mt-3 rounded-lg border border-amber-500/30 p-3 text-sm text-amber-100"><p>用户报告 · 未核验（标记已解决不等于地图兼容认证）</p><dl className="mt-2 grid gap-2 sm:grid-cols-2">{['mapSlug','workshopId','calloutId','mapIssue','gameBuild','gamePlatform'].map(key=>typeof item.context[key]==='string'?<div key={key}><dt className="text-xs text-gray-400">{key}</dt><dd className="break-words">{item.context[key] as string}</dd></div>:null)}</dl></div>:null}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-gray-800 pt-3 text-xs text-gray-500">
                <span>{formatDate(item.createdAt)}</span><span>{item.pagePath || '未知页面'}</span><span>{item.source}</span>{item.plan ? <span>{item.plan}</span> : null}
                {item.reason ? <span>原因 · {item.reason}</span> : null}
              </div>
            </article>
          ))}
          {!visible.length ? <div className="rounded-2xl border border-dashed border-gray-800 py-16 text-center text-sm text-gray-500">当前筛选下没有反馈。</div> : null}
        </section>
      </div>
    </main>
  );
}
