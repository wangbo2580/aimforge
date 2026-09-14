# CS2 Practice production release — 2026-09-14

## Deployment

- Authorization: user requested commit and production deployment. This supersedes the earlier local-only status in this day's implementation and owner-acceptance notes.
- Code commit: `6f3f96961d3095b5b2d1bc4a00cd0d200c0d4ea5`, pushed to `origin/main`.
- Vercel: `dpl_2yBBmTJVmzdWPKNpGsjftPgr7skT`, Git source, production, READY; verified matching commit and aliases `www.cs2practice.com` / `cs2practice.com`.
- Immutable deployment: https://aimforge-2rmmisyn9-wbo2580.vercel.app
- Released 68 scoped files. Existing unrelated advertising-consent, ad-placement, package-manager and audit changes remain untouched and excluded.
- Clean release worktree: `D:\AILHJH\_release\aimforge-20260914`. Lockfile installation, lint, TypeScript, 61 regression tests and production build (115 pages) passed.

## Database

- Production Supabase identity was verified against the public site's loaded JavaScript: project `tpwprczizgpntathvnkb`.
- Existing trust-contract and sensitivity migrations were already applied; they were not repeated.
- Applied local migration `20260914064801_personal_training_programs.sql` through the migration API; remote history records the same migration name as `20260914074642_personal_training_programs`. Do not reapply merely because timestamps differ.
- Table RLS is enabled. Anonymous SELECT and authenticated UPDATE are denied; authenticated INSERT is granted subject to own-user, valid-Pro and current-date policy. No customer records, plans or subscription states were changed.
- Security advisors: existing server-only tables have INFO RLS-without-client-policy notices; leaked-password protection remains an existing WARN. No new broad permissions or auth-setting changes were made.

## Production verification and remaining gates

- HTTP 200: homepage, `/crosshairs/funny`, `/commands/config-troubleshooter`, `/upgrade`, `/account/program`, sitemap.
- Both new content pages remain `noindex,follow` with self-canonicals and are absent from sitemap.
- Anonymous `/api/personal-program` returns HTTP 401 with `unauthorized`.
- Production upgrade HTML explicitly says the saved program awaits release verification; `NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED` remains absent/default OFF. Existing Pro authorization and existing subscription offers are not disabled.
- Public browser: funny-crosshair presets render, and Edit this preset navigates to the generator with the expected encoded preset. Copy was clicked without a browser exception; OS clipboard contents and CS2 import are not certified by this check.
- Screenshot: `D:\AILHJH\_release\cs2-20260914-funny-live.png`.
- Browser symptom selection changed the config checklist to the denied-command diagnosis; the personal-program page showed only sign-in/free-baseline access while anonymous. Browser `errors` reported no uncaught page exceptions in this smoke session; this is not a blanket assertion that all third-party network requests succeeded.
- User still owns authenticated Pro, cross-day training/retest, deletion and real CS2 game validation. Follow `2026-09-14-pro-owner-acceptance.md`, now against production. Do not enable the new sales promise before acceptance. New-page SEO evidence gates also remain incomplete.
- No payment transaction, OAuth login, automated monitoring or external backlink submission was performed.

## Rollback boundary

- Previous production deployment: `dpl_CTyU6VTvvvQhCvZ9udBgB4Moseyz`, code `fe7f906`. A rollback is not currently requested or needed.
- The additive table may remain if application code is rolled back; do not drop customer data as an automatic rollback step.
