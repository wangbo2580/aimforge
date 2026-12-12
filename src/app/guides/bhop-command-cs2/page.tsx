import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'Bhop Command CS2: The CS2 Bhop Commands That Actually Work',
  description:
    'Direct answer to bhop command cs2: enable the developer console, set sv_autobunnyhopping 1 and sv_airaccelerate on a sv_cheats practice server, add a jump bind. How CS2 bhop commands work, why official matchmaking ignores them, and a 5-minute practice setup.',
  keywords: [
    'bhop command cs2',
    'cs2 bhop commands',
    'bhop commands cs2',
    'sv_autobunnyhopping cs2',
    'sv_airacceleration cs2',
    'cs2 jump bind',
    'cs2 bunny hop tutorial',
  ],
  alternates: { canonical: '/guides/bhop-command-cs2' },
  openGraph: {
    title: 'Bhop Command CS2: The CS2 Bhop Commands That Actually Work',
    description:
      'The one-place answer to bhop command cs2: console setup, sv_autobunnyhopping, sv_airaccelerate, a jump bind, and why none of it works in official matchmaking.',
    url: '/guides/bhop-command-cs2',
    type: 'article',
  },
};

const CONSOLE_BIND = 'bind "`" toggleconsole';

const PRACTICE_SERVER_BLOCK = `sv_cheats 1
sv_autobunnyhopping 1
sv_airaccelerate 12`;

const JUMP_BIND_BLOCK = `bind space +jump
bind mwheelup +jump
bind mwheeldown +jump`;

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is the bhop command in CS2?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'There is no single bhop command for CS2. On a private practice server, bunny hopping needs the developer console enabled, sv_autobunnyhopping 1 for auto-jumping, sv_airaccelerate tuned for air control, and optionally a jump bind on the scroll wheel. All of these require sv_cheats 1 and do nothing on official matchmaking servers.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is sv_airacceleration a real CS2 command?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The correct command name is sv_airaccelerate — sv_airacceleration does not exist in CS2. It controls how quickly you can steer while airborne; higher values make mid-air turns easier, and the competitive default is 12.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do CS2 bhop commands work in matchmaking?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Every bhop command is cheat-flagged and Valve matchmaking servers lock sv_cheats to 0, so the commands silently fail in Premier, Competitive, Casual and Deathmatch. They only work on local or practice servers you host yourself.',
      },
    },
  ],
};

