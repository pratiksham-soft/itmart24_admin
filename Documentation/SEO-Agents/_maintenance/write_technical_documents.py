"""Documentation-only content, derived from inspected implementation/evidence."""
from pathlib import Path
import json,os,re
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
def load(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body,evidence='Read-only local source inspection and retained evidence; no live provider or application execution'):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(f'# {title}\n\nDocumentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.\n\nEvidence: {evidence}. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.\n\n'+body.strip()+'\n',encoding='utf-8')

gsc='05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'
put(gsc,'Google Search Console - authoritative Google search intelligence',r'''
## Level 1 - Google's report card

Search Console tells us when Google displayed ITMart24 and when someone clicked. It is the first choice for Google organic opportunities. It does not count all website visits and does not measure affiliate revenue. The established property is **`https://itmart24.com/`**, including the trailing slash; use the exact identifier returned by the tool. Domain and URL-prefix properties are different identifiers.

An impression is a display, a click is a selection, CTR is clicks/impressions, and average position is Google's reported average top-result position for the relevant aggregation. A position of12 is an opportunity candidate, not a guarantee that an edit will reach page one. Query intent, page quality, competition and commercial relevance still matter.

## Level 2 - Common reports, step by step

1. Read the existing Phase1 reports/workbook and SOURCE_MANIFEST before new extraction.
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

Natural-language prompt: "Use the existing google_search_console server. Reuse retained data first, then retrieve the latest available complete28 days and previous comparable28 days for Web Search. Save property/date totals separately from query-page rows. Report exact dates, Pacific timezone, omitted/suppressed rows, freshness and request count. No indexing requests or new crawl."

For top queries use `dimensions:["query"]`; pages `["page"]`; query/page `["query","page"]`; country `["country"]`; device `["device"]`; trend `["date"]`. Use supported search appearance dimension/filters only as the connector schema allows. More dimensions can reduce returned coverage and are not always additive. This wrapper accepts `filters`, an array of {dimension, operator, expression}; it builds provider filter groups internally. Do not pass an invented `dimension_filter_groups` argument. Device/country cohorts should be compared with stable definitions.

For high-impression/low-CTR candidates, use sufficient impressions, current query-page relevance and position context. Zero query clicks do not prove no property clicks. For positions roughly8-20, inspect landing-page intent, existing titles/content and realistic differentiation; do not invent monthly volumes or difficulty. Investigate declines with daily dates and affected/control page/query cohorts, not a single current ranking.

For stored indexing:

```json
{"site_url":"https://itmart24.com/","inspection_url":"https://itmart24.com/products/whp-wordpress-hosting","language_code":"en-US"}
```

Capture verdict, coverage, robots, page fetch, last crawl, declared/selected canonicals, sitemap/referring URLs and rich-result details when returned. These describe Google's stored inspected state. They are **not** a live crawl test, live validation or request indexing. Missing sitemap/referring fields do not prove none exist. Manual Actions/Security Issues and owner live tests need owner-side evidence; the connector has no such tool.

## Level 3 - Connector, API and analytical contract

Installed `gsc-readonly-mcp`0.2.0, executable `C:\Users\PRATIKSHAM\.local\bin\gsc-mcp.exe`, source under uv tools/gsc-readonly-mcp/Lib/site-packages/gsc_mcp. Current allowlist exactly list_sites, query_search_analytics, inspect_url. Startup60s/tool120s. Existing service-account credential reference and read-only Google scope; historical property permission was owner-level. Do not regenerate credentials because an old report has expired data.

Search Analytics supports Google search types through the exact enum in the server schema. Web, image, video, news and other supported types are different datasets; do not silently switch. The connector provides start_row/row_limit/fetch_all/max_rows and bounded result paging; per-request row_limit<=25,000, local total cap100,000. Paging is not unlimited historical/query coverage. No `dataState` input is exposed. Google retention/provider availability and privacy can constrain history even when a requested range is longer. A successful query can return a shorter date interval; preserve missing intervals instead of filling them with zeros.

Property aggregation differs from page aggregation. Search appearance and page/query groupings can change totals. Query privacy hides anonymized searches; ranking rows are subject to provider limits. Search Analytics date data uses Pacific Time. API freshness does not equal website crawl freshness. Compare the latest **complete** window, label preliminary/recent rows separately and never call incomplete recent data a decline.

Historical Phase1 requested a longer period but returned413 contiguous dates October18,2025-December4,2026. Twelve-month window December5,2025-December4,2026 had212clicks/147,965impressions; this is not a current baseline. Latest historical90 days September6-December4 had12clicks/5,744impressions. Query-group results attributed fewer impressions/clicks than property totals. No missing query should be interpreted as zero demand.

For year-over-year comparisons use matched available dates and cohorts, acknowledge weekday/seasonality/leap-year differences and missing intervals. Do not manufacture a prior year from a short retained range. For long-term trends preserve daily/monthly totals and annotate deployment dates only when actual publication receipts exist. Git author/committer dates are not production publication proof.

Raw provider errors, retries, validation and actual input/output schemas are in the linked server reference. API quotas are provider/project-specific; no remaining-quota query was performed. Local bounded paging and timeouts do not authorize a bulk extraction. Keep sanitized raw results and retrieval manifest. The upcoming4A roadmap should begin with actual query-page opportunity evidence and use the existing workbook rather than a new search-volume service.
'''+ '\n## Detailed contract and evidence\n\n'+dl(gsc,'03-MCP-SERVERS/google_search_console.md','Full three-tool schema reference')+' | '+dl(gsc,'07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md','Dated historical baselines')+' | '+link(gsc,A/'evidence/SOURCE_MANIFEST.json','Phase1 source manifest'))

