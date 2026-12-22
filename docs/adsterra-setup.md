# CS2 Practice banner operations

Publisher status last checked 2026-12-23 for cs2practice.com. Only 29592176 (728×90) is active. 29592177 (320×50) is inactive. Do not request or prompt for a placement below 728 CSS pixels of available container width. A new size requires publisher approval and a separate change. On 2026-12-23 the owner selected the previous desktop tag at www.highperformanceformat.com after a browser HTTP 403 on the current dashboard tag. Keep one request per slot. The dashboard still lists bauval.org. Confirm delivery separately in publisher statistics.

## Release controls

- Require NEXT_PUBLIC_BUILD_ENV=production, https://www.cs2practice.com as the top-level origin, and a working account check. NEXT_PUBLIC_ADSTERRA_PAUSED=1 at build time disables delivery. Pro, unknown account status, GPC, DNT and refusal suppress delivery. Users can change their preference at /cookies#ads. Ad preferences govern banners only.
- Serve a single approved, unscaled banner in the page body under the rules below, when near the viewport and in the foreground. Choose by available width. Never embed the tag in a wrapper frame, auto-refresh, buy or simulate impressions, incentivise clicks or route page controls through ad links. Do not activate inactive units. Match the current publisher tag host and path in next.config.ts on code rotation. Keep ads.txt unchanged unless the provider gives verified seller records.
- Home follows the drill links. The training directory follows the modes. Warm-up shows a banner only in the finished summary, never in a trial or between steps. Player pages follow the summary, player directory follows the tools. Other placements follow content or results. No banner in account, checkout, subscription, privacy or active drill interfaces.
- Keep current Cloudflare DB, ASSETS and secret bindings. Check the preview's HTML, CSP, home bundle, /api/me, cookies and training endpoints without making third-party ad calls. Recheck the main head before deployment. If training breaks or a redirect appears, roll back to the last known healthy version and record it in Growth Console.

## Measurement

Use Adsterra Statistics, Domain cs2practice.com only. Group by placement and country separately. Align timezone with GA4 (Asia/Shanghai) for the revenue / daily users ratio. Sum daily totalUsers when calculating revenue per 1,000 user-days. Check ad_slot_eligible (post-permission), ad_slot_script_loaded, ad_slot_aborted, ad_slot_request, ad_slot_frame, ad_slot_error and ad_slot_view by page path for diagnostics. View means the provider frame was at least half on screen for one continuous foreground second. Neither frames nor visibility events are billable counts. Never infer page-level revenue from a shared placement ID. Use a new approved unit for a separate placement test.

Check account filters for adult, gambling, deceptive downloads and unexpected navigation. Keep the single active desktop placement. Publisher terms https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and traffic restrictions apply.

## Regional delivery and measurement (2026-12-23)

The Worker reads trusted request.cf geography in /api/me. The country exceptions in src/lib/ad-policy.ts are operational settings, not a global legal determination. Recheck them on changes to vendor purposes or local rules. With no reliable location ask first. Never infer a grant from silence. CS2_DISABLE_NOTICE_ADS=1 restores prior ad permission globally. The switch has no effect on analytics.

On supported pages for eligible free visitors the notice can initiate one tag when visible, including the training directory and completed warm-up. Keep the opt-out accessible. A saved refusal, GPC or DNT stops the banner. No ad in an active drill. In consent regions wait for the explicit ad choice.

Basic first-party page counts, Cloudflare and a single site-specific Plausible loader do not depend on the ad choice. GA4, GTM and Clarity use a separate switch at /cookies#measurement. Never replay pre-consent events in opt-in regions.

Read the existing shipsite_events table by UTC window, name, path and JSON props.slot_id, delivery_mode and reason. Exclude probes. Compare ad_prompt_view/allow/decline, ad_notice_view/decline, ad_slot_eligible/request/script_loaded/frame/view/error/aborted. GA4 receives the bounded ad_failure_* names when enabled. script_error does not distinguish network failures, HTTP rejection and content blockers. A masked transfer size does not prove an empty file. Frame load events do not prove fill. Use Adsterra reporting for revenue.

References
- https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and 5.2
- https://europa.eu/youreurope/business/growing/digitalising/online-privacy/index_en.htm
- https://oag.ca.gov/privacy/ccpa
- https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2
