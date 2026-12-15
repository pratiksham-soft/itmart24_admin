"""Documentation-only state/schema/index generation. Never executes application code."""
from pathlib import Path
import datetime,json,os,re,subprocess
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
NOW=datetime.datetime.now(datetime.timezone.utc).isoformat()
def load(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def save(name,obj):p=D/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body):
 (D/name).write_text('# '+title+'\n\nDocumentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local source/configuration/evidence inspection 2026-12-07; no fresh provider or production test.\n\nEvidence: machine metadata, actual source paths and linked historical receipts. Related work: Phase1-3D.2; this documentation-only continuity task. Limitations: dated state is not an evergreen live lookup.\n\n'+body.strip()+'\n',encoding='utf-8')

reg=load(D/'TOOL_REGISTRY.json');integrity=load(D/'_maintenance/SOURCE_INTEGRITY_BASELINE.json')
gitmeta={}
for name,base in integrity['projects'].items():
 p=R/name
 result=subprocess.run(['git','status','--porcelain=v1','-uall'],cwd=p,capture_output=True,text=True,encoding='utf-8',errors='replace')
 # Git outside an owned project may resolve workspace root: record root explicitly.
 top=subprocess.run(['git','rev-parse','--show-toplevel'],cwd=p,capture_output=True,text=True,encoding='utf-8',errors='replace')
 branch=subprocess.run(['git','branch','--show-current'],cwd=p,capture_output=True,text=True,encoding='utf-8',errors='replace')
 gitmeta[name]={'sourcePath':str(p),'HEAD':base.get('HEAD'),'branch':branch.stdout.strip() if branch.returncode==0 else None,'resolvedGitRoot':top.stdout.strip() if top.returncode==0 else None,'gitStatus':result.stdout.splitlines() if result.returncode==0 else None,'statusMeaning':'Read-only status; existing dirty changes preserved; documentation additions may appear in Admin','deploymentStatus':'See dated implementation/deployment evidence, not HEAD'}
save('_maintenance/REPOSITORY_METADATA.json',gitmeta)
receipt=A/'phase-3d2/direct-live-2026-12-07/DEPLOYMENT_RECEIPT.json';dep=load(receipt)
implementations=[
 {'phase':'phase-3b1','backlogId':'TECH-006','status':'production-deployed; full browser-runtime acceptance not established','files':['assets/global.js']},
 {'phase':'phase-3b2','backlogId':'TECH-004','subfinding':'robots_feed_prefix','status':'production-deployed; preserve full original TECH-004 history','files':['templates/robots.txt.liquid']},
 {'phase':'phase-3b3','backlogId':'TECH-004','relatedId':'P2-SRC-001','status':'production-deployed subset; platform routing/localization edge cases remain','files':['layout/theme.liquid']},
 {'phase':'phase-3b4','backlogId':'TECH-002','historicalPriority':'P2','status':'production-deployed; provisional semantic acceptance','files':['layout/theme.liquid','snippets/meta-tags.liquid'],'remainingCases':['20','40','44-native-LiquidJS']},
 {'phase':'phase-3b4a','backlogId':'TECH-002','status':'accepted read-only investigation; no source implementation','files':[]},
 {'phase':'phase-3b4b','backlogId':'TECH-002','historicalPriority':'P2','status':'locally-implemented; undeployed; no live refresh execution authorized','files':['backend/src/scripts/refreshShopifyProductSeoCopy.ts']},
 {'phase':'phase-3c2','backlogId':None,'status':'theme deployed; prior failure/retry and syntax fix retained','files':['snippets/product-variant-options.liquid']},
 {'phase':'phase-3d1/3d2','backlogId':None,'status':'commercial correction production-deployed; hosted product/app JSON-LD not verified','files':['snippets/product-structured-data.liquid','sections/main-product.liquid','sections/main-product-copy.liquid','sections/featured-product.liquid']}
]
for i in implementations:
 phase=i['phase'].split('/')[0];i['evidencePath']=str(A/phase/('METADATA_EVIDENCE_REQUEST.md' if phase=='phase-3b4a' else 'DEPLOYMENT_REPORT.md' if phase=='phase-3c2' else 'IMPLEMENTATION_REPORT.md'))
