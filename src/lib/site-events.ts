// site_events — the site's own measurement record.
//
// ONE helper reports every event to POST /api/_site/events at the exact
// moment it happens: no queue, no buffering, no bulk send on page load.
// The server mints the record id ("evt_" + 16 hex) and stores rows in the
// shipsite_events D1 table (binding `DB`); the client only reports what
// happened. Wiring lives in docs/shipsite/changes/site-events/wiring.md.

const SITE_EVENTS_ENDPOINT = '/api/_site/events';

const MAX_ANALYTICS_TAGS = 10;

// Microsoft Clarity mirrors every recorded event so the owner can open its
// recordings filtered to one funnel step (Studio's data view). The page may
// not load Clarity at all, so the calls stay optional.
type ClarityFn = {
  (command: 'event', name: string): void;
  (command: 'set', key: string, value: string): void;
};

declare global {
  interface Window {
    clarity?: ClarityFn;
  }
}

export type SiteEventProps = Record<string, string | number | boolean | undefined>;

export interface SiteEventOptions {
  /** Optional plan tags carried with this event, e.g. section or campaign tags. */
  analyticsTags?: string[];
}

interface SiteEventPayload {
  name: string;
  path: string;
  props: SiteEventProps;
  occurred_at: string;
  analyticsTags: string[];
}

// Key events from the measurement plan's "Events" list. Names follow the
// site's existing curated conversion/interactive events (PLAUSIBLE_INTERACTIVE_EVENTS
// and ATTRIBUTED_TRAINING_EVENTS in src/lib/analytics.ts) plus the tool funnel
// start. Keep in sync with the plan; forwardSiteKeyEvent ignores anything
// outside this set.
export const SITE_KEY_EVENTS: ReadonlySet<string> = new Set([
  'landing_task_cta_click',
  'content_to_training_click',
  'warmup_cta_click',
  'next_session_cta_click',
  'tool_training_cta_click',
  'start_training',
  'complete_training',
  'valid_training_completed',
  'warmup_step_complete',
  'warmup_complete',
  'personal_program_task_start',
  'personal_program_run_saved',
  'personal_program_retest_saved',
  'matching_retest_completed',
  'tool_test_start',
  'tool_test_complete',
  'tool_result_copy',
  'copy_command',
  'copy_crosshair',
  'crosshair_import',
  'crosshair_import_failed',
  'crosshair_preset',
]);

function normalizeAnalyticsTags(analyticsTags: unknown): string[] {
  if (!Array.isArray(analyticsTags)) return [];
  return analyticsTags
    .filter((tag): tag is string => typeof tag === 'string')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
    .slice(0, MAX_ANALYTICS_TAGS);
}

function normalizeProps(props: SiteEventProps | undefined): SiteEventProps {
  const clean: SiteEventProps = {};
  if (!props) return clean;
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined) continue;
    clean[key] = value;
  }
  return clean;
}

// Every recorded event is mirrored to Clarity at the moment its record is
// sent: the event name tags the recording, and funnel_step lets the owner's
// data view open recordings filtered to one step. The calls stay literal and
// optional so they are findable in the live scripts and safe when the page
// loads no Clarity.
function reportEventToClarity(name: string): void {
  try {
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);
  } catch {
    // Clarity is best-effort; measurement must never affect the page.
  }
}

// The single send path: one request per event, fired immediately. sendBeacon
// survives page unload; fetch keepalive is the fallback. Failures are
// swallowed so measurement can never affect the page.
function sendSiteEvent(payload: SiteEventPayload): void {
  if (typeof window === 'undefined') return;

  let body: string;
  try {
    body = JSON.stringify(payload);
  } catch {
    return;
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(SITE_EVENTS_ENDPOINT, blob)) {
        reportEventToClarity(payload.name);
        return;
      }
    }
  } catch {
    // sendBeacon unavailable or rejected; fall through to fetch.
  }

  try {
    fetch(SITE_EVENTS_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
    reportEventToClarity(payload.name);
  } catch {
    // Best effort only.
  }
}

// Report one site event at the moment it happens.
export function reportSiteEvent(
  name: string,
  props: SiteEventProps = {},
  options: SiteEventOptions = {},
): void {
  if (typeof window === 'undefined') return;
  if (!name) return;

  const analyticsTags = normalizeAnalyticsTags(options.analyticsTags);

  sendSiteEvent({
    name,
    path: window.location.pathname,
    props: normalizeProps(props),
    occurred_at: new Date().toISOString(),
    analyticsTags,
  });
}

// page_view: fires at route readiness, exactly once per committed route.
export function reportSitePageView(options: SiteEventOptions = {}): void {
  reportSiteEvent('page_view', {}, options);
}

// Forward a curated key event from the shared tracking funnel at its moment
// of occurrence. Anything outside SITE_KEY_EVENTS is ignored so the
// site_events record stays to the plan's key event list.
export function forwardSiteKeyEvent(
  eventName: string,
  props: SiteEventProps = {},
  options: SiteEventOptions = {},
): void {
  if (!SITE_KEY_EVENTS.has(eventName)) return;
  reportSiteEvent(eventName, props, options);
}

let initialized = false;
let lastReportedPath: string | null = null;

function reportPageViewForCurrentRoute(): void {
  const path = window.location.pathname;
  if (path === lastReportedPath) return;
  lastReportedPath = path;
  reportSitePageView();
}

function watchClientNavigations(): void {
  const history = window.history;
  const originalPushState = history.pushState.bind(history);
  const originalReplaceState = history.replaceState.bind(history);

  // Next.js App Router commits client routes through the History API; every
  // commit is a route-ready moment and reports exactly one page_view.
  history.pushState = (...args: Parameters<History['pushState']>) => {
    originalPushState(...args);
    reportPageViewForCurrentRoute();
  };
  history.replaceState = (...args: Parameters<History['replaceState']>) => {
    originalReplaceState(...args);
    reportPageViewForCurrentRoute();
  };
  window.addEventListener('popstate', reportPageViewForCurrentRoute);
}

// Arm page_view reporting on route readiness. Call once from client code
// (guarded by `typeof window`); never from a server render.
export function initSiteEvents(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // First route readiness: one tick after the client bundle is live so the
  // router has committed the initial route. A single page_view — not a batch.
  const reportInitialRoute = (): void => {
    reportPageViewForCurrentRoute();
  };
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(reportInitialRoute);
  } else {
    window.setTimeout(reportInitialRoute, 0);
  }

  watchClientNavigations();
}
