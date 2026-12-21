'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

const faqsEn = [
  {
    q: 'Is cs2practice free?',
    a: 'Core drills and guides are free in your browser without signing in. An account is optional for saving results. Pro adds a personal program and more history.',
  },
  {
    q: 'Do I need to install anything to use cs2practice?',
    a: 'No. The aim trainer and all diagnostic tools run directly in a desktop browser. A mouse is strongly recommended for the most accurate input.',
  },
  {
    q: 'Is cs2practice suitable for my skill level?',
    a: 'Yes. Beginners use it to build the core click, tracking, and flicking fundamentals; experienced players use the warm-up and weak-point diagnosis to sharpen one specific mechanic before ranked sessions.',
  },
  {
    q: 'How long should I practice on cs2practice?',
    a: 'A 5-minute warm-up before queueing is enough for most players. Longer sessions are for fixing a specific weak mechanic, not for grinding scores. If your accuracy drops the longer you train, stop — you are practicing bad habits.',
  },
  {
    q: 'Does cs2practice work for games other than CS2?',
    a: 'Yes. The trainer calibrates to your cm/360, and the sensitivity converter handles CS2, Valorant, Apex, Overwatch 2 and other FPS games.',
  },
  {
    q: 'Which page should I start on?',
    a: 'Start with the 5-minute warm-up on /play. After a few sessions, the weak-point diagnosis will tell you which single drill (Gridshot, Tracking, or Flicking) deserves your focused time.',
  },
];

const faqsZh = [
  {
    q: 'cs2practice 是免费的吗？',
    a: '基础训练和指南免费，无需登录或下载。保存云端基线需要账号，个人训练计划和完整云端历史属于 Pro。',
  },
  {
    q: '使用 cs2practice 需要安装什么吗？',
    a: '不需要。瞄准训练器和所有诊断工具都直接在桌面浏览器中运行。强烈建议使用鼠标，以获得最准确的输入。',
  },
  {
    q: 'cs2practice 适合什么水平？',
    a: '都适合。新手可以用它建立点击、跟枪和甩枪的基本功；有经验的玩家用热身和薄弱环节诊断，在排位前针对某个具体机制做专项强化。',
  },
  {
    q: '每天应该练多久？',
    a: '对大多数玩家来说，排位前 5 分钟热身就足够了。更长的训练只用于修复某个具体的薄弱环节，而不是刷分。如果练得越久准确率越低，就停下来——那是在练坏习惯。',
  },
  {
    q: 'cs2practice 只适用于 CS2 吗？',
    a: '训练器按你的 cm/360 校准，灵敏度转换器支持 CS2、Valorant、Apex、Overwatch 2 等FPS 游戏之间的换算。',
  },
  {
    q: '应该从哪个页面开始？',
    a: '从 /play 的 5 分钟热身开始。练几次之后，薄弱环节诊断会告诉你哪个单项（Gridshot、追踪或甩枪）值得你投入专项时间。',
  },
];

