# Task-to-tool router

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - Ask the right helper

Search appearances, website visits, page behavior and money are different questions. Choose the existing source that actually measures the question. Do not guess or install another helper first.

## Level 2 - Preferred tool and fallback

| Task | Preferred existing capability | Appropriate fallback / limit |
|---|---|---|
| Google organic clicks/impressions | google_search_console.query_search_analytics | Retained GSC raw datasets/owner export; no external traffic estimates |
| Search queries/impressions but few clicks | GSC query and query-page dimensions | Phase 1 opportunity workbook; suppressed rows not zero demand |
| Near-first-page pages/queries | GSC query-page position/CTR evidence | Existing shortlist; no invented search volume/difficulty |
| Latest vs previous 28 days or decline | GSC date totals and comparable dimensions | Existing daily trend and exact complete-window methodology |
| Google indexed state/canonical | google_search_console.inspect_url | Authorized owner Inspection; stored state is not live test |
| Robots restrictions | Retained complete policy + current template | Bounded raw HTML/robots retrieval only when authorized; full group precedence |
| Current meta robots/canonical | Retained HTML + actual source | Authorized browser/raw HTML; preview behavior caveat |
| Sessions/engaged organic sessions | google_analytics.run_report | Sanitized retained GA4 report/owner export, hostname and stream scope |
| Registrations/subscriptions/revenue | Existing server-confirmed business records + proposed event contract | GA4 only where actual emitters verified; never infer sales from clicks |
| Product internal CLICK/VIEW/IMPRESSION/TIME_SPENT | Existing internal product analytics services | Source/event ledger evidence; not equivalent to GA4 sessions |
| Mobile/desktop speed | google_performance.run_pagespeed | Retained lab baselines; fresh diagnostic traffic permission needed |
| Real-user Core Web Vitals | google_performance.get_crux_metrics | Origin-level field data when URL lacks coverage; do not substitute TBT for INP |
| Bing performance/index/crawl | bing_webmaster tools | Retained Bing datasets; multi-vertical and timezone limits |
| Historical technical findings/broken links | technical_seo.seo_list_crawls/query_crawl | Stored crawl database/report; no fresh crawl to find existing evidence |
| New bounded crawl | Existing Technical SEO plan/start mechanism | Separate explicit scope/grant/limits; accepted pilot not reusable authorization |
| Rendered DOM, JavaScript, screenshots | Existing Playwright MCP after security gate | Bounded authorized raw HTML -> controlled owner inspection -> report gap |
| User behavior/heatmaps/recordings | Existing Clarity owner reporting where access verified | GA4/source observations; held Clarity MCP is not available reporting access |
| Actual SERP competitors/features | SerpApi search with explicit budget/localization | Existing retained SERP snapshot/official provider research; no quota consumption by default |
| Product content/pros and cons | Admin productEditorial research/review/publish modules | Focused extension only after documented actual gap; do not rebuild |
| Product comparisons | Existing theme components/comparison payload/services | Fact-checked editorial brief, not invented testing/reviews |
| Merchant feeds/eligibility | Existing catalog/merchant evidence | No configured dedicated Merchant Center MCP established; external referral != direct merchant sale |
| Existing audit/deployment/regression report | Report catalog and newest receipt | Phase workspace index, not a new comprehensive audit |
| Production uploaded file integrity | Shopify readback receipts | Fresh readback only within deployment authorization; source hash != hosted HTML |

## Level 3 - Anti-duplication decision procedure

1. Write the actual requirement and permitted scope.
2. Search TOOL_REGISTRY.json by capability tags and tool name.
3. Read the corresponding server reference and current status.
4. Search report catalog, history and current application source.
5. Reuse the existing capability. Prefer a minimal extension if a real gap remains.
6. Propose new development only with evidence of the missing capability, considered alternatives, maintenance cost and required authorization.
7. Register any approved new capability and update state/history/changelog/handoff after meaningful work.

Do not use external searches for private ITMart24 performance already available through first-party tools. Official documentation, competitor research and market facts can require external research, within task authorization and cost boundaries. Tool availability does not confer production-write permission. Date filters, cache age, provider freshness and error status must survive into the report.
