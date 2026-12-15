# Google Performance - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

Page speed stopwatch. Use this for Lighthouse laboratory tests and CrUX real-user performance. A test is not a website visit count and a score is not a Google ranking. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Google Performance capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

Custom Python project `google_performance`, package 1.0.0. Runtime requirement Python >=3.13,<3.14; current configured interpreter is its .venv. Entry `server.py` uses STDIO. `GOOGLE_PERFORMANCE_API_KEY` comes from process environment or a narrowly scoped HKCU Environment lookup for this variable. No key value belongs in a report.

Modules: config/security/validation constrain requests, http_client handles deadlines and retries, pagespeed/lighthouse parse lab results, crux handles field data, storage retains hashed cache and immutable baselines, comparison compares saved measurements. Default request timeout 100s; operation budget 180s; batch budget 300s; concurrency 2 (max 3); batch max 5 URLs (configured ceiling 10); competitor default 3 (max 4); retry limit 2 (max 3). Default PSI TTL 3600s, CrUX TTL 86400s, negative CrUX TTL 3600s. Cache is `data/cache`; baselines `data/baselines`.

Envelope is `ok`, `schema_version`, `data`, `error`; errors retain code/message/http_status/retryable/details. `get_server_status(connectivity_check=false)` performs local status inspection; true can query CrUX. Diagnostics may reuse cache but a miss can invoke PageSpeed. Batch/compare multiply API work. Baseline save writes local files and may call APIs. PageSpeed loads third-party scripts and can emit diagnostic traffic. Owner authorization is required for tests with analytics side effects; this documentation run issued none. Provider quotas/remaining balance were not freshly queried.