state={'$schema':'./_maintenance/PROJECT_STATE.schema.json','schemaVersion':'1.0.0','project':'ITMart24','website':'https://itmart24.com/','documentationVersion':'1.0.0','lastUpdatedAt':NOW,'statusAsOf':'2026-12-07; local inspection only; remote state from dated receipt','workspaceRoot':str(R),'repositories':gitmeta,'production':{'status':'last-established-from-retained-receipt; not re-queried during documentation','theme':dep['live_theme'],'lastVerifiedAt':dep['deployment_confirmed_Asia_Calcutta'],'evidencePath':str(receipt),'unpublishedCandidate':dep['preserved_themes']['unpublished_candidate'],'rollbackThemes':dep['preserved_themes']['backups'],'uploadedFourFilesByteIdentical':True,'otherFilesUnchanged':459,'totalReadbackFiles':463,'hostedProductJSONLDStatus':'not verified: Cloudflare HTTP403 challenge','homepageStatusAtReceipt':200,'currentUnqueriedLiveState':None},'integrations':[{'serverId':s['id'],'status':s['status'],'configured':s.get('registeredId') is not None,'exposedToolCount':len(s['tools']) if s.get('registeredId') else 0,'lastHistoricalVerification':s.get('lastVerifiedAt'),'freshProviderVerificationDuringDocumentation':False,'documentationPath':s['documentationPath']} for s in reg['servers']],'completedImplementations':implementations,'locallyImplementedUndeployed':['phase-3b4b Admin upstream SEO generator'],'productionDeployed':['Theme slideshow safety','Robots feed-prefix correction','Collection/blog pagination canonical and pagination-only noindex correction','Provisional theme metadata correction','Variant render argument syntax fix','Conservative commercial JSON-LD four-file correction'],'remainingVerificationWork':['Product hosted JSON-LD and app-injected entities','Theme hexadecimal semantic cases20/40; native LiquidJS44','Browser independent review/effective sandbox/default-deny collection isolation','Actual mobile/runtime/customer-journey checks','Admin frozen-lock dependency/full worker/API persistence/body-update and --force integration','GA4 purchase classification and pixel ownership'],'knownBlockers':['Product HTTP403 challenge in latest receipt; earlier candidateHTTP429','No approved browser default-deny routing with current MCP','Currency/customer-visible applicable refund policy contracts incomplete'],'deferredTasks':['Historical May deployment/catalog execution evidence and cause','Catalog SEO editorial repair','Commercial provider/seller classification','Vendor currency/policy synchronization','Internal links','Mobile performance','Empty-collection development','Verified commercial attribution'],'currentRoadmapPhase':{'id':'Phase4A','status':'proposed next; not executed/authorized by documentation','purpose':'Search Console-driven organic growth opportunity identification'},'nextRecommendedAction':'Separately scope Phase4A using existing GSC query-page data and retained opportunity workbook; collect only genuinely missing current complete-period evidence.','agentResponsibilities':{'OpenCode':'Major implementation/new functionality/complex refactoring, reusing existing capabilities','Codex':'Existing MCP data, independent verification, focused fixes/regressions, authorized deployment and continuity','ChatGPT':'Strategy, requirements, interpretation and business decisions','coordination':'Sequential implementation/verification; no concurrent same-file editing'},'authoritativeBusinessRules':{'currentDirectSellingProductCount':0,'priceDoesNotProveSeller':True,'variantAvailableDoesNotProveExternalStock':True,'vendorPricingMayBeLegitimate':True,'unknownPricingIsNotZero':True,'affiliateClickIsNotSale':True,'futureDirectSalesRequire':['explicit owner-approved designation','genuine compatible ITMart24 purchasing mechanism'],'currentDirectSalesGates':dep['commercial_gates'],'unsupportedShippingReturnsRefundsWarrantyGuarantees':'omit; never fabricate','emptyCollectionNoindex':'intentional; preserve'},'historicalBaselines':{'reference':'07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md','notCurrentMetrics':True,'gscPrebreak':{'start':'2026-04-25','end':'2026-05-22','impressions':90098,'clicks':85,'timezone':'America/Los_Angeles'},'gscPostbreak':{'start':'2026-05-24','end':'2026-06-20','impressions':6634,'clicks':12,'timezone':'America/Los_Angeles'},'causeStatus':'unresolved'},'backlog':{'originalRecords':39,'originalWorkbook':str(A/'phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx'),'historicalIdsPrioritiesPreserved':True,'statusOverlay':'09-IMPLEMENTATION-HISTORY/README.md'},'documentationReferences':['README.md','11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md','11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md','TOOL_REGISTRY.json','AGENTS.md','DOCUMENTATION_COMPLETENESS_REPORT.md'],'noNewProviderQueriesOrProductionChanges':True}
save('PROJECT_STATE.json',state)

