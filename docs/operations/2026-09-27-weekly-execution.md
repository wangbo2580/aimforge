# 2026-09-27 weekly-review execution

Status: LOCAL_VERIFIED / NOT_DEPLOYED. This is the first implementation batch, not completion of the entire weekly roadmap.

## Continuation on Sep27

Status: LOCAL_VERIFIED / NOT_DEPLOYED. This supplements the first batch below; the remaining roadmap and external verification gates are not declared complete.

- Reused existing personal-v2 persisted plans, baseline snapshots, explicit rescheduling and evidence-based cycle rollover. These capabilities already existed; no new database/schema or background service was necessary and none was changed.
- Added a next-action panel to the saved Pro plan: today's remaining runs and exact setup, explicit missed-day handling, future/rest-day guidance and end-of-cycle review. Incomplete cloud history is surfaced instead of inventing task progress. Starting a task rechecks its UTC date before changing settings. Program-only sync remains opt-in; no global auto-sync was enabled.
- Corrected program analytics to report the actual plan version. Saved-record qualification reuses `eligibleProgramRun`, comparison key and scheduled UTC date. `personal_program_retest_saved` requires newly synced qualifying data, not just an HTTP success or a duplicate receipt. It is a saved qualifying run event, not proof that the full reassessment or renewal succeeded.
- Added `valid_training_completed` separately from the legacy completion event. Added `matching_retest_completed` only when an earlier valid same-contract run exists in available browser history. `cross_day` compares the nearest matching run's UTC day; same-day repeats remain separate. Events are per run, not unique users. Existing general visit/training-day v2 observations are unchanged and must not be relabelled as valid-run retention.
- Extended the existing 30-minute session entry attribution to these events, next-session clicks and program activity. Expired/future timestamps are discarded. This is last CTA within the current tab/session window, not historical first-touch attribution or account-wide D7 retention. No new persistent identifier or long-lived storage was introduced.
- Viewmodel now lets visitors retain setup A in component memory, modify B and restore A without blocking copy or requiring registration. It explicitly does not read/change CS2, survive page closure or prove aiming improvement.

### Continuation verification

- TypeScript and targeted ESLint passed; production build passed with 121 generated pages. A missing required eligibility-clock argument was caught during the first build and fixed. Final small launch-guard adjustment was type/lint checked after the build.
- 54 local tests passed across runtime/comparison/difficulty/weekly, personal-program/preview/release contracts, September compatibility/evidence and the new continuation suite. Release-contract assertions are static checks, not authenticated end-to-end payment tests.
- Local browser: saved Viewmodel A at FOV68, changed it to60, restored68. At390px viewport `scrollWidth <= innerWidth` was true; screenshot `2026-09-27-viewmodel-mobile.png` inspected; browser errors empty. Home loaded too.
- Paid-account plan interaction, live analytics receipt, GA4 dimension registration and in-game crosshair appearance remain unverified. No production user data, payment, consent configuration or feature flags were changed. No deployment or commit.

### Measurement handoff

Use separate denominators: landing-task click users → valid-training users → matching-retest users; program-start users → qualifying saved retest users. Break out `source_page`, `query_cluster`, `mode`, `input_mode`, `run_validity`, `cross_day`, `comparison_scope` and `measurement_version` where registered/available. Program events also carry `kind`, `matching`, `version`. Missing GA4 custom dimensions are `NOT_REGISTERED/UNKNOWN`, not zero. Do not register high-cardinality full comparison keys as custom dimensions; the immutable product comparison contract remains the matching source of truth.

Follow-up work still required: verify live dimension availability/collection after authorized release; authenticated Pro service regression; remaining command/map/sensitivity/Donk content work and external SERP/source checks from the weekly report. No new keyword opportunity or measured business improvement is claimed by this continuation.

GA4 administrative gate: the current ops state records a Sep19 `403 PERMISSION_DENIED` when creating `measurement_version` (zero successful registrations). No retry or permission bypass was attempted here. Unless access has since been changed, an attribute Editor/admin must register the required dimensions; event instrumentation alone does not unblock reporting.

