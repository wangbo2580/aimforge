# Pro value expansion — execution ledger

## Current release follow-through (supersedes earlier local-only status)

User authorized the next release step after reviewing the map-only scope. Code commit `7a8fb21` includes Pro endpoint evidence, cycle continuity/rescheduling, sensitivity experiment as Pro Beta, acquisition-tool entry links, privacy disclosure, and calmer map compatibility copy. Unrelated advertising/package-manager work remains excluded.

- Clean worktree `D:\AILHJH\_release\aimforge-pro-20260914`: 84 tests, lint, TypeScript and production build passed; isolated PostgreSQL policy tests passed.
- Additional fix: the experiment pins its first actual trial's canvas dimensions and device-pixel ratio, then rejects changed/missing dimensions. The setup run may originate in the full-page trainer, so its canvas size is not incorrectly imposed on the embedded experiment trainer. The eight actual trials remain comparable. Added regression coverage. API body is stream-capped at 4096 bytes, with malformed input rejected.
- Production migration `personal_program_continuity` applied successfully to verified project `tpwprczizgpntathvnkb`; remote version `20260914123312` corresponds to local `20260914094620_personal_program_continuity.sql`. Do not repeat it because of timestamp differences. Existing v1 plans remain supported; no old run receives fabricated endpoint evidence.
- `tests/pro-production-rls-rollback.sql` passed against the target database: own Pro insert/update, immutable seeds/settings, free/expired write denial, cross-user isolation, anonymous denial and own deletion after expiry. All generated fixtures rolled back. Afterwards: 77 training runs, zero programs/experiments and zero release-rollback test users. This is real database-policy verification, NOT real login, measured training or a paid conversion.
- Security advisors introduced no new notice: five existing INFO server-only RLS-without-policy findings and the existing leaked-password-protection WARN remain. Password protection reference: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection. No auth settings or payments changed.
- Local browser: map copy, converter-to-Pro-Beta link and anonymous experiment page passed desktop/mobile checks; all six map route/canonical/sitemap/Chinese SSR checks passed.
- Real authenticated cloud round-trip, measured cross-day experiment and mature cycle outcome remain NOT_VERIFIED. Production secret export is disabled; no protection was bypassed or alternate admin endpoint added. User was asked non-blockingly to log in with a dedicated Pro test account. These gates must not be described as passed by the rollback SQL test.
- Git push, Vercel READY and post-deployment checks are recorded below after completion. No daily automation, payment/price change, CS2 installation or external backlink submission.

User approved sequential implementation on 2026-09-14. Existing production release 796a7b1 remains the baseline. No price/payment changes, external posting, daily automation or deployment is implied by this implementation batch. Preserve unrelated advertising edits.

## Ordered scope

Latest follow-through: user subsequently requested map-page completion. Six map-family pages, 36 starter callouts with quizzes, five creator-linked training maps and a self-reported compatibility checklist are implemented locally. See `2026-09-14-map-expansion.md` for current state; earlier map-page PENDING entries below are historical. Actual game-client testing and full visual-radar parity are not claimed.

1. LOCAL_VERIFIED — Flicking first-click over/under/lateral counts and path-directness aggregates; free result evidence and evidence-led v2 prescription. No raw trajectory storage, no backfilled legacy evidence, no claim of measured CS2 match performance. Synthetic geometry tests passed; human input quality still requires validation.
2. LOCAL_VERIFIED — outcome-aware next cycles, immutable baseline, cycle history and explicit missed-day rescheduling. Improved results plus sufficient adherence permit progression; other outcomes repeat/recover/rebuild. Legacy v1 prescriptions remain unchanged. Unknown historical results remain unknown.
3. LOCAL_VERIFIED — eight-trial sensitivity experiment, ABBA/BAAB over two UTC dates, fixed comparable conditions, server-selected synced runs, optimistic concurrency and explicit inconclusive/tradeoff states. Real paid-account cloud round trip and a real two-day experiment are NOT_VERIFIED.
4. PARTIAL — original five-minute practice recipes and links connect browser diagnosis to game practice. Instructions do not count as measured completion. A maintained map library, game-client compatibility checks and self-reported practice journal are not complete.
5. PARTIAL — four existing acquisition surfaces improved: sensitivity converter, viewmodel generator, practice config workbench and config troubleshooter. Five candidate SERP families collected through the existing scripted provider and audited in 2026-09-14-expansion-source-audit.md. New callout/prefire/aim-map pages remain PENDING; no new indexable map pages were created.

