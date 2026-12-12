// Site measurement ledger: POST /api/_site/events.
//
// One row per reported event in the site's D1 table `shipsite_events`
// (Worker binding): id "evt_" + 16 lowercase hex, name, path, props JSON and
// occurred_at (the server's ISO-8601 time). The handler speaks plain
// Request/Response so tests/site-events.test.ts can exercise it directly
// under `node --experimental-strip-types`.

import { randomBytes } from 'node:crypto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_REQUEST_BYTES = 16_000;
const MAX_NAME_LENGTH = 80;
const MAX_PATH_LENGTH = 512;
const MAX_PROPS_LENGTH = 4_096;
const MAX_ANALYTICS_TAGS = 10;

interface D1PreparedStatement {
  bind(...values: unknown[]): { run(): Promise<{ success?: boolean }> };
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

function isD1Binding(value: unknown): value is D1Database {
  return value !== null && typeof value === 'object' &&
    'prepare' in value && typeof value.prepare === 'function' &&
    'batch' in value && typeof value.batch === 'function';
}

// Plan contract: an event name matches ^[a-z][a-z0-9_]{1,39}$.
const EVENT_NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;

// The paid funnel's rows (purchase, refund, checkout_started,
// checkout_completed) are written only by the site's own server code with
// "evs_" ids, never by the page. The route refuses these names with a 400
// and stores nothing.
const WORKER_ONLY_EVENT_NAMES: ReadonlySet<string> = new Set([
  'purchase',
  'refund',
  'checkout_started',
  'checkout_completed',
]);

function noStoreJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'private, no-store, max-age=0',
      'x-robots-tag': 'noindex, nofollow, noarchive',
    },
  });
}

async function eventDatabase(): Promise<D1Database | null> {
  // workerd supplies this module at request time, not during the Next.js build.
  const moduleName = 'cloudflare:workers';
  try {
    const { env } = await import(/* webpackIgnore: true */ moduleName) as {
      env: Record<string, unknown>;
    };
    if (isD1Binding(env.DB)) return env.DB;
    const databases = Object.values(env).filter(isD1Binding);
    // Keep a site's existing binding name, but never guess between databases.
    return databases.length === 1 ? databases[0] : null;
  } catch {
    return null;
  }
}

// analyticsTags segment the stored rows for the owner's data view. The
// ANALYTICS_TAGS environment variable carries them as a comma-separated
// list, so operations can re-tag stored events without a code change;
// entries are trimmed, empties dropped and the list capped like the
// client helper's.
function eventAnalyticsTags(): string[] {
  const raw = process.env.ANALYTICS_TAGS;
  if (typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
    .slice(0, MAX_ANALYTICS_TAGS);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      return noStoreJson({ error: 'Event payload is too large' }, 413);
    }

    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) {
      return noStoreJson({ error: 'Invalid origin' }, 403);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return noStoreJson({ error: 'Invalid JSON' }, 400);
    }

    const input = asRecord(body);
    const name = typeof input?.name === 'string' ? input.name.trim() : '';
    const path = typeof input?.path === 'string' ? input.path.trim() : '';
    const props = asRecord(input?.props) ?? {};

    if (!name || name.length > MAX_NAME_LENGTH || !path || path.length > MAX_PATH_LENGTH) {
      return noStoreJson({ error: 'Invalid event' }, 400);
    }

    if (!EVENT_NAME_PATTERN.test(name)) {
      return noStoreJson({ error: 'Invalid event name' }, 400);
    }

    // A payment the page reported is no payment; these rows are written by
    // the site's own server code only.
    if (WORKER_ONLY_EVENT_NAMES.has(name)) {
      return noStoreJson({ error: 'Event name is not accepted here' }, 400);
    }

    const analyticsTags = eventAnalyticsTags();
    const propsJson = JSON.stringify({ ...props, analyticsTags });
    if (propsJson.length > MAX_PROPS_LENGTH) {
      return noStoreJson({ error: 'Event props are too large' }, 413);
    }

    const db = await eventDatabase();
    if (!db) {
      console.error('Site events DB binding is missing.');
      return noStoreJson({ error: 'Event storage is unavailable' }, 503);
    }

    const id = `evt_${randomBytes(8).toString('hex')}`;
    const occurredAt = new Date().toISOString();

    try {
      await db
        .prepare(
          'INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)',
        )
        .bind(id, name, path, propsJson, occurredAt)
        .run();
    } catch (error) {
      console.error('Site event persistence error:', error);
      return noStoreJson({ error: 'Event could not be saved' }, 503);
    }

    // The created event object comes back so the caller can reference the
    // stored record: id and occurred_at are minted server-side, and props
    // is exactly the stored JSON (input props plus analyticsTags).
    return noStoreJson({
      success: true,
      id,
      event: {
        id,
        name,
        path,
        props: JSON.parse(propsJson) as Record<string, unknown>,
        occurred_at: occurredAt,
      },
    });
  } catch (error) {
    console.error('Site events API error:', error);
    return noStoreJson({ error: 'Internal server error' }, 500);
  }
}
