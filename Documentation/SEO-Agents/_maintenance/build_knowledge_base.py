"""Documentation-only builder. Reads retained evidence; never imports a server or client.

Do not run collectors automatically after future changes: review the update protocol.
"""
from pathlib import Path
import datetime, hashlib, json, os, re

D=Path(__file__).resolve().parents[1]
R=D.parents[2]
A=R/'itmart24_seo_audit'
NOW=datetime.datetime.now(datetime.timezone.utc).isoformat()
VERSION='1.0.0'
def read(p): return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def js(v): return json.dumps(v,ensure_ascii=False,indent=2)
def save(p,v): p=D/p;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(js(v)+'\n',encoding='utf-8')
def rel(doc,p): return os.path.relpath(p,(D/doc).parent).replace('\\','/')
def link(doc,p,label=None): return '['+(label or Path(p).name)+'](<'+rel(doc,p)+'>)'
def doclink(doc,target,label=None): return link(doc,D/target,label)
def put(name,title,body,evidence='Current local source, sanitized configuration metadata and retained reports; no provider calls',verified='2026-12-07: local evidence inspection only'):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text('# '+title+'\n\n'+f'Documentation version: {VERSION} | Updated: 2026-12-07 | Last verification: {verified}\n\nEvidence: {evidence}. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.\n\n'+body.strip()+'\n',encoding='utf-8')

reg=read(D/'TOOL_REGISTRY.json')
cfg=read(D/'_maintenance/CONFIGURATION_METADATA.json')
versions=read(D/'_maintenance/INSTALLED_VERSION_METADATA.json')
refs=read(D/'_maintenance/BACKLOG_AND_EVENT_REFERENCES.json')

# Dataset references: preserve manifests, do not copy dataset records.
cat=read(D/'07-DATA-AND-REPORTS/REPORT_CATALOG.json')
entries={e['path']:e for e in cat['entries']}
for mf in [A/'evidence/SOURCE_MANIFEST.json',A/'phase-2/SOURCE_MANIFEST.json']:
 m=read(mf)
 for src in m.get('sources',[]):
  pp=src.get('local_artifact_path') or src.get('path')
  if not pp:continue
  p=Path(pp)
  if not p.is_absolute():
   options=[mf.parent.parent/p,mf.parent/p,A/p,R/p]
   p=next((x for x in options if x.exists()),options[0])
  if not p.exists():continue
  e=entries.get(str(p),{'name':p.name,'path':str(p),'relativeAuditPath':str(p.relative_to(A)) if p.is_relative_to(A) else None,'phase':'phase-2' if 'phase-2' in str(mf) else 'phase-1','category':'source dataset','purpose':'Retained '+str(src.get('tool','source'))+' response','filesystemModifiedAt':datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc).isoformat(),'coverage':'Source parameters define scope; not complete query/catalog coverage','superseded':None,'recommendedUsage':'Reuse retained data and manifest before making new requests'})
  e.update(generatedAt=src.get('retrieved_at_utc'),reportingPeriod=src.get('date_range') or src.get('parameters',{}).get('date_range'),sourceTool=src.get('tool'),limitations=src.get('limitations'),dateProvenance='Retrieval timestamp and range from immutable source manifest; not filesystem mtime',manifestPath=str(mf),manifestId=src.get('id'),parameters=src.get('parameters'),sourceStatus=src.get('status'),rowCount=src.get('row_count'))
  if not e.get('reportingPeriod'):
   par=src.get('parameters',{})
   e['reportingPeriod']={k:v for k,v in par.items() if k in ['start_date','end_date','startDate','endDate','date_ranges','dateRanges']} or None
  entries[str(p)]=e
cat['entries']=sorted(entries.values(),key=lambda e:e['path']);cat['count']=len(entries);cat['generatedAt']=NOW
cat['limitations']=['Not a copy of raw datasets. Catalog selects reports, receipts, regression evidence, patches and manifest-listed datasets; it does not enumerate every uploaded theme asset or screenshot.','Null dates mean not established; filesystem times are NOT measurement dates.','Superseded status is artifact-specific: a later deployment receipt overrides earlier failed/blocked deployment state without erasing it.']
save('07-DATA-AND-REPORTS/REPORT_CATALOG.json',cat)

