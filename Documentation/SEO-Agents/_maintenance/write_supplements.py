"""Additional source-derived documentation; no network/client execution."""
from pathlib import Path
import json,os,re
D=Path(__file__).resolve().parents[1];R=D.parents[2];A=R/'itmart24_seo_audit'
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'
def dl(doc,p,label=None):return link(doc,D/p,label)
def put(name,title,body):
 p=D/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text('# '+title+'\n\nDocumentation version:1.0.0 | Updated:2026-12-07 | Last verified: read-only local source inspection2026-12-07.\n\nEvidence: actual source and linked historical contracts/receipts. No production request or application execution. Historical line references may shift; source anchors below are a dated locator, not hosted-rendering proof.\n\n'+body.strip()+'\n',encoding='utf-8')

name='04-CUSTOM-SEO-TOOLS/ANALYTICS-AND-COMPARISON-CONTRACTS.md'
events=json.loads((D/'_maintenance/BACKLOG_AND_EVENT_REFERENCES.json').read_text())['events']
b=r'''
## Level 1 - Three different counters

Google counts search appearances, GA4 counts website/app activity, and ITMart24's internal product analytics counts vendor-dashboard actions. A product card impression is not a Google impression. An internal engaged session is not automatically a GA4 engaged session. Do not add the counters together or use a click as revenue.

## Level 2 - Current reusable implementation

Theme assets/itmart-compare.js contains comparison selection UI and product analytics. The existing source uses product/vendor IDs, signed token acquisition/caching and a batch endpoint. It skips items lacking product/vendor IDs. Comparison behavior is already implemented; preserve mobile, modal/focus, remove/select/open, dark/light and existing event contracts before extending it.

Historical/current source anchors: batch window1200ms at1335; keepalive and401 refresh/replay around1472-1491; impression threshold0.4 around1530-1576; product VIEW and Get Now CLICK around1579-1630; visible-page TIME_SPENT ticks around1633-1674. The same source remains present; exact runtime delivery and consent require independent validation. No emitter was executed for documentation.

Vendor backend routes/analytics.routes.js -> controllers/analytics.controller.js -> services/analyticsPostgres.service.js implements token/batch and PostgreSQL aggregates. Visitor/session routes and services exist separately in Vendor and Admin. Admin analyticsPostgres.service.ts is another consumer/source, not a new GA4 connector. Read the exact handlers before invoking them: endpoints may write analytics even on a diagnostic interaction.

## Level 3 - Event semantics, retries and known baseline limitations

Cards are unobserved for their impression before token acquisition; a failed token can lose an impression without a later retry. Batch401 refresh/replay is bounded once, but partial successful processing can replay accepted entries. VIEW/CLICK with session ID are counted at most once per product/date/session in the reviewed internal aggregate; IMPRESSION counts deliveries. TIME_SPENT adds duration per arrival without a unique event identifier. Visible10-second ticks drop partial intervals on hide and do not establish active human attention.

The internal engaged-session count increments on first CLICK, unlike GA4's rules. LocalStorage session IDs are not GA4's session boundaries. Summed daily/product unique visitors are not deduplicated period-wide people. UTC buckets, consent, tokens, retry/partial-success, page refresh and multiple tabs need explicit semantics. Optional raw-event logging includes IP/geography; actual enablement was not read from private environment values. Never put these fields/tokens/identifiers into GA4. Existing consent gating was not found in this product path by Phase2; do not assume the Clarity consent gate governs it.

Visitor/session tracking and user-portal-session.js involve Firebase/auth/session persistence and backend links. Configuration does not establish successful authenticated session handling. Do not run registrations, follow provider destinations or create synthetic production business events as a smoke test. Server-confirmed registration persistence/payment/activation is required before claiming business success.

### Existing editorial and ranking integration anchors

Admin app.ts imports productProsCons.routes and mounts `/api/products` at line36; that routes file re-exports productEditorial.routes. Therefore the existing editorial route family is `/api/products/:id/pros-cons...`, under admin authentication and role checks. GET base can persist an initial baseline snapshot; PATCH draft and POST generate/proposal/publish have the respective state changes. server.ts calls startEditorialWorker at line32, but workerAvailable still requires its actual environment gates. This is source integration, not deployed-worker execution proof.

productProsConsPublish.service.ts re-exports productEditorial.shopify; productEditorialWorker.service.ts re-exports productEditorial.worker. These aliases are not independent systems to replace. Product ranking sync/service exists and can write Shopify ranking metafields. Scheduler source defines startup plus3-hour intervals, overlap guard and DISABLE_PRODUCT_RANK_SYNC; **the current server import/start call is commented out**. Thus scheduler implementation exists but automatic activation is not established. Do not start it to inspect behavior.

### Original proposed17-event contract

The following is the Phase2 **proposal**, not a claim all events are emitted or available in GA4. Full typed parameters, consent, privacy, destinations, dedup and verification remain in the workbook and machine reference. Reuse valid existing emitters; do not add duplicate view/search/outbound events.

| Event | Origin | Trigger | Deduplication | Reporting state |
|---|---|---|---|---|
'''
for e in events:
 b+='| '+str(e['Event name'])+' | '+str(e['Origin']).replace('|','\\|')+' | '+str(e['Exact trigger']).replace('|','\\|')+' | '+str(e['Deduplication key / mechanism']).replace('|','\\|')+' | '+str(e['Status / reuse']).replace('|','\\|')+' |\n'
