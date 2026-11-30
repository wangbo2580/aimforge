# /guides/donk-sens — Differentiation & Build-Time Route Audit

Task: task_36886908376a48e48300 (audit before implementing the 'donk sens' guide page).
Base commit: d6688fe1104b. Evidence below is read directly from the supplied repository files.

## 1. Existing guide inventory (src/data/guides.ts)

Guides are data-driven: `src/app/guides/[slug]/page.tsx` renders any slug in the `guides` array, and `generateStaticParams()` builds from `getAllGuideSlugs()`. Every entry below exists at build time:

1. improve-aim-cs2
2. gridshot-guide
3. tracking-aim-guide
4. sensitivity-guide
5. warm-up-routine
6. best-cs2-settings-fps
7. cs2-crosshair-guide
8. cs2-spray-control
9. cs2-valorant-sensitivity-convert
10. best-mouse-for-cs2
11. lowest-cs2-premier-rating
12. cs2-failed-to-connect-ranked-fix
13. cs2-rank-distribution
14. how-many-wins-to-rank-up-cs2
15. cs2-ranking-system-explained
16. how-long-to-rank-up-cs2
17. why-not-ranking-up-cs2

There is **no** existing guide about donk or any specific player's sensitivity. The closest topics are `sensitivity-guide` (generic how-to-choose-sens education, no player-specific answer) and the rating/rank cluster (unrelated to sens). No duplication risk with any current guide as long as the new page stays player-specific and answer-first.

## 2. /pro/donk exists at build time

`src/data/pro-players.ts` contains a player with `slug: 'donk'`, so `/pro/donk` renders via the dynamic pro route and is emitted into sitemap.xml by `getAllPlayerSlugs()`. Its relevant verified fields: `sensitivity: 1.25`, `dpi: 800`, `edpi: 1000`, `cm360: 41.56`, `lastUpdated: '2026-10-09'`, `settingsSource` dated 2026-10-09 (prosettings.net snapshot).

### Differentiation plan vs /pro/donk

/pro/donk is a full settings snapshot: crosshair share code + description, gear (mouse, mousepad, keyboard, monitor, headset), resolution/aspect/scaling, viewmodel, achievements, FAQ blocks, downloadable autoexec, and playstyle analysis. It is reference-style, not query-answer-style.

/guides/donk-sens will be differentiated by structure and intent:

- **Direct answer first, visible in the first screen**: donk plays CS2 at **1.25 sensitivity @ 800 DPI = 1000 eDPI (~41.56 cm/360)**. /pro/donk buries these numbers inside a full profile; the guide leads with them.
- **Query-worded metadata**: title, meta description and H1 use the 'donk sens' wording ('donk sens' / "What sens does donk use?"). /pro/donk's metadata is player-profile wording, not the short-form query.
- **Why-it-works note**: a short explanation of what ~1000 eDPI / 41.56 cm/360 implies for an entry fragger (fast swings, arm+hybrid aiming) — framed as context, not a copying prescription, consistent with the analysis.suitableFor disclaimer on /pro/donk.
- **How to copy the setup**: a step list (set DPI stage in mouse software, set sensitivity 1.25 in CS2 settings, verify eDPI with the eDPI calculator) — actionable, which the profile page is not.
- **No duplicated blocks**: no crosshair code, no gear table, no resolution/viewmodel sections, no FAQ list, no autoexec — those stay exclusive to /pro/donk, and the guide links to /pro/donk for the full snapshot.

## 3. Build-time-existing routes safe to link

Verified to exist (file present in `src/app/...` or generated from data arrays present in the snapshot):

| Route | Evidence | Use on the page |
|---|---|---|
| `/pro/donk` | `src/data/pro-players.ts` slug 'donk' + sitemap dynamic pro routes | Required link: full settings snapshot |
| `/tools/edpi-calculator` | `src/app/tools/edpi-calculator/page.tsx` + explicit sitemap static route | Required practice/training tool link (verify 800 × 1.25 = 1000 eDPI) |
| `/tools/sensitivity-converter` | sitemap static route | Optional secondary tool link |
| `/guides` | `src/app/guides/page.tsx` | Breadcrumb / related link |
| `/play`, `/play/gridshot`, `/play/tracking`, `/play/flicking`, `/play/quick-warmup`, `/play/warmup` | sitemap static routes | Optional practice CTA |
| `/pro` | sitemap static route | Optional (broader hub) |

**Recommended link set for the page**: `/pro/donk` (full snapshot) and `/tools/edpi-calculator` (practice/training tool — satisfies the requirement with the strongest content match: its benchmarks table already includes donk's 1000 eDPI). Optionally `/play` as the end-of-page practice CTA, mirroring GuideDetailContent's built-in CTA.

Note on link rendering: guide content is rendered through the simple markdown renderer in `GuideDetailContent.tsx`, which converts `[text](/path)` into `<a href>`. Links in the guide body are plain anchors, so every path in the body must resolve — stick to the table above.

## 4. Sibling guides: definitive answer

- **`/guides/donk-sensitivity` does NOT exist.** No `donk-sensitivity` slug in `guides.ts`; routes come solely from that array.
- **`/guides/donk-dpi` does NOT exist.** Same verification.

**Conclusion: the new page must NOT emit links to either sibling route.** If a future task adds those slugs to `guides.ts`, cross-links may be added then. Linking to them now would create dead routes that also fail the 'every internal link resolves' acceptance criterion.

## 5. Sitemap inclusion (automatic)

`src/app/sitemap.ts` maps `getAllGuideSlugs()` to `/guides/{slug}` entries. Adding the `donk-sens` entry to `guides.ts` automatically lists `/guides/donk-sens` in sitemap.xml — no sitemap.ts edit needed for the implementation task.

## 6. Recommended content skeleton for the implementation task

1. H1 + opening: direct answer (1.25 sens @ 800 DPI = 1000 eDPI, ~41.56 cm/360), linked to /pro/donk.
2. 'Why this sens works for donk' — short why-it-works section (entry-frag speed, swing duels), with the not-a-prescription caveat.
3. 'How to copy donk's sens' — 3-step list, linking /tools/edpi-calculator for verification and optionally /play to test it.
4. Keep body links limited to routes in the Section 3 table; no sibling-guide links.
5. Metadata using 'donk sens' wording; title < 60 chars including the '| CS2 Practice' suffix convention used by `[slug]/page.tsx`.
