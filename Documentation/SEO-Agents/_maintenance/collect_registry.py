"""Read-only source discovery for documentation. Never imports application servers."""
from pathlib import Path
import ast, copy, datetime, hashlib, json, os, re, zipfile, xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[4]
DOC=ROOT/'itmart24_admin/Documentation/SEO-Agents'
META=DOC/'_maintenance'
NOW=datetime.datetime.now(datetime.timezone.utc).isoformat()
def load(p): return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def save(p,v): Path(p).parent.mkdir(parents=True,exist_ok=True);Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2),encoding='utf-8')
def xlsx_rows(p):
 ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
 with zipfile.ZipFile(p) as z:
  strings=[]
  if 'xl/sharedStrings.xml' in z.namelist():strings=[''.join(x.itertext()) for x in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns)]
  rows=[]
  for row in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('.//m:sheetData/m:row',ns):
   cells={}
   for c in row.findall('m:c',ns):
    col=re.match('[A-Z]+',c.get('r')).group();i=0
    for ch in col:i=i*26+ord(ch)-64
    v=c.find('m:v',ns);inline=c.find('m:is',ns);s=v.text or '' if v is not None else ''.join(inline.itertext()) if inline is not None else ''
    if c.get('t')=='s':s=strings[int(s)]
    cells[i-1]=s
   rows.append([cells.get(i,'') for i in range(max(cells,default=-1)+1)])
  return [dict(zip(rows[0],r)) for r in rows[1:]]

# Exact installed sources, not executable launch or credential loading.
GSC=Path('C:/Users/PRATIKSHAM/AppData/Roaming/uv/tools/gsc-readonly-mcp/Lib/site-packages/gsc_mcp')
GA=Path('C:/Users/PRATIKSHAM/AppData/Roaming/uv/tools/analytics-mcp/Lib/site-packages/analytics_mcp')
def functions(paths):
 result={}
 for p in paths:
  tree=ast.parse(p.read_text(encoding='utf-8-sig'));aliases={}
  for n in tree.body:
   if isinstance(n,ast.Assign):
    for t in n.targets:
     if isinstance(t,ast.Name):aliases[t.id]=n.value
  for n in ast.walk(tree):
   if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)):result[n.name]=(p,n,aliases)
 return result
def field_constraints(n):
 result={}
 if isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id=='Field':
  mapping={'ge':'minimum','le':'maximum','gt':'exclusiveMinimum','lt':'exclusiveMaximum','min_length':'minLength','max_length':'maxLength','pattern':'pattern','description':'description','default':'default'}
  for k in n.keywords:
   if k.arg in mapping:
    try:result[mapping[k.arg]]=ast.literal_eval(k.value)
    except Exception:pass
 return result
def constraints(n,aliases):
 if isinstance(n,ast.Name) and n.id in aliases:return constraints(aliases[n.id],aliases)
 if isinstance(n,ast.Subscript) and isinstance(n.value,ast.Name) and n.value.id=='Annotated' and isinstance(n.slice,ast.Tuple):
  r={}
  for a in n.slice.elts[1:]:r.update(field_constraints(a))
  subtype=n.slice.elts[0]
  if isinstance(subtype,ast.Subscript) and isinstance(subtype.value,ast.Name) and subtype.value.id=='list':
   if 'minLength'in r:r['minItems']=r.pop('minLength')
   if 'maxLength'in r:r['maxItems']=r.pop('maxLength')
  return r
 return {}
