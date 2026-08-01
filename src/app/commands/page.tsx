import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { commands } from '@/data/commands';
import TrackedLink from '@/components/ui/TrackedLink';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';
import LandingTaskCTA from '@/components/growth/LandingTaskCTA';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'CS2 Practice Config: Complete Copy-Paste Commands',
  description:
    'Copy a complete CS2 practice config for a private server, understand what each group does, restore defaults, or open a focused page for one command or bind.',
  keywords: [
    'cs2 practice config',
    'cs2 practice config copy paste',
    'cs2 practice commands',
    'cs2 practice commands copy paste',
    'cs2 private server config',
  ],
  alternates: { canonical: '/commands' },
  openGraph: {
    title: 'CS2 Practice Config — Complete Copy-Paste Setup',
    description:
      'Copy a complete private-server practice config, see its purpose and reset block, or open a focused command page.',
    url: '/commands',
    type: 'website',
  },
};

const COMPLETE_PRACTICE_CONFIG = `// CS2 private practice server config
sv_cheats 1
sv_infinite_ammo 1
sv_showimpacts 1
sv_grenade_trajectory_prac_pipreview 1
ammo_grenade_limit_total 5
bind "n" "noclip"
bind "j" "sv_rethrow_last_grenade"
mp_warmup_end
mp_restartgame 1`;

const RESTORE_PRACTICE_DEFAULTS = `// Restore the settings changed above
sv_infinite_ammo 0
sv_showimpacts 0
sv_grenade_trajectory_prac_pipreview 0
ammo_grenade_limit_total 4
unbind "n"
unbind "j"
sv_cheats 0`;

const itemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: commands.map((cmd, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    url: `https://www.cs2practice.com/commands/${cmd.slug}`,
    name: cmd.title,
  })),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Commands', item: 'https://www.cs2practice.com/commands' },
  ],
};

const categoryLabels: Record<string, { label: string; color: string }> = {
  bind: { label: 'Bind', color: 'bg-blue-600/20 text-blue-400' },
  console: { label: 'Console', color: 'bg-purple-600/20 text-purple-400' },
  practice: { label: 'Practice', color: 'bg-green-600/20 text-green-400' },
};

const difficultyLabels: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'text-green-400' },
  intermediate: { label: 'Intermediate', color: 'text-yellow-400' },
  advanced: { label: 'Advanced', color: 'text-orange-400' },
};

