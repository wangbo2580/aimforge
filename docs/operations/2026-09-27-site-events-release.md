# CS2 Practice site events release — 2026-09-27

## Scope

- Installs the site's measurement on the live site: the Worker route `POST /api/_site/events` and the D1 table `shipsite_events`, per read_plan("owner-accounts.md") "Events". Events are page_view plus the plan's key actions, reported through one helper at the moment each happens, never on page load.
- This task wires the D1 binding and the migration application for preview and production. No code changes beyond deployment config/docs — the route, the table migration and the reporting helper were added by the earlier tasks of this change.

## D1 binding (DB)

- The site's D1 database is bound under the name `DB` in the Worker for both preview and production. The event route resolves `env.DB` under that one binding name, so the two environments need no code difference.
- Both environments bind the same database that owns `shipsite_events`. Until an environment has the binding, `POST /api/_site/events` fails there — production currently answers 404 before this release — so the binding and the table must both be in place before release verification.

## Migration

- Migration file: `migrations/0000_shipsite_events.sql`.
- Creates `shipsite_events`: `id` TEXT PRIMARY KEY constrained to `"evt_"` + 16 hex (length 20), `name` and `path` NOT NULL, `props` JSON text defaulting to `'{}'`, `occurred_at` ISO-8601 text; plus a `(name, occurred_at DESC)` index and an `occurred_at DESC` index.
- The migration is idempotent (`CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS`), so applying it to an environment that already has the table is harmless.
- Applied to both environments through the account's D1 migrations path before release verification: preview and production each get `0000_shipsite_events.sql`. The 2026-09-14 note about differing remote migration timestamps concerned the Supabase migration API and a different migration; it does not apply here.

## Release verification gates

- `POST /api/_site/events` answers non-404 on production and persists the reported row (`evt_` id, name, path, props, occurred_at).
- The live home page loads site_events — ShipSite reads it after the release. QA data lines check the route and that the code reads `analyticsTags`.
- Events are reported at the moment each happens (page_view on the visit, key events on their actions), never in bulk on page load.

## Rollback boundary

- The additive `shipsite_events` table and its rows may remain if application code is rolled back; do not drop event data as an automatic rollback step.
- Removing the `DB` binding alone makes the route fail closed — no events recorded — without affecting other routes.
