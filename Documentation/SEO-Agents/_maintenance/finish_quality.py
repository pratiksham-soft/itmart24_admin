"""Documentation-only catalog enrichment, readability and completeness reporting."""
from pathlib import Path
import datetime,json,os,re,zipfile,xml.etree.ElementTree as ET
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
def load(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def save(name,x):p=D/name;p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text('# '+title+'\n\nDocumentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local source/configuration/evidence inspection only. No production/provider test was performed.\n\nEvidence: linked current source metadata and dated original reports. Related work: documentation continuity following Phase 3D.2. Limitations are explicit below; this document grants no execution permission.\n\n'+body.strip()+'\n',encoding='utf-8')

# Enrich report generation metadata only from explicit source fields or report text.
cat=load(D/'07-DATA-AND-REPORTS/REPORT_CATALOG.json')
for e in cat['entries']:
 p=Path(e['path'])
 if e.get('generatedAt'):continue
 try:
  if p.suffix=='.json' and p.stat().st_size<5_000_000:
   data=load(p)
   if isinstance(data,dict):
    for key in ['at_utc','generated_at_utc','generatedAt','deployment_confirmed_utc','started_at','at']:
     value=data.get(key)
     if isinstance(value,str) and re.match(r'^20\d\d-\d\d-\d\d(?:T| )',value):e['generatedAt']=value;e['dateProvenance']='Explicit source JSON field '+key;break
    if e.get('reportingPeriod') is None:
     rng={k:data[k] for k in ['start_date','end_date','startDate','endDate','date_range','date_ranges'] if k in data}
     if rng:e['reportingPeriod']=rng
  elif p.suffix=='.md':
   head='\n'.join(p.read_text(encoding='utf-8-sig',errors='replace').splitlines()[:18])
   m=re.search(r'(?im)^(?:Date|Audit date|Generated|As of|Report date)\s*[:=]\s*\*{0,2}(20\d\d-\d\d-\d\d)',head)
   if m:e['generationDate']=m.group(1);e['dateProvenance']='Explicit report date in first18lines; no time/timezone inferred'
  elif p.suffix=='.xlsx':
   with zipfile.ZipFile(p) as z:
    if 'docProps/core.xml' in z.namelist():
     tree=ET.fromstring(z.read('docProps/core.xml'));c=tree.find('{http://purl.org/dc/terms/}created')
     if c is not None:e['documentCreatedAt']=c.text;e['dateProvenance']='Workbook document-properties creation timestamp; reporting period still requires manifest/report'
 except (OSError,ValueError,zipfile.BadZipFile):pass
save('07-DATA-AND-REPORTS/REPORT_CATALOG.json',cat)

for folder,title,intro in [('03-MCP-SERVERS','MCP server references','Seven registered servers,102exposed tools and one held installed Clarity package with30historical definitions. Full tool inputs/outputs and source provenance follow.'),('05-EXTERNAL-INTEGRATIONS','External integration guides','Start with the business question, then choose the first-party source. An installed package or discussed integration is not automatically connected.'),('04-CUSTOM-SEO-TOOLS','Existing custom SEO capabilities','Reuse these projects and application modules before developing another connector, editorial system or analytics emitter.')]:
 name=folder+'/README.md';b='## Level 1 - Purpose\n\n'+intro+'\n\n## Level 2 - Read the relevant guide\n\n'
 for p in sorted((D/folder).glob('*.md')):
  if p.name=='README.md':continue
  title0=p.read_text(encoding='utf-8').splitlines()[0].lstrip('# ');b+='- '+link(name,p,title0)+'\n'
 b+='\n## Level 3 - Contracts and safety\n\n'+dl(name,'TOOL_REGISTRY.json','Machine tool contracts')+' | '+dl(name,'PROJECT_STATE.json','Dated project status')+' | '+dl(name,'12-SECURITY-AND-PERMISSIONS.md','Permissions/security')+'. Source and examples do not authorize execution.\n'
 put(name,title,b)

# Fix dense shorthand in explanatory prose only; preserve code, JSON, identifiers and links.
replacements={
 'Explicitdeployment':'Explicit deployment','publishauthorization':'publication authorization','themeIDs':'theme IDs',
 'Property509815873':'Property 509815873','enddate':'end date','Pre/postcomplete':'Pre/post complete',
 'Previousend=start-1':'Previous period end = current start minus 1 day',
 'Previousstart=previousend-27':'Previous period start = previous end minus 27 days',
 'Set28-day start=end-27':'Set the 28-day start to the end date minus 27 days',
 'searchtype':'search type','Outerjoin':'Join both lists while retaining unmatched rows',
 'lastcrawl':'last crawl','Read3B.3':'Read Phase 3B.3','November26':'November 26',
 'mainthread':'main thread','JSON-LDblock':'JSON-LD block','appentity':'app entity',
 'plantext':'plan text','linkdata':'link data','FindingID':'Finding ID',
 'businessproblem':'business problem','currentbehavior':'current behavior','smallestscope':'smallest scope',
 'prohibitedchanges':'prohibited changes','actualimplementation':'actual implementation',
 'currentdiff':'current diff','originaltests':'original tests','expectedbusinessbehavior':'expected business behavior',
 'appliedhunks':'applied hunks','authorizedfocusedgaps':'authorized focused gaps','Retainfailedcases':'Retain failed cases',
 'Captureimmediatebaseline':'Capture the immediate baseline','Stageonly':'Stage only',
 'InspectstructuredCLIerrors':'Inspect structured CLI errors','Readbackhashes':'Read back and compare hashes',
 'Publishonlyifauthorized':'Publish only if authorized','Boundedhostedchecks':'Perform bounded hosted checks',
 'Preserveevidence':'Preserve evidence','Exit0cancontainrejectedfile':'Exit code 0 can contain a rejected file',
 'neveruseallowlivewithoutcurrent':'never use --allow-live without current',
 'equivalentcomplete':'equivalent complete','stablecohorts':'stable cohorts','technicaloutputfirst':'technical output first',
 'Allowsearchrecrawl/reportinglag':'Allow for search recrawling and reporting lag',
 'Analyzequery/page/device/countrychanges':'Analyze query/page/device/country changes',
 'Keepoutboundseparate':'Keep outbound referrals separate','Documentconfounders':'Document other factors that could affect the result',
 'causationfromonebefore':'causation from one before','Loadbootstrap':'Load the bootstrap context',
 'datedstate':'dated state','Inspectexistingreports':'Inspect existing reports','Verifyonlynecessarycurrentfacts':'Verify only necessary current facts',
 'Preservehistory':'Preserve history','Chooseonenexttask':'Choose one next task','Updatehandoffafterwork':'Update the handoff after work',
 'CoreWebVitals':'Core Web Vitals','roughly8':'roughly 8','all39':'all 39','to39':'to 39',
 'not128independent':'not 128 independent','in3C.2':'in Phase 3C.2','53/56native':'53/56 native',
 '54/56Shopify':'54/56 Shopify','cases20':'cases 20','native44':'native 44',
 '265complete-policy':'265 complete-policy','29before':'29 before','Phase1':'Phase 1','Phase2':'Phase 2',
 'Phase3':'Phase 3','Phase4':'Phase 4','NVMe4VPS':'NVMe 4 VPS','zero current directsales':'zero current direct sales',
 '3C.2':'3C.2','product200':'product 200','403Cloudflare':'403 Cloudflare','200correct':'200 correct',
 '2026at':'2026 at','7days':'7 days','28days':'28 days','90days':'90 days',
 'no_cache': 'no_cache',
 'nonbrowser':'non-browser','nontext':'non-text','nonblank':'nonblank','firstpage':'first page',
 '28day':'28-day','7day':'7-day','90day':'90-day',
 'complete28':'complete 28','complete7':'complete 7','complete90':'complete 90',
 'HTTP200':'HTTP 200','HTTP403':'HTTP 403','HTTP429':'HTTP 429','HTTP500':'HTTP 500','HTTP503':'HTTP 503',
 'productJSONLD':'product JSON-LD','productJSONLD':'product JSON-LD','JSONLD':'JSON-LD',
 'rawHTML':'raw HTML','realHTML':'real HTML','realURLs':'real URLs','allentities':'all entities',
 'allfalsegates':'all false gates','defaultseller':'default seller','variantstock':'variant stock','freephysicalshipping':'free physical shipping',
 'ratingwithoutreviews':'rating without reviews','currentdirectsales':'current direct sales','directsales':'direct sales',
 'completeperiod':'complete period','completewindowsandseasonality':'complete windows and seasonality','completewindows':'complete windows',
 'sourceinputs':'source inputs','testresults':'test results','precomposed':'precomposed',
 'firstCLICK':'first CLICK','readbackhashes':'readback hashes','baseline/merchantsettings':'baseline/merchant settings',
 'target/upload/readback/publication/smoke':'target/upload/readback/publication/smoke',
 'readsecondpilotacceptance':'read second-pilot acceptance','secondpilotacceptance':'second-pilot acceptance',
 'list/get job':'list/get job','typedpages':'typed pages','start/resume/create grant':'start/resume/create grant',
 'jobid':'job ID','signedrelease':'signed release','livecredentials':'live credentials',
 'actualsource':'actual source','actualHTML':'actual HTML','actualtimestamp':'actual timestamp',
 'actualcollection':'actual collection','allowedhosts':'allowed hosts','allowedroutes':'allowed routes',
 'allowedhosts/routes/budget':'allowed hosts/routes/budget','exactallowedhosts':'exact allowed hosts',
 'taskbudget':'task budget','providererrors':'provider errors','requestcount':'request count',
 'noindex31':'noindex 31','schemafields':'schema fields','richresult':'rich result','merchanteligibility':'merchant eligibility',
 'placeholderzero':'placeholder zero','freeforever':'free forever','trialmeans':'trial means','unknownfacts':'unknown facts',
 'product403':'product 403','homepage200':'homepage 200','product/appinjection':'product/app injection',
 'actor/source':'actor/source','getproperly':'get properly','rawdata':'raw data',
 'exactdates/timezone':'exact dates/timezone','returnedcoverage':'returned coverage','retrievaltime':'retrieval time',
 'reportingperiod':'reporting period','Filesystemmtime':'Filesystem mtime','latestreceipt':'latest receipt',
 'preservedirty':'preserve dirty','identifyone':'identify one','sourcefile':'source file',
 'readbackhashes':'readback hashes','currentexplicitauthorization':'current explicit authorization',
 'unpublishedtheme':'unpublished theme','onlyapprovedfiles':'only approved files','approvedfiles':'approved files',
 'requiredfacts':'required facts','criticaldefect':'critical defect','sourceimplementation':'source implementation',
 'metaoutput':'meta output','emptycollection':'empty collection','populatedcollection':'populated collection',
 'currentcontent':'current content','officialfacts':'official facts','fakeclaims':'fake claims',
 'discoveryand':'discovery and','source/evidence':'source/evidence','stoprepeated':'stop repeated',
 'retainedURL':'retained URL','intentand':'intent and','browsergate':'browser gate','allfalse':'all false',
 'themefiles':'theme files','useragent':'user agent','longestmatching':'longest matching','frontend':'frontend',
 'backend':'backend','sourceId':'sourceId','page1':'page 1','page2':'page 2','page3':'page 3',
 'inputcontract':'input contract','casedifferences':'case differences','datasetssaved':'datasets saved',
 'onebounded':'one bounded','scope/date/timezone':'scope/date/timezone','minimumpayload':'minimum payload',
 'WALmustnotbeignored':'WAL must not be ignored','newchatcannotreadlocalfilesautomatically':'new chat cannot read local files automatically',
 'OldthemeIDisdatedevidence':'Old theme ID is dated evidence','beforeaftercomparison':'before/after comparison',
 'No immediate rank guarantee or causationfromonebeforeaftercomparison':'No immediate rank guarantee or causation from one before/after comparison',
 'separatefromsale':'separate from sale','verifiedsource':'verified source','serverconfimed':'server-confirmed',
 'one smallest':'one smallest','surfacequestions':'surface questions',
 'evidencebased':'evidence-based','rowlimit':'row limit','unknownfields':'unknown fields',
 'ownerapproved':'owner-approved','sentencefragments':'sentence fragments',
 'donotrebuild':'do not rebuild','seedURLs':'seed URLs','catalogwide':'catalog-wide',
 'onecorrect':'one correct','homepage/product':'homepage/product',
}
def prosefix(line):
 # Split inline-code and links out so paths/tool names/anchors cannot change.
 parts=re.split(r'(`[^`]+`|\[[^\]]*\]\((?:<[^>]*>|[^)]*)\))',line)
 for i in range(0,len(parts),2):
  t=parts[i]
  for before,after in replacements.items():
   if before!=after:t=t.replace(before,after)
  t=re.sub(r'(?<![\w/.-])(\d+)(?=(?:clicks|click|impressions|sessions|users|days|seconds|minutes|tools|schemas|files|rows|cases|sources|reports|requests|retrievals|assertions|fixtures|products|collections|children|backlog|original|additional|focused|final|complete|source|navigation|legacy|native|Shopify|proposed|historical|event|returned|API|UTC|IST|passed|skipped|high|changed|unrelated|other|readback|JSON|HTTP|byte|form|utility|storage|links|redirect|rout|model|year|month))',r'\1 ',t)
  t=re.sub(r',(?=[A-Za-z])',', ',t)
  parts[i]=t
 return ''.join(parts)
for p in D.rglob('*.md'):
 if '_maintenance' in p.parts:continue
 lines=p.read_text(encoding='utf-8').splitlines();fence=False;out=[]
 for line in lines:
  if line.startswith('```'):fence=not fence;out.append(line);continue
  out.append(line if fence else prosefix(line))
 p.write_text('\n'.join(out)+'\n',encoding='utf-8')

# Completeness report: it is explicit if final local validation has not yet passed.
validation=load(D/'_maintenance/DOCUMENTATION_VALIDATION.json') if (D/'_maintenance/DOCUMENTATION_VALIDATION.json').exists() else None
preserve=load(D/'_maintenance/PRESERVATION_VALIDATION.json')
reg=load(D/'TOOL_REGISTRY.json');sc=load(D/'04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json')
name='DOCUMENTATION_COMPLETENESS_REPORT.md'
put(name,'Documentation completeness and local validation',f'''
## Level 1 - What was created

This is an actual permanent knowledge base, not a proposed folder structure. It explains existing tools for beginners, provides practical instructions and preserves technical contracts for developers/agents. It does not claim every tool is connected today or every historical source is complete.

## Level 2 - Actual scope and counts

| Item | Count / meaning |
|---|---|
| Registered SEO MCP servers | 7, confirmed current local configuration |
| Tools exposed in this session | 102, exact identifiers matched to declarations |
| Additional installed server package | 1 held/unregistered Microsoft Clarity package |
| Held Clarity historical tool definitions | 30, no verified ITMart24 reporting access |
| Total documented tool definitions | 132; not 132 currently usable tools |
| Disabled browser identifiers | 3 separately documented, not exposed/enabled |
| Custom SEO project/capability families | 5: Technical SEO, Google Performance, Bing, secured Playwright wrapper and Admin SEO/editorial/analytics |
| Additional application integration projects | Shopify theme and Vendor Portal; held Clarity wrapper documented separately |
| Source-discovered reusable modules | {sc['count']}; modules, not additional MCP tools or approved jobs |
| Practical how-to guides | 24 |
| Standard workflows | 8 |
| Agent handoff documents | 8 |
| Glossary entries | 60 |
| Selected report/dataset references | {cat['count']}; originals remain in place, no wholesale copies |
| Historical phases cataloged | 13: Phase1,2,3A,3B.1,3B.2,3B.3,3B.4,3B.4A,3B.4B,3C.1,3C.2,3D.1,3D.2 |
| Original backlog rows/unique IDs | 39, priorities/classifications retained |
| Existing proposed event contract | 17 events; proposal is not deployed emitter proof |
| Known troubleshooting topics | 16 plus HTTP status guidance |
| Existing source files hash-verified unchanged | 3,498 across seven protected project scopes |
| Historical audit files hash-verified unchanged | 4,184 |

External systems covered: Google Search Console; GA4/Admin/Data APIs; PageSpeed/Lighthouse; CrUX; Bing Webmaster; Clarity integration and held reporting package; SerpApi; Shopify CLI/catalog/metafields; Firebase/Firestore and internal analytics. Merchant Center has its own explicit unverified/no-established-dedicated-registration status, not a claimed connected account. Ads/Meta/Customer Events/app pixels are documented as collection/ownership boundaries, not invented reporting connections.

## Level 3 - Validation, limitations and preservation

The canonical local results are linked below. Recorded documentation validation status: **{validation['status'] if validation else 'PENDING'}**. Checks cover required documents, parseable inventories, input schema/example checks, tool-name/source-contract matches, local links/anchors/catalog paths, fenced JSON examples and secret scans. These are documentation checks, not provider connection or hosted-rendering tests. Preservation validation: **{preserve['status']}**, {preserve['protectedFilesTotal']} explicitly inventoried source/history files unchanged, recorded Git HEADs and Codex configuration unchanged. This is bounded source/artifact preservation, not a universal claim about every computer file.

No application source, historical audit artifact, MCP configuration or production record was modified. All generated files and helper code reside in this SEO-Agents directory. No new SEO tool/connector, package installation, credential, crawler or backend job was developed/executed. Documentation helpers parse/write documentation only. Official OpenAI documentation was consulted for Codex MCP/AGENTS behavior; no private performance queries, paid API credits, browser runs, production HTTP/API calls or deployments were made for this task.

Secret validation scans known credential patterns/literal assignments without printing matched values. Actual private keys/tokens/passwords/cookies were never copied into the knowledge base. Google credential structure/type was inspected without retaining credential-bearing values. Bing token-file metadata is protected by existing ACL; no decryption/elevation/change was attempted. Pattern scanning cannot prove absence of every conceivable encoded secret; secure handling plus source provenance remain essential.

### Missing evidence and unverified capabilities

- No fresh provider startup/readiness or account tests were run; historical verification dates are clearly labeled.
- Clarity installed-package30 schemas are historical; current ITMart24 reporting access is not established and registration remains held.
- Merchant Center account/feed connection not established; tool availability in a general plugin catalog is not configured access.
- Full remote SerpApi internal implementation/version/auth balance not established; no paid request made.
- Product-hosted commercial JSON-LD and app-injected entities remain unverified after Cloudflare403; homepage200 and four-file readback are separate evidence.
- Browser independent review/effective sandbox/default-deny isolation remains blocked; no workaround runner or privilege escalation.
- Metadata20/40 and native44 remain unresolved; no current owner-inspected product established the failing hexadecimal input.
- Vendor authoritative currency/customer-visible applicable refund policy contract remains incomplete; numeric offer/policy gates stay false.
- Admin generator frozen-lock/full-worker/body-update/API-persistence acceptance remains pending; no live refresh executed.
- Five GA4 purchase events, pixel ownership/cross-domain attribution and actual verified commercial outcomes remain unresolved.
- Historical May loss cause and historical production/catalog execution records remain unestablished; no penalty/whole-decline causation claim.
- Owner sitemap exclusions described as5,530 and5,532: preserve approximately5.53k and precision discrepancy; raw report supporting exact distinction was not located.
- Unknown report generation/reporting dates remain null; filesystemmtime is not observation time. Repository/off-machine backup coverage and some deployment states remain unavailable, not invented.

### Conflicting historical records handled explicitly

Older Technical SEO schema2/fixture-only notes are not current schema4/3 and accepted representative-pilot capability. The accepted pilot does not authorize a new grant. analytics-mcp/google-analytics-mcp are aliases, not separate connectors. A browser folder labeledDecember2 contains aDecember3 execution timestamp. Early3C.2 failed/retried uploads and earlier3D.2 blocked publication are retained; December7 direct-live receipt is the latest established deployment state. The unpublished commercial candidate is intentionally not the live theme. Owner-current Admin fields do not independently prove historical stored metadata values.

### Validation artifacts

'''+dl(name,'_maintenance/DOCUMENTATION_VALIDATION.json','Local documentation checks')+' | '+dl(name,'_maintenance/PRESERVATION_VALIDATION.json','Source/history/config preservation')+' | '+dl(name,'_maintenance/SCHEMAS-AND-PROVENANCE.md','Schema/collector provenance')+' | '+dl(name,'07-DATA-AND-REPORTS/REPORT_CATALOG.json','Report catalog')+'\n\n### Files created\n\nA full linked human-document index is in README; machine/supporting files are cataloged below. All are inside the authorized directory.\n')

files=sorted(p for p in D.rglob('*') if p.is_file())
with (D/name).open('a',encoding='utf-8') as f:
 f.write(f'\nCurrent generated file count: **{len(files)}** ({sum(p.suffix==".md" for p in files)} Markdown documents; remaining files are JSON inventories/evidence or documentation helper source). No binary credentials, recordings or source copies are included.\n\n')
 for p in files:f.write('- '+link(name,p,str(p.relative_to(D)).replace('\\','/'))+'\n')
print(json.dumps({'files':len(files),'markdown':sum(p.suffix=='.md' for p in files),'reportReferences':cat['count'],'scriptModules':sc['count'],'validationStatusRead':validation['status'] if validation else None}))
