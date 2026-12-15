# Google Analytics 4 - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

Website visit counter. Use this for users, sessions, events, engagement and acquisition. It cannot tell you how often Google displayed a result. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Google Analytics 4 capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

`analytics-mcp` 1.1.0 provides both installed console aliases `analytics-mcp.exe` and `google-analytics-mcp.exe`. Both resolve to `analytics_mcp.server:run_server`; they are not separate integrations. The registered server uses the first. Do not install another connector because an alias looks different.

Ten read-only tools are exposed. Installed coordinator source also contains three optional write tools, gated by `--allow-write` or `ANALYTICS_MCP_ALLOW_WRITE`; these are not enabled and must remain disabled unless separately authorized. Service-account credentials use the existing Google credential reference plus Cloud project `itmart24-seo-integration`. GA4 property permission is separately necessary.

Reporting source uses the Google Analytics Data API and Admin API. Arguments and returned protobuf dictionaries use **snake_case**, including `date_ranges`, `dimension_filter`, `start_date`, and `metric_values`; do not paste REST camelCase fields into this wrapper. `run_report` supports compatible dimensions/metrics, filters, ordering, limit/offset, optional currency conversion and quota reporting. Data API quotas depend on property/category; no live remaining quota was queried for these docs. Thresholding, sampling, cardinality, privacy and timezone metadata must accompany interpretations. Historical property 509815873 is named vendor-portal-91ecc; its storefront stream must be distinguished from Firebase names. Read the GA4 mapping document before reporting commercial outcomes.

Source: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\coordinator.py`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-12-06` (historical, not re-executed). Installed version: `analytics-mcp 1.1.0`.

### Sanitized startup configuration

```json
{
  "command": "C:/Users/PRATIKSHAM/.local/bin/analytics-mcp.exe",
  "startup_timeout_sec": 60.0,
  "tool_timeout_sec": 120.0,
  "enabled": true,
  "environmentVariableNames": [
    "GOOGLE_APPLICATION_CREDENTIALS",
    "GOOGLE_CLOUD_PROJECT"
  ],
  "credentialReferences": [
    "C:/Users/PRATIKSHAM/.codex/credentials/google-search-console.json"
  ],
  "publicEnvironment": {
    "GOOGLE_CLOUD_PROJECT": "itmart24-seo-integration"
  }
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="get-account-summaries"></a>
## get_account_summaries

Registered identifier: `mcp__google_analytics__get_account_summaries`. Server: `google_analytics`.

Retrieves information about the user's Google Analytics accounts and properties.

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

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
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\admin\info.py`:64. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-custom-dimensions-and-metrics"></a>
## get_custom_dimensions_and_metrics

Registered identifier: `mcp__google_analytics__get_custom_dimensions_and_metrics`. Server: `google_analytics`.

