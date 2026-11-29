# Review: /guides/donk-sensitivity guide

- **Change:** Add guide page `/guides/donk-sensitivity` (donk sensitivity tutorial)
- **Task:** task_b544de3fe4af4c1e980e — Review donk sensitivity guide for accuracy, SEO, and format
- **Reviewed state:** base commit `a4521d625751` with the authoring patch `752c5999f759` (`src/data/guides.ts`) integrated
- **Reviewer:** Shipsite review agent
- **Verdict:** PASS — content is accurate, complete, and format-consistent; no corrections to `src/data/guides.ts` were required

## 1. Fact check — eDPI / cm/360 math and identity

Source of truth: `src/data/pro-players.ts`, donk entry (`slug: 'donk'`, `lastUpdated: '2026-10-09'`, settingsSource prosettings.net checked 2026-10-09).

| Claim in guide | pro-players.ts | Check |
|---|---|---|
| Sensitivity 1.25 | `sensitivity: 1.25` | ✅ |
| DPI 800 | `dpi: 800` | ✅ |
| eDPI 1.25 × 800 = 1000 | `edpi: 1000` | ✅ arithmetic correct |
| ≈ 41.6 cm/360 | `cm360: 41.56` | ✅ see recomputation below |
| 1280x960 stretched (4:3) | `resolution: '1280x960'`, `aspectRatio: '4:3'`, `scalingMode: 'Stretched'` | ✅ |
| donk = Danil Kryshkovets, Team Spirit, entry fragger | `realName: 'Danil Kryshkovets'`, `team: 'Team Spirit'`, `role: 'Entry Fragger'` | ✅ |
| HLTV #1 of 2024, youngest ever | donk `analysis.playstyle` | ✅ consistent with repo data |

**cm/360 recomputation** (CS2 default yaw 0.022° per count, the same constant the repo uses in the donk analysis):

`360 / (0.022 × 1.25 × 800) × 2.54 = 360 / 22 × 2.54 = 16.3636 in × 2.54 = 41.56 cm`

→ the guide's '≈ 41.6 cm/360' and pro-players' `41.56` agree. ✅

**Relative-band claim spot check** ('1000 eDPI sits at the faster end of the pro rifler band, roughly 600–1000 eDPI'): rifle-role players in the dataset span 660 (b1t) to 1200 (Ax1Le); 14 of the 16 sit at or below 1000 eDPI and huNter- is also at exactly 1000. 'Faster end' holds and the hedged 'roughly 600–1000' is a fair description of the common range. ✅ (No correction needed; exact bounds vary by which roles are counted.)

## 2. Required links — all five present and resolvable

Checked in both `content` (EN) and `contentZh` (ZH).

| Required link | EN anchor | ZH anchor | Route resolves |
|---|---|---|---|
| /pro/donk | 'donk pro settings page' | 'donk 选手页' | ✅ dynamic — `getAllPlayerSlugs()` includes `donk` |
| /play/warmup | 'warm-up routine' | '热身流程' | ✅ static route in `src/app/sitemap.ts` |
| /play/routines/rifle-entry | 'rifle-entry warm-up' | '步枪突破热身' | ✅ static route in `src/app/sitemap.ts` |
| /tools/edpi-calculator | 'eDPI calculator' | 'eDPI 计算器' | ✅ static route in `src/app/sitemap.ts` |
| /tools/sensitivity-converter | 'sensitivity converter' (×2) | '灵敏度换算器' (×2) | ✅ static route in `src/app/sitemap.ts` |

All five use relative internal links, consistent with the link style of the other guides.

## 3. Non-duplication with /pro/donk

- The guide's only settings payload is the five headline numbers (sens / DPI / eDPI / cm/360 / resolution) needed to answer the search directly; it explicitly defers the rest: 'For the full current snapshot — crosshair code, viewmodel, gear and peripherals — see the donk pro settings page. This guide deliberately does not repeat that snapshot.'
- Verified absent from the guide: crosshair share code or parameters, zoom sensitivity, viewmodel values, mouse/keyboard/mousepad/monitor/headset list, settingsSource note. Those remain exclusive to `/pro/donk`.
- The guide body is explainer + tutorial (eDPI, cm/360, why-low-sens, copy-or-not, how-to-test), which `/pro/donk` does not cover. `/pro/donk` stays the settings snapshot. ✅

