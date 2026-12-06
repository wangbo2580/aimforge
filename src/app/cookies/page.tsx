import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import OperatorNotice from '@/components/layout/OperatorNotice';

export const metadata: Metadata = {
  title: 'Cookie Policy | CS2 Practice',
  description: 'How CS2 Practice uses cookies, local storage, analytics, advertising, and payment technologies.',
  alternates: { canonical: '/cookies' },
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mb-3 text-xl font-semibold">{title}</h2>
    <div className="space-y-3 text-gray-300">{children}</div>
  </section>
);

export default function CookiePolicyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-3xl">
          <h1 className="mb-8 text-3xl font-bold">Cookie Policy</h1>
          <div className="prose prose-invert prose-gray max-w-none space-y-7">
            <p className="text-gray-400">Last updated: December 6, 2026</p>
            <OperatorNotice className="text-gray-400" />

            <Section title="1. What this policy covers">
              <p>
                This policy explains how CS2 Practice and its service providers use cookies and similar browser
                technologies. Cookies are small files stored by a website. Similar technologies include local storage,
                pixels, tags, and identifiers used to remember settings, measure usage, deliver advertising, and process
                subscriptions. See our <Link href="/privacy" className="text-blue-400 hover:underline">Privacy Policy</Link>{' '}
                for the wider treatment of personal data.
              </p>
            </Section>

            <Section title="2. Essential cookies">
              <p>
                Essential cookies support security, authentication, session continuity, language selection, and other
                functions needed to provide the service you request. Supabase authentication can set session cookies
                when you sign in. CS2 Practice can also set a language-preference cookie. Blocking these cookies may
                prevent login, account, subscription, or language features from working correctly.
              </p>
            </Section>

            <Section title="3. Local storage and trainer preferences">
              <p>
                Core training results, sensitivity and display settings, language preference, training plans, feedback
                identifiers, return-visit signals, and baseline/full-history saving preference may be stored in your browser&apos;s local
                storage. Local storage is not a cookie, but it serves a similar persistence function. It remains on the
                device until the site or you remove it, or until browser storage is cleared.
              </p>
            </Section>

            <Section title="4. Analytics">
              <p>
                We use Plausible Analytics for privacy-friendly, cookie-free page and referral measurement. We also use
                Google Analytics to understand device and browser characteristics and product interactions. Google
                Analytics may use cookies or similar identifiers and can receive your IP address and approximate
                location. We use these measurements to operate, secure, and improve the service, not to read your local
                training history.
              </p>
              <p>
                Google Analytics on this site runs with Google Consent Mode. For visitors in the EEA, the UK and
                Switzerland, advertising and analytics storage starts as denied, so Google Analytics sends cookieless
                signals unless and until consent is granted. Visitors in other regions are measured with storage
                granted, as described above.
              </p>
              <p>
                We use Microsoft Clarity to understand how visitors move through the site with heatmaps and masked
                session recordings. Clarity sets first-party cookies (_clck, _clsk) and Microsoft third-party cookies
                (CLID, MUID and related cookies) that store a pseudonymous browser identifier so page views can be
                connected into a session; it also receives page interactions, device and browser information, and
                approximate location. Clarity masks form input by default. For visitors in the EEA, the UK and
                Switzerland, Clarity applies its consent mode and operates in cookieless mode with limited features
                unless consent is granted. Microsoft processes this data under its own terms; see the Microsoft
                Clarity privacy documentation for details and controls.
              </p>
            </Section>

            <Section title="5. Advertising">
              <p>
                Free pages may load advertising from Google AdSense and Adsterra. Third-party vendors, including
                Google, use cookies to serve ads based on your prior visits to this website or other websites.
                Google&apos;s use of advertising cookies (such as the DoubleClick cookie) enables it and its partners to
                serve ads to you based on your visit to this site and/or other sites on the Internet.
              </p>
              <p>
                You may opt out of personalised advertising by visiting{' '}
                <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google Ads Settings</a>.
                You can also opt out of some third-party vendors&apos; use of cookies by visiting{' '}
                <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">www.aboutads.info</a>.
              </p>
              <p>
                These providers may use cookies, pixels, or device identifiers to deliver, limit, measure, and—where
                permitted—personalise ads. When an ad is requested, they may receive your IP address, device and
                browser information, and the address of the page. Google explains how it uses information from sites
                that use its services on its{' '}
                <a href="https://policies.google.com/technologies/partner-sites?hl=en" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Partner Sites page</a>,
                and Adsterra describes its own practices in its{' '}
                <a href="https://adsterra.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Privacy Policy</a>.
                Other advertising networks offer their own opt-out tools. CS2 Practice does not control third-party
                cookie duration or the profiles those providers maintain.
              </p>
              <p>Active Pro members receive an ad-free site, but essential account technologies and service measurement may still operate.</p>
            </Section>

            <Section title="6. Creem, PayPal and external websites">
              <p>
                Creem may set cookies and process device, account, fraud-prevention, and payment information under
                Creem&apos;s own policies when you start or manage a Pro subscription. PayPal may do the same for a
                subscription that was already purchased through PayPal. External sites reached through ads or
                resources apply their own cookie choices and are not controlled by this policy.
              </p>
            </Section>

            <Section title="7. Your controls">
              <p>
                You can delete or block cookies and local storage in your browser settings, use browser tracking-
                protection controls, review advertising choices offered by the relevant provider, and use the
                personalised-advertising opt-outs listed in section 5. Blocking storage
                can sign you out, remove locally saved runs and settings, prevent attribution, or make parts of the site
                unavailable. Browser controls do not automatically delete data already stored in your CS2 Practice cloud
                account; use the Account page to manage cloud training history.
              </p>
            </Section>

            <Section title="8. Changes and contact">
              <p>
                Providers and browser technologies can change. We will update this policy when our material use changes.
                Questions can be sent to{' '}
                <a href="mailto:contact@cs2practice.com" className="text-blue-400 hover:underline">contact@cs2practice.com</a>.
              </p>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}