## Scope and preserved work

User authorized implementing the ordered Sep27 review. No commit, push, production deployment, payment change, new automation or backlink publication. Existing advertising changes, untracked pnpm files, screenshots and Sep14 notes were present before this task and are preserved. package.json contains both prior changes and the new exact csgo-sharecode 6.0.0 dependency; a future commit must stage only the appropriate hunks. package-lock.json was updated by npm.

## Implemented

1. Current crosshair format support via MIT csgo-sharecode 6.0.0. V3 imports preserve dimensions/reference screen height and map outline to V4; V4 supports nine styles and full/half/no outline. Current import is validated before setting UI state. Historical V1 inspector/presets remain in a separate collapsed section; the old decoder refuses V3/V4 instead of silently interpreting the wrong layout. No invented automatic V1 pixel conversion.
2. Generator metadata, visible FAQ and FAQ schema now distinguish formats and remove the false blanket current-import/preview claims. Shared selection guidance links existing collections to the current editor. Generator CTA no longer claims the browser imports the generated CS2 crosshair; it offers a separate repeatable baseline.
3. Shared local Coach gates incomplete/low-confidence/unknown-validity/non-raw input, deduplicates current vs history, sorts chronologically and requires two matching reliable runs. Low-confidence initial and follow-up API responses return deterministic baseline guidance without a model call; existing follow-up login/ownership/quota checks remain. Recovery guidance does not consume an unused paid-model follow-up. Prompt history excludes invalid/unmatched/duplicate observations. English categorical weak-point claims replaced by evidence-scoped comparison advice. Follow-up authenticated integration remains unverified.
4. Cross-day comparisons refuse invalid or legacy-unknown validity records. Free repeat-session and Pro preview explain score/accuracy trade-offs and give a concrete next repeat task; two measurements are not called a lasting improvement.

## Verification

- Targeted ESLint and TypeScript passed.
- Existing game/runtime/comparison/weekly/difficulty suite: 19/19 passed.
- New `node --experimental-strip-types --test tests/september-evidence.test.ts`: 10/10 passed, including independent published V4 fixture exact round trip, V3 migration, legacy preservation, invalid bounds, duplicate/invalid evidence, chronological trend and cross-day validity.
- Production build passed (121 generated pages); rerun after final validation guards.
- Local production server: generator and home loaded; imported published V4 sample changed length to5, gap to0 and reference height to768. Desktop and390px mobile screenshots saved beside this note; inspected mobile render. Browser error collection returned no page errors. No in-game test, paid-account end-to-end check or business-effect claim.
- Some agent-browser evaluation attempts failed due to PowerShell quoting, not page runtime; do not count them as successful layout/DOM checks.

## Not complete / next ordered work

- Real CS2 import/appearance checks for V4 styles, outline modes and resolutions; V1 migration needs a separately verified resolution-aware conversion, not a relabelled export. Current editor does not simulate dynamic weapon spread.
- Remaining validated page families: Viewmodel/config/commands, existing map-page independent value and Donk same-query diagnosis. No new thin pages or new commercial keyword declaration in this batch.
- Entry→valid run→repeat linkage and GA4 custom-dimension registration still need the scoped measurement batch. Existing analytics consent logic unchanged.
- Full Pro continuous-service work remains: persisted matching history/report/plan updates, entitlement and paid-account regression. This batch improves evidence and next-step explanation only; it does not add a new paid service or prove WTP.
- Deployment remains separate; record exact commit/deploy time before D1/D3/D7. Preserve prior advertising work through selective staging.

## References

- Review: D:/AILHJH/growth-console/docs/reports/2026-09-27-cs2practice-full-source-refresh.md
- Format source: https://github.com/akiver/csgo-sharecode (installed exact 6.0.0; V4 sample from package README)
- Game update: https://steamcommunity.com/app/730/announcements/
