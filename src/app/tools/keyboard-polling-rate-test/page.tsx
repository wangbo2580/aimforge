import type { Metadata } from 'next';
import ToolPageShell from '@/components/tools/ToolPageShell';
import KeyboardTestClient from './KeyboardTestClient';
import { buildToolSchemas } from '@/lib/tool-schema';

const description = 'Test browser keyboard events, key repeat cadence, ghosting combinations, and observed rollover. See exactly which keydown and keyup events reach the page without claiming hardware USB polling.';

export const metadata: Metadata = {
  title: 'Keyboard Polling Rate Test, Ghosting & Rollover Lab',
  description,
  keywords: ['keyboard polling rate test', 'keyboard ghosting test', 'keyboard rollover test', 'n key rollover test', 'keyboard key test'],
  alternates: { canonical: '/tools/keyboard-polling-rate-test' },
  openGraph: { title: 'Keyboard Event, Ghosting & Rollover Test', description, type: 'website', url: 'https://www.cs2practice.com/tools/keyboard-polling-rate-test' },
};

const schemaFaqs = [
  { question: 'Can a browser measure a keyboard USB polling rate?', answer: 'Not directly. The page receives keyboard events after the device, operating system, and browser have processed them. It reports browser event and OS repeat cadence, not a hardware USB analyzer result.' },
  { question: 'How do I test keyboard ghosting?', answer: 'Focus the board and hold a real game combination such as W, A, Shift, and Space. Every received key turns green. If one never appears, verify the same combination in another application before diagnosing hardware.' },
  { question: 'What is keyboard rollover?', answer: 'Rollover is how many simultaneous key presses a keyboard can register. This page records the largest combination observed during your session, but the result only covers the keys and combinations you actually tested.' },
  { question: 'Why is the held-key repeat rate low?', answer: 'Held-key repeat is controlled mainly by operating-system keyboard repeat settings. It is not the switch scan rate or USB polling rate printed on a keyboard specification sheet.' },
];
const schemas = buildToolSchemas({ name: 'Keyboard Event, Ghosting and Rollover Lab', slug: 'keyboard-polling-rate-test', description, faqs: schemaFaqs });

export default function KeyboardPollingRateTestPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.webApplication) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.faqPage) }} />
      <ToolPageShell
        slug="keyboard-polling-rate-test"
        eyebrow="Keyboard input lab"
        title="Keyboard Polling Rate, Ghosting & Rollover Test"
        description="Inspect the key events your browser actually receives. Test CS2 movement combinations for missing keys, record observed rollover, and separate OS key-repeat cadence from hardware polling claims."
        tool={<KeyboardTestClient />}
        accuracyNote={<>The browser sits after the keyboard firmware, USB stack and operating system. This page can prove which events reached the page and how OS repeat events were timed; it <strong>cannot certify the keyboard&apos;s physical scan rate, debounce time, USB polling rate or latency</strong>.</>}
        sections={[
          { id: 'method', title: 'What the browser is measuring', body: <><p>Each physical key action can produce a browser <code>keydown</code> and <code>keyup</code> event. Holding a key may also generate repeated <code>keydown</code> events at a rate chosen by the operating system. The lab records those events, active combinations and timing locally.</p><p>That makes the page useful for verifying received key combinations and repeat behavior. It does not expose the USB packets between the keyboard and computer.</p></> },
          { id: 'ghosting', title: 'Ghosting versus rollover', body: <><p><strong className="text-white">Ghosting</strong> means a matrix combination causes a key to be missed or an unintended key to appear. <strong className="text-white">Rollover</strong> describes how many simultaneous keys can be registered. A keyboard can behave differently across different rows and combinations, so one six-key result does not prove every six-key combination.</p><p>Test the combinations you actually use: W/A/S/D, Shift, Ctrl, Space, number keys, and weapon binds. Repeat a suspicious combination in a text editor or keyboard utility before treating it as a hardware fault.</p></> },
          { id: 'cs2', title: 'Useful CS2 combinations to test', body: <ul className="list-disc space-y-2 pl-5"><li><strong className="text-white">W + A/D + Shift:</strong> diagonal silent movement.</li><li><strong className="text-white">W + A/D + Space:</strong> movement and jump timing.</li><li><strong className="text-white">Ctrl + movement + weapon key:</strong> crouch transitions while switching equipment.</li><li><strong className="text-white">Multiple utility binds:</strong> check the exact custom layout you use, not a generic maximum.</li></ul> },
        ]}
        faqs={schemaFaqs.map((faq) => ({ question: faq.question, answer: faq.answer }))}
        relatedTools={[
          { href: '/tools/mouse-polling-rate-test', title: 'Mouse Polling Rate Test', description: 'Inspect browser mouse-event cadence, jitter and dropouts.', accent: 'blue' },
          { href: '/tools/mouse-double-click-test', title: 'Mouse Double Click Test', description: 'Record suspicious repeat clicks for each mouse button.', accent: 'amber' },
          { href: '/pro', title: 'Pro Gear Database', description: 'Compare keyboards and other equipment reported in player profiles.', accent: 'purple' },
        ]}
        cta={{ title: 'Test the inputs in a real movement routine', description: 'A key board can show events, but gameplay exposes whether the combination feels consistent under pressure.', primaryHref: '/play/quick-warmup', primaryLabel: 'Run the 90-second warm-up', secondaryHref: '/play', secondaryLabel: 'Choose another drill' }}
      />
    </>
  );
}

