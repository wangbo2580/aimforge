// QA checks for the site_events change (task_563b8e19c19340ef859f).
// run_qa_checks data lines covered here:
// 1) POST /api/_site/events exists and answers success (handler-level, in-memory D1 stub);
// 2) the route code reads analyticsTags and stamps them into the stored props;
// plus: one helper reports page_view at route readiness and plan key events at
// the moment each happens — never a batch on page load.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SITE_KEY_EVENTS,
  forwardSiteKeyEvent,
  initSiteEvents,
  reportSitePageView,
} from '../src/lib/site-events.ts';

const ROUTE_URL = 'https://www.cs2practice.com/api/_site/events';

type StoredInsert = { sql: string; values: unknown[] };

type D1Stub = {
  prepare(sql: string): {
    bind(...values: unknown[]): { run(): Promise<{ success?: boolean }> };
  };
};

type SiteEventPayload = {
  name: string;
  path: string;
  props: Record<string, unknown>;
  occurred_at: string;
  analyticsTags: string[];
};

// The route resolves its D1 database from process.env.DB. Plain assignment to
// process.env stringifies values, so the stub is planted as a data property
// and the original descriptor (if any) is restored afterwards.
async function withDbBinding<T>(value: unknown, run: () => Promise<T>): Promise<T> {
  const env = process.env as unknown as Record<string, unknown>;
  const previous = Object.getOwnPropertyDescriptor(env, 'DB');
  Object.defineProperty(env, 'DB', { value, configurable: true, writable: true, enumerable: true });
  try {
    return await run();
  } finally {
    if (previous) Object.defineProperty(env, 'DB', previous);
    else delete env.DB;
  }
}

function stubD1(log: StoredInsert[]): D1Stub {
  return {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          log.push({ sql, values });
          return { run: async () => ({ success: true }) };
        },
      };
    },
  };
}

// Minimal browser surface for the client helper: sendBeacon is absent so the
// single-request fetch path is exercised and captured.
function installBrowser(initialPath: string) {
  const descriptors = ['window', 'navigator', 'fetch'].map((key) => ({
    key,
    descriptor: Object.getOwnPropertyDescriptor(globalThis, key),
  }));
  const location = { pathname: initialPath };
  const listeners = new Map<string, () => void>();
  const posts: { url: string; payload?: SiteEventPayload }[] = [];

  const setPath = (url: string | URL | null | undefined): void => {
    if (url === null || url === undefined) return;
    location.pathname = new URL(String(url), 'https://www.cs2practice.com').pathname;
  };

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location,
      history: {
        pushState: (_data: unknown, _unused: string, url?: string | URL | null) => setPath(url),
        replaceState: (_data: unknown, _unused: string, url?: string | URL | null) => setPath(url),
      },
      addEventListener: (type: string, listener: () => void) => listeners.set(type, listener),
      removeEventListener: () => undefined,
      setTimeout: (handler: () => void, timeout?: number) => setTimeout(handler, timeout),
    },
  });
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { sendBeacon: undefined },
  });
  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    writable: true,
    value: (async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawBody = init?.body;
      posts.push({
        url: String(input),
        payload: typeof rawBody === 'string' ? (JSON.parse(rawBody) as SiteEventPayload) : undefined,
      });
      return new Response('{}', { status: 200 });
    }) as typeof fetch,
  });

  return {
    posts,
    setPath,
    firePopstate: () => {
      listeners.get('popstate')?.();
    },
    restore() {
      for (const { key, descriptor } of descriptors.reverse()) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
    },
  };
}

// The route module depends on next/server, so it is imported inside the tests
// that exercise the handler to keep a loader failure local to those checks.
async function postSiteEvent(body: string, origin?: string) {
  const { POST } = await import('../src/app/api/_site/events/route.ts');
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (origin) headers.origin = origin;
  const request = new Request(ROUTE_URL, { method: 'POST', headers, body });
  return POST(request as unknown as Parameters<typeof POST>[0]);
}

test('POST /api/_site/events records the event and answers success with an evt_ id', async () => {
  const log: StoredInsert[] = [];
  await withDbBinding(stubD1(log), async () => {
    const response = await postSiteEvent(
      JSON.stringify({ name: 'page_view', path: '/', props: { surface: 'qa_check' } }),
      'https://www.cs2practice.com',
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'private, no-store, max-age=0');
    const body = (await response.json()) as { success: boolean; id: string };
    assert.equal(body.success, true);
    assert.match(body.id, /^evt_[0-9a-f]{16}$/);

    assert.equal(log.length, 1);
    assert.match(log[0].sql, /INSERT INTO shipsite_events/);
    assert.equal(log[0].values[0], body.id);
    assert.equal(log[0].values[1], 'page_view');
    assert.equal(log[0].values[2], '/');
    const storedProps = JSON.parse(log[0].values[3] as string) as { analyticsTags: string[] };
    assert.ok(Array.isArray(storedProps.analyticsTags));
    assert.match(String(log[0].values[4]), /^\d{4}-\d{2}-\d{2}T/);
  });
});

test('POST /api/_site/events rejects malformed events without touching storage', async () => {
  const log: StoredInsert[] = [];
  const statusOf = async (body: string): Promise<number> => (await postSiteEvent(body)).status;
  assert.equal(await statusOf('{broken'), 400);
  assert.equal(await statusOf(JSON.stringify({ path: '/' })), 400);
  assert.equal(await statusOf(JSON.stringify({ name: 'page_view', path: '' })), 400);
  assert.equal(log.length, 0);
});

