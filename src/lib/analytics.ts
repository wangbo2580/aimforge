// 统一的 GA4 事件追踪 helper
// 用法: trackEvent('copy_crosshair', { player: 's1mple' })
//
// 所有 conversion 事件应通过这个函数走，便于后续添加额外的统计/打点平台。

type LoginState = 'signed_in' | 'anonymous';

type GtagFn = {
  (command: 'event', eventName: string, params?: Record<string, unknown>): void;
  (command: 'config', measurementId: string, params?: Record<string, unknown>): void;
  (command: 'set', target: 'user_properties', params: Record<string, unknown>): void;
  (command: 'js', initializedAt: Date): void;
};

type QueuedAnalyticsEvent = [string, Record<string, unknown>];

interface AnalyticsIdentity {
  userId: string | null;
  loginState: LoginState;
}

declare global {
  interface Window {
    gtag?: GtagFn;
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
const ATTRIBUTED_TRAINING_EVENTS = new Set(['start_training', 'complete_training']);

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

  return normalized;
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

    if (Date.now() - captured_at > LANDING_TASK_ATTRIBUTION_TTL_MS) {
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

export function trackEvent(eventName: string, params: TrackEventParams = {}): void {
  if (typeof window === 'undefined') return;

  try {
    const eventParams = normalizeEventParams(addLandingTaskAttribution(eventName, params));
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, eventParams);
      return;
    }

    // Providers can mount before gtag.js has finished loading. Queue conversion
    // events so OAuth callbacks and other early lifecycle signals are not lost.
    window.__cs2AnalyticsQueue = window.__cs2AnalyticsQueue ?? [];
    window.__cs2AnalyticsQueue.push([eventName, eventParams]);
  } catch (err) {
    // GA 失败不能影响主逻辑
    console.warn('[analytics] gtag event failed:', err);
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
  if (typeof window === 'undefined') return Promise.resolve();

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

  const identity = { userId, loginState } satisfies AnalyticsIdentity;
  window.__cs2AnalyticsIdentity = identity;

  try {
    if (typeof window.gtag !== 'function') return;
    window.gtag('set', 'user_properties', { login_state: loginState });

    const measurementId = process.env.NEXT_PUBLIC_GA_ID;
    if (measurementId) {
      window.gtag('config', measurementId, {
        user_id: userId,
        send_page_view: false,
      });
    }
  } catch (err) {
    console.warn('[analytics] gtag identity update failed:', err);
  }
}
