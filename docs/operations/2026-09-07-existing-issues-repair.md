# CS2 existing-issues repair — 2026-09-07

Status: LOCAL_VERIFIED / PRODUCTION_NOT_DEPLOYED. No commit, push, deployment, production migration, paid provider call or automation. Verification is limited to the checks below, not full browser/payment certification.

## Confirmed issues and changes

- GameCanvas used `complete_training` even for `runValidity=incomplete`, despite rejecting these runs from saved history. Incomplete outcomes now use `training_incomplete`; retained completions carry `measurement_version=activity_v2`. Low-confidence completed runs remain separately labeled, not claimed as reliable comparisons.
- RetentionTracker used a tab-lifetime session flag and unguarded storage. Replaced ambiguous first-return events with UTC daily, browser-local v2 visit observations. Visible-page focus/visibility/day rollover rechecks; restricted storage cannot crash the page.
- Added `training_day_completed_v2` only on accepted completed runs, independent of login/cloud sync. Visit and training cohorts are separate. No user identifiers, training history or scores in the new storage: each of two records keeps first/last observed date and observed day count.
- Added qualified Pro impression/click events for `cross_day_history_ready`, >=2 training days AND a real comparable result. Generic header/banner views remain separate. Qualified events are occurrences, NOT distinct people. Existing page-placement impression guard retained and made state-aware; hidden tabs do not count as visible offers.
- Checkout now waits at most 400ms for its navigation event; duplicate in-flight clicks blocked; request aborts after 15 seconds and restores controls. Only successful HTTP responses with official HTTPS PayPal approval hosts may redirect. No automatic retry; timeout does not prove PayPal did not create a pending subscription.
- API rejects malformed/unknown plans rather than silently selecting monthly. Provider errors no longer return raw provider response text to clients. Prices, entitlement checks, PayPal environment, existing subscription contracts and webhook handling unchanged.
- Cross-day accuracy changes use percentage points, not percent. Guidance now states that duration, difficulty, sensitivity and input mode must match; same mode alone does not prove comparability.

## Measurement migration / release gate

Do NOT stitch old `return_next_day` / `return_7_day` / `visit_user_state` to v2. These legacy events cease from this component; historical data remains intact. Start a release annotation and a new baseline when actually deployed (deployment time is not yet known).

`cohort_scope=browser_since_measurement_v2`: first OBSERVED activity after v2, not first-ever visitor/account. Existing browsers enter as observed day 1; clearing storage starts a new cohort; multiple devices cannot be joined. Storage updates are best effort, not an atomic multi-tab uniqueness guarantee. UTC analytics days differ from existing local-calendar UI training-day summaries. Exact D1/D7 requires day-offset segmentation and a fixed cohort denominator; the events alone are not retention rates. Disabled/blocking analytics may lose events; local dedupe is not server delivery acknowledgement.

Post-release collection must request the new event names explicitly (not only top 30 events). GA4 event-scoped dimensions needed: measurement_version, cohort_start, days_since_cohort_start, observed_day_number, cohort_scope, day_basis, ui_source, trigger, variant, training_day_count, has_cross_day_comparison. No analytics-admin registration was performed. Use platform user-level reporting only where privacy/consent permit; never sum event counts as unique people. No paid-subscription/revenue claim without the production ledger.

## Verification

- Initial lint and TypeScript passed; 18 existing game tests passed.
- Final targeted lint passed; full lint and TypeScript passed. All 26 relevant tests passed (8 new + 18 existing). Final production build of the completed patch passed with 111 generated pages; git diff --check passed (existing CRLF normalization warnings only).
- New tests cover separate cohorts, same-day dedupe, open-tab midnight, storage exceptions, invalid/corrupt dates, incomplete outcomes, qualified offers, PayPal URL validation and invalid plan rejection.
- No real checkout, provider billing, authenticated cloud-history or production browser end-to-end test. Unit tests of URL/plan helpers do not prove full payment integrity.
- Existing unrelated advertising/page changes, package.json changes, lockfiles and Supabase temp data were preserved; build includes that pre-existing worktree and is not an isolated release of this patch.
- Next.js/React review shaped the implementation: browser storage access stays inside guarded client effects/callbacks; visibility/focus listeners and interval are cleaned up; no client storage reads were added to server render paths.

## Product value: next-stage hypotheses, not new implementation

The current source already contains local history, comparable-run keys, a rule-based Coach decision after stable runs, weekly reports and seven-day plans. Do not rebuild these as new features.

The differentiator from a text chatbot is measurement plus execution: run a browser drill, record input/frame confidence, compare genuinely matching runs, choose one next action, and let the user execute it. “AI advice” alone is not exclusive: Aimlabs Plus publicly offers an AI coach and custom tasks (https://aimlabs.com/aimlabs-plus, inspected September 7).

Recommended product investigation: make the existing 5-minute pre-match warmup and personal progress understandable before adding modes. Evaluate whether the result explains (1) what was observed, (2) whether it is comparable, (3) one next training action, (4) what a later successful result looks like. Do not promise CS2 rank improvement from browser scores.

Specific next-stage concern: weekly-report `weakestMode` currently selects the lowest average accuracy between mode cohorts; accuracy in Tracking vs Gridshot is not the same task. Local weekly plans also use broad templates. Before marketing this as professional weakness diagnosis, audit the reasoning and frame any recommendation as a task-specific hypothesis. This round does not invent a cross-mode benchmark or a new model call to conceal that uncertainty.

Expansion order after verification: clarify existing result-to-next-task delivery; then show a truthful preview of existing Pro history/report value to qualified returning trainees; only after repeated use and purchase intent consider deeper plans. No new AI chat, large tool batch, payment switch or price changes approved here. Acquisition remains with the user.

Remaining boundaries: Growth Console's stale D28 review-window issue belongs to its separate repository and was not changed here. Actual order/renewal ledger, model output quality, all browser interactions and analytics custom-dimension setup remain unverified. This is a bounded repair, not a declaration that every site problem is eliminated.
