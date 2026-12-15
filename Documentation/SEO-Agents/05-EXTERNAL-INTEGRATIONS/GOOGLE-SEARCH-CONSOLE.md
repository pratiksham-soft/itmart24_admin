# Google Search Console - authoritative Google search intelligence

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - Google's report card

Search Console tells us when Google displayed ITMart24 and when someone clicked. It is the first choice for Google organic opportunities. It does not count all website visits and does not measure affiliate revenue. The established property is **`https://itmart24.com/`**, including the trailing slash; use the exact identifier returned by the tool. Domain and URL-prefix properties are different identifiers.

An impression is a display, a click is a selection, CTR is clicks/impressions, and average position is Google's reported average top-result position for the relevant aggregation. A position of12 is an opportunity candidate, not a guarantee that an edit will reach page one. Query intent, page quality, competition and commercial relevance still matter.

## Level 2 - Common reports, step by step

1. Read the existing Phase 1 reports/workbook and SOURCE_MANIFEST before new extraction.
2. Establish the latest complete available date from returned date rows/provider freshness. Do not assume today or yesterday is complete. Keep Google Pacific dates separate from local India retrieval time.
3. For last7/28/90 complete days, set start=end minus6/27/89 days respectively. Previous comparable windows end the day before the current window starts. A twelve-month window is calendar-date based; handle leap years explicitly.
4. First query property totals **without dimensions**, then date rows and dimensions separately. Do not add query/page rows and call them property totals.
5. Retrieve bounded query/page data, keeping pagination, row caps, privacy limitations and filters. Preserve original returned rows and a source manifest.
6. Compare like with like: same property, search type, countries/devices and complete durations. Use numerator/denominator totals for CTR and weighted interpretations, not unweighted averages of averages.

Historical example only (not today's latest period):

```json
{
  "site_url": "https://itmart24.com/",
  "start_date": "2026-11-07",
  "end_date": "2026-12-04",
  "dimensions": ["query", "page"],
  "search_type": "web",
  "row_limit": 1000
}
```

Natural-language prompt: "Use the existing google_search_console server. Reuse retained data first, then retrieve the latest available complete 28 days and previous comparable28 days for Web Search. Save property/date totals separately from query-page rows. Report exact dates, Pacific timezone, omitted/suppressed rows, freshness and request count. No indexing requests or new crawl."

For top queries use `dimensions:["query"]`; pages `["page"]`; query/page `["query","page"]`; country `["country"]`; device `["device"]`; trend `["date"]`. Use supported search appearance dimension/filters only as the connector schema allows. More dimensions can reduce returned coverage and are not always additive. This wrapper accepts `filters`, an array of {dimension, operator, expression}; it builds provider filter groups internally. Do not pass an invented `dimension_filter_groups` argument. Device/country cohorts should be compared with stable definitions.

For high-impression/low-CTR candidates, use sufficient impressions, current query-page relevance and position context. Zero query clicks do not prove no property clicks. For positions roughly 8-20, inspect landing-page intent, existing titles/content and realistic differentiation; do not invent monthly volumes or difficulty. Investigate declines with daily dates and affected/control page/query cohorts, not a single current ranking.

For stored indexing:

```json
{"site_url":"https://itmart24.com/","inspection_url":"https://itmart24.com/products/whp-wordpress-hosting","language_code":"en-US"}
```

Capture verdict, coverage, robots, page fetch, last crawl, declared/selected canonicals, sitemap/referring URLs and rich-result details when returned. These describe Google's stored inspected state. They are **not** a live crawl test, live validation or request indexing. Missing sitemap/referring fields do not prove none exist. Manual Actions/Security Issues and owner live tests need owner-side evidence; the connector has no such tool.

## Level 3 - Connector, API and analytical contract

Installed `gsc-readonly-mcp`0.2.0, executable `C:\Users\PRATIKSHAM\.local\bin\gsc-mcp.exe`, source under uv tools/gsc-readonly-mcp/Lib/site-packages/gsc_mcp. Current allowlist exactly list_sites, query_search_analytics, inspect_url. Startup60s/tool120s. Existing service-account credential reference and read-only Google scope; historical property permission was owner-level. Do not regenerate credentials because an old report has expired data.

Search Analytics supports Google search types through the exact enum in the server schema. Web, image, video, news and other supported types are different datasets; do not silently switch. The connector provides start_row/row_limit/fetch_all/max_rows and bounded result paging; per-request row_limit<=25,000, local total cap100,000. Paging is not unlimited historical/query coverage. No `dataState` input is exposed. Google retention/provider availability and privacy can constrain history even when a requested range is longer. A successful query can return a shorter date interval; preserve missing intervals instead of filling them with zeros.

Property aggregation differs from page aggregation. Search appearance and page/query groupings can change totals. Query privacy hides anonymized searches; ranking rows are subject to provider limits. Search Analytics date data uses Pacific Time. API freshness does not equal website crawl freshness. Compare the latest **complete** window, label preliminary/recent rows separately and never call incomplete recent data a decline.

Historical Phase 1 requested a longer period but returned413 contiguous dates October18,2025-December4,2026. Twelve-month window December5,2025-December4,2026 had212clicks/147,965 impressions; this is not a current baseline. Latest historical90 days September6-December4 had12clicks/5,744 impressions. Query-group results attributed fewer impressions/clicks than property totals. No missing query should be interpreted as zero demand.

For year-over-year comparisons use matched available dates and cohorts, acknowledge weekday/seasonality/leap-year differences and missing intervals. Do not manufacture a prior year from a short retained range. For long-term trends preserve daily/monthly totals and annotate deployment dates only when actual publication receipts exist. Git author/committer dates are not production publication proof.

Raw provider errors, retries, validation and actual input/output schemas are in the linked server reference. API quotas are provider/project-specific; no remaining-quota query was performed. Local bounded paging and timeouts do not authorize a bulk extraction. Keep sanitized raw results and retrieval manifest. The upcoming4A roadmap should begin with actual query-page opportunity evidence and use the existing workbook rather than a new search-volume service.

## Detailed contract and evidence

[Full three-tool schema reference](<../03-MCP-SERVERS/google_search_console.md>) | [Dated historical baselines](<../07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md>) | [Phase1 source manifest](<../../../../itmart24_seo_audit/evidence/SOURCE_MANIFEST.json>)

## Complete filter and paging example

This inert example uses the actual wrapper `filters` argument. It does not accept an invented REST filter-group argument. The wrapper builds the provider filter structure internally. Default row_limit is1000, fetch_all false; max_rows100000 is a local ceiling, not guaranteed coverage. To paginate deliberately, increment start_row by actual requested page size, stop on returned exhaustion/error/budget and preserve row counts; fetch_all uses the existing bounded mechanism. Never infer all queries were returned merely because a page was short.

```json
{
  "site_url":"https://itmart24.com/",
  "start_date":"2026-11-07",
  "end_date":"2026-12-04",
  "search_type":"web",
  "aggregation_type":"auto",
  "dimensions":["query","page"],
  "filters":[{"dimension":"page","operator":"contains","expression":"/products/"}],
  "row_limit":1000,
  "start_row":0,
  "fetch_all":false,
  "max_rows":100000
}
```

Source enum supports query/page/country/device/date/hour/searchAppearance dimensions, but provider compatibility/freshness restrictions still apply. Filter dimensions exclude date/hour; supported operators are contains, equals, notContains, notEquals, includingRegex and excludingRegex. Search types: web, image, video, news, discover, googleNews. Aggregation: auto, byPage, byProperty. Do not request incompatible combinations or assume all properties have every search type. Property totals use no dimensions; empty/missing groups require their own interpretation.
