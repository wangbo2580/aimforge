import type { Metadata } from 'next';
import ToolPageShell from '@/components/tools/ToolPageShell';
import { buildToolSchemas } from '@/lib/tool-schema';
import MouseDoubleClickTestClient from './MouseDoubleClickTestClient';

const description = 'Test left, middle, and right mouse buttons for suspicious rapid repeat clicks. Use an adjustable interval threshold, per-button counts, and a repeatable single-click protocol.';

export const metadata: Metadata = {
  title: 'Mouse Double Click Test — Detect Suspicious Repeat Clicks',
  description,
  keywords: ['mouse double click test', 'double click checker', 'mouse click test', 'mouse button test', 'mouse debounce test'],
  alternates: { canonical: '/tools/mouse-double-click-test' },
  openGraph: { title: 'Mouse Double Click Test — Repeat Click Checker', description, type: 'website', url: 'https://www.cs2practice.com/tools/mouse-double-click-test' },
};

const schemaFaqs = [
  { question: 'What counts as a suspicious double click?', answer: 'The tool flags two pointer-down events from the same button when their interval is at or below your threshold. The default 80 ms is a diagnostic rule, not a universal hardware failure standard.' },
  { question: 'Can this test prove that my mouse switch is broken?', answer: 'No. It can record repeat events under a controlled single-click protocol. Intentional fast clicking, browser timing, software macros, or inconsistent technique can also create short intervals.' },
  { question: 'How many clicks should I test?', answer: 'Start with at least 20 deliberate single clicks on the suspected button, then repeat the sample. Intermittent faults may need longer observation on another port or computer.' },
  { question: 'Why are mouse buttons tested separately?', answer: 'A switch or button mechanism can behave differently from the others. Separating left, middle, and right events helps isolate where suspicious repeats appear.' },
];
const schemas = buildToolSchemas({ name: 'Mouse Double Click Test', slug: 'mouse-double-click-test', description, faqs: schemaFaqs });

export default function MouseDoubleClickTestPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="mouse-double-click-test"
        eyebrow="Mouse button diagnostic"
        title="Mouse Double Click Test"
        description="Make slow, intentional single clicks and inspect whether the browser receives suspicious same-button repeats. Buttons, thresholds, and recent intervals stay visible instead of collapsing the result into a pass/fail badge."
        tool={<MouseDoubleClickTestClient />}
        accuracyNote={<>This detects <strong>short browser click intervals</strong> under your test protocol. It cannot certify a switch, prove a hardware defect, or guarantee that an intermittent problem will appear in one sample.</>}
        sections={[
          { id: 'method', title: 'A repeatable double-click test protocol', body: <><p>Place the pointer in the test area and deliberately click once at a time, about one second apart. The page compares each pointer-down event with the previous event from the same button. Any interval inside the selected threshold is marked for review.</p><p>Testing left, middle, and right separately prevents activity on one button from being mistaken for a repeat from another.</p></> },
          { id: 'threshold', title: 'Choose the threshold carefully', body: <><p>A lower threshold catches extremely close repeats; a higher threshold is more sensitive but can flag normal deliberate double clicks. The 80 ms default is a practical diagnostic starting point, not an industry-wide pass/fail limit.</p><p>Changing the threshold clears the sample so the assessment remains internally consistent. Do not tune the threshold after seeing a result just to force a desired answer.</p></> },
          { id: 'review', title: 'What to do when repeats appear', body: <ol className="list-decimal space-y-2 pl-5"><li>Repeat a fresh 20-click sample with slower, deliberate presses.</li><li>Check for mouse software macros or debounce settings.</li><li>Try another USB port and, if possible, another computer.</li><li>Record which physical button is affected and whether it also repeats outside the browser.</li><li>Use the combined evidence when contacting the manufacturer or deciding on replacement.</li></ol> },
          { id: 'cs2', title: 'Why repeat clicks matter in CS2', body: <p>An unintended extra event can affect menu selection, inventory actions, tap timing, or any bind placed on the affected button. But aim inconsistency has many causes. Validate DPI, event delivery, frame pacing, and technique before attributing every missed shot to a mouse switch.</p> },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/mouse-polling-rate-test', title: 'Mouse Polling Rate Test', description: 'Measure browser event Hz, timing jitter, and gaps.', accent: 'blue' },
          { href: '/tools/mouse-dpi-test', title: 'Mouse DPI Test', description: 'Estimate effective DPI with a physical ruler.', accent: 'purple' },
          { href: '/tools/keyboard-polling-rate-test', title: 'Keyboard Event Test', description: 'Check rollover combinations and repeat cadence.', accent: 'green' },
        ]}
        cta={{ title: 'Separate hardware suspicion from aim performance', description: 'Once click behavior is stable, run a short flicking drill with the same mouse and CS2 sensitivity.', primaryHref: '/play/flicking', primaryLabel: 'Start Flicking practice', secondaryHref: '/tools/mouse-polling-rate-test', secondaryLabel: 'Test event rate' }}
      />
    </>
  );
}