# Expand script discovery using file names AND evidence-related source signatures.
sc=read(D/'04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json');scripts={e['path']:e for e in sc['entries']}
for project,folder in [('itmart24_admin','backend/src/scripts'),('itmart24_admin','backend/src/services'),('vendor_portal','backend/services'),('shopify_theme','scripts')]:
 for p in (R/project/folder).glob('*'):
  if not p.is_file() or p.suffix not in ['.ts','.js','.cjs','.mjs']:continue
  text=p.read_text(encoding='utf-8-sig',errors='replace')
  if not re.search(r'seoTitle|seoDescription|metafields_global|pros_cons|structured_data|PageSpeed|Search Console|canonical|productEditorial|buildSoftwareBatch|buildCloudServices',text+p.name,re.I):continue
  if str(p) in scripts:continue
  scripts[str(p)]={'name':p.name,'path':str(p),'flagsFoundInSource':sorted(set(re.findall(r'--[a-z][a-z-]+',text))),'environmentVariableNames':sorted(set(re.findall(r'process\.env\.([A-Z][A-Z0-9_]+)',text))),'exportedFunctions':re.findall(r'export\s+(?:async\s+)?function\s+(\w+)',text),'sideEffectStatus':'Source-discovered; may read/write APIs, files or databases. Inspect complete call graph before execution.','executionStatus':'Not executed; installation/source presence does not prove deployment','documentation':'04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md'}
sc.update(entries=sorted(scripts.values(),key=lambda e:e['path']),count=len(scripts),generatedAt=NOW,discoveryScope='Filename and body-signature discovery in Admin backend scripts/services, Vendor backend services and theme scripts. Entry counts are source modules, not independently callable MCP tools. Related imports are read-only references; not all modules are approved for execution.')
save('04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json',sc)

example_values={'site_url':'https://itmart24.com/','inspection_url':'https://itmart24.com/products/whp-wordpress-hosting','url':'https://itmart24.com/','sitemap_url':'https://itmart24.com/sitemap.xml','property_id':509815873,'start_date':'2026-11-07','end_date':'2026-12-04','period_a_start':'2026-10-10','period_a_end':'2026-11-06','period_b_start':'2026-11-07','period_b_end':'2026-12-04','date_ranges':[{'start_date':'2026-11-07','end_date':'2026-12-04'}],'dimensions':['date'],'metrics':['sessions'],'strategy':'mobile','query':'ITMart24 product comparison','q':'ITMart24 product comparison','engine':'google','crawl_id':'c76933efc20a441eb110c1aa945cc091','job_id':'c76933efc20a441eb110c1aa945cc091','dataset':'pages','language_code':'en-US'}
def sample(schema,key='',root=None):
 root=root or schema
 if '$ref' in schema:
  ref=root
  for part in schema['$ref'].removeprefix('#/').split('/'):ref=ref[part]
  return sample(ref,key,root)
 if 'const' in schema:return schema['const']
 if 'default' in schema:return schema['default']
 if 'enum' in schema:return schema['enum'][0]
 if key in example_values:return example_values[key]
 if 'anyOf' in schema:return sample(next((s for s in schema['anyOf'] if s.get('type')!='null'),schema['anyOf'][0]),key,root)
 typ=schema.get('type')
 if typ=='object' or 'properties' in schema:return {k:sample(v,k,root) for k,v in schema.get('properties',{}).items() if k in schema.get('required',[])}
 if typ=='array':return [sample(schema.get('items',{}),key.rstrip('s'),root) for _ in range(schema.get('minItems',0))]
 if typ=='integer':return max(1,schema.get('minimum',1))
 if typ=='number':return max(1,schema.get('minimum',1))
 if typ=='boolean':return False
 if typ=='null':return None
 if schema.get('format')=='date':return '2026-12-01'
 if schema.get('format')=='date-time':return '2026-12-01T00:00:00Z'
 if schema.get('pattern') in ['^[a-f0-9]{32}$','^[0-9a-f]{32}$']:return 'c76933efc20a441eb110c1aa945cc091'
 if schema.get('pattern')=='^[a-f0-9]{64}$':return '0'*64
 return 'REPLACE_WITH_REVIEWED_'+key.upper() if key else 'REPLACE_WITH_REVIEWED_VALUE'