export default function BhopCommandCs2Page() {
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
            <span className="text-white">Bhop command CS2</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Bhop Command CS2: The CS2 Bhop Commands That Actually Work
          </h1>

          {/* Direct answer — first screen */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-8">
            <p className="text-gray-200 leading-relaxed">
              <strong className="text-white">Short answer:</strong> there is no single bhop command
              CS2 lets you type to start bunny hopping in real matches. On your own practice
              server, three things do the job:{' '}
              <strong className="text-white">enable the developer console</strong>, run{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>{' '}
              with{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate</code>{' '}
              tuned for air control (that is the correct spelling — sv_airacceleration does not
              exist), and add a{' '}
              <strong className="text-white">jump bind</strong> on spacebar or the scroll wheel.
              Everything below sets those up in about five minutes.
            </p>
            <p className="mt-3 text-gray-300">
              This guide explains why there is no single bhop command and what you need to get
              started. If you just want one block to paste and a run to try, open the{' '}
              <Link href="/guides/cs2-bhop-commands" className="text-blue-400 hover:underline">
                complete CS2 bhop commands checklist
              </Link>
              .
            </p>
          </div>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">How bunny hopping works in CS2</h2>
            <p className="text-gray-300 mb-4">
              Bunny hopping is chaining jumps without losing speed. In normal CS2 movement, the
              instant you land, a velocity cap and stamina cost scrub most of your momentum, so a
              second jump starts from near walking speed. A real bhop keeps the momentum by jumping
              on the exact landing frame while steering with the mouse and strafe keys — hold A
              while turning left, D while turning right, and never hold W mid-air.
            </p>
            <p className="text-gray-300 mb-4">
              The timing is brutal: the landing frame lasts a few ticks. That is what the CS2 bhop
              commands are for. They are not a cheat that makes you fast — they remove the two
              obstacles that make manual bhopping impractical (the landing slowdown and the
              frame-perfect jump timing), so you can practice the steering part that actually
              transfers to matches.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">Step 1: Enable the developer console</h2>
            <p className="text-gray-300 mb-4">
              Every CS2 bhop command is typed into the console. In CS2, open{' '}
              <strong className="text-white">Settings → Game</strong> and set{' '}
              <strong className="text-white">Enable Developer Console</strong> to{' '}
              <strong className="text-white">Yes</strong>. After that, the backquote key{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">`</code> (above
              Tab on most keyboards) opens it. If the key does nothing, bind it once:
            </p>
            <CommandCodeBlock
              code={CONSOLE_BIND}
              label="Console toggle bind"
              commandSlug="bhop-command-cs2"
            />
            <p className="text-gray-300">
              No command from this page works until the console opens — this is the step most
              players skip and then assume the bhop commands are broken.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              Step 2: The bhop commands for a practice server
            </h2>
            <p className="text-gray-300 mb-4">
              Load any map on a local or practice server you host yourself, open the console, and
              paste this block. These are cheat-flagged commands, so{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
              must come first:
            </p>
            <CommandCodeBlock
              code={PRACTICE_SERVER_BLOCK}
              label="Paste into console on your own server"
              commandSlug="bhop-command-cs2"
            />
            <ul className="list-disc pl-6 space-y-3 text-gray-300">
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>{' '}
                — auto-jumps for you while the jump key is held, so you no longer have to hit the
                exact landing frame. Hold spacebar and just steer.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate</code>{' '}
                — how sharply you can steer mid-air. Note the spelling: many people type{' '}
                <em>sv_airacceleration</em>, but the real convar is sv_airaccelerate. The
                competitive default is 12; raise it (workshop bhop servers often use 1000+) for
                much easier air steering while you learn the mouse-and-strafe motion.
              </li>
              <li>
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                — unlocks the cheat-flagged convars above. It resets on every map change, so
                re-run the block whenever you reload a map.
              </li>
            </ul>
            <p className="text-gray-300 mt-4">
              Want the full preset — stamina costs, the velocity cap, and an unrestricted speed
              variant for workshop bhop maps? The dedicated{' '}
              <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">
                CS2 bhop console commands reference
              </Link>{' '}
              has the complete blocks; this page keeps only the commands you genuinely need.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">Step 3: The jump bind</h2>
            <p className="text-gray-300 mb-4">
              Spacebar is already bound to jump, but scroll-wheel jumping sends several jump inputs
              per flick of the wheel, which makes hitting a landing frame — or riding{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping</code>{' '}
              continuously — much easier:
            </p>
            <CommandCodeBlock
              code={JUMP_BIND_BLOCK}
              label="Jump binds"
              commandSlug="bhop-command-cs2"
            />
            <p className="text-gray-300">
              Keep spacebar bound so normal jumping is unaffected. The wheel lines replace weapon
              switching on the scroll — back up your current binds first if you use them.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              Why official matchmaking ignores every bhop command
            </h2>
            <p className="text-gray-300 mb-4">
              All of the CS2 bhop commands above are cheat-flagged convars, and Valve servers —
              Premier, Competitive, Casual, Deathmatch, Wingman — lock{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats</code>{' '}
              to 0 server-side. Only the server operator can change it. Type the commands into an
              official match and they silently fail: no error, no effect, no ban — just nothing.
              Faceit, ESEA and tournament servers behave the same way.
            </p>
            <p className="text-gray-300 mb-4">
              That is by design: assisted auto-jumping plus unlimited air acceleration would change
              how everyone moves, so competitive CS2 keeps the landing slowdown and the
              frame-perfect timing. What matchmaking <em>does</em> allow is natural bhopping —
              timed jumps with normal air control — which is exactly why practicing the steering on
              a modified server is worth your time even though the commands themselves never carry
              over.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">
              A five-minute practice setup that actually transfers
            </h2>
            <ol className="list-decimal pl-6 space-y-3 text-gray-300">
              <li>
                Start a local server, run the command block from Step 2, and bhop around a map for
                a few minutes to learn the A/D + mouse steering rhythm without fighting the timing.
              </li>
              <li>
                Turn the commands back off (<code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 0</code>{' '}
                or a fresh server) and try a few manual hops — now you know what the timing feels
                like from the assisted runs.
              </li>
              <li>
                Bhop steering is mostly mouse control. Before each session, run the{' '}
                <Link href="/play/warmup" className="text-blue-400 hover:underline">
                  5-minute warm-up routine
                </Link>{' '}
                so your turns are smooth before you practice movement.
              </li>
              <li>
                For the broader aim work that bhop practice does not cover, follow the{' '}
                <Link href="/guides/cs2-aim-training" className="text-blue-400 hover:underline">
                  CS2 aim training guide
                </Link>{' '}
                — flicking, tracking and click timing stay the skills that win the duels you bhop
                into.
              </li>
            </ol>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-3">FAQ</h2>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              What is the bhop command in CS2?
            </h3>
            <p className="text-gray-300 mb-4">
              There is no single one. Bunny hopping needs the console enabled,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping 1</code>,{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate</code>{' '}
              tuned for air control, and optionally a scroll-wheel jump bind — all behind{' '}
              <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
              on a server you host.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Is sv_airacceleration a real CS2 command?
            </h3>
            <p className="text-gray-300 mb-4">
              No — the correct name is sv_airaccelerate. It controls mid-air steering; the
              competitive default is 12, and higher values make air turns much easier on practice
              servers.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-2">
              Do CS2 bhop commands work in matchmaking?
            </h3>
            <p className="text-gray-300 mb-4">
              No. They are cheat-flagged and official servers lock sv_cheats to 0, so the commands
              fail silently in every Valve playlist. They only work where you control the server.
            </p>
          </section>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-300">
              Next steps: the{' '}
              <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">
                full bhop console command reference
              </Link>{' '}
              for the complete presets, and the{' '}
              <Link href="/guides/cs2-aim-training" className="text-blue-400 hover:underline">
                aim training routine
              </Link>{' '}
              for the gunfight side of the game.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
