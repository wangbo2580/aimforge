import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import OperatorNotice from '@/components/layout/OperatorNotice';

export const metadata: Metadata = {
  title: 'Refund Policy | CS2 Practice',
  description: 'Refund, cancellation, renewal, and billing-error rules for CS2 Practice Pro subscriptions.',
  alternates: { canonical: '/refund' },
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mb-3 text-xl font-semibold">{title}</h2>
    <div className="space-y-3 text-gray-300">{children}</div>
  </section>
);

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-3xl">
          <h1 className="mb-8 text-3xl font-bold">Refund Policy</h1>
          <div className="prose prose-invert prose-gray max-w-none space-y-7">
            <p className="text-gray-400">Last updated: December 26, 2026</p>
            <OperatorNotice className="text-gray-400" />

            <Section title="1. Scope">
              <p>
                This policy applies to one-time aim checks and CS2 Practice Pro subscriptions purchased through Creem, our Merchant of
                Record, and to earlier subscriptions that were purchased through PayPal. It should be read
                together with our{' '}
                <Link href="/terms" className="text-blue-400 hover:underline">Terms of Service</Link>.
                Nothing in this policy limits refund or cancellation rights that cannot be excluded under applicable law.
              </p>
            </Section>

            <Section title="One-time aim checks"><p>The $2.99 diagnostic does not renew. Contact us below for a duplicate charge, wrong amount, unauthorized payment or a technical failure that prevents delivery. We will review the order and restore access or refund as appropriate. A result recommending your original sensitivity is a valid report. Full refunds end access to the check. Mandatory consumer rights remain unaffected.</p></Section>
            <Section title="2. Cancelling a subscription">
              <p>
                You can cancel Pro from the Account page (through the Creem customer portal, or directly for an
                earlier PayPal subscription). Cancellation stops the next automatic renewal; it does not
                normally reverse a charge that has already been processed. Unless a refund is approved or required by
                law, Pro remains available until the end of the paid monthly or annual billing period.
              </p>
              <p>
                If the in-product cancellation control is unavailable, email{' '}
                <a href="mailto:contact@cs2practice.com" className="text-blue-400 hover:underline">
                  contact@cs2practice.com
                </a>{' '}
                from the address associated with your account before the next renewal date.
              </p>
            </Section>

            <Section title="3. When a refund may be approved">
              <p>We will review a refund request when one of the following applies:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>You were charged more than once for the same subscription period.</li>
                <li>The amount or billing interval charged differs from what was shown at checkout.</li>
                <li>A technical failure attributable to CS2 Practice prevented access to the paid service for a material part of the billing period and we could not restore access.</li>
                <li>The transaction was not authorised by you, subject to reasonable account and payment verification.</li>
                <li>A refund is required by applicable consumer law or by the payment provider&apos;s binding resolution process.</li>
              </ul>
            </Section>

            <Section title="4. Charges that are normally non-refundable">
              <p>
                Except in the circumstances above, subscription charges are non-refundable once the billing period has
                started. This includes forgetting to cancel before renewal, not using the service, changing your mind,
                dissatisfaction with non-guaranteed training outcomes, or partial use of a monthly or annual period.
                We do not normally provide prorated refunds for unused time after cancellation.
              </p>
            </Section>

            <Section title="5. How to request a refund">
              <p>
                Email <a href="mailto:contact@cs2practice.com" className="text-blue-400 hover:underline">contact@cs2practice.com</a>{' '}
                with your account email, the Creem order or subscription ID (or the PayPal transaction or
                subscription ID for an earlier purchase), the charge date, and a short explanation. Do not send
                passwords, full card numbers, bank details, or identity documents unless the payment provider
                requests them through its secure process.
              </p>
              <p>
                We aim to acknowledge requests within two business days. Approved refunds are sent to the original
                payment method through Creem (or through PayPal for earlier purchases). The payment provider and
                the receiving financial institution control the final posting time, which is
                commonly 5–10 business days after approval.
              </p>
            </Section>

            <Section title="6. Disputes, taxes, and plan changes">
              <p>
                Please contact us before opening a dispute or chargeback with Creem, PayPal, or your payment provider
                so we can review the billing record and try to resolve the issue. This does not restrict your right
                to use the payment provider&apos;s dispute process or contact your payment provider. Taxes are
                calculated and handled by Creem at checkout; currency conversion and payment-provider fees may also
                be handled by the payment provider and may not be refundable by CS2 Practice.
              </p>
              <p>
                Prices and subscription terms shown at checkout apply to that purchase. If we change a plan or price,
                the change will apply as described in the notice presented to you and as permitted by law.
              </p>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}
