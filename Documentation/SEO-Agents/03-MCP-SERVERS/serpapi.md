# SerpApi - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

A search results snapshot service. Use this only when real search-result competitors or features are needed. It can spend the limited search allowance. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing SerpApi capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

The actual registered endpoint is the remote STDIO-independent MCP URL `https://mcp.serpapi.com/mcp`. There is no discovered local project or installed provider version proving its internals. Client-managed authentication details and account-wide quota were not inspected. Four tools are currently exposed: search, search_table, search_dashboard, extract. The presence of tools does not authorize their use.

Use structured `search` first. Engine-specific parameters must come from the provider engine resource/schema; the generic envelope alone does not establish every Google parameter. Default one query, country, language, device and first results page, `no_cache=false`. Do not call dashboard/table to repeat a result. Do not use extract/map/crawl for ordinary SERP research. No automatic retry, asynchronous research or unbounded loops. Track attempted requests conservatively but do not claim the local count equals account-wide remaining quota.

250 searches/month is an owner policy ceiling, not a spending target or provider-enforced local cap. Paid upgrades and paid consumption are not authorized. Explicit bounded research authorization is required; Phase 2's proposed maximum ten was not blanket authorization. No SerpApi call was issued while writing this knowledge base.

Source: `None`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-12-04` (historical, not re-executed). Installed version: `remote version unknown`.

### Sanitized startup configuration

```json
{
  "enabled": true,
  "environmentVariableNames": [],
  "credentialReferences": [],
  "publicEnvironment": {},
  "url": "https://mcp.serpapi.com/mcp"
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="extract"></a>
## extract

Registered identifier: `mcp__serpapi__extract`. Server: `serpapi`.

Use the search tool for live SerpApi results. Use the `serpapi://engines` resource to discover valid SerpApi engine names, then read the `serpapi://engines/{engine_name}` resource template with the desired engine name to inspect its supported parameters.

Extract content from a public http(s) URL, discover site URLs, or crawl pages.

API options go in params: url is required; params.mode is scrape (default), map, or crawl. See serpapi://engines/extract for all options.

Top-level mode controls the response:
- complete (default): full JSON.
- compact: native Markdown by default.

params.output selects the format and overrides either default:
- "md": return native Markdown unchanged in either response mode.
- "json": return JSON, with filtering determined by the response mode.

Compact JSON removes metadata. For scrape responses containing markdown, it also keeps only markdown and any error field. include_markdown=false or an explicit json_restrictor skips this extra filtering. Map/crawl and responses without markdown keep their remaining fields. Use complete with output="json" for full JSON.

Crawl max_pages defaults to 10 (maximum 100). Each successfully extracted, uncached page consumes one credit.

Examples:
Full scrape JSON: {"params":{"url":"https://example.com"},"mode":"complete"}
Scrape Markdown: {"params":{"url":"https://example.com"},"mode":"compact"}
Map URLs as JSON: {"params":{"url":"https://example.com","mode":"map"},"mode":"complete"}
Crawl pages as Markdown: {"params":{"url":"https://example.com","mode":"crawl","max_pages":2},"mode":"compact"}

Classification: **provider read with credit-consuming side effects**. Provider: Remote SerpApi search engines. Capability tags: keyword-research, serp, competitor, paid-quota.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume SerpApi credits; no requests authorized in documentation task.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "mode": {
      "type": "string"
    },
    "params": {
      "anyOf": [
        {
          "type": "object",
          "properties": {},
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  }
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
  "properties": {
    "result": {
      "type": "string"
    }
  },
  "required": [
    "result"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `None`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="search"></a>
## search

Registered identifier: `mcp__serpapi__search`. Server: `serpapi`.

Use the search tool for live SerpApi results. Use the `serpapi://engines` resource to discover valid SerpApi engine names, then read the `serpapi://engines/{engine_name}` resource template with the desired engine name to inspect its supported parameters.

Universal search tool supporting all SerpApi engines and result types.

    When to use:
        - Any query needing live, structured SERP data: web results, news, product listings, job postings, local businesses, flight/hotel prices, video results, images, stock/weather cards, knowledge graph entities.
    
    Engine discovery via MCP resources:
        - serpapi://engines lists all engines supported by this tool.
        - serpapi://engines/<engine> provides engine-specific parameters and supported options.
        - Example: serpapi://engines/google_news

    Input schema:
        params: JSON object containing SerpApi engine parameters.
            Common parameters:
                - q: Search query. Required for most engines.
                - engine: SerpApi engine name. Defaults to "google_light".
                - location: Optional geographic location for localized results.
                - output: Optional response format. Omit for JSON (default), or set to "md" for Markdown.
    
            Engine-specific parameters are available via MCP resources:
                - serpapi://engines lists all supported engines.
                - serpapi://engines/<engine> provides parameters and options for one engine.
    
        mode: Response mode. Defaults to "complete".
            - "complete": Return the full SerpApi response.
            - "compact": Remove metadata fields from JSON responses. Markdown is returned unchanged.
    
    Output schema:
        structuredContent.result contains the response string: serialized JSON or unchanged Markdown.
        The same string is included in text content. Tool failures preserve this wrapper and set isError to true.

    Guided search:
        Searches can request missing engine parameters from supporting clients using the engine catalog and engine-specific rules.
        Flights collect airports and dates, and directions collect missing endpoints.
        Hotels require stay dates and either a destination query or a property_token from an earlier result.
        Other clients receive a missing-parameter error. Cancellation does not run a search.

    Examples:
        Weather: {"params": {"q": "weather in London", "engine": "google"}, "mode": "complete"}
        Stock: {"params": {"q": "AAPL stock", "engine": "google"}, "mode": "complete"}
        General: {"params": {"q": "coffee shops", "engine": "google_light", "location": "Austin, TX"}, "mode": "complete"}
        Compact: {"params": {"q": "news"}, "mode": "compact"}
        Markdown: {"params": {"q": "news", "output": "md"}}

    Supported engines include (not limited to):
        - google
        - google_light
        - google_flights
        - google_hotels
        - google_images
        - google_news
        - google_local
        - google_shopping
        - google_jobs
        - bing
        - yahoo
        - duckduckgo
        - youtube_search
        - baidu
        - ebay

Classification: **provider read with credit-consuming side effects**. Provider: Remote SerpApi search engines. Capability tags: keyword-research, serp, competitor, paid-quota.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume SerpApi credits; no requests authorized in documentation task.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "mode": {
      "type": "string",
      "description": "Response mode (default: \"complete\") - \"complete\": Returns the full response - \"compact\": Removes metadata fields from JSON responses; Markdown is unchanged"
    },
    "params": {
      "anyOf": [
        {
          "type": "object",
          "properties": {},
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ],
      "description": "Dictionary of SerpApi engine-specific parameters. Common parameters include: - q: Search query (required for most engines) - engine: Search engine to use (default: \"google_light\") - location: Geographic location filter - output: Response format; omit for JSON or set to \"md\" for Markdown"
    }
  }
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
  "properties": {
    "result": {
      "type": "string"
    }
  },
  "required": [
    "result"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `None`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="search-dashboard"></a>
## search_dashboard

Registered identifier: `mcp__serpapi__search_dashboard`. Server: `serpapi`.

Use the search tool for live SerpApi results. Use the `serpapi://engines` resource to discover valid SerpApi engine names, then read the `serpapi://engines/{engine_name}` resource template with the desired engine name to inspect its supported parameters.

Interactive dashboard variant of `search`: returns summary metrics, a source breakdown chart, and a results table with a click-to-expand detail panel, all rendered in the conversation. Same params as `search`. Use for a richer visual overview of a query's results. Automatically selects an engine-specific dashboard when available (e.g. google_flights gets price intelligence charting).

Classification: **provider read with credit-consuming side effects**. Provider: Remote SerpApi search engines. Capability tags: keyword-research, serp, competitor, paid-quota.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume SerpApi credits; no requests authorized in documentation task.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "params": {
      "anyOf": [
        {
          "type": "object",
          "properties": {},
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  }
}
```

### Example input - documentation only

```json
{}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `None`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="search-table"></a>
## search_table

Registered identifier: `mcp__serpapi__search_table`. Server: `serpapi`.

Use the search tool for live SerpApi results. Use the `serpapi://engines` resource to discover valid SerpApi engine names, then read the `serpapi://engines/{engine_name}` resource template with the desired engine name to inspect its supported parameters.

Interactive UI variant of `search`: returns organic results as a sortable, searchable table rendered in the conversation. Same params as `search`. Use when the host supports MCP Apps and the user wants to browse results visually rather than read JSON.

Classification: **provider read with credit-consuming side effects**. Provider: Remote SerpApi search engines. Capability tags: keyword-research, serp, competitor, paid-quota.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume SerpApi credits; no requests authorized in documentation task.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "params": {
      "anyOf": [
        {
          "type": "object",
          "properties": {},
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  }
}
```

### Example input - documentation only

```json
{}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `None`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