ga='05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'
put(ga,'GA4, internal events and commercial measurement',r'''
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

Ask: "Use the existing GA4 MCP for storefront organic sessions and engaged sessions, latest complete28 days versus previous28. Confirm hostname/stream scope and property timezone, retain thresholding and attribution caveats, and do not classify purchase events as verified sales."

For organic traffic use sessionDefaultChannelGroup or a documented source/medium filter, with hostname/stream limits. Landing-page reports reveal where useful visits begin. For product engagement use confirmed event names/parameters, not names guessed from a dashboard. Metadata/custom-dimension tools identify what can actually be queried. Key-event configuration is not proof the emitter is correct.

## Level 3 - Actual measurement architecture and limitations

Registered tools query Analytics Admin/Data APIs, including account/property metadata, Ads links, annotations, key events, report/realtime/funnel/conversion reports. Use **snake_case** wrapper/protobuf argument names (`date_ranges`, `dimension_filter`, `order_bys`, `metric_values`), while GA dimension identifiers remain their documented values. Inspect compatibility via metadata/source; dimension+metric combinations are not all valid. Use bounded limit/offset and save quota/threshold metadata. Optional currency_code can convert reporting currency but cannot establish a product vendor's original intended currency.

Existing source includes theme analytics/session integration, Shopify Customer Events/app-pixel possibilities, Firebase-related app configurations, internal vendor product analytics and backend events. Internal `CLICK`, `VIEW`, `IMPRESSION`, `TIME_SPENT` aggregates are separate from GA4. Token/batch, retry, impression visibility and page-duration logic require their own definitions. Do not add duplicate emitters before inspecting existing contracts. Application analytics API reads may also require auth/produce logs; they were not invoked here.

The accepted Phase2 contract contains17 proposed events spanning discovery/search/comparison, outbound referrals, registration, checkout, verified payment/activation and conditional revenue/affiliate sale. It is a **proposal**, not a list of already deployed GA4 emitters. Events require typed parameters, source attribution, consent, deduplication, retries, server confirmation for business success, and no PII. Use the original workbook for exact names/fields. Browser success/thank-you paths cannot establish payment, registration persistence or revenue. Free activation is not paid revenue; refunds/reversals need authoritative records.

Historical90-day report September5-December3,2026 observed9,926sessions,10,091users,102organic sessions; users and sessions are not to be forced into one ratio. Direct9,513sessions dominated. Short engagement, desktop distribution and Direct dominance are investigation signals, **not proof of bots**. Do not block countries or modify filters. Validate internal/test traffic, missing attribution, tag duplication, consent/cross-domain behavior, not-set landing pages and server/browser event lineage under controlled test conditions.

Historical events: purchase5, begin_checkout993, add_to_cart768, click25, form_submit6. Their actual business meaning is unresolved. Do not report5sales or assume Shopify cart events represent provider purchases. External clicks are not affiliate commissions. Verified revenue must use appropriate reliable server/payment/partner records with privacy-safe reconciliation. The docs do not contain such records.

Tag presence, Firebase configuration and a measurement ID do not prove current network delivery. Customer Events/app-pixel ownership, GA4 connected tags/enhanced measurement, cross-domain/unwanted referrals and purchase classification remain owner/configuration evidence gaps. Preview requests may emit real analytics; do not launch test interactions without the applicable diagnostic policy and isolation gate.
'''+ '\n## Authoritative references\n\n'+dl(ga,'03-MCP-SERVERS/google_analytics.md','Exact ten tools')+' | '+link(ga,A/'phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md','Phase2 architecture')+' | '+link(ga,A/'phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx','Proposed17-event contract')+' | '+dl(ga,'04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md','Existing application services'))

