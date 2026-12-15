"""Write documentation; installation/deployment commands remain inert examples."""
from pathlib import Path
import json,os,re
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body,evidence='Current source/configuration metadata and retained historical evidence'):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(f'# {title}\n\nDocumentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07.\n\nEvidence: {evidence}. Related phases: Phase1-3D.2 as referenced. Limitations: examples are not permission; historical success is not current provider verification.\n\n'+body.strip()+'\n',encoding='utf-8')

flows=[
('01-organic-research','A - Organic performance research','Find actual search demand before making more content.',[
'Read existing keyword workbook, GSC/GA4 baseline and previous shortlist. Identify the missing current decision, not a new tool requirement.',
'Establish complete available periods per source and timezone. Query property totals/date trend separately from query/page dimensions when collection is authorized.',
'Retain original rows, privacy/row-cap/freshness metadata and source manifest. Do not invent missing queries, volumes or keyword difficulty.',
'Group opportunities by genuine search intent and associated page. Prioritize commercial relevance, existing impressions, near-first-page positions, useful differentiation and evidence confidence.',
'Write a focused shortlist/brief using current page facts. Separate observed changes from causal hypotheses and retain control cohorts.'], 'GSC search report, GA4 organic engagement, dated shortlist and evidence manifest','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('02-product-optimization','B - Product SEO optimization','Make an existing product page more useful to a real buyer.',[
'Read current product identity, custom SEO, description, actual vendor/official facts and relevant query-page evidence. Do not assume Shopify price establishes the seller.',
'Inspect existing Admin editorial domain/store/research/proposal/publish workflow before adding content tooling. Source presence is not permission to run the worker.',
'Prepare evidence-backed features, limitations, suitability, pricing explanation and alternatives. Do not invent first-hand testing, reviews, trials or discounts.',
'Preserve manual fields, revision/baseline/idempotency safeguards and applicable product-role distinctions. Obtain required editorial/record-change authorization.',
'Implement one approved source/content change; verify actual semantics and rollback. Publish only under applicable permission, then measure actual query/page engagement and referrals.'], 'Evidence-based brief, approved draft, focused regression and deployment/content receipt','04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md'),
('03-collection-optimization','C - Collection SEO optimization','Make categories useful places to choose products.',[
'Check real product population, intended category, search intent and existing exclusions. Preserve empty-collection/custom.noindex rules.',
'Evaluate whether products genuinely belong, how buyers choose and whether filters/navigation work. Do not populate with irrelevant products to remove noindex.',
'Prepare concise buying criteria, useful subtopics/comparisons and contextual links to eligible real products. Verify provider facts.',
'Preserve distinct valid pagination and intentional filtered/sorted duplicate policies; use supported Shopify context rather than undocumented request properties.',
'Seek separate authorization for catalog population or content writes. Measure discovery and qualified engagement, not just indexed count.'], 'Collection brief, eligible URL inventory and focused acceptance tests','09-IMPLEMENTATION-HISTORY/README.md'),
('04-comparison-development','D - Product comparison development','Help a buyer understand real differences.',[
'Reuse current comparison popup/page components, payloads and accessibility behavior. Inspect existing data and approved editorial facts.',
'Choose products with comparable use cases. Explain features, limitations, pricing model, integrations, migration and fit using attributable official/vendor evidence.',
'Do not invent benchmarks, product testing, ratings, prices or partnership status. Distinguish unknown facts from absent features.',
'Preserve existing add/remove/open/select, mobile interaction, keyboard/focus and dark/light behavior. Do not add duplicate analytics emitters.',
'Verify source fixtures and platform/runtime gates appropriate to the authorized change. Provider destinations must not be visited as artificial affiliate tests.'], 'Fact-checked comparison brief and scoped implementation/verification evidence','04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md'),
('05-technical-correction','E - Focused technical SEO correction','Fix one proven defect without restarting a whole audit.',[
'Read historical finding, accepted correction history and current source. Determine whether the defect still exists; do not blindly apply an old patch.',
'Record branch/HEAD/staged/unstaged state, exact prechange block/hash and source scope. Preserve unrelated dirty changes.',
'Reproduce the mechanism with the actual isolated source where safe; label mocks/reference models/platform gaps. Implement the smallest supported correction inside authorized blocks.',
'Run focused meaningful regressions and applicable syntax checks. Preserve original expectations and failed/blocked cases; do not count repeated runs as independent tests.',
'Produce forward/inverse scoped patches, applicability check, source-preservation result and separate local/browser/platform/release/deployment statuses. Deploy only when separately authorized.'], 'Applied scoped diff, focused test results, inverse patch and release gates','09-IMPLEMENTATION-HISTORY/README.md'),
('06-production-deployment','F - Authorized Shopify production deployment','Upload only what the owner approved while protecting merchant work.',[
'Require explicit target/scope and publication or direct-live authorization. Verify actual current store/theme identity with the existing authenticated CLI when authorized; do not assume old HEAD matches live.',
'Preserve verified rollback theme or exact immediate predeployment scoped files. Read/capture merchant settings, app/template JSON and all baseline hashes without overwriting newer configuration.',
'Assemble exactly intended deployable files. Exclude credentials, Git, tests/audit/docs/temp files. A four-file release is not permission to upload the entire dirty theme.',
'Upload to the approved unpublished candidate, or directly live only with explicit --allow-live authorization. Inspect structured theme.errors/warnings/rejected files: exit code zero is insufficient.',
'Read back uploaded files and compare hashes; verify unrelated paths against immediate baseline. Publish only if included in authorization; preserve backups/candidate identities.',
'Perform bounded genuine hosted checks within diagnostics/security policy. Parse actual HTML/JSON-LD, distinguish challenge/preview/app output, stop repeated429 and report gaps. No purchases/registrations/affiliate navigation.',
'If an actual critical regression occurs, apply the authorized scoped rollback or republish the verified known-good theme. Optional schema omissions, known synthetic cases or delayed indexing are not emergency failures.'], 'Dated target/upload/readback/publication/smoke receipt and exact rollback evidence','09-IMPLEMENTATION-HISTORY/README.md'),
('07-post-deployment-measurement','G - Post-deployment measurement','Check whether technical and business outcomes actually improved.',[
'Record release timestamp, exact files/change IDs, baseline cohorts and known confounders. Immediately check correct domains, canonicals, noindex, robots and core storefront behavior when authorized.',
'Keep upload integrity, hosted markup and browser interactions separate. A rate-limited/challenged request is missing verification, not proof of broken ordinary access.',
'After suitable recrawl/reporting lag, compare equivalent complete7/28/90-day windows with dates/timezones. Inspect page/query/device/country and seasonal differences.',
'Measure impressions/clicks/CTR alongside GA4 qualified organic sessions/engagement and meaningful comparisons/referrals. Use authoritative server/payment/partner records for genuine commercial outcomes.',
'Do not equate affiliate clicks with sales or claim causal ranking uplift from one comparison. Update dated state/report references and choose one evidence-supported iteration.'], 'Immediate technical verification plus subsequent comparable performance report','07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md'),
('08-task-intake','H - New SEO task intake','Use existing knowledge instead of rebuilding it.',[
'Read README, QUICK-CONTEXT, state, registry and history. State one requested outcome and permission boundary.',
'Search reports/source/tool capabilities. Reuse the authoritative first-party source before external estimates or another integration.',
'Identify an actual gap, if any; explain alternatives considered, minimal extension/new-tool need, maintenance and authorization before development.',
'Assign OpenCode major implementation, Codex independent verification/focused fixes and ChatGPT strategy. Do not have both agents implement the same work or edit files concurrently.',
'Complete authorized work, report actual limits and update targeted documentation. Continue unaffected work if one integration is unavailable; do not start another broad audit by default.'], 'Concrete task scope, existing capability choice and completed evidence or precise blocker','11-AI-AGENT-HANDOFF/NEW-TASK-CHECKLIST.md')]
idx='## Level 1 - Standard recipes\n\nThese workflows make repeated tasks safe and consistent without repeating completed investigations.\n\n## Level 2 - Choose one workflow\n\n'
for slug,title,intro,steps,out,detail in flows:
 name='08-SEO-WORKFLOWS/'+slug+'.md'
 b='## Level 1 - Purpose\n\n'+intro+'\n\n## Level 2 - Procedure\n\n'
 for i,s in enumerate(steps,1):b+=str(i)+'. '+s+'\n'
 b+='\nExpected artifact: '+out+'.\n\n## Level 3 - Source, authorization and release contract\n\n'+dl(name,detail,'Detailed source/evidence contract')+' and '+dl(name,'12-SECURITY-AND-PERMISSIONS.md','security rules')+'. Preserve dates, schema defaults, provider errors, evidence layers and original backlog priorities. Examples below or in linked references are documentation, not authorization.\n'
 if slug=='06-production-deployment':b+=r'''

### Existing CLI command shape - separately authorized use only

```powershell
# READ-ONLY identity check, only when the current task permits remote requests
shopify theme list --store 2dnxp3-uy.myshopify.com --json
# UPLOAD EXAMPLE: replace theme and scope only after explicit authorization
shopify theme push --store 2dnxp3-uy.myshopify.com --theme APPROVED_UNPUBLISHED_THEME_ID --nodelete --only "snippets/APPROVED_FILE.liquid" --json
# Publication is a separate write; not granted by this example
shopify theme publish --store 2dnxp3-uy.myshopify.com --theme APPROVED_THEME_ID
```

Use installed supported CLI help/source without assuming command syntax is permanent. Never paste placeholders into a real command. No --allow-live here: it is reserved for explicit current owner direct-live authorization. The December7 direct deployment used that separately granted permission; it is not standing permission for future tasks.
'''
 put(name,title,b);idx+='- '+dl('08-SEO-WORKFLOWS/README.md',name,title)+'\n'
