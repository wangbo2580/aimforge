# QA: /guides/donk-sens — route, links, sitemap, differentiation

Task: task_8db05ce0a0514b5c869f (QA route, links, sitemap and differentiation)
Change: Add guide page /guides/donk-sens (donk sens quick answer)

Evidence method: static inspection of the integrated source containing the implemented `donk-sens` guide. This document does not run builds or servers: `lint` and `build` are executed by runtime/CI as this task's required checks, the live HTTP check happens in the runtime preview, and owner preview + explicit approval remain owner gates before go-live.

## 1. Route exists and the direct answer is above the fold

- `src/app/guides/[slug]/page.tsx` prerenders every slug from `getAllGuideSlugs()` via `generateStaticParams()` and only calls `notFound()` when `getGuideBySlug(slug)` misses. `donk-sens` is present in `src/data/guides.ts`, so `/guides/donk-sens` is a prerendered route (HTTP 200) at build time and at runtime.
- First screen: the body opens with `## The Direct Answer`, and the next line is the bolded answer — donk plays CS2 at 1.25 sensitivity @ 800 DPI — 1000 eDPI — rendered directly under the page heading. All three values (1.25 sens, 800 DPI, 1000 eDPI) are the first content on the page; the math (800 × 1.25 = 1000, ≈41.5 cm/360) follows in the same paragraph.
- Query wording: title is `donk sens (CS2): 1.25 Sens @ 800 DPI, 1000 eDPI` (≤50 chars, so the metadata title becomes that plus ` | CS2 Practice`); the meta description begins with `donk sens answered: donk plays CS2 at 1.25 sensitivity @ 800 DPI — 1000 eDPI…`; the page heading (guide title) leads with the exact query phrase `donk sens`.

## 2. Every internal link resolves to a build-time-existing route

Links emitted by the page (identical set in the English and Chinese bodies):

| Target | Where on the page | Exists at build time | Evidence |
|---|---|---|---|
| `/pro/donk` | The Direct Answer; Where the Depth Lives | Yes | `donk` pro entry drives `/pro/[slug]` and the sitemap |
| `/tools/edpi-calculator` | Copy the Setup in Three Steps | Yes | static route in `src/app/sitemap.ts` |
| `/play/gridshot` | Copy the Setup in Three Steps | Yes | static route in `src/app/sitemap.ts` |
| `/guides/donk-sensitivity` | Where the Depth Lives | Yes | slug in `src/data/guides.ts`, prerendered by `/guides/[slug]` |
| `/guides/donk-dpi` | Where the Depth Lives | Yes | slug in `src/data/guides.ts`, prerendered by `/guides/[slug]` |

- The sibling-guide links to `/guides/donk-sensitivity` and `/guides/donk-dpi` are emitted only because both routes exist in the codebase at build time — exactly the condition the change allows. No link on the page points at a route that does not exist.
- Inbound references: `/guides/donk-dpi`, `/guides/donk-sensitivity` and `/guides/cs2practice` already link to `/guides/donk-sens`; audit.md §6 flagged them as pending until this route existed — they now resolve.

## 3. sitemap.xml includes /guides/donk-sens

- `src/app/sitemap.ts` derives guide entries from `getAllGuideSlugs()` as `${BASE_URL}/guides/${slug}` (priority 0.7, monthly). With `donk-sens` in the guide data, `https://www.cs2practice.com/guides/donk-sens` is emitted into sitemap.xml. No sitemap change was needed; none was made.

## 4. Differentiation confirmed

- vs `/pro/donk`: the page repeats only the three numbers (1.25 / 800 / 1000 eDPI, consistent with the dated snapshot so the pages cannot contradict each other) and explicitly carries none of the snapshot content — no crosshair code, no resolution/viewmodel/gear, no settings-source metadata; it links to `/pro/donk` for all of that.
- vs `/guides/donk-sensitivity` (deep dive): that sibling owns the data-date/source-verification block, the pro-eDPI range comparison and the two-week copy-or-not protocol. `donk-sens` is the 3-minute quick answer: answer → one why-note (why 1000 eDPI fits entry duels) → three copy steps → links out. No range comparison, no adaptation timeline.
- vs `/guides/donk-dpi`: that sibling owns the DPI half (what DPI is, why 800 is the pro standard, driver setup, DPI verification). `donk-sens` treats DPI only as one half of the eDPI pair and links there for depth.
- vs the other 17 guides: all are generic training/ranking/gear content; none is a single-player factual quick answer, and none uses the short-form phrase `donk sens` in title, heading or meta description (the nearest neighbor, `donk-sensitivity`, is titled as the long-form `donk Sensitivity in CS2: …`).
- Full pre-implementation inventory and overlap matrix: `docs/shipsite/changes/donk-sens/audit.md`.

## 5. Defect found by QA and fixed in this task

The implemented `donk-sens` body contained an over-escaped backtick in `src/data/guides.ts`, on the step-2 console-command line in both the English and Chinese Markdown template literals. The file held `\\` immediately followed by an unescaped backtick; inside a template literal `\\` is already a complete escape, so the following backtick terminates the string early — a syntax error that fails `lint`/`build`:

```text
before: 2. **Enter \\`sensitivity 1.25\\` in CS2**, then type \\`sensitivity\\` in the console once to confirm it took.
after:  2. **Enter \`sensitivity 1.25\` in CS2**, then type \`sensitivity\` in the console once to confirm it took.
```

The Chinese line was repaired identically. This repair is why the QA task writable scope was expanded to include `src/data/guides.ts`. Nothing else in the guide data was changed: route generation, links, sitemap derivation and metadata were already correct.

## 6. Acceptance status

| Criterion | Status | Where |
|---|---|---|
| `/guides/donk-sens` HTTP 200 with direct answer in first screen | verified in source (prerendered route; answer is the first body content); live HTTP check runs in the runtime preview | §1 |
| every internal link resolves to an existing route | verified — 5 targets, all build-time-existing | §2 |
| sibling-guide links only where routes exist | verified — `/guides/donk-sensitivity` and `/guides/donk-dpi` exist at build time | §2 |
| sitemap.xml includes `/guides/donk-sens` | verified — derived from guide slugs | §3 |
| differentiation vs `/pro/donk` and existing guides | verified | §4 + audit.md |
| `lint` / `build` | run by runtime/CI after this patch; §5 removes the syntax error that would have failed them | required checks |
| owner preview + explicit approval | pending — owner gate before go-live | — |
