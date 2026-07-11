'use client';

import { useLocale } from '@/lib/i18n';
import { Locale } from '@/lib/i18n/translations';
import { useRouter } from 'next/navigation';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const router = useRouter();

  const toggleLocale = async () => {
    const nextLocale = locale === 'en' ? 'zh' : 'en';
    await fetch('/api/locale', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: nextLocale }) });
    setLocale(nextLocale);
    router.refresh();
  };

  return (
    <button
      onClick={toggleLocale}
      className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
      title={locale === 'en' ? 'Switch to ZH' : 'Switch to EN'}
    >
      {locale === 'en' ? 'EN' : 'ZH'}
    </button>
  );
}

export function LanguageSelector() {
  const { locale, setLocale } = useLocale();
  const router = useRouter();

  const chooseLocale = async (lang: Locale) => {
    await fetch('/api/locale', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: lang }) });
    setLocale(lang);
    router.refresh();
  };

  return (
    <div className="flex gap-1">
      {(['en', 'zh'] as Locale[]).map((lang) => (
        <button
          key={lang}
          onClick={() => chooseLocale(lang)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            locale === lang
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          {lang === 'en' ? 'EN' : 'ZH'}
        </button>
      ))}
    </div>
  );
}