toolSchema={'type':'object','required':['toolName','serverId','description','inputSchema','readWriteClassification','sideEffects','dataProvider','documentationPath'],'properties':{'toolName':{'type':'string'},'serverId':{'type':'string'},'description':{'type':'string'},'inputSchema':{'type':'object'},'outputSchema':{'type':['object','null']},'sideEffects':{'type':'array','items':{'type':'string'}},'capabilityTags':{'type':'array','items':{'type':'string'}},'usageExampleInput':{'type':'object'}},'additionalProperties':True}
save('_maintenance/TOOL_REGISTRY.schema.json',{'$schema':'https://json-schema.org/draft/2020-12/schema','title':'ITMart24 documented tool registry1.0','type':'object','required':['schemaVersion','project','generatedAt','workspaceRoot','servers','counts','disabledTools'],'properties':{'schemaVersion':{'const':'1.0.0'},'project':{'const':'ITMart24'},'generatedAt':{'type':'string'},'workspaceRoot':{'type':'string'},'counts':{'type':'object'},'servers':{'type':'array','items':{'type':'object','required':['id','status','sourcePath','configurationPath','authenticationType','tools','documentationPath','evidenceReferences'],'properties':{'id':{'type':'string'},'registeredId':{'type':['string','null']},'sourcePath':{'type':['string','null']},'configurationPath':{'type':['string','null']},'tools':{'type':'array','items':toolSchema}},'additionalProperties':True}},'disabledTools':{'type':'array'}},'additionalProperties':True})
save('_maintenance/PROJECT_STATE.schema.json',{'$schema':'https://json-schema.org/draft/2020-12/schema','title':'ITMart24 project state1.0','type':'object','required':['schemaVersion','project','website','lastUpdatedAt','repositories','production','integrations','completedImplementations','remainingVerificationWork','agentResponsibilities','authoritativeBusinessRules','backlog'],'properties':{'schemaVersion':{'const':'1.0.0'},'project':{'const':'ITMart24'},'website':{'type':'string'},'repositories':{'type':'object'},'production':{'type':'object','required':['status','theme','lastVerifiedAt','evidencePath']},'integrations':{'type':'array'},'completedImplementations':{'type':'array'},'remainingVerificationWork':{'type':'array'},'authoritativeBusinessRules':{'type':'object'},'backlog':{'type':'object','properties':{'originalRecords':{'const':39}}}},'additionalProperties':True})

