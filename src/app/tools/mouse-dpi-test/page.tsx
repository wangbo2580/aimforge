import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPageShell from '@/components/tools/ToolPageShell';
import MouseDpiTestClient from './MouseDpiTestClient';
import { buildToolSchemas } from '@/lib/tool-schema';

const description = 'Estimate your mouse effective DPI online with a ruler and multiple browser movement trials. See repeatability, measurement spread, and the limits of browser DPI testing.';

export const metadata: Metadata = {
  title: 'Mouse DPI Test & Analyzer — Ruler-Based Effective DPI Estimate',
  description,
  keywords: ['mouse dpi test', 'dpi analyzer', 'mouse dpi checker', 'check mouse dpi online', 'mouse sensitivity analyzer'],
  alternates: { canonical: '/tools/mouse-dpi-test' },
  openGraph: { title: 'Mouse DPI Test — Calibrated Browser Estimate', description, type: 'website', url: 'https://www.cs2practice.com/tools/mouse-dpi-test' },
};

const schemaFaqs = [
  { question: 'Can a website detect my mouse DPI automatically?', answer: 'No. A browser does not receive the mouse firmware DPI setting. This tool estimates effective DPI from browser movement units divided by a physical ruler distance.' },
  { question: 'Why should I run three DPI trials?', answer: 'Repeating the same physical movement shows whether the estimate is stable. A median reduces the effect of one short or overshot movement.' },
  { question: 'Why does the result differ from my mouse software?', answer: 'Browser or operating-system scaling, pointer acceleration, movement units, ruler error, and an imprecise straight-line movement can all change the estimate.' },
  { question: 'Should I disable Enhance Pointer Precision?', answer: 'For a cleaner calibration, disable operating-system pointer acceleration and use raw or unadjusted movement when the browser supports it. The page reports whether it requested that mode.' },
];
const schemas = buildToolSchemas({ name: 'Mouse DPI Test and Analyzer', slug: 'mouse-dpi-test', description, faqs: schemaFaqs });

export default function MouseDpiTestPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="mouse-dpi-test"
        eyebrow="Mouse calibration tool"
        title="Mouse DPI Test & Analyzer"
        description="Estimate effective DPI by comparing browser-reported movement with a distance you measure using a ruler. Repeat the same movement to separate a useful calibration from one noisy trial."
        tool={<MouseDpiTestClient />}
        accuracyNote={<>Browsers cannot read the DPI stored in mouse firmware. This is a calibrated <strong>effective DPI estimate</strong>, affected by OS scaling, acceleration, browser movement units and ruler technique. It is not a hardware certificate.</>}
        sections={[
          { id: 'method', title: 'How the ruler-based DPI estimate works', body: <><p>The tool records horizontal movement units delivered to the page, then divides that movement by the physical distance in inches. For example, roughly 1,600 reported units over 2 inches produces an estimate near 800 DPI.</p><p>Pointer lock helps prevent the cursor from hitting a screen edge. When supported, the tool requests unadjusted movement, but support and unit behavior still vary across browsers and operating systems.</p></> },
          { id: 'quality', title: 'How to get a cleaner result', body: <ul className="list-disc space-y-2 pl-5"><li>Use a hard ruler and a 5–10 cm movement instead of a tiny distance.</li><li>Move in one direction without lifting, reversing, or rotating the mouse.</li><li>Turn off OS pointer acceleration for calibration.</li><li>Use the median of at least three trials; large spread means the setup or technique needs review.</li></ul> },
          { id: 'next', title: 'What to do with the estimate', body: <><p>Use the median as a diagnostic number. If it is close to your configured DPI and repeated trials agree, carry it into the <Link href="/tools/edpi-calculator" className="text-blue-400 hover:underline">CS2 eDPI calculator</Link>. If it differs widely, verify the active DPI stage in mouse software before changing CS2 sensitivity.</p><p>Do not tune sensitivity around a single noisy measurement. A stable physical cm/360 and repeated training result matter more than an exact-looking integer.</p></> },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/edpi-calculator', title: 'CS2 eDPI Calculator', description: 'Combine the estimated DPI with CS2 sensitivity.', accent: 'purple' },
          { href: '/tools/mouse-polling-rate-test', title: 'Mouse Polling Rate Test', description: 'Measure browser-delivered mouse event cadence and jitter.', accent: 'blue' },
          { href: '/tools/mouse-double-click-test', title: 'Double Click Test', description: 'Check suspicious repeat clicks per mouse button.', accent: 'amber' },
        ]}
        cta={{ title: 'Validate the setup in motion', description: 'Once DPI and sensitivity are stable, use a continuous tracking drill to see whether the setup supports smooth corrections.', primaryHref: '/play/tracking', primaryLabel: 'Start Tracking practice', secondaryHref: '/tools/edpi-calculator', secondaryLabel: 'Calculate eDPI' }}
      />
    </>
  );
}

