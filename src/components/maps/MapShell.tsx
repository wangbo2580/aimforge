import Link from 'next/link';
import Header from '@/components/layout/Header';
import type { ReactNode } from 'react';

export default function MapShell({ title, intro, zh, children }: { title: string; intro: string; zh: boolean; children: ReactNode }) {
  return <><Header /><main className="mx-auto max-w-6xl space-y-8 px-4 py-10 text-gray-300">
    <nav aria-label={zh ? '地图学习导航' : 'Map learning navigation'} className="flex flex-wrap gap-4 text-sm text-blue-300">
      <Link href="/maps">{zh ? '地图学习中心' : 'Map learning hub'}</Link>
      <Link href="/maps/mirage/callouts">{zh ? 'Mirage 报点' : 'Mirage callouts'}</Link>
      <Link href="/maps/dust2/callouts">{zh ? 'Dust 2 报点' : 'Dust 2 callouts'}</Link>
      <Link href="/maps/aim-training">{zh ? '瞄准训练地图' : 'Aim training maps'}</Link>
      <Link href="/maps/prefire">{zh ? '预瞄地图' : 'Prefire maps'}</Link>
      <Link href="/maps/workshop-troubleshooting">{zh ? '安装与兼容性' : 'Install & compatibility'}</Link>
    </nav>
    <header className="max-w-3xl space-y-4"><p className="text-sm font-semibold uppercase tracking-widest text-blue-400">CS2 Practice · Map lab</p><h1 className="text-3xl font-bold text-white md:text-5xl">{title}</h1><p className="text-lg leading-8">{intro}</p></header>
    {children}
    <section className="rounded-2xl border border-blue-500/30 bg-blue-950/20 p-6 space-y-3">
      <h2 className="text-xl font-bold text-white">{zh ? '把地图知识带进练习' : 'Turn map knowledge into practice'}</h2>
      <p>{zh ? '报点、测验与地图资料免费。浏览器瞄准训练与游戏内练习分别记录，测验分数不代表比赛能力。需要持续计划时再查看 Pro，不为免费 Workshop 链接付费。' : 'Callouts, quizzes and map references are free. Browser aim practice and in-game work are separate; quiz scores do not measure match skill. Explore Pro for ongoing training plans, not to pay for free Workshop links.'}</p>
      <div className="flex flex-wrap gap-4 text-blue-300 underline"><Link href="/play/quick-warmup">{zh ? '免费热身' : 'Free quick warmup'}</Link><Link href="/account/program">{zh ? '个人训练计划' : 'Personal training plan'}</Link><Link href="/commands#complete-practice-config">{zh ? '私人练习配置' : 'Private practice config'}</Link></div>
    </section>
  </main></>;
}
