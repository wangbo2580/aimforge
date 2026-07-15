import type { Metadata } from 'next';
import { getEntitlements } from '@/lib/entitlements';
import UpgradeClient from './UpgradeClient';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'CS2 Practice Pro — Weekly AI Coaching & Ad-Free',
  description:
    'Go Pro for a weekly progress report, a personalised next-week warm-up plan, unlimited AI Coach, cloud-synced history, and an ad-free CS2 Practice.',
};

const PRO_FEATURES = [
  ['Weekly progress report from your real training history', '基于真实训练记录的每周进步报告'],
  ['Personalised 7-day next-week warm-up plan', '个性化的未来 7 天训练计划'],
  ['Unlimited AI Coach follow-ups', '围绕每次训练持续追问 AI 教练'],
  ['Cloud-synced history across devices', '训练历史跨设备云端同步'],
  ['7 / 30 / 90-day trends', '7 / 30 / 90 天长期趋势'],
  ['Ad-free across the whole site', '全站无广告'],
];

const FREE_FEATURES = [
  ['All core drills: Gridshot, Tracking, Flicking', '全部核心训练：Gridshot、Tracking、Flicking'],
  ['90-second & 5-minute CS2 warm-ups', '90 秒和 5 分钟 CS2 热身'],
  ['Local history, basic stats & optional 3-run cloud baseline', '本地训练历史、基础统计和可选的最近 3 次云端基线'],
  ['One AI follow-up per run', '每轮训练可免费追问 AI 一次'],
  ['No account required', '无需账号即可开始训练'],
];

export default async function UpgradePage() {
  const ent = await getEntitlements();
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const text = (en: string, chinese: string) => zh ? chinese : en;

  return (
    <><Header /><main className="container mx-auto max-w-4xl px-4 py-14">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-white">CS2 Practice Pro</h1>
        <p className="text-gray-400">
          {text('Keep the core trainer free forever. Pro turns isolated runs into a measurable weekly improvement loop.', '核心训练永久免费。Pro 将零散训练变成可以持续追踪的每周进步闭环。')}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Free */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <div className="text-sm font-semibold uppercase tracking-wide text-gray-500">Free</div>
          <div className="mt-1 text-3xl font-bold text-white">$0</div>
          <ul className="mt-5 space-y-2 text-sm text-gray-300">
            {FREE_FEATURES.map(([en, chinese]) => (
              <li key={en} className="flex gap-2">
                <span className="text-gray-500">•</span>
                {text(en, chinese)}
              </li>
            ))}
          </ul>
        </div>

        {/* Pro */}
        <div className="rounded-2xl border border-blue-600 bg-gray-900 p-6 shadow-lg shadow-blue-600/10">
          <div className="text-sm font-semibold uppercase tracking-wide text-blue-400">Pro</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="text-3xl font-bold text-white">$4.99</span>
            <span className="mb-1 text-sm text-gray-400">{text('/ month', '/ 月')}</span>
          </div>
          <div className="text-xs text-gray-500">{text('or $39.99 / year (save ~33%)', '或每年 $39.99（约节省 33%）')}</div>
          <ul className="mt-5 space-y-2 text-sm text-gray-200">
            {PRO_FEATURES.map(([en, chinese]) => (
              <li key={en} className="flex gap-2">
                <span className="text-blue-400">✓</span>
                {text(en, chinese)}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <UpgradeClient signedIn={Boolean(ent.userId)} isPro={ent.isPro} />
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-gray-600">
        {text('Cancel anytime. Pro stays active until the end of the billing period. Payments are handled by PayPal.', '可以随时取消。Pro 权益会保留到当前计费周期结束，付款由 PayPal 安全处理。')}
      </p>
    </main></>
  );
}
