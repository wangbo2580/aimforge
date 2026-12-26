import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Free CS2 & FPS Tools — Input Tests, eDPI, Viewmodel',
  description: 'Free browser tools for CS2 and FPS players: eDPI and sensitivity calculators, mouse DPI and event-rate tests, keyboard rollover, double-click diagnostics, crosshairs, and viewmodels.',
  alternates: { canonical: '/tools' },
};

const categories = [
  {title:"From rounds to practice",description:"Check a recording or work on one skill.",tools:[{"href": "/tools/demo-analyzer", "title": "CS2 Demo Header & Round Review", "description": "Check the map and build of a supported local .dem file, then mark the rounds you want to review.", "icon": "\u25ce", "tag": "Practice"},{"href": "/maps/utility", "title": "CS2 Utility Practice Log", "description": "Choose a location on Mirage or Dust 2 and record five throws in a private practice map.", "icon": "\u25ce", "tag": "Practice"},{"href": "/play/counter-strafe", "title": "CS2 Counter-Strafe Timing Check", "description": "Measure the interval from releasing your movement keys to clicking. Use a desktop keyboard and mouse.", "icon": "\u25ce", "tag": "Practice"},{"href": "/play/spray-control", "title": "CS2 Spray Control Practice", "description": "Practice a short pull and sideways correction with a repeatable browser movement exercise.", "icon": "\u25ce", "tag": "Practice"}]},
  {
    title: 'Test your settings',
    description: 'Try one change at a time, then repeat the same movement.',
    tools: [
      {href:'/tools/cm360',title:'CS2 cm/360',description:'Check your mouse distance with a ruler and convert it back to CS2.',icon:'↔',tag:'Calibration'},
      {href:'/tools/pro-settings-compare',title:'Compare pro settings',description:'Match eDPI at your own hardware settings.',icon:'◎',tag:'Compare'},
      {href:'/tools/sensitivity-finder',title:'Sensitivity Finder',description:'Two blind rounds at your own DPI.',icon:'◎',tag:'Free comparison'},
      {href:'/play/aim-assessment',title:'Aim Assessment',description:'Check six different movements.',icon:'↗',tag:'2 minutes'},
    ],
  },
  {
    title: 'Map knowledge and game practice',
    description: 'Learn positions, check recall and choose creator-linked maps with explicit compatibility limits.',
    tools: [
      {href:'/maps',title:'CS2 Callouts & Map Lab',description:'Mirage and Dust 2 learning routes, alias search and missed-answer quizzes.',icon:'⌖',tag:'Map knowledge'},
      {href:'/maps/aim-training',title:'Aim Training Maps',description:'Compare Workshop practice tasks and use a repeatable warmup.',icon:'◎',tag:'In-game practice'},
      {href:'/maps/prefire',title:'Prefire Maps',description:'Map-specific angle clearing, bot variation and creator-linked downloads.',icon:'↗',tag:'Positioning'},
      {href:'/maps/workshop-troubleshooting',title:'Workshop Compatibility Check',description:'Diagnose downloads and launch failures; copy your own client test record.',icon:'✓',tag:'Compatibility'},
    ],
  },
  {
    title: 'Input and hardware diagnostics',
    description: 'Repeatable browser tests with explicit measurement limits. Use the results to isolate a setup problem before replacing hardware.',
    tools: [
      { href: '/tools/keyboard-polling-rate-test', title: 'Keyboard Event & Rollover Test', description: 'Visualize simultaneous keys, rollover combinations, ghosting symptoms, and OS/browser repeat timing.', icon: '⌨', tag: 'Keyboard' },
      { href: '/tools/mouse-dpi-test', title: 'Mouse DPI Test', description: 'Estimate effective DPI with a ruler, multiple movement trials, median result, and measurement spread.', icon: '↔', tag: 'Calibration' },
      { href: '/tools/mouse-polling-rate-test', title: 'Mouse Polling Rate Test', description: 'Measure browser-delivered event Hz, median timing, P95 interval, jitter, and large gaps.', icon: '〽', tag: 'Signal' },
      { href: '/tools/mouse-double-click-test', title: 'Mouse Double Click Test', description: 'Flag suspicious same-button repeat events with an adjustable threshold and per-button evidence.', icon: '◉', tag: 'Buttons' },
    ],
  },
  {
    title: 'CS2 settings and converters',
    description: 'Turn raw settings into values and commands you can compare, copy, and validate in training.',
    tools: [
      { href: '/tools/edpi-calculator', title: 'CS2 eDPI Calculator', description: 'Calculate eDPI and cm/360, reverse-solve sensitivity, and compare with the current pro-settings snapshot.', icon: '×', tag: 'Sensitivity' },
      { href: '/tools/viewmodel-generator', title: 'CS2 Viewmodel Generator', description: 'Adjust FOV and offsets with an illustrative preview, then copy valid console commands or pro presets.', icon: '▱', tag: 'Viewmodel' },
      { href: '/tools/sensitivity-converter', title: 'Sensitivity Converter', description: 'Convert sensitivity between CS2, Valorant, Apex, Overwatch 2, and other FPS games.', icon: '⇄', tag: 'Converter' },
      { href: '/tools/crosshair-generator', title: 'Crosshair Generator', description: 'Build and preview a CS2 crosshair, import a share code, and copy the finished configuration.', icon: '＋', tag: 'Crosshair' },
    ],
  },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">Free browser utilities</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">CS2 and FPS Tools</h1>
            <p className="mt-5 text-lg leading-8 text-gray-300">Measure input behavior, calibrate sensitivity, generate settings, and move from a diagnostic result into a relevant CS2 practice task. No account or download required.</p>
          </header>

          <div className="mt-14 space-y-14">
            {categories.map((category) => (
              <section key={category.title} aria-labelledby={category.title.replaceAll(' ', '-').toLowerCase()}>
                <div className="max-w-3xl">
                  <h2 id={category.title.replaceAll(' ', '-').toLowerCase()} className="text-2xl font-bold text-white">{category.title}</h2>
                  <p className="mt-2 leading-7 text-gray-400">{category.description}</p>
                </div>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {category.tools.map((tool) => (
                    <Link key={tool.href} href={tool.href} className="group rounded-2xl border border-gray-800 bg-gray-900/70 p-6 transition-all hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-gray-900">
                      <div className="flex items-start gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-2xl font-bold text-blue-300" aria-hidden="true">{tool.icon}</span>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{tool.tag}</span>
                          <h3 className="mt-1 text-xl font-bold text-white transition-colors group-hover:text-blue-300">{tool.title}</h3>
                          <p className="mt-2 leading-6 text-gray-400">{tool.description}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section className="mt-16 grid gap-6 rounded-3xl border border-gray-800 bg-gray-900/60 p-6 md:grid-cols-2 md:p-8" aria-labelledby="tool-method-title">
            <div>
              <h2 id="tool-method-title" className="text-2xl font-bold text-white">Use a result as evidence, not a verdict</h2>
              <p className="mt-4 leading-7 text-gray-300">A browser cannot read every hardware setting directly. Each diagnostic page explains what it measures, what can alter the result, and how many trials to run. DPI is a ruler-based effective estimate; polling rate is browser event cadence; short click intervals are evidence to review—not an automatic warranty diagnosis.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Complete the setup loop</h2>
              <p className="mt-4 leading-7 text-gray-300">Start with the hardware signal, convert it into a CS2 setting, then validate that setting under movement. Compare with the <Link href="/pro" className="text-blue-400 hover:underline">pro settings database</Link> for context and use the <Link href="/play" className="text-blue-400 hover:underline">aim trainer</Link> to judge control rather than copying a number blindly.</p>
            </div>
          </section>

          <section className="mt-12 rounded-3xl border border-blue-500/25 bg-gradient-to-r from-blue-600/15 to-purple-600/15 p-7 text-center">
            <h2 className="text-2xl font-bold text-white">From measurement to practice</h2>
            <p className="mx-auto mt-3 max-w-2xl leading-7 text-gray-300">Once DPI, eDPI, and input behavior look stable, keep the setup fixed long enough to measure your own performance.</p>
            <Link href="/play/quick-warmup" className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500">Start a quick warmup</Link>
          </section>
        </div>
      </main>
    </div>
  );
}