server_notes={
'google_search_console':('Google search report card','Use this when you need Google impressions, clicks, query/page relationships or Google\'s stored indexed state. It does not measure website sessions.', '''The installed `gsc-readonly-mcp` 0.2.0 is a Python/uv tool, launched through `gsc-mcp.exe`. Only the three registered tools are allowlisted. The credential reference is an existing Google service-account JSON path; do not copy its contents. The scope is Search Console read-only, and property access must also exist inside Search Console. Historical owner-level property permission is evidence of access, not a credential to redistribute.

Search Analytics uses `https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query`; URL Inspection uses `https://searchconsole.googleapis.com/v1/urlInspection/index:inspect`. Installed auth/client/validation source is next to server.py. Search Analytics rows are not the entire query universe: anonymized and capped rows can omit queries. The wrapper supports bounded paging; it cannot force Google to reveal suppressed data. It provides no request-indexing or live-test tool. Inspecting a URL consumes Inspection API quota but does not fetch it as a live Googlebot test.

Client source uses bounded retries for 429/500/502/503/504 and HTTP timeouts (15-second connect, 60-second read). Preserve TLS checking. Local requested total-row ceiling is 100,000, per-page row_limit is at most 25,000; inspect the exact defaults in the schema below. Do not invent `dataState` arguments absent from this connector. Reporting dates use Pacific Time, not the computer's India timezone. Historical retained evidence ends December 4, 2026; that is not an evergreen latest date.'''),
'google_analytics':('Website visit counter','Use this for users, sessions, events, engagement and acquisition. It cannot tell you how often Google displayed a result.', '''`analytics-mcp` 1.1.0 provides both installed console aliases `analytics-mcp.exe` and `google-analytics-mcp.exe`. Both resolve to `analytics_mcp.server:run_server`; they are not separate integrations. The registered server uses the first. Do not install another connector because an alias looks different.

Ten read-only tools are exposed. Installed coordinator source also contains three optional write tools, gated by `--allow-write` or `ANALYTICS_MCP_ALLOW_WRITE`; these are not enabled and must remain disabled unless separately authorized. Service-account credentials use the existing Google credential reference plus Cloud project `itmart24-seo-integration`. GA4 property permission is separately necessary.

Reporting source uses the Google Analytics Data API and Admin API. Arguments and returned protobuf dictionaries use **snake_case**, including `date_ranges`, `dimension_filter`, `start_date`, and `metric_values`; do not paste REST camelCase fields into this wrapper. `run_report` supports compatible dimensions/metrics, filters, ordering, limit/offset, optional currency conversion and quota reporting. Data API quotas depend on property/category; no live remaining quota was queried for these docs. Thresholding, sampling, cardinality, privacy and timezone metadata must accompany interpretations. Historical property 509815873 is named vendor-portal-91ecc; its storefront stream must be distinguished from Firebase names. Read the GA4 mapping document before reporting commercial outcomes.'''),
'google_performance':('Page speed stopwatch','Use this for Lighthouse laboratory tests and CrUX real-user performance. A test is not a website visit count and a score is not a Google ranking.', '''Custom Python project `google_performance`, package 1.0.0. Runtime requirement Python >=3.13,<3.14; current configured interpreter is its .venv. Entry `server.py` uses STDIO. `GOOGLE_PERFORMANCE_API_KEY` comes from process environment or a narrowly scoped HKCU Environment lookup for this variable. No key value belongs in a report.

Modules: config/security/validation constrain requests, http_client handles deadlines and retries, pagespeed/lighthouse parse lab results, crux handles field data, storage retains hashed cache and immutable baselines, comparison compares saved measurements. Default request timeout 100s; operation budget 180s; batch budget 300s; concurrency 2 (max 3); batch max 5 URLs (configured ceiling 10); competitor default 3 (max 4); retry limit 2 (max 3). Default PSI TTL 3600s, CrUX TTL 86400s, negative CrUX TTL 3600s. Cache is `data/cache`; baselines `data/baselines`.

Envelope is `ok`, `schema_version`, `data`, `error`; errors retain code/message/http_status/retryable/details. `get_server_status(connectivity_check=false)` performs local status inspection; true can query CrUX. Diagnostics may reuse cache but a miss can invoke PageSpeed. Batch/compare multiply API work. Baseline save writes local files and may call APIs. PageSpeed loads third-party scripts and can emit diagnostic traffic. Owner authorization is required for tests with analytics side effects; this documentation run issued none. Provider quotas/remaining balance were not freshly queried.'''),
'playwright':('An isolated browser helper','Use this to see rendered pages and inspect interactions when the browser security gate and current task permit it. A screenshot does not prove indexing.', '''Workspace package 1.0.0 wraps `@playwright/mcp` 0.0.86. The configured Node CLI uses the dedicated Chromium executable, headless isolated context, explicit `--sandbox`, `--no-webmcp`, vision/pdf/devtools capabilities, 1366x768 initial viewport, action timeout 10s, navigation 60s, dedicated output directory and URL-parameter redaction. See the sanitized exact configuration below. Never attach personal profiles or import authentication state.

42 tools are exposed; three disabled tools are `browser_run_code_unsafe`, `browser_file_upload`, `browser_drop`. Do not enable them. Ordinary `browser_evaluate` is only for authorized DOM diagnostics, not OS/file access or bypassing restrictions. `browser_network_request` actively sends an HTTP request; it does **not** install interception or default-deny containment. There is no exposed route/interception tool capable of proving complete analytics isolation.

Actual Chromium Network Service sandboxing was not proven. A December 2 experiment fell back to unsandboxed execution after executable-access failure. Phase 3A browser-runtime acceptance and independent execution review remain blocked. An explicit flag is not proof of effective sandboxing. Run only as normal non-administrator, preserve TLS validation, filesystem guards, transport and output restrictions. A 390px historical viewport resize was not mobile-device emulation. Source/copy tests cannot substitute for browser-runtime evidence. Do not execute the existing Clarity browser harness unchanged as a workaround.'''),
'bing_webmaster':('Bing search report card','Use it for Bing observations. Bing is another search engine; its clicks are not Google clicks.', '''Custom `bing_webmaster` MCP 0.2.0 uses `python -m bing_webmaster.mcp_server` in `.venv_mcp`, with an exact CPython 3.14.10 runtime guard. The older dependency-free `.venv314` CLI and older .venv are distinct. Tools are defined in tool_specs.py, operation contracts in operations.py, transport in transport.py/api.py, typed summaries in seo_service.py. API base is `https://www.bing.com/webmaster/api.svc/json/`.

OAuth scope `webmaster.read`; encrypted DPAPI token store `C:\\Users\\PRATIKSHAM\\.codex\\credentials\\bing_webmaster\\oauth_tokens.dpapi`; fixed callback `http://127.0.0.1:18765/callback.html`. Never decrypt/export the token. Tool discovery performs no auth/network. A data read may refresh a token and rotate encrypted local storage: read-only describes provider operations, not absence of all local side effects. OAuth code/token POSTs are not blindly retried.

Bounded GET retries honor a maximum 5s retry wait. Cache TTL 60s, 24 entries/2 MiB; concurrency 2; output bound 64 KiB; usual limit 20, max 100; offset ceiling 10000. Date filters are local where documented, not necessarily API server-side. Returned query strings up to 4096 differ from outbound query limits of 256. Multi-vertical traffic is **not Web-only** and exposed responses lack a confirmed provider timezone/completeness flag. InIndex and InLinks are snapshots, not additive daily metrics. Negative click-position sentinel values are retained; summaries cannot treat them as real ranks. No URL submission or settings-write tool is exposed. Three desired keyword research operations remain deferred because provider contracts were not established.'''),
'serpapi':('A search results snapshot service','Use this only when real search-result competitors or features are needed. It can spend the limited search allowance.', '''The actual registered endpoint is the remote STDIO-independent MCP URL `https://mcp.serpapi.com/mcp`. There is no discovered local project or installed provider version proving its internals. Client-managed authentication details and account-wide quota were not inspected. Four tools are currently exposed: search, search_table, search_dashboard, extract. The presence of tools does not authorize their use.

Use structured `search` first. Engine-specific parameters must come from the provider engine resource/schema; the generic envelope alone does not establish every Google parameter. Default one query, country, language, device and first results page, `no_cache=false`. Do not call dashboard/table to repeat a result. Do not use extract/map/crawl for ordinary SERP research. No automatic retry, asynchronous research or unbounded loops. Track attempted requests conservatively but do not claim the local count equals account-wide remaining quota.

250 searches/month is an owner policy ceiling, not a spending target or provider-enforced local cap. Paid upgrades and paid consumption are not authorized. Explicit bounded research authorization is required; Phase 2's proposed maximum ten was not blanket authorization. No SerpApi call was issued while writing this knowledge base.'''),
'technical_seo':('A careful website inspection robot','Use saved crawl evidence first. A new crawl makes requests and needs explicit scope, budget and the existing execution grant mechanism.', '''Custom package 0.1.0, source `technical_seo`, current configured `.venv-candidate` CPython 3.14.10 interpreter and `-B -m technical_seo.server` over STDIO. APSW storage; catalogue schema 4, crawl schema 3, ruleset 2.0.0. Ten tools have strict nested `input` contracts except the empty health call. The full schema below comes from the second-pilot STDIO schema snapshot, not an imagined SQL API.

Controller creates immutable plans and bounded jobs. The ordinary public build is network-gated. The accepted second representative live pilot used a sealed, independently authorized exact release and a consumed owner-bound signed nonce grant. Its success does not open general crawling or authorize a resume/new grant. Planning can write local state but does not authorize networking. Start/resume consume network and storage; cancellation changes job state; report export writes local files. Query/list/get/compare are the preferred reuse path.

Defaults are further described in the custom architecture guide. Current source and second-pilot acceptance supersede older schema-2 and identification-fixture-only statements in historical notes. A Windows-owned subprocess/job object and memory bound are not an operating-system network sandbox. See security/policy modules for exact fail-closed hostname, TLS, DNS, transaction-path and robots enforcement. No crawl or grant was created by this documentation task.'''),
'@microsoft/clarity-mcp-server':('A held Clarity reporting connector','This installed package is a possible connector, not an available ITMart24 reporting service. Do not enable it simply because it is installed.', '''Discovered separate project `microsoft_clarity_mcp`, package `@microsoft/clarity-mcp-server` 3.0.0, CLI `node_modules/@microsoft/clarity-mcp-server/dist/cli.js`. It is **not registered** in the current Codex configuration and exposes no tools to this session. Thirty tool definitions are retained in the original wire schema. They are documented below as historical installed-package contracts; no callable Codex server identifier is assigned.

The December 2 security assessment concluded that no fully compatible and secure configuration was demonstrated; primary configuration stayed unchanged. Original zod 3.25.76 test results were 69 passed/3 skipped, with two historical high-severity audit findings. A candidate dependency change removed those findings but introduced six behavior differences and 27 changed schemas. These are historical results, not a fresh vulnerability scan or approval to upgrade.

Auth supports CLARITY_API_TOKEN and OAuth/login flows; never read, print or copy tokens. Some tools create/regenerate/delete remote topic insight reports and auth/project selection changes session state. Do not classify the whole package as read-only. No verified ITMart24 reporting access, session-recording delivery or reporting permissions were established in this task. The Shopify Clarity source integration is separately documented and does not prove this connector is usable.''')}

