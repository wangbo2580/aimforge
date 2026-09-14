# Free map lab and feedback release

User explicitly approved publishing the free map pages with community testing on 2026-09-14. This authorization supersedes the local-only status for the map-page batch, not for the separate uncommitted Pro experiment/continuity work.

## Release scope

- Six map-family pages, 36 starter callouts, five creator-linked training maps, quizzes and a local compatibility checklist.
- Optional inline map-report forms on callout pages, each training-map card and the checklist. Anonymous use, no auto-open, optional explicit follow-up consent; no attachment or game-file uploads.
- Existing durable feedback table/API/inbox reused. Specific map/item/callout, issue type, optional game build/platform and an immutable `user_report_unverified` marker. Server whitelists identifiers and rejects mismatches. Client cannot set a verified badge.
- Owner inbox gains map filtering/search and context display; existing allowlisted server authorization, private/no-store/noindex/no-frame behavior retained. Status changes never update public map compatibility.
- Feedback request body now capped by actual streamed bytes, invalid JSON returns 400, cross-origin writes rejected; map submissions fail closed if rate-limit configuration/lookup is unavailable. Existing hourly limiter/honeypot retained.
- No new schema, database migration, payment change, advertising change, external submission or daily automation.

## Verification / deployment state

Mixed-worktree local suite: 88 tests passed and lint passed. A clean scoped release tree must pass its own tests/build before push. Production READY, exact commit/aliases, live interaction, anonymous inbox denial and a clearly labeled synthetic feedback insert/read are required before declaring release complete. Actual game-client compatibility stays NOT_TESTED.

The private owner inbox remains `/admin/feedback`, not in public navigation or sitemap. Review reports there, reproduce against the named build/map and update only evidence-backed map records. A positive user report is a lead, not compatibility certification. No automatic public badge or public user-report wall is introduced.

## Completed release evidence — 2026-09-14

- Code commits `e20852b32b9b8ca7dfc084e744289f72c7f23c26` and `464fc53385e5c5426c715a33365d71265c99712c` pushed to `origin/main`. Production deployment `dpl_HCfnQWiYiN6P3YZdyjHXwmHo3zbm` is READY at exact SHA `464fc53385e5c5426c715a33365d71265c99712c`, with both `www.cs2practice.com` and `cs2practice.com` aliases. This post-release evidence section is a local operations record, not part of that deployed SHA.
- Clean scoped release tree: `D:\AILHJH\_release\aimforge-maps-20260914`; 74 tests, lint and full production build passed. An initial clean-build Slack context type error was corrected in the second commit before pushing. Unrelated dirty Pro/advertising work and the Pro continuity migration were excluded and preserved.
- Added previously missing production-only `FEEDBACK_HASH_SECRET` as a sensitive Vercel variable before deployment. No value was printed, stored in the repo, or shipped to the browser. No database schema change.
- Read-only six-route verifier passed locally and on `https://www.cs2practice.com`: HTTP 200/H1/canonical/indexable, query canonical normalization, Chinese SSR, invalid-map 404 and six unique sitemap entries.
- Mobile 390x844 inline feedback visually checked; no horizontal overflow. Reply email appears only after explicit consent and is removed when consent is withdrawn. Local unavailable-service test displayed Not saved and retained the exact entered text. Local malformed JSON / foreign Origin / oversized body returned 400 / 403 / 413.
- Isolated real SQL test using PGlite and existing feedback migrations passed insert, read, status update, anonymous access denial and synthetic cleanup. Production table RLS and absence of anon/authenticated table grants were checked separately.
- Production anonymous UI submission at 2026-09-14 12:18:07 UTC showed Saved and persisted row `ab386c53-a270-49a9-90b5-a2d30340e38c`. Its message is explicitly `[RELEASE_SMOKE_20260914_464fc53] Synthetic deployment verification only; not a player report or compatibility evidence.` Verified source=map_lab, map=mirage, issue=idea, evidence_status=user_report_unverified, no email and no follow-up consent. Only this synthetic row was subsequently marked closed via server-side SQL; it is not player evidence or a new product request.
- Production anonymous inbox API returned 401; foreign-Origin PATCH returned 403. Inbox page has noindex/nofollow/noarchive, private/no-store cache behavior and DENY framing, and is absent from sitemap. Authenticated owner inbox UI/status mutation was not exercised with the owner's login in this release; synthetic lifecycle update above was SQL, not an owner-UI test.
- Production browser quiz answer/next-question interaction passed; browser errors output was empty. Deployment-scoped production error/fatal log query in the checked 15-minute window returned no entries; this is not a guarantee about future runtime behavior or Slack recipient delivery.
- Game-client compatibility remains NOT_TESTED. No local CS2 install/playtest, automatic verification badge, paid feature release, payment change or scheduled monitoring was performed.