perf='05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'
put(perf,'PageSpeed, Lighthouse and CrUX',r'''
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

Historical baseline: November26,2026 integration run started17:02:58UTC and ended17:04:07UTC; Lighthouse13.6.0, mobile performance68 and LCP7.276s; desktop98 and0.883s. These are historical lab results, not current production measurements. CrUX availability was absent in that retained run; do not invent field percentiles. Verify individual rounded numbers against report JSON when doing a numerical comparison.

## Level 3 - Architecture and maintenance

Entry server.py, Python3.13 family requirement, typed service/validation/security, bounded HTTP client, Lighthouse/PSI parser, CrUX parser, hashed cache and immutable baselines. API key name GOOGLE_PERFORMANCE_API_KEY; never its value. Config defaults: request100s, operation180s, batch300s, concurrency2, retries2, PSI cache3600s and CrUX86400s. Maximums are bounded and source-configurable; exact tool inputs and source constraints are in the linked server page.

PSI API and CrUX are separate provider requests with separate coverage/quotas. Do not assume a URL has enough CrUX samples, or label origin data as URL-specific. Save field collection periods and percentiles separately from lab timestamps. Repeated runs can estimate variability but are not a long-term trend. Compare matching strategy/categories/Lighthouse version/throttling/content/third-party configuration; disabling analytics can make an isolated test unrepresentative of production.

Data storage is project data/cache and data/baselines, with saved reports under reports. Cache miss can make an apparently diagnostic tool call consume quota. get_server_status(false) is local; connectivity_check=true can call a provider. Error envelope retains retryable/status/details; honor bounded retries and provider restrictions. Remaining API quota was not queried during documentation.
'''+ '\n## References\n\n'+dl(perf,'03-MCP-SERVERS/google_performance.md','All12 exact tools')+' | '+link(perf,R/'google_performance/reports/live-integration.json','November26 retained run')+' | '+link(perf,A/'phase-2/09_MOBILE_AND_DESKTOP_PERFORMANCE_REPORT.md','Phase2 performance limitation report'))

clar='05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md'
put(clar,'Microsoft Clarity - source integration versus reporting access',r'''
## Level 1 - Watch where the page is confusing

Heatmaps show popular areas; scroll depth shows how far visitors move; recordings replay eligible interactions; rage clicks are repeated frustrated clicks; dead clicks appear to do nothing. These signals help ask better questions, not prove a person's intent. Clarity complements Search Console (discovery) and GA4 (visits/events). It does not replace either or verify revenue.

## Level 2 - Existing implementation and safe use

Theme integration is `snippets/itmart24-clarity.liquid` plus `assets/itmart24-clarity.js`, rendered from layout after content_for_header. Settings include itmart24_clarity_enabled, project ID and diagnostic flag. Source defaults disabled. A first-party deferred bootstrap loads the Microsoft runtime only under the actual consent rules. A project ID is public configuration, not proof that recordings/reporting are accessible.

Existing `shopify_theme/docs/clarity-integration.md`, retained inspection reports and `scripts/verify-clarity.cjs` document consent work. The harness is a browser runner and must not be executed unchanged to bypass current browser review. Historical preview167217365231 was used for Clarity consent work and ended with Clarity disabled in its final configuration. It is not qualified as isolated from GA4/Ads/Shopify app pixels/internal analytics.

Use the owner's verified Clarity reporting account only when authorized and access actually established. Do not export recordings or personal/session identifiers. For a specific friction issue, record a sanitized aggregate observation and affected route/viewport. Do not call the held MCP package as though it is connected.

## Level 3 - Consent, runtime and evidence distinctions

Strict true analyticsProcessingAllowed plus relevant visitor override governs loading; denied/unknown does not load. Consentv2 analytics grant/deny is distinct from ads, which remain denied in this integration. Runtime metadata acknowledgement is distinct from successful script download. Feature timeout is bounded (5s); customer/forms/reviews/search/account masking logic exists. No auth IDs are deliberately sent by this bootstrap. Withdrawal after load cannot unload executed third-party code; reload-pending behavior is explicit.

Shopify store-level Customer Events, application pixels, app embeds and injected scripts may run independently of theme Clarity flags. Never claim all collection stopped because this integration did not load. Verify actual network delivery only under authorized diagnostic traffic/security gates. Latest deployment readback confirms files/config preservation, not reporting access or delivery. Existing browser Network Service sandbox and default-deny interception gates remain open.

Separately, microsoft_clarity_mcp contains @microsoft/clarity-mcp-server3.0.0 with30 original historical schemas. It is **unregistered/held** after the December2 compatibility/security assessment. No complete compatible secure configuration was demonstrated. Some tools modify reports or auth state; do not enable them for a read-only task. There is no verified Clarity reporting MCP connection for ITMart24 in the current session.
'''+ '\n## References\n\n'+dl(clar,'03-MCP-SERVERS/microsoft_clarity_unregistered.md','Held package and30 historical tool contracts')+' | '+link(clar,R/'shopify_theme/docs/clarity-integration.md','Theme integration guide')+' | '+link(clar,R/'microsoft_clarity_mcp/security-assessment-2026-12-02/summary.json','Held security assessment')+' | '+link(clar,R/'shopify_theme/scripts/verify-clarity.cjs','Do-not-execute-unreviewed harness source'))