export default async function CommandsHubPage() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const localizedCommands: Record<string, { title: string; description: string }> = {
    'jumpthrow-bind': { title: 'CS2 跳投绑定', description: '稳定完成烟雾弹跳投，并保存到 autoexec。' },
    'plant-bomb-bind': { title: '一键下包绑定', description: '减少残局中的下包操作失误。' },
    'scroll-wheel-jump-bind': { title: '滚轮跳绑定', description: '用滚轮触发跳跃，提高连续跳跃稳定性。' },
    'fps-max-bind': { title: 'FPS 上限设置', description: '设置、切换或取消帧率上限。' },
    'bind-say-message': { title: '聊天消息绑定', description: '一键发送常用报点和队伍消息。' },
    'cheats-commands-list': { title: '训练服指令大全', description: '私服练习常用的 sv_cheats 指令合集。' },
    'noclip-bind': { title: '穿墙飞行绑定', description: '快速移动到投掷点，提高道具练习效率。' },
    'bhop-console': { title: '连跳训练指令', description: '在私人服务器中配置连跳与空中加速。' },
    'esp-command-practice': { title: '透视练习指令', description: '仅用于私服预瞄和站位练习。' },
  };
  const legalCommands = commands.filter((command) =>
    ['jumpthrow-bind', 'plant-bomb-bind', 'scroll-wheel-jump-bind', 'fps-max-bind', 'bind-say-message'].includes(command.slug)
  );
  const practiceCommands = commands.filter((command) =>
    ['cheats-commands-list', 'noclip-bind', 'bhop-console', 'esp-command-practice'].includes(command.slug)
  );

  const renderCommandCard = (cmd: (typeof commands)[number]) => {
    const cat = categoryLabels[cmd.category] ?? categoryLabels.bind;
    const diff = difficultyLabels[cmd.difficulty] ?? difficultyLabels.beginner;
    const localized = localizedCommands[cmd.slug];
    const categoryName = zh ? ({ bind: '按键绑定', console: '控制台', practice: '训练服' }[cmd.category] ?? cat.label) : cat.label;
    const difficultyName = zh ? ({ beginner: '入门', intermediate: '进阶', advanced: '高级' }[cmd.difficulty] ?? diff.label) : diff.label;
    return (
      <TrackedLink
        key={cmd.slug}
        href={`/commands/${cmd.slug}`}
        eventName="hub_item_click"
        eventParams={{ hub: 'commands', item: cmd.slug, category: cmd.category }}
        className="group block rounded-2xl bg-gray-800 p-6 transition-all hover:bg-gray-700 hover:ring-2 hover:ring-blue-500"
      >
        <div className="mb-3 flex items-center gap-2">
          <span className={`rounded px-2 py-1 text-xs font-medium ${cat.color}`}>{categoryName}</span>
          <span className={`text-xs font-medium ${diff.color}`}>{difficultyName}</span>
        </div>
        <h3 className="text-xl font-bold transition-colors group-hover:text-blue-400">{zh ? localized?.title ?? cmd.title : cmd.title}</h3>
        <p className="mt-2 text-sm text-gray-400">{zh ? localized?.description ?? cmd.description : cmd.description}</p>
        {!zh && <p className="mt-4 text-xs text-gray-500">Target query: {cmd.primaryKeyword}</p>}
      </TrackedLink>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          <header className="mb-10">
            <h1 className="text-4xl font-bold text-white mb-3">{zh ? 'CS2 完整训练配置：复制、用途与恢复默认' : 'CS2 Practice Config: Copy, Run, and Restore'}</h1>
            {zh && <p className="max-w-3xl text-lg text-gray-400">复制一套仅用于私人服务器的完整训练配置，了解每组指令的用途和恢复方式；跳投、连跳、穿墙飞行等单一任务继续由各自子页承接。</p>}
            <p className={`${zh ? 'hidden' : ''} text-gray-400 text-lg max-w-2xl`}>
              Copy one complete private-server practice config, see what it changes and how to
              restore it. Need one specific bind or command instead? The focused pages below keep
              jumpthrow, bhop, noclip, ESP, and other tasks separate.
            </p>

            <LandingTaskCTA
              sourcePage="/commands"
              queryCluster="cs2_practice_config"
              title={zh ? '先完成当前配置任务' : 'Finish the config task you came for'}
              description={zh ? '复制完整训练配置，进入单项指令页，或配置完成后做一次短训练。' : 'Copy the complete practice setup, open the exact command page you need, or test your mechanics after configuration.'}
              actions={[
                {
                  href: '#complete-practice-config',
                  label: zh ? '打开完整训练配置' : 'Open the complete practice config',
                  uiSource: 'commands_hero_config',
                  variant: 'primary',
                },
                {
                  href: '#practice-command-pages',
                  label: zh ? '查找具体指令' : 'Find a specific command',
                  uiSource: 'commands_hero_leaf_pages',
                  variant: 'secondary',
                },
                {
                  href: '/play/quick-warmup',
                  label: zh ? '配置后进行 90 秒训练' : 'Run a 90-second check after setup',
                  uiSource: 'commands_hero_training',
                  variant: 'tertiary',
                },
              ]}
              className="mt-6"
            />
          </header>

          <section id="complete-practice-config" className="mb-12 scroll-mt-24 rounded-2xl border border-green-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-300">{zh ? '私人服务器完整配置' : 'Complete private-server config'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? '复制一次，即可练枪线、投掷物和跑图' : 'Copy once for aim feedback, grenades, and map movement'}</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">
              {zh
                ? '这套配置开启无限弹药、弹着点、投掷物轨迹，并把 N/J 设为穿墙飞行和重新投掷。仅在你控制的本地或私人服务器使用；如果按键已有用途，请先换成空闲键。'
                : 'This setup enables infinite ammo, impact markers, grenade trajectory, noclip on N, and grenade rethrow on J. Use it only on a local or private server you control. Change N/J first if they already have personal binds.'}
            </p>
            <CommandCodeBlock code={COMPLETE_PRACTICE_CONFIG} label={zh ? '完整训练配置' : 'Complete practice config'} commandSlug="practice-config" />
            <h3 className="mt-6 text-lg font-semibold text-white">{zh ? '恢复本页改动' : 'Restore what this block changed'}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              {zh
                ? '下面只恢复这段配置修改的变量，并解除 N/J。若这两个键原本有绑定，请重新写回自己的绑定；离开本地地图也会重置服务器侧变量。'
                : 'This reset only reverses values changed by the block and unbinds N/J. Reapply your own N/J binds if you had them; leaving the local map also resets server-side practice variables.'}
            </p>
            <CommandCodeBlock code={RESTORE_PRACTICE_DEFAULTS} label={zh ? '恢复块' : 'Reset block'} commandSlug="practice-config-reset" />
          </section>

          <section id="practice-command-pages" className="mb-12 grid scroll-mt-24 gap-4 md:grid-cols-3">
            <TrackedLink
              href="/commands/jumpthrow-bind"
              eventName="hub_path_click"
              eventParams={{ hub: 'commands', path: 'essential_binds' }}
              className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5 hover:border-blue-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '在线对战' : 'Play online'}</span>
              <h2 className="mt-2 text-xl font-bold text-white">{zh ? '匹配可用绑定' : 'Matchmaking-legal binds'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '跳投、下包、滚轮跳、FPS 上限和聊天绑定。' : 'Jumpthrow, plant, scroll jump, FPS cap, and chat binds.'}</p>
            </TrackedLink>
            <TrackedLink
              href="/commands/cheats-commands-list"
              eventName="hub_path_click"
              eventParams={{ hub: 'commands', path: 'practice_server' }}
              className="rounded-xl border border-green-500/30 bg-green-500/10 p-5 hover:border-green-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-green-300">{zh ? '私人服务器' : 'Private server'}</span>
              <h2 className="mt-2 text-xl font-bold text-white">{zh ? '训练指令' : 'Practice commands'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '穿墙飞行、投掷物轨迹、连跳、无限弹药和透视练习。' : 'Noclip, grenade trajectory, bhop, infinite ammo, and visibility.'}</p>
            </TrackedLink>
            <TrackedLink
              href="/play/quick-warmup"
              eventName="content_to_training_click"
              eventParams={{ source_page: 'commands_hub', destination: 'quick_warmup' }}
              className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-5 hover:border-purple-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-purple-300">{zh ? '基本功' : 'Mechanics'}</span>
              <h2 className="mt-2 text-xl font-bold text-white">{zh ? '配置后开始热身' : 'Warm up after setup'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '指令提高重复练习效率，90 秒热身帮助你进入瞄准状态。' : 'Commands improve repetition; the 90-second routine prepares your aim.'}</p>
            </TrackedLink>
          </section>

          <section className="mb-12">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '官方服务器' : 'Official servers'}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{zh ? '常用 CS2 绑定' : 'Essential CS2 binds'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '可用于 Premier、竞技模式、FaceIt 和普通匹配。' : 'Safe for Premier, Competitive, FaceIt, and normal matchmaking.'}</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">{legalCommands.map(renderCommandCard)}</div>
          </section>

          <section className="mb-16">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-300">{zh ? '仅限私人服务器' : 'Private servers only'}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{zh ? '训练服指令' : 'Practice-server commands'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '这些指令需要服务器控制权或 sv_cheats 1，不能用于匹配。' : 'These require server control or `sv_cheats 1`; they do not work in matchmaking.'}</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">{practiceCommands.map(renderCommandCard)}</div>
          </section>

          {/* SEO Content */}
          {zh ? <article className="max-w-3xl space-y-6 border-t border-gray-800 pt-12 text-gray-300"><h2 className="text-2xl font-bold text-white">匹配绑定与训练指令</h2><p>CS2 指令主要分为两类。跳投、下包、滚轮跳、聊天和 FPS 设置属于普通绑定，可以用于官方匹配和第三方平台，也可以保存到 autoexec。</p><p>穿墙飞行、连跳、无限弹药、投掷物轨迹和透视练习需要私人服务器及 <code className="rounded bg-gray-800 px-1.5 py-0.5 text-green-400">sv_cheats 1</code>。它们用于学习地图、投掷物和预瞄位置，在匹配服务器中会被服务端禁用。</p><h2 className="text-2xl font-bold text-white">推荐设置顺序</h2><ol className="list-decimal space-y-2 pl-6"><li>先配置跳投和滚轮跳，解决最常见的操作一致性问题。</li><li>需要练习投掷物时，再建立私人训练服并开启轨迹、重新投掷和穿墙飞行。</li><li>设置完成后，用 90 秒热身检查灵敏度和基本瞄准状态。</li></ol><p>这些绑定不会替代瞄准训练。绑定解决操作时机，灵敏度和训练流程解决鼠标控制问题。</p></article> : <article className="border-t border-gray-800 pt-12 text-gray-300 space-y-8 max-w-3xl">
            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Two kinds of commands: matchmaking-legal and practice-only</h2>
              <p>
                CS2 has hundreds of console commands. They split cleanly into two groups, and which
                group a command lives in changes everything about how you use it.
              </p>
              <p className="mt-3">
                <strong className="text-white">Matchmaking-legal binds</strong> are the ones every
                pro config includes. Jumpthrow, plant bomb, scroll wheel jump, chat callouts,
                fps_max — they use vanilla CS2 commands, work on Premier, Competitive, FaceIt, ESEA
                and pro tournaments, and you can put them in your autoexec to survive a restart.
                They fix timing and muscle-memory problems your hands can&apos;t solve.
              </p>
              <p className="mt-3">
                <strong className="text-white">Practice-only commands</strong> require{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                and only run on private servers. Noclip, bhop, ESP, infinite ammo, grenade
                trajectory. Useless in real games, but the fastest way to learn lineups, off-angles,
                and movement tech is on a practice server with these enabled.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">The binds most players set up first</h2>
              <p>
                Rough order of how much they change your rounds:
              </p>
              <ol className="list-decimal pl-6 space-y-3 mt-3">
                <li>
                  <Link href="/commands/jumpthrow-bind" className="text-blue-400 hover:underline font-medium">
                    Jumpthrow bind
                  </Link>{' '}
                  — pixel-consistent smoke lineups. Probably the highest-impact single bind in CS2.
                </li>
                <li>
                  <Link href="/commands/plant-bomb-bind" className="text-blue-400 hover:underline font-medium">
                    Plant bomb bind
                  </Link>{' '}
                  — never miss the plant in a 1v1 retake. Pairs with full buy binds.
                </li>
                <li>
                  <Link href="/commands/scroll-wheel-jump-bind" className="text-blue-400 hover:underline font-medium">
                    Scroll wheel jump
                  </Link>{' '}
                  — catches the jump frame spacebar timing misses. Required for bhop too.
                </li>
                <li>
                  <Link href="/commands/fps-max-bind" className="text-blue-400 hover:underline font-medium">
                    fps_max setup
                  </Link>{' '}
                  — cap your frame rate to your monitor refresh, uncap it for benchmarks. Quietly
                  fixes screen tearing and input judder.
                </li>
                <li>
                  <Link href="/commands/bind-say-message" className="text-blue-400 hover:underline font-medium">
                    Chat message binds
                  </Link>{' '}
                  — one-keystroke callouts for &ldquo;rotate B&rdquo;, &ldquo;need util&rdquo;, end-of-match
                  gg.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Practice-server commands (sv_cheats 1)</h2>
              <p>
                For learning the map and lineups on a private server with bots:
              </p>
              <ul className="list-disc pl-6 space-y-3 mt-3">
                <li>
                  <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline font-medium">
                    Full sv_cheats commands list
                  </Link>{' '}
                  — the master reference. Buddha (replaces god), noclip, infinite ammo, impact
                  markers, grenade trajectory, the lot.
                </li>
                <li>
                  <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline font-medium">
                    Noclip bind
                  </Link>{' '}
                  — fly through walls to learn smoke lineups 5x faster. Pair with grenade trajectory
                  and rethrow for a tight feedback loop.
                </li>
                <li>
                  <Link href="/commands/bhop-console" className="text-blue-400 hover:underline font-medium">
                    Bhop console commands
                  </Link>{' '}
                  — sv_enablebunnyhopping, sv_staminajumpcost, sv_airaccelerate. Default-speed and
                  unrestricted presets.
                </li>
                <li>
                  <Link href="/commands/esp-command-practice" className="text-blue-400 hover:underline font-medium">
                    ESP / see-through-walls
                  </Link>{' '}
                  — <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>{' '}
                  is the CS2 replacement for the old r_drawothermodels 2. Use it to drill off-angle
                  pre-aim.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">CS2 removed some classic commands. Here&apos;s the new equivalents.</h2>
              <p>
                If you searched for a wallhack or god-mode command and the console said &ldquo;Unknown
                command&rdquo;, that&apos;s because Source 2 deleted a handful of CS:GO-era commands.
                Replacements:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3">
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">god</code> →{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">buddha 1</code>{' '}
                  (you take damage but don&apos;t die)
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">r_drawothermodels 2</code> →{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>{' '}
                  or <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">toggle r_aoproxy_show 0 1</code>
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">enable_skeleton_draw</code>{' '}
                  → also <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>
                </li>
              </ul>
              <p className="mt-3">
                The{' '}
                <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline">
                  sv_cheats list
                </Link>{' '}
                page goes through each removed-and-replaced pair with the current syntax.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">All matchmaking-legal binds work on official servers</h2>
              <p>
                Every bind under the &ldquo;set up first&rdquo; section uses vanilla CS2 commands. None of
                them touch{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                or any of the practice-only commands. They&apos;re legal on Valve official
                matchmaking, Premier, FaceIt, ESEA, and every pro tournament. Pros use them. You
                won&apos;t get VAC-banned.
              </p>
              <p className="mt-3">
                The practice-server commands (noclip, bhop, ESP, full sv_cheats list) are blocked
                server-side on matchmaking — the flags are locked to 0, so trying to use them
                silently does nothing rather than triggering a ban. They&apos;re tools Valve
                explicitly provides for learning the map.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Pair them with the right sensitivity</h2>
              <p>
                Binds compensate for timing problems. They don&apos;t fix aim. If your spray
                transfer is bad because your sensitivity is too high, no bind will save you — start
                with the{' '}
                <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                  sensitivity converter
                </Link>{' '}
                or copy a{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">
                  pro player&apos;s full config
                </Link>{' '}
                instead.
              </p>
              <p className="mt-3">
                And once you have the binds and the sensitivity dialed in, the gap left is raw
                mechanics. The{' '}
                <Link href="/play" className="text-blue-400 hover:underline">
                  aim trainer
                </Link>{' '}
                covers that side.
              </p>
            </section>
          </article>}
        </div>
      </main>
    </div>
  );
}
