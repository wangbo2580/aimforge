import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export const metadata: Metadata = { title: 'Terms of Service | CS2 Practice', description: 'Terms for CS2 Practice training, accounts, AI Coach, cloud sync, and Pro subscriptions.', alternates: { canonical: '/terms' } };
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2 className="mb-3 text-xl font-semibold">{title}</h2><div className="space-y-3 text-gray-300">{children}</div></section>;

export default function TermsPage() {
  return <div className="flex min-h-screen flex-col"><Header /><main className="flex-1 px-4 py-12"><div className="container mx-auto max-w-3xl">
    <h1 className="mb-8 text-3xl font-bold">Terms of Service</h1><div className="prose prose-invert prose-gray max-w-none space-y-7">
      <p className="text-gray-400">Last updated: July 11, 2026</p>
      <Section title="1. Agreement"><p>By using CS2 Practice, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the service.</p></Section>
      <Section title="2. Service"><p>CS2 Practice provides browser-based aim drills, settings resources, local statistics, optional accounts, AI-generated coaching, cloud-synced Pro history, plans, and reports. Features may change as the product develops.</p></Section>
      <Section title="3. Accounts"><p>You are responsible for access to your account and for providing accurate information. Tell us promptly if you believe the account has been compromised. We may suspend accounts used for abuse, fraud, attacks, or unlawful activity.</p></Section>
      <Section title="4. Local data and Pro cloud sync"><p>Core training can store results locally without an account. Cloud sync is available to active Pro members after they enable it. Once enabled on a browser, existing and future local runs may sync automatically. You can disable sync and delete cloud history from Account. We do not guarantee that local or cloud records will never be lost, so do not treat the service as your only backup.</p></Section>
      <Section title="5. Pro subscription"><p>Pro is a recurring subscription billed by PayPal at the price and interval shown before checkout. It renews automatically until cancelled. You can cancel from Account; access normally continues until the end of the paid billing period. Except where law requires otherwise or a specific offer states otherwise, charges for an elapsed billing period are non-refundable. If a payment fails, expires, is reversed, or the subscription ends, Pro access may be removed. Our <Link href="/refund" className="text-blue-400 hover:underline">Refund Policy</Link> explains billing-error, cancellation, and refund-request handling.</p></Section>
      <Section title="6. AI Coach"><p>AI Coach responses are generated from limited training data and can be incomplete or wrong. They are general gameplay and practice guidance, not medical, health, or professional advice. You remain responsible for deciding whether to follow a recommendation.</p></Section>
      <Section title="7. Acceptable use"><p>You must not break the law, interfere with the service, bypass access limits or subscription checks, scrape or automate access without permission, upload malicious content, impersonate others, or attempt to obtain another user&apos;s data.</p></Section>
      <Section title="8. Intellectual property and third parties"><p>The service and its original software, design, and content are owned by CS2 Practice or its licensors. Product names, game assets, links, and third-party services belong to their respective owners. CS2 Practice is not affiliated with or endorsed by Valve Corporation.</p></Section>
      <Section title="9. Availability and disclaimers"><p>The service is provided “as is” and “as available”. We do not guarantee uninterrupted operation, a particular rank improvement, permanent availability of any feature, or perfect accuracy of player settings, reports, or AI output.</p></Section>
      <Section title="10. Liability"><p>To the maximum extent permitted by law, CS2 Practice is not liable for indirect, incidental, special, consequential, or punitive loss arising from use of the service. Nothing in these Terms excludes rights or liability that cannot legally be excluded.</p></Section>
      <Section title="11. Changes and contact"><p>We may update these Terms when the service changes. Continued use after an update means you accept the revised Terms where permitted by law. Questions can be sent through the site feedback form or to <a href="mailto:contact@cs2practice.com" className="text-blue-400 hover:underline">contact@cs2practice.com</a>. See also our <Link href="/privacy" className="text-blue-400 hover:underline">Privacy Policy</Link> and <Link href="/cookies" className="text-blue-400 hover:underline">Cookie Policy</Link>.</p></Section>
    </div>
  </div></main></div>;
}
