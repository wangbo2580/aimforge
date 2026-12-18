# CS2 Practice banner operations

Verified 2026-12-18 in Adsterra Websites for cs2practice.com (approved). The active units are 29592176 (728×90) and 29592177 (320×50). Their public Get Code values are in src/components/ads/AdsterraAdSlot.tsx. Earlier highperformanceformat URLs and old Worker NEXT_PUBLIC_ADSTERRA_* values do not govern this build. Do not restore the old branch to change ads.

## Release controls

- Require NEXT_PUBLIC_BUILD_ENV=production, https://www.cs2practice.com as the top-level origin, and a working account check. NEXT_PUBLIC_ADSTERRA_PAUSED=1 at build time disables both. Pro, unknown account status, GPC and refusal suppress delivery. Users can change their preference at /cookies#ads. Ad preferences govern banners only.
- Serve a single approved, unscaled banner in the page body after permission, when near the viewport and in the foreground. Choose by available width. Never embed the tag in a wrapper frame, auto-refresh, buy or simulate impressions, incentivise clicks or route page controls through ad links. Do not activate inactive units. Match the current publisher tag host and path in next.config.ts on code rotation. Keep ads.txt unchanged unless the provider gives verified seller records.
- Home follows the drill links. The training directory follows the modes. Warm-up shows a banner only in the finished summary, never in a trial or between steps. Player pages follow the summary, player directory follows the tools. Other placements follow content or results. No banner in account, checkout, subscription, privacy or active drill interfaces.
- Keep current Cloudflare DB, ASSETS and secret bindings. Check the preview's HTML, CSP, home bundle, /api/me, cookies and training endpoints without making third-party ad calls. Recheck the main head before deployment. If training breaks or a redirect appears, roll back to the last known healthy version and record it in Growth Console.

## Measurement

Use Adsterra Statistics, Domain cs2practice.com only. Group by placement and country separately. Align timezone with GA4 (Asia/Shanghai) for the revenue / daily users ratio. Sum daily totalUsers when calculating revenue per 1,000 user-days. Use ad_slot_request, ad_slot_frame, ad_slot_error and ad_slot_view by page path for diagnostics. View means the provider frame was at least half on screen for one continuous foreground second. Neither frames nor visibility events are billable counts. Never infer page-level revenue from a shared placement ID. Use a new approved unit for a separate placement test.

Check account filters for adult, gambling, deceptive downloads and unexpected navigation. Keep the two active placements only. Publisher terms https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and traffic restrictions apply.
