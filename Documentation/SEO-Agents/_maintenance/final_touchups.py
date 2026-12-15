"""Targeted documentation enrichment from source metadata only."""
from pathlib import Path
import ast,json,os,re
D=Path(__file__).resolve().parents[1];R=D.parents[2]
def link(doc,p,label=None):return '['+(label or Path(p).name)+'](<'+os.path.relpath(p,(D/doc).parent).replace('\\','/')+'>)'

# Add exact, useful filter examples without implying authorization or fresh data.
p=D/'05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md';t=p.read_text(encoding='utf-8')
marker='\n## Complete filter and paging example'
if marker not in t:
 t+='''
## Complete filter and paging example

This inert example uses the actual wrapper `filters` argument. It does not accept an invented REST filter-group argument. The wrapper builds the provider filter structure internally. Default row_limit is1000, fetch_all false; max_rows100000 is a local ceiling, not guaranteed coverage. To paginate deliberately, increment start_row by actual requested page size, stop on returned exhaustion/error/budget and preserve row counts; fetch_all uses the existing bounded mechanism. Never infer all queries were returned merely because a page was short.

```json
{
  "site_url":"https://itmart24.com/",
  "start_date":"2026-11-07",
  "end_date":"2026-12-04",
  "search_type":"web",
  "aggregation_type":"auto",
  "dimensions":["query","page"],
  "filters":[{"dimension":"page","operator":"contains","expression":"/products/"}],
  "row_limit":1000,
  "start_row":0,
  "fetch_all":false,
  "max_rows":100000
}
```

Source enum supports query/page/country/device/date/hour/searchAppearance dimensions, but provider compatibility/freshness restrictions still apply. Filter dimensions exclude date/hour; supported operators are contains, equals, notContains, notEquals, includingRegex and excludingRegex. Search types: web,image,video,news,discover,googleNews. Aggregation: auto,byPage,byProperty. Do not request incompatible combinations or assume all properties have every search type. Property totals use no dimensions; empty/missing groups require their own interpretation.
''';p.write_text(t,encoding='utf-8')

p=D/'05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md';t=p.read_text(encoding='utf-8')
if '\n## Storefront organic filter example' not in t:
 t+='''
## Storefront organic filter example

The existing wrapper converts snake_case dictionaries into Data API filter expressions. This example combines exact storefront hostname and session Organic Search channel. Verify available compatible dimensions/metrics and task scope first; a filter is not proof event collection is correct. Dates are historical examples, not today's latest period.

```json
{
  "property_id":509815873,
  "date_ranges":[{"start_date":"2026-11-06","end_date":"2026-12-03"}],
  "dimensions":["landingPagePlusQueryString"],
  "metrics":["sessions","engagedSessions"],
  "dimension_filter":{
    "and_group":{
      "expressions":[
        {"filter":{"field_name":"hostName","string_filter":{"match_type":"EXACT","value":"itmart24.com"}}},
        {"filter":{"field_name":"sessionDefaultChannelGroup","string_filter":{"match_type":"EXACT","value":"Organic Search"}}}
      ]
    }
  },
  "limit":1000,
  "offset":0
}
```

Retain row_count/metadata/quota where returned; page through within a bounded budget. Reporting JSON uses snake_case protobuf field names. Hostname filtering, stream metadata and property totals answer related but different scope questions. Acquisition channels are not reliable commercial attribution without emitter/consent/cross-domain evidence. Never copy checkout/customer identifiers from landing-page query strings into reports.
''';p.write_text(t,encoding='utf-8')

# Exact module names and declarations; never import application/server modules.
doc='04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md';p=D/doc;t=p.read_text(encoding='utf-8')
if '\n## Exact current module map' not in t:
 t+='\n## Exact current module map\n\nThese current first-level modules and declarations were statically parsed, not executed. Read their contracts before extensions; names alone do not establish feature correctness or deployment.\n\n| Module | Source-declared top-level classes/functions (first six) |\n|---|---|\n'
 for src in sorted((R/'technical_seo_mcp/technical_seo').glob('*.py')):
  tree=ast.parse(src.read_text(encoding='utf-8-sig'));names=[n.name for n in tree.body if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef))]
  t+='| '+link(doc,src,src.name)+' | '+', '.join('`'+s+'`' for s in names[:6])+' |\n'
 tests=[x for x in (R/'technical_seo_mcp/tests').rglob('test*.py') if '__pycache__' not in x.parts]
 t+='\nCurrent tests directory contains '+str(len(tests))+' test-source files matching test*.py. This is source inventory, not a new test result. Qualification/evidence directories retain specific executed suites and the second-pilot acceptance. No tests or crawl were rerun for this documentation.\n\n### Extension procedure - only after separate implementation authorization\n\n1. Demonstrate a missing capability after checking existing query/report/dataset contracts.\n2. Review current models/controller/server routing, network/policy/ownership/grant and storage version boundaries.\n3. Change only approved scope; preserve immutable historical jobs/releases and migrate schemas explicitly if needed.\n4. Add meaningful isolated fixtures for normalized URLs, robots, SSRF, redirect/rate-limit/storage and error states relevant to the change. Never exercise live branches merely to prove setup.\n5. Validate actual tool schemas, output bounds and side effects, then update registry/source provenance and docs.\n6. Network qualification, owner grants and production execution are separate security/authorization gates; do not infer them from source-test success.\n'
 p.write_text(t,encoding='utf-8')

# Preserve original Clarity annotations; hints are not a complete security boundary.
reg=json.loads((D/'TOOL_REGISTRY.json').read_text(encoding='utf-8'))
source=R/'microsoft_clarity_mcp/security-assessment-2026-12-02/evidence/original/wire-tools-1.json'
original={x['name']:x for x in json.loads(source.read_text(encoding='utf-8'))['tools']}
for s in reg['servers']:
 if s['id']!='@microsoft/clarity-mcp-server':continue
 for tool in s['tools']:
  tool['historicalAnnotations']=original[tool['toolName']].get('annotations')
  if tool['toolName']=='login-status':
   tool['readWriteClassification']='read-only local authentication/session status; package remains held'
   tool['sideEffects']=['May inspect existing local session/auth metadata; no registration or reporting access established']
(D/'TOOL_REGISTRY.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
p=D/'03-MCP-SERVERS/microsoft_clarity_unregistered.md';t=p.read_text(encoding='utf-8');a=t.index('<a id="login-status">');end=t.find('<a id=',a+1);end=len(t) if end<0 else end
section=t[a:end].replace('auth/local-session state changing','read-only local authentication/session status; package remains held').replace('May access sensitive behavior/session data or change selected project','May inspect existing local session/auth metadata; does not establish reporting access')
t=t[:a]+section+t[end:];p.write_text(t,encoding='utf-8')

print('Added exact filter examples, module map and original Clarity annotation provenance')
