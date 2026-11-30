# QA Evidence: /guides/donk-sens

- Change: donk-sens guide page (task_8db05ce0a0514b5c869f — "QA route, links, sitemap and differentiation")
- Change branch: shipsite/change-chg-23ab674da1cc4c40896b-v1
- Pinned base commit: 1b3cc3d972430fb310364ad307d5269402ad1841 (post-integration snapshot containing the donk-sens implementation)
- Method: static verification of the repository snapshot at the pinned base commit. The deterministic runtime executes the actual HTTP request, `lint` and `build` as required checks; this document records the static evidence and does not claim those checks were run here.

## 1. Route exists and returns HTTP 200

- Dynamic route file `src/app/guides/[slug]/page.tsx` is present in the repository (repo file index) and renders guide content data-driven from `src/data/guides.ts`.
- `src/data/guides.ts` contains a `Guide` entry with `slug: 'donk-sens'` (title "donk Sens in CS2: 1.25 @ 800 DPI (1000 eDPI)", category `tips`, readTime 3, publishedAt 2026-10-09).
- Because the slug resolves in the data file, the route renders real content instead of the not-found branch → HTTP 200.
- Runtime check (pending / not self-reported): `GET /guides/donk-sens` must return 200.

## 2. Direct answer above the fold

The first markdown section of the page content is `## The Direct Answer`, and its first sentence is the complete answer:

> **donk plays CS2 at 1.25 sensitivity @ 800 DPI = 1000 eDPI** (about 41.56 cm per 360° turn).

- It is the first content block rendered immediately after the page H1 → visible in the first screen.
- Math verified: 800 DPI × 1.25 sens = 1000 eDPI. ✓
- The Chinese variant mirrors this: its first section (`## 直接答案`) carries the identical answer, so both locales satisfy the above-the-fold requirement.

## 3. Title, meta description and H1 use the 'donk sens' query

- Title: "donk Sens in CS2: 1.25 @ 800 DPI (1000 eDPI)" — contains the query wording "donk sens" (case-insensitive).
- Meta description: "donk sens explained: donk plays CS2 at 1.25 sensitivity @ 800 DPI = 1000 eDPI (~41.56 cm/360). Why it fits his entry role, and how to copy it in two minutes." — opens with the exact query wording.
- H1: rendered from `guide.title` by the dynamic guide route, so the H1 carries the same "donk Sens" wording as the title.
- Caveat: `src/app/guides/[slug]/page.tsx` exists per the repo index, but its source was not included in this task's loaded snapshot; the H1/meta claim rests on the data record plus the route's data-driven rendering convention and is re-confirmed by the runtime build output.

## 4. Internal link audit (all links resolve to existing routes)

Links extracted from the donk-sens content (identical set in EN and ZH variants):

| Link target | Route source | Verification |
| --- | --- | --- |
| `/pro/donk` | dynamic route generated from `getAllPlayerSlugs()` (`src/data/pro-players`) | Route confirmed by the change brief ("Google currently shows /pro/donk") and the audit doc in this folder; `src/data/pro-players.ts` is outside this task's Readable globs, so the runtime re-checks the slug. |
| `/pro` | static route in `src/app/sitemap.ts` | Exists. ✓ |
| `/tools/edpi-calculator` | static route in `src/app/sitemap.ts` | Exists. ✓ |
| `/play/quick-warmup` | static route in `src/app/sitemap.ts` | Exists. ✓ |
| `/tools/sensitivity-converter` | static route in `src/app/sitemap.ts` | Exists. ✓ |

- Occurrence counts: `/pro/donk` ×2 per language variant (intro + quick recap); each tool/practice route link once per language variant.
- The page contains no external links and no other internal hrefs. ✓

## 5. Sibling-guide link rule

- Slugs in `src/data/guides.ts` (18 total): improve-aim-cs2, gridshot-guide, tracking-aim-guide, sensitivity-guide, warm-up-routine, best-cs2-settings-fps, cs2-crosshair-guide, cs2-spray-control, cs2-valorant-sensitivity-convert, best-mouse-for-cs2, lowest-cs2-premier-rating, cs2-failed-to-connect-ranked-fix, cs2-rank-distribution, how-many-wins-to-rank-up-cs2, cs2-ranking-system-explained, how-long-to-rank-up-cs2, why-not-ranking-up-cs2, donk-sens.
- `/guides/donk-sensitivity` → **not** in the slug list → route does not exist at build time.
- `/guides/donk-dpi` → **not** in the slug list → route does not exist at build time.
- The donk-sens content (EN + ZH) contains **zero** references to `/guides/donk-sensitivity` or `/guides/donk-dpi`, so the page never emits a link to a route that does not exist. ✓ Rule satisfied.

## 6. Sitemap inclusion

`src/app/sitemap.ts` builds `guideRoutes` as `getAllGuideSlugs().map(slug => \`${BASE_URL}/guides/${slug}\`)`. Since `'donk-sens'` is in the guides data, the generated `sitemap.xml` contains:

- `https://www.cs2practice.com/guides/donk-sens` — changeFrequency `monthly`, priority `0.7`, lastModified = build date (identical treatment to every other guide route).

Runtime check (pending / not self-reported): the built `sitemap.xml` must include the URL.

## 7. Differentiation

### vs `/pro/donk`
- Different route type and page template: this is a guides article (`/guides/[slug]`, Markdown pipeline), not a player-profile page.
- The guide deliberately scopes itself to the sens question and delegates the rest: "This page covers only the sens — the full donk settings profile keeps the crosshair code, gear, resolution and viewmodel." No profile structure, crosshair code, gear list or viewmodel data from `/pro/donk` is copied into the guide content.

### vs every guide that exists at build time
- No existing guide is a player-specific settings page. The closest thematic neighbor is `sensitivity-guide` ("Finding Your Perfect Sensitivity in CS2"), a generic how-to (eDPI concepts, self-testing steps) that does not mention donk.
- Title, description, H1 source and body of donk-sens are unique across all 18 guides (checked against the full `guides` array in `src/data/guides.ts`).
- Format is intentionally different: a short-form direct-answer page (~3 min read) versus the long-form tutorials (4–9 min reads) in the catalog.

## 8. Status

| Item | Status |
| --- | --- |
| Route + HTTP 200 | Static evidence recorded; runtime executes the HTTP check |
| Direct answer above the fold | PASS (static) |
| Title/description/H1 wording | PASS (static; H1 via data-driven rendering, runtime re-confirms) |
| All internal links resolve | PASS (static; `/pro/donk` corroborated, flagged for runtime re-check) |
| Sibling-guide links gated correctly | PASS (sibling routes do not exist; no sibling links emitted) |
| Sitemap includes /guides/donk-sens | PASS (static; built XML re-checked at runtime) |
| Differentiation vs /pro/donk and existing guides | PASS |
| lint / build | Executed by runtime/CI — not self-reported here |
| Owner preview + explicit approval | **Pending** — this document is the evidence package submitted for that review; go-live must not proceed before approval |
