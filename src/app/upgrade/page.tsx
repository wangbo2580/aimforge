import CompareReports from './CompareReports';
import Options from './Options';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/upgrade.json';
import type { Metadata } from 'next';
import { getEntitlements } from '@/lib/entitlements';
import UpgradeClient from './UpgradeClient';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { PERSONAL_PROGRAM_OFFER_ENABLED } from '@/lib/program-release';
import AiCoachDisclosure from '@/components/billing/AiCoachDisclosure';
import { CHECKOUT_DISABLED } from '@/lib/checkout-status';

export const metadata: Metadata = {
  title: 'CS2 Practice Pro — Training History, Plans & Reassessment',
  description:
    'Compare free and Pro training support. See baseline requirements, weekly reports, cloud history and what personalized practice can and cannot tell you.',
  alternates: { canonical: '/upgrade' },
  openGraph: {
    title: 'CS2 Practice Pro — Training History, Plans & Reassessment',
    description:
      'Compare free and Pro training support. See baseline requirements, weekly reports, cloud history and what personalized practice can and cannot tell you.',
    url: '/upgrade',
    type: 'website',
  },
};

const PRO_FEATURES = [
  [PERSONAL_PROGRAM_OFFER_ENABLED ? 'Saved 7-day personal program with guided drills and same-condition retests' : 'Next-week guidance in your weekly report', PERSONAL_PROGRAM_OFFER_ENABLED ? '保存的 7 日个性化计划、可加载练习和同条件复测' : '每周报告中的下周训练建议'],
  ['Two-day sensitivity comparison with matched Flicking drills (Beta)', '同条件 Flicking 跨日灵敏度对照（Beta）'],
  ['Weekly progress report from your real training history', '基于真实训练记录的每周进步报告'],
  ['Unlimited AI Coach follow-ups', '围绕每次训练持续追问 AI 教练'],
  ['Cloud-synced history across devices', '训练历史跨设备云端同步'],
  ['7 / 30 / 90-day trends', '7 / 30 / 90 天长期趋势'],
  ['Ad-free across the whole site', '全站无广告'],
];

const FREE_FEATURES = [
  ['All core drills: Gridshot, Tracking, Flicking', '全部核心训练：Gridshot、Tracking、Flicking'],
  ['90-second & 5-minute CS2 warm-ups', '90 秒和 5 分钟 CS2 热身'],
  ['Local history, basic stats & optional cloud baseline (up to 3 per mode)', '本地训练历史、基础统计和可选的每种模式至多 3 次云端基线'],
  ['One AI follow-up per run', '每轮训练可免费追问 AI 一次'],
  ['No account required', '无需账号即可开始训练'],
];