Returns the property's custom dimensions and metrics.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    }
  },
  "required": [
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\reporting\metadata.py`:510. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-property-details"></a>
## get_property_details

Registered identifier: `mcp__google_analytics__get_property_details`. Server: `google_analytics`.

Returns details about a property.
Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    }
  },
  "required": [
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\admin\info.py`:95. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="list-google-ads-links"></a>
## list_google_ads_links

Registered identifier: `mcp__google_analytics__list_google_ads_links`. Server: `google_analytics`.

Returns a list of links to Google Ads accounts for a property.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    }
  },
  "required": [
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\admin\info.py`:74. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="list-key-events"></a>
## list_key_events

Registered identifier: `mcp__google_analytics__list_key_events`. Server: `google_analytics`.

Returns the key events (formerly conversions) defined on a property.

Each key event has its event name, counting method, default value, and
whether it is custom and deletable. Use this for key event definitions;
use run_conversions_report for key event numbers.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    }
  },
  "required": [
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\admin\config.py`:42. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="list-property-annotations"></a>
## list_property_annotations

Registered identifier: `mcp__google_analytics__list_property_annotations`. Server: `google_analytics`.

Returns annotations for a property.

Annotations are a feature that allows you to leave notes on Google Analytics for specific dates or periods.
They are typically used to record service releases, marketing campaign launches or changes,
and rapid traffic increases or decreases due to external factors.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    }
  },
  "required": [
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\admin\info.py`:114. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-conversions-report"></a>
## run_conversions_report

Registered identifier: `mcp__google_analytics__run_conversions_report`. Server: `google_analytics`.

Runs a Google Analytics Data API conversions report.

USE THIS TOOL INSTEAD OF `run_report` WHEN:
- You need to report specifically on conversions, ad performance, return on ad spend (ROAS), or attribution.
- You need to query specific conversion metrics (e.g., advertiserAdCost, returnOnAdSpendByInteractionDate, allConversionsByConversionDate, etc.).
- You need to apply a specific attribution model (e.g., DATA_DRIVEN or LAST_CLICK) to your data.
- The user's query explicitly asks about conversions, ad clicks, ad costs, or campaigns related to conversions.

See the conversions report guide at
https://developers.google.com/analytics/devguides/reporting/data/v1/conversions-api-basics
for details and examples.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number
    date_ranges: A list of date ranges
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1alpha/DateRange)
      to include in the report.
    dimensions: A list of dimensions to include in the report.
    metrics: A list of metrics to include in the report.
    conversion_spec: The specification for conversions reporting.
      Should include 'conversion_actions' (list of resource names) and
      'attribution_model'.
    dimension_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1alpha/FilterExpression)
      to apply to the dimensions.
    metric_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1alpha/FilterExpression)
      to apply to the metrics.
    order_bys: A list of Data API OrderBy
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1alpha/OrderBy)
      objects to apply to the dimensions and metrics.
    limit: The maximum number of rows to return in each response. Value must
      be a positive integer <= 250,000.
    offset: The row count of the start row. The first row is counted as row 0.
    currency_code: The currency code to use for currency values.
    return_property_quota: Whether to return property quota in the response.

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "conversion_spec": {
      "type": "object",
      "properties": {},
      "additionalProperties": {}
    },
    "currency_code": {
      "type": "string",
      "default": null
    },
    "date_ranges": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "dimension_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "dimensions": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "limit": {
      "type": "number",
      "default": null
    },
    "metric_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "metrics": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "offset": {
      "type": "number",
      "default": null
    },
    "order_bys": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    },
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    },
    "return_property_quota": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "conversion_spec",
    "date_ranges",
    "dimensions",
    "metrics",
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "conversion_spec": {},
  "date_ranges": [
    {
      "start_date": "2026-11-07",
      "end_date": "2026-12-04"
    }
  ],
  "dimensions": [
    "date"
  ],
  "metrics": [
    "sessions"
  ],
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\reporting\conversions.py`:101. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-funnel-report"></a>
## run_funnel_report

Registered identifier: `mcp__google_analytics__run_funnel_report`. Server: `google_analytics`.

Run a Google Analytics Data API funnel report.

See the funnel report guide at
https://developers.google.com/analytics/devguides/reporting/data/v1/funnels
for details and examples.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number
    funnel_steps: A list of funnel steps. Each step should be a dictionary
      containing:
      - 'name': (str) Display name for the step
      - 'filter_expression': (Dict) Complete filter expression for the step
      OR for simple event-based steps:
      - 'name': (str) Display name for the step
      - 'event': (str) Event name to filter on
    date_ranges: A list of date ranges
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/DateRange)
      to include in the report.
    funnel_breakdown: Optional breakdown dimension to segment the funnel.
      This creates separate funnel results for each value of the dimension.
      Example: {"breakdown_dimension": "deviceCategory"}
    funnel_next_action: Optional next action analysis configuration.
      This analyzes what users do after completing or dropping off from
      the funnel.
      Example: {"next_action_dimension": "eventName", "limit": 5}
    segments: Optional list of segments to apply to the funnel.
    return_property_quota: Whether to return current property quota
      information.

Returns:
    Dict containing the funnel report response with funnel results
    including:
    - funnel_table: Table showing progression through funnel steps
    - funnel_visualization: Data for visualizing the funnel
    - property_quota: (if requested) Current quota usage information

