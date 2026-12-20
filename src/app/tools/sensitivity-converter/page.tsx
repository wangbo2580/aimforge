import { Metadata } from 'next';
import Link from 'next/link';
import { calculateCm360, convertSensitivity } from '@/lib/sensitivity-converter';
import SensitivityConverterClient from './SensitivityConverterClient';

const cs2SensAt800Dpi = [1, 1.25, 1.5, 2, 2.5];

export const metadata: Metadata = {
  title: 'CS2 to Valorant Sensitivity Converter (Both Ways) | CS2 Practice',
  description: 'Convert CS2 to Valorant sensitivity and back. See both formulas, compare 800 and 1600 DPI settings by cm/360, or convert sensitivity for Apex, Overwatch 2 and more.',
  keywords: ['sensitivity converter', 'cs2 sensitivity converter', 'valorant sensitivity converter', 'mouse sensitivity converter', 'sens converter', 'mouse sensitivity calculator', 'cm/360 calculator', 'fps sensitivity converter', 'cs2 to valorant sensitivity', 'csgo to cs2 sensitivity'],
  alternates: {
    canonical: '/tools/sensitivity-converter',
  },
  openGraph: {
    title: 'FPS Sensitivity Converter - CS2, Valorant, Apex & More',
    description: 'Convert mouse sensitivity between CS2, Valorant, Apex, OW2 and more. Free cm/360 calculator.',
    type: 'website',
  },
};

