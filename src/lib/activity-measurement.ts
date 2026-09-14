// Browser-local observed cohorts, not account-level retention rates.
export interface ActivityStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
const DAY_MS = 86_400_000;
function dayNumber(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return null;
  return timestamp / DAY_MS;
}
export function observeActivity(storage: ActivityStorage, kind: 'visit' | 'training', now = Date.now()) {
  if (!Number.isFinite(now) || now <= 0 || !Number.isFinite(new Date(now).getTime())) return [];
  const today = new Date(now).toISOString().slice(0, 10);
  const day = dayNumber(today)!;
  try {
    const key = `cs2practice:${kind}-observation:v2`;
    const raw = storage.getItem(key);
    let state: { first: string; last: string; days: number } | null = null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const first = dayNumber(parsed?.first);
        const last = dayNumber(parsed?.last);
        if (first !== null && last !== null && first <= last && last <= day
          && Number.isSafeInteger(parsed.days) && parsed.days >= 1 && parsed.days <= last - first + 1) state = parsed;
      } catch { /* Corrupt state starts a new observed cohort. */ }
    }
    if (state?.last === today) return [];
    const first = state?.first ?? today;
    const days = (state?.days ?? 0) + 1;
    storage.setItem(key, JSON.stringify({ first, last: today, days }));
    return [{
      name: kind === 'training' ? 'training_day_completed_v2' : 'visit_day_observed_v2',
      params: {
        measurement_version: 'activity_v2', cohort_start: first,
        days_since_cohort_start: day - dayNumber(first)!, observed_day_number: days,
        cohort_scope: 'browser_since_measurement_v2', day_basis: 'utc',
      },
    }];
  } catch { return []; }
}
export function trainingOutcomeEvent(validity: string | undefined): string {
  return validity === 'incomplete' ? 'training_incomplete' : 'complete_training';
}