## 4. Format / style match with existing /guides/ entries

The new entry conforms to the `Guide` interface in `src/data/guides.ts`:
- All required fields present: `slug`, `title`, `titleZh`, `description`, `descriptionZh`, `category`, `readTime`, `publishedAt`, `author`, `content`, `contentZh`; optional `updatedAt` present.
- `category: 'intermediate'` is a valid literal of the union type.
- `author: 'CS2 Practice Team'` matches every other entry.
- Bilingual structure mirrors existing entries; Markdown conventions (`##` sections, bolded key numbers, ordered how-to steps) match the corpus.
- `readTime: 7` is consistent with the ~1,000-word English body.
- `publishedAt`/`updatedAt` of `2026-10-09` align with the donk data snapshot date, a sensible freshness signal.

## 5. SEO acceptance

- **Title / H1:** `donk Sensitivity in CS2: 1.25 Sens @ 800 DPI (1000 eDPI)` — 56 characters, front-loads 'donk sensitivity in CS2'. Because it exceeds the 50-char threshold in `generateMetadata` (`src/app/guides/[slug]/page.tsx`), it is used as-is without the ` | CS2 Practice` suffix — no truncation risk. The page H1 renders from `guide.title` via the shared guide detail template used by all `/guides/*` pages.
- **Meta description:** contains '1.25 sens @ 800 DPI = 1000 eDPI ≈ 41.6 cm/360' plus the player identity — satisfies the acceptance wording.
- **Canonical:** `generateMetadata` sets `alternates.canonical: '/guides/donk-sensitivity'` for every guide slug, including this one. ✅
- **Robots:** no `robots` restriction on the page and no `X-Robots-Tag: noindex` header applies to `/guides/**` in `next.config.ts` (headers only cover admin/feedback/experiments paths) → default `index, follow`, identical to existing guide pages. ✅
- **Sitemap:** `src/app/sitemap.ts` derives guide URLs from `getAllGuideSlugs()`, so `donk-sensitivity` is emitted automatically (`/guides/donk-sensitivity`, monthly, priority 0.7). No sitemap edit was needed. ✅

## 6. Content coverage of the search intent

- Direct answer up top: identity + 1.25 @ 800 = 1000 eDPI ≈ 41.6 cm/360 + 1280x960 stretched. ✅
- Plain-word explanations of eDPI and cm/360, including the worked multiplication. ✅
- Why pros go slow (precision, repeatability, spray control, endurance) plus the honest turn-speed trade-off. ✅
- 'Should you copy?' framed as a low-risk test, not a magic fix. ✅
- How-to-test tutorial: apply the numbers → run the free browser rifle-entry warm-up (`/play/routines/rifle-entry`) or `/play/warmup` → compare scores and judge by your own result. ✅
- No pricing or site-structure content. ✅

## 7. Diff scope

- Authoring patch (pipeline record): 1 file / 1 edit — `src/data/guides.ts` only.
- This review patch: adds `docs/shipsite/changes/donk-sensitivity-guide/review.md` only; makes **no** edits to `src/data/guides.ts` (none were needed).
- No existing pages, pricing pages, navigation, or sitemap code were modified by either patch. The authoritative diff is recorded by the runtime at integration.

## 8. Required checks (lint, build)

Owned by the runtime / repository CI and recorded there — not self-reported in this artifact. Static observation relevant to them: the new entry is a plain object literal satisfying the `Guide` interface (valid category literal, all required fields), so no TypeScript or lint regressions are expected from the guide data itself.

## Acceptance checklist

- [x] Review artifact documents the eDPI/cm/360 math fact-check (§1)
- [x] All five required links present and resolvable (§2)
- [x] Non-duplication with /pro/donk documented (§3)
- [x] Only `src/data/guides.ts` (+ this artifact) changed (§7)
- [x] Style matches existing `/guides/` entries (§4)
- [x] H1 targets 'donk sensitivity in CS2'; meta description mentions 1.25 sens @ 800 DPI / 1000 eDPI (§5)
- [x] index/follow robots, canonical URL, and sitemap inclusion verified by configuration (§5)
- [ ] lint/build — executed by runtime/CI (§8; results recorded by the pipeline)
- [ ] Live preview 200 + owner approval — runtime-gated post-review step (change acceptance item; deliberately not claimed here)
