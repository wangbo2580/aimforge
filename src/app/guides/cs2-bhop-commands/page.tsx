import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

const path = '/guides/cs2-bhop-commands';
const title = 'CS2 Bhop Commands: Copy-Paste List for Private Practice';
const description =
  'Copy the CS2 bhop commands for a local server: auto bunny hopping, air acceleration, Space and scroll-wheel jump binds. Then practice a short run and restore your settings.';

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'article' },
};

const practiceBlock = `sv_cheats 1
sv_enablebunnyhopping 1
sv_autobunnyhopping 1
sv_airaccelerate 12
bind "space" "+jump"
bind "mwheeldown" "+jump"`;

const commands = [
  ['sv_cheats 1', 'Enables cheat-flagged settings on the server you control. Run it before the movement settings.'],
  ['sv_enablebunnyhopping 1', 'Relaxes the bunny-hop speed restriction. The separate sv_maxvelocity cap still applies.'],
  ['sv_autobunnyhopping 1', 'Repeats jumps on landing while you hold your jump key. Use 0 to practice timing the jumps yourself.'],
  ['sv_airaccelerate 12', 'Sets how quickly your movement responds to air strafing. Start at 12 for these drills; a higher value changes steering, not your speed by a fixed multiplier.'],
  ['bind "space" "+jump"', 'Sets Space to jump. Hold it for assisted runs; tap it on landing for manual runs. Skip this line if you want to keep your current Space binding.'],
  ['bind "mwheeldown" "+jump"', 'Sets wheel-down to jump without changing wheel-up. Use mwheelup instead if you prefer. Scrolling gives you more jump inputs, but does not guarantee that one lands on time.'],
];

const linkClass = 'text-blue-400 hover:underline';
const headingClass = 'mb-3 text-2xl font-bold text-white';
const codeClass = 'break-words text-green-400';

export default function Cs2BhopCommandsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-4 py-8 md:py-12">
        <article className="mx-auto max-w-3xl space-y-8 text-gray-300">
          <header>
            <h1 className="text-3xl font-bold text-white md:text-4xl">CS2 Bhop Commands: Copy-Paste Checklist</h1>
            <p className="mt-3">
              Paste this block after loading a map on your own local practice server. The server settings do not work in official matchmaking. The last two lines replace your Space and wheel-down actions, so record those binds first or skip those lines to keep your controls.
            </p>
            <CommandCodeBlock code={practiceBlock} label="Local practice setup" commandSlug="cs2-bhop-commands" />
            <ol className="list-decimal space-y-2 pl-6">
              <li><strong>Enable the console.</strong> Go to Settings → Game → Enable Developer Console and select Yes.</li>
              <li><strong>Start a local map.</strong> Choose Play → Practice, select a map, and wait until you spawn. Open the console with the backtick key (usually above Tab).</li>
              <li><strong>Apply the block and try it.</strong> Paste it and press Enter. If the console does not execute every line, enter them one at a time in order. Close the console and hold your jump key to check that you jump again on landing.</li>
            </ol>
          </header>

          <section>
            <h2 className={headingClass}>What each command changes</h2>
            <dl className="divide-y divide-gray-800 rounded-xl border border-gray-800 bg-gray-900">
              {commands.map(([command, explanation]) => (
                <div key={command} className="px-4 py-3">
                  <dt><code className={codeClass}>{command}</code></dt>
                  <dd className="mt-1">{explanation}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3">
              The <Link href="/commands/scroll-wheel-jump-bind" className={linkClass}>scroll-wheel jump guide</Link> shows the bind variants. If you want to know why there is no single command that handles the whole setup, read the <Link href="/guides/bhop-command-cs2" className={linkClass}>single-command bhop explainer</Link>.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>Optional settings for a custom bhop server</h2>
            <p>Leave these alone for your first run. If you experiment, enter each variable name without a value to record its current setting, then change one setting at a time.</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li><code className={codeClass}>sv_maxvelocity 7000</code> raises the velocity ceiling if your current cap is lower. It does not make you move at that speed.</li>
              <li><code className={codeClass}>sv_staminajumpcost 0</code> and <code className={codeClass}>sv_staminalandcost 0</code> remove the respective stamina costs. <code className={codeClass}>sv_staminamax</code> and <code className={codeClass}>sv_staminarecoveryrate</code> control the stamina limit and recovery rate.</li>
              <li><code className={codeClass}>sv_accelerate_use_weapon_speed 0</code> disables use of weapon speed in the acceleration calculation for a custom drill.</li>
            </ul>
            <p className="mt-3">
              Looking for a course instead of a console setup? Browse the <Link href="/commands/bhop-console" className={linkClass}>Workshop bhop map codes, including sniper bhop maps</Link>. Try a Workshop map with its own settings before applying this block.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>Run the same route with and without auto-jump</h2>
            <ol className="list-decimal space-y-2 pl-6">
              <li><strong>Pick a short, flat route.</strong> Start at the same landmark each time. Run forward with W, jump, then release W in the air.</li>
              <li><strong>Practice steering first.</strong> Hold Space with auto-jump on. Hold A and turn the mouse left on one hop; hold D and turn right on the next. Aim for three controlled hops rather than maximum speed.</li>
              <li><strong>Add manual timing.</strong> Set <code className={codeClass}>sv_autobunnyhopping 0</code> and repeat the route. Tap Space or scroll near touchdown; count how many attempts link three hops. This isolates the timing change, but the rest of the server setup is still modified.</li>
            </ol>
            <p className="mt-3">
              Keep mouse sensitivity fixed while comparing runs. If you change DPI between sessions, use the <Link href="/tools/sensitivity-converter" className={linkClass}>sensitivity converter</Link> to match your turn distance.
            </p>
          </section>

          <section className="border-t border-gray-800 pt-6">
            <h2 className={headingClass}>Verify and restore your setup</h2>
            <p>
              If holding jump only jumps once, query <code className={codeClass}>sv_autobunnyhopping</code> on the host and confirm it is set to 1. Recheck server values after a map change. To return to standard movement, leave the modified session and start a fresh local map without the preset. Turning cheats off alone is not a full reset, and leaving the server does not restore your client binds. Restore the key actions you recorded in CS2’s Keyboard / Mouse settings or from your own config backup.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
