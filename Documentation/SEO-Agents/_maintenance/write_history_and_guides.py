"""Documentation creation only; no provider, browser or application execution."""
from pathlib import Path
import json,os,re
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
def load(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body,evidence='Inspected local implementation, manifests and historical receipts; no fresh SEO collection'):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(f'# {title}\n\nDocumentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; historical report dates remain separate.\n\nEvidence: {evidence}. Related phases: Phase1-3D.2 as cited. Limitations: source, model, upload and hosted behavior are different evidence layers. Examples are not execution authorization.\n\n'+body.strip()+'\n',encoding='utf-8')

base='07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md'
put(base,'Dated baselines and historical findings',r'''
## Level 1 - An old photograph, not a live camera

These numbers show what reports said at a particular time. They are useful for comparison, but they are not current traffic. Always state the dates and source. Missing rows are not measured zeros. Search Console, Bing and GA4 count different things.

## Level 2 - Historical Google Web Search

Phase1 audit date December6,2026. Latest available complete returned GSC date December4. Google reporting timezone Pacific; retrieval timezone separately recorded in manifests.

| Window | Exact dates | Clicks | Impressions | Average position |
|---|---|---:|---:|---:|
| Latest7 | Nov28-Dec4,2026 | 0 | 511 | 56.29 |
| Latest28 | Nov7-Dec4,2026 | 1 | 1,836 | 55.61 |
| Previous28 | Oct10-Nov6,2026 | 2 | 1,625 | 48.89 |
| Latest90 | Sep6-Dec4,2026 | 12 | 5,744 | 50.89 |
| Previous90 | Jun8-Sep5,2026 | 44 | 24,259 | 53.06 |
| Latest12months | Dec5,2025-Dec4,2026 | 212 | 147,965 | See raw aggregate |

Historical long-term query returned413 contiguous dates October18,2025-December4,2026, despite a longer requested interval. Earlier/unreturned and latest unavailable dates were not filled with zeros. Query-group rows attributed4,536impressions/0clicks for the latest90 versus property5,744/12; privacy/aggregation limits prevent simple reconciliation.

### Confirmed May visibility break, unresolved cause

| Google Web Search comparison | Dates | Impressions | Clicks | Average position |
|---|---|---:|---:|---:|
| Prebreak28 | Apr25-May22,2026 | 90,098 | 85 | 32.89 |
| Postbreak28 | May24-Jun20,2026 | 6,634 | 12 | 58.39 |

May22 had2,544impressions, May23 had881, May24 had286. Impressions fell92.64%, clicks85.88% across the comparable windows. May23 is excluded as transition day. CTR rose because numerator/denominator composition changed; that does not negate visibility loss. Homepage/products/collections/countries/devices were affected. Historical decline is established; its cause is not. Official event overlap, source commits and current defects do not prove an historical deployment or the whole decline's cause. Do not call the site penalized.

## Level 2 - Historical GA4 and Bing

GA4 property509815873, storefront scope in Phase1, timezoneEtc/GMT, latest reporting endDecember3,2026.7-day sessions420/users414/organic3;28-day sessions3,408/users3,422/organic8;90-day September5-December3 sessions9,926/users10,091/organic102. Direct9,513sessions dominated the90-day dataset. All-traffic engagement24.23% vsorganic50.98%; average engagement per active user about3.11s overall vs65.66s organic. Different dimensions/identities can prevent simple sums. Low engagement and geography/device skew do not prove bots.

Five purchase events,993begin_checkout,768add_to_cart,25click,6form_submit were observed historically. They are not verified sales, and their exact emitter/business classification is pending. Keep GA4 separate from internal product aggregates and authoritative subscription/payment records.

Bing historical latest endDecember2:7days0clicks/222impressions;28days3/1,184;90days58/5,539. Multi-vertical, not Web-only; provider timezone/completeness flag unavailable. Do not compare directly to GSC Web position/clicks as though definitions matched.

## Level 3 - Owner indexing evidence and conflicting precision

Owner-side December6,2026 reports: Manual Actions no issues; Security Issues no issues; all14 child sitemaps processed; main inventory9,191URLs; product sitemap7,675 and collection1,412 reported URLs. All-known roughly3,640indexed/5,960not indexed; sitemap-filtered roughly3,580indexed/~5.53kexcluded. Owner descriptions use5,530 and later5,532; exact raw panel/export supporting the two-unit distinction was not located in retained evidence. Preserve it as a precision discrepancy, not a fresh measured value. Different reports/counts must not be forced to sum:7,675+1,412 does not exhaust every reported sitemap context.

Crawled-currently-not-indexed:3,059all known,2,989sitemap-filtered. Discovered-currently-not-indexed2,510. Sitemap noindex31collections; all-known robots exclusions106. These are dated owner observations, not new MCP queries. Empty CRM Software collection was confirmed zero products and intentionally noindex; preserve that protection. A successful sitemap submission/processing does not guarantee crawling or indexing.

Feedbackly360 owner Inspection historical lastcrawlJune17,2026 and live testDecember6 blocked robots. Complete owner-captured robots policy retained in phase3b2. Prefix rule `Disallow: /*/feed` matched /products/feedbackly-360; full group/Allow precedence was evaluated before correction. That is a confirmed specific mechanism, not proof all index exclusions share the cause.

Historical November26 lab performance: mobile68/LCP7.276s, desktop98/LCP0.883s. Not current field data. Browser observations in folder live-verification-2026-12-02 actually ranDecember3UTC; folder name is not execution timestamp. Mobile390px was viewport-only, not full mobile emulation. Browser/runtime/security gaps remain documented.
'''+ '\n## Source references\n\n'+link(base,A/'baselines/SEO_BASELINE.json','Phase1 machine baseline')+' | '+link(base,A/'phase-2/02_MAY_VISIBILITY_DECLINE_INVESTIGATION.md','Decline investigation')+' | '+link(base,A/'evidence/SOURCE_MANIFEST.json','Exact parameters/retrieval periods')+' | '+link(base,A/'phase-3b2/evidence/PRODUCTION_ROBOTS_OWNER_CAPTURE_2026-12-06.txt','Owner complete robots capture'))

