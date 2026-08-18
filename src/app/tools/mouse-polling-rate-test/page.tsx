import type { Metadata } from 'next';
import Link from 'next/link';
import ToolPageShell from '@/components/tools/ToolPageShell';
import { buildToolSchemas } from '@/lib/tool-schema';
import MousePollingRateTestClient from './MousePollingRateTestClient';

const description = 'Test browser-delivered mouse event rate, timing jitter, and large interval gaps. Repeat multiple trials without confusing browser measurements with hardware USB polling.';

export const metadata: Metadata = {
  title: 'Mouse Polling Rate Test — Browser Event Hz & Jitter',
  description,
  keywords: ['mouse polling rate test', 'mouse hz test', 'polling rate checker', 'mouse jitter test', '1000hz mouse test'],
  alternates: { canonical: '/tools/mouse-polling-rate-test' },
  openGraph: { title: 'Mouse Polling Rate Test — Event Hz and Jitter', description, type: 'website', url: 'https://www.cs2practice.com/tools/mouse-polling-rate-test' },
};

const schemaFaqs = [
  { question: 'Does this test read my mouse hardware polling rate?', answer: 'No. It measures movement events delivered by the browser. The operating system, browser scheduling, display load, motion speed, and background work can all lower or disturb the observed rate.' },
  { question: 'Why is a 1000 Hz mouse showing less than 1000 Hz?', answer: 'Reaching the configured ceiling requires enough physical movement and a clean delivery path. Browser coalescing, slow motion, CPU load, power saving, wireless conditions, or the selected mouse profile can reduce the observed result.' },
  { question: 'What do median and P95 interval mean?', answer: 'The median is the typical time between delivered movement events. P95 shows a slower tail: 95 percent of recorded intervals were at or below that value.' },
  { question: 'How many polling-rate tests should I run?', answer: 'Run at least three trials with the same browser, USB port, mouse profile, and movement style. Compare the cluster of results rather than the single highest number.' },
];
const schemas = buildToolSchemas({ name: 'Mouse Polling Rate Test', slug: 'mouse-polling-rate-test', description, faqs: schemaFaqs });

export default function MousePollingRateTestPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="mouse-polling-rate-test"
        eyebrow="Mouse signal diagnostic"
        title="Mouse Polling Rate Test"
        description="Measure how frequently this browser receives mouse movement events, then inspect timing jitter and large delivery gaps instead of relying on one peak Hz number."
        tool={<MousePollingRateTestClient />}
        accuracyNote={<>This reports <strong>browser-delivered event cadence</strong>, not a direct USB or firmware reading. Treat it as a repeatable diagnostic under the current browser, system load and movement conditions.</>}
        sections={[
          { id: 'method', title: 'How the browser event-rate test works', body: <><p>While you move the mouse, the page timestamps each delivered pointer movement. Observed hertz is the number of intervals divided by elapsed time. Median interval summarizes typical spacing, while P95 and jitter reveal slower or uneven delivery.</p><p>The test prefers raw pointer-update events when the browser exposes them and otherwise uses normal pointer movement. Pointer lock prevents screen edges from ending the motion, but it does not grant access to the mouse&apos;s USB descriptor.</p></> },
          { id: 'interpret', title: 'Read the result without chasing a peak', body: <><p>A nominal 1000 Hz device has a theoretical 1 ms interval, 500 Hz is 2 ms, and 125 Hz is 8 ms. Browser results often land below the device setting because there must be enough movement for events to arrive and the delivery path adds its own scheduling.</p><p>Look for three trials that cluster together with a reasonable median interval and few large gaps. If results swing widely, first retest with the same motion and fewer background tasks.</p></> },
          { id: 'troubleshoot', title: 'If the observed rate is unexpectedly low', body: <ul className="list-disc space-y-2 pl-5"><li>Confirm the active polling profile in the mouse vendor software.</li><li>Try a direct motherboard USB port and, for wireless mice, move the receiver closer.</li><li>Disable aggressive battery-saving modes and close CPU-heavy applications.</li><li>Repeat in another modern browser; disagreement identifies a software-path variable, not automatically a faulty mouse.</li></ul> },
          { id: 'cs2', title: 'What polling rate changes in CS2', body: <><p>A higher and stable report rate can provide more frequent input updates, but it does not replace aim fundamentals. Extremely high settings can also increase CPU work on some systems.</p><p>After choosing a stable setting, verify your <Link href="/tools/mouse-dpi-test" className="text-blue-400 hover:underline">effective DPI</Link> and practice the same setup in a repeatable tracking task.</p></> },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/mouse-dpi-test', title: 'Mouse DPI Test', description: 'Estimate effective DPI with ruler-based repeat trials.', accent: 'purple' },
          { href: '/tools/mouse-double-click-test', title: 'Double Click Test', description: 'Inspect suspicious repeat clicks by mouse button.', accent: 'amber' },
          { href: '/tools/keyboard-polling-rate-test', title: 'Keyboard Event Test', description: 'Inspect key rollover and OS repeat cadence.', accent: 'green' },
        ]}
        cta={{ title: 'Test the input path under movement', description: 'Once the event rate is stable, use a tracking drill to judge smooth corrections with your actual CS2 sensitivity.', primaryHref: '/play/tracking', primaryLabel: 'Start Tracking practice', secondaryHref: '/tools/edpi-calculator', secondaryLabel: 'Check CS2 eDPI' }}
      />
    </>
  );
}
