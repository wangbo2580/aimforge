import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

const slug = 'csgo-training-commands';
const path = `/guides/${slug}`;
const title = 'CS:GO Training Commands Explained: What Works in CS2';
const description =
  'Learn what classic CS:GO training commands do, which ones still work in CS2, and how to paste a solo practice or bullet-impact setup into your local console.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
  twitter: { card: 'summary_large_image', title, description },
};

const soloSetup = [
  'sv_cheats 1',
  'mp_limitteams 0',
  'mp_autoteambalance 0',
  'bot_kick',
  'mp_freezetime 0',
  'mp_ignore_round_win_conditions 1',
  'mp_warmup_end',
  'mp_restartgame 1',
].join('; ');

const impactSetup = [
  'sv_cheats 1',
  'sv_infinite_ammo 2',
  'sv_showimpacts 1',
  'sv_showimpacts_time 5',
].join('; ');

const commands = [
  ['sv_cheats 1', 'Enables cheat-protected practice features on a server you control. It does not grant you control over a public server.'],
  ['mp_limitteams 0', 'Removes the limit on the difference in team sizes. It does not turn off automatic team balancing.'],
  ['mp_autoteambalance 0', 'Turns off automatic team balancing so the server does not move players to even out the teams.'],
  ['bot_kick', 'Removes all bots currently in the session when used without arguments.'],
  ['mp_freezetime 0', 'Removes the freeze period at the start of the next round. It does not change the round timer.'],
  ['mp_ignore_round_win_conditions 1', 'Prevents normal win conditions from ending the round, useful when one team is empty.'],
  ['mp_warmup_end', 'Ends the current warmup immediately. It does not remove the next round’s freeze period.'],
  ['mp_restartgame 1', 'Restarts the match after one second so you can start a fresh round with the new settings. It resets the score.'],
  ['sv_infinite_ammo 2', 'Keeps reserve ammo unlimited but still requires you to reload. Use 1 to fire without reloading or 0 to turn infinite ammo off.'],
  ['sv_showimpacts 1', 'Shows client and server bullet-impact markers so you can see where shots landed. It does not remove recoil.'],
  ['sv_showimpacts_time 5', 'Keeps the impact markers visible for five seconds.'],
] as const;

const headingClass = 'mb-4 text-2xl font-bold text-white';
const linkClass = 'text-blue-400 hover:underline';
const codeClass = 'rounded bg-gray-800 px-1.5 py-0.5 text-sm text-green-400';

