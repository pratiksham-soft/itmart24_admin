# GA4, internal events and commercial measurement

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - Visits are different from search appearances

GA4 is a counter inside the website/app. A property is a container for reports; a data stream is one website/app sending data; a measurement ID identifies a web stream. A session is a visit grouping, a user is a reported person/device identity, and an event is an action. They are not interchangeable counts.

An engaged session normally satisfies GA4's configured engagement criteria. Engagement rate is engaged sessions/sessions; bounce rate is its complement in GA4's definition. Traffic acquisition describes session sources; user acquisition describes first-user sources. Source is where traffic came from, medium is how (such as organic/referral), campaign is a labeling dimension. A landing page is the first page in a session. Direct means attribution was unavailable or direct; it does not prove every visitor typed the URL.

## Level 2 - Established mapping and useful reports

Historical metadata establishes property **509815873**, name **vendor-portal-91ecc**, storefront web stream **12332876645**, measurement ID **G-PB2HSXM8Y6**. The Firebase-style property name does not mean every row is Vendor Portal traffic. Scope reports to storefront host/stream as the question requires; compare with property totals rather than silently mixing Admin/Vendor/Firebase events. Historical property timezone is **Etc/GMT**. Configuration alone does not prove delivery.

Both `analytics-mcp.exe` and `google-analytics-mcp.exe` are aliases of the installed analytics-mcp1.1.0; one registered google_analytics server exposes ten read-only tools. Do not install a second connector to solve a naming difference.

Example input (inert historical dates; nested filter must match the exact schema):

```json
{
  "property_id":509815873,
  "date_ranges":[{"start_date":"2026-11-06","end_date":"2026-12-03"}],
  "dimensions":["sessionDefaultChannelGroup","landingPagePlusQueryString"],
  "metrics":["sessions","engagedSessions","totalUsers"]
}
```

Ask: "Use the existing GA4 MCP for storefront organic sessions and engaged sessions, latest complete 28 days versus previous28. Confirm hostname/stream scope and property timezone, retain thresholding and attribution caveats, and do not classify purchase events as verified sales."

For organic traffic use sessionDefaultChannelGroup or a documented source/medium filter, with hostname/stream limits. Landing-page reports reveal where useful visits begin. For product engagement use confirmed event names/parameters, not names guessed from a dashboard. Metadata/custom-dimension tools identify what can actually be queried. Key-event configuration is not proof the emitter is correct.

## Level 3 - Actual measurement architecture and limitations

Registered tools query Analytics Admin/Data APIs, including account/property metadata, Ads links, annotations, key events, report/realtime/funnel/conversion reports. Use **snake_case** wrapper/protobuf argument names (`date_ranges`, `dimension_filter`, `order_bys`, `metric_values`), while GA dimension identifiers remain their documented values. Inspect compatibility via metadata/source; dimension+metric combinations are not all valid. Use bounded limit/offset and save quota/threshold metadata. Optional currency_code can convert reporting currency but cannot establish a product vendor's original intended currency.

Existing source includes theme analytics/session integration, Shopify Customer Events/app-pixel possibilities, Firebase-related app configurations, internal vendor product analytics and backend events. Internal `CLICK`, `VIEW`, `IMPRESSION`, `TIME_SPENT` aggregates are separate from GA4. Token/batch, retry, impression visibility and page-duration logic require their own definitions. Do not add duplicate emitters before inspecting existing contracts. Application analytics API reads may also require auth/produce logs; they were not invoked here.

The accepted Phase 2 contract contains17 proposed events spanning discovery/search/comparison, outbound referrals, registration, checkout, verified payment/activation and conditional revenue/affiliate sale. It is a **proposal**, not a list of already deployed GA4 emitters. Events require typed parameters, source attribution, consent, deduplication, retries, server confirmation for business success, and no PII. Use the original workbook for exact names/fields. Browser success/thank-you paths cannot establish payment, registration persistence or revenue. Free activation is not paid revenue; refunds/reversals need authoritative records.

Historical90-day report September5-December3,2026 observed9,926 sessions,10,091 users,102organic sessions; users and sessions are not to be forced into one ratio. Direct9,513 sessions dominated. Short engagement, desktop distribution and Direct dominance are investigation signals, **not proof of bots**. Do not block countries or modify filters. Validate internal/test traffic, missing attribution, tag duplication, consent/cross-domain behavior, not-set landing pages and server/browser event lineage under controlled test conditions.

Historical events: purchase5, begin_checkout993, add_to_cart768, click25, form_submit6. Their actual business meaning is unresolved. Do not report5sales or assume Shopify cart events represent provider purchases. External clicks are not affiliate commissions. Verified revenue must use appropriate reliable server/payment/partner records with privacy-safe reconciliation. The docs do not contain such records.

Tag presence, Firebase configuration and a measurement ID do not prove current network delivery. Customer Events/app-pixel ownership, GA4 connected tags/enhanced measurement, cross-domain/unwanted referrals and purchase classification remain owner/configuration evidence gaps. Preview requests may emit real analytics; do not launch test interactions without the applicable diagnostic policy and isolation gate.

## Authoritative references

[Exact ten tools](<../03-MCP-SERVERS/google_analytics.md>) | [Phase2 architecture](<../../../../itmart24_seo_audit/phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md>) | [Proposed17-event contract](<../../../../itmart24_seo_audit/phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx>) | [Existing application services](<../04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md>)

## Storefront organic filter example

The existing wrapper converts snake_case dictionaries into Data API filter expressions. This example combines exact storefront hostname and session Organic Search channel. Verify available compatible dimensions/metrics and task scope first; a filter is not proof event collection is correct. Dates are historical examples, not today's latest period.

```json
{
  "property_id":509815873,
  "date_ranges":[{"start_date":"2026-11-06","end_date":"2026-12-03"}],
  "dimensions":["landingPagePlusQueryString"],
  "metrics":["sessions","engagedSessions"],
  "dimension_filter":{
    "and_group":{
      "expressions":[
        {"filter":{"field_name":"hostName","string_filter":{"match_type":"EXACT","value":"itmart24.com"}}},
        {"filter":{"field_name":"sessionDefaultChannelGroup","string_filter":{"match_type":"EXACT","value":"Organic Search"}}}
      ]
    }
  },
  "limit":1000,
  "offset":0
}
```

Retain row_count/metadata/quota where returned; page through within a bounded budget. Reporting JSON uses snake_case protobuf field names. Hostname filtering, stream metadata and property totals answer related but different scope questions. Acquisition channels are not reliable commercial attribution without emitter/consent/cross-domain evidence. Never copy checkout/customer identifiers from landing-page query strings into reports.
