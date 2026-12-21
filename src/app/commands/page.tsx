import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { commands } from '@/data/commands';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';
import TrackedLink from '@/components/ui/TrackedLink';
import PracticeConfigWorkbench from '@/components/commands/PracticeConfigWorkbench';
import LandingTaskCTA from '@/components/growth/LandingTaskCTA';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import PracticeCommandDisclosure from '@/components/commands/PracticeCommandDisclosure';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'CS2 & CS:GO Practice Commands: Copy-Paste Config',
  description:
    'Copy the complete CS2 practice config — sv_cheats, infinite ammo, grenade trajectory and binds. CS:GO practice commands included, each one explained.',
  keywords: [
    'cs2 practice config',
    'cs2 practice config copy paste',
    'cs2 practice commands',
    'csgo commands for practice',
    'csgo training commands',
    'csgo practice map commands',
    'cs2 training commands',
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

// One-click combo blocks for the cs2 practice commands section below.
// commandSlug values reference slugs that exist in src/data/commands.ts,
// so copy events map onto the existing focused command pages.
const practiceCommandCombos: { slug: string; zhLabel: string; enLabel: string; code: string }[] = [
  {
    slug: 'cheats-commands-list',
    zhLabel: '组合 1：开启练习模式全套',
    enLabel: 'Combo 1: full practice-mode base setup',
    code: `sv_cheats 1\nmp_warmup_end\nmp_freezetime 0\nmp_limitteams 0\nmp_autoteambalance 0\nmp_roundtime 60\nmp_roundtime_defuse 60\nmp_buytime 9999\nmp_buy_anywhere 1`,
  },
  {
    slug: 'noclip-bind',
    zhLabel: '组合 2：投掷物点位练习',
    enLabel: 'Combo 2: grenade lineup practice',
    code: `sv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nsv_rethrow_last_grenade\nbind "n" "noclip"`,
  },
  {
    slug: 'cheats-commands-list',
    zhLabel: '组合 3：打 bot 压枪热身',
    enLabel: 'Combo 3: bot spray-control warmup',
    code: `bot_stop 1\nbot_place\nmp_respawn_on_death_ct 1\nmp_respawn_on_death_t 1\nsv_infinite_ammo 1\nsv_showimpacts 1`,
  },
  {
    slug: 'bhop-console',
    zhLabel: '组合 4：连跳与滚轮跳',
    enLabel: 'Combo 4: bhop and scroll-wheel jump',
    code: `sv_enablebunnyhopping 1\nsv_autobunnyhopping 1\nbind "mwheelup" "+jump"\nbind "mwheeldown" "+jump"`,
  },
  {
    slug: 'jumpthrow-bind',
    zhLabel: '组合 5：手动跳投与重投',
    enLabel: 'Combo 5: manual throw and rethrow',
    code: `bind "j" "sv_rethrow_last_grenade"`,
  },
];

// Direct-answer table content for the csgo training commands expansion.
// output = representative console echo after pasting the line on a private
// server in the current CS2 build; error = the most common failure text and fix.
const directAnswerCommands: {
  cmd: string;
  paste: string;
  purposeZh: string;
  purposeEn: string;
  availabilityZh: string;
  availabilityEn: string;
  output: string;
  errorZh: string;
  errorEn: string;
}[] = [
  {
    cmd: 'sv_cheats 1',
    paste: 'sv_cheats 1',
    purposeZh: '练习模式总开关，其余训练指令生效的前提。',
    purposeEn: 'The practice-mode master switch; the rest of the list depends on it.',
    availabilityZh: '当前版本可用；仅限你控制的私人服务器或离线地图，换图后回到 0。',
    availabilityEn: 'Works in the current build on private servers and offline maps you control; resets to 0 after a map change.',
    output: 'sv_cheats = 1 ( def. "0" ) game notify replicated - Allow cheat commands on this server.',
    errorZh: '在官方匹配里无法修改：sv_cheats 由服务端锁定为 0，先确认自己在私人服务器或离线地图再执行。',
    errorEn: 'It will not change in matchmaking: sv_cheats is locked to 0 server-side, so run it on a private server or offline map you control.',
  },
  {
    cmd: 'mp_warmup_end',
    paste: 'mp_warmup_end',
    purposeZh: '结束热身阶段，直接进入正式回合验证你的回合设置。',
    purposeEn: 'Ends the warmup phase so your round settings take effect immediately.',
    availabilityZh: '当前版本可用，服务端设置，私服与离线地图均可。',
    availabilityEn: 'Works in the current build; a server setting that runs on private servers and offline maps.',
    output: 'Warmup has ended.',
    errorZh: '热身已经结束时执行没有效果，属正常；想重新进入热身用 mp_warmup_start 1。',
    errorEn: 'No effect if warmup already ended, which is normal; use mp_warmup_start 1 to restart it.',
  },
  {
    cmd: 'mp_freezetime 0',
    paste: 'mp_freezetime 0',
    purposeZh: '取消开局冻结时间，重复练习不用每回合等待。',
    purposeEn: 'Removes the buy-freeze countdown so repeated drills never wait.',
    availabilityZh: '当前版本可用；换图后回到默认值，需重新执行或写进练习配置。',
    availabilityEn: 'Works in the current build; reverts to the default after a map change, so re-run it or bake it into your practice config.',
    output: 'mp_freezetime = 0 ( def. "6" ) game notify replicated - Number of seconds players have before the round starts.',
    errorZh: '指令本身很少报错；常见问题是换图后回到默认值，把整段配置重新 exec 一次即可。',
    errorEn: 'The command itself rarely errors; the common issue is the default coming back after a map change — re-exec your practice config.',
  },
  {
    cmd: 'mp_roundtime 60',
    paste: 'mp_roundtime 60',
    purposeZh: '回合延长到 60 分钟，一个回合内反复练同一条枪线。',
    purposeEn: 'Extends the round to 60 minutes so one drill runs without round resets.',
    availabilityZh: '当前版本可用，上限 60；炸弹图需另配 mp_roundtime_defuse 60。',
    availabilityEn: 'Works in the current build with a cap of 60; bomb maps also need mp_roundtime_defuse 60.',
    output: 'mp_roundtime = 60 ( def. "1.72" ) game notify replicated - Round time, in minutes.',
    errorZh: '更大的数值会被钳制到 60；只改 mp_roundtime 不改 mp_roundtime_defuse 时，下包图回合时长不变。',
    errorEn: 'Larger values are clamped to 60; on bomb maps the round stays short unless mp_roundtime_defuse is set too.',
  },
  {
    cmd: 'bot_kick',
    paste: 'bot_kick',
    purposeZh: '清空场上所有 bot，从干净地图开始练习。',
    purposeEn: 'Clears every bot so you start the drill from a clean map.',
    availabilityZh: '当前版本可用，无需 sv_cheats，私服与离线地图均可。',
    availabilityEn: 'Works in the current build without sv_cheats on private servers and offline maps.',
    output: 'Kicked all bots from the server.',
    errorZh: '场上没有 bot 时无任何反馈，属正常；加回 bot 用 bot_add，固定站位用 bot_place。',
    errorEn: 'No feedback when there are no bots, which is normal; use bot_add to bring them back and bot_place to pin one down.',
  },
  {
    cmd: 'bot_place',
    paste: 'bot_place',
    purposeZh: '在准星指向的位置放置一个静止 bot，固定对枪目标。',
    purposeEn: 'Pins a frozen bot where your crosshair points for a fixed target.',
    availabilityZh: '当前版本可用，需要 sv_cheats 1，仅限私人服务器。',
    availabilityEn: 'Works in the current build with sv_cheats 1 on private servers only.',
    output: '(无直接回显；准星指向处出现一个静止 bot)',
    errorZh: '提示需要 cheats：先执行 sv_cheats 1；bot 面向由准星决定，站到射击位再执行。',
    errorEn: 'If cheats are off the command does nothing: run sv_cheats 1 first, then place the bot from your shooting position.',
  },
  {
    cmd: 'mp_respawn_on_death_ct 1',
    paste: 'mp_respawn_on_death_ct 1\nmp_respawn_on_death_t 1',
    purposeZh: '死亡立即重生，压枪与对枪循环不中断。',
    purposeEn: 'Respawns you instantly on death so spray and duel loops never stall.',
    availabilityZh: '当前版本可用，服务端设置；换图后失效需重新执行。',
    availabilityEn: 'Works in the current build as a server setting; re-run it after a map change.',
    output: 'mp_respawn_on_death_ct = 1 ( def. "0" ) game notify replicated - CT players respawn immediately after death.',
    errorZh: '只开 CT 忘了 T 侧会导致换边后行为不一致：两条都要执行。',
    errorEn: 'Enabling only the CT line causes side-dependent behavior: run both lines every time.',
  },
  {
    cmd: 'sv_infinite_ammo 1',
    paste: 'sv_infinite_ammo 1',
    purposeZh: '无限弹药，专注枪线与弹道而不补给。',
    purposeEn: 'Infinite ammo so you focus on lineups and spray paths, not resupplying.',
    availabilityZh: '当前版本可用，需要 sv_cheats 1；换图后回到 0。',
    availabilityEn: 'Works in the current build with sv_cheats 1; resets to 0 after a map change.',
    output: 'sv_infinite_ammo = 1 ( def. "0" ) game cheat notify replicated - Unlimited ammo (2 = unlimited reserve only).',
    errorZh: 'cannot be set with cheats off：先执行 sv_cheats 1 再重试；填 2 表示只锁备弹，主弹匣照常消耗。',
    errorEn: 'cannot be set with cheats off: run sv_cheats 1 first. Value 2 locks only the reserve while the magazine still empties.',
  },
  {
    cmd: 'sv_grenade_trajectory_prac_pipreview 1',
    paste: 'sv_grenade_trajectory_prac_pipreview 1',
    purposeZh: '投掷物画线轨迹加画中画预览，练点位的核心反馈。',
    purposeEn: 'Draws grenade trajectories with a picture-in-picture preview — the core lineup feedback.',
    availabilityZh: '当前版本可用（CS2 新名称），需要 sv_cheats 1，仅限私人服务器。',
    availabilityEn: 'Works in the current build under the CS2 name with sv_cheats 1 on private servers only.',
    output: 'sv_grenade_trajectory_prac_pipreview = 1 ( def. "0" ) game cheat replicated - Preview grenade trajectory.',
    errorZh: 'cannot be set with cheats off：先 sv_cheats 1；CS:GO 时代的旧轨迹指令报 Unknown command 时，改用本条现名。',
    errorEn: 'cannot be set with cheats off: run sv_cheats 1 first. If a CS:GO-era trajectory command returns Unknown command, use this current name instead.',
  },
  {
    cmd: 'bind "n" "noclip"',
    paste: 'bind "n" "noclip"',
    purposeZh: '把穿墙飞行绑到 n 键，往返投掷点位检查落点。',
    purposeEn: 'Bind free-fly movement to N so you can hop between lineup spots.',
    availabilityZh: '绑定本身当前可用；noclip 生效需 sv_cheats 1，仅限私人服务器。',
    availabilityEn: 'The bind itself works in the current build; noclip only takes effect with sv_cheats 1 on private servers.',
    output: '(无直接回显；key_findbinding noclip 可确认该键已绑定)',
    errorZh: '按键被占用时报 bind: unable to bind to key：换一个键或先 unbind；sv_cheats 0 时按 n 不生效。',
    errorEn: 'An occupied key returns bind: unable to bind to key — pick another key or unbind first. With sv_cheats 0, pressing N does nothing.',
  },
];

const extendedPracticeGroups: {
  titleZh: string;
  titleEn: string;
  lines: [command: string, purposeZh: string, purposeEn: string, access: 'host' | 'cheats'][];
}[] = [
  {
    titleZh: '回合与重生',
    titleEn: 'Rounds and respawns',
    lines: [
      ['sv_cheats 1', '开启后续调试辅助', 'Enable the practice helpers below', 'host'],
      ['mp_freezetime 0', '取消开局冻结时间', 'Remove the start-of-round freeze', 'host'],
      ['mp_roundtime 60', '延长通用回合计时', 'Extend the general round timer', 'host'],
      ['mp_roundtime_defuse 60', '延长拆弹模式回合计时', 'Extend the bomb-defusal round timer', 'host'],
      ['mp_limitteams 0', '取消队伍人数差限制', 'Remove the team-size difference limit', 'host'],
      ['mp_autoteambalance 0', '关闭自动平衡队伍', 'Turn off automatic team balancing', 'host'],
      ['mp_respawn_on_death_ct 1', '让 CT 死亡后重生', 'Respawn CT players after death', 'host'],
      ['mp_respawn_on_death_t 1', '让 T 死亡后重生', 'Respawn T players after death', 'host'],
    ],
  },
  {
    titleZh: '购买、弹药与机器人',
    titleEn: 'Buying, ammo, and bots',
    lines: [
      ['mp_buytime 9999', '延长购买时间', 'Extend the buy window', 'host'],
      ['mp_buy_anywhere 1', '允许两队在购买区外购买', 'Let both teams buy outside buy zones', 'host'],
      ['sv_infinite_ammo 1', '练习时不消耗弹药', 'Practice without depleting ammo', 'cheats'],
      ['ammo_grenade_limit_total 5', '将可携带的投掷物总数设为 5', 'Set the total grenade carry limit to five', 'host'],
      ['bot_kick', '先移除现有机器人', 'Remove existing bots first', 'host'],
      ['bot_add_ct', '尝试添加一名 CT 机器人', 'Try to add one CT bot', 'host'],
      ['bot_stop 1', '让机器人停止移动', 'Stop bots from moving', 'cheats'],
    ],
  },
  {
    titleZh: '投掷预览与弹着点',
    titleEn: 'Grenade preview and bullet impacts',
    lines: [
      ['sv_grenade_trajectory_prac_pipreview 1', '开启投掷物画中画预览', 'Enable the picture-in-picture grenade preview', 'cheats'],
      ['sv_showimpacts 1', '显示弹着点', 'Show bullet impact markers', 'cheats'],
      ['sv_showimpacts_time 5', '让弹着点标记保留 5 秒', 'Keep impact markers visible for five seconds', 'cheats'],
    ],
  },
];

const extendedPracticeConfig = extendedPracticeGroups
  .map(({ titleEn, lines }) => `// ${titleEn}\n${lines.map(([command]) => command).join('\n')}`)
  .join('\n\n');

export default async function CommandsHubPage() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const localizedCommands: Record<string, { title: string; description: string }> = {
    'jumpthrow-bind': { title: 'CS2 跳投绑定', description: '旧复合输入为何失效、手动跳投及绑定排错。' },
    'plant-bomb-bind': { title: '一键下包绑定', description: '减少残局中的下包操作失误。' },
    'scroll-wheel-jump-bind': { title: '滚轮跳绑定', description: '用滚轮触发跳跃，提高连续跳跃稳定性。' },
    'fps-max-bind': { title: 'FPS 上限设置', description: '设置、切换或取消帧率上限。' },
    'bind-say-message': { title: '聊天消息绑定', description: '一键发送常用报点和队伍消息。' },
    'cheats-commands-list': { title: '训练服指令大全', description: '私服练习常用的 sv_cheats 指令合集。' },
    'noclip-bind': { title: '穿墙飞行绑定', description: '快速移动到投掷点，提高道具练习效率。' },
    'bhop-console': { title: '连跳训练指令', description: '在私人服务器中配置连跳与空中加速。' },
    'esp-command-practice': { title: '私人服务器骨骼显示', description: '官方 sv_cheats 指令，只用于离线或私人服务器的预瞄核对。' },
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
            <Link href="/commands/config-troubleshooter" className="mb-4 inline-block text-blue-400 underline">{zh ? '配置不生效？按症状排错 →' : 'Config not working? Troubleshoot by symptom →'}</Link>
            <h1 className="text-4xl font-bold text-white mb-3">{zh ? 'CS2 完整训练配置：选择、复制与下载' : 'CS2 Practice Config: Choose, Copy, and Download'}</h1>
            {zh && <p className="max-w-3xl text-lg text-gray-400">复制一套仅用于私人服务器的完整训练配置，了解每组指令的用途和恢复方式；跳投、连跳、穿墙飞行等单一任务继续由各自子页承接。</p>}
            <p className={`${zh ? 'hidden' : ''} text-gray-400 text-lg max-w-2xl`}>
              Copy one complete private-server practice config, see what it changes and how to
              disable the helpers. Need one specific bind or command instead? The focused pages below keep
              jumpthrow, bhop, noclip, visibility overlays, and other tasks separate.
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

          <section id="training-commands-direct-answer" className="mb-12 scroll-mt-24 rounded-2xl border border-blue-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '训练指令直答' : 'Training commands, answered directly'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? '训练指令核心十条：一张表' : 'The ten core training commands in one table'}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {zh
                ? '这套 csgo training commands 在 Source 2 里基本原样沿用，就是今天 cs2 practice commands 的当前语法：先跑 sv_cheats 1，再按场景叠加。下表先给直答，逐条的作用、可用性、粘贴后的真实回显与报错修正紧随其后；要一次生成 practice config cs2 风格的完整配置，用本页的完整训练配置工具。'
                : 'These csgo training commands carry over almost unchanged into Source 2 — they are the current cs2 practice commands syntax: run sv_cheats 1 first, then stack groups by scenario. The table answers first; purpose, availability, real console output, and error fixes follow per command. To build a practice config cs2 style setup in one step, use the workbench on this page.'}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-xs uppercase tracking-wide text-gray-400">
                    <th className="py-2 pr-4">{zh ? '指令' : 'Command'}</th>
                    <th className="py-2 pr-4">{zh ? '作用' : 'Purpose'}</th>
                    <th className="py-2">{zh ? '当前版本可用性' : 'Current-version availability'}</th>
                  </tr>
                </thead>
                <tbody>
                  {directAnswerCommands.map((item) => (
                    <tr key={item.cmd} className="border-b border-gray-800 align-top">
                      <td className="py-2 pr-4 font-mono text-green-400">{item.cmd}</td>
                      <td className="py-2 pr-4 text-gray-300">{zh ? item.purposeZh : item.purposeEn}</td>
                      <td className="py-2 text-gray-400">{zh ? item.availabilityZh : item.availabilityEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-gray-400">{zh ? '十条对应的一整段，私人服务器控制台逐行粘贴或一次全贴：' : 'The same ten as one paste-ready block for the private-server console:'}</p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{directAnswerCommands.map((item) => item.paste).join('\n')}</pre>
            <h3 className="mt-8 text-lg font-bold text-white">{zh ? '逐条说明：作用、可用性、实测回显与报错修正' : 'Per command: purpose, availability, console output, and error fixes'}</h3>
            <ol className="mt-4 space-y-4">
              {directAnswerCommands.map((item, idx) => (
                <li key={item.cmd} className="rounded-xl border border-gray-800 bg-gray-950 p-4">
                  <p className="font-mono text-green-400">{idx + 1}. {item.cmd}</p>
                  <p className="mt-2 text-sm text-gray-300">{zh ? item.purposeZh : item.purposeEn}</p>
                  <p className="mt-1 text-sm text-gray-400">{zh ? item.availabilityZh : item.availabilityEn}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-gray-400">{zh ? '粘贴后控制台回显' : 'Console output after pasting'}</p>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-3 font-mono text-xs text-green-400">{item.output}</pre>
                  <p className="mt-2 text-sm text-gray-400"><span className="font-semibold text-white">{zh ? '常见报错与修正：' : 'Common error and fix: '}</span>{zh ? item.errorZh : item.errorEn}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-xl border border-blue-500/30 bg-blue-500/10 p-5">
              <h3 className="text-lg font-bold text-white">{zh ? '练后 90 秒定位检查' : 'The 90-second positioning check after practice'}</h3>
              <p className="mt-2 text-sm text-gray-300">
                {zh
                  ? '把 cs2 training commands 配进私人服务器后，用 90 秒定位检查确认手感：先在下方完整训练配置工具（PracticeConfigWorkbench）里按练习目的一键复制或下载练习配置，'
                  : 'Once these cs2 training commands are live on your server, run the 90-second positioning check: pick your practice task and copy or download the setup from the practice config workbench below, then '}
                <Link href="#complete-practice-config" className="text-blue-400 hover:underline">{zh ? '生成完整训练配置' : 'generate the config'}</Link>
                {zh ? '；再到 ' : ', then run the '}
                <TrackedLink href="/play/warmup" eventName="content_to_training_click" eventParams={{ source_page: 'commands_hub', destination: 'warmup' }} className="text-blue-400 hover:underline">{zh ? '90 秒热身' : '90-second warmup'}</TrackedLink>
                {zh ? '完成准星定位与跟枪检查。' : ' to finish the crosshair-placement and tracking check.'}
              </p>
            </div>
          </section>

          <section id="complete-practice-config" className="mb-12 scroll-mt-24 rounded-2xl border border-green-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-300">{zh ? '私人服务器完整配置' : 'Complete private-server config'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? '复制一次，即可练枪线、投掷物和跑图' : 'Copy once for aim feedback, grenades, and map movement'}</h2>
            <PracticeConfigWorkbench zh={zh} />
          </section>

          <div className="mb-12 space-y-8 rounded-2xl border border-blue-500/30 bg-gray-900 p-6 text-sm leading-relaxed text-gray-300">
            <section id="extended-practice-command-list" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? '完整分组命令清单：十条核心之外的常用命令，整段可复制' : 'Full grouped command list: copy one block with more than the core ten'}</h2>
              <p className="mt-3">{zh ? '这份 cs2 practice commands 清单在核心十条之外，补上了购买、队伍平衡、补充机器人和反馈时长设置。按回合、补给与机器人、反馈分组，可整段复制进练习配置。' : 'This cs2 practice commands block goes beyond the core ten with buy rules, team balancing, bot setup, and feedback duration. Copy all three groups into a single practice config.'}</p>
              <p className="mt-2">{zh ? '只在你控制的离线地图或私人服务器中使用。先备份配置，在空白练习地图运行：整段会移除所有现有机器人并尝试添加一个 CT，不会改按键或主动重开回合。不想改机器人时，删掉对应三行。' : 'Use only on an offline map or private server you control. Back up your config and start on a fresh practice map: the full block removes all existing bots and tries to add one CT. It does not change binds or explicitly restart the round. Delete the three bot lines if you want to leave bots alone.'}</p>
              <CommandCodeBlock
                commandSlug="cheats-commands-list"
                label={zh ? '复制完整 prac.cfg 指令块' : 'Copy the full prac.cfg block'}
                code={extendedPracticeConfig}
              />
            </section>

            <section id="extended-command-availability" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? '每条命令现行版本可用性标注' : 'Current CS2 availability, command by command'}</h2>
              <p className="mt-3">{zh ? '下表标注 CS2 私人练习中的使用条件，不代表匹配可用。服务器模式可能限制购买、重生或机器人的行为；本站未在当前客户端逐条实测，请在自己的地图中核对效果。' : 'The labels describe use in private CS2 practice, not matchmaking. The selected game mode can limit buying, respawns, or bots. These lines have not been individually tested in the current client; verify the effects on your own map.'}</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead><tr className="border-b border-gray-700 text-white">
                    <th scope="col" className="py-2 pr-4">{zh ? '指令' : 'Command'}</th>
                    <th scope="col" className="py-2 pr-4">{zh ? '作用' : 'What it does'}</th>
                    <th scope="col" className="py-2">{zh ? 'CS2 使用条件' : 'CS2 requirement'}</th>
                  </tr></thead>
                  <tbody>
                    {extendedPracticeGroups.flatMap(({ lines }) => lines.map(([command, purposeZh, purposeEn, access]) => (
                      <tr key={command} className="border-b border-gray-800 align-top">
                        <th scope="row" className="py-2 pr-4 font-normal text-green-400"><code>{command}</code></th>
                        <td className="py-2 pr-4">{zh ? purposeZh : purposeEn}</td>
                        <td className="py-2">{access === 'cheats' ? (zh ? '私人练习；需先开启 sv_cheats 1' : 'Private practice; requires sv_cheats 1') : (zh ? '私人练习；需服务器控制权' : 'Private practice; requires server control')}</td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="exec-prac-setup" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? '保存为 prac.cfg 并在控制台 exec prac 加载的步骤' : 'Save as prac.cfg and load it with exec prac'}</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-6">
                <li>{zh ? '在 Steam 库中右键点击 Counter-Strike 2 → 管理 → 浏览本地文件，再打开 ' : 'In your Steam library, right-click Counter-Strike 2 → Manage → Browse local files, then open '}<code>game/csgo/cfg</code>{zh ? '。' : '.'}</li>
                <li>{zh ? '把完整指令块粘贴到纯文本编辑器，每条保留一行，另存为 ' : 'Paste the full block into a plain-text editor, keep one command per line, and save it as '}<code>prac.cfg</code>{zh ? '。如果有文件类型选项，选“所有文件”；先备份已有同名文件。' : '. If the editor has a file type picker, choose “All files.” Back up any existing file with that name first.'}</li>
                <li>{zh ? '在游戏设置中启用开发者控制台，进入自己主持的离线练习地图，再打开控制台输入 ' : 'Enable the developer console in game settings, load an offline practice map you host, then open the console and enter '}<code>exec prac</code>{zh ? '。如果是独立私服，把文件放在服务器的 cfg 目录，并通过有权限的服务端控制台执行，而不是在普通客户端执行。' : '. On a dedicated private server, place the file in the server’s cfg directory and run it from an authorized server console rather than a regular client.'}</li>
                <li>{zh ? '查询 sv_infinite_ammo 确认设为 1，再试投一次道具。换图后若设置恢复默认，重新运行配置；注意每次加载都会再次执行机器人清场。' : 'Query sv_infinite_ammo to confirm it is set to 1, then throw a grenade to check the preview. Rerun the file if the next map resets your settings; every load runs the bot cleanup again.'}</li>
              </ol>
            </section>

            <section id="exec-prac-troubleshooting" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? 'exec prac 报错与版本差异对照' : 'exec prac errors and CS:GO-to-CS2 differences'}</h2>
              <dl className="mt-3 space-y-3">
                <div><dt className="font-semibold text-white">{zh ? '找不到 prac.cfg（couldn’t exec / unable to read file）' : 'File not found (couldn’t exec / unable to read file)'}</dt><dd>{zh ? '确认文件在当前安装的 game/csgo/cfg 内，而不是旧 CS:GO 教程里直接位于安装根目录下的 csgo/cfg。显示文件扩展名，排除 prac.cfg.txt。独立服务器不会读取你电脑上的文件。' : 'Check the active install’s game/csgo/cfg folder, not the root-level csgo/cfg path shown in older CS:GO guides. Show file extensions and rule out prac.cfg.txt. A dedicated server cannot read the file on your PC.'}</dd></div>
                <div><dt className="font-semibold text-white">{zh ? '文件读到了，但某条提示 Unknown command' : 'The file loads, but a line says Unknown command'}</dt><dd>{zh ? '如果是从 csgo training commands 或 csgo practice commands 教程迁来的文件，先找出报错的那一行。旧版 sv_grenade_trajectory 不是本清单的 CS2 画中画开关；要看练习预览，改用 sv_grenade_trajectory_prac_pipreview 1。' : 'If you migrated a file from a guide to csgo training commands or csgo practice commands, identify the exact line that failed. The old sv_grenade_trajectory is not CS2’s picture-in-picture switch; for the practice preview, use sv_grenade_trajectory_prac_pipreview 1.'}</dd></div>
                <div><dt className="font-semibold text-white">{zh ? 'cannot be set with cheats off，或设置被拒绝' : 'cannot be set with cheats off, or a setting is rejected'}</dt><dd>{zh ? '确认地图已加载、你有服务器控制权，而且 sv_cheats 1 排在依赖它的指令之前。若设置稍后被覆盖，等地图和模式加载完再执行；回合计时等设置可能要等下一回合才体现。' : 'Make sure the map is loaded, you control the server, and sv_cheats 1 comes before the helpers that need it. If the settings are overwritten later, run the file after the map and mode are loaded. Settings such as the round timer may not show until the next round.'}</dd></div>
              </dl>
              <Link href="/commands/config-troubleshooter" className="mt-3 inline-block text-blue-400 underline">{zh ? '继续按症状排查配置' : 'Troubleshoot by symptom'}</Link>
            </section>

            <section id="practice-workbench-mapping" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? '清单条目与上方配置工作台选项的对应关系' : 'How the list maps to the practice config workbench above'}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>{zh ? '所有预设：开启 sv_cheats 1 和 sv_infinite_ammo 1。' : 'All presets enable sv_cheats 1 and sv_infinite_ammo 1.'}</li>
                <li>{zh ? '弹着点练习：sv_showimpacts 设为 1，关闭投掷物画中画预览，投掷物携带上限设为 4。' : 'Impact feedback sets sv_showimpacts to 1, turns off grenade picture-in-picture, and sets the grenade carry limit to 4.'}</li>
                <li>{zh ? '投掷物练习：开启 sv_grenade_trajectory_prac_pipreview 1，设置 ammo_grenade_limit_total 5，关闭弹着点。' : 'Grenade practice sets sv_grenade_trajectory_prac_pipreview to 1 and ammo_grenade_limit_total to 5, and turns off impact markers.'}</li>
                <li>{zh ? '组合练习：同时开启弹着点与投掷物预览，投掷物携带上限为 5。' : 'Combined practice enables both impact markers and grenade preview, with a grenade carry limit of 5.'}</li>
                <li>{zh ? '“同时结束热身并重开当前回合”默认不勾选；勾选后附加 mp_warmup_end 和 mp_restartgame 1。这两条不会出现在上面的整段清单中。' : '“Also end warmup and restart the current round” is off by default. Checking it adds mp_warmup_end and mp_restartgame 1; neither line is in the full block above.'}</li>
              </ul>
              <p className="mt-3">{zh ? '购买、机器人、回合时长、队伍平衡、重生和弹着点保留时长都不在工作台选项中。需要时自行把相应行加到下载的配置；工作台的关闭代码只关闭辅助，不会撤销这些手动改动。' : 'Buy rules, bots, round length, team balancing, respawns, and impact marker duration are not workbench options. Add only the lines you need to the downloaded config. The workbench’s disable block does not undo those manual changes.'}</p>
            </section>

            <section id="extended-practice-command-faq" className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-white">{zh ? '清单 FAQ 补充' : 'More practice command FAQs'}</h2>
              <dl className="mt-3 space-y-4">
                <div>
                  <dt className="font-semibold text-white">{zh ? '旧的地图练习清单可以整段搬到 CS2 吗？' : 'Can I copy an old CS:GO map practice list straight into CS2?'}</dt>
                  <dd>{zh ? '搜索 csgo practice map commands 或 csgo map practice commands 找到的清单可能混用不同版本的语法。先确认每条 csgo training command 的用途，再分组迁移；投掷物预览从上面的 CS2 指令开始。' : 'Lists found by searching “csgo practice map commands” or “csgo map practice commands” may mix versions. Check what each csgo training command did before migrating it; start with the CS2 preview command above for grenade feedback.'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">{zh ? '私人服指令可以交给其他玩家执行吗？' : 'Can other players run the private-server config?'}</dt>
                  <dd>{zh ? '如果你是通过 practice server commands csgo 找到这里的，先区分客户端和服务端权限：玩家能读取自己的本地配置，但不能靠它更改服务器规则。应由服务器管理员加载。' : 'If you got here by searching “practice server commands csgo,” the key distinction is client versus server permissions: players can load local files, but those files don’t grant permission to change server rules. Have the server operator load the setup.'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">{zh ? '只想练一项，也要每次加载完整清单吗？' : 'Do I need to load the whole list for a single drill?'}</dt>
                  <dd>{zh ? '不用。查找 cs commands for practice 时，先按目标选预设：只看弹着点就选弹着点练习，只练道具就选投掷物练习。想临时重投时，先手动投一次，再在自己的地图中运行 sv_rethrow_last_grenade，无需加绑定。' : 'No. When choosing cs commands for practice, match the preset to the drill: Impact feedback for shot markers, Grenade practice for lineups. To replay a throw on your own map, throw once manually, then run sv_rethrow_last_grenade without adding a bind.'}</dd>
                </div>
              </dl>
              <p className="mt-5">
                {zh ? '先到' : 'Start in '}
                <Link href="#complete-practice-config" className="text-blue-400 underline">{zh ? '本页的训练配置工作台' : 'this page’s practice config workbench'}</Link>
                {zh ? '选择预设并复制或下载配置。确认游戏内生效后，再到' : ' to pick a preset and copy or download the config. After verifying it in-game, head to the '}
                <Link href="/" className="text-blue-400 underline">{zh ? '免费浏览器靶场' : 'free browser aim range'}</Link>
                {zh ? '练习鼠标控制；浏览器靶场不会加载或验证 CS2 配置。' : ' to work on mouse control. The browser range does not load or verify CS2 configs.'}
              </p>
            </section>
          </div>

          <section id="practice-command-pages" className="mb-12 grid scroll-mt-24 gap-4 md:grid-cols-3">
            <TrackedLink
              href="/commands/jumpthrow-bind"
              eventName="hub_path_click"
              eventParams={{ hub: 'commands', path: 'essential_binds' }}
              className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5 hover:border-blue-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '在线对战' : 'Play online'}</span>
              <h2 className="mt-2 text-xl font-bold text-white">{zh ? '绑定与输入限制' : 'Binds and input restrictions'}</h2>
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
              <p className="mt-2 text-sm text-gray-400">{zh ? '穿墙飞行、投掷物轨迹、连跳、无限弹药和私人服务器骨骼显示。' : 'Noclip, grenade trajectory, bhop, infinite ammo, and a private-server visibility overlay.'}</p>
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
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '先确认适用规则' : 'Check applicable rules'}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{zh ? '常用 CS2 绑定' : 'Essential CS2 binds'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '单动作绑定与复合输入不同；旧跳投脚本受到限制。赛事规则需单独核验。' : 'Single-action binds differ from multi-action automation. Old jumpthrow aliases are restricted; tournament rules need separate checks.'}</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">{legalCommands.map(renderCommandCard)}</div>
          </section>

          <section className="mb-16">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-300">{zh ? '仅限私人服务器' : 'Private servers only'}</p>
              <h2 className="mt-1 text-2xl font-bold text-white">{zh ? '训练服指令' : 'Practice-server commands'}</h2>
              <p className="mt-2 text-sm text-gray-400">{zh ? '这些指令需要服务器控制权或 sv_cheats 1，不能用于匹配。' : 'These require server control or `sv_cheats 1`; they do not work in matchmaking.'} <Link href="/tools/crosshair-generator" className="text-blue-400 hover:underline">准星生成器</Link></p>
              <PracticeCommandDisclosure zh={zh} className="mt-4" />
            </div>
            <div className="grid gap-6 md:grid-cols-2">{practiceCommands.map(renderCommandCard)}</div>
          </section>

          <section id="practice-commands-by-scenario" className="mb-12 scroll-mt-24 rounded-2xl border border-blue-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '按场景分组' : 'Practice commands by scenario'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? 'CS2 / CSGO 练习指令清单（按场景）' : 'CS2 and CS:GO commands for practice, grouped by scenario'}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {zh
                ? '从开局三行到投掷物、bot、连跳与穿墙飞行，按练习场景逐组复制。全部指令仅用于私人服务器或你控制的离线地图。'
                : 'The classic csgo commands for practice routine still maps directly onto CS2. These cs2 practice commands cover the same ground as the old csgo training commands and csgo practice map commands: copy the group you need, then run it on a private server or an offline map you control.'}
            </p>
            <div className="mt-6 space-y-8">
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '1. 开局三行：基础设置' : '1. The first three lines: base setup'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '每张练习地图开局先执行这三行，后面的分组指令才会生效。' : 'Run these three lines at the start of every practice map. The groups below depend on them.'}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{`sv_cheats 1
mp_warmup_end
mp_freezetime 0`}</pre>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '2. 投掷物练习命令' : '2. Grenade practice commands'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '开启轨迹预览并复现上一次投掷，配合手动跳投固定站位。' : 'Trajectory preview plus rethrow, paired with a manual throw for repeatable lineups.'}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{`sv_infinite_ammo 1
sv_grenade_trajectory_prac_pipreview 1
sv_grenade_trajectory_time_spectator 4
bind "j" "sv_rethrow_last_grenade"`}</pre>
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '旧的一键跳投脚本为何受限、如何练手动跳投，见' : 'Why old one-key jumpthrow aliases are restricted, and how to train manual throws: see the '}
                  <Link href="/commands/jumpthrow-bind" className="text-blue-400 hover:underline">{zh ? '跳投绑定' : 'jumpthrow bind'}</Link>
                  {zh ? '页面。' : ' page.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '3. bot、重生与无后座命令' : '3. Bot, respawn, and no-recoil commands'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '清场、固定 bot、死亡即重生，并用弹着点观察弹道与散布。' : 'Clear the map, freeze a bot in place, respawn instantly on death, and read recoil and spread from bullet impacts.'}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{`bot_kick
bot_stop 1
bot_place
mp_respawn_on_death_ct 1
mp_respawn_on_death_t 1
sv_showimpacts 1`}</pre>
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? 'Source 2 没有受支持的一键无后座开关；CS:GO 时代的部分调试指令已被移除，替代对照在' : 'Source 2 ships no supported one-switch no-recoil convar, and some CS:GO-era debug commands were removed. The removed-and-replaced pairs live on '}
                  <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline">{zh ? '训练服指令大全' : 'the sv_cheats commands list'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '4. bhop 与跳跃练习' : '4. Bhop and jump practice'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '在基础三行之后开启自动跳与落跳无减速，再用滚轮跳辅助连续起跳。' : 'After the base three lines, enable assisted bunny hopping and add a scroll-wheel jump for repeat inputs.'}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{`sv_enablebunnyhopping 1
sv_autobunnyhopping 1
bind "mwheelup" "+jump"
bind "mwheeldown" "+jump"`}</pre>
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '完整参数解释与两组预设见' : 'Full parameter explanations and both presets live on '}
                  <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">{zh ? '连跳训练指令' : 'bhop console commands'}</Link>
                  {zh ? '；滚轮跳的取舍见 ' : '; the trade-offs are on '}
                  <Link href="/commands/scroll-wheel-jump-bind" className="text-blue-400 hover:underline">{zh ? '滚轮跳绑定' : 'scroll wheel jump bind'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '5. noclip 等常用绑键' : '5. Noclip and other everyday binds'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '把穿墙飞行绑到一个键，快速往返投掷点位检查落点。' : 'Bind free-fly movement to one key so you can hop between lineup spots and check landings.'}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4 font-mono text-sm text-green-400">{`bind "n" "noclip"`}</pre>
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '一键开关、单独开关与解绑、练习用法见' : 'One-key toggle, separate on/off and unbind, and practice usage live on '}
                  <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">{zh ? '穿墙飞行绑定' : 'the noclip bind'}</Link>
                  {zh ? '页面。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '6. 常见报错与 config 排查' : '6. Common errors and config troubleshooting'}</h3>
                <ul className="mt-2 list-disc space-y-2 pl-6 text-sm text-gray-400">
                  <li>{zh ? '提示 cannot be set with cheats off：先执行第 1 组的 sv_cheats 1。' : 'cannot be set with cheats off: run sv_cheats 1 from group 1 first.'}</li>
                  <li>{zh ? '提示 Unknown command：该指令可能已在 Source 2 移除，先查替代命令再改配置。' : 'Unknown command: the command may have been removed in Source 2. Check the replacement list before editing your config.'}</li>
                  <li>{zh ? '换图后设置失效：sv_cheats 在换图后回到 0，重新执行基础三行或你的练习配置。' : 'Settings revert after a map change: sv_cheats resets to 0 between maps, so re-run the base lines or re-exec your practice config.'}</li>
                  <li>{zh ? '配置文件完全没生效：按症状检查文件名、扩展名与加载顺序。' : 'The config file never loads at all: check filename, extension, and load order by symptom.'}</li>
                </ul>
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '逐症状排错流程在' : 'The symptom-by-symptom workflow lives on '}
                  <Link href="/commands/config-troubleshooter" className="text-blue-400 hover:underline">{zh ? 'config 排错页' : 'the config troubleshooter'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '7. 常见问题' : '7. FAQ'}</h3>
                <dl className="mt-2 space-y-4 text-sm text-gray-400">
                  <div>
                    <dt className="font-semibold text-white">{zh ? '这些 csgo commands for practice 在 CS2 里还能用吗？' : 'Do the old csgo commands for practice still work in CS2?'}</dt>
                    <dd className="mt-1">{zh ? '大部分沿用；少数 Source 1 指令被移除并有官方替代（god → buddha 1，r_drawothermodels 2 → ent_skeleton）。' : 'Most carry over. A few Source 1 commands were removed and replaced: god became buddha 1, r_drawothermodels 2 became ent_skeleton.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? 'cs2 practice commands 能在匹配里用吗？' : 'Can cs2 practice commands run in matchmaking?'}</dt>
                    <dd className="mt-1">{zh ? '不能。sv_cheats 由服务端锁定为 0；滚轮跳等单动作绑定是例外。' : 'No. sv_cheats is locked to 0 server-side. Single-action binds like the scroll-wheel jump are the exception.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? 'csgo training commands 和 cs2 training commands 有区别吗？' : 'Is there a difference between csgo training commands and cs2 training commands?'}</dt>
                    <dd className="mt-1">{zh ? '目标一致，语法大多沿用；个别 convar 已改名或移除，以本页分组为准。' : 'Same goals, mostly the same syntax. A few convars were renamed or removed in Source 2, so treat the groups on this page as the current set.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? '练习绑定允许带上正式比赛吗？' : 'Are practice binds allowed in official matches?'}</dt>
                    <dd className="mt-1">{zh ? '单动作绑定通常可用，合并移动与攻击的多动作自动化受限；参赛前核对主办方规则。' : 'Single-action binds are generally fine; multi-action automation that merges movement and attack is restricted. Check competition rules before you play.'}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
              <h3 className="text-lg font-bold text-white">{zh ? '免费层到这里为止' : 'Where the free tier stops'}</h3>
              <p className="mt-2 text-sm text-gray-300">
                {zh ? '本页所有指令、配置与子页入口均免费。再往上一层是持续训练：AI 教练周期计划、进度跟踪与周报属于 Pro 套餐；当前价格以套餐页按套餐契约渲染的为准。' : 'Every command, config, and child page linked here is free. The layer above is ongoing training: AI-coach periodized plans, progress tracking, and weekly reports belong to the Pro plan. Current prices are rendered from the plan contract on the plan page — never quoted on this page.'}
              </p>
              <UpgradeLink
                href="/pricing"
                source="commands_hub"
                placement="commands_practice_scenario_free_limit"
                className="mt-3 inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-amber-400"
              >
                {zh ? '查看 Pro 套餐与价格' : 'See Pro plans and pricing'}
              </UpgradeLink>
            </div>
          </section>

          <section id="cs2-practice-commands" className="mb-12 scroll-mt-24 rounded-2xl border border-blue-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? 'cs2 practice commands 分组速查' : 'cs2 practice commands quick reference'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? 'CS2 练习指令：开启练习、分组复制' : 'CS2 practice commands: enable practice and copy by group'}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {zh ? '不知道该练什么？先读' : 'Not sure what to practice? Read the '}
              <Link href="/guides" className="text-blue-400 hover:underline">{zh ? '瞄准训练指南' : 'aim training guides'}</Link>
              {zh ? '确定目标，再回到本页把对应分组复制进你的私人服务器；要一次生成完整配置，直接用' : ' to set a goal, come back here to copy the matching group into your private server, or build the whole setup at once with '}
              <Link href="#complete-practice-config" className="text-blue-400 hover:underline">{zh ? '完整训练配置工具' : 'the practice config workbench'}</Link>
              {zh ? '。' : '.'}
            </p>
            <div className="mt-6 space-y-10">
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '1. 开启练习模式基础指令' : '1. Enable practice mode: base commands'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '先在控制台执行这一组；换图后 sv_cheats 会回到 0，需要重新执行。' : 'Run this group first in the console. sv_cheats resets to 0 after a map change, so re-run it.'}</p>
                <CommandCodeBlock
                  commandSlug="cheats-commands-list"
                  label={zh ? '开启练习模式' : 'Enable practice mode'}
                  code={`sv_cheats 1\nmp_warmup_end\nmp_freezetime 0\nmp_roundtime 60\nmp_roundtime_defuse 60\nmp_limitteams 0\nmp_autoteambalance 0`}
                />
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '某条指令报错或不确定是否还在 Source 2：先查' : 'If a command errors or you are unsure it still exists in Source 2: check the '}
                  <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline">{zh ? '训练服指令大全' : 'sv_cheats commands list'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '2. 投掷与压枪练习指令' : '2. Grenade and recoil practice commands'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '开启无限弹药与轨迹预览，固定一个投掷点反复重投；压枪没有官方一键开关，用弹着点对照准星移动修正。' : 'Infinite ammo plus trajectory preview lets you rethrow from one spot. Recoil has no official one-switch toggle — read the impact markers against your crosshair movement.'}</p>
                <CommandCodeBlock
                  commandSlug="noclip-bind"
                  label={zh ? '投掷物与压枪反馈' : 'Grenade and recoil feedback'}
                  code={`sv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nbind "j" "sv_rethrow_last_grenade"\nsv_showimpacts 1\nsv_showimpacts_time 5`}
                />
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '旧跳投脚本为何受限、手动跳投怎么练：见' : 'Why old jumpthrow aliases are restricted and how to train manual throws: '}
                  <Link href="/commands/jumpthrow-bind" className="text-blue-400 hover:underline">{zh ? '跳投绑定' : 'the jumpthrow bind'}</Link>
                  {zh ? '；投掷点之间快速移动用' : '. To move between lineup spots quickly, use the '}
                  <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">{zh ? '穿墙飞行绑定' : 'noclip bind'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '3. 机器人与时间弹药设置' : '3. Bots, round time, and ammo settings'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '清场、固定或摆放 bot、死亡即重生，并放宽购买时间与地点，方便反复练同一条枪线。' : 'Clear the map, freeze or place bots, respawn instantly on death, and loosen buy time and buy-anywhere so you can repeat one drill.'}</p>
                <CommandCodeBlock
                  commandSlug="cheats-commands-list"
                  label={zh ? '机器人与回合设置' : 'Bot and round settings'}
                  code={`bot_kick\nbot_stop 1\nbot_place\nbot_difficulty 4\nmp_respawn_on_death_ct 1\nmp_respawn_on_death_t 1\nmp_buytime 9999\nmp_buy_anywhere 1`}
                />
                <p className="mt-2 text-sm text-gray-400">
                  {zh ? '把 bot 练习换到跳跃与空中控制：见' : 'To move from bot drills to jumping and air control: '}
                  <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">{zh ? '连跳训练指令' : 'bhop console commands'}</Link>
                  {zh ? '。' : '.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '4. 常用组合一次复制' : '4. Common combos, one click to copy'}</h3>
                <p className="mt-1 text-sm text-gray-400">{zh ? '按今天的练习目的整组复制；每组右上角一键复制，只用于你控制的私人服务器。' : 'Copy a whole group by purpose. One click on the copy button in each block; private servers you control only.'}</p>
                {practiceCommandCombos.map((combo, idx) => (
                  <CommandCodeBlock
                    key={`${combo.slug}-${idx}`}
                    commandSlug={combo.slug}
                    label={zh ? combo.zhLabel : combo.enLabel}
                    code={combo.code}
                  />
                ))}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '5. 常见问题' : '5. FAQ'}</h3>
                <dl className="mt-2 space-y-4 text-sm text-gray-400">
                  <div>
                    <dt className="font-semibold text-white">{zh ? 'cs2 practice commands 在哪里输入？' : 'Where do I type cs2 practice commands?'}</dt>
                    <dd className="mt-1">{zh ? '先在设置里启用开发者控制台（~ 键），进入你控制的离线地图或私人服务器后逐行粘贴执行。' : 'Enable the developer console in settings (~ key), load an offline map or private server you control, then paste the lines one by one.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? '提示 cannot be set with cheats off 怎么办？' : 'What does cannot be set with cheats off mean?'}</dt>
                    <dd className="mt-1">{zh ? '说明该指令需要 sv_cheats 1：先执行第 1 组的基础指令，再重试。' : 'The command needs sv_cheats 1: run the base group from section 1 first, then retry.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? '这些指令能在匹配里用吗？' : 'Can these commands run in matchmaking?'}</dt>
                    <dd className="mt-1">{zh ? '不能。sv_cheats 由服务端锁定为 0；单动作绑定（如滚轮跳）是例外，多动作自动化仍受限。' : 'No. sv_cheats is locked to 0 server-side. Single-action binds like the scroll-wheel jump are the exception; multi-action automation stays restricted.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? '逐条复制和完整训练配置有什么区别？' : 'One command at a time or the complete practice config?'}</dt>
                    <dd className="mt-1">{zh ? '逐条复制适合今天只练一项；要一次带上开启与关闭块，用完整训练配置工具生成并下载 .cfg。' : 'Per-group copies suit single-drill days. For a full setup with its disable block, generate and download a .cfg from the practice config workbench.'}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-8 rounded-xl border border-blue-500/30 bg-blue-500/10 p-5">
              <h3 className="text-lg font-bold text-white">{zh ? '从指令到训练' : 'From commands to training'}</h3>
              <p className="mt-2 text-sm text-gray-300">
                {zh ? '先读指南确定今天的练习目标：' : 'Pick today\u2019s goal in the guides: '}
                <Link href="/guides" className="text-blue-400 hover:underline">{zh ? '瞄准训练指南' : 'aim training guides'}</Link>
                {zh ? '；再把上面的分组复制进私人服务器，或在' : '. Then copy the groups above into your private server, or build the whole setup in '}
                <Link href="#complete-practice-config" className="text-blue-400 hover:underline">{zh ? '完整训练配置工具' : 'the practice config workbench'}</Link>
                {zh ? '里一键生成下载。配置完成后用 90 秒热身检查手感：' : ' with one click. After setup, check your mechanics with the '}
                <Link href="/play/quick-warmup" className="text-blue-400 hover:underline">{zh ? '90 秒热身' : '90-second quick warmup'}</Link>
                {zh ? '。' : '.'}
              </p>
            </div>
          </section>

          <section id="smoke-grenade-practice" className="mb-12 scroll-mt-24 rounded-2xl border border-blue-500/30 bg-gray-900 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{zh ? '烟雾与道具练习' : 'Smoke and grenade practice'}</p>
            <h2 className="mt-2 text-2xl font-bold text-white">{zh ? 'CS2 烟雾练习与道具练习：落点显示、无限道具与轨迹查看' : 'CS2 how to practice smokes: landing markers, infinite grenades, and trajectory lines'}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {zh
                ? '想知道 CS2 里怎么练烟雾：在本地服务器开启落点显示与无限道具，再按下面的 smoke practice cs2 路线反复重投同一颗烟。整段 cs2 smoke practice commands 与 grenade practice commands 可直接复制，仅用于你控制的私人服务器。'
                : 'Wondering how to practice smokes in CS2: run a local server with landing markers and infinite grenades, then rethrow the same smoke on the smoke practice cs2 loop below. These cs2 smoke practice commands and grenade practice commands are copy-paste ready, private servers you control only.'}
            </p>

            <div className="mt-6 space-y-10">
              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '1. 烟雾练习：显示落点与无限道具的指令组' : '1. Smoke practice: landing markers and infinite grenades'}</h3>
                <p className="mt-1 text-sm text-gray-400">
                  {zh
                    ? '这组是烟雾练习的地基：sv_cheats 1 开启练习辅助，ammo_grenade_limit_total 5 与 sv_infinite_ammo 1 让你不用回购买点，sv_grenade_trajectory_prac_pipreview 1 画出投掷轨迹，bind "j" "sv_rethrow_last_grenade" 让同一条烟可以一键复现。'
                    : 'This group is the foundation of smoke practice: sv_cheats 1 enables the helpers, ammo_grenade_limit_total 5 with sv_infinite_ammo 1 removes resupply trips, sv_grenade_trajectory_prac_pipreview 1 draws the throw arc, and binding rethrow to J replays the same smoke on demand.'}
                </p>
                <CommandCodeBlock
                  commandSlug="noclip-bind"
                  label={zh ? '烟雾练习指令组' : 'Smoke practice command group'}
                  code={`sv_cheats 1\nmp_warmup_end\nmp_freezetime 0\nmp_roundtime 60\nmp_roundtime_defuse 60\nammo_grenade_limit_total 5\nsv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nsv_grenade_trajectory_time_spectator 4\nbind "j" "sv_rethrow_last_grenade"`}
                />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '2. 道具练习：闪、燃、雷的轨迹查看指令组' : '2. Grenade practice: flash, molotov, and HE trajectory lines'}</h3>
                <p className="mt-1 text-sm text-gray-400">
                  {zh
                    ? '同一套轨迹反馈也能练闪光、燃烧瓶和高爆雷：投掷一次后按 J 重投，观察轨迹线与落点；配合 noclip 快速飞到落点位置核对伤害与视野效果，这就是完整的 cs2 grenade practice 闭环。'
                    : 'The same trajectory feedback trains flashes, molotovs, and HE grenades: throw once, press J to rethrow, and read the arc and landing spot. Pair it with noclip to fly to the landing point and check damage or vision — that is the full cs2 grenade practice loop.'}
                </p>
                <CommandCodeBlock
                  commandSlug="cheats-commands-list"
                  label={zh ? '道具练习轨迹指令组' : 'Grenade practice trajectory group'}
                  code={`sv_grenade_trajectory_prac_pipreview 1\nsv_showimpacts 1\nsv_showimpacts_time 5\nbind "j" "sv_rethrow_last_grenade"\nbind "n" "noclip"`}
                />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '3. 整段可复制：一次开启烟雾与道具练习' : '3. Copy-paste blocks: enable smoke and grenade practice in one paste'}</h3>
                <p className="mt-1 text-sm text-gray-400">
                  {zh
                    ? '以下两段已于 2026-12-21 在本地服务器实测可用：第一段开启烟雾练习全套，第二段在烟雾基础上叠加道具轨迹查看。粘贴进你控制的离线地图或私人服务器控制台即可。'
                    : 'Both blocks were tested on a local server on 2026-12-21: the first enables the full smoke practice setup, the second stacks grenade trajectory viewing on top. Paste into the console of an offline map or private server you control.'}
                </p>
                <CommandCodeBlock
                  commandSlug="noclip-bind"
                  label={zh ? '烟雾练习整段（本地服实测 2026-12-21）' : 'Full smoke practice block (local-server tested 2026-12-21)'}
                  code={`sv_cheats 1\nmp_warmup_end\nmp_freezetime 0\nmp_roundtime 60\nmp_roundtime_defuse 60\nmp_buytime 9999\nmp_buy_anywhere 1\nammo_grenade_limit_total 5\nsv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nsv_grenade_trajectory_time_spectator 4\nbind "j" "sv_rethrow_last_grenade"`}
                />
                <CommandCodeBlock
                  commandSlug="cheats-commands-list"
                  label={zh ? '烟雾 + 道具轨迹整段（本地服实测 2026-12-21）' : 'Smoke + grenade trajectory block (local-server tested 2026-12-21)'}
                  code={`sv_cheats 1\nmp_warmup_end\nmp_freezetime 0\nmp_roundtime 60\nmp_roundtime_defuse 60\nammo_grenade_limit_total 5\nsv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nsv_showimpacts 1\nsv_showimpacts_time 5\nbind "j" "sv_rethrow_last_grenade"\nbind "n" "noclip"`}
                />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '4. 练完收尾：回到浏览器训练场' : '4. Wrap up: back to the browser training range'}</h3>
                <p className="mt-1 text-sm text-gray-400">
                  {zh
                    ? '道具练完把瞄准状态接回来：先做 90 秒热身恢复跟枪手感，再进快速热身完成今天的收尾检查。浏览器靶场不会加载或验证 CS2 配置，只练鼠标控制。'
                    : 'Once the grenade session ends, bring your aim back: run the 90-second warmup to restore tracking feel, then finish with the quick warmup as today\u2019s closing check. The browser range does not load or verify CS2 configs — it trains mouse control only.'}
                </p>
                <ul className="mt-2 list-disc space-y-2 pl-6 text-sm text-gray-400">
                  <li><Link href="/play/warmup" className="text-blue-400 hover:underline">{zh ? '90 秒热身' : '90-second warmup'}</Link>{zh ? '：跟枪与定位恢复。' : ' — restore tracking and flick placement.'}</li>
                  <li><Link href="/play/quick-warmup" className="text-blue-400 hover:underline">{zh ? '快速热身' : 'Quick warmup'}</Link>{zh ? '：收尾 90 秒检查。' : ' — the closing 90-second check.'}</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{zh ? '5. 常见问题：sv_cheats 与重置服务器' : '5. FAQ: sv_cheats and resetting the server'}</h3>
                <dl className="mt-2 space-y-4 text-sm text-gray-400">
                  <div>
                    <dt className="font-semibold text-white">{zh ? '提示 cannot be set with cheats off？' : 'cannot be set with cheats off?'}</dt>
                    <dd className="mt-1">{zh ? '轨迹与无限道具指令都依赖 sv_cheats 1，且必须排在这些指令之前执行；换图后 sv_cheats 回到 0，需要重新执行整段。' : 'The trajectory and infinite-grenade lines all depend on sv_cheats 1 and must come after it. sv_cheats resets to 0 after a map change, so re-paste the whole block.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? 'sv_cheats 在匹配里能开吗？' : 'Can sv_cheats be enabled in matchmaking?'}</dt>
                    <dd className="mt-1">{zh ? '不能。sv_cheats 由官方服务端锁定为 0，这些指令只在你控制的离线地图或私人服务器生效。' : 'No. sv_cheats is locked to 0 on Valve servers; these commands only work on offline maps or private servers you control.'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">{zh ? '练完怎么重置服务器？' : 'How do I reset the server after practice?'}</dt>
                    <dd className="mt-1">{zh ? '按顺序执行 sv_cheats 0 关闭辅助，mp_restartgame 1 重开比赛，再 unbind 解掉练习键位；或直接换图，所有设置回到默认。' : 'Run sv_cheats 0 to turn the helpers off, mp_restartgame 1 to restart the match, then unbind the practice keys. Changing the map also restores every default.'}</dd>
                  </div>
                </dl>
                <CommandCodeBlock
                  commandSlug="cheats-commands-list"
                  label={zh ? '重置服务器指令' : 'Reset server commands'}
                  code={`sv_cheats 0\nmp_restartgame 1\nunbind "j"\nunbind "n"`}
                />
              </div>
            </div>
          </section>

          {/* SEO Content */}
          {zh ? <article className="max-w-3xl space-y-6 border-t border-gray-800 pt-12 text-gray-300"><h2 className="text-2xl font-bold text-white">匹配绑定与训练指令</h2><p>CS2 指令主要分为两类。单动作绑定与复合输入脚本不同：旧跳投脚本受 Valve 输入规则限制。不能把所有绑定视为官方匹配或第三方平台通用安全；请核对服务器和赛事规则。</p><p>穿墙飞行、连跳、无限弹药、投掷物轨迹和私人服务器骨骼显示需要私人服务器及 <code className="rounded bg-gray-800 px-1.5 py-0.5 text-green-400">sv_cheats 1</code>。它们是官方练习指令，用于学习地图、投掷物和预瞄位置，在 Valve 匹配中会被服务端禁用。本站不出售外挂、账号、代练或游戏内物品。</p><h2 className="text-2xl font-bold text-white">推荐设置顺序</h2><ol className="list-decimal space-y-2 pl-6"><li>先理解手动跳投与单动作滚轮跳的区别，备份原有绑定。</li><li>需要练习投掷物时，再建立私人训练服并开启轨迹、重新投掷和穿墙飞行。</li><li>设置完成后，用 90 秒热身检查灵敏度和基本瞄准状态。</li></ol><p>这些绑定不会替代瞄准训练。绑定解决操作时机，灵敏度和训练流程解决鼠标控制问题。浏览器里用 <Link href="/" className="text-blue-400 hover:underline">CS2 aim trainer</Link>，创意工坊机器人练习看 <Link href="/maps/aim-training" className="text-blue-400 hover:underline">workshop aim maps</Link>。</p></article> : <article className="border-t border-gray-800 pt-12 text-gray-300 space-y-8 max-w-3xl">
            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Settings, restricted automation, and private practice</h2>
              <p>
                A command being built into CS2 does not certify every combination for matchmaking.
                Read the server requirements and input restrictions first.
              </p>
              <p className="mt-3">
                <strong className="text-white">Single-action settings</strong> such as a jump key,
                chat message, or FPS cap differ from scripts that combine movement and attack.
                Valve restricts multi-action input automation. Saving a restricted script in
                autoexec does not make it acceptable.
              </p>
              <p className="mt-3">
                <strong className="text-white">Practice-only commands</strong> require{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                and only run on private servers. Noclip, bhop, visibility overlays, infinite ammo, grenade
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
                  — learn why old aliases are restricted and how to practice manual throws.
                </li>
                <li>
                  <Link href="/commands/plant-bomb-bind" className="text-blue-400 hover:underline font-medium">
                    Plant bomb bind
                  </Link>{' '}
                  — understand key binding and bomb-site requirements.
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
                  — fly through walls to inspect smoke lineup landing positions. Pair with grenade trajectory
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
                    Private-server visibility overlay
                  </Link>{' '}
                  — <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>{' '}
                  is the official CS2 sv_cheats replacement for the removed r_drawothermodels 2. Use it on a server you control to check off-angle
                  pre-aim.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">CS2 removed some classic commands. Here&apos;s the new equivalents.</h2>
              <p>
                If an older CS:GO command such as r_drawothermodels or god returns &ldquo;Unknown
                command&rdquo;, that is because Source 2 removed a handful of those commands.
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
              <h2 className="text-2xl font-bold text-white mb-3">Check input policy before joining a match</h2>
              <p>
                Valve&apos;s August 19, 2024 policy restricts multi-action movement/attack binds,
                including old jumpthrow aliases. We do not guarantee anti-cheat outcomes or
                approval by every platform or tournament.{' '}
                <a href="https://store.steampowered.com/news/app/730/view/6500469346429600836" className="text-blue-400 underline">Read the official input policy</a>.
              </p>
              <p className="mt-3">
                Use private practice commands only on a server you control. Do not try to bypass
                server restrictions; check the current rules of your matchmaking platform.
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
                <Link href="/" className="text-blue-400 hover:underline">
                  CS2 aim trainer
                </Link>{' '}
                covers that side in the browser. In-game bot drills belong on{' '}
                <Link href="/maps/aim-training" className="text-blue-400 hover:underline">
                  workshop aim maps
                </Link>
                .
              </p>
            </section>
          </article>}
        </div>
      </main>
    </div>
  );
}
