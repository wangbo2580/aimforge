import { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
  const isM0nesy = player.slug === 'm0nesy';
  const checkedLabel = player.lastUpdated === '2026-06' ? 'June 2026' : player.lastUpdated;

  // Title puts the numbers up front — that's what people search for and what makes them click.
  // Length budget ~60 chars; longest player name + team still fits.
  // donk gets an exact-value title: the "donk sensitivity" cluster converts poorly on vague
  // titles, so the title states the exact number searchers want, plus the year for freshness.
  const title = isDonk
    ? `donk Sensitivity in CS2 (2026): ${sens} @ ${dpi} DPI, ${player.edpi} eDPI`
    : isM0nesy
    ? `${player.name} CS2 Sensitivity (2026): ${sens} @ ${dpi} DPI — ${player.edpi} eDPI`
    : isS1mple
    ? `${player.name} CS2 Sensitivity: ${sens} @ ${dpi} DPI (${player.edpi} eDPI)`
    : `${player.name} CS2 Settings (2026): Sens, DPI & Crosshair`;

  // Description leads with the actual numbers, no marketing fluff.
  const description = isDonk
    ? `donk uses ${sens} sensitivity at ${dpi} DPI in CS2 — exactly ${player.edpi} eDPI (${cm360} cm/360°), checked ${checkedLabel}. Copy the crosshair and config, compare, then test the setup.`
    : isM0nesy
    ? `${player.name} plays CS2 at ${sens} sens on ${dpi} DPI (${player.edpi} eDPI), checked 2026-10-09. Copy his crosshair and config, compare with your own setup, then test it in our trainer.`
    : isS1mple
    ? `Checked ${checkedLabel}: ${player.name} uses ${sens} sensitivity at ${dpi} DPI (${player.edpi} eDPI, ${cm360} cm/360°). Copy the crosshair and config, compare, then test the setup.`
    : `${player.name} uses ${sens} sens at ${dpi} DPI (${cm360} cm/360°) for ${player.team}. Copy the current crosshair and config, compare gear, then test the setup in a CS2 aim routine.`;

  return {
    title,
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
    <div className="min-h-screen flex flex-col">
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
      <main className="flex-1 py-12 px-4">
        {player.slug === 'donk' && (
          <section
            aria-label="donk CS2 sensitivity and eDPI quick answer"
            className="container mx-auto max-w-4xl mb-8 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600/15 to-purple-600/15 p-6"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wide text-blue-300">\              donk CS2 sensitivity — quick answer
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-extrabold text-white">{player.sensitivity}</div>
                <div className="mt-1 text-sm text-gray-400">Sensitivity</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-white">{player.dpi}</div>
                <div className="mt-1 text-sm text-gray-400">DPI</div>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-blue-400">{player.edpi}</div>
                <div className="mt-1 text-sm text-gray-400">eDPI</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-gray-300">
              donk plays CS2 at {player.sensitivity} sensitivity on {player.dpi} DPI — exactly{' '}
              {player.edpi} eDPI ({player.cm360.toFixed(1)} cm/360°), checked{' '}
              {player.lastUpdated === '2026-06' ? 'June 2026' : player.lastUpdated}.
            </p>
          </section>
        )}
        <ProPlayerDetailContent player={player} similarPlayers={similarPlayers} />
      </main>
    </div>
  );
}
