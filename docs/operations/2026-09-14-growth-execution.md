# CS2 growth execution — 2026-09-14

Status: PARTIAL / LOCAL_CHANGES / NOT_DEPLOYED.

User authorized execution in the order of the September 14 weekly attack plan. This record is not a production release receipt or evidence of conversion improvement. Existing dirty changes have been preserved. No external backlinks were submitted, no billing products changed, and no production database migration was run.

## First batch implemented

- Replaced the old jumpthrow alias recipe with manual-throw guidance, input restrictions, single-action binding and removal caveats. Removed blanket matchmaking/Faceit/VAC safety and unsupported performance claims in related EN/ZH content. Policy source: https://store.steampowered.com/news/app/730/view/6500469346429600836 . This is not an in-game verification of every command in the site.
- The private practice config no longer overwrites N/J. Its disable block does not pretend to recover the user's previous configuration.
- Pointer lock now waits for actual element ownership, supports legacy void-return browsers, confirms Promise completion before claiming raw input, retries only raw NotSupportedError, times out and cleans up listeners. Requests are deduplicated; sanitized failure reasons and start/resume measurement version are recorded. Source: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API .
- Resume no longer silently changes a run's input contract to browser fallback or another pointer-lock tier. It stays paused and explains retry/restart when the tier cannot be recovered.
- Weekly reports no longer infer a weakest mode from cross-mode accuracy, nor invent Flicking as the weakness when evidence is absent. A baseline plan is explicitly not a paid-quality diagnosis. Within-cohort trend requires multiple dates. This repairs misleading output; it does not constitute the planned Pro service.
- Tracking guidance no longer recommends a blind one-third DPI reduction. Viewmodel CTA explains that the browser trainer does not test the CS2 weapon viewmodel.

## Verification

- Game/runtime/comparison/report suite: 19 passed.
- New pointer-lock suite: 7 passed.
- TypeScript: passed again on final code tree.
- Targeted ESLint: passed for helper/hook/report/page/tests and final GameCanvas changes.
- Production build: passed (111 generated pages) before final resume-status UI polish.
- Real-browser permission/raw-input/ESC/retry/unmount and in-game command checks: NOT_VERIFIED. Unit tests cannot establish that the online 52 pointer-lock errors are all fixed.
- No commit, push or deployment in this execution batch.

## Release inventory — do not collapse into one deployment claim

| Existing work | Observed status | Remaining gate |
|---|---|---|
| September 7 activity/completion/qualified-offer/checkout repairs | Existing uncommitted local changes | Paid-contract regression, deployment and post-release measurement |
| September 13 sensitivity profile/experiment coach | Existing local implementation; production not authorized in its prior record | Review migration and production rollout explicitly |
| September 14 safety, input and diagnosis repairs | Current local changes | Final verification, browser regression and controlled release |

## Remaining agreed order

### Continuation: training instructions and plant-bind corrections

- Tracking and Flicking now expose a bilingual expandable practice protocol directly above the canvas: prepare, perform two consistent runs, interpret actual metric denominators, retest across dates and change one variable. This is general guidance, explicitly not personalized Pro diagnosis.
- Verified the copy against `tracking-engine.ts` (on-target time / held-input time) and `flicking-engine.ts` (hit clicks / attempted clicks; expired targets tracked separately). Removed unsupported muscle-memory destruction, pro-usage, hitbox and match-performance claims from nearby English content.
- Both settings toggles now expose expanded state and controlled panel IDs; narrow-screen settings overlay within the game region instead of squeezing the canvas into the remaining width. Training protocol has bounded scrolling.
- Plant-bind English and Chinese pages no longer recommend combined use/attack or weapon-selection/attack scripts, claim a safer alias, or guarantee tournament/VAC safety. Manual steps, key inspection/backup and release troubleshooting replace them. Existing optional buy examples retained with team/loadout/funds and overwrite caveats. Removed obsolete FAQ/article structured claims when replacing the article; canonical preserved.
- Official Valve input policy refreshed: https://store.steampowered.com/news/app/730/view/6500469346429600836 (August 19, 2024; retrieved this turn via Steam news feed). Valve Developer Community command-list request returned 403; no bypass attempted. Current-game command execution remains unverified.
- Verification: three new static content-contract regression tests passed, existing game suite 19/19 passed, TypeScript and targeted ESLint passed. Browser confirmed Tracking load, protocol expansion, Raw input start, Escape pause and Space resume retaining Raw input. No browser errors reported on this path. Flicking 390px expanded protocol/settings screenshot inspected; English and Chinese plant pages rendered; home navigation checked. Final production build passed (111 generated pages). Local browser and dev server closed after verification.
- Scope remains local/uncommitted/not deployed. One-browser normal pointer-lock path is verified, not all permission/fallback/unmount cases. No cloud run was intentionally saved or paid service invoked. Remaining home/crosshair/dot/bhop work, new-page audits and actual Pro service are not complete.


