import { diagnosticEvents, passiveEvents } from './diagnostic-events.ts';
import { basicAllowed } from './measurement.ts';
// 统一的 GA4 事件追踪 helper
// 用法: trackEvent('copy_crosshair', { player: 's1mple' })
//
// 所有 conversion 事件应通过这个函数走，便于后续添加额外的统计/打点平台。

import { reportTrackedAction, markReported, initSiteEvents } from '@/lib/site-events';

// site_events wiring (docs/shipsite/changes/site-events/wiring.md): arm the
// single page_view reporter on route readiness, client-side only.
if (typeof window !== 'undefined') {
  initSiteEvents();
}

type LoginState = 'signed_in' | 'anonymous';

type GtagFn = {
  (command: 'event', eventName: string, params?: Record<string, unknown>): void;
  (command: 'config', measurementId: string, params?: Record<string, unknown>): void;
  (command: 'set', target: 'user_properties', params: Record<string, unknown>): void;
  (command: 'js', initializedAt: Date): void;
};

type QueuedAnalyticsEvent = [string, Record<string, unknown>];

type PlausibleFn = (
  eventName: string,
  options?: {
    props?: Record<string, string | number | boolean>;
    interactive?: boolean;
  },
) => void;

interface AnalyticsIdentity {
  userId: string | null;
  loginState: LoginState;
}

declare global {
  interface Window {
    gtag?: GtagFn;
    plausible?: PlausibleFn;
    __cs2AnalyticsQueue?: QueuedAnalyticsEvent[];
    __cs2AnalyticsIdentity?: AnalyticsIdentity;
  }
}

export type TrackEventParams = Record<string, string | number | boolean | undefined>;

export type LandingTaskAttribution = TrackEventParams & {
  source_page: string;
  query_cluster: string;
  destination: string;
  ui_source: string;
};

interface StoredLandingTaskAttribution extends LandingTaskAttribution {
  captured_at: number;
}

const LANDING_TASK_ATTRIBUTION_KEY = 'cs2_landing_task_attribution_v1';
const LANDING_TASK_ATTRIBUTION_TTL_MS = 30 * 60 * 1000;
const ATTRIBUTED_TRAINING_EVENTS = new Set([
  'start_training', 'complete_training', 'valid_training_completed',
  'next_session_cta_click', 'personal_program_task_start',
  'personal_program_run_saved', 'personal_program_retest_saved',
  'matching_retest_completed',
]);

// Plausible defines a bounce as a visit with neither a second pageview nor an
// interactive custom event. Keep this intentionally narrow: these are actions
// that show a visitor completed a meaningful task, not passive UI impressions.
const PLAUSIBLE_INTERACTIVE_EVENTS = new Set([
  'copy_command',
  'copy_crosshair',
  'start_training',
  'complete_training',
  'valid_training_completed',
  'matching_retest_completed',
  'personal_program_retest_saved',
  'warmup_step_complete',
  'warmup_complete',
  ...diagnosticEvents,
  'warmup_cta_click',
  'content_to_training_click',
  'landing_task_cta_click',
  'tool_training_cta_click',
  'tool_test_complete',
  'tool_result_copy',
  'crosshair_import',
  'crosshair_import_failed',
  'crosshair_preset',
]);

// Do not forward arbitrary event parameters to Plausible. This lets the
// cross-platform bridge keep useful product context without accepting user
// supplied text, account identifiers, URLs with query strings, or other PII.
const PLAUSIBLE_PROPERTY_KEYS = new Set([
  'command',
  'crosshair_id',
  'destination',
  'mode',
  'query_cluster',
  'routine_id', 'flow_version', 'bucket', 'step', 'offer', 'environment',
  'source_page',
  'tool_slug',
  'ui_source',
  'run_validity',
  'input_mode',
  'kind',
  'matching',
  'cross_day',
  'comparison_scope',
  // Closed enums from crosshair import. Never add the pasted code or command text.
  'format',
  'reason',
]);

const ACQUISITION_PARAM_ALIASES = {
  source: 'ui_source',
  medium: 'ui_medium',
  campaign: 'ui_campaign',
} as const;

function normalizeEventParams(params: TrackEventParams): TrackEventParams {
  const normalized = { ...params };

  // GA4 uses source/medium/campaign for acquisition reporting. Historically,
  // this app also used those names for UI placements such as "header" and
  // "result_screen", which can pollute attribution reports. Keep call sites
  // backwards-compatible while ensuring product context uses its own namespace.
  for (const [reservedName, productName] of Object.entries(ACQUISITION_PARAM_ALIASES)) {
    const value = normalized[reservedName];
    if (value !== undefined && normalized[productName] === undefined) {
      normalized[productName] = value;
    }
    delete normalized[reservedName];
  }

  return stripCrosshairSecrets(normalized);
}

// Share codes and crosshair command text are user content. Drop them even if a
// caller attaches the paste to an event by mistake.
const CROSSHAIR_SECRET = /CSGO-|cl_crosshair|cl_ironsight_|cl_fixedcrosshairgap/i;
const CURRENT_SHARE_CODE = /^CS[ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789]{30,}$/;

function stripCrosshairSecrets(params: TrackEventParams): TrackEventParams {
  const clean: TrackEventParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') {
      const compact = value.replace(/\s+/g, '');
      if (CROSSHAIR_SECRET.test(value) || CURRENT_SHARE_CODE.test(compact)) continue;
    }
    clean[key] = value;
  }
  return clean;
}

