# site_events migration application and release integration

Executable steps for applying `migrations/0000_shipsite_events.sql` to the
site's D1 database (binding `DB`) on preview and production, and for
verifying the site_events release. The platform applies these steps with the
account's Cloudflare access; nothing in this repository deploys, and no
production deployment is claimed here.

## CI coverage

`.github/workflows/shipsite-check.yml` covers this change in two layers:

- The sealed-source `check` job: its backend QA data lines exercise
  `POST /api/_site/events` at runtime and check that the reporting code
  reads `analyticsTags`.
- The `site-events` job: a repository-level guard that the migration file
  exists and is idempotent (`CREATE TABLE IF NOT EXISTS shipsite_events`,
  the `evt_` id shape, `occurred_at` NOT NULL, indexes present) and that the
  route file exports `POST`, uses the `DB` binding, and that the helper
  reads `analyticsTags`.

## Preconditions

- The version under release contains `src/app/api/_site/events/route.ts`,
  `src/lib/site-events.ts` wired through `src/lib/analytics.ts`, and
  `migrations/0000_shipsite_events.sql`.
- The `DB` binding exists in the Worker for both preview and production and
  points at the database that owns `shipsite_events`. Until an environment
  has the binding and the table, `POST /api/_site/events` fails there
  (production currently answers 404 before this release).

## Apply the migration — preview

```bash
# Substitute <DATABASE_NAME> with the name of the D1 database bound as `DB`
# in the preview environment.
npx wrangler d1 migrations apply <DATABASE_NAME> --remote
```

The migrations directory is the repository's `migrations/` (wrangler's
default), so `0000_shipsite_events.sql` is picked up. The migration is
idempotent (`CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS`), so
re-running it against an environment that already has the table is harmless.

Verify:

```bash
npx wrangler d1 execute <DATABASE_NAME> --remote \
  --command "SELECT name FROM sqlite_master WHERE type='table' AND name='shipsite_events'"
```

## Apply the migration — production

Apply the same migration to the production environment's database (the one
bound as `DB` in production) with the same commands, after preview
verification passes:

```bash
npx wrangler d1 migrations apply <DATABASE_NAME> --remote
npx wrangler d1 execute <DATABASE_NAME> --remote \
  --command "SELECT name FROM sqlite_master WHERE type='table' AND name='shipsite_events'"
```

Order is preview first, then production, each verified before moving on.
The 2026-09-14 note about differing remote migration timestamps concerned
the Supabase migration API and a different migration; it does not apply
here.

## Release verification gates

- `POST /api/_site/events` answers non-404 on production and persists the
  reported row (`evt_` id, `name`, `path`, `props`, `occurred_at`).
- The live home page loads site_events; `page_view` plus the plan's key
  events appear in `shipsite_events`, reported at the moment each happens,
  never in bulk on page load.
- QA data lines check the route and that the code reads `analyticsTags`.

## Rollback boundary

Per `docs/operations/2026-09-27-site-events-release.md`: the additive
`shipsite_events` table and its rows may remain if application code is
rolled back; do not drop event data as an automatic rollback step.
Removing the `DB` binding alone makes the route fail closed — no events
recorded — without affecting other routes.
