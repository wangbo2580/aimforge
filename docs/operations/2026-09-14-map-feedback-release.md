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
