# CS2 Practice banner operations

The publisher dashboard on 2026-12-28 shows 29592176 (728×90) and 29592177 (320×50) active on cs2practice.com. Use exactly one current Get Code tag at https://bauval.org/22/ followed by the corresponding placement key. No alternate host, wrapper or refresh. A network failure before execution may recover once under the conditions below. A previous test network returned 403 for both script hosts. Use actual publisher reports to assess delivery.

## Release controls

- Require NEXT_PUBLIC_BUILD_ENV=production, https://www.cs2practice.com as the top-level origin, and a working account check. NEXT_PUBLIC_ADSTERRA_PAUSED=1 at build time disables delivery. Pro, unknown account status, GPC, DNT and refusal suppress delivery. Users can change their preference at /cookies#ads. Ad preferences govern banners only.
- Serve a single approved, unscaled banner in the page body immediately on eligible mount. Choose by available width. Never embed the tag in a wrapper frame, auto-refresh, buy or simulate impressions, incentivise clicks or route page controls through ad links. Do not activate inactive units. Match the current publisher tag host and path in next.config.ts on code rotation. Keep ads.txt unchanged unless the provider gives verified seller records.
- Home follows the drill links. The training directory follows the modes. Warm-up shows a banner only in the finished summary, never in a trial or between steps. Player pages follow the summary, player directory follows the tools. Other placements follow content or results. No banner in account, checkout, subscription, privacy or active drill interfaces.
- Keep current Cloudflare DB, ASSETS and secret bindings. Check the preview's HTML, CSP, home bundle, /api/me, cookies and training endpoints without making third-party ad calls. Recheck the main head before deployment. If training breaks or a redirect appears, roll back to the last known healthy version and record it in Growth Console.

## Measurement

Use Adsterra Statistics, Domain cs2practice.com only. Group by placement and country separately. Align timezone with GA4 (Asia/Shanghai) for the revenue / daily users ratio. Sum daily totalUsers when calculating revenue per 1,000 user-days. Check ad_slot_eligible (post-permission), ad_slot_script_loaded, ad_slot_aborted, ad_slot_request, ad_slot_frame, ad_slot_error and ad_frame_load_event by page path for diagnostics. Neither frames nor visibility events are billable counts. Never infer page-level revenue from a shared placement ID. Use a new approved unit for a separate placement test.

Check account filters for adult, gambling, deceptive downloads and unexpected navigation. Keep the single active desktop placement. Publisher terms https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and traffic restrictions apply.

## Regional delivery and measurement (2026-12-28)

The Worker reads trusted request.cf geography in /api/me. The country exceptions in src/lib/ad-policy.ts are operational settings, not a global legal determination. Recheck them on changes to vendor purposes or local rules. With no reliable location ask first. Never infer a grant from silence. CS2_DISABLE_NOTICE_ADS=1 restores prior ad permission globally. The switch has no effect on analytics.

On supported pages for eligible free visitors, automatic mode loads the banner with an inline opt-out. In opt-in regions and unknown locations the slot itself offers equal allow and decline controls before any third-party call. Settings remain available at /cookies#ads. No overlay or house promotion. Narrow slots wait for sufficient space. Decline, withdrawal, GPC, DNT, paid access and unavailable account status take priority.

The 89 original exceptions were reviewed independently of analytics. JE IM XK BR TH ID KR ZA PH UZ BH KW LK and, after rechecking the scope of direct marketing and transfer rules, CH RU UA QA EG DZ GH use notice and opt-out for this placement. This applies to an ordinary public page with empty placement parameters and no account or player identifiers supplied to the vendor. Do not extend it to messages addressed to specific users, identity matching or remarketing lists.

The remaining 69 codes represent two distinct issues. The first 50 cover advertising trackers and nonessential terminal access, including relevant regulatory decisions. The second 19 cover processing of personal information for this specific integration, including cases where an alternative basis has unmet conditions. In mainland China Article 24 provides a choice for automated marketing. Articles 13, 14, 23 and 39 govern the separate questions of lawful processing, consent, independent recipients and transfers. No verified personal-data-free mode has been supplied for either banner. An ordinary static advertisement would need a separate assessment. These settings are operational decisions, not a legal clearance for every downstream partner. Review cross-border safeguards, third-party purposes and high-risk profiling separately.

When offline, defer the first request until online. After script error and before execution, allow one recovery on reconnect or a browser-confirmed HTTP 502, 503 or 504. Opaque errors, refusals, CSP violations, timeouts and completed scripts without a creative never trigger another request. Status may be hidden by cross-origin restrictions. Both active URLs returned HTTP 200 with zero bytes to static probes on 2026-12-28. This does not establish how much live traffic receives a creative. Check ad_tag_wait, ad_failure_no_frame, ad_failure_script_error and publisher reports. Never replace these tags with guessed domains or parameters.

Basic first-party page counts, Cloudflare and a single site-specific Plausible loader do not depend on the ad choice. GA4 and GTM share a regional setting at /cookies#measurement. Clarity has its own opt-in there. No ad click or approval enables either setting. GPC and DNT suppress measurement. Never replay pre-consent events in opt-in regions.

Read the existing shipsite_events table by UTC window, name, path and JSON props.slot_id, delivery_mode and reason. Exclude probes. Filter tag_version publisher_22b on the banner lifecycle events. Compare ad_consent_view/allow/decline, ad_settings_allow/decline, ad_notice_view/decline, ad_slot_eligible/request/script_loaded/frame/error/aborted and ad_frame_load_event by device_format. Frame timeouts are separate from script failures. The retired ad_slot_view could include empty frames. GA4 receives the bounded ad_failure_* names when enabled. script_error does not distinguish network failures, HTTP rejection and content blockers. A masked transfer size does not prove an empty file. Frame load events do not prove fill. Use Adsterra reporting for revenue.

The geographic rules apply only to tags with cookies or profiling. The site can count a basic public page without setting a cookie. UK PECR and the EEA cover advertising storage. Mainland China remains in the opt-in group for third-party and overseas personal data, as does Singapore for personalised ad cookies. In Japan, public guest pages do not pass a login or customer identifier to the publisher. Reassess before enabling any identity matching. Review the remaining country exceptions by vendor purpose before removing a restriction.

References
- https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm
- https://www.ppc.go.jp/all_faq_index/faq1-q8-3/
- https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/advisory-guidelines/ag-on-selected-topics/advisory-guidelines-on-the-pdpa-for-selected-topics-4-oct-2021.ashx
- https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising/
- https://adsterra.com/publishers-terms-managed/ sections 4.7–4.9 and 5.2
- https://europa.eu/youreurope/business/growing/digitalising/online-privacy/index_en.htm
- https://oag.ca.gov/privacy/ccpa
- https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2