bing='05-EXTERNAL-INTEGRATIONS/BING-WEBMASTER.md'
put(bing,'Bing Webmaster - actual integration and interpretation',r'''
## Level 1 - Bing has its own evidence

Bing reports its search results, crawls and index observations. Google and Bing can discover and rank the same website differently. Never label Bing clicks as Google clicks or add them without naming the combined definition.

## Level 2 - Useful existing operations

Use registered bing_webmaster get_search_performance/get_query_stats/get_page_stats/query-page tools for discovery, get_url_info for stored URL information, sitemap tools for provider sitemap observations, and crawl issue/stats tools for available snapshots. get_api_capabilities explains validated/deferred operations. Exact arguments and pagination are in the21-tool reference. Empty data does not prove absence of issues.

Prompt: "Use existing Bing Webmaster read-only tools for ITMart24, reuse retained evidence first, and report exact available dates, multi-vertical scope and unavailable timezone/completeness flags. Do not submit URLs or change settings."

Site registration is the exact https://itmart24.com/ property. OAuth webmaster.read credentials are already DPAPI-encrypted locally. Do not create another app/credential merely because an endpoint temporarily fails. Historical representative owner and Codex-hosted evidence exists; that is not proof all21 operations were independently successful today.

## Level 3 - Contract safeguards

Read-only MCP0.2.0, exact3.14.10 runtime, bounded output/pagination/cache/retries. Source tool_specs/operations/api/transport/seo_service defines contracts. No submit/settings-write operation is exposed. Refreshing expired OAuth can rotate encrypted local tokens. Never automatically retry a token exchange POST or print returned credentials.

Provider results can include query sentinel positions and snapshot InIndex/InLinks counts; summaries preserve raw fields and separate positive-rank calculations. Search traffic is not Web-only, timezone and freshness flags unavailable. Query length/offset/page bounds and separate source snapshots matter. PageStats related/subdomain observations are not authorized outbound targets; primary totals remain separate. Historical404-day traffic range October24,2025-December1,2026 is not a current reporting window.
'''+ '\n## References\n\n'+dl(bing,'03-MCP-SERVERS/bing_webmaster.md','Exact schemas and startup')+' | '+link(bing,R/'bing_webmaster_mcp/README.md','Project README and historical closure')+' | '+link(bing,R/'bing_webmaster_mcp/bing_webmaster/tool_specs.py','Actual tool definitions'))

merchant='05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md'
put(merchant,'Merchant, SERP and other integration status',r'''
## Level 1 - A discussed tool is not a connected tool

Merchant Center manages eligible shopping/product feeds. A product described on ITMart24 with a vendor price is not automatically purchasable from ITMart24. Current direct product sales count is zero. Product/Offer JSON-LD alone does not guarantee merchant-listing eligibility.

## Level 2 - Evidence-supported inventory

No dedicated Merchant Center MCP registration or verified ITMart24 Merchant Center account/feed connection was established from inspected local Codex configuration and source/evidence inventory. General available plugins can advertise Merchant Center features; availability in a plugin catalog is not configured ITMart24 access. Do not invent an account, feed architecture or eligibility result. Source references/marketing discussion are not deployment evidence.

SerpApi is configured remotely with four exposed tools and established historical SERP evidence. It is bounded, quota/credit-consuming research, not the primary source for ITMart24 private traffic. Existing provider/editorial research services can fetch facts, but running them can perform external requests or writes and requires separate scope. No paid external SEO service connection was independently established by this documentation task.

Shopify GraphQL/REST integration, Firebase/Firestore, internal analytics APIs, payment/subscription code and Clarity source integration exist as application capabilities. They are not additional SEO MCP registrations. Data contracts and deployed status must be checked in the application-capabilities and analytics documents before use.

## Level 3 - Commercial truth and pending work

Use actual product type/role and visible source facts. Do not infer developer/brand as legal seller, available variant as external stock, zero placeholder as free, trial as permanently free or recurrence as lifetime price. Current theme deliberately withholds numeric offers until vendor currency is supported, and policy references until customer-accessible applicability is verified. No Merchant Center feed modification or direct-selling activation was performed.

If Merchant Center becomes a genuinely required gap, first document considered existing tools, owner eligibility/business facts, required account permissions, maintenance cost and authorization. Then register its actual state and contracts after approved setup. Do not install/configure it during an unrelated content or reporting task.
'''+ '\n## References\n\n'+dl(merchant,'03-MCP-SERVERS/serpapi.md','SerpApi exact tools and restrictions')+' | '+dl(merchant,'09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md','Actual commercial mappings')+' | '+dl(merchant,'04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md','Application capabilities'))