sources={
 'google_search_console':functions([GSC/'server.py']),
 'google_analytics':functions(list((GA/'tools').rglob('*.py'))),
 'google_performance':functions([ROOT/'google_performance/server.py']),
}
cfg=load(META/'CONFIGURATION_METADATA.json')['servers']
parsed=load(META/'PARSED_TOOL_CONTRACTS.json')['tools']
tech={x['name']:x for x in load(ROOT/'technical_seo_mcp/qualification/second-pilot-stdio-20261205T155721Z/tool-schemas.json')}
bing=load(META/'BING_SOURCE_SCHEMAS.json')
details={
 'google_search_console':('Google Search Console','Google first-party Search Console','search-performance indexing queries pages canonicals','2026-12-06','gsc-readonly-mcp 0.2.0',str(GSC/'server.py')),
 'google_analytics':('Google Analytics 4','Google Analytics Admin/Data APIs','analytics engagement sessions traffic events funnels','2026-12-06','analytics-mcp 1.1.0',str(GA/'coordinator.py')),
 'google_performance':('Google Performance','PageSpeed Insights v5 and Chrome UX Report','performance lighthouse mobile desktop crux','2026-11-26','google-performance-mcp 1.0.0',str(ROOT/'google_performance/server.py')),
 'playwright':('Playwright browser inspection','Actual browser DOM/network/console observations','browser screenshots rendered-html accessibility responsive','2026-12-03','@playwright/mcp 0.0.86',str(ROOT/'playwright_mcp/node_modules/@playwright/mcp/cli.js')),
 'bing_webmaster':('Bing Webmaster','Microsoft Bing Webmaster API','bing performance queries pages crawl sitemaps links','2026-12-06','ITMart24 Bing MCP 0.2.0',str(ROOT/'bing_webmaster_mcp/bing_webmaster/mcp_server.py')),
 'serpapi':('SerpApi','Remote SerpApi search engines','keyword-research serp competitor paid-quota','2026-12-04','remote version unknown',None),
 'technical_seo':('Technical SEO','Local retained crawl inventories / separately authorized live crawl','technical-seo crawling robots canonicals metadata structured-data reports','2026-12-06','itmart24-technical-seo-mcp 0.1.0',str(ROOT/'technical_seo_mcp/technical_seo/server.py')),
}
def permission(s,n):
 if s=='technical_seo':
  if n in ['seo_start_crawl','seo_resume_crawl']:return 'network-and-local-write; independent owner grant and task authorization required'
  if n in ['seo_plan_crawl','seo_export_report']:return 'local-write'
  if n=='seo_cancel_crawl':return 'local-job-control'
  return 'read-only local'
 if s=='playwright':
  if n in ['browser_fill_form','browser_click','browser_type','browser_press_key','browser_select_option','browser_handle_dialog','browser_evaluate','browser_network_request','browser_navigate','browser_tabs']:return 'potentially state-changing browser/network; task authorization and safeguards required'
  return 'browser/local-artifact operation; not intrinsically harmless'
 if s=='google_performance' and n=='save_performance_baseline':return 'provider read + local immutable baseline write'
 return 'provider read-only' if s not in ['serpapi'] else 'provider read with credit-consuming side effects'
