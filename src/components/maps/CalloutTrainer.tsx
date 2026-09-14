'use client';

import { useState } from 'react';
import type { CalloutMap } from '@/data/map-practice';
import { calloutOptions } from '@/data/map-practice';
import { trackEvent } from '@/lib/analytics';

export default function CalloutTrainer({ map, zh }: { map: CalloutMap; zh: boolean }) {
  const lang = zh ? 'zh' : 'en';
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('all');
  const [selected, setSelected] = useState(map.callouts[0].id);
  const [queue, setQueue] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const filtered = map.callouts.filter(c => (area === 'all' || c.area === area) && [c.name, ...c.aliases, c.clue[lang]].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const current = map.callouts.find(c => c.id === selected)!;
  const question = map.callouts.find(c => c.id === queue[index]);
  const options = question ? calloutOptions(map, question.id, index) : [];
  function start(ids: string[]) {
    setQueue([...ids]); setIndex(0); setAnswer(null); setMissed([]); setCorrect(0);
    trackEvent('callout_quiz_start', { mode: map.slug, source_page: `/maps/${map.slug}/callouts`, count: ids.length });
  }
  function choose(id: string) {
    if (!question || answer !== null) return;
    setAnswer(id);
    if (id === question.id) setCorrect(n => n + 1);
    else setMissed(old => [...old, question.id]);
  }
  function next() {
    if (index + 1 === queue.length) trackEvent('callout_quiz_complete', { mode: map.slug, count: queue.length, correct, source_page: `/maps/${map.slug}/callouts` });
    setIndex(i => i + 1); setAnswer(null);
  }
  return <div className="space-y-8">
    <section className="rounded-2xl border border-gray-700 bg-gray-900/50 p-5 space-y-5">
      <h2 className="text-2xl font-bold text-white">{zh ? '交互学习路线' : 'Interactive learning routes'}</h2>
      <p className="text-sm text-gray-400">{zh ? '原创文字路线示意，不是俯视地图：箭头表示学习顺序，不表示距离、视线或可直接通行。点击地标查看提示。' : 'Original text-route schematic, not an overhead map: arrows show study order, not distance, sightlines or direct traversability. Select a landmark for its cue.'}</p>
      <div className="grid gap-5 md:grid-cols-2">{map.routes.map(route => <div key={route.name.en} className="rounded-xl border border-gray-800 p-4"><h3 className="mb-3 font-semibold text-white">{route.name[lang]}</h3><ol className="flex flex-wrap items-center gap-2">{route.stops.map((id,i) => <li key={id} className="flex items-center gap-2">{i > 0 ? <span aria-hidden="true" className="text-gray-500">→</span> : null}<button type="button" onClick={() => setSelected(id)} aria-pressed={selected === id} className={`min-h-11 rounded-lg border px-3 py-2 text-sm ${selected === id ? 'border-blue-400 bg-blue-600 text-white' : 'border-gray-700 hover:border-blue-400'}`}>{map.callouts.find(c => c.id === id)!.name}</button></li>)}</ol></div>)}</div>
      <div aria-live="polite" className="rounded-xl bg-gray-950 p-4"><p className="font-bold text-blue-300">{current.name} · {current.area}</p><p className="mt-2">{current.clue[lang]}</p>{current.aliases.length ? <p className="mt-2 text-sm text-gray-400">{zh ? '可能听到：' : 'You may hear: '}{current.aliases.join(' / ')}</p> : null}</div>
    </section>

    <section className="space-y-4" aria-labelledby="callout-dictionary"><h2 id="callout-dictionary" className="text-2xl font-bold text-white">{zh ? `${map.callouts.length} 个入门报点` : `${map.callouts.length} starter callouts`}</h2>
      <p>{zh ? '不是全地图所有细分点位；先掌握能明确沟通的核心地标。中文解释用于理解，英文名用于跨语言队伍沟通。' : 'This is a core learning set, not every micro-position on the map. Learn unambiguous landmarks first; agree on local names with your team.'}</p>
      <div className="flex flex-wrap gap-4"><label className="flex flex-1 min-w-48 flex-col gap-2">{zh ? '搜索名称／别名／位置' : 'Search name, alias or position'}<input className="rounded-lg border border-gray-600 bg-gray-900 px-3 py-3 text-white" value={query} onChange={e => setQuery(e.target.value)} /></label><label className="flex flex-col gap-2">{zh ? '区域' : 'Area'}<select className="rounded-lg border border-gray-600 bg-gray-900 px-3 py-3 text-white" value={area} onChange={e => setArea(e.target.value)}><option value="all">{zh ? '全部' : 'All'}</option><option>A</option><option>Mid</option><option>B</option></select></label></div>
      <p role="status" className="text-sm text-gray-400">{filtered.length} {zh ? '个结果' : 'results'}</p>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(c => <div key={c.id} className="rounded-xl border border-gray-800 p-4"><dt className="font-semibold text-white">{c.name} <span className="text-xs text-blue-300">{c.area}</span></dt><dd className="mt-2 text-sm">{c.clue[lang]}{c.aliases.length ? <span className="mt-2 block text-gray-400">{c.aliases.join(' / ')}</span> : null}</dd></div>)}</dl>
    </section>

    <section id="quiz" className="rounded-2xl border border-blue-500/30 bg-blue-950/20 p-5 space-y-4"><h2 className="text-2xl font-bold text-white">{zh ? '报点回忆测验' : 'Callout recall quiz'}</h2><p>{zh ? '根据位置提示选择英文报点，答错后可重练错题。记录仅在本页内存中，刷新会清空，不计入 Pro 训练成绩。' : 'Choose the English callout from a position cue, then retry missed items. Progress stays in this page’s memory, clears on refresh and does not count as a Pro training result.'}</p>
      {!queue.length ? <button className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={!filtered.length} onClick={() => start(filtered.map(c => c.id))}>{zh ? `练习当前 ${filtered.length} 个报点` : `Practice these ${filtered.length} callouts`}</button> : question ? <>
        <p className="text-sm text-blue-300">{index + 1} / {queue.length}</p><h3 className="text-xl font-semibold text-white">{question.clue[lang]}</h3>
        <div className="grid gap-3 sm:grid-cols-2">{options.map(c => <button key={c.id} disabled={answer !== null} onClick={() => choose(c.id)} className={`min-h-12 rounded-lg border p-3 text-left ${answer !== null && c.id === question.id ? 'border-green-400 bg-green-950 text-green-100' : answer === c.id ? 'border-amber-400 bg-amber-950' : 'border-gray-600 bg-gray-900 hover:border-blue-300'}`}>{c.name}</button>)}</div>
        <div aria-live="polite">{answer !== null ? <><p>{answer === question.id ? (zh ? '正确。' : 'Correct.') : (zh ? `正确答案：${question.name}` : `Answer: ${question.name}`)}</p><button className="mt-3 rounded-lg bg-blue-600 px-5 py-3 text-white" onClick={next}>{index + 1 === queue.length ? (zh ? '查看结果' : 'See results') : (zh ? '下一题' : 'Next question')}</button></> : null}</div>
      </> : <div role="status" className="space-y-4"><p className="text-2xl font-bold text-white">{correct} / {queue.length} {zh ? '正确' : 'correct'}</p><p>{zh ? '接下来在私人地图里找到这些地标，并说出位置、人数和移动方向。' : 'Next, locate these landmarks in a private map and say the location, count and movement direction aloud.'}</p>{missed.length ? <button className="rounded-lg bg-blue-600 px-5 py-3 text-white" onClick={() => start(missed)}>{zh ? `重练 ${missed.length} 个错题` : `Retry ${missed.length} missed callouts`}</button> : null}<button className="ml-3 rounded-lg border border-gray-600 px-5 py-3" onClick={() => {setQueue([]);setIndex(0);setAnswer(null);}}>{zh ? '重新选择范围' : 'Choose another set'}</button></div>}
    </section>
  </div>;
}
