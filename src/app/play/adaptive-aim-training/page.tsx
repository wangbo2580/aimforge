import { cookies } from 'next/headers';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AdaptiveAim from '@/components/play/AdaptiveAim';
import guide from './guide.json';

export const metadata = {
  title: 'CS2 Adaptive Aim Training | Rifle, AWP & Tracking Recovery',
  description:
    'Test two mouse skills in 40 seconds, practice your weaker movement and measure tracking recovery. Repeat the original drills on day seven with a saved cycle.',
  alternates: { canonical: '/play/adaptive-aim-training' },
};

export default async function Page() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  const t = (en: string, cn: string) => (zh ? cn : en);
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Header />
      <main lang={zh ? 'zh-CN' : 'en'} className="mx-auto max-w-5xl px-4 py-10">
        <Link className="text-sm font-semibold text-blue-300" href="/play">
          ← {t('All drills', '训练大厅')}
        </Link>
        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
          {t('CS2 Adaptive Aim Training', 'CS2 自适应瞄准训练')}
        </h1>
        <p className="mt-3 max-w-3xl text-lg text-slate-300">
          {t(
            'Test two mouse skills. Practice the weaker movement now and check it again under the same conditions.',
            '先测两个动作，立即复练相对薄弱的一项，再用原条件检查表现。',
          )}
        </p>
        <AdaptiveAim />
        <article className="mx-auto max-w-3xl text-base leading-8 text-slate-300">
          {guide[zh ? 1 : 0].map(([title, ...paragraphs]) => (
            <section key={title} className="mt-9 space-y-4">
              <h2 className="text-2xl font-bold text-white">{title}</h2>
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </section>
          ))}
        </article>
        <nav className="mx-auto mt-10 flex max-w-3xl flex-wrap gap-5 border-t border-slate-700 pt-6 text-blue-300 underline">
          <Link href="/play/first-shot-accuracy">
            {t('Check first-shot accuracy', '首击练习')}
          </Link>
          <Link href="/play/tracking">
            {t('Practice other tracking paths', '常规跟枪')}
          </Link>
          <Link href="/tools/sensitivity-finder">
            {t('Compare two sensitivities', '灵敏度盲测')}
          </Link>
          <Link href="/account/experiments">
            {t('Pro two-day experiment', 'Pro 两日实验')}
          </Link>
        </nav>
      </main>
    </div>
  );
}
