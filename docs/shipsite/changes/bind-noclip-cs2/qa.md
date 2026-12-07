# QA & Preview Evidence — `/guides/bind-noclip-cs2`

**Change:** Add guide page `/guides/bind-noclip-cs2` (CS2 noclip bind tutorial)
**Task:** task_3cbf08aa485f44449055 — QA and preview verification for the new guide page
**Pinned base commit:** `3985f9a1f4862d9069f6132ca2f5c93dbf5a3ed8`
**Gate status:** 🔴 **GO-LIVE BLOCKED** — a preview must be deployed for owner review and explicit owner approval recorded in §7 before this change goes live.

## Background

The page targets the search query `bind noclip cs2` (variants: cs2 noclip bind, noclip bind cs2, cs2 bind noclip, bind no clip cs2). It leads with the direct answer (`bind v noclip`), explains when it works (`sv_cheats 1` on a local/practice server), why it never works in official matchmaking, and safe practice uses — linking to the long-form `/commands/noclip-bind` page and the practice tools without duplicating them.

## 1. Artifacts

| Artifact | Path | Role |
| --- | --- | --- |
| Guide content | `src/data/guides.ts` (entry `bind-noclip-cs2`) | Page body + metadata source (added by the content task; verified read-only by this task) |
| Dynamic route | `src/app/guides/[slug]/page.tsx` | Prerenders registered slugs; generates title/description/canonical/OG metadata (verified read-only) |
| Backlink | `src/app/commands/noclip-bind/page.tsx` | Link back to `/guides/bind-noclip-cs2` in the intro (present on branch; verified read-only) |
| Sitemap | `src/app/sitemap.ts` | Emits `/guides/<slug>` for every `getAllGuideSlugs()` entry (verified read-only) |
| Contract test | `tests/bind-noclip-guide.test.ts` | **Added by this task** |
| QA evidence | `docs/shipsite/changes/bind-noclip-cs2/qa.md` | **Added by this task** (this file) |

## 2. Acceptance verification matrix

| # | Requirement | Evidence | Status |
| --- | --- | --- | --- |
| 1 | HTTP 200 + direct answer in the first screen | Route is statically prerendered: `generateStaticParams()` in `src/app/guides/[slug]/page.tsx` enumerates `getAllGuideSlugs()`, and `bind-noclip-cs2` is registered in `src/data/guides.ts`, so the URL is generated at build time (unknown slugs → `notFound()` → 404). Body opens with `## The Direct Answer` and the literal `bind v noclip` command before any other section (EN and ZH). Enforced by the contract test. | ✅ Confirmed in source snapshot + enforced by contract test. Live HTTP status on preview: recorded in §6. |
| 2 | Title, meta description, H1 use query wording; no duplication | Rendered `<title>`: `CS2 Noclip Bind: How to Bind Noclip in CS2 \| CS2 Practice` (50 chars ≤ 60). Meta description opens "The direct answer: bind v noclip. This CS2 noclip bind guide…". Slug `bind-noclip-cs2` carries `bind noclip cs2`; title and description both contain `cs2 noclip bind`. The H1 is fed from the same guide title (visual H1 confirmation is part of preview QA, §6). Non-duplication asserted: title differs from `/commands/noclip-bind`; the guide uses the unquoted `bind v noclip` one-liner and contains none of the command page's distinctive blocks. | ✅ Confirmed in source snapshot + enforced by contract test. |
| 3 | Links to `/commands/noclip-bind` + a practice page, with a natural link back | Guide → `[noclip bind command page](/commands/noclip-bind)` (EN + ZH), `[aim training modes](/play)`, `[Gridshot](/play/gridshot)`. Command page intro → `href="/guides/bind-noclip-cs2"` anchored as "quick noclip bind tutorial". Both directions asserted in the contract test. | ✅ Confirmed in source snapshot + enforced by contract test. |
| 4 | URL listed in sitemap.xml | `src/app/sitemap.ts` maps `getAllGuideSlugs()` → `` `${BASE_URL}/guides/${slug}` ``; the registered slug is emitted automatically (documented in the sitemap source comment). Final sitemap.xml output verified at build/preview. | ✅ Confirmed in source snapshot + enforced by contract test; emitted URL confirmed in §6. |

## 3. Deterministic content-contract test

File: `tests/bind-noclip-guide.test.ts` — mirrors the source-inspection pattern of `tests/training-content-contract.test.ts` (plain file reads + assertions; no HTTP, no app imports).

Run:

```bash
node --experimental-strip-types --test tests/bind-noclip-guide.test.ts
```

Covers: route registration/prerendering + canonical; direct-answer-first for EN and ZH; metadata wording and title length; outbound links (command page EN+ZH, `/play`, `/play/gridshot`); backlink from `/commands/noclip-bind`; sitemap enumeration; non-duplication (distinct title; no `bind "n" "noclip"`, `alias "noclip_on"`, `sv_grenade_trajectory_prac_pipreview`, `sv_rethrow_last_grenade`).

## 4. Required checks — lint & build

These are executed by the deterministic runtime / repository CI and are never self-reported here. Record the CI outcomes below.

| Check | Command | Recorded result |
| --- | --- | --- |
| lint | `npm run lint` | ⏳ PENDING — paste CI result |
| build | `npm run build` | ⏳ PENDING — paste CI result; the build log must list `/guides/[slug]` with `bind-noclip-cs2` among the prerendered params |

## 5. Test results

| Suite | Command | Recorded result |
| --- | --- | --- |
| Content contract | `node --experimental-strip-types --test tests/bind-noclip-guide.test.ts` | ⏳ PENDING — paste CI/runtime result |

## 6. Preview verification (fill in once deployed)

| Field | Recorded value |
| --- | --- |
| Preview URL | ⏳ PENDING — deployed by the release pipeline after merge |
| `GET /guides/bind-noclip-cs2` status | ⏳ PENDING — expected `200` |
| Direct answer above the fold | ⏳ PENDING — expected `bind v noclip` visible without scrolling |
| H1 wording | ⏳ PENDING — expected `CS2 Noclip Bind: How to Bind Noclip in CS2` |
| `sitemap.xml` contains `/guides/bind-noclip-cs2` | ⏳ PENDING |
| `<title>` / meta description wording | ⏳ PENDING — expected per §2.2 |
| Not a duplicate of `/commands/noclip-bind` | ✅ Enforced by contract test |

## 7. Owner approval gate (required before go-live)

- [ ] Owner has opened the preview URL in §6 and reviewed the page.
- **Explicit owner approval:** ⏳ **NOT YET RECORDED — go-live is blocked.** Replace this line with a dated sign-off once the owner approves, e.g. `Approved — <owner name>, <YYYY-MM-DD>`.

## 8. Notes

- This task intentionally writes only `tests/bind-noclip-guide.test.ts` and this document. Page content, the backlink and sitemap behavior live in source merged by the content task and are verified read-only here.
- Live HTTP status, preview URL, lint/build/test outcomes and the owner sign-off cannot be produced inside the repo patch; §4–§7 are the recording slots for the runtime/CI and the owner.
- The contract test is a standalone file run with `node --experimental-strip-types` (same mode as the existing `test:game` suites); `package.json` is outside this task's writable claims, so the script list is unchanged.
