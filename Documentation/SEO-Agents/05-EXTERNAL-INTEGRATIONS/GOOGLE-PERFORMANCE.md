# PageSpeed, Lighthouse and CrUX

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - A stopwatch and a long-term diary

Lighthouse is a controlled test: it watches a page load once. CrUX is a diary of eligible real Chrome users over a rolling period. One stopwatch run and a month of real visits answer different questions. Desktop often scores better than mobile because device/network simulation differs, not because mobile users are less important.

| Metric | Simple meaning | Technical interpretation |
|---|---|---|
| LCP | When the main thing appears | Largest Contentful Paint; lab or field, identify element/request timing |
| CLS | How much the page jumps | Cumulative Layout Shift; unexpected layout movement |
| INP | How quickly a real click gets a response | Interaction to Next Paint; field responsiveness metric |
| FCP | When something first appears | First Contentful Paint |
| TBT | How long test tasks block the page | Lab Total Blocking Time, **not real-user INP** |
| Speed Index | How quickly the view fills | Lab visual progress metric |
| Performance score | Summary of lab signals | Weighted Lighthouse score, sensitive to test configuration |
| Core Web Vitals | Real-user experience indicators | LCP, INP and CLS; field coverage matters |

## Level 2 - Use the existing project

Use google_performance tools for an explicitly authorized URL/strategy/category. Homepage, one product, one collection and a comparison page can be representative; do not crawl unrelated pages. Read cached reports first. `compare_mobile_desktop` makes more than one measurement; batch/competitor operations multiply requests. Diagnostic traffic can load analytics/third parties. No fresh test is authorized by this guide.

Example authorized future prompt: "Use the existing google_performance MCP for one mobile homepage test, reusing valid cache where appropriate. Record retrieval time, Lighthouse version, strategy, categories, throttling, cache age, errors and field coverage. Do not treat TBT as INP or compare unlike test configurations."

Example input shape is in the server reference; categories are actual supported Lighthouse categories, not a made-up SEO score. Preserve full report JSON and summarized findings with LCP element, request discovery, CSS/JS blocking, third-party cost, images, fonts and main-thread work where returned. Accessibility checks are automated observations, not a complete human accessibility audit.

Historical baseline: November 26,2026 integration run started17:02:58 UTC and ended17:04:07 UTC; Lighthouse13.6.0, mobile performance68 and LCP7.276s; desktop98 and0.883s. These are historical lab results, not current production measurements. CrUX availability was absent in that retained run; do not invent field percentiles. Verify individual rounded numbers against report JSON when doing a numerical comparison.

## Level 3 - Architecture and maintenance

Entry server.py, Python3.13 family requirement, typed service/validation/security, bounded HTTP client, Lighthouse/PSI parser, CrUX parser, hashed cache and immutable baselines. API key name GOOGLE_PERFORMANCE_API_KEY; never its value. Config defaults: request100s, operation180s, batch300s, concurrency2, retries2, PSI cache3600s and CrUX86400s. Maximums are bounded and source-configurable; exact tool inputs and source constraints are in the linked server page.

PSI API and CrUX are separate provider requests with separate coverage/quotas. Do not assume a URL has enough CrUX samples, or label origin data as URL-specific. Save field collection periods and percentiles separately from lab timestamps. Repeated runs can estimate variability but are not a long-term trend. Compare matching strategy/categories/Lighthouse version/throttling/content/third-party configuration; disabling analytics can make an isolated test unrepresentative of production.

Data storage is project data/cache and data/baselines, with saved reports under reports. Cache miss can make an apparently diagnostic tool call consume quota. get_server_status(false) is local; connectivity_check=true can call a provider. Error envelope retains retryable/status/details; honor bounded retries and provider restrictions. Remaining API quota was not queried during documentation.

## References

[All12 exact tools](<../03-MCP-SERVERS/google_performance.md>) | [November26 retained run](<../../../../google_performance/reports/live-integration.json>) | [Phase2 performance limitation report](<../../../../itmart24_seo_audit/phase-2/09_MOBILE_AND_DESKTOP_PERFORMANCE_REPORT.md>)