Source: `D:\IT MART24\System_Programs\google_performance\server.py`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-11-26` (historical, not re-executed). Installed version: `google-performance-mcp 1.0.0`.

### Sanitized startup configuration

```json
{
  "command": "D:/IT MART24/System_Programs/google_performance/.venv/Scripts/python.exe",
  "args": [
    "-B",
    "D:/IT MART24/System_Programs/google_performance/server.py"
  ],
  "cwd": "D:/IT MART24/System_Programs/google_performance",
  "startup_timeout_sec": 120.0,
  "tool_timeout_sec": 380.0,
  "enabled": true,
  "environmentVariableNames": [],
  "credentialReferences": [],
  "publicEnvironment": {}
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="compare-competitor-performance"></a>
## compare_competitor_performance

Registered identifier: `mcp__google_performance__compare_competitor_performance`. Server: `google_performance`.

Benchmark primary URL against at most three competitors by default, under the same requested strategy/categories. Optional CrUX is separate. Scores do not establish search rankings.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "competitor_urls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "minItems": 1,
      "maxItems": 4
    },
    "include_crux": {
      "type": "boolean",
      "default": false
    },
    "primary_url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    }
  },
  "required": [
    "competitor_urls",
    "primary_url"
  ]
}
```

### Example input - documentation only

```json
{
  "competitor_urls": [
    "REPLACE_WITH_REVIEWED_COMPETITOR_URL"
  ],
  "primary_url": "REPLACE_WITH_REVIEWED_PRIMARY_URL"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:121. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="compare-mobile-desktop"></a>
## compare_mobile_desktop

Registered identifier: `mcp__google_performance__compare_mobile_desktop`. Server: `google_performance`.

Compare mobile and desktop lab scores and metric changes, shared and device-specific bottlenecks. Reuses cached reports and preserves partial failures.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:116. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="compare-performance-baselines"></a>
## compare_performance_baselines

Registered identifier: `mcp__google_performance__compare_performance_baselines`. Server: `google_performance`.

Compare stored lab/field measurements: absolute and valid percentage changes, missing data, config/version differences. Single-run changes are not confirmed regressions.

Classification: **read-only local saved baseline data**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: Reads existing baseline files; no provider request required by this operation.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "after_id": {
      "type": "string",
      "pattern": "^[0-9a-f]{32}$"
    },
    "before_id": {
      "type": "string",
      "pattern": "^[0-9a-f]{32}$"
    }
  },
  "required": [
    "after_id",
    "before_id"
  ]
}
```

### Example input - documentation only

```json
{
  "after_id": "c76933efc20a441eb110c1aa945cc091",
  "before_id": "c76933efc20a441eb110c1aa945cc091"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:145. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-crux-metrics"></a>
## get_crux_metrics

Registered identifier: `mcp__google_performance__get_crux_metrics`. Server: `google_performance`.

Query real-world CrUX p75, histograms, fractions and dates. Omit metrics for all available. 404 means unavailable; URL-to-origin fallback is explicit and opt-in. Never substitutes TBT for INP.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "form_factor": {
      "type": "string",
      "enum": [
        "ALL",
        "PHONE",
        "DESKTOP",
        "TABLET"
      ],
      "default": "ALL"
    },
    "metrics": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        {
          "type": "null"
        }
      ],
      "maxLength": 30,
      "default": null
    },
    "origin_fallback": {
      "type": "boolean",
      "default": false
    },
    "scope": {
      "type": "string",
      "enum": [
        "origin",
        "url"
      ],
      "default": "origin"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:108. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-failed-audits"></a>
## get_failed_audits

Registered identifier: `mcp__google_performance__get_failed_audits`. Server: `google_performance`.

Return non-passing scored audits in selected categories, with applicability and scoring mode. Manual, informative, error and not-applicable audits are excluded from failures.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "expanded": {
      "type": "boolean",
      "default": false
    },
    "limit": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Maximum findings; default from settings.json.",
      "minimum": 1,
      "maximum": 50,
      "default": null
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:102. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-lcp-diagnostics"></a>
## get_lcp_diagnostics

Registered identifier: `mcp__google_performance__get_lcp_diagnostics`. Server: `google_performance`.

Reuse cache for measured LCP element, timing subparts, discovery, priorities and Lighthouse recommendations. Explicitly reports unavailable information. Does not inspect local source.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "expanded": {
      "type": "boolean",
      "default": false
    },
    "limit": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Maximum findings; default from settings.json.",
      "minimum": 1,
      "maximum": 50,
      "default": null
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:96. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-performance-opportunities"></a>
## get_performance_opportunities

Registered identifier: `mcp__google_performance__get_performance_opportunities`. Server: `google_performance`.

Reuse Lighthouse cache for traditional opportunities and new insights, savings, resources and DOM nodes. Savings may overlap. expanded includes bounded diagnostic details.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "expanded": {
      "type": "boolean",
      "default": false
    },
    "limit": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Maximum findings; default from settings.json.",
      "minimum": 1,
      "maximum": 50,
      "default": null
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:90. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="get-server-status"></a>
## get_server_status

Registered identifier: `mcp__google_performance__get_server_status`. Server: `google_performance`.

Report versions, key availability boolean, configuration, cache and API attempt counters. No API quota unless connectivity_check is true (one CrUX control query).

Classification: **local metadata by default; optional provider connectivity request**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: connectivity_check=false is local; true can call CrUX and consume API quota.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "connectivity_check": {
      "type": "boolean",
      "default": false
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
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:79. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="list-performance-baselines"></a>
## list_performance_baselines

Registered identifier: `mcp__google_performance__list_performance_baselines`. Server: `google_performance`.

List immutable local baseline IDs, labels, saved/analysis dates, target URLs and strategies, with pagination and no Google API calls.

Classification: **read-only local saved baseline data**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: Reads existing baseline files; no provider request required by this operation.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "limit": {
      "type": "number",
      "minimum": 1,
      "maximum": 200,
      "default": 100
    },
    "offset": {
      "type": "number",
      "minimum": 0,
      "default": 0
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
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:152. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-batch-performance-audit"></a>
## run_batch_performance_audit

Registered identifier: `mcp__google_performance__run_batch_performance_audit`. Server: `google_performance`.

Audit at most five URLs by default, with two concurrent requests and a 300-second total budget. Return successful and failed results independently; reuse cache.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "concurrency": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "minimum": 1,
      "maximum": 3,
      "default": null
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "urls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "minItems": 1,
      "maxItems": 10
    }
  },
  "required": [
    "urls"
  ]
}
```

### Example input - documentation only

```json
{
  "urls": [
    "https://itmart24.com/"
  ]
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:129. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="run-pagespeed"></a>
## run_pagespeed

Registered identifier: `mcp__google_performance__run_pagespeed`. Server: `google_performance`.

Run Google PageSpeed v5 and return concise lab scores, numeric metrics and source metadata. Missing metrics remain null; all four categories by default.

Classification: **provider read-only**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:84. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="save-performance-baseline"></a>
## save_performance_baseline

Registered identifier: `mcp__google_performance__save_performance_baseline`. Server: `google_performance`.

Save an immutable local baseline with label, timestamps, config, lab data and available matching cached field data. include_field_data explicitly allows an additional CrUX query.

Classification: **provider read + local immutable baseline write**. Provider: PageSpeed Insights v5 and Chrome UX Report. Capability tags: performance, lighthouse, mobile, desktop, crux.

Permissions: Current owner task authorization; Existing provider/property access. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "bypass_cache": {
      "type": "boolean",
      "default": false
    },
    "categories": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "performance",
              "accessibility",
              "best-practices",
              "seo"
            ]
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Defaults to all four categories; diagnostic tools request performance.",
      "maxLength": 4,
      "default": null
    },
    "include_field_data": {
      "type": "boolean",
      "default": false
    },
    "label": {
      "type": "string",
      "minLength": 1,
      "maxLength": 120
    },
    "strategy": {
      "type": "string",
      "enum": [
        "mobile",
        "desktop"
      ],
      "default": "mobile"
    },
    "url": {
      "type": "string",
      "description": "Public HTTP/HTTPS URL; no credentials or private addresses.",
      "minLength": 8,
      "maxLength": 4096
    }
  },
  "required": [
    "label",
    "url"
  ]
}
```

### Example input - documentation only

```json
{
  "label": "REPLACE_WITH_REVIEWED_LABEL",
  "url": "https://itmart24.com/"
}
```

### Established output schema

```json
{
  "type": "object",
  "properties": {
    "data": {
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
    },
    "error": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "details": {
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
            },
            "http_status": {
              "anyOf": [
                {
                  "type": "number"
                },
                {
                  "type": "null"
                }
              ]
            },
            "message": {
              "type": "string"
            },
            "retryable": {
              "type": "boolean"
            }
          },
          "required": [
            "code",
            "message"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "ok": {
      "type": "boolean"
    },
    "schema_version": {
      "const": 1,
      "type": "number"
    }
  },
  "required": [
    "ok"
  ]
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\google_performance\server.py`:137. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
