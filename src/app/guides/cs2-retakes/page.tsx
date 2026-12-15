import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

const title = 'CS2 Retakes: Servers, Practice Commands & Defuse Tips';
const description =
  'Find CS2 retake servers, copy local practice commands, and improve your first duel and defuse timing. Warm up free in your browser with no account.';
const path = '/guides/cs2-retakes';

export const metadata: Metadata = {
  title,
  description,
  keywords: ['cs2 retakes', 'cs2 retake', 'cs2 retake servers', 'cs2 retake practice', 'retake server cs2', 'cs2 retake servers ip', 'cs2 retake practice commands'],
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
};

const practiceCommands = [
  { command: 'mp_warmup_end', purpose: 'Ends warm-up if it is active.' },
  { command: 'mp_freezetime 0', purpose: 'Removes the wait at the start of each new round.' },
  { command: 'mp_limitteams 0', purpose: 'Lets you set up uneven teams for practice.' },
  { command: 'mp_autoteambalance 0', purpose: 'Stops the game from rebalancing your chosen teams.' },
  { command: 'bot_kick', purpose: 'Clears bots so you can set up the same scenario with a friend.' },
  { command: 'mp_restartgame 1', purpose: 'Restarts the match after one second so you can start with the new settings.' },
];

const headingClass = 'mb-4 text-2xl font-bold text-white';
const linkClass = 'text-blue-400 hover:underline';