b+='\n'+link(name,A/'phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md','Detailed historical architecture and baseline defects')+' | '+link(name,A/'phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx','Original proposed event contract')+' | '+dl(name,'_maintenance/BACKLOG_AND_EVENT_REFERENCES.json','Exact extracted fields')+'\n'
put(name,'Internal analytics, comparison and editorial integration contracts',b)

name='04-CUSTOM-SEO-TOOLS/THEME-SEO-MECHANISMS.md'
b=r'''
## Level 1 - The theme turns stored text into a page

Shopify holds product and custom SEO fields. Liquid chooses content and safely writes HTML. A parser then interprets that HTML. Correct source spelling and meaningful displayed text are different: source `&amp;` can correctly mean an ordinary ampersand. An extra layer leaving literal entity text in parsed output is a different issue.

## Level 2 - Current policy and accepted changes

The exact active path is layout/theme.liquid title/description generation, its dedicated canonical/robots policy and snippets/meta-tags.liquid social outputs. Owner-specific SEO Integration/comparison overrides and Clarity hooks remain. Slideshow correction is assets/global.js SlideshowComponent.update. Robots uses templates/robots.txt.liquid dynamic Shopify defaults plus custom rules; never replace it with a static owner-captured policy.

Pagination correction relies on documented global current_page and native canonical_url, not a paginate object assumed available outside its tag. Eligible populated collection/blog pages2+ no longer get noindex solely for pagination or automatically collapse to resource root. Filter/sort/tag, empty collection, explicit custom.noindex and other intentional exclusions stay. Unsupported legacy request.query_string branches remain a P2-SRC-001 limitation for unrelated duplicate controls; do not claim whole-item resolution. Explicit page=1, tracking normalization, localized routing and invalid/out-of-range behavior need hosted evidence.

Metadata prefers intentional page_title/page_description where the accepted branches allow, then resource identity/description fallbacks; shared variables remain raw until output. escape_once is used at title/text/attribute boundaries to avoid re-escaping recognized references. Arbitrary160-character cutting was removed. Page numbers use global current_page; brand guard recognizes normalized ITMart24/IT-Mart24 without renaming products or rewriting already-duplicated stored values. Homepage grammar remains content-level and unchanged; no arbitrary65-character rule applies.

## Level 3 - Encoding contract and exact evidence

Stored Admin plain text -> selected Liquid input -> strip/strip_html/whitespace filters where already applicable -> escape_once at boundary -> HTML parser semantic text. JSON serialization is separate. strip_html is not a full HTML-to-text spacing/decoder; adjacent blocks can join. No recursive decoder or arbitrary replacement chain was added. Native LiquidJS10.9.2 differs from the published Shopify-filter reference for named/decimal handling. Hexadecimal references remain unresolved cases20/40; nativecase44 also fails. No test expectation changed. The reference adapter is not hosted Ruby/Shopify execution.

Three historical product parsed descriptions with literal amp entity text: WHP WordPress Hosting, Bluehost Standard NVMe4VPS and Bluehost Starter WordPress Shared Hosting. Owner-current fields later showed ordinary ampersands, complete product names, but incomplete SEO copy in two titles/one description. That supports correcting rendering without proving historical stored values or a particular writer. WHP historical duplicate suffix is rendering evidence; current Admin title has a single brand. Complete product handles/values remain in original owner metadata artifact and3B.4A evidence request.

The receiving swatch-input snippet escapes value at HTML output. The later deployment-blocking render argument `value: value | escape` was invalid Shopify Liquid syntax; passing original `value` preserved semantics/objects and boundary escaping without a double escape. This deployment syntax correction was not a redesign of variants.

### Current source locators

The following line matches are read from current local files on the documentation date. They identify source, not which branch any actual product executed.

| File | Source matches |
|---|---|
'''
patterns={
'layout/theme.liquid':r'seo_page_title|seo_page_description|seo_canonical_url|seo_robots|request.query_string|current_page|noindex|itmart24-clarity',
'snippets/meta-tags.liquid':r'og:title|og:description|twitter:title|twitter:description|escape_once',
'templates/robots.txt.liquid':r'feed|atom|default_groups|sitemap',
'assets/global.js':r'class SlideshowComponent|Number.isInteger|sliderControlButtons\[',
'snippets/product-variant-options.liquid':r'render .swatch-input|value: value',
'snippets/swatch-input.liquid':r'value=.*escape',
'snippets/product-structured-data.liquid':r'schema_direct_|schema_native_|schema_price_currency|schema_customer_policy',
}
for fn,pattern in patterns.items():
 p=R/'shopify_theme'/fn;matches=[str(i)+': '+line.strip() for i,line in enumerate(p.read_text(encoding='utf-8-sig').splitlines(),1) if re.search(pattern,line)]
 # Do not copy unbounded source; locator line numbers and matched anchor words suffice.
 b+='| '+link(name,p,fn)+' | '+', '.join(x.split(':',1)[0] for x in matches)+' |\n'
