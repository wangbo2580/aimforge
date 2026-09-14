# Map learning and Workshop compatibility — implementation record

Date: 2026-09-14. Scope: user requested completion of callout/training-map pages and compatibility checks. This is an existing-site expansion, not a new-site Ship. No payment changes, external posting, database migration, commit or deployment authorized by this turn.

## Delivered page family

| Path | Independent user task |
| --- | --- |
| /maps | Choose between location knowledge, aim practice, angle clearing and installation diagnosis |
| /maps/mirage/callouts | 18 core Mirage landmarks, alias/position search, original study sequences and recall/missed-item practice |
| /maps/dust2/callouts | 18 core Dust 2 landmarks, ambiguous site-specific calls, search and recall/missed-item practice |
| /maps/aim-training | Compare three creator-linked aim environments; original fixed-condition ten-minute routine |
| /maps/prefire | Mirage/Dust 2 map-specific practice; original three-pass angle-clearing routine and collection vs map distinction |
| /maps/workshop-troubleshooting | Download/launch/feature diagnosis and local, explicitly self-reported acceptance record |

All six canonical paths join the sitemap with a fixed content-review date. Query-selected checklist items canonicalize to the one troubleshooting page. The tools directory and personal-program practice bridge link the family; internal family navigation links related tasks. Unknown map slugs return 404. No fabricated current map-pool claim, guaranteed rank improvement or paid access to free Workshop resources.

## Callout coverage, rights and limits

Source facts: https://totalcsgo.com/callouts/mirage ; https://totalcsgo.com/callouts/dust2 ; https://csnades.gg/mirage/callouts ; https://csnades.gg/dust2/callouts ; Refrag's explicit regional naming note at https://refrag.gg/blog/cs2-map-callouts/ . Read September 14. Source heading years are not proof of in-game compatibility. Refrag page says its own last update is March 13, 2025.

The product uses factual community place names, independently authored short cues, study orders, a quiz and communication exercises. No third-party radar/map image, screenshot, texture, competitor prose or game files are distributed. Route diagrams are text-based study sequences, explicitly not overhead radar, measured geometry, direct walkable connections, safe routes or lineups. The set covers 18 starter locations on each map, NOT the competitors' entire 51/53-item dictionaries or every micro-position. Exact visual-radar parity remains future work requiring licensed/original verified geometry. Current-client walkthrough remains NOT_TESTED; do not call it done merely because sources agree.

## Compatibility evidence, not certification

All entries were read from the creator's Steam item page. A read-only browser check independently loaded the five public listings. No Subscribe, download, sign-in or external submission action was performed. No client executable was run.

| Item ID | Creator/item | Current evidence | In-game status |
| --- | --- | --- | --- |
| 3070244462 | uLLeticaL / S O A P H Y — Aim Botz (CS2) | Public listing and visible CS2 context; creator says some features may not work | NOT_TESTED |
| 3416003536 | CatLoaf Kory / OfficialRefrag | Public listing; creator describes moving bots, movement and prefire. Workshop item is separate from its paid platform | NOT_TESTED |
| 3105821815 | JoeyyBiden$$ — Aim_Rush | Public listing; visible discussions include September 12 crash and August pistol-selection reports. User reports, not reproduced failures | NOT_TESTED / CAUTION |
| 3267302800 | leander / lmtlss — Mirage Prefire | Public listing, CS2 tag, adjustable bot difficulty/positions; visible subscription entry | NOT_TESTED |
| 3295650711 | leander / lmtlss — Dust 2 Prefire | Public listing, CS2 tag, adjustable bot difficulty/positions; visible subscription entry | NOT_TESTED |

Source URL template: https://steamcommunity.com/sharedfiles/filedetails/?id=ITEM_ID . Collection 3267950153 is correctly identified as a directory; it links the two individual prefire maps. Aim_Rush displayed May 6, 2024 as its update date; Mirage/Dust 2 showed May 28 in fetched English text and May 29 in the browser's localized timezone. Do not normalize without timezone metadata or turn relative-year dates into precise build evidence.

