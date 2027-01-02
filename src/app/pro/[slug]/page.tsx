import DonkDesk from './DonkDesk';
import FieldNotes from '@/components/field-notes/FieldNotes';
import notes from '@/components/field-notes/donk-checks.json';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import ProPlayerDetailContent from '@/components/pages/ProPlayerDetailContent';
import { getPlayerBySlug, getAllPlayerSlugs, proPlayers, getPlayerFaqs } from '@/data/pro-players';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPlayerSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const player = getPlayerBySlug(slug);

  if (!player) {
    return { title: 'Player Not Found' };
  }

  const sens = player.sensitivity;
  const dpi = player.dpi;
  const cm360 = player.cm360.toFixed(1);
  const isDonk = player.slug === 'donk';
  const isS1mple = player.slug === 's1mple';
  const checkedLabel = player.lastUpdated === '2026-06' ? 'June 2026' : player.lastUpdated;

  // Title puts the numbers up front — that's what people search for and what makes them click.
  // Length budget ~60 chars; longest player name + team still fits.
  // m0nesy ranks for the whole "m0nesy settings" cluster (positions 20-33) while the old
  // title only answered sensitivity, so its title now leads with Settings and the full
  // number set, matching the 8-section direct-answer layout rendered on the page.
  const isM0nesy = player.slug === 'm0nesy';
  const title = isDonk
    ? 'donk CS2 Sensitivity: 1.25 @ 800 DPI (1000 eDPI) + Crosshair'
    : isM0nesy
    ? 'm0NESY CS2 Settings (2026): 2.3 Sens @ 400 DPI, 920 eDPI'
    : isS1mple
    ? `${player.name} CS2 Sensitivity: ${sens} @ ${dpi} DPI (${player.edpi} eDPI)`
    : `${player.name} CS2 Settings (2026): Sens, DPI & Crosshair`;

  const description = isDonk
    ? "donk plays CS2 at 1.25 sensitivity on 800 DPI — 1000 eDPI, 41.6 cm/360°. Convert it to your DPI in 3 steps, copy his crosshair code and test it in the free range."
    : isM0nesy
    ? `m0NESY's full CS2 settings: ${player.sensitivity} sens @ ${player.dpi} DPI (${player.edpi} eDPI, ${player.resolution} ${player.scalingMode.toLowerCase()}). Copy the crosshair code and autoexec config, then test them free.`
    : isS1mple
    ? `Checked ${checkedLabel}: ${player.name} uses ${sens} sensitivity at ${dpi} DPI (${player.edpi} eDPI, ${cm360} cm/360°). Copy the crosshair and config, compare, then test the setup.`
    : `${player.name} uses ${sens} sens at ${dpi} DPI (${cm360} cm/360°) for ${player.team}. Copy the current crosshair and config, compare gear, then test the setup in a CS2 aim routine.`;

  return {
    title: isDonk ? { absolute: title } : title,
    description,
    keywords: [
      `${player.name} settings`,
      `${player.name} sensitivity`,
      `${player.name} crosshair`,
      `${player.name} crosshair code`,
      `${player.name} dpi`,
      `${player.name} cm/360`,
      `${player.name} cs2 config`,
      `${player.team} settings`,
    ],
    alternates: {
      canonical: `/pro/${player.slug}`,
    },
    openGraph: {
      title: isDonk || isS1mple
        ? `${player.name} CS2 Settings — ${player.edpi} eDPI, ${cm360} cm/360°`
        : `${player.name} CS2 Settings — ${sens} sens @ ${dpi} DPI`,
      description: isDonk || isS1mple
        ? `Checked ${checkedLabel}: ${player.name} sensitivity, eDPI, cm/360°, playstyle fit, crosshair, config, and a same-setup browser test.`
        : `What ${player.name} actually plays at ${player.team}: ${sens} sens, ${dpi} DPI, ${cm360} cm/360°. Crosshair code, mouse, keyboard and full gear inside.`,
      type: 'profile',
      url: `https://www.cs2practice.com/pro/${player.slug}`,
    },
  };
}