servers=[]
for s,(display,provider,tags,date,version,path) in details.items():
 tools=[]
 for t in [x for x in parsed if x['serverId']==s]:
  n=t['toolName'];t=copy.deepcopy(t);t['registeredIdentifier']=n;t['mcpQualifiedName']=t.pop('name');t['status']='exposed-in-this-session; provider availability not retested';t['capabilityTags']=tags.split();t['sourceLocation']=path;t['sourceLine']=None;t['defaultsAndConstraintsProvenance']='Wire declaration; inspect linked source for provider and semantic validation.'
  if s in sources and n in sources[s]:
   p,node,aliases=sources[s][n];t['sourceLocation']=str(p);t['sourceLine']=node.lineno;t['sourceDescription']=ast.get_docstring(node)
   args=node.args.args;defaults=[None]*(len(args)-len(node.args.defaults))+list(node.args.defaults)
   for arg,default in zip(args,defaults):
    prop=t['inputSchema'].get('properties',{}).get(arg.arg)
    if prop is not None:
     prop.update(constraints(arg.annotation,aliases))
     if default is not None:
      try:prop['default']=ast.literal_eval(default)
      except Exception:pass
   t['defaultsAndConstraintsProvenance']='Exposed declaration plus current installed/source function parameter defaults and Annotated Field constraints; API semantic limits remain in source/client.'
  if s=='bing_webmaster':t['inputSchema']=bing[n]['inputSchema'];t['sourceOperation']=bing[n]['operation'];t['sourceLocation']=str(ROOT/'bing_webmaster_mcp/bing_webmaster/tool_specs.py');t['defaultsAndConstraintsProvenance']='Exact current schema builders from pure tool_specs.py; no client/server started.'
  if s=='technical_seo':t['inputSchema']=tech[n]['input_schema'];t['outputSchema']=tech[n].get('output_schema');t['defaultsAndConstraintsProvenance']='Historical full strict SDK schema capture; current source models and exposed field names checked.'
  t['readWriteClassification']=permission(s,n);t['requiredPermissions']=['Current owner task authorization', 'Existing provider/property access' if s not in ['technical_seo','playwright'] else 'Existing filesystem/network security gates'];t['dataProvider']=provider;t['lastVerifiedAt']=date;t['verificationType']='Historical saved evidence; NOT a fresh account/endpoint test';t['sideEffects']=(['May consume API quota and refresh existing OAuth credentials'] if s in ['google_search_console','google_analytics','bing_webmaster'] else ['May fetch remote pages and create local browser artifacts'] if s=='playwright' else ['May consume SerpApi credits; no requests authorized in documentation task'] if s=='serpapi' else ['See read/write classification; retained-data reads preferred'])
  t['outputSchemaStatus']='Available structured envelope; not every provider row is specified' if t['outputSchema'] is not None else 'No complete output JSON Schema established; see description, declaration and source'
  t['documentationPath']=f'03-MCP-SERVERS/{s}.md#{n.replace("_","-")}'
  t['appropriateUsage']='Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.';t['inappropriateUsage']='Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.'
  t['exampleInputStatus']='See tested-schema examples in server guide; placeholders are not authorization.'
  tools.append(t)
 auth='ADC; shared credential-file reference, read-only Google scopes' if s in ['google_search_console','google_analytics'] else 'Windows DPAPI-protected OAuth; webmaster.read' if s=='bing_webmaster' else 'GOOGLE_PERFORMANCE_API_KEY (process or HKCU environment)' if s=='google_performance' else 'Existing remote client-managed authentication; secret storage not inspected' if s=='serpapi' else 'No personal browser credentials; isolated unauthenticated profile' if s=='playwright' else 'Independent owner signed bounded dispatch grant plus optional sealed Shopify credential reference'
 servers.append({'id':s,'registeredId':s,'displayName':display,'purpose':provider,'status':'configured-and-exposed; historical verification retained','configuration':cfg[s],'sourcePath':path,'configurationPath':'C:/Users/PRATIKSHAM/.codex/config.toml','authenticationType':auth,'credentialReferences':cfg[s].get('credentialReferences',[]),'transport':'streamable HTTP endpoint (client configuration)' if s=='serpapi' else 'STDIO','installedVersion':version,'tools':tools,'permissions':['Task-specific authorization; no blanket production writes'],'cost':'Quota-limited; no paid usage approved' if s not in ['playwright','technical_seo'] else 'Local runtime/storage; network traffic can affect analytics','limitations':['No provider query or tool execution performed for this documentation snapshot','Current configured does not mean currently connected or fully verified'],'documentationPath':f'03-MCP-SERVERS/{s}.md','lastVerifiedAt':date,'verificationEvidenceStatus':'historical','evidenceReferences':['../itmart24_seo_audit/evidence/SOURCE_MANIFEST.json']})

clarity_path=ROOT/'microsoft_clarity_mcp/security-assessment-2026-12-02/evidence/original/wire-tools-1.json'
clarity=load(clarity_path)['tools'];ct=[]
for t in clarity:
 name=t['name'];write=any(x in name for x in ['create-','regenerate-','delete-'])
 ct.append({'toolName':name,'registeredIdentifier':name,'serverId':'@microsoft/clarity-mcp-server','mcpQualifiedName':None,'status':'installed-historical-schema; not configured/exposed in this session','description':t['description'],'inputSchema':t['inputSchema'],'outputSchema':None,'sourceLocation':str(clarity_path),'inputSchemaProvenance':'Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test','readWriteClassification':'remote state-changing' if write else 'auth/local-session state changing' if name in ['login','login-status','logout','select-project'] else 'provider read; privacy-sensitive where recordings are involved','sideEffects':['May create/delete topic reports or authenticate/open browser' if write or name in ['login','logout'] else 'May access sensitive behavior/session data or change selected project'],'requiredPermissions':['Separate registration/security/authentication approval; current integration held'],'dataProvider':'Microsoft Clarity','capabilityTags':['clarity','installed-unregistered','held-security'],'documentationPath':'03-MCP-SERVERS/microsoft_clarity_unregistered.md','lastVerifiedAt':'2026-12-02','verificationType':'Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access'})