export default async function UpgradePage() {
  const ent = await getEntitlements();
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const text = (en: string, chinese: string) => zh ? chinese : en;

  return (
    <><div className="max-md:min-h-[129px]"><Header /></div><main className="container mx-auto max-w-4xl px-4 py-14">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-white">CS2 Practice Pro</h1>
        <p className="text-gray-400">
          {text('Core drills stay free. Pro organizes saved training and reassessment; progress is measured, not promised.', '核心训练保持免费。Pro 帮你组织保存的训练与复测；记录变化，不承诺进步。')}
        </p>
      </div>
      <Options zh={zh} pro={ent.isPro} />
      <div className="mb-10 text-center">
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-300">
          {CHECKOUT_DISABLED
            ? text('Integration in progress. Paid checkout is temporarily unavailable while payment integration is in progress. Planned prices remain $4.99/month or $39.99/year, and the Pro benefits below are temporarily unavailable to purchase.', '接入中。支付接入进行中，付费结账暂时不可用。计划价格仍为每月 $4.99 或每年 $39.99，下方 Pro 权益暂时无法购买。')
            : text('Pro is $4.99/month or $39.99/year. Checkout is processed by Creem, our Merchant of Record; you can cancel from Account at any time and keep Pro until the end of the paid period.', 'Pro 为每月 $4.99 或每年 $39.99。结账由我们的商户记录方（Merchant of Record）Creem 处理；可随时在账号页取消，权益保留到已付周期结束。')}
        </p>
        <AiCoachDisclosure zh={zh} className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-400" />
      </div>


      {ent.isPro&&<CompareReports zh={zh}/>}
      <section id="personal-program"  className="mb-10 space-y-4 rounded-2xl border border-blue-500/30 bg-gray-900 p-6">
        <h2 className="text-2xl font-bold text-white">{text('Know what to practice—and whether it changed','知道该练什么，并核对是否真的改变')}</h2>
        <p className="text-gray-300">{PERSONAL_PROGRAM_OFFER_ENABLED?text('Personalized Pro connects your valid baseline to a saved 7-day schedule, one-click drill setup and same-condition reassessment.','个性化 Pro 将有效基线连接到保存的 7 日安排、一键加载练习和同条件复测。'):text('Personalized program preview: the saved service is awaiting release verification and is not yet included as a purchase promise. Existing Pro benefits are listed below.','个性化计划预览：可保存服务仍待发布验收，暂不作为购买承诺。现有 Pro 权益见下方。')}</p>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-300">
          <li>{text('Build your baseline free: at least 3 valid same-setting runs across 2 UTC dates. Raw or standard pointer lock is required; tracking needs at least 60% active input.','免费建立基线：跨 2 个 UTC 日期完成至少 3 次同配置有效训练。需要 raw 或普通鼠标锁定，Tracking 有效输入至少占 60%。')}</li>
          <li>{text('Use measured missed clicks, expired targets or sustained tracking coverage to select a focused exercise. Change one parameter, not everything at once.','根据实际空枪、目标过期或持续跟枪覆盖选择专项练习。一次只改一个参数。')}</li>
          <li>{text('Retest on days 6–7 using the original settings. At least 3 matching retests across both days are needed for a review. Mixed evidence does not trigger automatic progression.','第 6–7 天恢复原配置复测。至少跨这两天完成 3 次同条件复测才形成评估；证据混合时不自动加难。')}</li>
        </ol>
        {PERSONAL_PROGRAM_OFFER_ENABLED && <div className="space-y-3 border-t border-gray-700 pt-4 text-sm text-gray-300">
          <h3 className="font-bold text-white">{text('What you pay for after the free preview', '免费预览之后，付费得到什么')}</h3>
          <p>{text('Free: inspect your baseline and the suggested practice focus. Pro: save the dated schedule, load exact drill settings, track valid task completion, and compare original-condition retests in your account.', '免费：查看基线及建议的练习重点。Pro：保存带日期的安排、加载完整训练设置、跟踪有效任务完成情况，并在账户中比较原条件复测。')}</p>
          <p>{text('After a cycle ends, review its evidence and choose to create the next cycle. The service may advance, repeat, recover or rebuild the baseline; missing or mixed evidence is not labeled improvement. This is software guidance, not a human coach or automatic game-demo analysis.', '周期结束后，先查看证据，再选择建立下一周期。服务会据此加难、重复、恢复或重建基线；缺失或混合证据不标成进步。这是软件指导，不是人工教练或自动游戏 Demo 分析。')}</p>
          <p>{CHECKOUT_DISABLED
            ? text('Planned with Pro at $4.99/month or $39.99/year. No separate program fee. Paid checkout is temporarily unavailable while payment integration is in progress. You can keep using free drills and local comparisons without a paid plan.', '计划包含在 Pro 中：每月 $4.99 或每年 $39.99，不另收计划费用。支付接入进行中，付费结账暂时不可用。没有付费计划也可以继续免费练习和本地对比。')
            : text('Included with Pro at $4.99/month or $39.99/year. No separate program fee. You can keep using free drills and local comparisons without a paid plan.', '计划包含在 Pro 中：每月 $4.99 或每年 $39.99，不另收计划费用。没有付费计划也可以继续免费练习和本地对比。')}</p>
        </div>}
        <details className="rounded-lg bg-gray-950 p-4 text-sm text-gray-300"><summary className="cursor-pointer font-semibold text-white">{text('Illustrative example—not a customer result','说明样例，不是真实客户成绩')}</summary><p className="mt-3">{text('If three matching multi-day runs have 30% missed clicks with few expired targets, a practice task can use a larger target. The retest keeps the original size. If the target is already at its largest, the plan keeps the configuration rather than inventing an adjustment.','假设跨日三次同条件训练的空枪占比为 30%、目标过期较少，可使用更大目标练习；复测仍用原尺寸。若已是最大目标，则保持配置，不编造调整。')}</p></details>
        <p className="text-xs leading-6 text-gray-400">{text('These are transparent coaching heuristics for browser drills, not validated skill norms, demo analysis, human coaching or a promise of higher rank. No baseline? Keep training free first. Local previews never upload your history; saving and following a cloud program requires account sync.','这是浏览器练习的透明规则建议，不是经验证的水平标准、Demo 分析、人工陪练或上分保证。没有基线就先免费训练。本地预览不会上传历史，保存和执行云计划需要账户同步。')}</p>
        <Link href={ent.isPro?'/account/program':'/play/flicking'} className="inline-flex rounded-lg border border-blue-500 px-4 py-2 font-semibold text-blue-300">{ent.isPro?text('Open personal program','打开个性化计划'):text('Build a free baseline first','先免费建立基线')}</Link>
      </section>

      <div id="membership" className="scroll-mt-20 grid gap-6 md:grid-cols-2">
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
        {CHECKOUT_DISABLED
          ? text('Integration in progress. Paid checkout is temporarily unavailable while payment integration is in progress. If you already have Pro from an earlier PayPal purchase, you can cancel from Account and access normally continues until the end of that billing period.', '接入中。支付接入进行中，付费结账暂时不可用。若你此前已通过 PayPal 购买 Pro，可在账号页取消，权益通常保留到该计费周期结束。')
          : text('Secure checkout by Creem, our Merchant of Record. Subscriptions renew automatically until cancelled from Account; access continues to the end of the paid period. Earlier PayPal subscriptions can still be cancelled from Account.', '由我们的商户记录方（Merchant of Record）Creem 提供安全结账。订阅自动续费，直到在账号页取消；权益保留到已付周期结束。此前的 PayPal 订阅仍可在账号页取消。')}
      </p>
      <nav aria-label={text('Policies', '政策')} className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
        <Link href="/refund" className="text-blue-400 hover:underline">{text('Refund Policy', '退款政策')}</Link>
        <Link href="/terms" className="text-blue-400 hover:underline">{text('Terms of Service', '服务条款')}</Link>
        <Link href="/privacy" className="text-blue-400 hover:underline">{text('Privacy Policy', '隐私政策')}</Link>
        <Link href="/cookies" className="text-blue-400 hover:underline">{text('Cookie Policy', 'Cookie 政策')}</Link>
        <Link href="/contact" className="text-blue-400 hover:underline">{text('Contact', '联系')}</Link>
      </nav>
    <FieldNotes notes={notes} language={zh?'zh':'en'}/>
    </main></>
  );
}
