# Release: /guides/donk-sens (donk sens quick answer)

Change: donk-sens
Base commit for this task: 459c5a764a90ef4b7d89e6e873af5bedbee17e06

## Scope

- Single page addition: `/guides/donk-sens`, served by the existing dynamic route `src/app/guides/[slug]/page.tsx` from the `donk-sens` entry in `src/data/guides.ts`.
- No site re-planning. No changes to routing, sitemap logic, or any other guide.
- Cross-links on the page resolve only to routes that exist at build time: `/pro/donk`, `/pro`, `/tools/edpi-calculator`, `/play/quick-warmup`, `/tools/sensitivity-converter`. No links are emitted to `/guides/donk-sensitivity` or `/guides/donk-dpi` because those routes do not exist in the codebase at build time.
- The page is included in `sitemap.xml` automatically: `src/app/sitemap.ts` emits `/guides/<slug>` for every slug returned by `getAllGuideSlugs()`, which now contains `donk-sens`.

## Integration plan

### 1. Branch and PR

- Task branches integrate into `shipsite/change-chg-23ab674da1cc4c40896b-v1`.
- Open one PR from that change branch to `main` containing the guide page data change and the change docs (audit.md, qa.md, release.md).
- Required CI check on the PR: **build** (`npm run build` → `next build --webpack`). The PR must not be merged while the build check is red.
- Do not self-report check results; only the runtime or repository CI records them.

### 2. Preview

- Provision a preview deployment from the change branch so the owner can review `/guides/donk-sens` rendered end-to-end (title, meta description, H1, direct answer above the fold, working internal links).
- Preview URL: `_PENDING_ — recorded by the runtime when the preview deployment is provisioned; not claimed here.`

### 3. Owner approval gate (blocking)

- Go-live requires explicit owner approval recorded against the preview URL **before** merge.
- Approval record: `_PENDING_ — must be captured in the owner conversation / approval log before merge. Merging without a recorded explicit approval is prohibited.`

### 4. Go-live

- After: (a) build check green, and (b) explicit owner approval recorded → merge the PR to `main`.
- Post-merge pipeline deploys `main`; verify in production:
  - `GET /guides/donk-sens` returns HTTP 200 with "1.25 sensitivity @ 800 DPI = 1000 eDPI" visible in the first screen.
  - `GET /sitemap.xml` lists `https://www.cs2practice.com/guides/donk-sens`.
  - Every internal link on the page resolves to an existing route (no 404s).
- Verification evidence is recorded by the runtime/CI; this document only defines the checks, it does not claim they ran.

## Rollback

- The change is additive to `src/data/guides.ts`. Rollback = revert the merge commit on `main`; the dynamic route disappears and the sitemap entry is removed automatically on the next build/deploy.

## Status

| Item | Status |
| --- | --- |
| Page content (guides.ts entry) | Present on change branch |
| QA (audit.md, qa.md) | Completed by prior tasks |
| PR to main | Pending |
| Build check | Pending (run by CI) |
| Preview deployment | Pending (provisioned by runtime) |
| Owner approval | Pending — blocking gate |
| Merge & go-live | Pending — only after approval |
| Post-merge deploy of /guides/donk-sens | Pending |
