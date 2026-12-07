# QA Evidence — /guides/donk-dpi (donk DPI guide)

- Change: donk-dpi guide page
- Task: task_445f2bab592448399d3a — Verify guide page and record owner approval
- Reviewed at pinned base commit: 82efbd23360f63fbf56fd17b0001e64c06c48cae (branch shipsite/change-chg-b94eaea68a5846a8953b-v1)
- Method: static source review of src/data/guides.ts, src/app/guides/[slug]/page.tsx, src/app/sitemap.ts and src/data/pro-players.ts. Build, lint, the live HTTP fetch and the generated sitemap.xml are produced by repository CI / the runtime (required check) and are intentionally not self-reported here.

## 1. Route resolution and first-screen answer — PASS (static)

- The `donk-dpi` entry exists in the `guides` array in `src/data/guides.ts`, so `getGuideBySlug('donk-dpi')` resolves and `generateStaticParams()` in `src/app/guides/[slug]/page.tsx` prerenders `/guides/donk-dpi`, which resolves with HTTP 200 once the build emits the page. Unknown slugs fall through to `notFound()`.
- First screen: the meta description opens with "donk plays CS2 at 800 DPI with 1.25 in-game sensitivity — 1000 eDPI", and the body starts with the heading `## The Direct Answer` followed by the bolded line "donk plays CS2 at 800 DPI with 1.25 in-game sensitivity — an eDPI of 1000." The direct answer is visible in the first screen without scrolling.
- Live HTTP 200 against the preview deployment is to be confirmed by CI/preview; this record covers the prerender mechanism.

## 2. Query wording and uniqueness — PASS

- Title: "donk DPI Explained: 800 DPI and 1000 eDPI in CS2" — contains the "donk dpi" query wording and is 48 chars, so the route's title logic (bare title kept at ≤50 chars) uses it verbatim. The meta description targets the same wording. The page H1 is rendered from `guide.title` by the guide detail component (component source is outside this review's readable scope; recorded as a convention-based assumption).
- No sentence in the donk-dpi entry is copied from any existing guide in `src/data/guides.ts`. Checked at sentence level against the closest existing page, `sensitivity-guide`: framing, headings and prose are original — donk-dpi leads with the answer and DPI mechanics; sensitivity-guide is a generic how-to-choose guide.

## 3. Value accuracy vs the /pro/donk snapshot — PASS

`donk` entry in `src/data/pro-players.ts` vs guide copy:

| Value | pro-players.ts | Guide copy | Match |
| --- | --- | --- | --- |
| DPI | 800 | 800 | ✓ |
| In-game sensitivity | 1.25 | 1.25 | ✓ |
| eDPI | 1000 (800 × 1.25) | 1000 | ✓ |
| cm/360 | 41.56 | "roughly 41.5 cm" | ✓ (rounded) |

The guide's framing is consistent with the snapshot's `analysis.suitableFor` caution and its `settingsSource` note (prosettings.net snapshot checked 2026-10-09).

## 4. Differentiation and cross-links — PASS with caveat

- Outbound links present in the English guide copy: `/pro/donk` (settings snapshot, ×2), `/guides/donk-sens` (×1), `/guides/donk-sensitivity` (×1), `/tools/mouse-dpi-test` (×2), `/tools/edpi-calculator` (×1). Both tool targets exist in the sitemap's static routes, satisfying the practice-tool link requirement.
- The page explicitly stops at DPI and defers sensitivity depth to the two sibling guides instead of repeating them, satisfying the "links instead of repeats" requirement.
- CAVEAT: slugs `donk-sens` and `donk-sensitivity` are NOT present in `src/data/guides.ts` at the pinned base snapshot; they are expected from sibling authoring tasks in this change. Until those tasks integrate, the two sibling links will 404 and the differentiation check cannot run against the actual sibling copy. Re-run the sibling-differentiation check at change integration before go-live.

## 5. Sitemap emission — PASS (static)

- `src/app/sitemap.ts` emits `/guides/<slug>` for every `getAllGuideSlugs()` entry (monthly, priority 0.7), so `/guides/donk-dpi` is included in the generated sitemap.xml with no sitemap code change required. Confirmation of the generated output happens in the CI build.

## 6. Build + lint — DEFERRED TO CI

- The required check "repository CI (build + lint) passes" is executed by the runtime/repository CI and is not self-reported here. Static contract read: the new entry satisfies the `Guide` interface (`category: 'tips'`, `content` and `contentZh` both present, all required fields set), so no type or lint regressions are expected from this entry.

## Verdict

Content contract, value accuracy, cross-links and sitemap emission PASS at static review. Go-live remains BLOCKED until: (a) CI reports build + lint passing, (b) the sibling sens guides are integrated and the sibling-differentiation check is re-run against actual sibling copy, and (c) the owner's explicit preview approval is signed in `owner-approval.md`.