for s in reg['servers']:
 sid=s['id'];name=s['documentationPath'];simple,when,tech=server_notes[sid]
 s['evidenceReferences']=[str(A/'evidence/SOURCE_MANIFEST.json')] if sid!='@microsoft/clarity-mcp-server' else [str(R/'microsoft_clarity_mcp/security-assessment-2026-12-02/summary.json')]
 body=f'''## Level 1 - What this is

{simple}. {when} Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing {s['displayName']} capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

{tech}

Source: `{s['sourcePath']}`. Configuration: `{s['configurationPath']}`. Status: **{s['status']}**. Last provider verification: `{s.get('lastVerifiedAt')}` (historical, not re-executed). Installed version: `{s['installedVersion']}`.

### Sanitized startup configuration

```json
{js(s.get('configuration'))}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.
'''
 for t in s['tools']:
  if sid=='google_performance' and t['toolName'] in ['compare_performance_baselines','list_performance_baselines']:
   t['readWriteClassification']='read-only local saved baseline data';t['sideEffects']=['Reads existing baseline files; no provider request required by this operation']
  if sid=='google_performance' and t['toolName']=='get_server_status':
   t['readWriteClassification']='local metadata by default; optional provider connectivity request';t['sideEffects']=['connectivity_check=false is local; true can call CrUX and consume API quota']
  if sid=='bing_webmaster' and t['toolName']=='get_auth_status':
   t['readWriteClassification']='read-only local sanitized credential metadata';t['sideEffects']=['No token renewal, browser launch or provider request in this operation']
  ex=sample(t['inputSchema']);t['usageExampleInput']=ex
  if sid=='google_search_console' and t['toolName']=='query_search_analytics':ex.update(site_url='https://itmart24.com/',start_date='2026-11-07',end_date='2026-12-04',dimensions=['date'])
  if sid=='google_analytics' and t['toolName']=='run_report':ex.update(property_id=509815873,date_ranges=[{'start_date':'2026-11-07','end_date':'2026-12-04'}],dimensions=['sessionDefaultChannelGroup'],metrics=['sessions'])
  anchor=t['toolName'].replace('_','-')
  desc=t.get('sourceDescription') or t['description']
  body+=f'''\n<a id="{anchor}"></a>
## {t['toolName']}

Registered identifier: `{t.get('mcpQualifiedName') or 'not registered; historical installed-package tool '+t['toolName']}`. Server: `{sid}`.

{desc}

Classification: **{t['readWriteClassification']}**. Provider: {t['dataProvider']}. Capability tags: {', '.join(t.get('capabilityTags',[]))}.

Permissions: {'; '.join(t.get('requiredPermissions',[]))}. Side effects: {'; '.join(t.get('sideEffects',[])) or 'Not proven absent; read source before execution'}.

Appropriate: {t.get('appropriateUsage','Use only for the named supported operation and authorized scope.')}

Inappropriate: {t.get('inappropriateUsage','Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.')}

### Full input schema

```json
{js(t['inputSchema'])}
```

### Example input - documentation only

```json
{js(ex)}
```

### Established output schema

```json
{js(t.get('outputSchema'))}
```

Output status: {t.get('outputSchemaStatus','No complete output schema established; inspect retained original result and source.')} Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `{t.get('sourceLocation',s['sourcePath'])}`{(':'+str(t['sourceLine'])) if t.get('sourceLine') else ''}. Provenance: {t.get('inputSchemaProvenance','Retained original wire tool schema, historical installed package')}. Last verification: {t.get('verificationType','Historical schema discovery; account access not verified')}.
'''
 if sid=='playwright':body+='\n### Explicitly disabled\n\n`browser_run_code_unsafe`, `browser_file_upload`, `browser_drop` are disabled in configuration. Their full schemas were not acquired by enabling them. Preserve this restriction.\n'
 body+='\n## Related documentation\n\n'+doclink(name,'11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md','Choose the correct tool')+' | '+doclink(name,'12-SECURITY-AND-PERMISSIONS.md','Security')+' | '+doclink(name,'15-RECOVERY-AND-REINSTALLATION.md','Recovery')+' | '+doclink(name,'07-DATA-AND-REPORTS/README.md','Evidence catalog')+'\n'
 put(name,s['displayName']+' - complete server and tool reference',body)
