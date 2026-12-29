import { diagnosticEvents } from './diagnostic-events.ts';
import { basicAllowed, validSource } from './measurement.ts';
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
  ...diagnosticEvents,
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
  'use',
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
    mirroring = true;
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);
  } catch {
    // Clarity is best-effort; measurement must never affect the page.
  } finally {
    mirroring = false;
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
    })
      .then((response) => {
        response.body?.cancel();
      })
      .catch(() => undefined);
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
  if (!name || !basicAllowed()) return;

  // analyticsTags are read at send time from the event's options per the
  // wiring contract (docs/shipsite/changes/site-events/wiring.md); unset
  // options report no tags.
  const analyticsTags = normalizeAnalyticsTags(options.analyticsTags);

  const path = window.location.pathname;
  const at = new Date().toISOString();
  const clean = normalizeProps(props);
  if (typeof navigator !== 'undefined' && navigator.webdriver) clean.probe = 1;
  const page = window as Window & {
    __shipsiteEvents?: { name: string; path: string; at: string }[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options: { props: SiteEventProps }) => void;
  };
  (page.__shipsiteEvents ??= []).push({ name, path, at });
  sendSiteEvent({ name, path, props: clean, occurred_at: at, analyticsTags });

  // The site's own action names already came through its vendor channels.
  // Mirror only the new measurement events; never feed an observed action back.
  if (name !== 'page_view' && !SITE_KEY_EVENTS.has(name) && process.env.NEXT_PUBLIC_BUILD_ENV === 'production') {
    try { page.gtag?.('event', name, clean); } catch { /* optional vendor */ }
    try { page.plausible?.(name, { props: clean }); } catch { /* optional vendor */ }
  }
}

// page_view props: the plan's entrance marks the one view that opens a
// visit — the referrer is empty or another host and the page was not
// reloaded — with where it came from (referrer host, utm_source) when
// present. Later routes of the same document carry no entrance props, and
// nothing is kept in the browser to measure any of it.
let firstPageViewReported = false;

function pageViewProps(): SiteEventProps {
  if (firstPageViewReported) return {};
  const props: SiteEventProps = {};
  try {
    let entrance = !document.referrer;
    if (document.referrer) {
      const url = new URL(document.referrer);
      if (url.hostname !== window.location.hostname) {
        entrance = true;
        props.referrer = url.hostname;
      }
    }
    const navigation = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navigation?.type === 'reload') entrance = false;
    if (entrance) props.entrance = true;
    const utmSource = validSource(new URLSearchParams(window.location.search).get('utm_source'));
    if (utmSource) props.utm_source = utmSource;
  } catch {
    // Measurement must never affect the page.
  }
  firstPageViewReported = true;
  return props;
}