catalog=load(D/'07-DATA-AND-REPORTS/REPORT_CATALOG.json')
report='07-DATA-AND-REPORTS/README.md'
reportbody=r'''
## Level 1 - Find the saved answer first

The audit workspace is the project's evidence library. Use a report that already answers the question before asking tools to collect everything again. A report can be accurate for its old dates and still be unsuitable for today's question.

## Level 2 - Main locations

| Location | Contents | Use |
|---|---|---|
| audit root reports/baselines/opportunities | Phase1 search/GA/Bing analysis and keyword/backlog workbooks | Historical baseline and opportunity shortlist |
| root raw-data/evidence | Sanitized source datasets/manifests | Exact parameters, row coverage, retrieval time |
| phase-2 | Historical decline/source/indexation/analytics/UI/content specifications | Existing39-item backlog and proposed17-event contract |
| phase-3a | Offline fixtures/mocks/regression matrices and integrity | Accepted151 nonbrowser checks; browser gate blocked |
| phase-3b1..3b4b | Scoped source corrections and rollback evidence | Do not reimplement completed work |
| phase-3c1 | Historical release planning | Later owner deployment authorization superseded held release choices |
| phase-3c2 | Full theme deployment and syntax fix receipts | Failed and successful attempts remain separate |
| phase-3d1 | Commercial JSON-LD implementation | Business rules/data contracts/focused tests |
| phase-3d2 | Candidate attempts and direct-live deployment | Latest direct-live receipt supersedes earlier blocked candidate state |
| technical_seo_mcp/output | Catalogue/crawl DB/reports | Accepted representative stored crawl, not fresh sitewide coverage |
| google_performance/reports and data | PSI/CrUX evidence/cache/baselines | Preserve lab/field distinctions |
| playwright_mcp evidence/output | Historical DOM/screenshots/security diagnostics | Not current all-device acceptance |

REPORT_CATALOG.json indexes selected human reports, workbooks, receipts, regression results, patches and manifest-listed datasets without copying their records. Each entry records actual path, purpose/category, date provenance, reporting period where established, source, coverage, limits, supersession uncertainty and recommended use. Null dates/source mean not established; filesystem mtime is separately identified and never silently substituted for observation time. The catalog does not enumerate all uploaded assets/screenshots.

Practical search examples (read-only; not provider calls):

```powershell
rg --files "D:\IT MART24\System_Programs\itmart24_seo_audit" -g '*REPORT*' -g '*RECEIPT*' -g '*MANIFEST*'
rg -n 'TECH-002|TECH-004|TECH-006|P2-SRC-001' "D:\IT MART24\System_Programs\itmart24_seo_audit" -g '*.md'
```

Do not dump entire raw analytics files into chat. Filter locally, retain source IDs/row counts and sanitize identifiers. Hash preservation proves a file was unchanged, not that its historical interpretation is correct.

## Level 3 - Data-source authority matrix

| Question | Authoritative source | Wrong substitute |
|---|---|---|
| Google impressions/clicks/queries | GSC Search Analytics | External traffic estimates or GA4 sessions |
| Google stored indexing/canonical | URL Inspection indexed state | Browser screenshot or missing analytics row |
| Current live crawlability | Authorized complete robots/HTML and applicable policy | One isolated Disallow line or guessed Liquid output |
| Website visits/events | GA4 with correct stream/host scope | GSC clicks or internal CLICK aggregates |
| Visitor friction | Clarity where actual delivery/access established | Source tag presence alone |
| Historical rendered metadata | Stored crawler/HTML evidence | Current Admin fields assumed historical |
| Current implementation | Actual source/dirty state | Old line numbers or an unapplied proposed patch |
| Uploaded production files | Dated Shopify readback hashes | Local HEAD or zero CLI exit alone |
| Actual hosted markup | Genuine hosted HTML/DOM | Preview challenge response or byte-identical readback |
| Verified payment/revenue | Reliable server/payment/partner records | Thank-you path, purchase-named event or affiliate click |
| Bing observations | Bing Webmaster | Google definitions/positions |
| Lab/field performance | Lighthouse/PSI versus CrUX respective reports | One score as lasting field experience |

Preserve manifests and historical source workbooks. Missing Search Console rows are not measured zeros/deindexing. Sampling, privacy, timezone, freshness and returned scope travel with conclusions. Existing SQLite examples were validated against source DDL in memory, not old job rows; use the typed query interface first.

## Report catalog

The full machine catalog is linked below. This compact view lists reports and workbooks; raw datasets remain separately indexed with source parameters in JSON.

| Artifact | Phase | Date provenance / period |
|---|---|---|
'''
for e in catalog['entries']:
 if e.get('category')=='source dataset':continue
 if Path(e['path']).suffix not in ['.md','.xlsx','.html']:continue
 reportbody+='| '+link(report,Path(e['path']),e.get('relativeAuditPath') or e['name'])+' | '+str(e.get('phase'))+' | '+(str(e.get('generatedAt')) if e.get('generatedAt') else 'Not established in catalog; read report/manifest (mtime not observation)')+'; '+str(e.get('reportingPeriod'))+' |\n'
