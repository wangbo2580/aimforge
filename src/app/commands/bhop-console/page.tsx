import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';
import ChineseCommandGuide from '@/components/commands/ChineseCommandGuide';
import CopyButton from '@/components/ui/CopyButton';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';

export const metadata: Metadata = {
  title: 'CS2 Bhop Console Commands: Full Bunny Hop Setup (2026)',
  description:
    'The complete sv_cheats command block for bunny-hopping in CS2 — sv_enablebunnyhopping, sv_staminajumpcost, sv_airaccelerate, sv_autobunnyhopping. Assisted private-server presets and separate jump binds; not matchmaking-equivalent.',
  keywords: [
    'cs2 bhop commands',
    'cs2 bunny hop commands',
    'bhop console cs2',
    'sv_enablebunnyhopping cs2',
    'sv_staminajumpcost 0',
    'sv_airaccelerate 2000',
    'cs2 auto bhop command',
  ],
  alternates: { canonical: '/commands/bhop-console' },
  openGraph: {
    title: 'CS2 Bhop Commands — Console Setup for Bunny Hopping',
    description:
      'Two assisted private-server presets with different air acceleration, plus a separate scroll-wheel jump bind. Neither preset reproduces competitive movement.',
    url: '/commands/bhop-console',
    type: 'article',
  },
};

const DEFAULT_SPEED_BLOCK = `sv_cheats 1
sv_enablebunnyhopping 1
sv_autobunnyhopping 1
sv_maxvelocity 3500
sv_staminamax 0
sv_staminalandcost 0.050
sv_staminajumpcost 0.080
sv_staminarecoveryrate 0
sv_accelerate_use_weapon_speed 0
sv_airaccelerate 12`;

const UNLIMITED_SPEED_BLOCK = `sv_cheats 1
sv_enablebunnyhopping 1
sv_autobunnyhopping 1
sv_maxvelocity 7000
sv_staminamax 0
sv_staminalandcost 0
sv_staminajumpcost 0
sv_staminarecoveryrate 0
sv_accelerate_use_weapon_speed 0
sv_airaccelerate 2000`;

const SCROLL_BIND = `bind "mwheelup" "+jump"
bind "mwheeldown" "+jump"`;

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: 'CS2 Bhop Console Commands: Full Bunny Hop Setup',
  description:
    'Console commands for assisted bunny-hopping on private CS2 servers. Includes limits, jump binds and a safe reset workflow.',
  datePublished: '2026-05-18',
  dateModified: '2026-10-09',
  author: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
  },
  publisher: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://www.cs2practice.com/logo-512.png',
    },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': 'https://www.cs2practice.com/commands/bhop-console',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Commands', item: 'https://www.cs2practice.com/commands' },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'Bhop Console Commands',
      item: 'https://www.cs2practice.com/commands/bhop-console',
    },
  ],
};

function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="bg-gray-900 rounded-lg p-4 my-4 border border-gray-800">
      {label && <div className="text-xs text-gray-500 mb-2 uppercase tracking-wide">{label}</div>}
      <div className="flex items-start justify-between gap-3">
        <pre className="text-green-400 text-sm overflow-x-auto flex-1 whitespace-pre-wrap break-all font-mono">
          {code}
        </pre>
        <CopyButton
          text={code}
          trackingEvent="copy_command"
          trackingParams={{ command: 'bhop-console' }}
        />
      </div>
    </div>
  );
}