b+='\n## Original specifications and rollback\n\n'
for path,label in [('phase-3b3/LIQUID_COMPATIBILITY_EVIDENCE.md','Supported pagination objects and scope'),('phase-3b4/METADATA_SOURCE_AND_COMPATIBILITY_EVIDENCE.md','Metadata inputs/filters and official references'),('phase-3b4b/OWNER_METADATA_EVIDENCE.md','Exact owner-provided three-product values'),('phase-3b4/REGRESSION_TEST_RESULTS.json','56-case native/reference results'),('phase-3b4/METADATA_GENERATION_FIX_ROLLBACK.patch','Scoped metadata inverse patch')]:b+='- '+link(name,A/path,label)+'\n'
b+='\nCurrent schema claims require the separate commercial contract. Do not use static/copy fixtures as actual hosted rendering proof. No source change was made while creating these locators.\n'
put(name,'Theme metadata, pagination, robots and source evidence boundaries',b)

# Add per-tool human inventory fields without inventing provider output contracts.
reg=json.loads((D/'TOOL_REGISTRY.json').read_text())
for s in reg['servers']:
 for t in s['tools']:
  t['purpose']=(t.get('sourceDescription') or t['description']).split('\n\n')[0]
  t['beginnerExplanation']='This existing '+s['displayName']+' operation answers the question described above; it does not replace the other sources in the task router.'
  t['entryPoint']={'serverCommand':s.get('configuration',{}).get('command') if s.get('configuration') else None,'source':t.get('sourceLocation') or s['sourcePath'],'functionOrTool':t['toolName'],'sourceLine':t.get('sourceLine')}
  t['authenticationType']=s['authenticationType'];t['cost']=s.get('cost','Provider quota/access not established; held package')
  t['limitations']=list(s.get('limitations',[]))+['Tool presence/schema example is not proof of resource existence, authorization or current provider success.']
  t['usageExamples']=[{'kind':'inert input example','input':t.get('usageExampleInput'),'warning':'Replace resource/grant/path placeholders with authorized retained values; never execute from this document alone.'}]
  if s['id']=='google_performance' and t['toolName'] in ['compare_performance_baselines','list_performance_baselines']:
   t['readWriteClassification']='read-only local saved baseline data';t['sideEffects']=['Reads existing local baseline files; no provider request required by this operation']
  if s['id']=='google_performance' and t['toolName']=='get_server_status':
   t['readWriteClassification']='local metadata by default; optional provider connectivity request';t['sideEffects']=['connectivity_check=false is local; true can call CrUX and consume API quota']
  if s['id']=='bing_webmaster' and t['toolName']=='get_auth_status':
   t['readWriteClassification']='read-only local sanitized credential metadata';t['sideEffects']=['No token renewal, browser launch or provider request in this operation; never disclose token content']
(D/'TOOL_REGISTRY.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Supplemental exact source/contract documents and registry fields written')