export default function Cs2RetakesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <article className="mx-auto max-w-3xl space-y-10 pb-8">
          <header>
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-400">
              <Link href="/guides" className={linkClass}>Guides</Link>
              <span aria-hidden="true" className="mx-2">/</span>
              <span aria-current="page">CS2 Retakes</span>
            </nav>
            <h1 className="mb-4 text-3xl font-bold text-white md:text-4xl">CS2 Retakes: Servers, Practice Commands &amp; Defuse Tips</h1>
            <p className="text-lg text-gray-200">
              Retakes let you replay the post-plant phase of a Counter-Strike 2 round without playing through the whole round. CTs try to reclaim the site and defuse; Ts try to run out the bomb timer. Join a community server for quick rounds against players, or replay one setup on a private map to fix a specific mistake.
            </p>
            <Link href="/play" className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500">
              Start free browser aim drills →
            </Link>
            <p className="mt-2 text-sm text-gray-300">No login or download. These drills warm up your aim; full retake rounds are played in CS2.</p>
          </header>

          <section>
            <h2 className={headingClass}>What is a retake, and why do pro teams practice it?</h2>
            <div className="space-y-4 text-gray-300">
              <p>
                A CS2 retake is a shortened round that starts after the bomb has been planted. The attacking team holds the site and runs down the timer; the defending team reclaims it and tries to defuse. Because a retake round skips the opening phase, you get far more post-plant reps per hour than in a full match.
              </p>
              <p>
                Professional teams practice retakes because most lost rounds are decided after the plant: a late peek, an untraded angle, or a defender who starts the defuse one second too early. A structured cs2 retake practice block isolates those decisions, so you can fix them without replaying thirty seconds of maneuvering before the situation you actually want to train.
              </p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>Three routes into retake practice</h2>
            <ul className="list-disc space-y-3 pl-6 text-gray-300">
              <li><strong>Community retake servers.</strong> The fastest route: join a public cs2 retake server other players already run, get a fresh post-plant spawn every round, and play against real opponents. The section below walks through finding one in the server browser.</li>
              <li><strong>Workshop retake maps.</strong> Search the Steam Workshop for retake maps, subscribe, and play them offline or with friends. Spawns are fixed, so you can rehearse one site over and over, but there are no matchmaking-style opponents.</li>
              <li><strong>Your own private server.</strong> Host a local server, paste the site&apos;s practice config, and set up the exact scenario that keeps beating you — same plant spot, same route, every round. The next two sections show how.</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>How to find CS2 retake servers</h2>
            <ol className="list-decimal space-y-3 pl-6 text-gray-300">
              <li>Open <strong>Play</strong> in CS2 and use the globe icon to open the Community Server Browser. You can also open Steam and choose <strong>View → Game Servers</strong>.</li>
              <li>Select Counter-Strike 2 and look for <strong>retake</strong> or <strong>retakes</strong> in the server name or tags. Start with a populated server that has an open slot and low ping. Check the map rotation and rules before settling in.</li>
              <li>If the browser comes up empty, search for <strong>CS2 retake servers</strong> plus your region. Check a community server directory or the operator&apos;s current server list. If it gives you an address, open the CS2 developer console and type <code>connect ADDRESS:PORT</code>, replacing the placeholder with the listed address and port.</li>
            </ol>
          </section>

          <section>
            <h2 className={headingClass}>Local CS2 retake practice commands</h2>
            <div className="space-y-4 text-gray-300">
              <p>
                Enable the developer console under <strong>Settings → Game</strong>, then load a bomb-defusal map in a local or private session you control. For a two-player drill, put one player on each team and run these commands in order. They change your practice session, not official matchmaking or a public server you joined.
              </p>
              <CommandCodeBlock
                code={practiceCommands.map(({ command }) => command).join('\n')}
                label="Local setup for retake practice with a friend"
                commandSlug="cheats-commands-list"
              />
              <ul className="list-disc space-y-2 pl-6">
                {practiceCommands.map(({ command, purpose }) => (
                  <li key={command}><code className="text-green-400">{command}</code> — {purpose}</li>
                ))}
              </ul>
              <p>
                This setup does not start Retakes mode. Have the T plant at the same spot each round while the CT starts from a chosen route. Reset with <code>mp_restartgame 1</code> after each attempt. For varied spawns and automatic post-plant rounds, use a community retake server instead. See the <Link href="/commands" className={linkClass}>CS2 practice commands hub</Link> for more private-server options.
              </p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>Paste the practice config into your own server</h2>
            <div className="space-y-4 text-gray-300">
              <p>
                A self-hosted server is the only place where practice commands like <code>sv_cheats 1</code> are allowed, and it is where this site&apos;s practice config is meant to run. Generate it on the <Link href="/commands#complete-practice-config" className={linkClass}>practice config page</Link>, pick a preset, and copy the setup block.
              </p>
              <p>
                Then, on a server you control: load a bomb-defusal map, enable the developer console under <strong>Settings → Game</strong>, and paste the config in. It turns on cheat-flag helpers for that session — infinite ammo, bullet impact marks, and grenade trajectory preview, depending on the preset — and ships with a matching block that switches everything back off when you finish. No bindings are changed, and none of this affects official matchmaking or a public retake server cs2 communities operate.
              </p>
              <p>
                For a two-player retake drill, combine the config with the local setup commands above: one player plants at a fixed spot, the other retakes from a chosen route, and <code>mp_restartgame 1</code> resets the round.
              </p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>Review one retake round the same way each time</h2>
            <p className="text-gray-300">
              After each attempt, before the next round starts, run the same four questions: Where did I spawn, and was my crosshair already at head height for the first angle? Did I clear that angle before committing to the bomb? Was my first shot fired while standing still? Did I start the defuse at the right time for the kit I had? Name the first mistake out loud, fix exactly that one in the next round, and leave everything else unchanged. One fix per round is what makes cs2 retake practice stick; changing three things at once tells you nothing about which change worked.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>Win the first duel without losing the defuse</h2>
            <ul className="list-disc space-y-3 pl-6 text-gray-300">
              <li><strong>Decide who defuses early.</strong> Call the plant spot and who has a kit. Under standard CS2 rules, a defuse takes five seconds with a kit and ten without. Budget time to reach the bomb as well as to hold Use; the last elimination does not stop the timer.</li>
              <li><strong>Clear one angle at a time.</strong> Pre-aim the first likely position at head height and stop moving before firing your first rifle shot. With a teammate, time your peeks so the second player can trade instead of taking a separate duel.</li>
              <li><strong>Choose whether to tap or stick.</strong> In an in-game 1v1, briefly tapping Use can draw a peek if you still have enough time to restart the defuse. If a teammate has the likely peek covered, hold the defuse and let them watch it.</li>
              <li><strong>Review five attempts on the same site.</strong> Note the first mistake in each round: an unchecked angle, a shot fired while moving, or a late start on the defuse. Repeat the same setup and work on the mistake that happened most often.</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>Pick a warm-up for the mistake you keep making</h2>
            <ul className="list-disc space-y-3 pl-6 text-gray-300">
              <li><Link href="/play/routines/rifle-entry" className={linkClass}>Rifle Entry routine</Link> — work on first-click timing and resetting your aim for a second target.</li>
              <li><Link href="/play/routines/spray-transfer" className={linkClass}>Spray Transfer routine</Link> — practice following a moving target and settling onto the next one. Practice actual weapon recoil in CS2.</li>
              <li><Link href="/guides/cs2-aim-training" className={linkClass}>CS2 aim training guide</Link> — build a daily routine and track whether the habit carries over in-game.</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>Run the 90-second positioning check after practice</h2>
            <div className="space-y-4 text-gray-300">
              <p>
                Retake mistakes are usually positioning mistakes: the crosshair sat low, or the first angle was never pre-aimed. After your retake session, run the 90-second positioning check in your browser — no CS2 or account needed — to see whether your default crosshair placement holds when you are not thinking about a specific round.
              </p>
              <p>
                Start from the <Link href="/play/warmup" className={linkClass}>guided browser warm-up</Link>, or browse all free drills on <Link href="/play" className={linkClass}>/play</Link> and pick the one that matches the mistake you named in your review. A short retake block plus the positioning check beats an hour of unstructured grinding.
              </p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>FAQ</h2>
            <div className="space-y-6 text-gray-300">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-white">How do I join a CS2 retake server?</h3>
                <p>
                  Open <strong>Play</strong> in CS2, use the globe icon to open the community server browser, and look for <strong>retake</strong> in the server name or tags. Pick a server with free slots and low ping. If you already have a cs2 retake servers IP from a community directory, open the developer console and type <code>connect ADDRESS:PORT</code>, replacing the placeholder with the listed address and port. The full steps are in the section above.
                </p>
              </div>
              <div>
                <h3 className="mb-2 text-lg font-semibold text-white">Retakes drop my frame rate — what can I do?</h3>
                <p>
                  Retake servers run custom scripts and respawn many players each round, so they cost more CPU than a normal match. Lower settings that load the CPU rather than the GPU (shader detail, particle effects, multisampling), close background apps, and cap your frame rate so it stays stable instead of spiking. Turn on <code>cl_showfps 1</code> while you play: if the frame time only spikes at round restarts, the server-side scripts are the cause and no graphics setting will fully fix it — a lower-population server or a workshop retake map usually helps.
                </p>
              </div>
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