idx+='\n## Level 3 - Maintenance\n\n'+dl('08-SEO-WORKFLOWS/README.md','11-AI-AGENT-HANDOFF/DOCUMENTATION-UPDATE-PROTOCOL.md','Update protocol')
put('08-SEO-WORKFLOWS/README.md','Standard SEO workflows',idx)

tr='10-TROUBLESHOOTING/README.md'
problems=[
('MCP fails to start / executable missing','Client cannot launch configured path or times out','Stale executable, wrong runtime/cwd or missing environment is a diagnostic hypothesis until error inspected','Read exact sanitized command/cwd/timeouts and Get-Item the executable; inspect installed package metadata and source without starting jobs','Restore the known approved path/runtime only with configuration authorization; do not install duplicate connectors or create credentials automatically','Never solve by global config/security relaxation','Source/config inspection current; individual future startup errors require actual logs','03-MCP-SERVERS/google_search_console.md'),
('Google permission/authentication failure','API permission denied, unauthenticated or property not listed','Credential validity and service-account property access are separate','Check credential reference exists without printing it; verify exact property identifier and owner-granted permission via supported authorized metadata','Existing historical GSC/GA access works only if permissions remain; owner access correction requires provider authorization','Do not paste private keys or assume a valid file grants all properties','No fresh account connection test during documentation','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('GA4 executable names look duplicated','analytics-mcp and google-analytics-mcp are both installed','Two aliases point to one analytics_mcp.server:run_server entry point','Inspect package dist-info entry_points and current command','Use existing registered analytics-mcp1.1.0; no new connector needed','Do not invent separate access/capabilities because alias names differ','Established current installed metadata','03-MCP-SERVERS/google_analytics.md'),
('Performance key or timeout failure','Missing key, provider error or operation deadline','Key may be absent from process/HKCU or provider quota/network issue','Inspect key-variable presence only; preserve request/error/cache metadata and bounded timeouts','Use existing GOOGLE_PERFORMANCE_API_KEY reference; honor provider limits and source budgets','Never log key, disable TLS, extend to unbounded retries or run many tests to prove setup','No fresh API/quota test','03-MCP-SERVERS/google_performance.md'),
('Bing runtime/auth contract mismatch','Runtime guard or API/auth envelope error','Old interpreter, expiry or unsupported response contract','Use exact .venv_mcp3.14.10; inspect runtime/auth status only when authorized; keep DPAPI store private','Preserve bounded GET retries and no automatic token/code POST retries; validate known tool contracts','Do not switch old env/live credentials or infer empty issues from malformed response','Representative historical closure exists; not all operations reverified','03-MCP-SERVERS/bing_webmaster.md'),
('Unsupported MCP capability','Needed operation absent from tool list','Tool filtering/connector limitation, not permission to bypass','Read exact schemas and registry; distinguish installed write tools from exposed tools','Use a documented authorized fallback or report missing capability','Do not enable unsafe tools/write mode or develop replacement without gap evidence','Current exposed list102; held Clarity not available','11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md'),
('Browser sandbox/isolation blocked','Network Service sandbox unverified; executable-access experiment fell back unsandboxed','Explicit --sandbox flag did not establish effective process protection','Read December2 hardening evidence and Phase3A gate; inspect actual status only under separately reviewed execution','Keep browser blocked until independent review/default-deny canary and effective sandbox satisfied; use authorized raw HTML/manual evidence','No admin launch, personal profile, no-sandbox flag, unsafe runner or certificate bypass','Unresolved runtime acceptance','03-MCP-SERVERS/playwright.md'),
('HTTP429 local_rate_limited','Candidate requests return local_rate_limited','Automated access rate limit; not Shopify upload rejection','Record status/body/Retry-After safely, stop repeated requests, retain attempt count','Earlier candidate publication was held; later owner explicitly authorized direct four-file upload despite missing hosted verification','Do not bypass limits, rotate identity or treat blocked test as successful product HTML','Historical candidate limitation; hosted product verification remains separate','09-IMPLEMENTATION-HISTORY/README.md'),
('Cloudflare HTTP403 challenge','Verifying your connection... instead of product page','Challenge response to automated client, cause/scope beyond client not established','Record403/content type/challenge markers and stop; never parse as genuine product JSONLD','Report hosted verification incomplete; use independently authorized owner/provider evidence later','Do not bypass Cloudflare or claim Googlebot/ordinary users blocked without evidence','Latest direct-live WHP check blocked; upload integrity successful','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Shopify CLI returns0 with rejected file','theme.warning/theme.errors despite process exit0','Structured upload response can contain file-level failure','Inspect JSON theme.errors and rejected paths, then readback intended target','Prior product-variant-options render argument value: value | escape rejected Expected end_of_string but found pipe; minimal corrected argument uses receiving output escaping','Do not count exit0 as complete upload or bypass Liquid validation','Historical syntax correction deployed after retry','09-IMPLEMENTATION-HISTORY/README.md'),
('Wrong preview/theme identity','Preview HTML does not prove expected theme rendered','Preview/session parameters or canonical/robots behavior differ','Confirm actual theme ID/preview context from genuine response and CLI receipt within authorization','Retain exact identity; do not assume unpublished theme robots equals live policy','No publishing/writing merely to identify a preview; no production data edits to create fixtures','Preview167217365231 not analytics-isolated; candidate167389397231 unpublished','05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md'),
('Metadata semantic test differences','Cases20/40 hexadecimal; native LiquidJS44 fail expectations','Synthetic encoding and filter compatibility gaps','Read original56-case report, adapter/native distinction and owner fields','Keep expectations unchanged and hosted/stored-field gates open; no new recursive decoder','Do not claim current catalog hex corruption or allcasespassed','Theme provisional semantic acceptance; zero new regressions reported','09-IMPLEMENTATION-HISTORY/README.md'),
('Missing analytics delivery proof','Tag ID/source present but no verified delivery/report','Configuration, runtime loading, consent and report access are separate','Trace actual emitter/consent/destination and retained diagnostics; inspect app pixels separately','Report configured/source-preserved versus delivered/access-verified separately; use safe controlled tests after gate','Do not assume purchase event is sale or emit duplicate test events into production','GA4purchase5 classification/pixel ownership held','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('Clarity connector installed but unavailable','No registered Clarity tools despite package present','Security/compatibility assessment held registration','Read original30 schemas and December2 assessment','Keep unregistered until separately authorized secure compatible configuration established','Do not npm install latest/enable held connector just to make reporting work','Historical assessment not a fresh vulnerability result','03-MCP-SERVERS/microsoft_clarity_unregistered.md'),
('Historical structured-data claims misleading','ITMart24 seller, defaultshipping/returns or placeholderzero offer','Old commercial defaults exceeded evidence','Inspect shared renderer and actual vendor mappings; parse allentities only on realHTML','Deployed conservative omission; currency/customerpolicy gatesfalse; preserve plantext andCTAs','Do not fabricate missing requiredfields or promise merchanteligibility','Source/readback verified; hosted product/appinjection held','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Filesystem sandbox denies operation','Access denied or command requires approval','Workspace/managed permissions can block legitimate operation','Confirm resolved target, intended task/write scope and exact failed command','Use the tool provided approval/escalation mechanism only if required; explain actual blocking reason','No alternate shell/tool to circumvent permissions; no destructive reset/clean/stash','This documentation writes only SEO-Agents','12-SECURITY-AND-PERMISSIONS.md')]
b='''## Level 1 - Read the error before changing things

An error is a clue, not permission to reinstall everything or weaken security. Keep the exact sanitized message and its date. A historical solution only applies when the same mechanism is established.

## Level 2 - Known problems

'''
for title,sym,cause,diag,fix,avoid,status,detail in problems:
 b+=f'### {title}\n\n- Symptom: {sym}.\n- Established/suspected cause: {cause}.\n- Diagnostic steps: {diag}.\n- Proven resolution or controlled next step: {fix}.\n- Do not: {avoid}.\n- State/limitation: {status}.\n- Evidence: '+dl(tr,detail,'Detailed source/evidence')+'.\n\n'
b+='''## Level 3 - HTTP status interpretation

| Status/header | Meaning | What to do |
|---|---|---|
| 200 | Request succeeded at HTTP layer | Check body is actual intended content, not unrelated/challenge text |
| 301 | Permanent redirect | Preserve chain/target/domain; do not assume destination fetched |
| 302 | Temporary redirect | Inspect intended routing/context; avoid transactions/auth navigation |
| 403 | Server refuses request | Preserve response; no bypass; not proof all users/Googlebot refused |
| 404 | Resource not found in this response | Confirm route/context and stored evidence, not automatic global deindexing |
| 429 | Too many requests / rate limit | Honor Retry-After and stop repeated requests within task budget |
| 500 | Server error | Capture bounded evidence; critical new storefront failure may warrant authorized rollback |
| Retry-After | Suggested wait/date before retry | Follow provider policy; waiting is not new authorization or permission for unlimited retries |

Rate limiting protects services from excess traffic. Bounded retries apply only where source/task allows; token/payment/write operations require stronger idempotency and must not be blindly retried. No fresh startup/requalification, vulnerability scan, browser execution or production request was performed for this troubleshooting documentation.
'''
put(tr,'Troubleshooting knowledge base',b)

rec='15-RECOVERY-AND-REINSTALLATION.md'
put(rec,'Recovery and new-computer reconstruction',r'''
## Level 1 - Recover the library before rebuilding the tools

If this computer is lost, recover project source, reports, configuration references and secure credentials through the owner's approved backups. This documentation does not contain secrets or a complete backup. Do not make new accounts/keys before checking existing authorized access.

## Level 2 - Recovery order

1. Obtain owner authorization for reconstruction and identify trusted repository/backups. Do not assume every untracked file is recoverable from Git.
2. Restore project directories and immutable audit artifacts, including SQLite WAL companions/consistent snapshots and deployment rollback files. Keep original hashes and timestamps.
3. Read PROJECT_STATE and newest receipts; establish what was actually production-deployed. Do not publish restored local HEAD as though it were the live theme.
4. Install approved matching runtimes/package managers only under installation authorization. Use retained lockfiles/manifests; do not substitute latest packages or silently upgrade.
5. Restore sanitized server configuration shape, replacing machine-specific paths. Provision existing authorized service-account/OAuth permissions securely; never copy private keys into documentation or chat.
6. Run the smallest separately authorized local discovery/status check, then at most a minimal read-only provider check if required. Do not repeat every historic readiness test.
7. Re-establish browser security/isolation independently before navigation. A new computer does not erase the held gate.
8. Update dated state/config paths/version evidence, preserve history and document any capability not recovered.

## Level 3 - Actual components and reconstruction recipes

| Component | Established installed/source version | Reconstruction status |
|---|---|---|
| GSC uv tool | gsc-readonly-mcp0.2.0, mcp2.3.0, pydantic2.14.4 | Existing package/version established; commands below are recommended reconstruction, not executed here |
| GA4 uv tool | analytics-mcp1.1.0; both console aliases same package | Do not install a duplicate google-analytics connector |
| Performance | custom1.0.0, Python>=3.13,<3.14; httpx0.28.1,mcp2.3.0,pydantic2.13.4 | Restore exact project/lock and runtime; env key separately |
| Bing | custom0.2.0, exact CPython3.14.10,.venv_mcp,mcp2.3.0 | DPAPI token files may not transfer to another user/machine; use supported owner OAuth recovery |
| Technical SEO | custom0.1.0,.venv-candidate CPython3.14.10,APSW3.54.1.0,lxml6.2.1 | Restore reviewed release/artifacts; do not regenerate live grant merely for setup |
| Browser | @playwright/mcp0.0.86,playwright1.66.0-alpha-2026-11-18 | Exact browser binary1255 path machine-specific; installation/security review required |
| Clarity connector | @microsoft/clarity-mcp-server3.0.0 | Restore evidence only; held/unregistered, not approved enablement |
| Admin entity decoder | entities4.5.0 installed transitive | Frozen-lock build and full worker acceptance still held |
| Shopify CLI | Existing installed authenticated mechanism | Recover approved version/session via supported CLI flow; never export token |

Example PowerShell reconstruction commands, **not permission to run**:

```powershell
# Recommended package reconstruction only after install authorization
uv tool install "gsc-readonly-mcp==0.2.0"
uv tool install "analytics-mcp==1.1.0"
# Project Node dependencies only from reviewed, retained lockfile
Set-Location "D:\IT MART24\System_Programs\playwright_mcp"
npm ci
# Existing local identity checks do not prove provider permissions
Get-Item "C:\Users\PRATIKSHAM\.local\bin\gsc-mcp.exe"
Get-Item "C:\Users\PRATIKSHAM\.local\bin\analytics-mcp.exe"
```

These are recommended reconstruction recipes inferred from current installation metadata, not claimed historical commands actually used. Python custom-project install arguments must follow each retained pyproject/lock/README and approved interpreter. No universal pip latest/install script is established here. Do not execute README examples that start crawls or network tests as part of restoring source.

### Redacted Codex configuration shape

```toml
[mcp_servers.google_search_console]
command = "C:/Users/REPLACE_USER/.local/bin/gsc-mcp.exe"
enabled = true
enabled_tools = ["list_sites", "query_search_analytics", "inspect_url"]
startup_timeout_sec = 60
tool_timeout_sec = 120
[mcp_servers.google_search_console.env]
GOOGLE_APPLICATION_CREDENTIALS = "C:/Users/REPLACE_USER/.codex/credentials/google-search-console.json"
```

The full sanitized **current** commands, arguments, cwd/timeouts, allow/deny lists and environment names are in _maintenance/CONFIGURATION_METADATA.json and the seven server references. Adapt paths through an authorized config change, do not overwrite the owner's whole Codex configuration. Existing config location is C:\Users\PRATIKSHAM\.codex\config.toml. Official Codex documentation is linked below; settings may evolve, so verify the installed version and official schema before future changes.

Google recovery requires both valid credentials and property permissions (GSC https://itmart24.com/, GA4 property509815873). Bing read scope and fixed callback are in its guide; encrypted local tokens are not portable backups. Performance key must be provisioned as GOOGLE_PERFORMANCE_API_KEY without printing it. SerpApi auth/account balance not established from config; do not create paid usage. Clarity reporting remains unverified.

Minimal checks: local executable/schema discovery confirms startup only; GSC list_sites confirms accessible properties when authorized; GA property-details confirms property metadata when authorized; Performance get_server_status(false) stays local; Bing runtime/status follows its actual refresh behavior; Technical health/list stored jobs is separate from crawling. Expected result includes correct identifier and actual error/freshness metadata, not assumed success. No paid calls or browser navigation is necessary to recover documentation.

Repository remote URLs and secure off-machine backup coverage are not guaranteed by local paths. Local Git history is not a full backup of untracked audit outputs/credentials/config. Record an owner-approved backup/repository mapping before disaster recovery becomes necessary; do not invent remotes. Current integration/source inventory and source baseline hashes provide a starting inventory, not a promise that every byte is backed up elsewhere.
'''+ '\n## References\n\n'+dl(rec,'_maintenance/INSTALLED_VERSION_METADATA.json','Observed installed versions')+' | '+dl(rec,'_maintenance/CONFIGURATION_METADATA.json','Sanitized configuration')+' | '+dl(rec,'10-TROUBLESHOOTING/README.md','Troubleshooting')+' | [Official Codex MCP documentation](https://developers.openai.com/codex/mcp) | [Official AGENTS guidance](https://developers.openai.com/codex/guides/agents-md)')

# Glossary entries: simple meaning, technical meaning, ITMart24 example, related document.
terms=[
('SEO','Help search engines understand useful pages','Search engine optimization spans crawlability, content, relevance and experience','Correct a misleading canonical without promising rank','01-PROJECT-OVERVIEW.md'),
('Organic traffic','Visits from unpaid search','Traffic attributed to organic search channels','GA4 organic sessions differ from GSC clicks','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('SERP','The search results page','Search engine results page with organic and other features','A bounded localized SerpApi snapshot','03-MCP-SERVERS/serpapi.md'),
('Keyword','Words someone searches','A query/intent expression, not necessarily one word','WordPress hosting alternatives','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('Search intent','What the searcher wants','Informational, comparison, commercial or navigational task','Pricing explanation versus support login','06-HOW-TO-GUIDES/04-near-first-page.md'),
('Impression','A result was shown','Provider-defined search-result display count','Historical5,744 GSC impressions in a dated90-day window','07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md'),
('Click','Someone selected a result/action','GSC result click differs from internal CLICK and outbound event','Google click is not confirmed purchase','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('CTR','Share of displays that got clicked','Clicks divided by impressions, weighted from totals','2 clicks/100 impressions=2%','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('Average position','Reported average result place','Provider-specific averaged result position under aggregation rules','Position12 is a candidate, not fixed live rank','05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md'),
('Index','A search engine library','Stored searchable document representation','Indexed does not guarantee a high rank','00-START-HERE.md'),
('Crawl','A robot visits a page','HTTP retrieval under robots/network/policy limits','Second pilot retrieved9 resources, not entire catalog','04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'),
('Crawler','A program that visits pages','Automated fetch/discovery client','Existing bounded Technical SEO engine','04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'),
('Googlebot','Google search robot','Google search crawler with user-agent-specific policy','Feedbackly path was unintentionally disallowed','09-IMPLEMENTATION-HISTORY/README.md'),
('Sitemap','A list/map of website URLs','XML sitemap or sitemap index assists discovery','14 child references are not proof all URLs indexed','07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md'),
('Robots.txt','Instructions about crawler visits','Group-specific Allow/Disallow rules with matching precedence','Precise feed endpoints replace broad feed prefix','09-IMPLEMENTATION-HISTORY/README.md'),
('Noindex','Ask not to list a page','Indexing directive distinct from crawl disallow','Empty CRM collection intentionally noindex','06-HOW-TO-GUIDES/08-investigate-noindex.md'),
('Canonical','Preferred representative URL','Declared canonical is a hint; Google selection may differ','Valid collection page2 should represent distinct content','06-HOW-TO-GUIDES/10-investigate-canonical.md'),
('Pagination','A list split across pages','Distinct page-numbered content and navigation','Collection pages1-3 with different products','09-IMPLEMENTATION-HISTORY/README.md'),
('Meta title','Page title for HTML/search context','HTML title element; Google can generate a different title link','Avoid duplicate ITMart24 suffix','09-IMPLEMENTATION-HISTORY/README.md'),
('Meta description','Short page summary','HTML meta name=description, not guaranteed search snippet','Escape once at output boundary under actual contract','09-IMPLEMENTATION-HISTORY/README.md'),
('Structured data','Machine-readable page labels','Vocabulary such as Schema.org embedded as JSON-LD','Product identity without invented shipping','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('JSON-LD','Structured labels written as JSON','Linked Data JSON script serialization','Parse all genuine hosted blocks, including app output','06-HOW-TO-GUIDES/13-product-schema.md'),
('Rich result','Enhanced search appearance','Eligibility depends on feature requirements and engine decisions','Valid JSON does not guarantee rich result','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Product snippet','Product-style search result','Search enhancement with applicable evidence requirements','External product may need different treatment from merchant listing','05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md'),
('Merchant listing','Shopping-oriented result','Direct purchasing/merchant requirements beyond generic Product markup','ITMart24 currently has zero direct sales','05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md'),
('Backlink','Another site links here','External contextual link; quality/relevance matter','Vendor cites an original useful comparison','13-ROADMAP-AND-PENDING-TASKS.md'),
('Internal link','Link between our pages','Crawlable contextual discovery/navigation edge','Populated collection links to relevant product','06-HOW-TO-GUIDES/16-internal-linking.md'),
('Affiliate link','A tracked provider referral link','Potential commission relationship, not proof of paid sale','Get Now destination preserved without artificial visit','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Referral','A visitor/action from another place','Context-dependent channel or outbound business referral','External click and GA4 referral acquisition are different','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('Conversion','A meaningful completed outcome','Configured analytics key event may not be authoritative business success','Verified subscription activation differs from button click','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('Session','A visit grouping','GA4 session rules and attribution define grouping','Session count is not user count','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('Engaged session','A visit meeting engagement rules','GA4 configured criteria, distinct from simple pageview','Compare engaged organic sessions by landing page','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('Attribution','Who gets credit for a visit/outcome','Source/medium/channel and identity rules assign credit','Direct dominance needs investigation, not bot assertion','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('GA4','Google website/app analytics','Event-based Google Analytics property/stream reporting','Property509815873 storefront scope','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md'),
('API','A doorway for programs','Defined request/response interface with auth and limits','GSC Search Analytics API','03-MCP-SERVERS/google_search_console.md'),
('MCP','An adapter for an AI to use tools','Model Context Protocol client/server tool interface','Seven registered SEO servers','02-SEO-TOOLS-INVENTORY.md'),
('API key','A service access key','Sensitive credential or project/quota identifier','GOOGLE_PERFORMANCE_API_KEY value never in docs','12-SECURITY-AND-PERMISSIONS.md'),
('Environment variable','A named setting given to a process','Runtime configuration separate from source','GOOGLE_APPLICATION_CREDENTIALS points to a file','12-SECURITY-AND-PERMISSIONS.md'),
('OAuth','Permission without sharing a password','Delegated authorization with tokens/scopes/refresh','Bing webmaster.read DPAPI token storage','03-MCP-SERVERS/bing_webmaster.md'),
('Service account','A program identity','Google nonhuman credential requiring resource permissions','Existing GSC/GA credential reference','12-SECURITY-AND-PERMISSIONS.md'),
('JSON','Structured text data','Objects/arrays/scalars with strict syntax','TOOL_REGISTRY.json can be parsed by agents','TOOL_REGISTRY.json'),
('SQLite','A database in files','Embedded SQL storage with WAL consistency considerations','Existing crawl.sqlite3, prefer typed query','04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md'),
('Shopify Liquid','Theme template language','Server-side template objects/filters with scope rules','Offline LiquidJS is not complete hosted parity','09-IMPLEMENTATION-HISTORY/README.md'),
('Git','Source history tool','Commits/branches/index/worktree track code changes','Commit date does not prove theme deployment','09-IMPLEMENTATION-HISTORY/README.md'),
('Deployment','Put approved code into an environment','Upload/publication can be distinct operations','Four schema files pushed directly to existing live theme','08-SEO-WORKFLOWS/06-production-deployment.md'),
('Rollback','Reverse a bad change','Scoped inverse patch or verified prior theme recovery','Restore only four files for schema regression when authorized','08-SEO-WORKFLOWS/06-production-deployment.md'),
('Regression test','Check something still works','Test preserved behavior after a change','Original metadata expectations stay unchanged','08-SEO-WORKFLOWS/05-technical-correction.md'),
('Cloudflare','A website protection/delivery service','CDN/security/challenge layer can restrict automated requests','403 challenge is not product HTML','10-TROUBLESHOOTING/README.md'),
('Rate limit','A cap on request speed/count','Provider throttling such as HTTP429/Retry-After','Stop repeated local_rate_limited requests','10-TROUBLESHOOTING/README.md'),
('Lighthouse','A page laboratory test','Simulated loading/accessibility/SEO diagnostics','Historical mobile68 is not current field score','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('Core Web Vitals','Real-user page experience measures','LCP,INP,CLS, with eligible field coverage','TBT cannot be substituted for field INP','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('LCP','When main content appears','Largest Contentful Paint','Historical mobile7.276s lab','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('CLS','How much the layout jumps','Cumulative Layout Shift','Reserve image dimensions to investigate shifts','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('INP','How quickly interaction responds','Interaction to Next Paint, field responsiveness','Needs real-user data, not TBT substitution','05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md'),
('Consent','A user permission choice','Allowed/denied/unknown collection state per integration','Clarity runtime not loaded on denied/unknown analytics','05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md'),
('Readback','Read uploaded files back','Remote byte/hash verification after upload','Four byte-identical files do not prove hosted rendering','09-IMPLEMENTATION-HISTORY/README.md'),
('Fixture','Controlled test input','Synthetic/copied-source model with explicit parity limits','Future direct-sale fixture does not activate real products','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Entity escaping','Represent special characters safely','HTML output encoding differs from JSON serialization/semantic text','HTML source amp entity is not itself corruption','04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md'),
('Publisher versus seller','Page operator versus commercial merchant','Separate schema relationships requiring different evidence','ITMart24 Organization retained, seller not assumed','09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md'),
('Webhook','Server notifies another server','Authenticated business event requiring dedup/order/retry rules','Duplicate payment webhook must not duplicate revenue','05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md')]
gl='## Level 1 - Plain meanings\n\nUse the simple column first. The technical column gives precision without changing the evidence rules.\n\n## Level 2 - Terms and ITMart24 examples\n\n| Term | Simple meaning | Technical meaning | ITMart24 example | Detail |\n|---|---|---|---|---|\n'
for term,simple,technical,example,detail in terms:gl+=f'| {term} | {simple} | {technical} | {example} | '+dl('14-GLOSSARY.md',detail,'Read more')+' |\n'
gl+='\n## Level 3 - Definitions depend on provider\n\nGoogle and Bing positions differ; GA4 and internal analytics event counts differ; lab and field metrics differ. Always retain provider definitions, dates, aggregation and limitations instead of assuming similarly named fields are equivalent.\n'
put('14-GLOSSARY.md','Beginner and developer glossary',gl)

print('Eight workflows, troubleshooting, recovery and '+str(len(terms))+' glossary entries written')