### Continuation: commands workbench implemented locally

- `/commands` now has impact-feedback, grenade and combined presets, explicit opt-in round restart, generated code, clipboard success/failure feedback, `.cfg` download, apply/exec troubleshooting and a separate disable block. Fixed command vocabulary; no arbitrary user console input, bindings or default round restart.
- Preset changes explicitly disable the other helper to avoid leaving the preceding preset active. This remains a private-server helper, not a full server manager or in-game-verified recipe collection.
- Four new `tests/practice-config.test.ts` cases passed; TypeScript and targeted ESLint passed.
- Local browser checked on port 3114: page load, preset selection, restart opt-in output, English setup copy success, Chinese disable copy success, download-request feedback, expandable instructions, home navigation; no browser errors reported. Desktop and 390px screenshots inspected. Downloaded file contents, denied-clipboard path and real CS2 execution remain NOT_VERIFIED.
- React/Next.js review: interactive client island, serializable locale prop, pure derived config, no new backend request or dependency, labeled controls and live status. Existing URL and page family preserved.
- Final production build passed (111 generated pages); focused config/pointer-lock/weekly-report regression passed 13/13 and diff whitespace check passed. Local verification browser and dev server were closed. No commit/deploy. Other seven page tasks, remaining command audit, pointer-lock browser regression, new-page evidence gates and substantial Pro service remain open.


1. Finish reliability browser regression and existing-page task improvements (home, flicking, tracking, viewmodel, crosshairs, dot, commands, bhop). This first batch is not completion of all eight pages. Audit remaining command recipes, including plant-bomb input/release semantics; no blanket safety certification.
2. Build the commands config workflow with explicit presets, no default key overwrite, backup/disable distinction and downloadable config; then audit 4–6 distinct new task pages. Candidates from the weekly evidence include funny-crosshair selection, tracking practice, smoke-practice workflow and movement practice. These are candidate tasks, not approved commercial keywords; complete same-market SERP/top-ten/source/monetization checks before new indexable pages. Avoid splitting synonyms into duplicate pages.
3. Implement a substantial Pro contract: valid personal baseline, evidence-specific diagnosis, executable training assignment, comparable reassessment, adaptation and a retained progress record. Keep sensitivity experiments connected to that service. Do not rebrand the neutral baseline fallback or unlimited AI prose as a sufficient subscription benefit. Pricing and real WTP remain separate validation items.
4. Prepare source-backed distribution targets and honest submission materials; user publishes externally.

## Post-release acceptance

### Owner-led acceptance continuation: code audit, conversion preview and source-backed pages

- User assigned real verification to themselves. This batch performed code/rule/security checks, not a real login, paid-account transaction, browser acceptance or CS2 import. No production migration/commit/deployment.
- Fixed saved-baseline expiry at the rolling 90-day boundary, duplicate/mixed-contract seeds, integer click validation, obsolete runtime/scoring eligibility, and reconstruction of the actual recorded sensitivity factor for CS2/Valorant/custom despite rounded display snapshots.
- Added `PersonalProgramPreview` to valid drill results: exact current-contract local evidence, same deterministic Pro rules, readiness requirements, actual adjustment and schedule. It does not upload history. Removed duplicate old result upsell and softened unsupported readiness claims in the older component.
- Upgrade page now explains the service, requirements, illustrative example, comparable retest and limits. New-service sales copy/CTA requires `NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED=true` after owner acceptance and a rebuild; default is off. Existing Pro access, prices and PayPal purchase path unchanged. This is a launch gate, not a Pro authorization bypass.
- Added minimum diagnostic cfg guide with an echo marker, source attribution, independent share-code fixture, crosshair selection trade-offs and explicit separation between game codes and browser trainer settings. Both new pages remain noindex/follow, internally linked and excluded from sitemap because SEO/client gates remain partial.
- Validation: 34 focused tests passed; TypeScript and targeted ESLint passed; isolated PostgreSQL RLS suite passed. Final production rebuild after the sensitivity reconstruction helper passed (115 generated pages, exit 0). Module-type warnings are test-runner warnings; no package-wide module conversion was made.
- Owner checklist: `docs/operations/2026-09-14-pro-owner-acceptance.md`. Source/top-ten audit and concrete remaining SEO gaps: `docs/operations/2026-09-14-new-page-source-audit.md`. Do not claim full SEO audit or publicly enabled personalized service.