reportbody+='\n'+dl(report,'07-DATA-AND-REPORTS/REPORT_CATALOG.json','Full machine report/dataset catalog')+' | '+dl(report,'07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md','Dated baseline table')+' | '+dl(report,'04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md','Safe crawl/SQLite reuse')
put(report,'Saved data, reports and evidence authority',reportbody)

hist='09-IMPLEMENTATION-HISTORY/README.md'
phases=[
('phase-1','Baseline intelligence','Historical GSC/GA4/Bing data, keyword workbook,31-item backlog; no production implementation','reports/01_EXECUTIVE_BASELINE_REPORT.md'),
('phase-2','Investigation and specifications','Expanded historical backlog to39; decline cause unresolved; read-only source/indexed-state work; browser/performance held','phase-2/PHASE_2_ACCEPTANCE_REPORT.md'),
('phase-3a','Offline foundation','151 final nonbrowser checks,3 copied-source slideshow defect probes; browser-runtime/independent review blocked; not full platform parity','phase-3a/PHASE_3A_ACCEPTANCE_REPORT.md'),
('phase-3b1','TECH-006 slideshow','assets/global.js SlideshowComponent.update: finite/integer/range/target guard; invalid state deactivates controls then recovers;52final checks (24focused+28legacy), not128independent cases; deployed in3C.2','phase-3b1/IMPLEMENTATION_REPORT.md'),
('phase-3b2','TECH-004 feed-prefix robots','templates/robots.txt.liquid: /*/feed replaced precise feed endpoint forms, Atom/defaults/groups preserved.265complete-policy path-agent assertions plus separate precedence/parser/inventory layers; repeated runs not independent pages. Deployed','phase-3b2/IMPLEMENTATION_REPORT.md'),
('phase-3b3','TECH-004 pagination/P2-SRC-001 subset','layout/theme.liquid: eligible collection/blog page self-canonical and no pagination-only noindex;45source scenarios,29before met desired policy;3navigation+17legacy separate layers; Shopify routing invalid/out-of-range validation pending. Deployed','phase-3b3/IMPLEMENTATION_REPORT.md'),
('phase-3b4','TECH-002 theme metadata','layout/theme.liquid and associated metadata blocks: brand/escaping/fallback fixes,53/56native and54/56Shopify-filter reference; cases20/40 and native44 held; no newly failing semantics. Deployed with acknowledged limits','phase-3b4/IMPLEMENTATION_REPORT.md'),
('phase-3b4a','Targeted metadata evidence','Read-only upstream/historical investigation; current Admin values later supplied by owner do not prove historical stored values','phase-3b4a/METADATA_EVIDENCE_REQUEST.md'),
('phase-3b4b','TECH-002 upstream generator','Admin refreshShopifyProductSeoCopy.ts: complete identity/title, neutral complete descriptions, one-layer HTML decode, preserve nonblank SEO even --force;61focused cases. LOCAL/UNDEPLOYED; worker/persistence gates held','phase-3b4b/IMPLEMENTATION_REPORT.md'),
('phase-3c1','Consolidated release preparation','Theme and Admin separate candidates; historical plan, superseded only where later owner authorized deployment','phase-3c1/CONSOLIDATED_RELEASE_READINESS.md'),
('phase-3c2','Full intended Shopify theme deployment','463deployable paths; preserved merchant JSON/settings; render argument value|escape unsupported in product-variant-options fixed at proper swatch output boundary; failed upload0exit had rejectedfile; later successful publication167385727215','phase-3c2/DEPLOYMENT_REPORT.md'),
('phase-3d1','Commercial schema','Fourthemefiles/shared renderer; no assumed current direct seller/stock/shipping/returns/warranty; focused source/JSONfixtures, not hosted catalog proof','phase-3d1/IMPLEMENTATION_REPORT.md'),
('phase-3d2','Targeted safeguards and direct-live deployment','Completeauthority URL validation, unsupported currency/refund-reference gates;4files live167385727215 byteidentical,459unchanged;candidate167389397231 staysunpublished;product403prevents hosted JSONLD proof','phase-3d2/direct-live-2026-12-07/DEPLOYMENT_RECEIPT.json')]
body='''## Level 1 - What is already done?\n\nThis is a history, not permission to repeat jobs or deploy. A later successful receipt can supersede a failed attempt without deleting the failure. Preserve all39 backlog records and priorities. Local tests, production upload and actual hosted behavior have separate acceptance.\n\n## Level 2 - Chronological phase record\n\n| Phase | Work | Evidence-supported result | Original evidence |\n|---|---|---|---|\n'''
for phase,title,result,path in phases:body+=f'| {phase} | {title} | {result} | '+link(hist,A/path,'Read evidence')+' |\n'
body+='''
## Level 3 - Current dated production overlay

Latest retained direct-live receipt:2026-12-07T02:08:29.378847+05:30 (UTC2026-12-06T20:38:29.378847+00:00). Live theme167385727215 remains ITMart24 Production2026-12-06; candidate167389397231 not published; backups161093746927/167385268463 preserved. Fourcommercial files matched readback and other459 unchanged; no upload errors/warnings. Homepage200/validJSONLD is separate from WHP403Cloudflare challenge. Product/app JSONLD remains unverified. This documentation performed no fresh remote lookup.

Three earlier technical theme corrections plus provisional metadata changes were deployed in3C.2 and preserved by four-file3D.2. Source can still contain unrelated owner changes; GitHEAD is not published baseline. Admin generator is separate local candidate, not deployed or executed by these theme releases.

### Original backlog preservation

The Phase2 workbook contains31original+8additional IDs and their historical priorities/classifications. No rewritten priorities are assigned here. TECH-002 retainsP2; TECH-004 subfinding corrections do not resolve every broader concern. Read the historical workbook and dated implementation overlay together. Extracted rows below are verbatim historical references, not current whole-item closure claims.

| ID | Original business priority | Phase2 classification | Finding |
|---|---|---|---|
'''
refs=load(D/'_maintenance/BACKLOG_AND_EVENT_REFERENCES.json')
for row in refs['backlog']:body+='| '+str(row.get('Unique ID'))+' | '+str(row.get('Business priority'))+' | '+str(row.get('Phase 2 status'))+' | '+str(row.get('Finding','')).replace('|','\\|')+' |\n'
body+='\n## Rollback location\n\nEach3B implementation retains its exact forward/inverse patch and prechange snapshot. Whole-file restoration can overwrite owner changes. Apply only reviewed inverse hunks against matching current source, after applicability checks; later overlapping layout changes require conflict review. Theme deployment rollback uses verified retained theme or, for3D.2, four-file immediate predeployment baseline. These procedures require applicable owner authorization. Delayed indexing/optional schema omissions are not emergency rollback triggers.\n\n'+link(hist,A/'phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx','Original39-item backlog')+' | '+dl(hist,'09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md','Commercial mappings')+' | '+dl(hist,'07-DATA-AND-REPORTS/REPORT_CATALOG.json','All selected receipts, regressions and rollback paths')
put(hist,'Implementation and integration history',body)

