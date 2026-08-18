'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  LandingTaskAttribution,
  trackEvent,
  trackLandingTaskCtaClick,
} from '@/lib/analytics';

interface LandingTaskAction {
  href: string;
  label: string;
  destination?: string;
  uiSource: string;
  variant?: 'primary' | 'secondary' | 'tertiary';
}

interface LandingTaskCTAProps {
  sourcePage: string;
  queryCluster: string;
  title: string;
  description: string;
  actions: LandingTaskAction[];
  className?: string;
  toolSlug?: string;
}

const variantClasses = {
  primary: 'bg-blue-600 text-white hover:bg-blue-500',
  secondary: 'bg-purple-600 text-white hover:bg-purple-500',
  tertiary: 'border border-gray-600 bg-gray-900 text-gray-200 hover:bg-gray-800',
};

export default function LandingTaskCTA({
  sourcePage,
  queryCluster,
  title,
  description,
  actions,
  className = '',
  toolSlug,
}: LandingTaskCTAProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackedViewRef = useRef(false);
  const trackedActionsRef = useRef(actions);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const trackViews = () => {
      if (trackedViewRef.current) return;
      trackedViewRef.current = true;

      for (const action of trackedActionsRef.current) {
        trackEvent('landing_task_cta_view', {
          source_page: sourcePage,
          query_cluster: queryCluster,
          destination: action.destination ?? action.href,
          ui_source: action.uiSource,
        });
      }
    };

    if (!('IntersectionObserver' in window)) {
      trackViews();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        trackViews();
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [queryCluster, sourcePage]);

  const handleClick = (action: LandingTaskAction) => {
    const attribution: LandingTaskAttribution = {
      source_page: sourcePage,
      query_cluster: queryCluster,
      destination: action.destination ?? action.href,
      ui_source: action.uiSource,
    };
    trackLandingTaskCtaClick(attribution);
    if (toolSlug) {
      trackEvent('tool_training_cta_click', {
        tool_slug: toolSlug,
        destination: action.destination ?? action.href,
        placement: action.uiSource,
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 ${className}`}
    >
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <p className="mt-2 max-w-3xl text-gray-300">{description}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {actions.map((action) => (
          <Link
            key={`${action.href}-${action.uiSource}`}
            href={action.href}
            onClick={() => handleClick(action)}
            className={`rounded-lg px-5 py-3 text-center font-semibold transition-colors ${
              variantClasses[action.variant ?? 'tertiary']
            }`}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
