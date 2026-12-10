# Release: /guides/donk-sensitivity guide

- **Change:** Add guide page `/guides/donk-sensitivity` (donk sensitivity tutorial)
- **Task:** task_f389e607e0c2436883e8 — Verify preview and gate go-live on owner approval
- **Verified state:** base commit `876073411a8d` on `shipsite/change-chg-cda9218b8ec24e0681be-v1` (authoring patch `752c5999f759` + review artifact integrated)
- **Verifier:** Shipsite platform agent
- **Go-live status:** ⛔ **BLOCKED — pending owner approval** (do not merge or deploy to production until §4 is completed)

## 1. Preview verification targets

The preview build serves `/guides/donk-sensitivity` through the existing guide detail route (`src/app/guides/[slug]/page.tsx`); no new route code was needed. Static verification evidence, to be confirmed by the runtime's preview checks (results recorded by the pipeline, not self-reported here):

| Check | Evidence in repo at base `876073411a8d` | Expected preview result |
|---|---|---|
| Route resolves (200) | `generateStaticParams()` emits `slug: 'donk-sensitivity'` from `getAllGuideSlugs()`; `getGuideBySlug('donk-sensitivity')` returns the entry from `src/data/guides.ts` | `GET /guides/donk-sensitivity` → 200 |
| H1 targets donk sensitivity in CS2 | `guide.title` = `donk Sensitivity in CS2: 1.25 Sens @ 800 DPI (1000 eDPI)` rendered as the page H1 by the shared guide detail template | H1 matches the title above |
| Meta description mentions 1.25 sens @ 800 DPI / 1000 eDPI | `guide.description` contains `1.25 sens @ 800 DPI = 1000 eDPI ≈ 41.6 cm/360` | `<meta name="description">` includes both phrases |
| Robots meta | No `robots` restriction in the guide route metadata; `next.config.ts` `X-Robots-Tag: noindex` headers cover only `/admin/feedback`, `/api/admin/feedback`, `/account/experiments`, `/api/sensitivity-experiment` — not `/guides/**` | `index, follow` (default) |
| Canonical URL | `generateMetadata` sets `alternates.canonical: '/guides/donk-sensitivity'` | `<link rel="canonical" href="https://www.cs2practice.com/guides/donk-sensitivity">` |
| Sitemap inclusion | `src/app/sitemap.ts` derives guide URLs from `getAllGuideSlugs()` → `/guides/donk-sensitivity` emitted (monthly, priority 0.7) | Present in `/sitemap.xml` |

Content-accuracy and format requirements (identity, numbers, required links, non-duplication with `/pro/donk`) were verified in `review.md` (verdict: PASS); this release step only re-checks serving/SEO behavior.

## 2. Required checks (build)

Owned by the runtime / repository CI and recorded there — not self-reported in this artifact. Static observation relevant to it: the guide page is served entirely by pre-existing route/data code that has been in the build before; the only change-content addition is the plain object literal in `src/data/guides.ts` already validated by the review pass, so no build regression is expected from it.

## 3. Go-live gate

Per the change acceptance: **the page goes live only after the owner reviews the preview and approves.** Until §4 is signed:

- ⛔ No merge to production
- ⛔ No deploy/release to production
- ✅ Preview environment may serve `/guides/donk-sensitivity` for owner review

No production merge or deploy has been executed as part of this task.

## 4. Owner approval record (complete before go-live)

> Fill in this section only after the owner has explicitly reviewed the preview and approved. Do not pre-fill.

- **Owner reviewed preview:** ☐ yes — preview URL: _<fill in>_ , date/time (UTC): _<fill in>_
- **Owner approval statement:** _<paste or paraphrase the owner's explicit approval message>_ 
- **Approved by:** _<owner identity>_ 
- **Approved at:** _<ISO 8601 timestamp>_ 
- **Build check result at approval:** _<record from runtime/CI>_ 
- **Go-live unlocked by:** _<name/agent + date>_

## Acceptance checklist

- [x] Preview requirements verified by configuration evidence (§1); runtime preview checks to record actual 200/meta/canonical/sitemap results
- [x] Required `build` check left to runtime/CI, not self-reported (§2)
- [x] Go-live gate documented and currently BLOCKED pending owner approval (§3)
- [ ] Owner approval recorded in §4 — pending; this is the explicit go-live precondition
- [ ] Production merge/release — must remain unexecuted until §4 is complete