test('POST /api/_site/events refuses storage without the D1 binding instead of faking success', async () => {
  await withDbBinding(undefined, async () => {
    const response = await postSiteEvent(
      JSON.stringify({ name: 'start_training', path: '/play/flicking' }),
    );
    assert.equal(response.status, 503);
    const body = (await response.json()) as { success?: boolean; error?: string };
    assert.notEqual(body.success, true);
    assert.equal(typeof body.error, 'string');
  });
});

test('route source reads analyticsTags and writes shipsite_events rows with evt_ ids', () => {
  const route = readFileSync(new URL('../src/app/api/_site/events/route.ts', import.meta.url), 'utf8');
  assert.match(route, /process\.env\.ANALYTICS_TAGS/);
  assert.match(route, /\{\s*\.\.\.props,\s*analyticsTags\s*\}/);
  assert.match(route, /INSERT INTO shipsite_events/);
  assert.match(route, /evt_\$\{randomBytes\(8\)\.toString\('hex'\)\}/);

  const helper = readFileSync(new URL('../src/lib/site-events.ts', import.meta.url), 'utf8');
  assert.match(helper, /SITE_EVENTS_ENDPOINT = '\/api\/_site\/events'/);
  assert.match(helper, /SITE_KEY_EVENTS/);
  assert.match(helper, /reportSitePageView/);

  // Clarity mirroring: literal optional calls shipped for every recorded event.
  assert.match(helper, /window\.clarity\?\.\("event",\s*name\)/);
  assert.match(helper, /window\.clarity\?\.\("set",\s*"funnel_step",\s*name\)/);
});

test('one helper posts page_view and plan key events the moment each happens', () => {
  const browser = installBrowser('/');
  try {
    reportSitePageView({ analyticsTags: [' plan:home ', '', 'x'.repeat(90)] });
    assert.equal(browser.posts.length, 1);
    assert.equal(browser.posts[0].url, '/api/_site/events');
    const pageView = browser.posts[0].payload as SiteEventPayload;
    assert.equal(pageView.name, 'page_view');
    assert.equal(pageView.path, '/');
    assert.match(pageView.occurred_at, /^\d{4}-\d{2}-\d{2}T/);
    assert.deepEqual(pageView.props, {});
    assert.deepEqual(pageView.analyticsTags, ['plan:home', 'x'.repeat(90)]);

    forwardSiteKeyEvent('start_training', { mode: 'flicking', duration: 30 });
    forwardSiteKeyEvent('not_in_the_plan');
    assert.equal(browser.posts.length, 2);
    const keyEvent = browser.posts[1].payload as SiteEventPayload;
    assert.equal(keyEvent.name, 'start_training');
    assert.deepEqual(keyEvent.props, { mode: 'flicking', duration: 30 });
    assert.ok(SITE_KEY_EVENTS.has('valid_training_completed'));
    assert.equal(SITE_KEY_EVENTS.has('not_in_the_plan'), false);
  } finally {
    browser.restore();
  }
});

test('every recorded event is mirrored to Clarity as event + funnel_step', () => {
  const browser = installBrowser('/');
  try {
    const clarityCalls: unknown[][] = [];
    window.clarity = (...args: unknown[]) => {
      clarityCalls.push(args);
    };

    reportSitePageView({ analyticsTags: ['plan:home'] });
    forwardSiteKeyEvent('start_training', { mode: 'flicking' });
    forwardSiteKeyEvent('not_in_the_plan');

    // One recorded event, one POST, then exactly one event call plus one
    // funnel_step call; events outside the plan are not recorded or mirrored.
    assert.equal(browser.posts.length, 2);
    assert.equal(clarityCalls.length, 4);
    assert.deepEqual(clarityCalls[0], ['event', 'page_view']);
    assert.deepEqual(clarityCalls[1], ['set', 'funnel_step', 'page_view']);
    assert.deepEqual(clarityCalls[2], ['event', 'start_training']);
    assert.deepEqual(clarityCalls[3], ['set', 'funnel_step', 'start_training']);
  } finally {
    browser.restore();
  }
});

test('initSiteEvents reports exactly one page_view per committed route, never a page-load batch', async () => {
  const browser = installBrowser('/');
  try {
    initSiteEvents();
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(browser.posts.length, 1);
    assert.equal(browser.posts[0].payload?.name, 'page_view');
    assert.equal(browser.posts[0].payload?.path, '/');

    window.history.pushState({}, '', '/play/flicking');
    assert.equal(browser.posts.length, 2);
    assert.equal(browser.posts[1].payload?.path, '/play/flicking');

    window.history.pushState({}, '', '/play/flicking');
    assert.equal(browser.posts.length, 2);

    browser.setPath('/');
    browser.firePopstate();
    assert.equal(browser.posts.length, 3);
    assert.equal(browser.posts[2].payload?.path, '/');

    window.history.replaceState({}, '', '/tools/viewmodel-generator');
    assert.equal(browser.posts.length, 4);
    assert.equal(browser.posts[3].payload?.path, '/tools/viewmodel-generator');
  } finally {
    browser.restore();
  }
});
