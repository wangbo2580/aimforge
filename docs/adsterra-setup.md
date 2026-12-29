# CS2 Practice native advertising operations

On 2026-12-29 the publisher dashboard showed NativeBanner_1 (33167588) active on cs2practice.com. One responsive 2:1 widget with inherited font and adult ads off replaces both fixed units (29592176 and 29592177). Keep the earlier units unused for historical reporting. Do not reuse the former /22/ tags, window.atOptions, or their sizing logic.

Use the active Get Code URL https://bauval.org/21/464eea82695f320eca005cd55dce7249 and the matching container-464eea82695f320eca005cd55dce7249 once per page. The site mounts the target first and inserts the async script immediately before it with high fetch priority and data-cfasync=false. Multiple elements can render inside the unit. Do not add wrappers around creatives, refresh on rotation, or count generated DOM as billable impressions. Keep the public interface free of vendor branding and outbound brand links. Continue to identify the data recipients, explain how data is used, and offer decline and withdrawal.

## Release controls

- Require NEXT_PUBLIC_BUILD_ENV=production, https://www.cs2practice.com as the top-level origin, and a working account check. NEXT_PUBLIC_ADSTERRA_PAUSED=1 at build time disables delivery. Pro, unknown account status, GPC, DNT and refusal suppress delivery. Users can change their preference at /cookies#ads. Ad preferences govern banners only.
- Serve a single approved, unscaled banner in the page body immediately on eligible mount. Let the native layout fit the column. Never embed the tag in a wrapper frame, auto-refresh, buy or simulate impressions, incentivise clicks or route page controls through ad links. Do not activate inactive units. Match the dashboard URL and target in NativeAdSlot.tsx on code rotation. Keep ads.txt unchanged unless the provider gives verified seller records.
- Home follows the drill links. The training directory follows the modes. Warm-up shows a banner only in the finished summary, never in a trial or between steps. Player pages follow the summary, player directory follows the tools. Other placements follow content or results. No banner in account, checkout, subscription, privacy or active drill interfaces.
- Keep current Cloudflare DB, ASSETS and secret bindings. Check the preview's HTML, CSP, home bundle, /api/me, cookies and training endpoints without making third-party ad calls. Recheck the main head before deployment. If training breaks or a redirect appears, roll back to the last known healthy version and record it in Growth Console.

## Measurement

Use Adsterra Statistics, Domain cs2practice.com only. Group by placement and country separately. Align timezone with GA4 (Asia/Shanghai) for the revenue / daily users ratio. Sum daily totalUsers when calculating revenue per 1,000 user-days. Check ad_slot_eligible (post-permission), ad_slot_script_loaded, ad_slot_aborted, ad_slot_request, ad_native_content and ad_slot_error by page path for diagnostics. Neither content nor visibility events are billable counts. Never infer page-level revenue from a shared placement ID. Use a new approved unit for a separate placement test.

Check account filters for adult, gambling, deceptive downloads and unexpected navigation. Use only the approved native placement on both device types. Publisher terms https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and traffic restrictions apply.

## Regional delivery and measurement (2026-12-29)

The Worker reads trusted request.cf geography in /api/me. The country exceptions in src/lib/ad-policy.ts are operational settings, not a global legal determination. Recheck them on changes to vendor purposes or local rules. With no reliable location ask first. Never infer a grant from silence. CS2_DISABLE_NOTICE_ADS=1 restores prior ad permission globally. The switch has no effect on analytics.

On supported pages for eligible free visitors, automatic mode loads the banner with an inline opt-out. In opt-in regions and unknown locations the slot itself offers equal allow and decline controls before any third-party call. Settings remain available at /cookies#ads. No overlay or house promotion. Narrow slots wait for sufficient space. Decline, withdrawal, GPC, DNT, paid access and unavailable account status take priority.

The owner selected prior banner permission for these 50 codes only.

AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB GG GI AX GF GP MQ RE YT BL MF AL RS ME MK BA TR MD MA NG

The other 39 reviewed codes use notice and opt-out. This includes CN VN BY KZ MY SA TN KE CO PE UY EC SG MN AE AZ AM OM JO. A verified Canadian country code is sufficient for banners even in Quebec or without a province. Japanese free accounts and guests follow the same banner rule. The previous measurement policy remains in force. No account identifiers are intentionally added to placement parameters.

This change does not establish a legal basis for third-party identifiers, profiling or transfers. No verified personal-data-free mode has been supplied for either banner. In particular, assess Articles 13, 14, 23, 24 and 39 of China's Personal Information Protection Law for the actual recipients and purposes. Review the vendor's processing separately from display of a static ad.

Defer while offline. Before execution only, allow one same-URL recovery on reconnect, HTTP 502–504 or a failed script with hidden status and resource duration of at least 250 ms. This duration is a heuristic. A slow HTTP denial may also be masked. Back off 1.8 seconds on online errors and wait for a visible page. Never retry a known denial, CSP violation, immediate opaque error, missing timing while online, timeout or executed script. A diagnostic Chrome preload of the new URL returned an empty HTTP 200 on 2026-12-29. This cannot establish how much live traffic receives a creative. Never use guessed domains or parameters.

Count each slot once in ad_slot_request. Compare ad_tag_wait, ad_tag_retry, ad_tag_recovered (native content appeared on the second attempt), ad_failure_no_content and ad_failure_script_error separately. No event in this chain is proof of a billable impression.

Basic first-party page counts, Cloudflare and a single site-specific Plausible loader do not depend on the ad choice. GA4 and GTM share a regional setting at /cookies#measurement. Clarity has its own opt-in there. No ad click or approval enables either setting. GPC and DNT suppress measurement. Never replay pre-consent events in opt-in regions.

Filter shipsite_events on native_33167588 (tag_version), device_format and slot_id, excluding probes. Compare initial requests, tag loads, native content, retries, recoveries, errors and exits. The content signal requires a substantial link, image, video, canvas or frame inside the matching container. It does not certify visibility, conversions, paid impressions or revenue. Use the publisher report filtered to 33167588 for settlement. Do not compare retired iframe-only events directly with native content.

References
- https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm
- https://www.ppc.go.jp/all_faq_index/faq1-q8-3/
- https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/advisory-guidelines/ag-on-selected-topics/advisory-guidelines-on-the-pdpa-for-selected-topics-4-oct-2021.ashx
- https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising/
- https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and 5.2
- https://europa.eu/youreurope/business/growing/digitalising/online-privacy/index_en.htm
- https://oag.ca.gov/privacy/ccpa
- https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2