servers.append({'id':'@microsoft/clarity-mcp-server','registeredId':None,'displayName':'Microsoft Clarity MCP (installed, held)','purpose':'Potential analytics/recordings/AI-visibility reporting; not an established ITMart24 live data source','status':'installed-unregistered-held-security-and-compatibility','sourcePath':str(ROOT/'microsoft_clarity_mcp/node_modules/@microsoft/clarity-mcp-server'),'configurationPath':None,'authenticationType':'Package supports OAuth or CLARITY_API_TOKEN; ITMart24 account/report access not established','credentialReferences':[],'transport':'Package STDIO entry point; not currently registered','installedVersion':'3.0.0','tools':ct,'permissions':['No registration or execution authorization in this task'],'limitations':['Security assessment: no fully compatible and secure configuration demonstrated; primary unchanged','Historical 2 high advisory findings; candidate schema behavior differences; not freshly rescanned','30 historical tool contracts are not 30 currently exposed tools'],'documentationPath':'03-MCP-SERVERS/microsoft_clarity_unregistered.md','lastVerifiedAt':'2026-12-02','evidenceReferences':[str(clarity_path),str(ROOT/'microsoft_clarity_mcp/security-assessment-2026-12-02/summary.json')]})
registry={'$schema':'./_maintenance/TOOL_REGISTRY.schema.json','schemaVersion':'1.0.0','project':'ITMart24','generatedAt':NOW,'workspaceRoot':str(ROOT),'scope':'Seven locally registered SEO servers plus one installed held Clarity package; unrelated ChatGPT app/plugin servers excluded from ITMart24 connection claims','counts':{'configuredServers':7,'currentlyExposedTools':102,'installedUnregisteredServers':1,'installedUnregisteredToolDefinitions':30,'documentedToolDefinitions':132,'disabledPlaywrightToolIdentifiers':3},'statusVocabulary':{'configured':'Registration exists now; no fresh endpoint test implied','exposed':'Tool declaration is visible in this session','historically-verified':'Dated saved execution evidence exists','locally-implemented':'Source exists; no deployment implied','production-deployed':'Upload/deployment receipt exists','hosted-verified':'Actual rendering or data delivery observed for stated sample/time','unknown':'Evidence not established','held':'Do not enable/use without separately resolving recorded gates'},'servers':servers,'disabledTools':[{'serverId':'playwright','toolName':x,'status':'explicitly-disabled','inputSchema':None,'schemaStatus':'Not exposed; do not enable to acquire schema','reason':'Public website audit safety; unsafe-code/file-transfer controls'} for x in cfg['playwright']['disabled_tools']]}
save(DOC/'TOOL_REGISTRY.json',registry)

backlog=xlsx_rows(ROOT/'itmart24_seo_audit/phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx');assert len(backlog)==39 and len({r['Unique ID'] for r in backlog})==39
events=xlsx_rows(ROOT/'itmart24_seo_audit/phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx');assert len(events)==17
save(META/'BACKLOG_AND_EVENT_REFERENCES.json',{'backlogSource':'itmart24_seo_audit/phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx','backlog':backlog,'proposedEventContractSource':'itmart24_seo_audit/phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx','events':events,'interpretation':'Historical classifications/priorities are unchanged. Deployment updates are recorded separately.'})

