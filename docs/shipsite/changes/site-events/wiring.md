# site_events wiring

How the site reports its measurement to `POST /api/_site/events` (Shipsite
site_events). One helper, `src/lib/site-events.ts`, is the only reporting
path: every event is sent at the exact moment it happens — no queue, no
batching, no send on page load.

## Backend (sibling task in this change)

- Route: `POST /api/_site/events` on the site Worker.
- Storage: D1 table `shipsite_events` (binding `DB`), created by a migration
  under `migrations/` and applied to preview and production.
- Record: `id` = `evt_` + 16 hex minted server-side, plus `name`, `path`,
  `props`, `occurred_at`. The client never sends an `id`.

## Helper contract

- `reportSiteEvent(name, props?, options?)` — POSTs one JSON body
  `{ name, path, props, occurred_at, analyticsTags }`. `path` is
  `location.pathname` (query string dropped), `occurred_at` is ISO UTC, and
  `analyticsTags` is the normalized `options.analyticsTags` list (trimmed,
  max 10). `sendBeacon` first, `fetch keepalive` fallback; failures are
  swallowed so measurement can never affect the page.
- `reportSitePageView(options?)` — shorthand for the `page_view` event.
- `forwardSiteKeyEvent(name, props?, options?)` — no-op unless `name` is in
  `SITE_KEY_EVENTS`, the plan's key event list (currently the union of the
  site's curated conversion/interactive events in `src/lib/analytics.ts` plus
  the tool funnel start; keep in sync with the plan's "Events" section).
- `initSiteEvents()` — arms `page_view` on route readiness. Client-only;
  call once, guarded by `typeof window`.

## Wiring

Single integration point: `src/lib/analytics.ts`, which every tracking call
site (including `src/lib/tool-analytics.ts`) already flows through.

1. Import and arm route-readiness reporting (module scope):

```ts
import { forwardSiteKeyEvent, initSiteEvents } from '@/lib/site-events';

if (typeof window !== 'undefined') {
  initSiteEvents();
}
```

2. Inside `trackEvent`, right after `eventParams` is built, forward the
plan's key events at their exact moment:

```ts
forwardSiteKeyEvent(eventName, eventParams);
```

That is the whole wiring: `page_view` fires once per committed route (first
readiness plus each client navigation, deduped per path), and each key event
fires its own request at the moment the action happens. No component or
layout changes; existing pages render unchanged.

Alternative for `page_view` if a component is preferred: a small client
component using `usePathname` with a `useEffect` that calls
`reportSitePageView()` per pathname change, mounted in `src/app/layout.tsx`.

## Rules

- One event, one request, sent exactly when the event happens.
- No batching, no queueing, no flush on `load`/`beforeunload`; the only
  load-time request is the single `page_view` once the first route is ready.
- `analyticsTags` is read at send time from the event's options, so each
  event carries the tags planned for that moment.

## Verification after release

The live home page loads the helper (it ships with the tracking module the
home client tree already imports), and Shipsite should read `page_view` plus
key events in `shipsite_events` instead of a 404 on `/api/_site/events`.
