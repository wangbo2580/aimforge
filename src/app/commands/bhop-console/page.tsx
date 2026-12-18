import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';
import ChineseCommandGuide from '@/components/commands/ChineseCommandGuide';
import CopyButton from '@/components/ui/CopyButton';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';
import TrackedLink from '@/components/ui/TrackedLink';

export const metadata: Metadata = {
  title: 'CS2 Bhop Codes: Sniper Bhop Maps + Auto Bhop Commands, Copy-Paste',
  description:
    'Sniper bhop map codes in one click plus the exact auto bhop console block — copy, paste, hop. For your own CS2 server, with the scroll-jump bind included.',
  keywords: [
    'sniper bhop codes',
    'bhop map codes',
    'cs2 bhop codes',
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
    title: 'CS2 Bhop Codes: Sniper Bhop Maps + Auto Bhop Commands, Copy-Paste',
    description:
      'Sniper bhop map codes in one click plus the exact auto bhop console block — copy, paste, hop. For your own CS2 server, with the scroll-jump bind included.',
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

const SNIPER_BHOP_COMMAND = 'sv_accelerate_use_weapon_speed 0';
const AWP_BHOP_PRESET = `${UNLIMITED_SPEED_BLOCK}
give weapon_awp`;

const AWP_BHOP_COMMANDS = [
  ['sv_cheats 1', 'Allows cheat-flagged commands in a session you control. Run this first.'],
  ['sv_enablebunnyhopping 1', 'Lets you retain more speed across hops by lifting the usual bunny-hop speed restriction.'],
  ['sv_autobunnyhopping 1', 'Repeats the jump when you land while holding your jump key.'],
  ['sv_maxvelocity 7000', 'Raises the velocity ceiling; it does not set your actual speed.'],
  ['sv_staminamax 0', 'Sets the maximum accumulated movement stamina penalty to zero.'],
  ['sv_staminalandcost 0', 'Sets the stamina cost of landing to zero.'],
  ['sv_staminajumpcost 0', 'Sets the stamina cost of jumping to zero.'],
  ['sv_staminarecoveryrate 0', 'Sets the stamina penalty recovery rate to zero; the zero cap and costs above are what remove the penalty in this preset.'],
  [SNIPER_BHOP_COMMAND, 'Stops movement acceleration from being scaled by the equipped weapon’s speed. It does not change zoom sensitivity or make all AWP movement identical to knife movement.'],
  ['sv_airaccelerate 2000', 'Makes air strafing much more responsive than it is under standard settings; 2000 is not a speed multiplier.'],
  ['give weapon_awp', 'Spawns an AWP in the local player’s session. Pick it up or switch to it if it is not equipped.'],
] as const;

const SCROLL_BIND = `bind "mwheelup" "+jump"
bind "mwheeldown" "+jump"`;

const QUICK_AUTO_BHOP_BLOCK = `sv_cheats 1
sv_enablebunnyhopping 1
sv_autobunnyhopping 1
${SCROLL_BIND}`;

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: 'CS2 Bhop Codes: Workshop Maps (Incl. Sniper Bhop) + Auto Bhop Commands',
  description:
    'Bhop workshop map codes including sniper bhop, console commands for assisted bunny-hopping on private CS2 servers, auto bhop binds, subscribe steps and a safe reset workflow.',
  datePublished: '2026-05-18',
  dateModified: '2026-12-15',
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

const AUTO_BHOP_BIND =
  'bind "F6" "sv_cheats 1; sv_enablebunnyhopping 1; sv_autobunnyhopping 1; sv_maxvelocity 7000; sv_staminamax 0; sv_staminalandcost 0; sv_staminajumpcost 0; sv_staminarecoveryrate 0; sv_accelerate_use_weapon_speed 0; sv_airaccelerate 2000"';

const workshopSearch = (query: string) =>
  `https://steamcommunity.com/workshop/browse/?appid=730&searchtext=${query}`;

const SNIPER_BHOP_SEARCH = workshopSearch('sniper+bhop');

// 每项指向 Steam Workshop 按地图名的过滤搜索页（可订阅入口），不打印未经客户端核实的数字 publishedfileid。
const BHOP_MAP_CODES: { name: string; search: string; note: string }[] = [
  { name: 'bhop_archives', search: workshopSearch('bhop+archives'), note: 'Long-running community bhop map with staged jumps; a common first subscription for learning strafe timing.' },
  { name: 'bhop_arcplex', search: workshopSearch('bhop+arcplex'), note: 'Short-stage bhop map with fast restarts; good for repeated strafe attempts.' },
  { name: 'bhop_providence', search: workshopSearch('bhop+providence'), note: 'Clean, readable geometry; often recommended for rhythm practice.' },
  { name: 'bhop_lego2', search: workshopSearch('bhop+lego2'), note: 'Classic lego-style bhop remake with varied jump styles in one map.' },
  { name: 'bhop_cavitus', search: workshopSearch('bhop+cavitus'), note: 'Tiered bhop map; check the description for a CS2 port before subscribing.' },
  { name: 'bhop_badges', search: workshopSearch('bhop+badges'), note: 'Badge-challenge bhop map mixing several jump styles.' },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What are bhop map codes in CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: "Bhop map codes are Steam Workshop entries, not typed strings. Subscribe to the map's workshop page and load it from the in-game Workshop tab. The numeric ID in the workshop URL is the closest thing to a code.",
      },
    },
    {
      '@type': 'Question',
      name: 'What is sniper bhop?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Bhop maps and rulesets played with an AWP or another sniper equipped. On a server you host, sv_accelerate_use_weapon_speed 0 removes weapon-speed scaling from acceleration. You cannot apply that setting in matchmaking.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do these cs2 bhop codes work in CSGO?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The command blocks target CS2 (Source 2) convars, and workshop subscriptions do not carry over to legacy CSGO. Legacy servers use different movement values, so verify live values instead of assuming the presets transfer.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why do my bhop commands do nothing?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Official matchmaking locks sv_cheats to 0, so every cheat-flagged bhop convar silently fails there. Run the blocks on a local or private server after sv_cheats 1, and re-run them after each map change.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is auto bhop a ban risk?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Cheat-flagged convars are disabled, not punished, on official servers, and using them on a server you host is the intended use. They never carry into matchmaking, which runs default movement physics.',
      },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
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
              CS2 Bhop Codes: Sniper Bhop Maps + Auto Bhop Commands, Copy-Paste
            </h1>
            <p className="text-gray-400 text-lg">
              Real bhop workshop map codes — including sniper bhop — plus two assisted
              private-server presets and a separate jump bind. None of it reproduces matchmaking:
              auto-jump and modified stamina settings change the task.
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
              <h2 className="text-2xl font-bold text-white mb-3">CS2 bhop commands: copy the auto-jump setup</h2>
              <p>
                Start a local offline practice session. In Settings → Game, enable the developer
                console, then open it after the map loads. Copy the whole block, paste it into the
                console and press Enter. Hold Space (or your usual jump key) to test automatic hops.
              </p>
              <p className="mt-3">
                Before pasting, record the current settings: enter each <code>sv_</code> name without
                a value and query the wheel binds with <code>bind &quot;mwheelup&quot;</code> and{' '}
                <code>bind &quot;mwheeldown&quot;</code>. The block replaces both wheel bindings;
                omit those two lines if you want to keep weapon cycling or other wheel controls.
              </p>
              <CommandCodeBlock code={QUICK_AUTO_BHOP_BLOCK} label="Copy all five commands · local practice" commandSlug="bhop-console" />
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">What each command does and how to undo it</h2>
              <p>
                If you searched for &ldquo;bhop command cs2,&rdquo; <code>sv_autobunnyhopping 1</code>{' '}
                is the auto-jump toggle. The other lines set up the server or change your inputs.
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3">
                <li><code>sv_cheats 1</code> — Allows cheat-flagged settings on the server you host; restore the previous value last.</li>
                <li><code>sv_enablebunnyhopping 1</code> — Relaxes the usual bunny-hop speed restriction; restore its saved value to undo it.</li>
                <li><code>sv_autobunnyhopping 1</code> — Jumps again on landing while you hold jump; set it to <code>0</code> to stop auto-jump.</li>
                <li><code>bind &quot;mwheelup&quot; &quot;+jump&quot;</code> — Makes an upward scroll send a jump input; restore your saved wheel-up bind.</li>
                <li><code>bind &quot;mwheeldown&quot; &quot;+jump&quot;</code> — Makes a downward scroll send a jump input; restore your saved wheel-down bind.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Why auto bhop doesn&apos;t work in official matchmaking</h2>
              <p>
                Valve controls the server and keeps <code>sv_cheats</code> at <code>0</code>. Your
                client console cannot turn it on or change the protected bhop settings. Scroll-wheel
                jump is a separate client bind: it can still send manual jump inputs, but it won&apos;t
                enable auto-hop or change server physics.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Common console errors and how to turn auto bhop off</h2>
              <ul className="list-disc pl-6 space-y-2 mt-3">
                <li><strong className="text-white">Cheat-protected command or no change:</strong> Load an offline map you host and run <code>sv_cheats 1</code> first. Query <code>sv_autobunnyhopping</code> after a map change in case the map reset it.</li>
                <li><strong className="text-white">Unknown command or only one line takes effect:</strong> Check the spelling and try pasting one line at a time in order.</li>
                <li><strong className="text-white">Only one jump:</strong> Confirm <code>sv_autobunnyhopping</code> is <code>1</code> and hold a key bound to <code>+jump</code>. A wheel notch is a brief input, not a held key.</li>
              </ul>
              <p className="mt-3">
                To turn auto bhop off, run <code>sv_autobunnyhopping 0</code> while cheats are still
                enabled. To restore the session, reapply your saved server values, then restore{' '}
                <code>sv_cheats</code> last (use <code>sv_cheats 0</code> if it was off). If you
                didn&apos;t save the server values, start a fresh standard offline session rather than
                guessing. Wheel binds are separate: restore them from your backup or set the controls
                in CS2 settings. Use <code>unbind &quot;mwheelup&quot;</code> or{' '}
                <code>unbind &quot;mwheeldown&quot;</code> only if that direction was previously unbound.
              </p>
            </section>

            <section className="rounded-xl border border-blue-500/30 p-5">
              <h2 className="text-2xl font-bold text-white mb-3">Tried auto bhop? Warm up, then practice manual takeoffs</h2>
              <p>
                After a few assisted hops offline, try a free browser routine on /play. Use Tracking
                to warm up smooth mouse turns, then return to CS2 with auto-jump off and time each
                takeoff as you land. The browser drill warms up mouse control; it doesn&apos;t simulate
                bunny hops or score jump timing.
              </p>
              <TrackedLink
                href="/play"
                eventName="content_to_training_click"
                eventParams={{ source_page: '/commands/bhop-console', destination: '/play' }}
                className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
              >
                Open free browser drills
              </TrackedLink>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Sniper bhop code: copy this one line</h2>
              <p>
                On a local server you host, enable <code>sv_cheats 1</code>, then paste this line
                to stop the equipped AWP&apos;s weapon-speed setting from scaling acceleration.
                This line does not enable auto bhop or load a map.
              </p>
              <CodeBlock code={SNIPER_BHOP_COMMAND} label="Sniper bhop · private server only" />
              <p>
                Looking for a map code instead? There is no single sniper bhop ID. Open the{' '}
                <a href={SNIPER_BHOP_SEARCH} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                  Steam Workshop search for sniper bhop
                </a>{' '}
                and subscribe to a CS2-compatible upload.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Full AWP bhop preset for a private server</h2>
              <p>
                This example adds an AWP to the unrestricted-speed preset. After spawning in a
                local session you host, paste the whole block into the developer console. Equip
                the AWP and hold your jump key to test auto bhop. Use the map&apos;s own rules if
                it already sets up movement for you.
              </p>
              <CodeBlock code={AWP_BHOP_PRESET} label="Copy the complete AWP bhop example" />
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">From Workshop subscription to playing in four steps</h2>
              <ol className="list-decimal pl-6 space-y-2 mt-3">
                <li>
                  Open the <a href={SNIPER_BHOP_SEARCH} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">sniper bhop Workshop search</a>{' '}
                  or pick a map from the list below. Check that the upload supports CS2 rather than legacy CS:GO.
                </li>
                <li>Open the map&apos;s Workshop page, click <strong className="text-white">Subscribe</strong>, and let Steam finish downloading it.</li>
                <li>In CS2, go to <strong className="text-white">Play → Workshop Maps</strong> and select the map from your subscribed list.</li>
                <li>Start the map. Try its movement settings first; only apply the preset if you host the session and want to override those settings.</li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">What each command does and how to undo it</h2>
              <ul className="list-disc pl-6 space-y-2 mt-3">
                {AWP_BHOP_COMMANDS.map(([command, description]) => (
                  <li key={command}>
                    <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">{command}</code>{' '}
                    — {description}
                  </li>
                ))}
              </ul>
              <p className="mt-4">
                Before pasting the preset, enter each <code>sv_</code> variable name without a value
                and save the console output. To undo the preset in the same session, enter those
                names with their saved values. For example, if auto bhop was previously off, run{' '}
                <code>sv_autobunnyhopping 0</code>. Restore <code>sv_cheats</code> last (use{' '}
                <code>sv_cheats 0</code> if it was off). To undo the weapon grant, drop the AWP or
                end the session. If you did not save the values, start a fresh standard session
                instead of guessing a reset block.
              </p>
              <p className="mt-3">
                If you also used the optional binds below, restore your saved wheel and F6 binds.
                Use <code>unbind &quot;F6&quot;</code>, <code>unbind &quot;mwheelup&quot;</code>, or{' '}
                <code>unbind &quot;mwheeldown&quot;</code> only for keys that were previously unbound.
                Remove any matching lines you added to your autoexec so they are not reapplied.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">When sniper bhop commands don&apos;t work</h2>
              <ol className="list-decimal pl-6 space-y-3 mt-3">
                <li>
                  <strong className="text-white">Cheats are off or the command is rejected.</strong>{' '}
                  Make sure you host the session. Enable the developer console in Settings → Game,
                  then run <code>sv_cheats 1</code> first. You cannot enable this preset in matchmaking.
                </li>
                <li>
                  <strong className="text-white">Values change after loading a map.</strong>{' '}
                  Query <code>sv_cheats</code> and <code>sv_autobunnyhopping</code> after the map loads.
                  A map or server config may override the preset. Reapply it only if you control
                  the server and mean to replace the map&apos;s rules.
                </li>
                <li>
                  <strong className="text-white">You jump once, but not again.</strong>{' '}
                  Check that <code>sv_autobunnyhopping</code> is set to 1, then hold a key bound to{' '}
                  <code>+jump</code>. Rolling the wheel sends separate inputs; it does not hold jump.
                </li>
                <li>
                  <strong className="text-white">No AWP appears or speed is lower than expected.</strong>{' '}
                  Run <code>give weapon_awp</code> after spawning in the local session, then check
                  your inventory or the ground. Query <code>sv_maxvelocity</code> and{' '}
                  <code>sv_airaccelerate</code> to see whether the preset took effect. A higher cap
                  still will not build speed on its own; you need to air-strafe.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Warm up your mouse control before aim practice</h2>
              <p>
                Start with a minute of smooth tracking in the{' '}
                <Link href="/tools/aim-trainer-cs2" className="text-blue-400 hover:underline">
                  CS2 aim trainer
                </Link>{' '}
                before opening the game. Focus on steady turns, then practice matching those turns
                to your strafe keys on the map. The browser drill warms up mouse control; it does
                not teach jump timing or reproduce AWP zoom sensitivity.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Real bhop workshop map codes (including sniper bhop)</h2>
              <p>
                &ldquo;Bhop map codes&rdquo; are Steam Workshop entries, not strings you type into
                the console. In CS2 the dependable &ldquo;code&rdquo; for a bhop map is its
                workshop page: hit <strong className="text-white">Subscribe</strong> there and the
                map appears in your in-game Workshop list. Each link below opens the Steam Workshop
                filtered to that map&apos;s name.
              </p>
              <ul className="list-disc pl-6 space-y-3 mt-4">
                {BHOP_MAP_CODES.map((map) => (
                  <li key={map.name}>
                    <a
                      href={map.search}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline"
                    >
                      {map.name}
                    </a>{' '}
                    — {map.note}
                  </li>
                ))}
                <li>
                  <a
                    href={SNIPER_BHOP_SEARCH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    Sniper bhop maps (search: &ldquo;sniper bhop&rdquo;)
                  </a>{' '}
                  — AWP/sniper-only bhop maps and rulesets. There is no single canonical sniper
                  bhop upload, so we link the filtered search rather than guess an entry; the same
                  subscribe step applies. Pair it with{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_accelerate_use_weapon_speed 0</code>{' '}
                  on your own server to remove weapon-speed scaling from acceleration.
                </li>
              </ul>
              <p className="mt-4">
                We deliberately link each workshop entry instead of printing a numeric map ID:
                workshop ports and versions change over time, and an ID pasted from memory can
                point at the wrong upload. Prefer results with recent ratings and a CS2 tag, and
                confirm the Subscribe button loads in your client before practicing on the map.
              </p>
              <p className="mt-3">
                Coming from CSGO? The legacy CS:GO workshop still hosts bhop maps, but the command
                blocks on this page target CS2 (Source 2) convars — check each server&apos;s own
                settings instead of assuming the presets carry over.
              </p>
            </section>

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

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Auto bhop bind (one key re-applies the whole setup)</h2>
              <p>
                Auto bhop is a server setting, not a client bind:{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>{' '}
                makes CS2 jump for you while the jump key is held. The client-side half of an auto
                bhop bind is the scroll-wheel jump above — hold jump (or keep scrolling) and the
                only remaining task is steering. This bind re-applies the entire unrestricted-speed
                preset with one key. It only works where you control the server:
              </p>
              <CodeBlock code={AUTO_BHOP_BIND} label="One-key auto bhop setup bind (host server only)" />
              <p>
                The bind itself survives map changes; the convars it sets do not. After a map
                change on your own server, press the bound key again. Back up your F6 binding
                first if you already use that key.
              </p>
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
              <h2 className="text-2xl font-bold text-white mb-3">FAQ</h2>

              <h3 className="text-xl font-semibold text-white mt-6 mb-2">What are bhop map codes in CS2?</h3>
              <p>
                Steam Workshop entries — not typed strings. Subscribe on the workshop page and load
                the map from the in-game Workshop tab; the numeric ID in that page&apos;s URL is the
                closest thing to a &ldquo;code&rdquo;.
              </p>

              <h3 className="text-xl font-semibold text-white mt-6 mb-2">What is sniper bhop?</h3>
              <p>
                Bhop maps and rulesets played with an AWP or another sniper equipped. On a server
                you host,{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_accelerate_use_weapon_speed 0</code>{' '}
                removes weapon-speed scaling from acceleration. You cannot apply that setting in matchmaking.
              </p>

              <h3 className="text-xl font-semibold text-white mt-6 mb-2">Do these cs2 bhop codes work in CSGO?</h3>
              <p>
                The command blocks target CS2 (Source 2) convars, and workshop subscriptions do not
                carry over to legacy CSGO. Legacy servers use different movement values — verify
                the live server values instead of assuming the presets transfer.
              </p>

              <h3 className="text-xl font-semibold text-white mt-6 mb-2">Why do my bhop commands do nothing?</h3>
              <p>
                Official matchmaking locks sv_cheats to 0, so every cheat-flagged bhop convar
                silently fails there. Run the blocks on a local or private server after{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>,
                and re-run them after each map change.
              </p>

              <h3 className="text-xl font-semibold text-white mt-6 mb-2">Is auto bhop a ban risk?</h3>
              <p>
                No — cheat-flagged convars are disabled, not punished, on official servers, and
                using them on a server you host is the intended use. What they will never do is
                carry into matchmaking: those servers run default movement physics.
              </p>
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
