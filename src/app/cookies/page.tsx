import { MeasurementSettings } from '@/components/analytics/MeasurementSettings';
import { AdChoice } from '@/components/ads/AdChoice';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import OperatorNotice from '@/components/layout/OperatorNotice';

export const metadata: Metadata = {
  title: 'Cookie Policy | CS2 Practice',
  description: 'How CS2 Practice uses cookies, local storage, analytics, advertising, affiliate, and payment technologies.',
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
            <p className="text-gray-400">Last updated: December 21, 2026</p>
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
                training history. Cloudflare and our own site count visits without setting analytics cookies.
                Google Analytics and Google Tag Manager load automatically where permitted or after opt-in.
                Google Analytics cookies can last up to one year after renewal. Microsoft Clarity session
                recordings require a separate opt-in. Clarity cookies can persist for a day (_clsk) or a year (_clck).
                Changes apply in this browser. We store your choices in cs2_measurement_v1 and cs2_replay_v1
                until changed or cleared. Global Privacy Control and Do Not Track override these settings.
              </p>
            </Section>

            <div id="measurement" className="scroll-mt-24"><MeasurementSettings /></div>
            <div id="ads" className="scroll-mt-24"><AdChoice settings /></div>
            <Section title="5. Advertising and affiliate services">
              <p>
                Selected free pages show native ads, including after a completed drill. Some signed-out desktop
                readers may also see a floating ad on a guide. We use session storage (cs2_guide_trial_v1)
                to select a sample and limit the floating ad script to one request per tab session. Our advertising provider operates through Ad Market Limited and ADMEDIA LLC FZ.
                The provider and its partners receive your IP address, browser and page information and may use cookies, pixels,
                device identifiers and activity across websites for targeted advertising, frequency limits and measurement.
                This can include sharing data for targeted ads. Our hosting provider estimates your country and state
                from your connection to select an ad setting.
              </p>
              <p>
                On eligible free pages, including completed warm-ups, ads load automatically with an on-screen
                notice where permitted. You can opt out there or above without signing in. In regions requiring
                prior permission or when location is unclear, we ask first. Silence never saves an approval.
                We remember explicit choices in local storage (cs2_ad_consent_v1) until changed or cleared.
                If storage is blocked, your choice may apply only to the current page session.
                Declining stops future ad requests in this browser. Global Privacy Control and Do Not Track override
                an approval. This preference controls ads only. We use first-party and cookie-free Plausible events to count prompt
                views and choices.
              </p>
              <p>
                Some equipment links are Amazon affiliate links. Amazon and other merchants may use their own cookies to
                attribute a qualifying purchase after you follow a link. CS2 Practice does not control third-party cookie
                duration or the profiles those providers maintain.
              </p>
              <p>Active Pro members receive an ad-free site, but essential account technologies and service measurement may still operate.</p>
            </Section>

            <Section title="6. Creem, PayPal and external websites">
              <p>
                Creem may set cookies and process device, account, fraud-prevention, and payment information under
                Creem&apos;s own policies when you start or manage a Pro subscription. PayPal may do the same for a
                subscription that was already purchased through PayPal. External sites reached through ads,
                affiliate links, or resources apply their own cookie choices and are not controlled by this policy.
              </p>
            </Section>

            <Section title="7. Your controls">
              <p>
                You can delete or block cookies and local storage in your browser settings, use browser tracking-
                protection controls, and review advertising choices offered by the relevant provider. Blocking storage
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