save('TOOL_REGISTRY.json',reg)

inventory='''## Level 1 - Which helper should I choose?

One helper counts search appearances; another counts visits; another checks pages. They answer different questions. Start with the question, not with a new installation.

## Level 2 - Current discovered inventory

The seven registered servers expose **102 tools in this session**. A separate installed, held Clarity package has **30 retained tool definitions**, for **132 documented definitions** across eight discovered server implementations/services. Three disabled Playwright identifiers are recorded separately, not counted as exposed. No provider connection was freshly tested for this documentation. These are observations on December 7, 2026, not permanent guarantees.

| Server | Tools | Status | Source/auth/cost |
|---|---:|---|---|
'''
for s in reg['servers']:inventory+=f"| {doclink('02-SEO-TOOLS-INVENTORY.md',s['documentationPath'],s['id'])} | {len(s['tools'])} | {s['status']} | {s['authenticationType']}; {s.get('cost','Provider/account quota not established; held package not authorized for use')} |\n"
inventory+='''
## Level 3 - Every tool

Each link opens its complete input schema, output contract where established, source/entry point, purpose, example, permissions and side effects. The machine-readable registry contains the same metadata. Do not treat generated example IDs as existing jobs. Source presence is distinct from live provider access.

| Tool | Server | Purpose | Permission/status | Detail |
|---|---|---|---|---|
'''
for s in reg['servers']:
 for t in s['tools']:
  desc=(t.get('sourceDescription') or t['description']).split('\n\n')[-1].replace('\n',' ').replace('|','\\|')
  inventory+=f"| `{t['toolName']}` | `{s['id']}` | {desc} | {t['readWriteClassification']} | [{t['toolName']}]({t['documentationPath']}) |\n"
inventory+='\n## Task lookup\n\n'+doclink('02-SEO-TOOLS-INVENTORY.md','11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md','Preferred tool and fallback for common tasks')+'\n\nOther capabilities: '+doclink('02-SEO-TOOLS-INVENTORY.md','04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md','Editorial, publishing, internal analytics and comparison services')+'. These are application modules, not additional exposed MCP tools. '+doclink('02-SEO-TOOLS-INVENTORY.md','05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md','Clarity integration')+' and '+doclink('02-SEO-TOOLS-INVENTORY.md','05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md','Merchant Center status')+' have separate evidence boundaries.\n'
put('02-SEO-TOOLS-INVENTORY.md','SEO tools inventory',inventory)

if __name__=='__main__':print(js({'registryTools':sum(len(s['tools']) for s in reg['servers']),'reportCatalog':cat['count'],'scriptCatalog':sc['count']}))