function readLandingTaskAttribution(): LandingTaskAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(LANDING_TASK_ATTRIBUTION_KEY);
    if (!raw) return null;

    const stored = JSON.parse(raw) as Partial<StoredLandingTaskAttribution>;
    const { source_page, query_cluster, destination, ui_source, captured_at } = stored;
    const isComplete =
      typeof source_page === 'string' &&
      typeof query_cluster === 'string' &&
      typeof destination === 'string' &&
      typeof ui_source === 'string' &&
      typeof captured_at === 'number';

    if (!isComplete) {
      window.sessionStorage.removeItem(LANDING_TASK_ATTRIBUTION_KEY);
      return null;
    }

    if (!Number.isFinite(captured_at) || captured_at > Date.now() || Date.now() - captured_at > LANDING_TASK_ATTRIBUTION_TTL_MS) {
      window.sessionStorage.removeItem(LANDING_TASK_ATTRIBUTION_KEY);
      return null;
    }

    return {
      source_page,
      query_cluster,
      destination,
      ui_source,
    };
  } catch {
    return null;
  }
}

function addLandingTaskAttribution(
  eventName: string,
  params: TrackEventParams,
): TrackEventParams {
  if (!ATTRIBUTED_TRAINING_EVENTS.has(eventName)) return params;

  const attribution = readLandingTaskAttribution();
  if (!attribution) return params;

  return {
    ...attribution,
    ...params,
  };
}

function trackPlausibleInteractiveEvent(eventName: string, params: TrackEventParams): void {
  if (!PLAUSIBLE_INTERACTIVE_EVENTS.has(eventName) || typeof window.plausible !== 'function') {
    return;
  }

  const props: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!PLAUSIBLE_PROPERTY_KEYS.has(key) || value === undefined) continue;

    if (typeof value === 'string') {
      const normalizedValue = value.trim();
      if (!normalizedValue || normalizedValue.length > 100) continue;
      props[key] = normalizedValue;
      continue;
    }

    props[key] = value;
  }

  try {
    markReported(props);
    window.plausible(eventName, {
      interactive: !passiveEvents.has(eventName),
      props,
    });
  } catch (err) {
    // A secondary measurement provider must never affect product interaction.
    console.warn('[analytics] plausible event failed:', err);
  }
}

export function trackEvent(eventName: string, params: TrackEventParams = {}): void {
  if (!basicAllowed()) return;

  try {
    const eventParams = normalizeEventParams(addLandingTaskAttribution(eventName, params));

    // site_events: forward the plan's key events through the single helper at
    // the moment this event happens (page_view is armed by initSiteEvents).
    reportTrackedAction(eventName, eventParams);
    // Pin the actual SPA route at event time, including queued events.
    if (diagnosticEvents.has(eventName) || eventName.startsWith('warmup_') ||
        eventName.startsWith('pointer_lock_') || eventName.endsWith('training') ||
        eventName === 'valid_training_completed') {
      eventParams.page_location = 'https://www.cs2practice.com' + window.location.pathname;
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, eventParams);
    } else {
      // Providers can mount before gtag.js has finished loading. Queue conversion
      // events so OAuth callbacks and other early lifecycle signals are not lost.
      window.__cs2AnalyticsQueue = window.__cs2AnalyticsQueue ?? [];
      window.__cs2AnalyticsQueue.push([eventName, eventParams]);
    }

    trackPlausibleInteractiveEvent(eventName, eventParams);
  } catch (err) {
    // Analytics failures must not affect the primary product interaction.
    console.warn('[analytics] event failed:', err);
  }
}

export function trackLandingTaskCtaClick(attribution: LandingTaskAttribution): void {
  if (typeof window === 'undefined') return;

  try {
    const stored: StoredLandingTaskAttribution = {
      ...attribution,
      captured_at: Date.now(),
    };
    window.sessionStorage.setItem(LANDING_TASK_ATTRIBUTION_KEY, JSON.stringify(stored));
  } catch {
    // Attribution storage is best-effort. The click event must still be sent.
  }

  trackEvent('landing_task_cta_click', attribution);
}

export function trackEventAwaitable(
  eventName: string,
  params: TrackEventParams = {},
  timeoutMs = 400,
): Promise<void> {
  if (!basicAllowed()) return Promise.resolve();

  const boundedTimeout = Math.min(500, Math.max(300, timeoutMs));
  const eventParams = normalizeEventParams(params);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      resolve();
    };
    const timerId = window.setTimeout(finish, boundedTimeout);
    const callbackParams: Record<string, unknown> = {
      ...eventParams,
      event_callback: finish,
      event_timeout: boundedTimeout,
    };

    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, callbackParams);
      } else {
        window.__cs2AnalyticsQueue = window.__cs2AnalyticsQueue ?? [];
        window.__cs2AnalyticsQueue.push([eventName, callbackParams]);
      }
    } catch (err) {
      console.warn('[analytics] awaitable gtag event failed:', err);
      finish();
    }
  });
}

export function setAnalyticsUser(userId: string | null, loginState: LoginState): void {
  if (typeof window === 'undefined') return;

  // Only a coarse login state may be shared with the measurement provider.
  if (!basicAllowed()) return;
  window.__cs2AnalyticsIdentity = { userId: null, loginState: userId ? loginState : 'anonymous' };
  try {
    window.gtag?.('set', 'user_properties', { login_state: loginState });
  } catch (err) {
    console.warn('[analytics] gtag identity update failed:', err);
  }
}
