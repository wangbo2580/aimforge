import LocaleSection from '@/components/LocaleSection';
import type { ReactNode } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import LandingTaskCTA from '@/components/growth/LandingTaskCTA';
import TrackedLink from '@/components/ui/TrackedLink';

export interface ToolFaq {
  question: string;
  answer: ReactNode;
}

export interface ToolSection {
  zhOnly?: boolean;
  id: string;
  title: string;
  body: ReactNode;
}

export interface RelatedTool {
  href: string;
  title: string;
  description: string;
  accent?: 'blue' | 'green' | 'purple' | 'amber';
}

interface ToolPageShellProps {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  tool: ReactNode;
  accuracyNote: ReactNode;
  sections: ToolSection[];
  faqs: ToolFaq[];
  relatedTools: RelatedTool[];
  cta: {
    title: string;
    description: string;
    primaryHref: string;
    primaryLabel: string;
    secondaryHref?: string;
    secondaryLabel?: string;
  };
}

const accentClasses = {
  blue: 'border-blue-500/30 hover:border-blue-400/70',
  green: 'border-green-500/30 hover:border-green-400/70',
  purple: 'border-purple-500/30 hover:border-purple-400/70',
  amber: 'border-amber-500/30 hover:border-amber-400/70',
};

export default function ToolPageShell({
  slug,
  eyebrow,
  title,
  description,
  tool,
  accuracyNote,
  sections,
  faqs,
  relatedTools,
  cta,
}: ToolPageShellProps) {
  const sourcePage = `tool_${slug.replaceAll('-', '_')}`;

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="px-4 py-10 md:py-14">
        <div className="container mx-auto max-w-5xl">
          <nav className="mb-6 text-sm text-gray-400" aria-label="Breadcrumb">
            <Link href="/tools" className="underline decoration-gray-600 underline-offset-4 hover:text-blue-400">Tools</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-gray-300">{title}</span>
          </nav>

          <header className="max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              {eyebrow}
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">{title}</h1>
            <p className="mt-5 text-lg leading-8 text-gray-300">{description}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <a href="#tool" className="rounded-full bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500">
                Use the tool
              </a>
              <a href="#how-it-works" className="rounded-full border border-gray-700 bg-gray-900 px-4 py-2 text-gray-300 hover:border-gray-500">
                Read the method
              </a>
              <a href="#faq" className="rounded-full border border-gray-700 bg-gray-900 px-4 py-2 text-gray-300 hover:border-gray-500">
                FAQ
              </a>
            </div>
          </header>

          <section id="tool" className="mt-10 scroll-mt-8" aria-label={`${title} interactive tool`}>
            {tool}
          </section>

          <aside className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-5 text-sm leading-6 text-amber-100">
            <p className="font-semibold text-amber-300">What this result can and cannot prove</p>
            <div className="mt-1 text-amber-100/80">{accuracyNote}</div>
          </aside>

          <AdsterraAdSlot slotId={`${slug}_after_tool`} />

          <article className="mx-auto mt-14 max-w-3xl space-y-12 text-gray-300">
            {sections.map((section, index) => {
              const content = (
              <section
                key={section.id}
                id={index === 0 ? 'how-it-works' : section.id}
                className="scroll-mt-8"
              >
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                <div className="mt-4 space-y-4 leading-7 text-gray-300">{section.body}</div>
              </section>
              );
              return section.zhOnly ? <LocaleSection key={section.id} zh={content} /> : content;
            })}

            <section id="faq" className="scroll-mt-8">
              <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
              <div className="mt-5 divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-gray-900/60 px-5">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group py-5">
                    <summary className="cursor-pointer list-none pr-6 font-semibold text-white marker:hidden">
                      <span className="flex items-start justify-between gap-4">
                        {faq.question}
                        <span className="text-blue-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                      </span>
                    </summary>
                    <div className="mt-3 leading-7 text-gray-400">{faq.answer}</div>
                  </details>
                ))}
              </div>
            </section>
          </article>

          <section className="mt-14" aria-labelledby={`${slug}-related-title`}>
            <h2 id={`${slug}-related-title`} className="text-2xl font-bold text-white">Continue your setup</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {relatedTools.map((related) => (
                <TrackedLink
                  key={related.href}
                  href={related.href}
                  eventName="tool_related_click"
                  eventParams={{ tool_slug: slug, destination: related.href }}
                  className={`rounded-2xl border bg-gray-900/70 p-5 transition-colors ${accentClasses[related.accent ?? 'blue']}`}
                >
                  <h3 className="font-semibold text-white">{related.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-400">{related.description}</p>
                </TrackedLink>
              ))}
            </div>
          </section>

          <LandingTaskCTA
            sourcePage={sourcePage}
            queryCluster={slug}
            title={cta.title}
            description={cta.description}
            className="mt-12"
            toolSlug={slug}
            actions={[
              {
                href: cta.primaryHref,
                label: cta.primaryLabel,
                uiSource: `${slug}_primary_cta`,
                variant: 'primary',
              },
              ...(cta.secondaryHref && cta.secondaryLabel
                ? [{
                    href: cta.secondaryHref,
                    label: cta.secondaryLabel,
                    uiSource: `${slug}_secondary_cta`,
                    variant: 'tertiary' as const,
                  }]
                : []),
            ]}
          />

          <p className="mt-8 text-center text-xs leading-5 text-gray-400">
            Runs locally in your browser. CS2 Practice does not upload raw key presses, mouse movement traces, or device settings.
          </p>
        </div>
      </main>
    </div>
  );
}
