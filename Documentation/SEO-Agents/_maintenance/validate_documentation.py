"""Local documentation validation only. No browser, provider or application calls.

Run with existing Bing .venv_mcp Python to reuse its installed jsonschema package.
"""
from pathlib import Path
import datetime,hashlib,json,os,re,sys
from urllib.parse import unquote,urlsplit
import jsonschema
D=Path(__file__).resolve().parents[1];R=D.parents[2]
def load(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
errors=[];warnings=[];checks={}
jsons=list(D.rglob('*.json'));parsed={}
for p in jsons:
 try:parsed[p]=load(p)
 except Exception as e:errors.append({'check':'json-parse','path':str(p.relative_to(D)),'errorType':type(e).__name__})
checks['jsonFilesParsed']=len(parsed)
required=['README.md','00-START-HERE.md','01-PROJECT-OVERVIEW.md','02-SEO-TOOLS-INVENTORY.md','12-SECURITY-AND-PERMISSIONS.md','13-ROADMAP-AND-PENDING-TASKS.md','14-GLOSSARY.md','15-RECOVERY-AND-REINSTALLATION.md','TOOL_REGISTRY.json','PROJECT_STATE.json','AGENTS.md','CHANGELOG.md','DOCUMENTATION_COMPLETENESS_REPORT.md']
required += ['11-AI-AGENT-HANDOFF/'+p+'.md' for p in ['MASTER-HANDOFF','QUICK-CONTEXT','CODEX-WORKING-INSTRUCTIONS','OPENCODE-WORKING-INSTRUCTIONS','CHATGPT-CONTEXT-BOOTSTRAP','TASK-TO-TOOL-ROUTER','DOCUMENTATION-UPDATE-PROTOCOL','NEW-TASK-CHECKLIST']]
for name in required:
 if not (D/name).is_file():errors.append({'check':'required-file','path':name})
checks['requiredDocuments']=len(required)
for name in ['TOOL_REGISTRY','PROJECT_STATE']:
 try:jsonschema.Draft202012Validator(parsed[D/'_maintenance'/f'{name}.schema.json']).validate(parsed[D/f'{name}.json'])
 except Exception as e:errors.append({'check':'inventory-schema','path':name,'error':str(e)[:400]})
reg=parsed[D/'TOOL_REGISTRY.json'];toolcount=0;examples=0
basecontracts={x['name']:x for x in parsed[D/'_maintenance/PARSED_TOOL_CONTRACTS.json']['tools']}
bingcontracts=parsed[D/'_maintenance/BING_SOURCE_SCHEMAS.json']
techcontracts={x['name']:x['input_schema'] for x in load(R/'technical_seo_mcp/qualification/second-pilot-stdio-20261205T155721Z/tool-schemas.json')}
claritycontracts={x['name']:x['inputSchema'] for x in load(R/'microsoft_clarity_mcp/security-assessment-2026-12-02/evidence/original/wire-tools-1.json')['tools']}
contractmatches=0
exposed=parsed[D/'_maintenance/EXPOSED_TOOL_DEFINITIONS.json']
wiretools=exposed.get('tools',[]) if isinstance(exposed,dict) else exposed
if wiretools and isinstance(wiretools[0],dict):
 actualnames={x.get('name') for x in wiretools}
else:actualnames=set()
documentednames=set()
for s in reg['servers']:
 if not (D/s['documentationPath']).exists():errors.append({'check':'server-doc','server':s['id']})
 if s.get('sourcePath') and not Path(s['sourcePath']).exists():errors.append({'check':'server-source-path','server':s['id']})
 for t in s['tools']:
  toolcount+=1
  expected=None
  if s['id']=='bing_webmaster':expected=bingcontracts[t['toolName']]['inputSchema']
  elif s['id']=='technical_seo':expected=techcontracts[t['toolName']]
  elif s['id']=='@microsoft/clarity-mcp-server':expected=claritycontracts[t['toolName']]
  elif s['id'] in ['playwright','serpapi']:expected=basecontracts[t['mcpQualifiedName']]['inputSchema']
  if expected is not None:
   if expected!=t['inputSchema']:errors.append({'check':'source-schema-equality','server':s['id'],'tool':t['toolName']})
   else:contractmatches+=1
  else:
   base=basecontracts[t['mcpQualifiedName']]['inputSchema']
   if set(base.get('properties',{}))!=set(t['inputSchema'].get('properties',{})) or base.get('required',[])!=t['inputSchema'].get('required',[]):errors.append({'check':'source-declaration-arguments','server':s['id'],'tool':t['toolName']})
   else:contractmatches+=1
  if t.get('mcpQualifiedName'):documentednames.add(t['mcpQualifiedName'])
  try:jsonschema.Draft202012Validator.check_schema(t['inputSchema'])
  except Exception as e:errors.append({'check':'tool-input-schema','tool':t['toolName'],'error':str(e)[:400]})
  ex=t.get('usageExampleInput')
  if ex is not None:
   problems=list(jsonschema.Draft202012Validator(t['inputSchema']).iter_errors(ex))
   if problems:
    for e in problems:errors.append({'check':'example-input','server':s['id'],'tool':t['toolName'],'field':list(e.path),'error':e.message[:300]})
   else:examples+=1
if actualnames and actualnames!=documentednames:errors.append({'check':'exposed-tool-identity','missing':sorted(actualnames-documentednames),'extra':sorted(documentednames-actualnames)})
checks.update(documentedToolDefinitions=toolcount,exposedNamesMatched=len(documentednames),exampleInputsSchemaValid=examples,sourceContractComparisonsMatched=contractmatches,configuredServers=sum(bool(s.get('registeredId')) for s in reg['servers']),installedUnregisteredServers=sum(not bool(s.get('registeredId')) for s in reg['servers']))
mds=list(D.rglob('*.md'));links=0;anchors=0
jsonblocks=0
for p in mds:
 text=p.read_text(encoding='utf-8-sig')
 for block in re.findall(r'```json\s*\n([\s\S]*?)```',text):
  try:json.loads(block);jsonblocks+=1
  except Exception as e:errors.append({'check':'markdown-json-example','path':str(p.relative_to(D)),'errorType':type(e).__name__})
 text=re.sub(r'```[\s\S]*?```','',text)
 for m in re.finditer(r'(?<!!)\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))\)',text):
  target=m.group(1) or m.group(2)
  if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:',target):continue
  path,_,fragment=target.partition('#');dest=(p.parent/unquote(path)).resolve() if path else p
  links+=1
  if not dest.exists():errors.append({'check':'relative-link','from':str(p.relative_to(D)),'target':target});continue
  if fragment and dest.suffix.lower()=='.md':
   body=dest.read_text(encoding='utf-8-sig')
   ids=set(re.findall(r'<a\s+id="([^"]+)"',body))
   for heading in re.findall(r'^#+\s+(.+)$',body,re.M):
    ids.add(re.sub(r'[^\w\- ]','',heading.lower()).replace(' ','-'))
   anchors+=1
   if unquote(fragment) not in ids:errors.append({'check':'anchor','from':str(p.relative_to(D)),'target':target})
checks.update(markdownFiles=len(mds),localMarkdownLinksChecked=links,anchorsChecked=anchors,markdownJSONBlocksParsed=jsonblocks)
for name,key in [('07-DATA-AND-REPORTS/REPORT_CATALOG.json','entries'),('04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json','entries')]:
 for e in parsed[D/name][key]:
  if not Path(e['path']).exists():errors.append({'check':'catalog-path','catalog':name,'name':e['name']})
checks['catalogPathsChecked']=sum(len(parsed[D/p]['entries']) for p in ['07-DATA-AND-REPORTS/REPORT_CATALOG.json','04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json'])
backlog=parsed[D/'_maintenance/BACKLOG_AND_EVENT_REFERENCES.json']['backlog'];checks['historicalBacklogUniqueIds']=len({x['Unique ID'] for x in backlog})
if len(backlog)!=39 or checks['historicalBacklogUniqueIds']!=39:errors.append({'check':'backlog-count'})
patterns={
 'private-key-block':r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
 'google-api-key':r'AIza[0-9A-Za-z_-]{30,}',
 'jwt-token':r'eyJ[a-zA-Z0-9_-]{12,}\.[a-zA-Z0-9_-]{15,}\.[a-zA-Z0-9_-]{15,}',
 'shopify-token':r'\bshp(?:at|ca|pa|ss)_[0-9a-fA-F]{24,}',
 'oauth-access-token':r'ya29\.[0-9A-Za-z_-]{20,}',
 'credential-url':r'https?://[^\s/<>:@]+:[^\s/<>@]+@',
}
findings=[];secretfiles=0
for p in D.rglob('*'):
 if not p.is_file() or p.suffix not in ['.md','.json','.py','.cjs','.txt']:continue
 secretfiles+=1;text=p.read_text(encoding='utf-8-sig',errors='replace')
 for kind,pattern in patterns.items():
  if re.search(pattern,text):findings.append({'path':str(p.relative_to(D)),'pattern':kind})
 # Generic literal assignments: reject long non-placeholder values for obvious secret keys.
 for m in re.finditer(r'(?im)["\']?(?:api_key|access_token|refresh_token|client_secret|password|private_key)["\']?\s*[:=]\s*["\']([^"\'\r\n]{16,})["\']',text):
  value=m.group(1)
  if not any(x in value.lower() for x in ['placeholder','replace','redact','process.env','environment','credential','example','never','token','password','${','<']):findings.append({'path':str(p.relative_to(D)),'pattern':'sensitive-literal-assignment'})
checks.update(secretPatternFilesScanned=secretfiles,secretPatternFindings=len(findings))
errors.extend({'check':'secret-pattern',**f} for f in findings)
result={'generatedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'mode':'local documentation-only validation; no provider/application execution','checks':checks,'errors':errors,'warnings':warnings,'status':'PASS' if not errors else 'FAIL','limitations':['Pattern scan is not a universal proof against every possible secret encoding; actual credentials were never copied/read for content.','Input examples are schema examples, not proof of resource existence/auth/safe execution.','Source/output schema provenance remains explicit; no hosted tool invocation performed.']}
(D/'_maintenance/DOCUMENTATION_VALIDATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'status':result['status'],'checks':checks,'errorCount':len(errors),'errors':errors[:30]},ensure_ascii=True,indent=2))