Raises:
    ValueError: If funnel_steps is empty or contains invalid configurations
    Exception: If the API request fails

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "date_ranges": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    },
    "funnel_breakdown": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "funnel_next_action": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "funnel_steps": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    },
    "return_property_quota": {
      "type": "boolean",
      "default": false
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    }
  },
  "required": [
    "funnel_steps",
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "funnel_steps": [],
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\reporting\funnel.py`:85. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-realtime-report"></a>
## run_realtime_report

Registered identifier: `mcp__google_analytics__run_realtime_report`. Server: `google_analytics`.

Runs a Google Analytics Data API realtime report.

See
https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-basics
for more information.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number
    dimensions: A list of dimensions to include in the report. Dimensions must be realtime dimensions.
    metrics: A list of metrics to include in the report. Metrics must be realtime metrics.
    dimension_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/FilterExpression)
      to apply to the dimensions.  Don't use this for filtering metrics. Use
      metric_filter instead. The `field_name` in a `dimension_filter` must
      be a dimension, as defined in the `get_standard_dimensions` and
      `get_dimensions` tools.
      For more information about the expected format of this argument, see
      the `run_report_dimension_filter_hints` tool.
    metric_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/FilterExpression)
      to apply to the metrics.  Don't use this for filtering dimensions. Use
      dimension_filter instead. The `field_name` in a `metric_filter` must
      be a metric, as defined in the `get_standard_metrics` and
      `get_metrics` tools.
      For more information about the expected format of this argument, see
      the `run_report_metric_filter_hints` tool.
    order_bys: A list of Data API OrderBy
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/OrderBy)
      objects to apply to the dimensions and metrics.
      For more information about the expected format of this argument, see
      the `run_report_order_bys_hints` tool.
    limit: The maximum number of rows to return in each response. Value must
      be a positive integer <= 250,000. Used to paginate through large
      reports, following the guide at
      https://developers.google.com/analytics/devguides/reporting/data/v1/basics#pagination.
    offset: The row count of the start row. The first row is counted as row
      0. Used to paginate through large
      reports, following the guide at
      https://developers.google.com/analytics/devguides/reporting/data/v1/basics#pagination.
    return_property_quota: Whether to return realtime property quota in the response.
    minute_ranges: Optional minute ranges (max 2), e.g.
      [{"name": "last5", "start_minutes_ago": 4, "end_minutes_ago": 0}].
      start_minutes_ago can be at most 29. Omit for the last 30 minutes.

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "dimension_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "dimensions": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "limit": {
      "type": "number",
      "default": null
    },
    "metric_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "metrics": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "minute_ranges": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    },
    "offset": {
      "type": "number",
      "default": null
    },
    "order_bys": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    },
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    },
    "return_property_quota": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "dimensions",
    "metrics",
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "dimensions": [
    "date"
  ],
  "metrics": [
    "sessions"
  ],
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\reporting\realtime.py`:84. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-report"></a>
## run_report

Registered identifier: `mcp__google_analytics__run_report`. Server: `google_analytics`.

Runs a Google Analytics Data API report.

Note that the reference docs at
https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta
all use camelCase field names, but field names passed to this method should
be in snake_case since the tool is using the protocol buffers (protobuf)
format. The protocol buffers for the Data API are available at
https://github.com/googleapis/googleapis/tree/master/google/analytics/data/v1beta.

Args:
    property_id: The Google Analytics property ID. Accepted formats are:
      - A number
      - A string consisting of 'properties/' followed by a number
    date_ranges: A list of date ranges
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/DateRange)
      to include in the report.
    dimensions: A list of dimensions to include in the report.
    metrics: A list of metrics to include in the report.
    dimension_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/FilterExpression)
      to apply to the dimensions.  Don't use this for filtering metrics. Use
      metric_filter instead. The `field_name` in a `dimension_filter` must
      be a dimension, as defined in the `get_standard_dimensions` and
      `get_dimensions` tools.
    metric_filter: A Data API FilterExpression
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/FilterExpression)
      to apply to the metrics.  Don't use this for filtering dimensions. Use
      dimension_filter instead. The `field_name` in a `metric_filter` must
      be a metric, as defined in the `get_standard_metrics` and
      `get_metrics` tools.
    order_bys: A list of Data API OrderBy
      (https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/OrderBy)
      objects to apply to the dimensions and metrics.
    limit: The maximum number of rows to return in each response. Value must
      be a positive integer <= 250,000. Used to paginate through large
      reports, following the guide at
      https://developers.google.com/analytics/devguides/reporting/data/v1/basics#pagination.
    offset: The row count of the start row. The first row is counted as row
      0. Used to paginate through large
      reports, following the guide at
      https://developers.google.com/analytics/devguides/reporting/data/v1/basics#pagination.
    currency_code: The currency code to use for currency values. Must be in
      ISO4217 format, such as "AED", "USD", "JPY". If the field is empty, the
      report uses the property's default currency.
    return_property_quota: Whether to return property quota in the response.

Classification: **provider read-only**. Provider: Google Analytics Admin/Data APIs. Capability tags: analytics, engagement, sessions, traffic, events, funnels.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: May consume API quota and refresh existing OAuth credentials.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "currency_code": {
      "type": "string",
      "default": null
    },
    "date_ranges": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      }
    },
    "dimension_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "dimensions": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "limit": {
      "type": "number",
      "default": null
    },
    "metric_filter": {
      "type": "object",
      "properties": {},
      "additionalProperties": {},
      "default": null
    },
    "metrics": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "offset": {
      "type": "number",
      "default": null
    },
    "order_bys": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {},
        "additionalProperties": {}
      },
      "default": null
    },
    "property_id": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "string"
        }
      ]
    },
    "return_property_quota": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "date_ranges",
    "dimensions",
    "metrics",
    "property_id"
  ]
}
```

### Example input - documentation only

```json
{
  "date_ranges": [
    {
      "start_date": "2026-11-07",
      "end_date": "2026-12-04"
    }
  ],
  "dimensions": [
    "sessionDefaultChannelGroup"
  ],
  "metrics": [
    "sessions"
  ],
  "property_id": 509815873
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `C:\Users\PRATIKSHAM\AppData\Roaming\uv\tools\analytics-mcp\Lib\site-packages\analytics_mcp\tools\reporting\core.py`:82. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