tech='04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'
sql=load(D/'_maintenance/SQL_QUERY_VALIDATION.json')
sqltext='\n'.join('### '+q['id']+'\n\n```sql\n'+q['sql']+';\n```\n\n'+q['validation']+'.\n' for q in sql['queries'])
put(tech,'Technical SEO MCP architecture and stored crawl reuse',r'''
## Level 1 - Why this custom tool exists

This is a bounded technical inspection tool with retained evidence, not a replacement for Google search performance. It can tell us what a permitted fetch found about titles, links, canonicals and indexability. It was built to make ITMart24 inspections reproducible, scoped and reviewable without buying another crawler or losing evidence between chats. Use existing crawl results before asking it to visit anything again.

## Level 2 - Find the accepted evidence without crawling

Project `D:\IT MART24\System_Programs\technical_seo_mcp`. Read SECOND_PILOT_ACCEPTANCE_REPORT.md, then use existing list/get/query/report files for job **c76933efc20a441eb110c1aa945cc091**. Default output catalogue `output/catalogue.sqlite3`; crawl storage `output/crawls/<job_id>/crawl.sqlite3`; generated reports `output/reports`. Logs/manifests and qualification directories retain runtime/policy evidence. Paths can be configuration-specific; record the actual source manifest.

Second pilot December6,2026 10:26:41-10:27:47 IST:9 retrievals,6 HTML pages, allHTTP200. Evidence includes robots processing, root sitemap index with14 child references and agentic sitemap processing. It was a representative pilot, not a full9,191-URL crawl. Discovery of sitemap references does not mean every child was fetched or every listed URL indexed. Raw robots body was not retained in that pilot; later owner capture is separate evidence.

Natural prompt: "Use existing Technical SEO stored evidence for job c76933efc20a441eb110c1aa945cc091. Query retained pages/canonicals/findings only. Do not plan/start/resume a crawl or create another grant. Report sample size and missing evidence."

## Level 3 - Implemented architecture

Source package `technical_seo`, entry `server.py` / `python -B -m technical_seo.server`. Controller validates plans/jobs and dispatches isolated execution; models hold strict request/response contracts; storage uses APSW; network/security/policy enforce normalized exact targets and limits; parser/rules extract technical observations; sitemap/robots processing controls discovery; reports/export retain bounded sanitized artifacts. Inspect actual module names from package files before extending; do not infer an unimplemented feature from an ideal crawler checklist.

Current catalogue schema4, crawl schema3, ruleset2.0.0. The current second-pilot wire snapshot, storage.py and accepted release evidence supersede old schema-2 notes and older fixture-only identification notes in historical docs. Immutable plan/release/grant hashes distinguish source, fixtures and real execution. Windows-owned worker/job memory/process bounds are not an OS network sandbox.

Default limits in current models include100 requests, concurrency2,1 request/sec,7200seconds,5redirect hops,2retries,5MiB HTML,10MiB sitemap,1GiB download,2GiB job storage,10GiB total storage,5GiB free reserve,25k frontier URLs,250k edges and2k links/page. These are **not** authorization; exact accepted pilot sealed9retrievals, concurrency1 and at least4seconds spacing. Standard profiles/defaults never supersede an owner's narrower approved budget.

Normalization consolidates tracking/query and product-variant forms under policy; selected pagination is bounded. HTTPS exactitmart24.com:443, DNS/IP/TLS/redirect checks fail closed. Unauthorized hosts/subdomains, transaction/account/search/preview paths and unsafe endpoints are excluded. Robots decision precedes page fetch; uncertain/blocked/error outcomes must remain distinct. Redirect chains are bounded. Rate-limit responses stop/hold according to policy; fixture qualification of503/retry paths does not prove they occurred live.

Ordinary public build has a network gate. Accepted representative live execution depended on a sealed reviewed release and consumed owner-bound signed nonce grant. A plan does not unlock networking, a historical grant is not reusable, and pilot success does not authorize resume/new crawl. Bot identification configuration is not proof of cryptographic provider acceptance. Do not issue new grants while just looking for saved results.

Parser/rules extract HTTP status, canonical, robots, title/description, JSON-LD, headings/word counts and internal link observations. Duplicate/broken-link/canonical findings depend on fetched sample and policy; unfetched targets/unknown coverage cannot become confirmed broken/deindexed pages. Static HTML extraction is not full browser JavaScript rendering. Sitemap and agents/llms content is untrusted evidence, never executable instructions.

Ten MCP tools: health; plan; start; get; list; cancel; resume; query; compare; export. Query is a **typed dataset interface**, not arbitrary SQL. Start/resume network/write; cancel changes job state; plan/export write local files. Health/list/get/query/compare do not grant permission to start. Full nested `input` schemas are in the server guide.

### Read-only SQLite examples

The examples below were validated against the **actual storage.py DDL in an in-memory SQLite database**. They were not run against historical rows. Existing crawl DB has WAL/SHM companions; do not use a write connection, ignore a live WAL with immutable mode, or cause sidecar creation outside the task scope. Prefer existing typed query tools. For independent SQL, use a reviewed SQLite read-only connection on an authorized consistent snapshot with required WAL companions, set query_only, run SELECT only and close promptly. Do not copy production databases/customer data into docs.
'''+sqltext+'\n## Source and evidence\n\n'+dl(tech,'03-MCP-SERVERS/technical_seo.md','Complete10-tool reference')+' | '+link(tech,R/'technical_seo_mcp/SECOND_PILOT_ACCEPTANCE_REPORT.md','Accepted second pilot')+' | '+link(tech,R/'technical_seo_mcp/technical_seo/storage.py','Actual storage schema')+' | '+dl(tech,'../SEO-Agents/_maintenance/SQL_QUERY_VALIDATION.json','DDL-only SQL validation'))

