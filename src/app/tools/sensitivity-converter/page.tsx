import { Metadata } from 'next';
import Link from 'next/link';
import SensitivityConverterClient from './SensitivityConverterClient';

export const metadata: Metadata = {
  title: 'Sensitivity Converter - CS2, Valorant, Apex, OW2 | CS2 Practice',
  description: 'Free CS2 sensitivity converter and cm/360 calculator for Valorant, Apex, Overwatch 2 and more. Match physical turn distance, check DPI, and understand what conversion cannot preserve.',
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
                Read the converted value for your target game. If your DPI differs between games, change the DPI
                field and convert again — cm/360 stays the anchor.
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