export default function CsgoTrainingCommandsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 px-4 py-12">
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm">
            <Link href="/guides" className="text-gray-400 hover:text-white">Guides</Link>
            <span aria-hidden="true" className="mx-2 text-gray-600">/</span>
            <span aria-current="page">CS:GO Training Commands</span>
          </nav>

          <header className="mb-8">
            <h1 className="mb-4 text-3xl font-bold text-white md:text-4xl">{title}</h1>
            <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 leading-relaxed text-gray-200">
              On a local practice map, start with <code className={codeClass}>sv_cheats 1</code> to enable practice helpers, <code className={codeClass}>mp_warmup_end</code> to skip warmup, and <code className={codeClass}>bot_kick</code> to clear the map. These classic CS:GO commands still use the same names in CS2. Use the blocks below on a server you control, not in official matchmaking.
            </p>
          </header>

          <div className="space-y-10 leading-relaxed text-gray-300">
            <section>
              <h2 className={headingClass}>How to open the console and start a local map</h2>
              <ol className="list-decimal space-y-2 pl-6">
                <li><strong className="text-white">Enable the developer console.</strong> In CS:GO or CS2, open Settings → Game and set Enable Developer Console (~) to Yes. Press the backtick key (usually above Tab). If it does not open, check the Toggle Console binding in Keyboard/Mouse settings.</li>
                <li><strong className="text-white">Host a practice session.</strong> In CS2, choose Play → Practice, select Competitive and load a map. In legacy CS:GO, start an offline match with bots. Wait until you load in and join a team.</li>
                <li><strong className="text-white">Apply the commands in-game.</strong> Reopen the console, copy the first block, paste it and press Enter. The semicolons separate commands. Once the round restarts, equip a weapon and run the second block if you want bullet-impact feedback.</li>
              </ol>
            </section>

            <section>
              <h2 className={headingClass}>Copy two CS:GO training command blocks</h2>
              <h3 className="text-lg font-semibold text-white">1. Clear the map and start a solo round</h3>
              <p className="mt-1">Use this to walk the map without bots, freeze time or normal round endings. The final command restarts the match.</p>
              <CommandCodeBlock code={soloSetup} label="Solo map practice · CS:GO and CS2" commandSlug={slug} />
              <h3 className="mt-6 text-lg font-semibold text-white">2. See bullet impacts while practicing recoil</h3>
              <p className="mt-1">Use this on its own or after the solo setup. Fire a short burst at a wall to check the markers. You will still need to reload, but you will not run out of reserve ammo.</p>
              <CommandCodeBlock code={impactSetup} label="Bullet-impact feedback · CS:GO and CS2" commandSlug={slug} />
            </section>

            <section>
              <h2 className={headingClass}>What each classic training command does</h2>
              <p className="mb-4">The commands in both blocks keep the same names in CS2. Here is what each line changes:</p>
              <dl className="divide-y divide-gray-800 rounded-xl border border-gray-800 bg-gray-900/60 px-4">
                {commands.map(([command, meaning]) => (
                  <div key={command} className="py-3">
                    <dt><code className={codeClass}>{command}</code></dt>
                    <dd className="mt-1">{meaning}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="space-y-3">
              <h2 className={headingClass}>What changed from CS:GO to CS2?</h2>
              <p>
                <strong className="text-white">Grenade trajectories:</strong> Old CS:GO configs used <code className={codeClass}>sv_grenade_trajectory 1</code> to draw a trail. In a CS2 practice session, use the Grenade Camera option or <code className={codeClass}>sv_grenade_trajectory_prac_pipreview 1</code> for a picture-in-picture preview. It serves the same practice goal but is not the old trail display. After a throw in CS2, <code className={codeClass}>sv_rethrow_last_grenade</code> repeats it so you can watch from another spot.
              </p>
              <p>
                <strong className="text-white">Movement settings:</strong> Do not assume an old CS:GO movement preset reproduces the same feel in CS2. For auto-jump and air-control settings on a private server, use the <Link href="/commands/bhop-console" className={linkClass}>CS2 bhop console reference</Link>.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={headingClass}>If a command does not work</h2>
              <p>
                If the console says cheats are off, confirm you host the session and enter <code className={codeClass}>sv_cheats</code> without a value to check its current setting. If it says &ldquo;Unknown command,&rdquo; check the spelling and try that command by itself. It may be a legacy command rather than a permissions issue. Check the values again after changing maps; the new map or mode may override them.
              </p>
              <p>
                To undo the setup, leave the local session and start a fresh standard match. Turning cheats off alone is not a full reset. If you saved the commands in a file and it does not load, use the <Link href="/commands/config-troubleshooter" className={linkClass}>config troubleshooter</Link> to distinguish file-loading errors from unsupported commands.
              </p>
            </section>

            <aside aria-labelledby="next-steps" className="space-y-3 rounded-xl border border-gray-800 bg-gray-900 p-5">
              <h2 id="next-steps" className="text-xl font-bold text-white">What to try next</h2>
              <p>Want a reusable <code className={codeClass}>.cfg</code> file rather than typing commands each session? Build and download one in the <Link href="/commands" className={linkClass}>complete practice config workbench</Link>.</p>
              <p>Just want to warm up your mouse control? Open the <Link href="/tools/aim-trainer-cs2" className={linkClass}>no-login CS2 browser aim trainer</Link> without launching the game.</p>
            </aside>
          </div>
        </article>
      </main>
    </div>
  );
}
