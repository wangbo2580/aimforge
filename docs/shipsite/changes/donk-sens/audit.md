# Audit: donk-sens guide page (pre-implementation)

Scope of this audit: read all existing guide entries, the `/pro/donk` content, and the route/sitemap source; document how the new `/guides/donk-sens` page will be differentiated and which target routes exist at build time so no dead links are emitted.

## 1. Existing guides inventory (build-time, from `src/data/guides.ts`)

Guides are rendered at `/guides/{slug}` by the dynamic route `src/app/guides/[slug]/page.tsx` (with `generateStaticParams` from `getAllGuideSlugs()`), so every slug below is a build-time-existing route:

| Slug | Topic | Overlap risk with donk-sens |
|---|---|---|
| improve-aim-cs2 | General aim fundamentals | None (no pro-specific sens answer) |
| gridshot-guide | Gridshot training technique | None |
| tracking-aim-guide | Tracking aim technique | None |
| sensitivity-guide | Generic "find your perfect sensitivity" | Thematic neighbor (eDPI concepts) but not player-specific |
| warm-up-routine | 15-minute warm-up | None |
| best-cs2-settings-fps | FPS/performance settings | None |
| cs2-crosshair-guide | Crosshair selection | None |
| cs2-spray-control | Recoil control | None |
| cs2-valorant-sensitivity-convert | CS2/Valorant conversion | None |
| best-mouse-for-cs2 | Mouse buying guide | None |
| lowest-cs2-premier-rating | Premier rating floor | None |
| cs2-failed-to-connect-ranked-fix | Connection troubleshooting | None |
| cs2-rank-distribution | Rank percentiles | None |
| how-many-wins-to-rank-up-cs2 | Wins-per-rank math | None |
| cs2-ranking-system-explained | Ranking system | None |
| how-long-to-rank-up-cs2 | Rank-up timelines | None |
| why-not-ranking-up-cs2 | Stuck-rating diagnostics | None |
| **donk-dpi** | donk's 800 DPI / 1000 eDPI, what DPI means, how to set/verify DPI | Closest sibling #1 — DPI-focused; links to `/guides/donk-sens` as the "quick reference" for his sens |
| **donk-sensitivity** | donk's 1.25 sens @ 800 DPI / 1000 eDPI, pro-range comparison, whether to copy | Closest sibling #2 — already leads with the same numbers; deep-dive + adaptation angle |

Conclusion: **no existing guide slug is `donk-sens`**, and no existing page is structured as a short-form "donk sens" quick answer. `/guides/donk-sens` is a free, non-conflicting slug.

## 2. `/pro/donk` content summary (from `src/data/pro-players.ts`)

- Sensitivity **1.25**, DPI **800**, eDPI **1000**, cm/360 **41.56**, zoom sensitivity 1.0
- Team Spirit, entry fragger; resolution 1280x960 4:3 stretched; viewmodel fov 68
- Crosshair: reconstructed from published parameters (length 3, thickness 2, gap 1, ref height 960) — explicitly labeled "not a captured personal share code"
- Gear: ZOWIE x donk mouse (unreleased), SteelSeries QcK Large, Wooting 80HE+ Frost, ZOWIE XL2586X+, HyperX Cloud III
- Settings source: prosettings.net snapshot, checkedAt `2026-10-09`, with an explicit caution that it is a snapshot, not a live capture
- `analysis.settingsContext` already states the 800 × 1.25 = 1000 eDPI / 41.56 cm/360 math

## 3. Differentiation plan for `/guides/donk-sens`

The new page answers the search query **"donk sens"** (short-form intent). Structure, in order:

