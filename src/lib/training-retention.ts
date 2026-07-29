import { trackEvent } from '@/lib/analytics';
import type { BaselineRun } from '@/lib/baseline';
import { getCommunityAttributionParams } from '@/lib/community-attribution';
import { summarizeTrainingDays } from '@/lib/training-days';

const RECENT_RUN_WINDOW_MS = 15 * 60 * 1000;
const VALID_USER_ID = /^[A-Za-z0-9_-]{8,128}$/;
const PAGE_EVENTS = new Set<string>();

interface TrainingDayMilestoneInput {
  userId: string;
  runs: BaselineRun[];
  source: string;
}

function claimEvent(key: string): 'browser' | 'page' | null {
  if (PAGE_EVENTS.has(key)) return null;

  let scope: 'browser' | 'page' = 'page';
  try {
    const storageKey = `cs2practice:retention-event:v1:${key}`;
    if (window.localStorage.getItem(storageKey)) return null;
    window.localStorage.setItem(storageKey, String(Date.now()));
    scope = 'browser';
  } catch {
    // The in-memory guard still prevents duplicate events on this page.
  }

  PAGE_EVENTS.add(key);
  return scope;
}

export function trackTrainingDayMilestones({
  userId,
  runs,
  source,
}: TrainingDayMilestoneInput): boolean {
  if (typeof window === 'undefined' || !VALID_USER_ID.test(userId)) return false;

  const summary = summarizeTrainingDays(runs);
  if (
    summary.dayCount < 2
    || !summary.latestDayKey
    || !summary.latestTimestamp
    || Date.now() - summary.latestTimestamp > RECENT_RUN_WINDOW_MS
    || summary.latestTimestamp > Date.now() + 5 * 60 * 1000
  ) {
    return false;
  }

  const eventParams = {
    source,
    training_day_number: summary.dayCount,
    days_since_first_training: summary.daysSinceFirst,
    days_since_previous_training: summary.daysSincePrevious ?? 0,
    ...getCommunityAttributionParams(),
  };
  let tracked = false;

  const returningScope = claimEvent(`${userId}:returning:${summary.latestDayKey}`);
  if (returningScope) {
    trackEvent('returning_training_user', {
      ...eventParams,
      dedupe_scope: returningScope,
    });
    tracked = true;
  }

  if (summary.dayCount === 2) {
    const secondDayScope = claimEvent(`${userId}:second-day`);
    if (secondDayScope) {
      trackEvent('second_training_day', {
        ...eventParams,
        dedupe_scope: secondDayScope,
      });
      tracked = true;
    }
  }

  return tracked;
}
