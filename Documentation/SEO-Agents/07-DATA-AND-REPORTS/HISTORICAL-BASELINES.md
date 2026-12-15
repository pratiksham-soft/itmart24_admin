# Dated baselines and historical findings

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; historical report dates remain separate.

Evidence: Inspected local implementation, manifests and historical receipts; no fresh SEO collection. Related phases: Phase 1-3D.2 as cited. Limitations: source, model, upload and hosted behavior are different evidence layers. Examples are not execution authorization.

## Level 1 - An old photograph, not a live camera

These numbers show what reports said at a particular time. They are useful for comparison, but they are not current traffic. Always state the dates and source. Missing rows are not measured zeros. Search Console, Bing and GA4 count different things.

## Level 2 - Historical Google Web Search

Phase 1 audit date December6,2026. Latest available complete returned GSC date December4. Google reporting timezone Pacific; retrieval timezone separately recorded in manifests.

| Window | Exact dates | Clicks | Impressions | Average position |
|---|---|---:|---:|---:|
| Latest7 | Nov28-Dec4,2026 | 0 | 511 | 56.29 |
| Latest28 | Nov7-Dec4,2026 | 1 | 1,836 | 55.61 |
| Previous28 | Oct10-Nov6,2026 | 2 | 1,625 | 48.89 |
| Latest90 | Sep6-Dec4,2026 | 12 | 5,744 | 50.89 |
| Previous90 | Jun8-Sep5,2026 | 44 | 24,259 | 53.06 |
| Latest12months | Dec5,2025-Dec4,2026 | 212 | 147,965 | See raw aggregate |

Historical long-term query returned413 contiguous dates October18,2025-December4,2026, despite a longer requested interval. Earlier/unreturned and latest unavailable dates were not filled with zeros. Query-group rows attributed4,536 impressions/0clicks for the latest90 versus property5,744/12; privacy/aggregation limits prevent simple reconciliation.

### Confirmed May visibility break, unresolved cause

| Google Web Search comparison | Dates | Impressions | Clicks | Average position |
|---|---|---:|---:|---:|
| Prebreak28 | Apr25-May22,2026 | 90,098 | 85 | 32.89 |
| Postbreak28 | May24-Jun20,2026 | 6,634 | 12 | 58.39 |

May22 had2,544 impressions, May23 had881, May24 had286. Impressions fell92.64%, clicks85.88% across the comparable windows. May23 is excluded as transition day. CTR rose because numerator/denominator composition changed; that does not negate visibility loss. Homepage/products/collections/countries/devices were affected. Historical decline is established; its cause is not. Official event overlap, source commits and current defects do not prove an historical deployment or the whole decline's cause. Do not call the site penalized.

## Level 2 - Historical GA4 and Bing

GA4 property509815873, storefront scope in Phase 1, timezoneEtc/GMT, latest reporting endDecember3,2026.7-day sessions420/users414/organic3;28-day sessions3,408/users3,422/organic8;90-day September5-December3 sessions9,926/users10,091/organic102. Direct9,513 sessions dominated the90-day dataset. All-traffic engagement24.23% vsorganic50.98%; average engagement per active user about3.11s overall vs65.66s organic. Different dimensions/identities can prevent simple sums. Low engagement and geography/device skew do not prove bots.

Five purchase events,993begin_checkout,768add_to_cart,25 click,6 form_submit were observed historically. They are not verified sales, and their exact emitter/business classification is pending. Keep GA4 separate from internal product aggregates and authoritative subscription/payment records.

Bing historical latest endDecember2:7-days0clicks/222impressions;28-days3/1,184;90-days58/5,539. Multi-vertical, not Web-only; provider timezone/completeness flag unavailable. Do not compare directly to GSC Web position/clicks as though definitions matched.

## Level 3 - Owner indexing evidence and conflicting precision

Owner-side December6,2026 reports: Manual Actions no issues; Security Issues no issues; all14 child sitemaps processed; main inventory9,191URLs; product sitemap7,675 and collection1,412 reported URLs. All-known roughly3,640indexed/5,960not indexed; sitemap-filtered roughly3,580indexed/~5.53kexcluded. Owner descriptions use5,530 and later5,532; exact raw panel/export supporting the two-unit distinction was not located in retained evidence. Preserve it as a precision discrepancy, not a fresh measured value. Different reports/counts must not be forced to sum:7,675+1,412 does not exhaust every reported sitemap context.

Crawled-currently-not-indexed:3,059all known,2,989sitemap-filtered. Discovered-currently-not-indexed2,510. Sitemap noindex 31 collections; all-known robots exclusions106. These are dated owner observations, not new MCP queries. Empty CRM Software collection was confirmed zero products and intentionally noindex; preserve that protection. A successful sitemap submission/processing does not guarantee crawling or indexing.

Feedbackly360 owner Inspection historical last crawlJune17,2026 and live testDecember6 blocked robots. Complete owner-captured robots policy retained in phase3b2. Prefix rule `Disallow: /*/feed` matched /products/feedbackly-360; full group/Allow precedence was evaluated before correction. That is a confirmed specific mechanism, not proof all index exclusions share the cause.

Historical November 26 lab performance: mobile68/LCP7.276s, desktop98/LCP0.883s. Not current field data. Browser observations in folder live-verification-2026-12-02 actually ranDecember3UTC; folder name is not execution timestamp. Mobile390px was viewport-only, not full mobile emulation. Browser/runtime/security gaps remain documented.

## Source references

[Phase1 machine baseline](<../../../../itmart24_seo_audit/baselines/SEO_BASELINE.json>) | [Decline investigation](<../../../../itmart24_seo_audit/phase-2/02_MAY_VISIBILITY_DECLINE_INVESTIGATION.md>) | [Exact parameters/retrieval periods](<../../../../itmart24_seo_audit/evidence/SOURCE_MANIFEST.json>) | [Owner complete robots capture](<../../../../itmart24_seo_audit/phase-3b2/evidence/PRODUCTION_ROBOTS_OWNER_CAPTURE_2026-12-06.txt>)