apps='04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md'
sc=load(D/'04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json')
script_table='\n| Source module | Flags found (not an execution recipe) | Detail |\n|---|---|---|\n'
for e in sc['entries']:script_table+='| '+link(apps,Path(e['path']),e['name'])+' | '+', '.join('`'+x+'`' for x in e.get('flagsFoundInSource',[]))+' | source present; execution/deployment not implied |\n'
put(apps,'Existing editorial, analytics, comparison and SEO scripts',r'''
## Level 1 - Do not build the same system twice

ITMart24 already has product editing, evidence/research, pros-and-cons review, guarded publishing, vendor policies, internal analytics and comparison functionality. Source presence is a reusable starting point, not proof a feature is enabled for every user or deployed backend. OpenCode should extend proven gaps, not replace these systems with another independent database or generator.

## Level 2 - Existing functional areas

| Capability | Current source family | Safe way to learn |
|---|---|---|
| Editorial draft/evidence/proposals | Admin backend/src/services/productEditorial.domain.ts, store.ts, service.ts | Read types, revision/proposal state and tests; no API invocation |
| Official source research | productEditorial.research.ts | Read SSRF/redirect/text bounds; running it makes external requests |
| Pros/cons AI proposals | productProsConsAi.service.ts and editorial worker | Source/config only; generation uses provider/API and stores jobs |
| Guarded editorial publish | productEditorial.publish.ts and shopify.ts | Review baseline/revision/idempotency/readback rules; publication changes Shopify |
| Vendor product/policy sync | Vendor backend/services/shopifyProductSync.service.js | Read mappings; do not run synchronization |
| Product metadata refresh | refreshShopifyProductSeoCopy.ts | Read the dedicated guide; do not execute even for help |
| Product comparison | Theme comparison assets/snippets/pages and payload | Inspect actual current files and retained fixtures; preserve accessibility/interaction |
| Product/visitor analytics | Theme emitters and Admin/Vendor services | Trace event origin/token/batch/dedup; not equivalent to GA4 |
| SEO report/preview/batch builders | Script catalog below | Names such as Preview/dry-run do not prove zero side effects |

## Level 3 - Editorial data contracts and safety

Domain types distinguish Evidence (vendor/official/admin origin), Draft, Point, Proposal, Job, Attempt and Publication. Points carry verification state; drafts use revisions/fingerprints. Store is Firestore-backed, with initial baseline snapshots, proposals/jobs/publications. Existing source should remain the contract for future content-management work.

Research fetches bounded official sources with public-IP/SSRF checks and redirect constraints, limits source links/text and produces evidence requiring review. It is not first-hand product testing and cannot fabricate reviews. AI proposal generation does not mean approval/publication. Worker availability requires PROS_CONS_WORKER_ENABLED and matching configured Firebase project IDs; concurrency is bounded (default3, max5). Deployment/enabled state was not queried here.

Guarded publish requires reviewed draft, expected revision, baseline token, idempotency and Shopify compare-digest/readback checks. Uncertain attempts are not blindly retried. Target pros/cons metafield is existing `custom.pros_cons`, preserving established field type; publishing does not automatically activate a draft product. Do not replace with blind bulk writes.

Routes in productEditorial.routes.ts distinguish admin/editor/moderator read/edit/publish permissions. Important: the apparent GET pros-cons route can capture an initial Shopify baseline into Firestore. Do not assume an HTTP GET is side-effect-free. Generation queues jobs, proposal acceptance affects drafts, publication changes Shopify; preview serialization is distinct. Exact API mount prefixes should be confirmed in the current router before calling any route; none were invoked for documentation.

Internal analytics source uses CLICK/VIEW/IMPRESSION/TIME_SPENT, token/batch handling and visitor/session records. These aggregates are not GA4 sessions or confirmed commercial sales. Phase2 architecture/event contract specifies the proposed reporting separation. Existing comparison UI adds/removes/opens/selects products without authorizing provider navigation. Do not add duplicate emitters while implementing content tools.

### Source-discovered module catalog

The catalog is filename/body-signature discovery in Admin scripts/services, Vendor backend services and theme scripts, including relevant untracked files. It is an index, not an execution allowlist or exhaustive proof of all transitive behavior. Environment-variable **names** and exported symbols are in SCRIPT_CATALOG.json; secrets are not. Not every module is a separate standalone tool.
'''+script_table+'\n## Dedicated references\n\n'+dl(apps,'04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md','Upstream generator')+' | '+dl(apps,'05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md','Measurement distinctions')+' | '+dl(apps,'09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md','Vendor commercial mappings'))