export default function SensitivityConverterPage() {
  return (
    <>
      <SensitivityConverterClient />

      <article className="bg-gray-950 px-4 py-16 border-t border-gray-800">
        <div className="container mx-auto max-w-3xl space-y-12 text-gray-300">

          <section id="valorant-cs2-conversion" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Valorant to CS2 sensitivity converter: the answer, both ways</h2>
            <p className="mt-4 leading-7">
              <strong className="text-white">Valorant to CS2: multiply by 3.181818.</strong> <strong className="text-white">CS2 to Valorant: multiply by 0.314286.</strong>{' '}
              That is the whole conversion at the same mouse DPI. The sensitivity converter above is bidirectional: pick
              Counter-Strike 2 or Valorant in the first input box as your source game, type your current sensitivity and DPI,
              and it instantly shows the matching number for the other game — plus Apex, Overwatch 2 and more — with the
              cm/360 readout underneath.
            </p>
            <p className="mt-3 leading-7">
              To run the conversion the other way, just change the game in the first dropdown. There is no separate
              “reverse” tool and no second page: one input set, every direction.
            </p>
          </section>

          <section id="dpi-edpi-inputs" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">How to fill in DPI and eDPI correctly</h2>
            <p className="mt-4 leading-7">
              The <strong className="text-white">DPI box takes your mouse&apos;s hardware DPI</strong> — the number set in your mouse
              software or on the mouse itself (800 and 1600 are the most common). It is not your screen resolution and
              not Windows pointer speed; a browser cannot read your real DPI, so type it in yourself.
            </p>
            <p className="mt-3 leading-7">
              <strong className="text-white">eDPI = DPI × in-game sensitivity.</strong> It is handy for comparing two setups inside one game
              (CS2 2.0 at 800 DPI = 1600 eDPI), but it does not transfer between games. For a CS2 mouse sensitivity
              that matches your Valorant aim, compare cm/360 instead — the sensitivity calculator prints it right under
              the inputs so you can check both games land on the same turn distance.
            </p>
          </section>

          <section id="conversion-examples" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Worked examples both directions (check your results against these)</h2>
            <div className="mt-4 space-y-4 leading-7">
              <div>
                <h3 className="font-semibold text-white">Valorant → CS2</h3>
                <p>
                  Valorant 0.4 at 800 DPI converts to <strong className="text-white">CS2 1.273 at 800 DPI</strong>, about 45.8 cm/360.
                  Valorant 0.25 at 800 DPI becomes CS2 0.795, about 73.3 cm/360. If you then raise your DPI to 1600
                  in CS2, halve the result: 0.636 and 0.397.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-white">CS2 → Valorant (cs2 sensitivity to valorant)</h3>
                <p>
                  CS2 1.5 at 800 DPI converts to <strong className="text-white">Valorant 0.471 at 800 DPI</strong>, about 34.6 cm/360.
                  CS2 2.5 at 800 DPI becomes Valorant 0.786, about 20.8 cm/360. At 1600 DPI in Valorant, halve those:
                  0.236 and 0.393.
                </p>
              </div>
              <p>
                Self-check: enter these exact numbers in the sensitivity converter above. If your results match to three
                decimals and the cm/360 figures line up, your inputs are correct and the same method will hold for your
                own settings.
              </p>
            </div>
          </section>

          <section id="in-game-setting" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">After converting: which setting to change in game</h2>
            <p className="mt-4 leading-7">
              Change exactly one thing: the <strong className="text-white">“Mouse Sensitivity” number</strong> in the target game&apos;s
              settings. In CS2 that is Settings → Keyboard/Mouse → Mouse Sensitivity; in Valorant it is Settings →
              General → Mouse → Sensitivity. Type the converted value, click apply, and leave everything else alone.
            </p>
            <p className="mt-3 leading-7">
              Leave your DPI at its usual stage, keep Windows pointer speed at 6/11 with acceleration off, and do not
              touch zoom sensitivity, scoped multipliers or ADS settings yet — the conversion matches your unscoped
              turn distance only. Adjust zoom after the hipfire conversion feels right.
            </p>
          </section>

          <section id="conversion-mistakes" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Common input mistakes and how they skew the result</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7">
              <li>
                <strong className="text-white">Screen resolution in the DPI box</strong> (1920 instead of 800): the cm/360
                readout becomes meaningless, though the sensitivity-to-sensitivity ratio still converts correctly at equal
                DPI — the error shows up the moment your DPI differs between games.
              </li>
              <li>
                <strong className="text-white">Wrong source game selected</strong>: converting “from CS2” when you play Valorant
                multiplies by 0.314 instead of 3.182 — a roughly 10× error in turn speed. Always check the first dropdown.
              </li>
              <li>
                <strong className="text-white">Different DPI per game not accounted for</strong>: the converter assumes one DPI for
                both sides. If you run 800 DPI in Valorant but 1600 in CS2, halve the CS2 result yourself.
              </li>
              <li>
                <strong className="text-white">Rounding too early</strong>: entering a Valorant sens already rounded to 2 decimals
                before converting compounds the error. Convert from your exact current value, round only the final number.
              </li>
              <li>
                <strong className="text-white">Acceleration on</strong>: with Windows or in-game acceleration enabled, no number
                converts cleanly — the result only matches at one swipe speed. Turn it off before converting.
              </li>
            </ul>
          </section>

          <section id="practice-converted-sens" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Next step: take the converted sensitivity into training</h2>
            <p className="mt-4 leading-7">
              A converted number is a hypothesis until your hand confirms it. Open the{' '}
              <Link href="/play" className="font-medium text-blue-400 underline">free browser aim trainer</Link>{' '}
              and run the same tracking or flicking drill at the same DPI and converted cm/360 for a few rounds. Then
              queue a real match: if your flicks land where muscle memory expects them, the conversion is done — if not,
              recheck the mistakes list above before changing the number.
            </p>
          </section>

          <section id="cs2-to-valorant" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">CS2 to Valorant sensitivity: quick answer</h2>
            <p className="mt-4 leading-7">
              <strong className="text-white">CS2 1.50 at 800 DPI converts to Valorant 0.471 at 800 DPI</strong>, or about 34.6 cm per full turn. At the same DPI, multiply your CS2 sensitivity by 0.022 ÷ 0.07 (about 0.314286). This matches your unscoped turn distance, not your zoom sensitivity.
            </p>
            <p className="mt-3 leading-7">
              <Link href="#sensitivity-converter" className="font-medium text-blue-400 underline">
                Open the sensitivity converter
              </Link>{' '}
              and select Counter-Strike 2 as the source. Enter your DPI and sensitivity, then read the Valorant result.
            </p>
          </section>

          <section id="cs2-valorant-formula" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Conversion formula and how DPI affects it</h2>
            <p className="mt-4 leading-7">
              With default CS2 yaw (0.022) and Valorant yaw (0.07), <strong className="text-white">target sensitivity = source sensitivity × (source yaw ÷ target yaw) × (source DPI ÷ target DPI)</strong>. The converter uses one DPI for both games, so the DPI ratio cancels out when you keep the same mouse setting.
            </p>
            <p className="mt-3 leading-7">
              If you also switch DPI, use the full formula. Going from CS2 1.50 at 800 DPI to Valorant at 1600 DPI gives 1.50 × (0.022 ÷ 0.07) × (800 ÷ 1600) ≈ 0.236. Doubling the target DPI halves the sensitivity needed to keep the same cm/360.
            </p>
          </section>

          <section id="cs2-valorant-dpi-table" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">CS2 and Valorant sensitivity at 800 and 1600 DPI</h2>
            <p className="mt-4 leading-7">
              Each row matches the same unscoped turn distance across both games and both DPI settings before rounding. Use the column for your game and active mouse DPI.
            </p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[34rem] border-collapse text-left text-sm tabular-nums">
                <caption className="sr-only">Equivalent CS2 and Valorant sensitivities at 800 and 1600 DPI</caption>
                <thead className="text-gray-400">
                  <tr className="border-b border-gray-700">
                    <th scope="col" className="px-3 py-2">CS2 · 800 DPI</th>
                    <th scope="col" className="px-3 py-2">Valorant · 800 DPI</th>
                    <th scope="col" className="px-3 py-2">CS2 · 1600 DPI</th>
                    <th scope="col" className="px-3 py-2">Valorant · 1600 DPI</th>
                    <th scope="col" className="px-3 py-2">cm/360</th>
                  </tr>
                </thead>
                <tbody>
                  {cs2SensAt800Dpi.map((sens) => (
                    <tr key={sens} className="border-b border-gray-800">
                      <td className="px-3 py-2">{sens.toFixed(3)}</td>
                      <td className="px-3 py-2">{convertSensitivity('cs2', 'valorant', sens, 800).toFixed(3)}</td>
                      <td className="px-3 py-2">{(sens / 2).toFixed(3)}</td>
                      <td className="px-3 py-2">{convertSensitivity('cs2', 'valorant', sens / 2, 1600).toFixed(3)}</td>
                      <td className="px-3 py-2">{calculateCm360(sens, 800, 'cs2').toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="valorant-to-cs2" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Valorant to CS2 sensitivity: reverse conversion</h2>
            <p className="mt-4 leading-7">
              At the same DPI, <strong className="text-white">CS2 sensitivity = Valorant sensitivity × (0.07 ÷ 0.022)</strong>, or about 3.181818 times your Valorant sensitivity. For example, Valorant 0.350 at 800 DPI becomes CS2 1.114 at 800 DPI. If you use 1600 DPI in CS2 instead, halve the result to 0.557.
            </p>
            <p className="mt-3 leading-7">
              To convert in the other direction with the tool, select Valorant as the source, enter your current DPI and sensitivity, and read the CS2 result. Apply the DPI ratio separately if your target DPI differs.
            </p>
          </section>

          <section id="cs2-valorant-edpi" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Calculate eDPI and test the converted sensitivity</h2>
            <p className="mt-4 leading-7">
              <strong className="text-white">eDPI = mouse DPI × in-game sensitivity.</strong> At 800 DPI, CS2 1.50 is 1,200 eDPI and Valorant 0.471 is about 377 eDPI, even though both are about 34.6 cm/360. Use the{' '}
              <Link href="/tools/edpi-calculator" className="font-medium text-blue-400 underline">CS2 eDPI calculator</Link>{' '}
              to compare CS2 setups, and use cm/360 when comparing across games.
            </p>
            <p className="mt-3 leading-7">
              First check your unscoped turn distance in the target game. Then enter the matching settings in the{' '}
              <Link href="/play" className="font-medium text-blue-400 underline">browser aim trainer</Link>{' '}
              and repeat the same tracking or flicking drill with the same field of view and duration. Compare accuracy and pace over several runs before changing another setting.
            </p>
          </section>

          <section id="cs2-valorant-faq" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">CS2 ↔ Valorant conversion FAQ</h2>
            <dl className="mt-4 space-y-4 leading-7">
              <div>
                <dt className="font-semibold text-white">Does the conversion include scoped or ADS multipliers?</dt>
                <dd>No. Match unscoped cm/360 first, then tune zoom and ADS separately in the target game. Different scope fields of view can make the same physical turn distance feel different on screen.</dd>
              </div>
              <div>
                <dt className="font-semibold text-white">Does CS2 in 4:3 change the formula?</dt>
                <dd>No. Aspect ratio can change the visible horizontal field of view, but it does not change how far the mouse must move for a 360-degree turn when DPI, sensitivity and yaw stay the same.</dd>
              </div>
              <div>
                <dt className="font-semibold text-white">What if I play on 4:3 stretched?</dt>
                <dd>Stretching can make horizontal movement look faster without changing the turn angle. Keep the same conversion if you only changed display scaling. If you also changed CS2&apos;s m_yaw, use your actual yaw in the formula; the converter assumes 0.022.</dd>
              </div>
            </dl>
          </section>

          <section id="converter-first" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">The sens converter comes first — free, no signup</h2>
            <p className="mt-4 leading-7">
              This mouse sensitivity converter sits at the top of the page on purpose: choose your game, DPI and
              sensitivity, and every result updates instantly. It runs entirely in your browser, there is no account
              to create, and there is no paywall — the cs2 sensitivity converter, the Valorant and Apex pairs, and
              the cm/360 readout are all free, with nothing locked behind a paid tier.
            </p>
            <p className="mt-3 leading-7">
              Scroll up, enter two numbers, copy one result. That is the whole workflow — everything below only
              explains what the converter is doing.
            </p>
          </section>

          <section id="supported-games" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Supported games and how sens conversion works</h2>
            <p className="mt-4 leading-7">
              The sens converter supports Counter-Strike 2, Valorant, Apex Legends, Overwatch 2, Fortnite, Rainbow
              Six Siege, PUBG, and Call of Duty (Modern Warfare / Warzone). Every conversion goes through one
              physical quantity: cm/360, the mousepad distance needed for a full 360-degree turn.
            </p>
            <p className="mt-3 leading-7">
              Each engine turns one mouse count into a fixed number of degrees, multiplied by your sensitivity.
              CS2 and Apex use a yaw of 0.022, Valorant uses 0.07, and Overwatch 2 uses roughly 0.0066. Because the
              yaw values differ, the same sensitivity number means a completely different turn distance in each
              game — which is why guessing a straight multiplier fails and why matching cm/360 is the reliable
              method.
            </p>
            <p className="mt-3 leading-7">
              Matching cm/360 preserves how far your hand moves to turn. It does not automatically preserve the
              on-screen feel: field of view, zoom multipliers, and raw-input implementations differ per game, so
              expect a short adjustment period after converting.
            </p>
          </section>

          <section id="cs2-csgo-valorant-table" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">CS2 ↔ CSGO ↔ Valorant sensitivity table</h2>
            <p className="mt-4 leading-7">
              CS2 and CSGO share the same engine yaw, so the sens converter maps them 1:1. Valorant numbers look
              smaller because of its higher yaw value. All rows assume 800 DPI on the mouse:
            </p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-gray-400">
                    <th className="border-b border-gray-700 px-3 py-2">CS2 sens</th>
                    <th className="border-b border-gray-700 px-3 py-2">CSGO sens</th>
                    <th className="border-b border-gray-700 px-3 py-2">Valorant sens</th>
                    <th className="border-b border-gray-700 px-3 py-2">cm/360</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr>
                    <td className="border-b border-gray-800 px-3 py-2">1.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">1.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">0.314</td>
                    <td className="border-b border-gray-800 px-3 py-2">≈ 52.0 cm</td>
                  </tr>
                  <tr>
                    <td className="border-b border-gray-800 px-3 py-2">1.5</td>
                    <td className="border-b border-gray-800 px-3 py-2">1.5</td>
                    <td className="border-b border-gray-800 px-3 py-2">0.471</td>
                    <td className="border-b border-gray-800 px-3 py-2">≈ 34.6 cm</td>
                  </tr>
                  <tr>
                    <td className="border-b border-gray-800 px-3 py-2">2.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">2.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">0.629</td>
                    <td className="border-b border-gray-800 px-3 py-2">≈ 26.0 cm</td>
                  </tr>
                  <tr>
                    <td className="border-b border-gray-800 px-3 py-2">2.5</td>
                    <td className="border-b border-gray-800 px-3 py-2">2.5</td>
                    <td className="border-b border-gray-800 px-3 py-2">0.786</td>
                    <td className="border-b border-gray-800 px-3 py-2">≈ 20.8 cm</td>
                  </tr>
                  <tr>
                    <td className="border-b border-gray-800 px-3 py-2">3.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">3.0</td>
                    <td className="border-b border-gray-800 px-3 py-2">0.943</td>
                    <td className="border-b border-gray-800 px-3 py-2">≈ 17.3 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 leading-7">
              Using a different DPI? Change the DPI field in the converter above and the same logic recalculates
              for your exact setup.
            </p>
          </section>

          <section id="edpi-traps" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">eDPI comparisons and the traps around them</h2>
            <p className="mt-4 leading-7">
              eDPI is sensitivity × DPI. It is useful for comparing players inside one game, but it breaks across
              games. CS2 2.0 at 800 DPI and Valorant 2.0 at 800 DPI both have an eDPI of 1600 — yet the CS2 setup
              turns at roughly 26 cm/360 while the Valorant setup turns at roughly 8 cm/360. Same eDPI, three times
              the turn speed. Never port an eDPI number between games; convert cm/360 instead.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
              <li>
                Windows pointer speed and in-game mouse acceleration are not part of eDPI and are not part of the
                conversion — leave Windows at 6/11 and acceleration off.
              </li>
              <li>
                Zoom sensitivities (AWP and scoped weapons) use separate multipliers this converter does not touch;
                set those per game after converting your hipfire sensitivity.
              </li>
              <li>
                Very low DPI with very high sensitivity, or the reverse, can match eDPI while still feeling
                different at the pixel level.
              </li>
            </ul>
          </section>

          <section id="three-steps" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Three steps to convert your sensitivity</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-6 leading-7">
              <li>
                Enter your current game, sensitivity and mouse DPI in the converter above, and note your cm/360.
              </li>
              <li>
                Read the converted value for your target game. If you use a different DPI in the target game,
                multiply that result by your source DPI divided by your target DPI to preserve cm/360.
              </li>
              <li>
                Type the result into the target game, then verify: do one full swipe turn and check that it matches
                your old turn distance before you touch zoom or Windows settings.
              </li>
            </ol>
            <p className="mt-4 leading-7">
              Want to test the converted sens before you queue? The{' '}
              <Link href="/play" className="text-blue-400 font-medium hover:underline">
                free browser aim trainer
              </Link>{' '}
              runs Gridshot, Tracking and Flicking drills with CS2-style cm/360 calibration, no download needed —
              or jump straight into the{' '}
              <Link href="/play/warmup" className="text-blue-400 font-medium hover:underline">
                5-minute warm-up
              </Link>{' '}
              and see whether the new sens holds up under flicks.
            </p>
          </section>

          <section id="faq" className="scroll-mt-8">
            <h2 className="text-2xl font-bold text-white">Sens converter FAQ</h2>
            <div className="mt-5 divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-gray-900/60 px-5">
              <details className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    Is CSGO to CS2 sensitivity conversion 1:1?
                    <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="mt-3 leading-7 text-gray-400">
                  Yes. CS2 inherits the Source yaw of 0.022, so the same sensitivity and DPI produce the same
                  cm/360 in both games. The converter shows identical values for CS2 and CSGO by design.
                </div>
              </details>
              <details className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    Why is my Valorant sens so much smaller than my CS2 sens?
                    <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="mt-3 leading-7 text-gray-400">
                  Valorant uses a yaw of 0.07 instead of 0.022, so each sensitivity unit turns farther. At the same
                  DPI, a CS2 sensitivity converts to roughly 0.314 times that number in Valorant.
                </div>
              </details>
              <details className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    Does the converter store or upload my settings?
                    <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="mt-3 leading-7 text-gray-400">
                  No. Everything runs locally in your browser; your sensitivity and DPI are not uploaded anywhere.
                </div>
              </details>
              <details className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    Is this sens converter free?
                    <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="mt-3 leading-7 text-gray-400">
                  Yes — every game pair and the cm/360 calculator are free, with no paywall and no paid tier.
                </div>
              </details>
              <details className="group py-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    Why does the converted sensitivity feel different even though cm/360 matches?
                    <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="mt-3 leading-7 text-gray-400">
                  cm/360 matches hand movement, not the picture. Field of view, zoom multipliers and raw-input
                  handling differ between games, so give yourself a short adjustment period before judging the
                  conversion.
                </div>
              </details>
            </div>
          </section>

        </div>
      </article>
    </>
  );
}