Important extraction correction: plain-text Steam results included removed/incompatible boilerplate for multiple live items. The actual Aim Botz browser page did not display those warnings (screenshot 2026-09-14-aimbotz-source.png); other visible listing checks likewise did not establish removal. These hidden/template strings must not be used as a compatibility verdict. This refresh successfully accessed public Steam pages; the previous turn's rate limit remains a historical event, not a claim that today's access failed.

The current user's Windows Steam registry entry was not found (`HKCU/Software/Valve/Steam`). This is not proof Steam is absent from every disk, but no usable game-test environment was established. Native app control is unavailable in this task. Installing Steam/CS2 or downloading third-party maps was not attempted. Web references cannot substitute for a game-client test.

## Owner game-client acceptance (required for any future tested badge)

Use /maps/workshop-troubleshooting with the relevant item preselected. Record the actual game build and OS, complete download, launch, weapon/bot controls, two resets and five-minute stability. Switching map or build resets results. The copied report is explicitly SELF_REPORTED_PASS / SELF_REPORTED_FAILURE / INCOMPLETE; it never changes the public NOT_TESTED record. Free text stays local and is not sent in analytics.

For prefire maps, additionally compare doors/cover and chosen route with the current official map, inspect bot variation, and run one route twice. For callouts, walk the 18 positions in the official map and report any mismatch. Attach build/date and exact item ID, not merely “works”. After evidence review, update only the specifically tested map/build, not every map by inference.

## Verification

86 unit/contract tests passed, including 5 new map-data/quiz/acceptance/index-contract tests. Final full lint, TypeScript (inside build), production build and focused lint including the runtime verification script passed. The build generated 121 static entries; map pages themselves are request-time rendered for locale cookies. No production telemetry, rankings or conversion outcome exists for these local changes.

Local production-mode browser acceptance on port 3093 passed:

- Mirage alias search Kitchen selected Market; an intentionally wrong answer exposed the correction, completion offered missed-item retry, and a correct retry yielded 1/1 without another missed-item action. No customer history or cloud data was used.
- Checklist URL preselected Dust 2. Explicitly synthetic build text and five selected passes produced only SELF_REPORTED_PASS while public text remained NOT_TESTED. Editing the build reset all five values to unknown and the result to incomplete. Copy action exercised; no result was submitted to a server. Prefire card navigation also preselected Mirage correctly with fresh unknown values.
- English/Chinese toggle worked. Desktop and 390px mobile screenshots inspected; scrollWidth equaled viewport width. Browser error log empty.
- `node scripts/verify-map-pages.mjs http://localhost:3093` passed all six HTTP 200/H1/canonical/indexability checks, query canonical normalization, Chinese SSR, unknown-map 404 and six unique sitemap entries.
- Screenshots: 2026-09-14-mirage-callouts-desktop.png, 2026-09-14-dust2-callouts-mobile.png, 2026-09-14-training-maps-mobile.png. Source screenshot: 2026-09-14-aimbotz-source.png. These are website/source checks, not CS2 gameplay evidence.
- Temporary browser sessions and local production server closed after verification. No new database or migration needed for this map-page batch; the prior Pro migration remains a separate unreleased prerequisite for prior Pro features.

## Outstanding boundaries

- Actual CS2 client launch, stability and geometry: NEEDS_OWNER_GAME_TEST.
- Full visual radar and exhaustive callout parity: NOT_INCLUDED; starter learning pages are independently useful but do not claim completeness.
- This batch does not complete live controlled-market SERP/domain-age/backlink research or approve new main commercial keywords; it implements the user-approved acquisition-page candidates from the previous source audit.
- Deployment: NOT_REQUESTED. Preserve the unrelated advertising worktree and prior uncommitted Pro work.