export default function Cs2practiceContent() {
  const { locale } = useI18n();
  const isZh = locale === 'zh';
  const faqs = isZh ? faqsZh : faqsEn;

  return (
    <article className="container mx-auto max-w-3xl">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm">
        <Link href="/guides" className="text-gray-400 hover:text-white">
          {isZh ? '指南' : 'Guides'}
        </Link>
        <span className="text-gray-600 mx-2">/</span>
        <span className="text-white">cs2practice</span>
      </nav>

      {/* Header — answers the query in the first screen */}
      <header className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">
          {isZh
            ? 'cs2practice 是什么？免费在线 CS2 练枪工具集合'
            : 'What Is cs2practice? A Free Online CS2 Practice Tool Collection'}
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed">
          {isZh
            ? 'cs2practice 是一个免费的在线 CS2 练枪网站：包含浏览器瞄准训练器（Gridshot、追踪、甩枪）、AI 热身流程、灵敏度指南与转换工具、职业选手设置数据库和输入诊断工具。基础练习免费，无需注册或下载。'
            : 'cs2practice is a free online CS2 practice site: a browser-based aim trainer (Gridshot, Tracking, Flicking), AI warm-up routines, sensitivity guides and converters, a pro settings database, and input diagnostic tools. Start a free drill without an account or download.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/play/warmup"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors text-white"
          >
            {isZh ? '现在就开始练' : 'Start practicing now'}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <Link
            href="/tools"
            className="inline-flex items-center px-6 py-3 border border-gray-700 hover:border-gray-500 rounded-lg font-medium transition-colors text-gray-300"
          >
            {isZh ? '浏览免费工具' : 'Browse the free tools'}
          </Link>
        </div>
      </header>

      {/* Section 1: What is cs2practice */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold mt-8 mb-4 text-white">
          {isZh ? 'cs2practice 是什么' : 'What cs2practice actually is'}
        </h2>
        <p className="my-4 text-gray-300 leading-relaxed">
          {isZh
            ? 'cs2practice 把 CS2 玩家平时散落在各个网站上的练枪需求集中到一个免费站点上。核心是三个浏览器瞄准训练模式，全部按 CS2 的 cm/360 灵敏度校准：'
            : 'cs2practice brings the practice tools CS2 players normally scatter across different websites into one free site. The core is three browser aim-training modes, all calibrated to your CS2 cm/360 sensitivity:'}
        </p>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/play/gridshot" className="text-blue-400 hover:underline">Gridshot</Link>
            {' — '}
            {isZh
              ? '静态目标点击训练，练「头出现、点掉头」的反射，这是 CS2 大部分击杀的基础'
              : 'static-click training for the “head appears, click the head” reflex behind most CS2 kills'}
          </li>
          <li>
            <Link href="/play/tracking" className="text-blue-400 hover:underline">Tracking</Link>
            {' — '}
            {isZh
              ? '持续跟踪移动目标，练扫射转火和跟枪需要的平滑控制'
              : 'hold your crosshair on moving targets — the smooth control behind spray transfers'}
          </li>
          <li>
            <Link href="/play/flicking" className="text-blue-400 hover:underline">Flicking</Link>
            {' — '}
            {isZh
              ? '突发目标甩枪，练 AWP 和预瞄修正需要的快速定位'
              : 'snap to sudden targets — the fast adjustment behind AWP shots and pre-aim fixes'}
          </li>
        </ul>
        <p className="my-4 text-gray-300 leading-relaxed">
          {isZh
            ? '训练器之外，站点还包括灵敏度指南与转换器、eDPI 计算器、鼠标 DPI / 回报率 / 双击测试、准星生成器、职业选手设置数据库，以及覆盖压枪、段位机制、热身计划的训练指南。这些工具无需登录即可使用。'
            : 'Beyond the trainer, the site includes sensitivity guides and a converter, an eDPI calculator, mouse DPI / polling-rate / double-click tests, a crosshair generator, a pro settings database, and written guides covering spray control, the ranking system, and warm-up routines. You can use these tools without an account.'}
        </p>
      </section>

      {/* Section 2: How to train with it */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold mt-8 mb-4 text-white">
          {isZh ? '怎么用 cs2practice 练枪' : 'How to practice with cs2practice'}
        </h2>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">
          {isZh ? '排位前热身流程（5 分钟）' : 'The pre-queue warm-up (5 minutes)'}
        </h3>
        <p className="my-3 text-gray-300 leading-relaxed">
          {isZh
            ? '最简单的用法是打开 5 分钟热身模式，它会按顺序组合三项训练并给出薄弱环节诊断：'
            : 'The simplest way in is the guided 5-minute warm-up, which chains the three drills and ends with a weak-point diagnosis:'}
        </p>
        <ol className="list-decimal list-inside space-y-1 my-4 text-gray-300">
          <li>{isZh ? '2 分钟 Gridshot（大目标、舒适节奏）——唤醒手眼协调' : '2 min Gridshot (large targets, comfortable pace) — wake up hand-eye coordination'}</li>
          <li>{isZh ? '2 分钟追踪——热身持续瞄准的平滑控制' : '2 min Tracking — warm up sustained, smooth aim'}</li>
          <li>{isZh ? '1 分钟甩枪——恢复快速定位能力' : '1 min Flicking — restore snap adjustments'}</li>
          <li>{isZh ? '看诊断结果，下次针对最弱的单项加练' : 'Read the diagnosis, then focus your next session on the weakest drill'}</li>
        </ol>
        <p className="my-3 text-gray-300 leading-relaxed">
          <Link href="/play/warmup" className="text-blue-400 hover:underline font-medium">
            {isZh ? '开始 5 分钟 CS2 热身 →' : 'Start the 5-minute CS2 warm-up →'}
          </Link>
        </p>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">
          {isZh ? '推荐的练习节奏' : 'Recommended practice rhythm'}
        </h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>{isZh ? '每次排位前固定热身 5 分钟——这是投入产出比最高的习惯' : 'Warm up for 5 minutes before every ranked session — the highest-ROI habit in CS2'}</li>
          <li>{isZh ? '热身只为「手热」，不为刷分；分数不影响你排位的表现' : 'Warm up to get warm, not to set records — trainer scores don’t carry into your matches'}</li>
          <li>{isZh ? '每周挑 2-3 次、每次 10-15 分钟专项练最弱的单项（精准、追踪或甩枪）' : '2-3 focused 10-15 minute sessions per week on your weakest single mechanic'}</li>
          <li>{isZh ? '如果练得越久越差，立即停——疲劳练的是坏习惯' : 'If accuracy degrades the longer you train, stop immediately — fatigue trains bad habits'}</li>
          <li>{isZh ? '灵敏度定下来后至少坚持两周，不要因为一场比赛就改' : 'Once you pick a sensitivity, keep it for at least two weeks — don’t change it after one bad match'}</li>
        </ul>
      </section>

      {/* Section 3: Tools & guides map */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold mt-8 mb-4 text-white">
          {isZh ? '工具与指南导览' : 'Where everything lives'}
        </h2>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">{isZh ? '训练工具' : 'Training tools'}</h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/play" className="text-blue-400 hover:underline">{isZh ? '瞄准训练器首页' : 'Aim trainer home'}</Link>
            {' — '}
            {isZh ? '所有训练模式入口和 AI 热身诊断' : 'the entry point to all modes and the AI warm-up diagnosis'}
          </li>
          <li>
            <Link href="/play/warmup" className="text-blue-400 hover:underline">{isZh ? '5 分钟热身' : '5-minute warm-up'}</Link>
            {' — '}
            {isZh ? '排位前的固定流程' : 'your fixed pre-queue routine'}
          </li>
          <li>
            <Link href="/tools" className="text-blue-400 hover:underline">{isZh ? '工具中心' : 'Tools hub'}</Link>
            {' — '}
            {isZh ? 'eDPI 计算器、鼠标 DPI / 回报率 / 双击测试、准星与视角模型生成器' : 'eDPI calculator, mouse DPI / polling / double-click tests, crosshair and viewmodel generators'}
          </li>
          <li>
            <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">{isZh ? '灵敏度转换器' : 'Sensitivity converter'}</Link>
            {' — '}
            {isZh ? 'CS2 ↔ Valorant / Apex / OW2 按 cm/360 换算' : 'match your cm/360 across CS2, Valorant, Apex, and OW2'}
          </li>
          <li>
            <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">{isZh ? 'eDPI 计算器' : 'eDPI calculator'}</Link>
            {' — '}
            {isZh ? '核对 DPI × 灵敏度，让热身与你在 CS2 里的设置一致' : 'verify DPI × sensitivity so warm-up matches your CS2 setup'}
          </li>
        </ul>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">{isZh ? '职业选手设置' : 'Pro settings'}</h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/pro" className="text-blue-400 hover:underline">{isZh ? '职业选手设置数据库' : 'Pro settings database'}</Link>
            {' — '}
            {isZh ? '带日期的灵敏度、DPI、eDPI、准星与外设快照' : 'dated sensitivity, DPI, eDPI, crosshair, and gear snapshots'}
          </li>
          <li>
            <Link href="/pro/donk" className="text-blue-400 hover:underline">{isZh ? 'donk 设置快照' : 'donk settings snapshot'}</Link>
            {' — '}
            {isZh ? '被问得最多的一份：1.25 灵敏度 @ 800 DPI（1000 eDPI）' : 'the most-asked-about snapshot: 1.25 sens @ 800 DPI (1000 eDPI)'}
          </li>
        </ul>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">{isZh ? '命令参考' : 'Commands reference'}</h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/commands" className="text-blue-400 hover:underline">{isZh ? '命令与绑定中心' : 'Commands and binds hub'}</Link>
            {' — '}
            {isZh ? '跳投绑定、noclip、fps_max 等练习常用配置' : 'jumpthrow bind, noclip, fps_max, and other practice setup guides'}
          </li>
        </ul>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">{isZh ? '灵敏度指南' : 'Sensitivity guides'}</h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/guides/sensitivity-guide" className="text-blue-400 hover:underline">{isZh ? 'CS2 灵敏度指南' : 'CS2 sensitivity guide'}</Link>
            {' — '}
            {isZh ? '理解 eDPI、cm/360，并找到适合你的灵敏度' : 'understand eDPI and cm/360, then find a sens that fits you'}
          </li>
          <li>
            <Link href="/guides/donk-sensitivity" className="text-blue-400 hover:underline">donk sensitivity</Link>
            {' — '}
            {isZh ? 'donk 的 1.25 灵敏度 / 800 DPI / 1000 eDPI 详解' : 'donk’s 1.25 sens, 800 DPI, 1000 eDPI explained'}
          </li>
          <li>
            <Link href="/guides/donk-dpi" className="text-blue-400 hover:underline">donk DPI</Link>
            {' — '}
            {isZh ? '为什么职业选手常用 800 DPI，以及如何验证你的鼠标 DPI' : 'why 800 DPI is the pro standard, and how to verify your own DPI'}
          </li>
        </ul>

        <h3 className="text-xl font-bold mt-6 mb-3 text-white">{isZh ? '更多指南' : 'More guides'}</h3>
        <ul className="list-disc list-inside space-y-1 my-4 text-gray-300">
          <li>
            <Link href="/guides/warm-up-routine" className="text-blue-400 hover:underline">{isZh ? '15 分钟热身计划' : '15-minute warm-up routine'}</Link>
            {' — '}
            {isZh ? '想要更长热身时的分阶段计划' : 'a phased routine for when you want a longer warm-up'}
          </li>
          <li>
            <Link href="/guides/improve-aim-cs2" className="text-blue-400 hover:underline">{isZh ? 'CS2 瞄准提升完整指南' : 'How to improve your aim in CS2'}</Link>
            {' — '}
            {isZh ? '准星摆放、灵敏度、训练计划与心态' : 'crosshair placement, sensitivity, routines, and the mental game'}
          </li>
        </ul>
      </section>

      {/* Section 4: FAQ */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mt-8 mb-4 text-white">FAQ</h2>
        <div className="space-y-6">
          {faqs.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-bold text-white mb-2">{item.q}</h3>
              <p className="text-gray-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA — conversion path into the free tools */}
      <div className="mt-12 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-8 border border-blue-500/30 text-center">
        <h3 className="text-2xl font-bold mb-3 text-white">
          {isZh ? '现在就开始练' : 'Start practicing now'}
        </h3>
        <p className="text-gray-400 mb-6">
          {isZh
            ? '不用注册，不用下载。打开训练器，跑一次 5 分钟热身，看看你的薄弱环节在哪。'
            : 'No account, no download. Open the trainer, run one 5-minute warm-up, and see where your weak point is.'}
        </p>
        <Link
          href="/play/warmup"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors text-white"
        >
          {isZh ? '开始 5 分钟热身' : 'Start the 5-minute warm-up'}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>
    </article>
  );
}