export default async function BhopConsolePage() {
  if ((await cookies()).get('aimforge-locale')?.value === 'zh') return <ChineseCommandGuide slug="bhop-console" />;
  return (
    <div className="min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header />

      <main className="flex-1 py-12 px-4">
        <article className="container mx-auto max-w-3xl">
          <nav className="mb-6 text-sm">
            <Link href="/commands" className="text-gray-400 hover:text-white">
              Commands
            </Link>
            <span className="text-gray-600 mx-2">/</span>
            <span className="text-white">Bhop Console Commands</span>
          </nav>

          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
              CS2 Bhop Console Commands: Full Bunny Hop Setup
            </h1>
            <p className="text-gray-400 text-lg">
              Two assisted private-server presets, plus a separate jump bind. Neither preset
              reproduces matchmaking: auto-jump and modified stamina settings change the task.
            </p>
            <p className="mt-3 text-gray-400">
              For the full bunny-hop setup walkthrough, see the{' '}
              <Link href="/guides/bhop-command-cs2" className="text-blue-400 hover:underline">
                CS2 bhop commands guide
              </Link>
              .
            </p>
          </header>

          <div className="prose-invert text-gray-300 space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Assisted private practice (air acceleration 12)</h2>
              <CodeBlock code={DEFAULT_SPEED_BLOCK} label="Paste into console on a private server" />
              <p>
                This enables auto-jump and changes stamina and weapon-speed behavior. The air
                acceleration value alone does not make it equivalent to competitive play.
                Use it to explore air steering, not to measure manual landing timing.
              </p>
              <p className="mt-3">
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>{' '}
                is the forgiving flag. It lets the game auto-jump as long as you hold spacebar (or
                your jump key). It removes the manual jump-timing task; do not treat assisted
                streaks as evidence of ranked movement skill.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Unrestricted speed (surf/bhop map style)</h2>
              <CodeBlock code={UNLIMITED_SPEED_BLOCK} label="For workshop bhop maps or fun mode" />
              <p>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate 2000</code>{' '}
                increases air acceleration for private movement experiments. Workshop maps can
                supply their own settings; follow the map author&apos;s requirements instead of
                assuming this preset fits every surf or bhop map.
              </p>
              <p className="mt-3">
                This changes movement substantially. The acceleration ratio is not a speed
                multiplier, and success here does not establish transfer to competitive matches.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Bind jump to scroll wheel (the real upgrade)</h2>
              <CodeBlock code={SCROLL_BIND} label="One bind both ways" />
              <p>
                Scrolling can send repeated jump inputs, but it does not guarantee a successful
                landing. With auto-jump enabled, holding the jump key already handles repeat jumps.
                Back up your wheel bindings before replacing them.
              </p>
              <p className="mt-3">
                This is optional and may replace weapon cycling on the wheel. Keep spacebar bound
                if you still want it for normal jumps. More on the trade-offs:{' '}
                <Link href="/commands/scroll-wheel-jump-bind" className="text-blue-400 hover:underline">
                  scroll wheel jump bind
                </Link>
                .
              </p>
            </section>

            <ContentTrainingCTA
              className="mt-0"
              sourcePage="bhop_console"
              title="Warm up your mouse control before movement practice"
              description="Bhop timing depends on controlled mouse turns. Use the quick warm-up first, then move into your private movement server."
            />

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">What each command actually does</h2>
              <ul className="list-disc pl-6 space-y-3 mt-3">
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_enablebunnyhopping 1</code>{' '}
                  — removes the velocity cap that triggers when you land. Without this, the second
                  jump in a chain slows you to walking speed. The single most important flag.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>{' '}
                  — auto-jumps while you hold the jump key. Without it, you have to tap-time the
                  jump on every single landing frame.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_staminajumpcost 0</code>{' '}
                  — sets the stamina penalty for jumping. 0 removes this cost and changes the movement task. Query the active server value before changing it.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_staminalandcost 0</code>{' '}
                  — controls landing stamina cost. Zero removes that cost; it is not a competitive-server preset.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_staminamax 0</code>{' '}
                  — removes the stamina ceiling, so consecutive jumps don&apos;t stack penalty.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate 12</code>{' '}
                  — controls air acceleration. Our lower preset uses 12; server rules can differ.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_maxvelocity</code>{' '}
                  — caps player velocity. Raising the cap does not guarantee a particular speed.
                </li>
                <li>
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_accelerate_use_weapon_speed 0</code>{' '}
                  — prevents heavier weapons (AWP, M249) from slowing your bhop. Set to 0 so you can
                  practice with any loadout.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Does this work in matchmaking?</h2>
              <p>
                Short answer: no.
              </p>
              <p className="mt-3">
                Long answer:{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats</code> is
                locked to 0 on every Valve matchmaking server — Premier, Competitive, Casual,
                Deathmatch, Wingman. The commands silently fail. What CS2 does allow in matchmaking
                is the natural form of bhop: tap jump on landing without using any commands. Success depends on the active server rules and your inputs, not on these private-server presets.</p>
              <p className="mt-3">
                Faceit, ESEA, and pro tournament servers also keep the matchmaking physics — they
                don&apos;t enable sv_cheats either. So everything here is for{' '}
                <strong className="text-white">private practice servers and workshop bhop maps only</strong>.
                Do not assume the assisted presets reproduce those servers or prove skill transfer.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">How to actually bhop (the technique)</h2>
              <ol className="list-decimal pl-6 space-y-2 mt-3">
                <li>Move forward (W) and start the first jump with the scroll wheel.</li>
                <li>
                  Mid-air, release W. Hold either A or D while turning your mouse the same direction
                  — left A + mouse-left, right D + mouse-right.
                </li>
                <li>Just before landing, scroll wheel to trigger the next jump.</li>
                <li>
                  Swap strafe directions mid-air on the next hop: now hold D + mouse-right, etc.
                  Alternating each jump is what builds speed.
                </li>
                <li>Never hold W during a strafe — it kills the speed gain.</li>
              </ol>
              <p className="mt-4">
                Hard part is the mouse turn: the angle and rate of your turn has to match the strafe
                key. Too slow = you don&apos;t gain speed. Too fast = you decelerate. Most players
                need a few hours of bhop map practice to land it consistently.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">When commands fail to apply</h2>
              <ol className="list-decimal pl-6 space-y-3 mt-3">
                <li>
                  <strong className="text-white">Console says &ldquo;cannot be set with cheats off&rdquo;.</strong>{' '}
                  Type <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                  first. Most of the bhop flags are cheat-flagged in CS2&apos;s convar system.
                </li>
                <li>
                  <strong className="text-white">Settings reset on map change.</strong> sv_cheats
                  resets to 0 between maps. Either rebind your bhop block to a key, or put it in a
                  config file you exec on map start.
                </li>
                <li>
                  <strong className="text-white">Auto-bhop not actually auto-jumping.</strong> Check
                  that <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping</code>{' '}
                  is set to 1 and that you&apos;re holding the jump key down — not tapping. The flag
                  enables continuous jumping while held.
                </li>
                <li>
                  <strong className="text-white">Speed feels slow even with 2000 air accel.</strong>{' '}
                  Your <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_maxvelocity</code>{' '}
                  is still 3500 or lower, capping it. Bump to 7000.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Related practice setups</h2>
              <p>
                Bhop is rarely useful alone in CS2. The two practice loops it pairs best with:{' '}
                <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">
                  noclip
                </Link>{' '}
                for getting to bhop-relevant spots on official maps without running, and{' '}
                <Link href="/commands/cheats-commands-list" className="text-blue-400 hover:underline">
                  the wider sv_cheats command list
                </Link>{' '}
                for impact markers and visual debug while you&apos;re testing movement.
              </p>
              <p className="mt-3">
                These server values change movement speed, not the first bullet. For clicking on its
                own, use the{' '}
                <Link href="/" className="text-blue-400 hover:underline">
                  online aim practice
                </Link>{' '}
                tool. <Link href="/maps/aim-training" className="text-blue-400 hover:underline">Workshop aim maps</Link>{' '}
                are a different drill and do not teach bunny-hop timing.
              </p>
              <p className="mt-3">
                If you&apos;re practicing movement for matchmaking specifically — not for fun surf —
                use an unmodified server and, optionally,{' '}
                <Link href="/commands/scroll-wheel-jump-bind" className="text-blue-400 hover:underline">
                  the scroll wheel jump bind
                </Link>
                . That combination is closest to what works in real games.
              </p>
            </section>
          </div>

          <section className="mt-8 space-y-3 rounded-xl border border-amber-500/30 p-5">
            <h2 className="text-xl font-bold text-white">Restore your own settings</h2>
            <p>Back up your bindings and original server values before experimenting. Turning cheats off alone is not a full reset. End the private session, start a fresh standard session and verify its settings. Restore your wheel binds from your own backup; do not overwrite your whole config with a guessed reset.</p>
          </section>
          <aside className="mt-16 pt-8 border-t border-gray-800">
            <h2 className="text-lg font-bold text-white mb-4">Related commands</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/commands/scroll-wheel-jump-bind" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">Scroll wheel jump bind</h3>
                <p className="text-sm text-gray-400">Optional repeated jump input and binding trade-offs.</p>
              </Link>
              <Link href="/commands/noclip-bind" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">Noclip bind</h3>
                <p className="text-sm text-gray-400">Fly to bhop test spots.</p>
              </Link>
              <Link href="/commands/cheats-commands-list" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">Full sv_cheats commands list</h3>
                <p className="text-sm text-gray-400">Everything that needs sv_cheats 1.</p>
              </Link>
            </div>
          </aside>
        </article>
      </main>
    </div>
  );
}