### Continuation: task pages and personalized Pro implementation (local)

- Added `/crosshairs/funny`: five original parameter presets, contrasting previews, valid share-code round trips, copy and editor handoff. These are not attributed to professional players or claimed game-client verified.
- Added `/commands/config-troubleshooter`: file loading, permissions, overwritten keys and reset symptoms with distinct reversible checklists. No file upload, computer inspection or automatic config mutation.
- Both public pages intentionally use `noindex,follow`, have parent-family links and remain outside the sitemap. Full same-market SERP/top-ten/source audit and current-game verification remain pending before indexing. Candidate disposition: funny presets gets a page; config loading/key conflicts share one troubleshooter; smoke config stays in the existing commands workbench; tracking instructions stay in the trainer; viewmodel reset stays with the generator family rather than becoming a duplicate URL (remaining audit open).
- Added authenticated `/account/program` and `/api/personal-program`: cloud-history evidence, at least three matching valid runs across two UTC dates, immutable saved baseline, seven-day assignments, one-parameter practice adjustments, original-condition cross-day retests and a review. Supported focuses: flicking, gridshot and tracking. Stable control can unlock a single harder parameter; outcomes remain drill-specific, not rank or match-performance claims. Cutoffs are explicitly product heuristics, not validated population norms. No new AI provider cost.
- Plan runs load the actual trainer with the saved sensitivity/configuration contract, restore prior settings on exit, require explicit program-only cloud-sync consent, validate the sync receipt, and never mark failed or mismatched records completed. No global sync preference is changed. Missing history/storage is not represented as zero performance.
- Added `supabase/migrations/20260914064801_personal_training_programs.sql`: authenticated own-row access, active Pro required to insert, no update permission, bounded immutable seed snapshots. Cloud-history deletion also clears seed copies. Migration created through the Supabase CLI but NOT applied to production.
- Validation: 24 focused unit/content regression tests passed; TypeScript, targeted ESLint and production build passed (115 generated pages). Isolated PostgreSQL/PGlite executed the actual migration and verified Pro/free/expired/anonymous/cross-user/no-update cases. This is not a real Supabase REST or paid-session end-to-end test.
- Browser: inspected desktop preset cards and 390px troubleshooter, verified symptom selection, copy/editor navigation and unauthenticated Pro gate. Personal-program API returns 401 without login. No browser errors reported on these paths. Screenshots are stored alongside this record.
- Release state: LOCAL_IMPLEMENTED / PARTIAL_VERIFICATION / NOT_DEPLOYED. Real Supabase migration and real authenticated Pro baseline-save-training-sync-retest regression are still required; local Docker/Supabase is unavailable. Earlier sensitivity migration and mixed-worktree release gates remain applicable. No commit, push, payment change, backlink submission or daily automation was performed. Real conversion and renewal value remain unproven, not established by implementation or competitor prices.

- D1: core training start/pause/resume and report regression; no accepted run mixes input tiers; inspect pointer_lock_v2 failures by reason and start/resume separately. Old and new denominators are not directly interchangeable.
- D3: by landing page, review valid drill starts/completions, tool interactions and qualified upgrade exposure; do not treat raw event counts as users or conversion rates.
- D7: matched-window traffic and user-based activation/checkout/paid outcomes; label unavailable payment outcomes UNKNOWN. Review actions as EFFECTIVE / INCONCLUSIVE / INEFFECTIVE / ADVERSE. Continue safe page work during observation; no new daily automation.