put('_maintenance/SCHEMAS-AND-PROVENANCE.md','Machine inventories, schema provenance and maintenance',r'''
## Level 1 - A labeled map for agents

TOOL_REGISTRY tells an agent which existing helper to use. PROJECT_STATE tells it what is done, held or unknown. Neither is a credential store or permission grant. Unknown values remain null.

## Level 2 - Files and interpretation

- TOOL_REGISTRY.schema.json validates registry structure; PROJECT_STATE.schema.json validates state structure. schemaVersion1.0.0 uses JSON Schema2020-12. Additional metadata fields are allowed for maintainability; required identity/status/provenance fields remain mandatory.
- EXPOSED_TOOL_DEFINITIONS.json retains actual102 tool declarations exposed to this session, without calling tools. PARSED_TOOL_CONTRACTS.json retains AST-derived argument/return schemas.
- Source defaults/Annotated constraints overlay GSC/GA4/performance declarations. Bing schemas come from the pure schema-builder module, not client startup. Technical strict inputs come from the accepted second-pilot wire snapshot; source/rules have separate current review.
- Clarity30 contracts come from original installed-package historical wire schemas. It is unregistered/held, not exposed. Disabled Playwright3 names are separate with null schemas; they were not enabled to retrieve definitions.
- A generic output object means structured fields were not fully established; do not invent a provider row contract. Exact original TypeScript declaration is retained where available.
- usageExampleInput is an inert schema example. Job/grant/path placeholders require real authorized identifiers. Schema-valid does not prove the resource exists, its signature is valid, permission exists or the command is safe to execute.
- Report/catalog counts are selected artifact references, not all files or unique products. Script counts are source modules found by filename/body signatures, not independently callable tools.

## Level 3 - Reproduction and safety

extract_contracts.cjs parses existing declarations with installed TypeScript; collect_registry.py statically reads source/Excel; build_knowledge_base.py and write_* scripts create documentation. They never run refresh jobs, launch browsers or call providers. No SEO tool was developed: these are documentation generators/validators only.

Do not automatically rerun collectors after every task: current installation/config/state might differ and require evidence review. Some content generators intentionally represent the December7 snapshot and could overwrite later manual documentation. Prefer targeted edits per update protocol. Preserve historical inputs/results and update metadata deliberately. Configuration metadata deliberately records only safe commands/arguments, variable names, public project identity and credential references; no secret values.

Source-integrity baseline records hashes before documentation edits. Final preservation validation compares the protected source/artifact/config files and Git heads; it does not prove nobody else changed an unlisted unrelated file or that every source implementation is correct. Documentation link/JSON/secret scans are local checks, not a new audit or integration qualification.
''')

# README is generated last so its TOC covers every main human document.
files=sorted(p for p in D.rglob('*.md') if '_maintenance' not in p.parts and p.name!='README.md' or (p.name=='README.md' and p.parent!=D and '_maintenance' not in p.parts))
readme=r'''
**Before developing, installing or configuring any SEO or analytics tool for ITMart24, consult this documentation and the existing TOOL_REGISTRY.json inventory.**

## Level 1 - The permanent starting point

This is ITMart24's shared SEO memory: explanations, actual tools/contracts, existing reports, implementation/deployment history, security boundaries and next tasks. It exists so a new human or AI does not build the same connector, repeat a full audit or lose the distinction between local code and production evidence. Beginners get plain explanations first; practical users get recipes; developers get schemas, source paths and limits.

The observation date is December7,2026. Seven registered SEO MCP servers expose102 tools; a separate installed held Clarity package has30 historical definitions. No fresh provider readiness checks, crawls or production requests were made for this documentation. Historical data remains historical.

## Level 2 - Choose your starting point

'''
for target,label in [('00-START-HERE.md','Absolute beginner: five-minute start'),('01-PROJECT-OVERVIEW.md','Business, architecture and repositories'),('02-SEO-TOOLS-INVENTORY.md','Human tool inventory'),('11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md','New developer/agent: comprehensive handoff'),('11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md','Short context for an interrupted conversation'),('PROJECT_STATE.json','Latest evidence-supported dated project state'),('TOOL_REGISTRY.json','Machine tool registry with exact inputs'),('11-AI-AGENT-HANDOFF/OPENCODE-WORKING-INSTRUCTIONS.md','OpenCode role and workflow'),('11-AI-AGENT-HANDOFF/CODEX-WORKING-INSTRUCTIONS.md','Codex role and workflow'),('11-AI-AGENT-HANDOFF/CHATGPT-CONTEXT-BOOTSTRAP.md','Ready-to-copy prompt for a new ChatGPT chat')]:readme+='- '+dl('README.md',target,label)+'\n'
readme+='''
### Quick task lookup

| Need | Existing preferred source/tool | Read first |
|---|---|---|
| Google clicks/impressions/query opportunities | google_search_console | GSC integration and3-tool guide |
| Website sessions/engagement/events | google_analytics | GA4 host/stream/attribution guide |
| Page speed/mobile experience | google_performance | Lab/field and diagnostic-traffic limits |
| Historical technical crawl | technical_seo stored query/report | Accepted second-pilot evidence; no new crawl |
| Rendered DOM/interactions | playwright, only after applicable security gate | Browser safeguards and held isolation |
| Bing search/index/crawl | bing_webmaster |21-tool multi-vertical interpretation |
| Real competitor SERP snapshot | serpapi with bounded authorization | Cost/localization/no_cache policy |
| User behavior | Clarity where reporting/delivery access verified | Source integration != held MCP connection |
| Product copy/pros-cons tools | Existing Admin editorial services | Do not rebuild or run refresh job |
| What deployed? | Latest exact Shopify receipt/readback | Upload integrity != hosted product validation |

Use the full task router for fallbacks. Find old reports in the report catalog before collecting new data. A future chat without filesystem/MCP access needs selected documentation uploaded/connected; it cannot automatically read this folder.

## Level 3 - Resumption and maintenance

Read state, registry, relevant history and original evidence before coding. Preserve all39 backlog records/priorities and existing dirty work. OpenCode leads major implementation; Codex uses established data/independent verification/focused fixes; ChatGPT supports strategy. One task, sequential implementation and verification, no concurrent same-file edits. Current direct-selling count is zero; vendor price is not ITMart24 seller/stock/currency proof.

After meaningful work update the relevant detailed document, state, registry if changed, history, CHANGELOG and handoff. Use the update protocol and local validator. Do not regenerate all documents automatically or overwrite historical evidence. Examples/install/deployment commands grant no permission.

### Discoverability outside this folder

This nested AGENTS.md is not guaranteed to govern agents working elsewhere. Existing user-level Codex AGENTS supplies Playwright/SerpApi safeguards. No inspected relevant project-root AGENTS.md pointer was found at intake. No external instruction file was modified. If separately authorized later, an appropriate project-root pointer would be:

```markdown
## ITMart24 SEO work
Before SEO, analytics, website-inspection or SEO-tool development, read Documentation/SEO-Agents/README.md, Documentation/SEO-Agents/11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md, Documentation/SEO-Agents/PROJECT_STATE.json and Documentation/SEO-Agents/TOOL_REGISTRY.json. Reuse existing tools/reports and preserve current task/security boundaries. These references do not grant production-write or paid-API authorization.
```

For another repository, adjust the relative path to the Admin documentation rather than duplicating this whole knowledge base. OpenCode instruction-loading behavior is not assumed identical to Codex; explicitly supply the handoff.

## Complete linked table of contents

'''
for p in files:
 title=next((l.lstrip('# ').strip() for l in p.read_text(encoding='utf-8').splitlines() if l.startswith('# ')),p.stem)
 readme+='- '+link('README.md',p,str(p.relative_to(D)).replace('\\','/')+' - '+title)+'\n'
