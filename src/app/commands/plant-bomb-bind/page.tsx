import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';
import ChineseCommandGuide from '@/components/commands/ChineseCommandGuide';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

export const metadata: Metadata = {
  title: 'CS2 Plant Bomb Bind: Manual Controls and Troubleshooting',
  description: 'Understand the use-key bind, avoid old multi-action plant scripts, back up your keys and troubleshoot planting in a private CS2 session.',
  alternates: { canonical: '/commands/plant-bomb-bind' },
};
const BUY_BINDS_FULL = `// Defuser + armor + util (CT save)
bind "kp_0" "buy defuser; buy vesthelm;"

// Full T economy round
bind "kp_1" "buy ak47; buy vesthelm; buy hegrenade; buy smokegrenade; buy flashbang; buy flashbang;"

// Full CT economy round
bind "kp_2" "buy m4a1; buy vesthelm; buy hegrenade; buy smokegrenade; buy flashbang; buy flashbang;"

// AWP + sidearm setup
bind "kp_3" "buy awp; buy vesthelm; buy flashbang; buy smokegrenade;"

// Armor + util only (force)
bind "kp_4" "buy vesthelm; buy hegrenade; buy flashbang; buy smokegrenade;"

// Deagle + armor (force-buy round)
bind "kp_5" "buy deagle; buy vesthelm;"

// Just armor
bind "kp_6" "buy vesthelm;"

// SMG round
bind "kp_7" "buy mp9; buy vesthelm; buy flashbang;"  // CT
bind "kp_8" "buy mac10; buy vesthelm; buy flashbang;" // T`;


export default async function PlantBombBindPage() {
  if ((await cookies()).get('aimforge-locale')?.value === 'zh') return <ChineseCommandGuide slug="plant-bomb-bind" />;
  return <div className="min-h-screen"><Header /><main className="mx-auto max-w-3xl space-y-8 px-4 py-12 text-gray-300">
    <nav><Link href="/commands" className="text-blue-400 hover:underline">CS2 Commands</Link> / Plant bomb bind</nav>
    <header><h1 className="text-3xl font-bold text-white">CS2 Plant Bomb Bind: Controls, Not Automation</h1><p className="mt-4 text-lg">A use-key binding is not an automatic plant sequence. Keep selecting the bomb, moving into position, and holding the plant input as deliberate manual actions.</p></header>
    <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5"><h2 className="text-xl font-bold text-white">Why the old alias is no longer recommended</h2><p className="mt-3">The previous recipe combined use and attack actions and described itself as safer. That description was unsupported. Valve restricts automated multi-action inputs; do not replace it with a keyboard macro or a restriction-bypass script.</p><a href="https://store.steampowered.com/news/app/730/view/6500469346429600836" className="mt-3 inline-block text-blue-400 underline">Valve: Side-stepping Skill</a></section>
    <section><h2 className="text-2xl font-bold text-white">Optional single-action use binding</h2><p className="mt-3">First inspect and record the existing MOUSE5 binding. Only overwrite it if you want that button to perform the use action. This is not a promise of automatic C4 selection or planting.</p>
      <CommandCodeBlock code={'bind "MOUSE5"'} label="Inspect first; save the original output" commandSlug="plant-bind-inspect" />
      <CommandCodeBlock code={'bind "MOUSE5" "+use"'} label="Optional: use action only" commandSlug="plant-bind-use" />
      <p>Check your current in-game Keyboard/Mouse controls for bomb selection and primary attack. We have not tested this recipe in the current game client; confirm its behavior in a private session before relying on it.</p>
    </section>
    <section><h2 className="text-2xl font-bold text-white">Manual practice checklist</h2><ol className="mt-3 list-decimal space-y-3 pl-5"><li>Confirm that you carry C4, then select it with your configured weapon-selection control.</li><li>Move to a valid bomb site, stop moving and hold your configured primary attack to attempt the plant.</li><li>Test what releasing the input does before completion. Do not assume that a quick tap finishes the action.</li><li>If it fails, check the bomb, site, round state and current bindings separately. Do not add more aliases to hide an unexplained failure.</li></ol></section>
    <section><h2 className="text-2xl font-bold text-white">Undo a conflicting bind</h2><p className="mt-3">Remove only the line you added from your own autoexec or other config, then restore the original binding you recorded. Unbinding is not the same as restoring. If an old script leaves an action held, release it in the console before testing again:</p><CommandCodeBlock code={'-attack\n-use'} label="Release held actions in your private test" commandSlug="plant-bind-release" /><p>Do not overwrite your whole config. Test press and release after every change. Tournament and third-party server rules still need their own checks; this page does not guarantee immunity from sanctions.</p></section>
    <details className="rounded-xl border border-gray-700 p-5"><summary className="cursor-pointer text-xl font-bold text-white">Separate task: existing numpad buy-bind examples</summary><p className="mt-4">These purchase examples are separate from planting and overwrite the listed numpad bindings. Back up those keys first. Team, equipped loadout, funds, buy zone and buy time determine what can be purchased; no example guarantees a full buy. Current-client behavior remains unverified.</p><CommandCodeBlock code={BUY_BINDS_FULL} label="Optional purchase examples — review each key before copying" commandSlug="buy-bind-examples" /></details>
    <section><h2 className="text-xl font-bold text-white">Keep in-game checks separate from browser training</h2><p className="mt-3">Our browser trainer cannot test planting, CS2 key bindings or bomb-site rules. Once those work inside CS2, you can use a separate mouse-control warm-up. That warm-up lives on the <Link href="/" className="text-blue-400 underline">online aim practice</Link> page.</p><div className="mt-4 flex flex-wrap gap-4"><Link href="/commands#complete-practice-config" className="text-blue-400 underline">Private practice config</Link><Link href="/commands/jumpthrow-bind" className="text-blue-400 underline">Manual jumpthrow guidance</Link><Link href="/play/quick-warmup" className="text-blue-400 underline">Separate 90-second warm-up</Link></div></section>
  </main></div>;
}