catalog=[]
audit=ROOT/'itmart24_seo_audit'
for p in audit.rglob('*'):
 if not p.is_file():continue
 rel=str(p.relative_to(audit)).replace('\\','/')
 # Reference reports/receipts, not redundant complete deployment source trees.
 if any(x in p.parts for x in ['theme-upload','production-before','production-baseline','candidate-readback','live-readback','immediate-predeployment','current-production-json','upload','snapshots','source-review','fixtures','development','tests','logs']):continue
 if p.suffix.lower() not in ['.md','.xlsx','.html','.json','.patch','.sqlite3']:continue
 if p.suffix=='.json' and not any(k in p.name.upper() for k in ['BASELINE','RECEIPT','RESULT','MANIFEST','OPPORTUNIT','ROLLUP','ANALYSIS','COHORT','PERFORMANCE','REGRESSION','BACKLOG']):continue
 phase=rel.split('/')[0] if rel.startswith('phase-') else 'phase-1'
 category='deployment' if 'RECEIPT' in p.name or phase in ['phase-3c2','phase-3d2'] else 'regression' if 'REGRESSION'in p.name or 'TEST_RESULT'in p.name else 'rollback' if 'ROLLBACK'in p.name else 'report'
 catalog.append({'name':p.name,'path':str(p),'relativeAuditPath':rel,'phase':phase,'category':category,'purpose':p.stem.replace('_',' ').replace('-',' '),'generatedAt':None,'filesystemModifiedAt':datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc).isoformat(),'reportingPeriod':None,'dateProvenance':'Exact generation/report period must be taken from document/manifest; filesystem mtime is not observation time','sourceTool':None,'coverage':'Artifact-specific, not whole site','limitations':'Historical evidence; see source document and phase manifest','superseded':True if rel in ['phase-3d2/DEPLOYMENT_RECEIPT.json','phase-3c2/DEPLOYMENT_RECEIPT.json'] else None,'recommendedUsage':'Read before repeating data collection; follow newer receipts for production state'})
# Add authoritative custom-tool acceptance and SQL store references.
for rel in ['technical_seo_mcp/SECOND_PILOT_ACCEPTANCE_REPORT.md','technical_seo_mcp/output/crawls/c76933efc20a441eb110c1aa945cc091/crawl.sqlite3','google_performance/reports/live-integration.json','playwright_mcp/live-verification-2026-12-02/verification-summary.json','bing_webmaster_mcp/README.md','microsoft_clarity_mcp/security-assessment-2026-12-02/summary.json','shopify_theme/docs/reports/clarity-preview/completion-report.md']:
 p=ROOT/rel
 if p.exists():catalog.append({'name':p.name,'path':str(p),'relativeAuditPath':None,'phase':'tool-verification','category':'historical-tool-evidence','purpose':rel,'generatedAt':None,'filesystemModifiedAt':datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc).isoformat(),'reportingPeriod':None,'sourceTool':rel.split('/')[0],'coverage':'Bounded source evidence; read exact report','limitations':'No new call in this documentation task','superseded':None,'recommendedUsage':'Reuse saved tool evidence; not blanket execution authorization'})
save(DOC/'07-DATA-AND-REPORTS/REPORT_CATALOG.json',{'schemaVersion':'1.0.0','generatedAt':NOW,'entries':catalog,'count':len(catalog),'limitations':['Not a copy of all raw artifacts','Unknown dates are null; mtime never substitutes for measurement period','See separate phase manifests for raw dataset parameters/coverage']})

script_rows=[]
for folder in ['itmart24_admin/backend/src/scripts','itmart24_admin/backend/src/services','vendor_portal/backend/services','shopify_theme/scripts']:
 p=ROOT/folder
 if not p.exists():continue
 for f in p.iterdir():
  if f.suffix not in ['.ts','.js','.cjs','.py','.mjs'] or not re.search('seo|editorial|proscons|research|ranking|analytics|shopify|clarity|compare|report',f.name,re.I):continue
  s=f.read_text(encoding='utf-8',errors='replace');flags=sorted(set(re.findall(r'--[a-z][a-z-]+',s)));env=sorted(set(re.findall(r'process\.env\.([A-Z][A-Z0-9_]+)',s)))
  script_rows.append({'name':f.name,'path':str(f),'flagsFoundInSource':flags,'environmentVariableNames':env,'exportedFunctions':re.findall(r'export\s+(?:async\s+)?function\s+(\w+)',s),'sideEffectStatus':'Potential provider/API/database/browser writes. Read source/call graph; never run merely to inspect help.','executionStatus':'Not executed during documentation; deployment status requires separate receipt','documentation':'04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md'})
save(DOC/'04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json',{'generatedAt':NOW,'entries':script_rows,'count':len(script_rows),'discoveryScope':'Top-level matching scripts/services in four relevant source folders. Filename/flag discovery is not full operational validation; nonmatching files may contain dependencies.'})
print(json.dumps({'serversDiscovered':len(servers),'configured':7,'exposedTools':102,'heldClarityTools':len(ct),'documentedToolDefinitions':132,'catalogedReports':len(catalog),'scriptEntries':len(script_rows),'backlog':len(backlog),'events':len(events)}))
