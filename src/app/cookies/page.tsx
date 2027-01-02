import { MeasurementSettings } from '@/components/analytics/MeasurementSettings';
import { AdChoice } from '@/components/ads/AdChoice';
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
    <div className="flex min-h-screen flex-col max-md:[&>header>div>div>div:first-child]:min-h-[52px] max-md:[&>header_nav>a]:whitespace-nowrap max-md:[&>header_nav]:min-h-[60px]">
      <Header />
      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-3xl">
          <h1 className="mb-8 text-3xl font-bold">Cookie Policy</h1>
          <div className="prose prose-invert prose-gray max-w-none space-y-7">
            <p className="text-gray-400">Last updated: January 2, 2027</p>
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
            <Section title="5. Advertising services">
              <p>
                Selected free pages may display a single 728 × 90 banner when there is enough room.
                A training placement appears on a result screen after the exercise.
                Our advertising provider operates through Ad Market Limited and ADMEDIA LLC FZ.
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
              <p>Active Pro members receive an ad-free site, but essential account technologies and service measurement may still operate.</p>
            </Section>

            <Section title="6. Creem, PayPal and external websites">
              <p>
                Creem may set cookies and process device, account, fraud-prevention, and payment information under
                Creem&apos;s own policies when you start a single paid check or start or manage a Pro subscription. PayPal may do the same for a
                subscription that was already purchased through PayPal. External sites reached through ads or other links apply their own cookie choices and are not controlled by this policy.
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

            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Where each choice applies</h2>
              <p>The controls above serve different purposes. Use the advertising control to stop future advertising requests from this browser. Use the measurement control to manage optional analytics. Use the recording control to decide separately whether a session recording tool may run. You can change one choice without enabling the others. For example, you can decline advertising and still choose to share usage information that helps us investigate a difficult step in the trainer.</p>
              <p>A browser can keep several kinds of information for the same site. A cookie can accompany a request to the server. A value in local storage can be read by code running on the site and remain available on your next visit. A value in session storage is associated with a page session in a tab. The distinction matters when you are trying to keep a preference but remove a temporary comparison. Closing a single tab generally leaves local preferences in place. Clearing all site data can remove both.</p>
              <p>The browser profile you use for gaming can have different permissions from the one you use for work. A private window can also start with different storage. If an ad choice appears to have changed, check the browser profile, the address in the location bar and whether you opened a private window. Review the controls here from that same context. An account sign-in on another computer does not copy every local browser choice.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">What happens during a free settings comparison</h2>
              <p>A practice result can place a short handoff in session storage under cs2:trial. It can include your mouse DPI, sensitivity, a candidate value where relevant and the time of the handoff. The comparison page accepts recent settings for up to ten minutes. It checks the supported range before filling the inputs. Starting the comparison attempts to remove that temporary handoff. You can type the values yourself if storage is unavailable or the information has become too old.</p>
              <p>A separate entry called cs2:diagnostic-draft can help you return to a personal test after signing in. It contains the starting settings, a task reference and timing information. It can include a return indicator and a label for the starting exercise. The offer checks a thirty minute window when reading this draft. This time limit determines whether the site will reuse the entry. It does not promise that your browser physically deletes every expired value at that moment.</p>
              <p>If you leave the sign-in flow and return through another tab, the draft may be unavailable. Check saved orders before trying again if you already reached checkout. Clearing a draft cannot cancel a completed purchase. For a test that you only previewed, you can return to the free comparison, review the inputs and start again without providing payment information.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Why an advertising choice and a visible banner can differ</h2>
              <p>Permission is only one condition for a request. A page needs an eligible placement, enough horizontal room for the full banner and an account state that allows advertising. A narrow window can leave too little space even on a desktop computer. The same browser can show a banner in a wide window and show none when the window is beside another application. That difference alone does not indicate a change in the choice stored on this device.</p>
              <p>When a banner is eligible, page diagnostics can distinguish a request, a script loading, content appearing and an observed period of visibility. For the visibility check, at least half the unit must remain in view continuously for one second while the document is visible. Switching tabs or moving away from the unit can interrupt that interval. The site uses these signals to investigate delivery problems. They do not establish the amount paid by an advertiser.</p>
              <p>An extension, connection problem or provider response can prevent the banner from appearing. You can keep using the practice tools when that happens. There is no need to click a banner to test your preference. If you want to report a display problem, include the page path, device type, approximate window width and whether the issue occurred before or after a drill. Leave cookie contents and full account URLs out of your message.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Change your mind without losing a training record</h2>
              <p>If your goal is to stop future advertising, use the advertising control before clearing storage. Removing every site entry can also remove the record of a previous refusal. A later visit then starts without that saved choice and the applicable regional default or prompt can return. Keeping an explicit refusal in the browser lets the site read that decision on later visits when storage is available.</p>
              <p>After changing a setting, reload the page you want to check. A request that already reached another service cannot be withdrawn by changing a local switch. Previously stored third party cookies may remain subject to the controls of your browser and the service that set them. Review site data for that provider in your browser if you also want to remove those entries. Take care with broad deletion options that affect unrelated sites.</p>
              <p>To preserve a training reference before removing site data, write down the drill, the original sensitivity, hardware DPI and the result you want to compare. Save any available report you intend to keep in a location you control. Check whether the training history you expect to keep is actually present in your account. A result visible in a browser can still be a local copy. Signing in alone does not demonstrate that every previous round has been synchronized.</p>
              <p>On a computer used by several people, a saved setting can apply to the next person using the same browser profile. Separate browser profiles help keep practice settings and choices apart. If your browser is managed by a school, workplace or gaming venue, its policies can limit changes or remove data when the session ends. In that situation check the displayed state at the beginning of each visit and use the available controls before opening a training page.</p>
            </section>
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