1. **Direct answer first, in the first screen**: donk plays CS2 at **1.25 sensitivity @ 800 DPI = 1000 eDPI** (~41.5 cm/360).
2. **Short why-it-works note**: what 1000 eDPI feels like — why the medium-fast value fits donk's aggressive entry-duel style (arm aiming with wrist micro-adjust; fast enough for 180° swings, controlled enough for mid-range taps).
3. **How to copy the setup**: set 800 DPI in the mouse driver, `sensitivity 1.25` in CS2, keep the pairing together (do not copy only one half of the equation), verify DPI before trusting it.
4. **Differentiation vs `/pro/donk`**: the pro page is a full dated settings snapshot (crosshair code, resolution, viewmodel, gear, settings source). The guide will **not** duplicate gear tables, crosshair codes, or the snapshot sourcing; it links to `/pro/donk` for all of that.
5. **Differentiation vs `/guides/donk-sensitivity`** (the deep-dive sibling): that page covers data dating/source verification, the pro eDPI range comparison, and a two-week copy-or-not protocol. `donk-sens` stays a short quick-answer page: answer, one why-note, copy instructions, links out. No pro-range percentile discussion, no adaptation timeline.
6. **Differentiation vs `/guides/donk-dpi`**: that page explains the DPI half (what DPI is, why 800 is the pro standard, driver setup, DPI verification). `donk-sens` only references DPI as one of the two numbers and links there for depth.
7. **Differentiation vs `/guides/sensitivity-guide`**: that page is a generic find-your-own-sens tutorial; the new page is a single-player factual answer.
8. Metadata: Title, meta description, and H1 use the "donk sens" wording (e.g. H1 "donk sens in CS2: 1.25 sensitivity, 800 DPI, 1000 eDPI"); no existing page uses that phrasing.

## 4. Build-time-existing routes safe to link

Verified against the supplied source (data files + `src/app/sitemap.ts`):

| Route | Exists at build time? | Evidence |
|---|---|---|
| `/pro/donk` | **Yes** | `donk` entry in `proPlayers` (`getAllPlayerSlugs()` drives `/pro/[slug]` and sitemap) |
| `/tools/edpi-calculator` | **Yes** | `src/app/tools/edpi-calculator/page.tsx` present; listed in sitemap static routes. **Use this as the required practice/training tool link.** |
| `/tools/mouse-dpi-test` | Yes | sitemap static route |
| `/tools/sensitivity-converter` | Yes | sitemap static route |
| `/play`, `/play/gridshot`, `/play/tracking`, `/play/flicking`, `/play/quick-warmup` | Yes | sitemap static routes |
| `/guides` hub | Yes | `src/app/guides/page.tsx` |
| **`/guides/donk-sensitivity`** | **Yes — definitively exists** | Slug present in `src/data/guides.ts`, rendered by `/guides/[slug]` via `generateStaticParams` |
| **`/guides/donk-dpi`** | **Yes — definitively exists** | Same mechanism |
| `/guides/sensitivity-guide` | Yes | Same mechanism |
| `/` (home) | Yes | Root page; sitemap static route |

Per the change rules, cross-links to `/guides/donk-sensitivity` and `/guides/donk-dpi` **are allowed** because both routes exist at build time.

## 5. Sitemap

`src/app/sitemap.ts` generates `{BASE_URL}/guides/{slug}` for every slug returned by `getAllGuideSlugs()`. Adding the `donk-sens` entry to `src/data/guides.ts` therefore automatically lists `/guides/donk-sens` in sitemap.xml — no sitemap code change is required for the change task.

## 6. Notes and risks

- The existing `donk-sensitivity` and `donk-dpi` guides, and `Cs2practiceContent.tsx`, already reference `/guides/donk-sens` in their copy. Until the new page is added, that is a pending route; the donk-sens change itself closes it.
- `/guides/donk-sensitivity` and `/guides/donk-dpi` link out to `/` as a "guides hub", which actually resolves to the site home, not `/guides`. Not this change's scope, but flagging for the owner.
- `/pro/donk` numbers and the settings-source date (`2026-10-09`) should be echoed, not re-derived: the guide must state the same values (1.25 / 800 / 1000 eDPI) so the pages do not contradict each other.
- Acceptance also requires owner preview and explicit approval before go-live; this audit makes no claims about builds, previews, or verification runs.
