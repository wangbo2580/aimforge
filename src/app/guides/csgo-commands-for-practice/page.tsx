import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'CS:GO Commands for Practice: Every Command Explained + Copy-Paste Block',
  description:
    'Direct answer to csgo commands for practice: every CS:GO practice command explained by scenario — sv_cheats, infinite ammo and money, bots, grenade trajectory, noclip — one full copy-paste block, step-by-step setup and teardown, and the CS:GO to CS2 command mapping.',
  keywords: [
    'csgo commands for practice',
    'csgo practice commands',
    'csgo practice config',
    'csgo training commands',
    'csgo sv_cheats commands',
    'csgo infinite ammo command',
    'csgo grenade trajectory command',
    'csgo noclip command',
  ],
  alternates: { canonical: '/guides/csgo-commands-for-practice' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'CS:GO Commands for Practice: Every Command Explained + Copy-Paste Block',
    description:
      'The one-place answer to csgo commands for practice: each CS:GO practice command explained by scenario, a full copy-paste block, setup steps, and the CS:GO to CS2 mapping.',
    url: '/guides/csgo-commands-for-practice',
    type: 'article',
  },
};

const FULL_PRACTICE_BLOCK = `sv_cheats 1
mp_warmup_end
mp_freezetime 0
mp_roundtime 60
mp_roundtime_defuse 60
mp_limitteams 0
mp_autoteambalance 0
mp_buytime 9999
mp_buy_anywhere 1
sv_infinite_ammo 1
mp_maxmoney 60000
mp_startmoney 60000
sv_grenade_trajectory 1
sv_grenade_trajectory_time 10
ammo_grenade_limit_total 5
bot_kick
bot_stop 1
mp_respawn_on_death_ct 1
mp_respawn_on_death_t 1
sv_showimpacts 1
sv_showimpacts_time 5
bind "n" "noclip"
bind "j" "sv_rethrow_last_grenade"`;

const NOCLIP_BLOCK = `bind "n" "noclip"
buddha 1`;

const RESET_BLOCK = `sv_cheats 0
sv_infinite_ammo 0
sv_grenade_trajectory 0
sv_showimpacts 0
mp_freezetime 6
mp_roundtime 1.92
mp_roundtime_defuse 1.92
mp_buytime 45
mp_buy_anywhere 0
mp_respawn_on_death_ct 0
mp_respawn_on_death_t 0
bot_kick`;

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What are the csgo commands for practice?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The core CS:GO practice commands are sv_cheats 1 (enables the rest), mp_warmup_end and mp_freezetime 0 (skip waiting), sv_infinite_ammo 1 (no reloading or resupplying), sv_grenade_trajectory 1 (see grenade flight paths), bot_kick / bot_add / bot_stop (control practice bots), and bind "n" "noclip" (fly through walls to check lineups). They only work on a private server or offline map you host — never in matchmaking.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do CS:GO practice commands still work in CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Most do. sv_cheats, mp_warmup_end, mp_freezetime, sv_infinite_ammo, bot commands, noclip and sv_showimpacts carried over unchanged. The grenade trajectory command was renamed to sv_grenade_trajectory_prac_pipreview, god was replaced by buddha 1, and r_drawothermodels 2 was replaced by ent_skeleton.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why do csgo practice commands fail with \'cannot be set with cheats off\'?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'That error means sv_cheats is still 0. Run sv_cheats 1 first, then the rest of the block. sv_cheats resets to 0 on every map change and is locked server-side in matchmaking, so the commands only work on a server you control.',
      },
    },
  ],
};

export default function CsgoCommandsForPracticePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <nav className="mb-6 text-sm">
            <Link href="/guides" className="text-gray-400 hover:text-white">
              Guides
            </Link>
            <span className="text-gray-600 mx-2">/</span>
            <span className="text-white">CS:GO commands for practice</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            CS:GO Commands for Practice: Every Command Explained + Copy-Paste Block
          </h1>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-8">
            <p className="text-gray-200 leading-relaxed">
              <strong className="text-white">Short answer:</strong> the csgo commands for
              practice come down to five groups —{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
              to unlock everything,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_infinite_ammo 1</code>{' '}
              and money commands for endless reps,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_grenade_trajectory 1</code>{' '}
              for lineups, bot commands for targets, and{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">noclip</code>{' '}
              to fly around the map. Paste the full block below into the console on a private
              server and you have a complete CS:GO practice setup in under a minute. Every command
              is explained one by one below, with setup steps, teardown, and the CS2 equivalents.
            </p>
          </div>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              The full CS:GO practice command block (copy-paste)
            </h2>
            <p className="text-gray-300 mb-4">
              Enable the developer console, host a private match or offline map, open the console,
              and paste this whole block. It is safe to paste all at once —{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
              is first, so every dependent command after it applies.
            </p>
            <CommandCodeBlock
              code={FULL_PRACTICE_BLOCK}
              label="Full CS:GO practice setup — paste into console"
              commandSlug="cheats-commands-list"
            />
            <p className="text-gray-300">
              Prefer a downloadable .cfg with toggle options instead of a raw block? The{' '}
              <Link href="/commands" className="text-blue-400 hover:underline">
                practice config page
              </Link>{' '}
              generates a complete CS2 config file — this page focuses on what each legacy
              CS:GO command means.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              Every practice command explained, by scenario
            </h2>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              1. Server setup — making the server yours
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                — the master switch. Almost every command on this page is cheat-flagged and does
                nothing until this runs first. It resets to 0 on every map change, and official
                matchmaking servers lock it to 0 permanently.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_warmup_end</code>{' '}
                — skips the warmup phase so your round settings take effect immediately instead
                of after the countdown.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_freezetime 0</code>{' '}
                — removes the buy-time freeze at round start, so repeated drills never wait.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_roundtime 60</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_roundtime_defuse 60</code>{' '}
                — stretch the round to 60 minutes so one drill runs without round resets. Bomb
                maps need both lines.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_limitteams 0</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_autoteambalance 0</code>{' '}
                — let you stack bots on one side without the server rebalancing them away.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              2. Infinite ammo and money — endless reps
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_infinite_ammo 1</code>{' '}
                — magazines never empty and grenades come back instantly, so spray and lineup
                practice never stops for a resupply. Value 2 keeps the magazine but locks reserve
                ammo.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_maxmoney 60000</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_startmoney 60000</code>{' '}
                — remove the money ceiling so you can buy any loadout every round.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_buytime 9999</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_buy_anywhere 1</code>{' '}
                — open the buy menu for the whole round, from anywhere on the map, so you can
                rebuy at the spot you are practicing.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ammo_grenade_limit_total 5</code>{' '}
                — carry all five grenades at once for full-utility lineup sessions.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              3. Bots — controllable targets
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_kick</code>{' '}
                — clears every bot so you start from a clean map.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_add</code>,{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_add_ct</code>,{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_add_t</code>{' '}
                — add one bot, optionally pinned to a side, when you want a moving or
                reacting target.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_stop 1</code>{' '}
                — freezes every bot in place so they stand still as spray-control targets.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_place</code>{' '}
                — drops a frozen bot exactly where your crosshair points. The fastest way to
                set up a fixed pre-aim or peek drill.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bot_difficulty 3</code>{' '}
                — sets the skill of bots you add afterwards (0–3), for reaction-based drills.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_respawn_on_death_ct 1</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_respawn_on_death_t 1</code>{' '}
                — instant respawn on both sides, so duel and spray loops never stall waiting
                for the next round.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              4. Grenade trajectory — lineup feedback
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_grenade_trajectory 1</code>{' '}
                — draws the full flight path of every grenade you throw, including the bounce
                points. This is the core lineup-learning command in CS:GO.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_grenade_trajectory_time 10</code>{' '}
                — how many seconds the trajectory line stays visible. 10 is long enough to walk
                to the landing spot and check the burst area.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bind "j" "sv_rethrow_last_grenade"</code>{' '}
                — one key repeats your last throw with identical strength and angle, so you can
                stand in the smoke and verify the landing without re-throwing.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_showimpacts 1</code>{' '}
                and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_showimpacts_time 5</code>{' '}
                — bullet impact markers that show your spray pattern and spread, kept for 5
                seconds. The honest recoil-feedback tool: there is no supported no-recoil
                switch in CS:GO or CS2.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              5. Noclip, flight, and safety nets
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bind "n" "noclip"</code>{' '}
                — press N to toggle flying through walls. Hop between lineup spots, hover above
                a smoke to check its coverage, or fly to an off-angle to see what an enemy
                would see. Press N again to walk normally. The{' '}
                <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">
                  noclip bind page
                </Link>{' '}
                covers toggle variants and unbinding.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">god</code>{' '}
                (CS:GO) — you take no damage at all, useful when practicing duels against bots
                without dying mid-drill. In CS2 the replacement is{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">buddha 1</code>,
                which drops you to 1 HP instead of killing you.
              </li>
            </ul>
            <CommandCodeBlock
              code={NOCLIP_BLOCK}
              label="Noclip bind + CS2 damage safety net"
              commandSlug="noclip-bind"
            />
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              Step by step: from fresh game to practice server (and back)
            </h2>
            <ol className="list-decimal pl-6 space-y-3 text-gray-300">
              <li>
                <strong className="text-white">Enable the developer console.</strong> In
                CS:GO: Settings → Game → Enable Developer Console → Yes. The{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">~</code> key
                (above Tab) opens it. If nothing happens, the key was unbound — rebind it with{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bind "`" toggleconsole</code>{' '}
                via the console launch option or a config file.
              </li>
              <li>
                <strong className="text-white">Host a private match.</strong> Play → Offline
                With Bots → pick a competitive map (Mirage, Dust II, etc.) → start. You must be
                the host — these commands do nothing on Valve matchmaking servers because{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats</code>{' '}
                is locked server-side.
              </li>
              <li>
                <strong className="text-white">Paste the command block.</strong> Open the
                console, copy the full block above, paste it into the console input and press
                Enter. All lines execute in order. If you get{' '}
                <em>cannot be set with cheats off</em>, the paste order was broken — run{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                alone first, then paste the rest.
              </li>
              <li>
                <strong className="text-white">Verify it took.</strong> Type{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_infinite_ammo</code>{' '}
                in the console — it should report 1. Throw a grenade; you should see the
                trajectory line. Press N; you should fly.
              </li>
              <li>
                <strong className="text-white">Turn it off and restore defaults.</strong> When
                you are done, paste the reset block below — or simply disconnect, because every
                one of these settings dies with the server and never touches your matchmaking
                experience:
              </li>
            </ol>
            <CommandCodeBlock
              code={RESET_BLOCK}
              label="Reset block — turn the practice helpers off"
              commandSlug="cheats-commands-list"
            />
            <p className="text-gray-300 mt-4">
              Note that{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">bind "n" "noclip"</code>{' '}
              and the rethrow bind stay on your keys until you{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">unbind n</code>{' '}
              and{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">unbind j</code>{' '}
              — binds are client-side and survive the server.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              CS:GO to CS2: what changed
            </h2>
            <p className="text-gray-300 mb-4">
              Most of these csgo commands for practice carried into CS2 unchanged. A few were
              renamed or replaced in Source 2:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-xs uppercase tracking-wide text-gray-400">
                    <th className="py-2 pr-4">CS:GO command</th>
                    <th className="py-2 pr-4">CS2 equivalent</th>
                    <th className="py-2">What changed</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">sv_cheats 1</td>
                    <td className="py-2 pr-4 font-mono text-green-400">sv_cheats 1</td>
                    <td className="py-2">Unchanged. Still the master switch, still resets on map change.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">mp_warmup_end, mp_freezetime, mp_roundtime</td>
                    <td className="py-2 pr-4 font-mono text-green-400">Same</td>
                    <td className="py-2">Unchanged server settings.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">sv_infinite_ammo 1</td>
                    <td className="py-2 pr-4 font-mono text-green-400">sv_infinite_ammo 1</td>
                    <td className="py-2">Unchanged, including the value-2 reserve-only mode.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">sv_grenade_trajectory 1</td>
                    <td className="py-2 pr-4 font-mono text-green-400">sv_grenade_trajectory_prac_pipreview 1</td>
                    <td className="py-2">Renamed. The old name returns Unknown command in CS2; the new one also adds a picture-in-picture landing preview.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">god</td>
                    <td className="py-2 pr-4 font-mono text-green-400">buddha 1</td>
                    <td className="py-2">Replaced. CS2 has no god; buddha pins you at 1 HP instead of making you immortal.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">r_drawothermodels 2</td>
                    <td className="py-2 pr-4 font-mono text-green-400">ent_skeleton</td>
                    <td className="py-2">Replaced. The skeleton draw command covers the see-through-walls practice use case.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">bot_kick, bot_add, bot_stop, bot_place</td>
                    <td className="py-2 pr-4 font-mono text-green-400">Same</td>
                    <td className="py-2">Unchanged bot controls.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">bind "n" "noclip"</td>
                    <td className="py-2 pr-4 font-mono text-green-400">Same</td>
                    <td className="py-2">Unchanged. Noclip works identically in CS2.</td>
                  </tr>
                  <tr className="border-b border-gray-800 align-top">
                    <td className="py-2 pr-4 font-mono text-green-400">sv_showimpacts 1</td>
                    <td className="py-2 pr-4 font-mono text-green-400">sv_showimpacts 1</td>
                    <td className="py-2">Unchanged impact markers.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-gray-300 mt-4">
              The full removed-and-replaced list with current syntax lives on the{' '}
              <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline">
                sv_cheats commands reference
              </Link>
              . If a migrated CS:GO config throws Unknown command in CS2, check that table first.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">FAQ</h2>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              What are the csgo commands for practice?
            </h3>
            <p className="text-gray-300 mb-4">
              The core set:{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_infinite_ammo 1</code>,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_grenade_trajectory 1</code>,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_warmup_end</code>,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_freezetime 0</code>,{' '}
              the bot commands, and a noclip bind. All of them are on this page as one copy-paste
              block.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Do these work in matchmaking?
            </h3>
            <p className="text-gray-300 mb-4">
              No. They are cheat-flagged and official servers lock{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats</code>{' '}
              to 0 server-side. In Premier, Competitive or Casual they fail silently. They only
              work on a server you host — offline with bots or your own private server.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Where do I type csgo practice commands?
            </h3>
            <p className="text-gray-300 mb-4">
              Into the developer console (~ key) after enabling it in Settings → Game. Paste the
              block after the map has loaded; sv_cheats resets on every map change, so re-run the
              block after switching maps.
            </p>
          </section>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-300">
              Next steps: grab a downloadable config from the{' '}
              <Link href="/commands" className="text-blue-400 hover:underline">
                CS2 practice config page
              </Link>
              , go deeper on single commands with the{' '}
              <Link href="/commands/jumpthrow-bind" className="text-blue-400 hover:underline">
                jumpthrow bind
              </Link>{' '}
              and{' '}
              <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">
                bhop console commands
              </Link>{' '}
              pages, and when the config is set, warm up your aim in the browser with the{' '}
              <Link href="/tools/aim-trainer-cs2" className="text-blue-400 hover:underline">
                free CS2 aim trainer
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
