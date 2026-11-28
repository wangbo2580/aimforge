'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { AimCoachDiagnosis, AimCoachInput } from '@/lib/aim-coach';
import { useEntitlements } from '@/lib/entitlements/context';
import { useI18n } from '@/lib/i18n';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

export default function AiCoachFollowUp({ clientRunId, training, diagnosis }: { clientRunId: string; training: AimCoachInput; diagnosis: AimCoachDiagnosis }) {
  const { locale } = useI18n();
  const { signedIn, isPro, loaded } = useEntitlements();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Array<{ question: string; answer: string; deep: boolean }>>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'used' | 'error'>('idle');
  const copy = locale === 'zh' ? {
    title: '继续问 AI 教练', subtitle: isPro ? 'Pro 可围绕本次训练持续追问，深度分析会自动启用。' : '免费用户可针对本次训练追问 1 次。', placeholder: '例如：我下一轮最应该注意什么？', send: '追问教练', sending: '教练正在分析…', signIn: '登录后可追问一次', used: CHECKOUT_DISABLED ? '本次免费追问已使用。更多追问暂时无法购买，支付接入进行中。' : '本次免费追问已使用。升级 Pro 可继续追问。', upgrade: CHECKOUT_DISABLED ? '接入中' : '升级 Pro', error: '暂时无法回答，请稍后再试。', deep: '深度分析',
  } : {
    title: 'Ask your AI Coach', subtitle: isPro ? 'Pro includes unlimited follow-ups for this run. Deep analysis activates automatically.' : 'Free accounts get one follow-up for this run.', placeholder: 'For example: What should I focus on next round?', send: 'Ask coach', sending: 'Coach is reviewing your run…', signIn: 'Sign in to ask one follow-up', used: CHECKOUT_DISABLED ? 'Your free follow-up for this run is used. More follow-ups are temporarily unavailable to purchase.' : 'Your free follow-up for this run is used. Upgrade to Pro to keep asking.', upgrade: CHECKOUT_DISABLED ? 'Integration in progress' : 'Upgrade to Pro', error: 'The coach is unavailable right now. Please try again.', deep: 'Deep analysis',
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || status === 'sending') return;
    const asked = question.trim();
    setStatus('sending');
    try {
      const response = await fetch('/api/aim-coach/follow-up', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientRunId, locale, question: asked, training, diagnosis }) });
      const data = await response.json();
      if (response.status === 403 && data?.upgradeRequired) { setStatus('used'); return; }
      if (!response.ok || !data?.answer) throw new Error('request_failed');
      setMessages((current) => [...current, { question: asked, answer: data.answer, deep: data.modelTier === 'deep' }]);
      setQuestion('');
      setStatus(!isPro ? 'used' : 'idle');
    } catch { setStatus('error'); }
  }

  return <div className="mt-5 border-t border-blue-400/20 pt-5">
    <p className="text-sm font-semibold text-white">{copy.title}</p>
    <p className="mt-1 text-xs text-gray-400">{copy.subtitle}</p>
    {messages.map((message, index) => <div key={`${message.question}-${index}`} className="mt-4 space-y-2">
      <div className="ml-auto max-w-[90%] rounded-lg bg-blue-600/30 px-3 py-2 text-sm text-blue-50">{message.question}</div>
      <div className="rounded-lg bg-gray-950/70 px-4 py-3 text-sm leading-6 text-gray-200">
        {message.deep && <span className="mb-2 inline-flex rounded bg-purple-500/15 px-2 py-1 text-xs font-semibold text-purple-200">{copy.deep}</span>}
        <p className={message.deep ? 'mt-2 whitespace-pre-wrap' : 'whitespace-pre-wrap'}>{message.answer}</p>
      </div>
    </div>)}
    {!loaded ? null : !signedIn ? <Link href="/login?next=%2Faccount%3Fsave%3Dbaseline%26source%3Dai_coach_followup&source=ai_coach_followup&intent=ai_followup" className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">{copy.signIn}</Link> : status === 'used' && !isPro ? <div className="mt-4 rounded-lg bg-gray-950/60 p-4 text-sm text-gray-300"><p>{copy.used}</p><UpgradeLink href="/upgrade" source="ai_coach_followup" className="mt-3 inline-flex font-semibold text-blue-300 hover:text-blue-200">{copy.upgrade} →</UpgradeLink></div> : <form onSubmit={submit} className="mt-4">
      <textarea aria-label={copy.title} value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} rows={3} placeholder={copy.placeholder} className="w-full resize-none rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none" />
      <button type="submit" disabled={!question.trim() || status === 'sending'} className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50">{status === 'sending' ? copy.sending : copy.send}</button>
      {status === 'error' && <p className="mt-2 text-xs text-red-300">{copy.error}</p>}
    </form>}
  </div>;
}
