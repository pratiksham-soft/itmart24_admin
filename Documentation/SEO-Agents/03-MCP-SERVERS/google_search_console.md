# Google Search Console - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

Google search report card. Use this when you need Google impressions, clicks, query/page relationships or Google's stored indexed state. It does not measure website sessions. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Google Search Console capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

The installed `gsc-readonly-mcp` 0.2.0 is a Python/uv tool, launched through `gsc-mcp.exe`. Only the three registered tools are allowlisted. The credential reference is an existing Google service-account JSON path; do not copy its contents. The scope is Search Console read-only, and property access must also exist inside Search Console. Historical owner-level property permission is evidence of access, not a credential to redistribute.

Search Analytics uses `https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query`; URL Inspection uses `https://searchconsole.googleapis.com/v1/urlInspection/index:inspect`. Installed auth/client/validation source is next to server.py. Search Analytics rows are not the entire query universe: anonymized and capped rows can omit queries. The wrapper supports bounded paging; it cannot force Google to reveal suppressed data. It provides no request-indexing or live-test tool. Inspecting a URL consumes Inspection API quota but does not fetch it as a live Googlebot test.

Client source uses bounded retries for 429/500/502/503/504 and HTTP timeouts (15-second connect, 60-second read). Preserve TLS checking. Local requested total-row ceiling is 100,000, per-page row_limit is at most 25,000; inspect the exact defaults in the schema below. Do not invent `dataState` arguments absent from this connector. Reporting dates use Pacific Time, not the computer's India timezone. Historical retained evidence ends December 4, 2026; that is not an evergreen latest date.

Source: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\gsc-readonly-mcp\Lib\site-packages\gsc_mcp\server.py`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-12-06` (historical, not re-executed). Installed version: `gsc-readonly-mcp 0.2.0`.

### Sanitized startup configuration

```json
{
  "command": "C:/Users/PRATIKSHAM/.local/bin/gsc-mcp.exe",
  "startup_timeout_sec": 60.0,
  "tool_timeout_sec": 120.0,
  "enabled_tools": [
    "list_sites",
    "query_search_analytics",
    "inspect_url"
  ],
  "enabled": true,
  "environmentVariableNames": [
    "GOOGLE_APPLICATION_CREDENTIALS"
  ],
  "credentialReferences": [
    "C:/Users/PRATIKSHAM/.codex/credentials/google-search-console.json"
  ],
  "publicEnvironment": {}
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="inspect-url"></a>
## inspect_url

Registered identifier: `mcp__google_search_console__inspect_url`. Server: `google_search_console`.

Inspect Google's indexed state without performing a live-page test.

Classification: **provider read-only**. Provider: Google first-party Search Console. Capability tags: search-performance, indexing, queries, pages, canonicals.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "inspection_url": {
      "type": "string",
      "description": "Fully-qualified URL under the supplied property.",
      "maxLength": 4096
    },
    "language_code": {
      "type": "string",
      "description": "BCP-47 response language.",
      "minLength": 2,
      "maxLength": 35,
      "default": "en-US"
    },
    "site_url": {
      "type": "string",
      "description": "Exact Search Console property identifier."
    }
  },
  "required": [
    "inspection_url",
    "site_url"
  ]
}
```

### Example input - documentation only

```json
{
  "inspection_url": "https://itmart24.com/products/whp-wordpress-hosting",
  "site_url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\gsc-readonly-mcp\Lib\site-packages\gsc_mcp\server.py`:129. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="list-sites"></a>
## list_sites

Registered identifier: `mcp__google_search_console__list_sites`. Server: `google_search_console`.

List accessible Search Console properties without modifying Google state.

Classification: **provider read-only**. Provider: Google first-party Search Console. Capability tags: search-performance, indexing, queries, pages, canonicals.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

### Example input - documentation only

```json
{}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\gsc-readonly-mcp\Lib\site-packages\gsc_mcp\server.py`:68. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="query-search-analytics"></a>
## query_search_analytics

Registered identifier: `mcp__google_search_console__query_search_analytics`. Server: `google_search_console`.

Run one Search Analytics page without modifying Search Console.

Classification: **provider read-only**. Provider: Google first-party Search Console. Capability tags: search-performance, indexing, queries, pages, canonicals.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "aggregation_type": {
      "type": "string",
      "enum": [
        "auto",
        "byPage",
        "byProperty"
      ],
      "default": "auto"
    },
    "dimensions": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "query",
              "page",
              "country",
              "device",
              "date",
              "hour",
              "searchAppearance"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "default": null
    },
    "end_date": {
      "type": "string",
      "description": "Inclusive PT end date in YYYY-MM-DD."
    },
    "fetch_all": {
      "type": "boolean",
      "default": false
    },
    "filters": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "dimension": {
                "type": "string",
                "enum": [
                  "query",
                  "page",
                  "country",
                  "device",
                  "searchAppearance"
                ]
              },
              "expression": {
                "type": "string"
              },
              "operator": {
                "type": "string",
                "enum": [
                  "contains",
                  "equals",
                  "notContains",
                  "notEquals",
                  "includingRegex",
                  "excludingRegex"
                ]
              }
            },
            "required": [
              "dimension",
              "expression",
              "operator"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "default": null
    },
    "max_rows": {
      "type": "number",
      "minimum": 1,
      "maximum": 100000,
      "default": 100000
    },
    "row_limit": {
      "type": "number",
      "minimum": 1,
      "maximum": 25000,
      "default": 1000
    },
    "search_type": {
      "type": "string",
      "enum": [
        "web",
        "image",
        "video",
        "news",
        "discover",
        "googleNews"
      ],
      "default": "web"
    },
    "site_url": {
      "type": "string",
      "description": "Exact Search Console property identifier."
    },
    "start_date": {
      "type": "string",
      "description": "Inclusive PT start date in YYYY-MM-DD."
    },
    "start_row": {
      "type": "number",
      "minimum": 0,
      "default": 0
    }
  },
  "required": [
    "end_date",
    "site_url",
    "start_date"
  ]
}
```

### Example input - documentation only

```json
{
  "end_date": "2026-12-04",
  "site_url": "https://itmart24.com/",
  "start_date": "2026-11-07",
  "dimensions": [
    "date"
  ]
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": {}
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\gsc-readonly-mcp\Lib\site-packages\gsc_mcp\server.py`:87. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