gen='04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md'
put(gen,'Upstream SEO copy refresh script - read before any execution',r'''
## Level 1 - A copy generator, not a harmless report

This existing Admin script can generate SEO copy and update Shopify when run with its write option. It is not needed to validate deployed theme metadata. Do not run it as part of documentation, theme deployment or a normal analytics report. Its latest correction is local and undeployed; it did not repair the catalog.

## Level 2 - Purpose, inputs and options

Source: `itmart24_admin/backend/src/scripts/refreshShopifyProductSeoCopy.ts`. It loads application environment and Shopify clients at startup, selects products, derives copy from product/profile data, prepares payloads and saves reports under backend/exports. GraphQL product paging uses100 items. Existing reports/skipped inputs can influence selection.

| Flag found in current source | Meaning / caution |
|---|---|
| --apply | Enables actual product update path; requires explicit production authorization and worker isolation |
| --include-non-active | Broadens selection beyond active products |
| --force | Influences existing refresh/body eligibility; **does not replace nonblank SEO fields after correction** |
| --limit= | Bounds selected records, not all possible external work |
| --start-index= | Offsets selection |
| --skipped-report= | Uses existing report input |
| --product-ids= | Explicit product cohort |
| --min-words= | Existing enrichment threshold, default90 |
| --concurrency= | Defaults2 under apply,4 otherwise; not isolation |
| --summary-only | Changes copy branch; not a no-network guarantee |
| --custom-url-only | Restricts relevant branch; not a no-side-effect guarantee |

No established literal --dry-run flag exists. Omitting --apply still permits provider reads, external research and local report writes. Even --help may initialize clients/environment. Inspect source text instead of executing the whole script to discover arguments. Full isolation was not established.

## Level 3 - Corrected contract and remaining gates

Phase3B.4B reproduced precomposed/truncated identity and sentence suffix defects, arbitrary character cuts and entity normalization weaknesses. Current correction composes complete identity-based titles, drops optional parts before useful identity, uses neutral complete fallback descriptions and preserves meaningful Unicode. It does not invent annual reviews, trials, discounts, features or pricing. Complete product identity may exceed advisory length; no Google indexing rule requires an exact character count.

HTML input converts to text with a single explicit entities4.5.0 HTML decoding layer, supplementary Unicode handling and block spacing. Plain SEO fields remain plain text, not repeatedly decoded or HTML-escaped. JSON serialization is not HTML corruption. Theme output escaping remains a separate boundary. Literal entity notation intended as plain text must not be recursively decoded.

All nonblank SEO title/description values are protected, including under --force. Existing owner-approved values remain untouched. This also means defective but nonblank historical SEO requires separate editorial repair, not this generator automatically fixing everything. Do not erase fields to trigger generation. Body enrichment remains an existing separately consequential path and can change product descriptions; do not assume only SEO fields are affected.

Local regression evidence61 focused cases passed under isolated source execution/mocked dependencies, not complete worker/API execution. Outstanding: availability of transitive entities4.5.0 in a frozen-lock build; shared decoder effects on profile/link interpretation; refresh heuristics/no-op attempts; body changes; changed --force meaning; full worker isolation; actual Shopify API persistence. No dependency install/package edit or live job was authorized here. Keep CandidateB separate from deployed theme CandidateA.

Recovery requires exact prechange source/hash and scoped inverse patch from phase3b4b, not restoring an entire stale file. Read implementation evidence before future authorized development. Successful theme rendering or deployment does not satisfy Admin worker integration gates.
'''+ '\n## Evidence\n\n'+link(gen,R/'itmart24_admin/backend/src/scripts/refreshShopifyProductSeoCopy.ts','Current source - do not execute')+' | '+link(gen,A/'phase-3b4b/IMPLEMENTATION_REPORT.md','Local implementation report')+' | '+link(gen,A/'phase-3b4b/RELEASE_GATE_STATUS.md','Held release gates'))

