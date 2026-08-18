import type { Metadata } from 'next';
import Link from 'next/link';
import { proPlayers } from '@/data/pro-players';
import ToolPageShell from '@/components/tools/ToolPageShell';
import EdpiCalculatorClient from './EdpiCalculatorClient';
import { buildToolSchemas } from '@/lib/tool-schema';

const description = 'Calculate CS2 eDPI from mouse DPI and in-game sensitivity, reverse a target eDPI into sensitivity, compare nearby pro settings, and see approximate cm/360.';

export const metadata: Metadata = {
  title: 'CS2 eDPI Calculator — DPI × Sensitivity & Pro Comparison',
  description,
  keywords: ['edpi calculator', 'cs2 edpi calculator', 'effective dpi calculator', 'dpi sensitivity calculator', 'cs2 sensitivity calculator'],
  alternates: { canonical: '/tools/edpi-calculator' },
  openGraph: {
    title: 'CS2 eDPI Calculator — Compare DPI and Sensitivity',
    description,
    type: 'website',
    url: 'https://www.cs2practice.com/tools/edpi-calculator',
  },
};

const schemaFaqs = [
  { question: 'How do you calculate eDPI in CS2?', answer: 'Multiply mouse DPI by the in-game CS2 sensitivity. For example, 800 DPI at 1.0 sensitivity equals 800 eDPI.' },
  { question: 'Is higher eDPI better?', answer: 'No. eDPI describes effective sensitivity; it does not score quality. Lower values require more physical movement, while higher values turn farther with less movement.' },
  { question: 'Does eDPI transfer to other games?', answer: 'Not directly. Different games use different yaw or sensitivity scales. Use cm/360 or a game sensitivity converter for cross-game matching.' },
  { question: 'What eDPI do CS2 pros use?', answer: 'Professional settings span a range and change over time. The calculator compares your number with the dated player profiles stored on CS2 Practice rather than claiming one universal best value.' },
];

const schemas = buildToolSchemas({ name: 'CS2 eDPI Calculator', slug: 'edpi-calculator', description, faqs: schemaFaqs });

export default function EdpiCalculatorPage() {
  const benchmarks = proPlayers.map((player) => ({
    slug: player.slug,
    name: player.name,
    dpi: player.dpi,
    sensitivity: player.sensitivity,
    edpi: player.edpi,
    lastUpdated: player.lastUpdated,
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="edpi-calculator"
        eyebrow="CS2 settings calculator"
        title="CS2 eDPI Calculator"
        description="Turn DPI and CS2 sensitivity into one comparable number. See approximate cm/360, find nearby entries in our pro settings snapshot, or reverse a target eDPI into the sensitivity you need."
        tool={<EdpiCalculatorClient benchmarks={benchmarks} />}
        accuracyNote={<>eDPI is exact multiplication, but it describes input configuration—not aim quality. The pro comparison uses this site&apos;s last-reviewed database and is contextual, not a prescription or performance guarantee.</>}
        sections={[
          {
            id: 'formula',
            title: 'How the eDPI calculation works',
            body: <><p><strong className="text-white">eDPI = mouse DPI × in-game sensitivity.</strong> An 800 DPI mouse at 1.0 CS2 sensitivity and a 400 DPI mouse at 2.0 sensitivity both equal 800 eDPI. Inside the same game, those setups should produce approximately the same turn distance.</p><p>eDPI is useful because sensitivity alone is incomplete. A CS2 sensitivity of 1.0 feels twice as fast at 1600 DPI as it does at 800 DPI.</p></>,
          },
          {
            id: 'interpretation',
            title: 'How to interpret the result without copying blindly',
            body: <><p>The percentile is descriptive: it shows where your value sits inside the current CS2 Practice pro database. It does not mean the middle is best or that matching a professional player will improve your aim.</p><p>Use the number to keep a setup consistent, compare two configurations, or diagnose an accidental DPI-stage change. Then test the setup in a repeatable drill instead of changing it after one bad match.</p></>,
          },
          {
            id: 'workflow',
            title: 'A reliable sensitivity workflow',
            body: <ol className="list-decimal space-y-2 pl-5"><li>Verify the active DPI in your mouse software.</li><li>Enter your exact CS2 sensitivity and record the eDPI and cm/360.</li><li>If the DPI is unknown, estimate it with the <Link href="/tools/mouse-dpi-test" className="text-blue-400 hover:underline">mouse DPI test</Link>.</li><li>Run the same short training drill for several sessions before judging a change.</li></ol>,
          },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/mouse-dpi-test', title: 'Mouse DPI Test', description: 'Estimate effective DPI with a measured physical movement.', accent: 'green' },
          { href: '/tools/sensitivity-converter', title: 'Sensitivity Converter', description: 'Match cm/360 when moving between CS2 and other FPS games.', accent: 'purple' },
          { href: '/pro', title: 'CS2 Pro Settings', description: 'Open the source profiles behind the comparison snapshot.', accent: 'amber' },
        ]}
        cta={{
          title: 'Test the setup instead of guessing',
          description: 'Run the same 90-second routine with a stable DPI and sensitivity. A repeatable score is more useful than copying one pro number.',
          primaryHref: '/play/quick-warmup',
          primaryLabel: 'Run the 90-second warm-up',
          secondaryHref: '/play/tracking',
          secondaryLabel: 'Test continuous tracking',
        }}
      />
    </>
  );
}