// page_view: fires at route readiness, exactly once per committed route.
export function reportSitePageView(options: SiteEventOptions = {}): void {
  reportSiteEvent('page_view', pageViewProps(), options);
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

// One page_view per committed route, reported when the route commits. The
// shared root layout's SiteEventsReporter calls this with the router's
// pathname on mount and on every route change; the history watcher in
// initSiteEvents shares the same dedupe.
export function reportPageViewForRoute(path: string): void {
  if (typeof window === 'undefined') return;
  if (path === lastReportedPath) return;
  lastReportedPath = path;
  reportSitePageView();
}

function reportPageViewForCurrentRoute(): void {
  reportPageViewForRoute(window.location.pathname);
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
  installKeyEventTap();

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

// ---- Key-event tap ----
//
// The plan's key events already happen through the site's shared analytics
// funnel (src/lib/analytics.ts, driven by src/lib/tool-analytics.ts and the
// trackers in src/components/analytics/). Those calls go out through the
// page's analytics channels: window.gtag, GA's dataLayer queue,
// window.plausible and window.clarity. The tap observes them and forwards
// every plan key event through forwardSiteKeyEvent at the same moment it
// happens: one record per occurrence, nothing on page load, and nothing
// kept in the browser.

// Object identity survives queued GA delivery without putting a tracking
// identifier into the payload. Separate clicks always use separate objects.
const reported = new WeakSet<object>();
let mirroring = false;
export function markReported(props: object) {
  reported.add(props);
}
export function reportTrackedAction(name: string, props: SiteEventProps) {
  if (!SITE_KEY_EVENTS.has(name)) return;
  markReported(props);
  forwardSiteKeyEvent(name, props);
  if (tapInstalled) reportActionTransition(name);
}
let tapInstalled = false;
let forwarding = false;

// Match synchronous vendor fan-out by occurrence number, not by a time
// window: two successive actions on the same channel must count twice.
const deliveries = new Map<string, Map<string, number>>();

function isFirstDelivery(channel: string, name: string): boolean {
  if (!deliveries.size) queueMicrotask(() => deliveries.clear());
  const counts = deliveries.get(name) ?? new Map<string, number>();
  deliveries.set(name, counts);
  const previousMax = Math.max(0, ...counts.values());
  const ordinal = (counts.get(channel) ?? 0) + 1;
  counts.set(channel, ordinal);
  return ordinal > previousMax;
}

// This site's training and test flows expose action signals, not ToolFrame
// state. Translate the signals rather than listening for our own output names.
let attemptId: string | undefined;
let started = false;
let completed = false;
function attemptProps(): SiteEventProps {
  attemptId ??= Array.from(crypto.getRandomValues(new Uint8Array(8)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  return { attempt_id: attemptId };
}

function reportActionTransition(name: string): void {
  switch (name) {
    case 'start_training':
    case 'tool_test_start':
      reportSiteEvent('task_start', { ...attemptProps(), ...(started ? { retry: true } : {}) });
      started = true;
      completed = false;
      break;
    case 'complete_training':
    case 'valid_training_completed':
    case 'tool_test_complete':
      if (!completed) {
        completed = true;
        reportSiteEvent('task_complete', attemptProps());
      }
      break;
    case 'crosshair_import_failed':
      reportSiteEvent('task_error', { ...attemptProps(), reason: 'import_failed' });
      break;
  }
}

function toEventProps(value: unknown): SiteEventProps {
  const props: SiteEventProps = {};
  if (value === null || typeof value !== 'object') return props;
  for (const [key, prop] of Object.entries(value as Record<string, unknown>)) {
    if (typeof prop === 'string' || typeof prop === 'number' || typeof prop === 'boolean') {
      props[key] = prop;
    }
  }
  return props;
}

function forwardTappedEvent(channel: string, name: unknown, props: unknown): void {
  if (forwarding || typeof name !== 'string' || !SITE_KEY_EVENTS.has(name)) return;
  if (mirroring || (props && typeof props === 'object' && reported.has(props))) return;
  if (!isFirstDelivery(channel, name)) return;
  forwarding = true;
  try {
    forwardSiteKeyEvent(name, toEventProps(props));
    reportActionTransition(name);
  } catch {
    // Measurement must never affect the page.
  } finally {
    forwarding = false;
  }
}

type TappedFunction = ((...args: unknown[]) => unknown) & { __shipsiteTap?: true };

const tappedFunctions = new WeakSet<TappedFunction>();

function wrapFunction(fn: unknown, onTap: (args: unknown[]) => void): unknown {
  if (typeof fn !== 'function') return fn;
  const existing = fn as TappedFunction;
  if (tappedFunctions.has(existing)) return existing;
  // Vendor bootstraps keep queues and flags on the function itself. Observe
  // calls without hiding those properties from the asynchronously loaded tag.
  const wrapped = new Proxy(existing, {
    apply(target, receiver, args) {
      try {
        onTap(args);
      } catch {
        // The tap only observes; the platform's own call always runs.
      }
      return Reflect.apply(target, receiver, args);
    },
  });
  tappedFunctions.add(wrapped);
  return wrapped;
}

function watchCallArgs(channel: 'gtag' | 'plausible' | 'clarity', args: unknown[]): void {
  // gtag('event', name, params) and plausible(name, { props }) carry the
  // funnel's names and props; clarity('event', name) carries the name only.
  if (channel === 'plausible') {
    if (typeof args[0] === 'string') {
      const options = args[1];
      const props =
        options !== null && typeof options === 'object'
          ? (options as { props?: unknown }).props
          : undefined;
      forwardTappedEvent(channel, args[0], props);
    }
    return;
  }
  if (args[0] === 'event' && typeof args[1] === 'string') {
    forwardTappedEvent(channel, args[1], channel === 'gtag' ? args[2] : {});
  }
}

function watchGlobalFunction(key: 'gtag' | 'plausible' | 'clarity'): void {
  const scope = window as unknown as Record<string, unknown>;
  let current: unknown;
  try {
    current = scope[key];
    const adopt = (value: unknown): unknown =>
      wrapFunction(value, (args) => watchCallArgs(key, args));
    Object.defineProperty(scope, key, {
      configurable: true,
      get: () => current,
      set: (next: unknown) => {
        current = adopt(next);
      },
    });
    current = adopt(current);
  } catch {
    // A global that cannot be redefined stays untouched; the dataLayer tap
    // still observes gtag traffic.
  }
}

// gtag() queues its commands through window.dataLayer, so wrapping that
// queue observes GA traffic even when window.gtag itself cannot be tapped.
// A queued command is the call's arguments object: ['event', name, params].
function inspectDataLayerEntry(item: unknown): void {
  if (item === null || typeof item !== 'object') return;
  const entry = item as { 0?: unknown; 1?: unknown; 2?: unknown };
  if (entry[0] === 'event' && typeof entry[1] === 'string') {
    forwardTappedEvent('dataLayer', entry[1], entry[2]);
  }
}

function watchDataLayer(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  const queue = value as unknown[];
  const existing = queue.push as unknown as
    | (TappedFunction & ((...items: unknown[]) => number))
    | undefined;
  if (typeof existing !== 'function' || existing.__shipsiteTap) return queue;
  const wrappedPush = function (this: unknown[], ...items: unknown[]): number {
    for (const item of items) {
      try {
        inspectDataLayerEntry(item);
      } catch {
        // The tap only observes; the platform's own push always runs.
      }
    }
    return existing.apply(this, items);
  } as TappedFunction & ((...items: unknown[]) => number);
  wrappedPush.__shipsiteTap = true;
  queue.push = wrappedPush;
  return queue;
}

function watchDataLayerGlobal(): void {
  const scope = window as unknown as Record<string, unknown>;
  let current: unknown;
  try {
    current = scope.dataLayer;
    Object.defineProperty(scope, 'dataLayer', {
      configurable: true,
      get: () => current,
      set: (next: unknown) => {
        current = watchDataLayer(next);
      },
    });
    current = watchDataLayer(current);
  } catch {
    // Leave an unconfigurable queue untouched.
  }
}

// Arm the tap once per page load from the root layout's SiteEventsReporter.
// Installing it reports nothing on its own.
export function installKeyEventTap(): void {
  if (tapInstalled || typeof window === 'undefined') return;
  tapInstalled = true;
  watchGlobalFunction('gtag');
  watchGlobalFunction('plausible');
  watchGlobalFunction('clarity');
  watchDataLayerGlobal();
}
