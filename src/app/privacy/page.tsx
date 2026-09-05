import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Privacy Policy | CS2 Practice',
  description: 'How CS2 Practice handles account, training, subscription, AI, analytics, and feedback data.',
  alternates: { canonical: '/privacy' },
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section><h2 className="mb-3 text-xl font-semibold">{title}</h2><div className="space-y-3 text-gray-300">{children}</div></section>
);

export default function PrivacyPage() {
  return <div className="flex min-h-screen flex-col"><Header /><main className="flex-1 px-4 py-12"><div className="container mx-auto max-w-3xl">
    <h1 className="mb-8 text-3xl font-bold">Privacy Policy</h1>
    <div className="prose prose-invert prose-gray max-w-none space-y-7">
      <p className="text-gray-400">Last updated: September 4, 2026</p>
      <Section title="1. Overview"><p>This policy explains what CS2 Practice collects, why we use it, where it is processed, and the controls available to you.</p></Section>
      <Section title="2. Data stored on your device"><p>Training results, trainer settings, and preferences are saved in your browser so core training works without an account. Clearing browser storage may remove this local data.</p></Section>
      <Section title="3. Account and cloud-sync data"><p>If you sign in, we process account identifiers such as your email, display name, avatar, and authentication session through Supabase. Signing in from the general account button does not upload local training history by itself.</p><p>If you explicitly choose “Save result and build baseline,” a free account uploads and maintains up to the latest three training runs from that browser as its active baseline. Active Pro members can retain complete account history for cross-device trends, personal plans, and weekly reports. If Pro ends, previously paid history may remain stored for account continuity, but free baseline views and new free-account saving are limited to the latest three runs.</p><p>Saved fields can include drill type, score, accuracy, reaction times, hits, misses, duration, input mode, routine information, and training time. You can turn automatic saving off or delete account history from Account. Turning saving off does not delete records already uploaded.</p></Section>
      <Section title="4. AI Coach"><p>When you request AI analysis or a follow-up, relevant training metrics, your question, language preference, and limited recent-history context may be sent to our AI service provider to generate the response. Do not include sensitive personal information in questions. AI feedback may be inaccurate and is training guidance, not professional advice.</p></Section>
      <Section title="5. Subscription and payment data"><p>PayPal processes subscription payments. We receive identifiers and status information needed to activate, renew, cancel, and support Pro access. We do not receive or store your full payment-card or bank-account details.</p></Section>
      <Section title="6. Analytics, advertising, and feedback"><p>We may process page usage, device/browser information, approximate location, referral source, and product events to operate and improve the service. Non-Pro pages may contain advertising or affiliate links whose providers can use cookies or similar identifiers. Feedback submissions can include your selected topic, message, requested feature or service, expected usage frequency, value signal, page and basic device context, and account identifier when signed in. We store a reply email only when you explicitly agree to a follow-up about that feedback. We also derive a short-lived pseudonymous abuse-prevention key from the request address; we do not store the raw address in the feedback record. Our <Link href="/cookies" className="text-blue-400 hover:underline">Cookie Policy</Link> describes these browser technologies and available controls.</p></Section>
      <Section title="7. Service providers"><ul className="list-disc space-y-1 pl-6"><li>Supabase — authentication and cloud database</li><li>Vercel — application hosting and delivery</li><li>PayPal — subscription payments</li><li>OpenRouter and the selected AI model provider — AI Coach generation</li><li>Analytics, advertising, and affiliate providers shown on the site — measurement and monetisation</li></ul><p>These providers process data under their own terms and privacy commitments.</p></Section>
      <Section title="8. Retention and security"><p>Local data remains until you clear it. Cloud training history remains until you delete it or the account is removed, subject to limited backups, fraud-prevention records, and legal obligations. Product feedback is retained only while it is useful for product review and follow-up, normally no longer than 18 months. Subscription records may be retained as required for accounting, disputes, and fraud prevention. We use reasonable technical and organisational safeguards, but no online system is completely secure.</p></Section>
      <Section title="9. Your choices and rights"><ul className="list-disc space-y-1 pl-6"><li>Use core training without creating an account</li><li>Decline or disable baseline/full-history saving</li><li>Delete saved training history from Account</li><li>Cancel Pro from Account</li><li>Clear local data through your browser</li><li>Request access, correction, or deletion through our feedback/contact channel, subject to applicable law</li></ul></Section>
      <Section title="10. Children and policy changes"><p>The service is not directed to children under 13, and we do not knowingly collect their personal information. We may update this policy as the product changes and will update the date above; material changes may also be presented in the service.</p></Section>
      <Section title="11. Contact"><p>For privacy questions or requests, contact us through the site feedback form or email <a href="mailto:contact@cs2practice.com" className="text-blue-400 hover:underline">contact@cs2practice.com</a>. Include the email associated with your account when relevant, but never send your password or full payment details.</p></Section>
    </div>
  </div></main></div>;
}
