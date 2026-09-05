'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
import {
  buildFeedbackContext,
  FeedbackCategory,
  submitFeedback,
} from '@/lib/feedback';

export default function FeedbackButton() {
  const { t } = useTranslation();
  const { emailHint: accountEmail } = useEntitlements();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>('missing_feature');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [usageFrequency, setUsageFrequency] = useState<'once' | 'monthly' | 'weekly' | 'daily' | null>(null);
  const [valueSignal, setValueSignal] = useState<'would_try' | 'regular_need' | 'would_pay' | null>(null);
  const [followUpConsent, setFollowUpConsent] = useState(false);
  const [useAccountEmail, setUseAccountEmail] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const dialogRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const categories: { value: FeedbackCategory; label: string }[] = [
    { value: 'bug', label: t('feedback_category_bug') },
    { value: 'aim_feels_off', label: t('feedback_category_aim') },
    { value: 'lag_or_controls', label: t('feedback_category_lag') },
    { value: 'missing_feature', label: t('feedback_category_feature') },
    { value: 'service_request', label: t('feedback_category_service') },
    { value: 'stats_confusing', label: t('feedback_category_stats') },
    { value: 'data_issue', label: t('feedback_category_data') },
    { value: 'other', label: t('feedback_category_other') },
  ];

  const hideOnTrainingSurface =
    pathname === '/play/gridshot' ||
    pathname === '/play/tracking' ||
    pathname === '/play/flicking' ||
    pathname === '/play/warmup' ||
    pathname === '/play/quick-warmup';
  const isProductRequest = category === 'missing_feature' || category === 'service_request';

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => messageRef.current?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (hideOnTrainingSurface || pathname.startsWith('/admin/feedback')) return null;

  const openFeedback = () => {
    setIsOpen(true);
    setStatus('idle');
    trackEvent('feedback_open', {
      source: 'floating_button',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (followUpConsent && !useAccountEmail && !email.trim()) return;

    setStatus('sending');

    try {
      const success = await submitFeedback({
        category,
        message,
        email: followUpConsent && !useAccountEmail ? email : undefined,
        useAccountEmail: followUpConsent && useAccountEmail,
        website,
        context: buildFeedbackContext('floating_button', {
          selectedOption: category,
          usageFrequency: isProductRequest ? usageFrequency ?? undefined : undefined,
          valueSignal: isProductRequest ? valueSignal ?? undefined : undefined,
          followUpConsent,
        }),
      });

      if (success) {
        setStatus('success');
        setMessage('');
        setEmail('');
        setUsageFrequency(null);
        setValueSignal(null);
        setFollowUpConsent(false);
        setUseAccountEmail(false);
        setWebsite('');
        setCategory('missing_feature');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        type="button"
        onClick={openFeedback}
        className="fixed bottom-5 right-5 z-40 flex min-h-11 items-center gap-2 rounded-full border border-blue-400/40 bg-blue-600 px-4 py-2.5 text-white shadow-[0_12px_40px_rgba(37,99,235,0.35)] transition-all hover:-translate-y-0.5 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 sm:bottom-6 sm:right-6"
        aria-label={t('feedback_button')}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <span className="hidden sm:inline font-medium">{t('feedback_button')}</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setIsOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-dialog-title"
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-gray-700 bg-gray-900 p-5 shadow-2xl sm:max-w-xl sm:rounded-2xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-blue-400">
                  {t('feedback_kicker')}
                </p>
                <h2 id="feedback-dialog-title" className="text-xl font-bold text-white">
                  {t('feedback_title')}
                </h2>
                <p className="mt-1 text-sm leading-5 text-gray-400">{t('feedback_intro')}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-gray-700 px-2.5 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:border-gray-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                aria-label={t('feedback_close')}
              >
                {t('feedback_close')}
              </button>
            </div>

            {status === 'success' ? (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-5" role="status">
                <p className="font-semibold text-green-300">{t('feedback_success_title')}</p>
                <p className="mt-1 text-sm leading-6 text-gray-300">{t('feedback_success_desc')}</p>
                <button
                  type="button"
                  onClick={() => { setIsOpen(false); setStatus('idle'); }}
                  className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                >
                  {t('feedback_done')}
                </button>
              </div>
            ) : <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">{t('feedback_category')}</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setCategory(item.value)}
                      className={`rounded-lg border px-3 py-1.5 text-left text-sm transition-colors ${
                        category === item.value
                          ? 'border-blue-500 bg-blue-600/20 text-white'
                          : 'border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                  <label className="block text-sm text-gray-400 mb-1">{isProductRequest ? t('feedback_idea_message') : t('feedback_message')} *</label>
                <textarea
                  ref={messageRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isProductRequest ? t('feedback_idea_placeholder') : t('feedback_placeholder')}
                  rows={3}
                  maxLength={2500}
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-none"
                  required
                />
                <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-gray-500">
                  <span>{t('feedback_privacy_hint')}</span>
                  <span aria-label={t('feedback_character_count')}>{message.length}/2500</span>
                </div>
              </div>

              {isProductRequest ? (
                <div className="grid gap-4 rounded-xl border border-gray-700 bg-gray-950/45 p-4 sm:grid-cols-2">
                  <fieldset>
                    <legend className="mb-2 text-xs font-semibold text-gray-400">{t('feedback_frequency_title')}</legend>
                    <div className="flex flex-wrap gap-2">
                      {([
                        ['once', t('feedback_frequency_once')],
                        ['monthly', t('feedback_frequency_monthly')],
                        ['weekly', t('feedback_frequency_weekly')],
                        ['daily', t('feedback_frequency_daily')],
                      ] as const).map(([value, label]) => (
                        <button key={value} type="button" onClick={() => setUsageFrequency(value)} aria-pressed={usageFrequency === value} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${usageFrequency === value ? 'border-blue-400 bg-blue-600 text-white' : 'border-gray-700 text-gray-300 hover:border-blue-500'}`}>{label}</button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-xs font-semibold text-gray-400">{t('feedback_value_title')}</legend>
                    <div className="flex flex-wrap gap-2">
                      {([
                        ['would_try', t('feedback_value_try')],
                        ['regular_need', t('feedback_value_need')],
                        ['would_pay', t('feedback_value_pay')],
                      ] as const).map(([value, label]) => (
                        <button key={value} type="button" onClick={() => setValueSignal(value)} aria-pressed={valueSignal === value} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${valueSignal === value ? 'border-blue-300 bg-blue-300 text-gray-950' : 'border-gray-700 text-gray-300 hover:border-blue-500'}`}>{label}</button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              ) : null}

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.07] p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-200">
                  <input type="checkbox" checked={followUpConsent} onChange={(event) => {
                    const checked = event.target.checked;
                    setFollowUpConsent(checked);
                    setUseAccountEmail(checked && Boolean(accountEmail));
                  }} className="mt-0.5 h-4 w-4 accent-blue-500" />
                  <span><strong>{t('feedback_followup_title')}</strong><span className="mt-0.5 block text-xs leading-5 text-gray-400">{t('feedback_followup_desc')}</span></span>
                </label>
                {followUpConsent ? (
                  <div className="mt-3">
                    {accountEmail ? (
                      <label className="mb-3 flex cursor-pointer items-center gap-2 text-xs text-gray-300">
                        <input type="checkbox" checked={useAccountEmail} onChange={(event) => setUseAccountEmail(event.target.checked)} className="h-4 w-4 accent-blue-500" />
                        <span>{t('feedback_use_account_email')} <strong>{accountEmail}</strong></span>
                      </label>
                    ) : null}
                    {!useAccountEmail ? <>
                      <label className="block text-sm text-gray-400 mb-1">{t('feedback_email')}</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('feedback_email_placeholder')}
                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                      />
                    </> : null}
                  </div>
                ) : null}
              </div>

              <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="feedback-website">Website</label>
                <input
                  id="feedback-website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={status === 'sending' || !message.trim() || (followUpConsent && !useAccountEmail && !email.trim())}
                className={`w-full py-3 rounded-lg font-medium transition-colors ${
                  status === 'error'
                    ? 'bg-red-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
              >
                {status === 'sending' && t('feedback_sending')}
                {status === 'error' && t('feedback_error')}
                {status === 'idle' && t('feedback_submit')}
              </button>
              <p className="text-center text-xs leading-5 text-gray-500">{t('feedback_context_hint')}</p>
            </form>}
          </div>
        </div>
      )}
    </>
  );
}