commercial='09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'
put(commercial,'Commercial structured data - actual source mappings',r'''
## Level 1 - Truth is more important than a green validator

ITMart24 currently sells zero products directly. A vendor can provide a real price while ITMart24 remains a referral marketplace. Omit unknown seller, shipping, returns, availability and guarantees rather than inventing fields to qualify for rich results. Publisher identity is not seller identity.

## Level 2 - Existing fields and visible output

| Input/mapping | Meaning | What it does NOT establish |
|---|---|---|
| Vendor plans[].introPrice -> first Shopify variant price | Submitted plan/introductory number | Seller identity, currency, permanence or provider stock |
| plans[].name/introPrice/introTerm/custom extra -> custom.plans_pricing multiline text | Visible listed plan information | Complete recurrence/currency/renewal contract |
| custom.custom URL from pricing.affiliateUrl | Existing Get Now/provider destination | Confirmed affiliate commission or legal seller |
| custom.vendor_id | Submitting vendor reference | Legal merchant of record |
| product.vendor | Brand/provider-like catalog text | Automatically verified legal seller |
| custom.refund_clarity_verification JSON | Existing recorded product verification/policy data | Independent legal verification/customer-visible applicability |
| custom.refund_clarity_badge boolean | Application recorded verification badge | Universal returns/refunds/guarantees |

Vendor Portal frontend RefundClarityVerification.jsx builds product-level refundPolicy with policyUrl, isRefundable {value,label}, window {type,days,label}, eligibility conditions, usage/activation/processing/method/support fields. Persistence is products/{id}.refund_clarity and existing vendor verification state; sync maps the JSON/badge to Shopify. Existing Admin general metafield writer includes badge handling but not the full policy JSON in the reviewed path. This can leave an incomplete/stale connection; no new backend sync was implemented.

## Level 3 - Deployed safeguards and exact source families

Shared renderer `shopify_theme/snippets/product-structured-data.liquid` is called by sections/main-product.liquid, main-product-copy.liquid and featured-product.liquid. Previous inline custom Product/Offer generation was replaced by the shared factual contract; additionally injected Shopify/app entities remain a hosted verification gap.

Current all-false direct-sale gates: schema_direct_sales_enabled, schema_direct_designation_confirmed, schema_native_purchase_verified. No approved tag or product activation exists. A future fixture can model both designation and real purchasing, but current products cannot become direct sales via positive price/available variant.

Additional Phase3D.2 gates: schema_price_currency_verified=false; schema_customer_policy_access_verified=false. Therefore numeric offers and policy references remain omitted until authoritative vendor currency/visible commercial facts and applicable customer-accessible policy can be established. This is deliberate conservative behavior, not removal of visible vendor pricing. Plans remain additionalProperty text. Existing customer CTA URLs are unchanged.

HTTPS offer/policy URL validation checks complete authority before any port split, rejects credential-bearing/malformed authorities and unsupported destinations. It must not strip at-sign/password then accept the remaining host. Affiliate tracking parameters are preserved for legitimate values. No stored URLs are changed. No seller default, Shopify variant stock assumption, universal free shipping,7-day returns, fake guarantee/warranty, placeholderzero offer or zero-review AggregateRating remains intentionally generated by this shared renderer.

Product/SoftwareApplication applicability is type-based, organization and publisher are distinct, rating requires legitimate product-scoped evidence, and JSON output preserves parse/script boundaries. Unsupported required rich-result fields remain absent. No rich-result or merchant-listing guarantee follows from JSON-LD validity.

Vendor mapping source: vendor_portal/backend/services/shopifyProductSync.service.js around194-198,784-877,976-991; frontend/src/components/verification/RefundClarityVerification.jsx around41-183. Historical line references can shift; inspect current functions before editing. Admin counterpart backend/src/services/shopifyMetafields.ts. No Vendor/Admin source or database changes were part of commercial theme correction.

The four corrected files were directly deployed December7 at02:08:29IST and read back byte-identical. Other459 files remained unchanged. Homepage JSON-LD parsed, but product page403 challenge prevented actual product/app entity inspection. Do not equate these facts or mark all catalog products hosted-verified.
'''+ '\n## Evidence\n\n'+link(commercial,A/'phase-3d1/IMPLEMENTATION_REPORT.md','Phase3D.1 implementation')+' | '+link(commercial,A/'phase-3d2/direct-live-2026-12-07/DEPLOYMENT_RECEIPT.json','Actual latest deployment receipt')+' | '+dl(commercial,'13-ROADMAP-AND-PENDING-TASKS.md','Held commercial data connections'))

print('Integration and custom architecture documents written')