# Every practical guide contains the requested twelve elements, with task-specific detail.
guides=[
('01-check-organic-traffic','Check organic traffic','Visits arriving from unpaid search results','Distinguish qualified visits from mere result appearances','google_analytics.run_report','Property509815873, complete dates, storefront hostname/stream and organic channel definition','Read retained GA4 report; establish latest complete date/timezone; query sessions/engagedSessions by landing page and channel; apply documented storefront filter; compare equivalent windows','Sessions, engaged sessions, engagement rate and landing pages with scope/threshold metadata','Do not substitute GSC clicks for sessions, or Direct for confirmed typed visits','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('02-find-impression-keywords','Find keywords bringing impressions','Searches where Google showed ITMart24','Find actual buyer demand without invented search volume','google_search_console.query_search_analytics','Exact property, complete period, Web search, query dimension','Read keyword workbook; query property totals separately; retrieve bounded query rows sorted for impressions; retain privacy/row-limit differences','Query, impressions, clicks, CTR and average position','A missing query is not zero demand; grouped rows do not equal property totals','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('03-find-click-keywords','Find keywords bringing clicks','Searches whose results people selected','Identify proven traffic entry points','google_search_console.query_search_analytics','Complete dates, query/page cohort','Retrieve query and query-page rows; rank by clicks while preserving impressions/position; inspect landing-page intent and current content','Clicked queries and their associated pages','Do not assign a property click to a suppressed query','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('04-near-first-page','Find near-first-page opportunities','Queries whose reported positions are close to useful first-page visibility','Choose realistic focused improvements','GSC query-page rows and existing opportunity workbook','Complete period, minimum impressions, commercially relevant intent','Reuse Phase1 shortlist; examine positions roughly8-20 with sufficient evidence; check page matches intent; rank by relevance/confidence/effort rather than promising ranks','Evidence-backed query-page shortlist with CTR/position context','Average position is not a fixed live rank; no invented difficulty or traffic forecast','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('05-compare-28-days','Compare latest28 days with previous28','Two equivalent complete reporting windows','Avoid confusing missing recent data with decline','GSC property/date totals; GA4 separately if needed','Latest complete enddate per source and its timezone','Set28day start=end-27; previousend=start-1; previousstart=previousend-27; compare like property/searchtype/cohorts; retain unavailable intervals','Totals, percentage differences and weighted CTR with dates','Do not combine Pacific GSC dates and GMT GA4 dates without explaining difference','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('06-declining-pages','Find declining pages','Pages losing comparable search visibility','Separate broad changes from a few page shifts','GSC date/page/query-page reports','Pre/postcomplete windows and affected/control cohorts','Use totals to establish loss; retrieve pages for both windows; outerjoin with missing-row flags, not automatic zero; inspect query/country/device changes; annotate actual deployment receipts','Page/cohort deltas with confidence and missing data','Gitdate is not deployment; temporal overlap is not cause','07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md'),
('07-inspect-indexing','Inspect stored indexing status','What Google last recorded about a URL','Learn coverage/canonical/crawl state','google_search_console.inspect_url','Exact authorized property/URL and bounded sample','Reuse existing inspection; if separately authorized call inspect_url once; record verdict,coverage,lastcrawl,fetch,robots,canonicals,sitemap/richresult details; preserve missing fields','Stored indexed-state evidence, not live test','Do not submit indexing or call it a current live crawl','03-MCP-SERVERS/google_search_console.md'),
('08-investigate-noindex','Investigate a noindex URL','A page explicitly asks not to enter search results','Protect intentional exclusions while fixing true mistakes','Existing source/crawl plus stored Inspection','URL, current source policy and retained rendered evidence','Check empty collection/exclusion/incomplete product/search triggers; compare actual meta with indexed-state date; identify one supported defect; leave intentional protections intact','Policy trigger, evidence layer and proposed focused action','Do not blanket remove noindex or populate collections without authorization','09-IMPLEMENTATION-HISTORY/README.md'),
('09-investigate-robots','Investigate robots restrictions','A crawler is told not to fetch a route','Find effective group/rule decision without broad Allow hacks','Complete retained robots policy and standards-compatible local evaluation','Full policy, crawler useragent, exact path/query and capture date','Merge applicable equal-specificity groups; select most specific crawler group; evaluate longestmatching Allow/Disallow and ties correctly; compare affected/control/feed/utility paths','Effective rule and before/after decision with provenance','A substring or one rule alone is insufficient; no product-specific Allow masking prefix bug','09-IMPLEMENTATION-HISTORY/README.md'),
('10-investigate-canonical','Investigate canonical problems','A page identifies its preferred representative URL','Preserve useful pagination and consolidate real duplicates','Current Liquid/source plus retained HTML/Inspection','URL class, current_page and supported Shopify context','Read3B.3 evidence; separate preview from published behavior; check one canonical/domain/localized path; preserve filtered/sorted policy; inspect Google-selected separately','Declared and selected canonical evidence with platform gaps','Do not rely on undocumented request.query_string or page1 for all pagination','09-IMPLEMENTATION-HISTORY/README.md'),
('11-mobile-performance','Analyze mobile performance','A bounded phone-like lab test or real-user field report','Find actual slow resources and layout issues','google_performance.run_pagespeed/get_crux_metrics','One URL, mobile strategy, approved diagnostic traffic policy','Read November26 baseline; confirm current test authorization; request one bounded run with config; inspect LCP element/discovery,blocking resources,images/fonts/mainthread; keep CrUX separate','Lab metrics and field coverage with test configuration','TBT is not INP; disabled analytics may make baseline unrepresentative','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('12-desktop-performance','Analyze desktop performance','A desktop lab/field view','Compare useful device differences','google_performance tools','One URL, desktop strategy and approved request budget','Reuse comparable reports; record Lighthouse/version/categories; inspect diagnostics; compare matching conditions only','Desktop lab metrics, not a promise of mobile quality','Do not average lab score into field CoreWebVitals','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('13-product-schema','Inspect product structured data','Machine-readable product statements','Ensure truthful useful product identity','Retained JSONLD/source; authorized raw HTML or browser after gate','Product URL and applicable commercial data','Parse every JSONLDblock, graph and appentity; verify names/URLs/types; compare visible content and existing fields; flag unsupported seller/stock/pricing/policies without inventing replacements','Parsed entities, source ownership and supported/omitted facts','Readback is not rendered JSONLD; challenge HTML is not product output','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('14-misleading-commercial-schema','Identify misleading commercial claims','A valid JSON field can still say something untrue','Avoid presenting ITMart24 as seller or inventing policies','Shared product-structured-data renderer and real vendor contracts','Actual price/currency/policy/provider evidence','Confirm zero current directsales; inspect allfalsegates; reject defaultseller/variantstock/freephysicalshipping/7dayreturns/zero-placeholder/ratingwithoutreviews; preserve legitimate plantext','Specific unsupported properties and conservative omission rationale','Do not assume brand/vendor is legal seller or trial means free forever','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('15-visitor-behavior','Analyze visitor behavior','How visitors use or struggle with pages','Improve a confirmed customer task','Clarity owner reporting where verified; GA4/internal events','Authorized aggregate access, route and viewport','Confirm reporting access/delivery; examine sanitized aggregate friction; correlate with actual UI/source; separate hypotheses from observations; use controlled tests only after browsergate','Task-specific friction evidence with privacy limits','Do not export recordings/PII or assume held Clarity MCP works','05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md'),
('16-internal-linking','Find contextual internal linking opportunities','Useful links between relevant ITMart24 pages','Help buyers and crawlers discover eligible pages','Existing crawl links/pages and query-page workbook','Actual eligible URL inventory and relevant content','Read stored linkdata; identify related populated categories/products/comparisons; verify destination status/canonical/source relevance; propose contextual text and exact source','Focused source-target links with buyer purpose','Do not blanketlink empty/excluded pages or invent URLs','04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'),
('17-find-audit-reports','Find existing audit reports','Locate the saved answer','Avoid repeating an entire investigation','REPORT_CATALOG and phase indexes','Topic/ID/date and needed evidence layer','Search catalog then relevant phase/source manifest; open newest applicable receipt; preserve superseded/failed attempts; inspect raw source only as needed','Exact report/path/date/limitations','Filesystemmtime is not reportingperiod; latestreceipt overrides only its scope','07-DATA-AND-REPORTS/README.md'),
('18-find-historical-crawl','Find historical crawl data','Reuse previously fetched technical evidence','Avoid new requests and duplicate crawls','technical_seo list/get/query and stored reports','Accepted jobid and dataset','Read secondpilotacceptance; list/get job; query typed pages/findings/coverage; distinguish fetched/unfetched; use SELECT examples only on safe read-only consistent snapshot','Stored rows, coverage and capture dates','Do not start/resume/create grant; WALmustnotbeignored','04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'),
('19-new-bounded-crawl','Create a crawl only when separately authorized','A controlled new set of requests','Fill a specific evidence gap','Existing technical_seo plan/start grant mechanism','Explicit URL/scope/budget/network authorization and reviewed signed release','First prove saved data cannot answer; document exact allowedhosts/routes/budget; review plan/security/robots/storage; obtain applicable owner-bound grant through existing process; execute only approved sealed scope; stop on containment/rate-limit failure','Immutable plan/job/evidence manifest and actual request accounting','Pilot success is not reusable grant; no new crawler/server needed','03-MCP-SERVERS/technical_seo.md'),
('20-prepare-implementation-prompt','Prepare a focused implementation prompt','Tell a coding agent one exact job','Move from finding to useful correction','Existing backlog, source and specs','FindingID, evidence, authorized file/block, acceptance and rollback','State businessproblem and currentbehavior; cite source/evidence; define smallestscope and prohibitedchanges; list tests/gates; assign OpenCode or Codex role sequentially; require actualimplementation not new audit','Reviewable prompt with concrete acceptance and preservation','Do not silently add unrelated backlog items or authorize deployment','11-AI-AGENT-HANDOFF/NEW-TASK-CHECKLIST.md'),
('21-verify-implementation','Verify a completed implementation','Check actual source and promised behavior','Find real gaps without endless review cycles','Codex focused source/regression verification','Accepted scope, currentdiff, originaltests and expectedbusinessbehavior','Inspect current source/dirty state; verify appliedhunks; run only necessary isolated relevant tests; distinguish models/actualsource/browser/platform; correct authorizedfocusedgaps; retainfailedcases','Actual diff, testresults, preservation, rollback and heldgates','Do not rewrite tests to pass or count reruns as independentcases','08-SEO-WORKFLOWS/05-technical-correction.md'),
('22-deploy-approved-shopify','Deploy an approved Shopify correction','Move specific intended files to a verified theme','Deliver authorized benefits without overwriting merchant work','Existing authenticated Shopify CLI and scoped manifests','Explicitdeployment/publishauthorization, store/themeIDs, baseline/backups','Confirm target; captureimmediatebaseline/merchantsettings; stageonlyapprovedfiles; inspectstructuredCLIerrors; readbackhashes; publishonlyifauthorized; boundedhostedchecks; preserveevidence and scope rollback','Dated upload/readback/publication/hostedverification receipt','Exit0cancontainrejectedfile; neveruseallowlivewithoutcurrentexplicitauthorization','08-SEO-WORKFLOWS/06-production-deployment.md'),
('23-measure-after-deployment','Measure SEO results after deployment','Compare actual outcomes over appropriate periods','Learn whether a change helped','GSC+GA4+verified commercial records','Exact release date, equivalentcompletewindows, stablecohorts','Verify technicaloutputfirst; allowsearchrecrawl/reportinglag; compare7/28/90completewindowsandseasonality; analyzequery/page/device/countrychanges; keepoutboundseparatefromsale; documentconfounders','Measured technical/search/engagement/businessresults withlimits','No immediate rank guarantee or causationfromonebeforeaftercomparison','08-SEO-WORKFLOWS/07-post-deployment-measurement.md'),
('24-resume-after-interruption','Resume after a long interruption','Recover the project story without old chat memory','Prevent duplicate tools/audits/fixes','README/QUICK-CONTEXT/state/registry/history','Current task and filesystem access','Loadbootstrap; read datedstate; inspectexistingreports/tools; verifyonlynecessarycurrentfacts; preservehistory; chooseonenexttask; updatehandoffafterwork','Concise evidence-supported resumption and actual next action','OldthemeIDisdatedevidence; newchatcannotreadlocalfilesautomatically','11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md')]

index='## Level 1 - Follow one recipe\n\nChoose the question you actually need to answer. Every guide distinguishes examples from authorization.\n\n## Level 2 - Guides\n\n'
for slug,title,meaning,why,tool,inputs,steps,output,mistake,detail in guides:
 name='06-HOW-TO-GUIDES/'+slug+'.md'
 body=f'''## Level 1 - What this means and why it matters

{meaning}. {why}. This is one bounded task, not an invitation to repeat the whole audit.

## Level 2 - Practical instructions

### Existing tool

{tool}. Consult the registry before substituting another service.

### Required information

{inputs}.

### Exact steps

'''
 for i,step in enumerate(steps.split('; '),1):body+=f'{i}. {step[0].upper()+step[1:]}.\n'
 body+=f'''
### Example request to an agent

> Read SEO-Agents and use {tool} for this task: {title.lower()}. Reuse retained evidence first. Confirm exact scope/date/timezone and current authorization; do not install tools or expand into another audit. Execute only the authorized bounded work and report actual outputs, missing data and limitations.

### Expected output

{output}.

### How to understand it

Check source, exactdates/timezone, returnedcoverage, retrievaltime and evidence layer. Unknown/unreturned is not zero. A source test, uploaded file and actual hosted page are separate claims. Do not turn an observation into an unsupported causal or commercial conclusion.

### Previous related reports

'''+dl(name,'07-DATA-AND-REPORTS/README.md','Report catalog and authority matrix')+'; '+dl(name,detail,'Detailed task-specific implementation/reference')+f'''. Original audit data remains under `itmart24_seo_audit`; create future task evidence in its separately authorized workspace, not by overwriting prior reports.

### Common mistakes

{mistake}. Do not report a tool name or process exit alone as success.

### Security and permissions

This guide grants no API/crawl/browser/production/paid-credit authorization. Preserve credentials, source changes,39backlog IDs and original evidence. No real forms, payments or affiliate navigation as tests. Honor provider rate limits and browser sandbox/containment gates. If blocked, continue unaffected work and record exact limitation.

### Recommended next action

Use the resulting evidence to choose one smallest supported improvement or close the specific question. If an owner/platform fact is missing, ask only for the minimum missing evidence. Update documentation after meaningful work.

## Level 3 - Developer and agent contract

'''+dl(name,detail,'Read exact source/schema/limits here')+' and '+dl(name,'12-SECURITY-AND-PERMISSIONS.md','security rules')+'. Inspect the tool input schema, required fields, default values, provider errors and side effects before execution. Examples are inert. Validate against actual source and current task permissions; do not fabricate unsupported arguments or invoke application scripts just to inspect help. Save sanitized original response and manifest when new data collection is authorized.\n'
 put(name,title,body)
 index+='- '+dl('06-HOW-TO-GUIDES/README.md',name,title)+'\n'
index+='\n## Level 3 - Commands and examples\n\nServer references contain exact tool-call JSON; deployment/recovery workflows contain PowerShell examples clearly marked as separately authorized operations. Do not paste placeholders into live commands. '+dl('06-HOW-TO-GUIDES/README.md','11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md','Task router')
put('06-HOW-TO-GUIDES/README.md','Practical how-to guides',index)

print('History, baselines, catalog and24how-to guides written')