export default async function ProPlayerPage({ params }: Props) {
  const { slug } = await params;
  const player = getPlayerBySlug(slug);

  if (!player) {
    notFound();
  }

  const similarPlayers = proPlayers
    .filter(p => p.slug !== player.slug)
    .filter(p => p.team === player.team || Math.abs(p.edpi - player.edpi) < 200)
    .slice(0, 3);

  // "More pro settings" internal links: same-team players first, then same-role peers,
  // so every /pro/<player> page passes crawl equity to its neighbours in the cluster.
  const otherPlayers = proPlayers.filter(p => p.slug !== player.slug);
  const relatedPlayers = [
    ...otherPlayers.filter(p => p.team === player.team),
    ...otherPlayers.filter(p => p.team !== player.team && p.role === player.role),
  ].slice(0, 6);
  // Brollan's page was the one not-indexed URL in Search Console; pin him into the
  // related sets of high-traffic role-peer pages (NiKo, donk, device) so /pro/brollan
  // receives at least three descriptive internal links.
  const BROLLAN_PEER_PAGES = ['niko', 'donk', 'device'];
  if (BROLLAN_PEER_PAGES.includes(player.slug) && !relatedPlayers.some(p => p.slug === 'brollan')) {
    const brollan = otherPlayers.find(p => p.slug === 'brollan');
    if (brollan) relatedPlayers.unshift(brollan);
  }

  // Person JSON-LD for the player
  const sameAs: string[] = [];
  if (player.twitter) sameAs.push(`https://twitter.com/${player.twitter}`);
  if (player.twitch) sameAs.push(`https://twitch.tv/${player.twitch}`);

  const personSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: player.name,
    alternateName: player.realName,
    jobTitle: `Professional Counter-Strike 2 Player`,
    description: `${player.name} is a ${player.role} for ${player.team} in Counter-Strike 2.`,
    url: `https://www.cs2practice.com/pro/${player.slug}`,
    memberOf: {
      '@type': 'SportsOrganization',
      name: player.team,
      sport: 'Counter-Strike 2',
    },
  };
  if (sameAs.length > 0) {
    personSchema.sameAs = sameAs;
  }

  // Breadcrumb JSON-LD
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
      { '@type': 'ListItem', position: 2, name: 'Pro Players', item: 'https://www.cs2practice.com/pro' },
      { '@type': 'ListItem', position: 3, name: player.name, item: `https://www.cs2practice.com/pro/${player.slug}` },
    ],
  };

  // FAQPage JSON-LD — must mirror the visible FAQ rendered on the page
  const faqs = getPlayerFaqs(player);
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  return (
    <div className={player.slug === 'donk' ? 'min-h-screen flex flex-col max-md:[&>header>div>div>div:first-child]:min-h-[52px] max-md:[&>header_nav>a]:whitespace-nowrap max-md:[&>header_nav]:min-h-[60px]' : 'min-h-screen flex flex-col'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <main className={player.slug==='donk' ? 'min-w-0 flex-1 px-4 py-12 [overflow-wrap:anywhere] [&_pre]:whitespace-pre-wrap [&_pre]:break-all [&_table]:table-fixed' : 'flex-1 py-12 px-4'}>
        {player.slug === 'donk' && (
          <section
            aria-label="donk CS2 sensitivity and eDPI quick answer"
            className="container mx-auto max-w-4xl mb-8 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600/15 to-purple-600/15 p-6"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wide text-blue-300">donk CS2 sensitivity — quick answer
            </h2>
            <table className="mt-4 w-full text-sm">
              <caption className="sr-only">donk CS2 sensitivity, DPI, eDPI and crosshair code</caption>
              <tbody>
                <tr className="border-b border-white/10">
                  <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">Sensitivity</th>
                  <td className="py-2.5 text-right font-bold text-white">{player.sensitivity}</td>
                </tr>
                <tr className="border-b border-white/10">
                  <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">DPI</th>
                  <td className="py-2.5 text-right font-bold text-white">{player.dpi}</td>
                </tr>
                <tr className="border-b border-white/10">
                  <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">eDPI</th>
                  <td className="py-2.5 text-right font-bold text-blue-400">{player.edpi}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-4 text-left align-top font-medium text-gray-300">Crosshair code</th>
                  <td className="py-2.5 text-right">
                    <code className="text-green-400 text-xs break-all">{player.crosshairCode}</code>
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-4 text-sm text-gray-300">
              donk plays CS2 at {player.sensitivity} sensitivity on {player.dpi} DPI — exactly{' '}
              {player.edpi} eDPI ({player.cm360.toFixed(1)} cm/360°), checked{' '}
              {player.lastUpdated === '2026-06' ? 'June 2026' : player.lastUpdated}.
            </p>
          </section>
        )}
        {player.slug === 'donk' && (
          <div className="container mx-auto max-w-4xl space-y-8 mb-8">
            <DonkDesk edpi={player.edpi} />
            <section
              id="donk-sensitivity-converter"
              aria-label="Convert donk sensitivity to your own DPI"
              className="bg-gray-800 rounded-xl p-6 md:p-8"
            >
              <h2 className="text-xl font-bold text-white mb-3">Convert donk sensitivity to your DPI in 3 steps</h2>
              <p className="text-sm text-gray-300 leading-relaxed">
                donk plays CS2 at {player.sensitivity} sensitivity on {player.dpi} DPI ({player.edpi} eDPI, about{' '}
                {player.cm360.toFixed(1)} cm per 360°). You do not need his exact DPI to match donk sens — you need
                the same turn distance. Three steps:
              </p>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-300 leading-relaxed">
                <li>
                  <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                    Open the sensitivity converter
                  </Link>
                  , select CS2, and enter {player.dpi} DPI and {player.sensitivity} sensitivity. Note the turn
                  distance of about {player.cm360.toFixed(1)} cm/360°.
                </li>
                <li>
                  Divide donk&apos;s eDPI ({player.edpi}) by your own mouse DPI. At 400 DPI that gives{' '}
                  {player.edpi / 400} sensitivity; at 1600 DPI it gives {(player.edpi / 1600).toFixed(3)}. donk
                  sensitivity CS2 values scale cleanly this way because turn distance depends on the DPI ×
                  sensitivity product, not either number alone.
                </li>
                <li>
                  Enter your DPI and the new sensitivity back in the converter and confirm the turn distance is
                  still about {player.cm360.toFixed(1)} cm/360°, then set that number in CS2. Set zoom sensitivity
                  separately.
                </li>
              </ol>
            </section>

            <section id="donk-why-this-sensitivity" className="bg-gray-800 rounded-xl p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-3">
                Testing donk sensitivity at {player.sensitivity} @ {player.dpi} DPI: tracking style and view speed
              </h2>
              <p className="text-sm text-gray-300 leading-relaxed">
                {player.edpi} eDPI corresponds to about {player.cm360.toFixed(1)} cm per 360° at default yaw.
                For entry swings, shoulder peeks and spray transfers, check both the initial turn and the small
                correction at the end. The listed settings cannot establish why a player chose them.
              </p>
              <p className="mt-3 text-sm text-gray-300 leading-relaxed">
                If you play a slower, position-first style, donk’s sensitivity may feel fast; treat it as a test
                baseline, not a prescription.
              </p>
            </section>

            <section id="donk-cfg" className="bg-gray-800 rounded-xl p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-3">Copy donk&apos;s settings into your local cfg</h2>
              <p className="text-sm text-gray-300 leading-relaxed mb-3">
                Three lines cover his mouse settings — DPI is set in your mouse software, not the cfg:
              </p>
              <pre className="bg-gray-900 rounded-lg p-4 text-green-400 text-xs sm:text-sm whitespace-pre-wrap break-all leading-relaxed font-mono">
{`// donk: ${player.dpi} DPI is set in your mouse software, not here
sensitivity "${player.sensitivity}"
zoom_sensitivity_ratio_mouse "${player.zoomSensitivity}"`}
              </pre>
            </section>

            <section id="donk-sens-faq" className="bg-gray-800 rounded-xl p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-3">donk sens FAQ</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">Which DPI steps does donk use?</h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    Public sources have consistently listed {player.dpi} DPI. Changes in donk&apos;s eDPI over time
                    come from in-game sensitivity adjustments, not from switching between DPI stages.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">What crosshair does donk use?</h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    A static green cross with length 3, thickness 2 and gap 1. The code in the table above is
                    reconstructed from those published parameters in the current CS2 container — it is not a live
                    in-game capture, so check how it looks after importing.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">
                    Whether you searched donk sens, donks sensitivity, or sensitivity donk — what are the numbers?
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    All of those queries point to the same snapshot: {player.sensitivity} sensitivity at{' '}
                    {player.dpi} DPI, {player.edpi} eDPI, about {player.cm360.toFixed(1)} cm/360°, checked{' '}
                    {player.lastUpdated}. The crosshair code, cfg lines and gear details are elsewhere on this page.
                  </p>
                </div>
              </div>
            </section>

            <section
              id="donk-warmup-handoff"
              className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl p-6 border border-blue-500/30"
            >
              <h2 className="text-lg font-bold text-white">Copied donk&apos;s settings? Run the 90-second check</h2>
              <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                Paste the sensitivity into CS2 (or into the cfg lines above), then run the free browser warm-up and
                enter the same numbers in its settings. Gridshot, Tracking and Flicking take about five minutes and
                show whether donk&apos;s view speed fits your hand before you queue a real match.
              </p>
              <Link
                href="/play/warmup"
                className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Open the /play/warmup check
              </Link>
            </section>
          </div>
        )}
        {relatedPlayers.length > 0 && (
          <nav
            aria-label="More pro settings"
            className="container mx-auto max-w-4xl mb-8 pt-4 border-t border-gray-700"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
              More pro settings
            </h2>
            <ul className="flex flex-wrap gap-4 text-sm">
              {relatedPlayers.map((p) => (
                <li key={p.slug}>
                  <a href={`/pro/${p.slug}`} className="text-blue-400 hover:underline">
                    {p.name} sensitivity &amp; crosshair
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <a className="container mx-auto mb-5 block max-w-4xl text-blue-300 underline" href={`/tools/pro-settings-compare?player=${player.slug}`}>Compare {player.name} at my DPI →</a>
        <ProPlayerDetailContent player={player} similarPlayers={similarPlayers} />
        {player.slug === 'donk' && <FieldNotes notes={notes} />}
      </main>
    </div>
  );
}