## Verification contract

Run unit/contract tests, lint, typecheck and build sequentially. New persisted fields need an additive migration and RLS checks; no applied migration is rewritten. Local verification, production migration, release, owner game validation and commercial effectiveness are distinct states. No retrospective diagnosis is fabricated for legacy runs without new telemetry.

Market input: growth-console/analysis/2026-09-14-cs2-pro-expansion/assessment.md and market-refresh.json. US monthly estimates are candidate evidence; new full SERP/top-ten and rights audits remain required, not silently promoted to complete research.

## Completed local verification

- Unit and contract suite: 81 tests, 81 pass, 0 fail. Lint, TypeScript and production build passed; build generated 115 static pages, with account program/experiments request-time dynamic.
- Both program migrations executed against isolated PGlite with RLS assertions: own Pro updates, immutable definitions, cross-user isolation, free/expired/anonymous denial and own deletion. This is not a production database test.
- Actual components exercised with explicitly synthetic local fixtures: program continuity/evidence, schedule gating, consent, experiment loading and settings restoration. Desktop/mobile screenshots: 2026-09-14-pro-fixture-desktop.png and 2026-09-14-experiment-fixture-mobile.png. The fixture route was removed before the final build and returned 404.
- Existing public-page workflows checked; mobile viewport had no horizontal overflow. Anonymous protected APIs returned 401 and the account experiment page showed sign-in. Browser error log was empty.
- Repeated experiment-page GETs appeared during development/HMR. A separate local production-mode server did not reproduce the issue: document time origin and request list stayed unchanged across observations, with no browser errors. Development root cause is not proven; this does not substitute for authenticated production observation.
- Privacy copy describes aggregate metrics, cloud experiment snapshots, consent and deletion. Payments and prices unchanged. Existing unrelated advertising edits preserved.

## Release and remaining acceptance

Status: LOCAL_VERIFIED / RELEASE_NOT_REQUESTED. No commit, push, deployment or remote SQL execution in this batch.

New migration: supabase/migrations/20260914094620_personal_program_continuity.sql. Apply the additive migration before deploying code that selects its columns. Existing production baseline remains 796a7b1. Do not include unrelated advertising changes by blanket staging.

Required authenticated acceptance after a release is authorized:

1. Verify schema/RLS in the target environment; create/sync a measured run using a real Pro test account; verify own reads and cross-user denial.
2. Create a program, resume a missed active task, preserve original settings and review history. Exercise real retest/next-cycle behavior when dates become eligible; never manufacture customer history.
3. Complete both actual UTC-day experiment blocks; verify duplicate/incomparable runs are rejected and restore prior settings. Confirm deletion removes experiment snapshots, and training-history deletion removes dependent records.
4. Owner checks CS2 commands/maps in the current game client. Steam returned a rate-limit message and Valve developer wiki returned 403 during this refresh; stopped those access paths. No workaround or compatibility claim.
5. Finish source/rights/version and independent-answer checks for new map page families, then implement them. Candidate provider SERPs are not a controlled current Google US desktop audit or final commercial-keyword approval.

D1 after release: valid-run round trip, permission failures, consent/deletion and page paths. D3: eligible task/experiment adoption and sync failures. D7: returning-user activation, completed comparable cycles and observed paid funnel; evaluate renewals only on matured billing cohorts. These are manual review checkpoints, not a new automation and not a reason to stop safe acquisition work.