readme+='\n### Machine and validation files\n\n'
for target in ['TOOL_REGISTRY.json','PROJECT_STATE.json','07-DATA-AND-REPORTS/REPORT_CATALOG.json','04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json','_maintenance/SCHEMAS-AND-PROVENANCE.md','_maintenance/DOCUMENTATION_VALIDATION.json','DOCUMENTATION_COMPLETENESS_REPORT.md']:
 readme+='- '+dl('README.md',target)+'\n'
readme+='\nOfficial Codex details were checked against [MCP documentation](https://developers.openai.com/codex/mcp) and [AGENTS guidance](https://developers.openai.com/codex/guides/agents-md). Installed local configuration remains the evidence for this machine; do not change it merely to match a future example.\n'
put('README.md','ITMart24 SEO tools and AI continuity knowledge base',readme)
put('CHANGELOG.md','Documentation changelog','''## Level 1 - What changed\n\n2026-12-07: created permanent documentation-only knowledge base from existing source/configuration and evidence. No new SEO connector, application change or production action.\n\n## Level 2 - Version1.0.0\n\n- Documented7registered servers/102exposed tools and1held Clarity package/30historical definitions;3disabled browser identifiers retained separately.\n- Added24practical guides,8workflows,60glossary entries, full schemas and8handoff files.\n- Cataloged existing reports/datasets and reusable application modules; preserved39backlog rows/priorities and17proposed event contracts.\n- Recorded dated live theme/readback evidence and remaining product403, browser, metadata and Admin integration gates.\n- Added machine schemas, provenance, maintenance and local validation.\n\n## Level 3 - Future entries\n\nRecord date/version, exact change, authoritative source and limitations. Update targeted subjects/state/handoff; do not erase superseded historical receipts or silently convert local changes into deployed status. See documentation update protocol.\n''')
print('State, schemas, repository metadata and README written')
