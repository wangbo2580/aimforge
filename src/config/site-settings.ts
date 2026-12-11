// The site's own settings — the one place this site keeps the ids the
// platform's site config would otherwise carry. Shipsite manages no
// lib/site-config.json for this site, so the ids are written once here and
// every module loads them from this file instead of a platform-managed file.

// analyticsTags: the measurement plan's key events (read_plan(
// "owner-accounts.md"), "Events") plus page_view. They are stamped onto
// every shipsite_events row so the owner's data view can segment the record.
// Written exactly once, below; import them, never restate them.
export const analyticsTags: readonly string[] = [
  'page_view',
  'task_start',
  'task_complete',
  'task_error',
  'export',
  'tool_job',
  'paywall_shown',
  'cta_click',
  'checkout_started',
  'checkout_completed',
  'purchase',
  'refund',
];

// Typed loader other modules import to read the tags from settings (the
// site-events helper loads them here); the ids stay written exactly once,
// in the array above. Never restate them elsewhere.
export function getAnalyticsTags(): readonly string[] {
  return analyticsTags;
}
