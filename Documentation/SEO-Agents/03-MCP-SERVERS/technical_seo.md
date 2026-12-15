# Technical SEO - complete server and tool reference

Documentation version: 1.0.1 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

A careful website inspection robot. Use saved crawl evidence first. A new crawl makes requests and needs explicit scope, budget and the existing execution grant mechanism. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Technical SEO capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

Custom package 0.1.0, source `technical_seo`, current configured `.venv-candidate` CPython 3.14.10 interpreter and `-B -m technical_seo.server` over STDIO. APSW storage; catalogue schema 4, crawl schema 3, ruleset 2.0.0. Ten tools have strict nested `input` contracts except the empty health call. The full schema below comes from the second-pilot STDIO schema snapshot, not an imagined SQL API.

Controller creates immutable plans and bounded jobs. The ordinary public build is network-gated. The accepted second representative live pilot used a sealed, independently authorized exact release and a consumed owner-bound signed nonce grant. Its success does not open general crawling or authorize a resume/new grant. Planning can write local state but does not authorize networking. Start/resume consume network and storage; cancellation changes job state; report export writes local files. Query/list/get/compare are the preferred reuse path.

Defaults are further described in the custom architecture guide. Current source and second-pilot acceptance supersede older schema-2 and identification-fixture-only statements in historical notes. A Windows-owned subprocess/job object and memory bound are not an operating-system network sandbox. See security/policy modules for exact fail-closed hostname, TLS, DNS, transaction-path and robots enforcement. No crawl or grant was created by this documentation task.

Source: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-12-06` (historical, not re-executed). Installed version: `itmart24-technical-seo-mcp 0.1.0`.

### Sanitized startup configuration

```json
{
  "command": "D:\\IT MART24\\System_Programs\\technical_seo_mcp\\.venv-candidate\\Scripts\\python.exe",
  "args": [
    "-B",
    "-m",
    "technical_seo.server"
  ],
  "cwd": "D:\\IT MART24\\System_Programs\\technical_seo_mcp",
  "startup_timeout_sec": 30,
  "tool_timeout_sec": 60,
  "enabled": true,
  "required": false,
  "startup_readiness": "connection",
  "environmentVariableNames": [],
  "credentialReferences": [],
  "publicEnvironment": {}
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### December 7, 2026 startup incident and resilience

Codex initialization failed because a retained Codex/Python process tree held exclusive storage ownership. Manual startup exposed `technical_seo.models.StateError: Storage already has an active owner`; Python 3.14.10 was working. Closing VS Code did not stop the retained tree. Its identified owner tree was subsequently terminated, the manual server remained operational until interrupted, and restarted Codex exposed all seven servers / 102 tools, including this server's 10 tools. These are initialization/capability observations, not complete downstream API or runtime health. Historical PIDs must never be reused blindly.

On 2026-12-07, after confirming Boolean support in installed Codex CLI 0.160.1 and official OpenAI startup semantics, only this server's `required = true` was changed to `required = false`. The secure verified backup path and exact evidence are in the [incident report](<../10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md>). `enabled = true`, `startup_readiness = "connection"`, command, arguments, cwd, timeouts and all other configuration bytes were preserved. Readback is verified; activation awaits the next normal Codex restart. The working session was not restarted.

`FileLease`, `controller.lock` and all storage ownership protections remain unchanged. Concurrent instances sharing the same exclusive storage can still conflict; a permanent multi-session solution is deferred. If a task requires this server and it is unavailable, report the limitation rather than silently fabricate or substitute incomplete results. Follow the [beginner recovery procedure](<../10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-RECOVERY.md>); do not delete the lock or reinstall working dependencies.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="seo-cancel-crawl"></a>
## seo_cancel_crawl

Registered identifier: `mcp__technical_seo__seo_cancel_crawl`. Server: `technical_seo`.

Request explicit whole-job cancellation; return promptly while the owned worker shuts down.

Classification: **local-job-control**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/JobInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "JobInput": {
      "additionalProperties": false,
      "properties": {
        "job_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Job Id",
          "type": "string"
        }
      },
      "required": [
        "job_id"
      ],
      "title": "JobInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_cancel_crawlStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "job_id": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-compare-crawls"></a>
## seo_compare_crawls

Registered identifier: `mcp__technical_seo__seo_compare_crawls`. Server: `technical_seo`.

Compare compatible snapshots without treating unfetched newer URLs as resolved issues.

Classification: **read-only local**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/CompareInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "CompareInput": {
      "additionalProperties": false,
      "properties": {
        "older": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Older",
          "type": "string"
        },
        "newer": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Newer",
          "type": "string"
        },
        "cursor": {
          "default": 0,
          "maximum": 10000000,
          "minimum": 0,
          "title": "Cursor",
          "type": "integer"
        },
        "limit": {
          "default": 50,
          "maximum": 100,
          "minimum": 1,
          "title": "Limit",
          "type": "integer"
        }
      },
      "required": [
        "older",
        "newer"
      ],
      "title": "CompareInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_compare_crawlsStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "older": "c76933efc20a441eb110c1aa945cc091",
    "newer": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-export-report"></a>
## seo_export_report

Registered identifier: `mcp__technical_seo__seo_export_report`. Server: `technical_seo`.

Create a bounded JSON/CSV/XLSX/standalone HTML report at a generated local path.

Classification: **local-write**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/ExportInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "ExportInput": {
      "additionalProperties": false,
      "properties": {
        "job_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Job Id",
          "type": "string"
        },
        "format": {
          "default": "json",
          "enum": [
            "json",
            "csv",
            "xlsx",
            "html"
          ],
          "title": "Format",
          "type": "string"
        },
        "max_rows": {
          "default": 10000,
          "maximum": 50000,
          "minimum": 1,
          "title": "Max Rows",
          "type": "integer"
        }
      },
      "required": [
        "job_id"
      ],
      "title": "ExportInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_export_reportStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "job_id": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-get-job"></a>
## seo_get_job

Registered identifier: `mcp__technical_seo__seo_get_job`. Server: `technical_seo`.

Read bounded persisted progress and recent events without waiting for a crawl to complete.

Classification: **read-only local**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/StatusInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "StatusInput": {
      "additionalProperties": false,
      "properties": {
        "job_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Job Id",
          "type": "string"
        },
        "event_after": {
          "default": 0,
          "minimum": 0,
          "title": "Event After",
          "type": "integer"
        }
      },
      "required": [
        "job_id"
      ],
      "title": "StatusInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_get_jobStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "job_id": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-health"></a>
## seo_health

Registered identifier: `mcp__technical_seo__seo_health`. Server: `technical_seo`.

Report actual SQLite/TLS runtimes, scope, live gates and storage ownership.

Classification: **read-only local**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {},
  "type": "object",
  "additionalProperties": false,
  "title": "seo_healthStrictArguments"
}
```

### Example input - documentation only

```json
{}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-list-crawls"></a>
## seo_list_crawls

Registered identifier: `mcp__technical_seo__seo_list_crawls`. Server: `technical_seo`.

List bounded historical job metadata.

Classification: **read-only local**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/ListInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "ListInput": {
      "additionalProperties": false,
      "properties": {
        "cursor": {
          "default": 0,
          "maximum": 1000000,
          "minimum": 0,
          "title": "Cursor",
          "type": "integer"
        },
        "limit": {
          "default": 50,
          "maximum": 100,
          "minimum": 1,
          "title": "Limit",
          "type": "integer"
        }
      },
      "title": "ListInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_list_crawlsStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {}
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-plan-crawl"></a>
## seo_plan_crawl

Registered identifier: `mcp__technical_seo__seo_plan_crawl`. Server: `technical_seo`.

Offline validated immutable crawl plan. Saving a plan does not authorize network execution.

Classification: **local-write**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/PlanInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "NetworkAuth": {
      "additionalProperties": false,
      "properties": {
        "mode": {
          "default": "anonymous",
          "enum": [
            "anonymous",
            "shopify_web_bot_auth"
          ],
          "title": "Mode",
          "type": "string"
        },
        "credential_id": {
          "anyOf": [
            {
              "pattern": "^[a-f0-9]{32}$",
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Credential Id"
        }
      },
      "title": "NetworkAuth",
      "type": "object"
    },
    "PlanInput": {
      "additionalProperties": false,
      "properties": {
        "network_auth": {
          "$ref": "#/$defs/NetworkAuth"
        },
        "seeds": {
          "items": {
            "maxLength": 4096,
            "minLength": 1,
            "type": "string"
          },
          "maxItems": 20,
          "minItems": 1,
          "title": "Seeds",
          "type": "array"
        },
        "profile": {
          "default": "pilot",
          "enum": [
            "pilot",
            "standard"
          ],
          "title": "Profile",
          "type": "string"
        },
        "max_requests": {
          "anyOf": [
            {
              "maximum": 10000,
              "minimum": 1,
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Max Requests"
        },
        "include_sitemap": {
          "default": true,
          "title": "Include Sitemap",
          "type": "boolean"
        }
      },
      "title": "PlanInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_plan_crawlStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {}
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-query-crawl"></a>
## seo_query_crawl

Registered identifier: `mcp__technical_seo__seo_query_crawl`. Server: `technical_seo`.

Read a typed inventory dataset using keyset pagination and bound filters; no SQL interface.

Classification: **read-only local**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/QueryInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "QueryInput": {
      "additionalProperties": false,
      "properties": {
        "job_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Job Id",
          "type": "string"
        },
        "dataset": {
          "default": "findings",
          "enum": [
            "pages",
            "findings",
            "links",
            "redirects",
            "canonicals",
            "sitemaps",
            "sitemap_processing",
            "structured",
            "fetches",
            "frontier",
            "coverage",
            "events"
          ],
          "title": "Dataset",
          "type": "string"
        },
        "cursor": {
          "default": 0,
          "maximum": 10000000,
          "minimum": 0,
          "title": "Cursor",
          "type": "integer"
        },
        "limit": {
          "default": 50,
          "maximum": 100,
          "minimum": 1,
          "title": "Limit",
          "type": "integer"
        },
        "rule_id": {
          "anyOf": [
            {
              "pattern": "^[A-Z][A-Z0-9_.]{1,63}$",
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Rule Id"
        },
        "severity": {
          "anyOf": [
            {
              "enum": [
                "high",
                "medium",
                "low",
                "info"
              ],
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Severity"
        }
      },
      "required": [
        "job_id"
      ],
      "title": "QueryInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_query_crawlStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "job_id": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-resume-crawl"></a>
## seo_resume_crawl

Registered identifier: `mcp__technical_seo__seo_resume_crawl`. Server: `technical_seo`.

Explicitly resume an authorized interrupted job with cumulative budgets and fresh robots checks.

Classification: **network-and-local-write; independent owner grant and task authorization required**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/JobInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "JobInput": {
      "additionalProperties": false,
      "properties": {
        "job_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Job Id",
          "type": "string"
        }
      },
      "required": [
        "job_id"
      ],
      "title": "JobInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_resume_crawlStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "job_id": "c76933efc20a441eb110c1aa945cc091"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="seo-start-crawl"></a>
## seo_start_crawl

Registered identifier: `mcp__technical_seo__seo_start_crawl`. Server: `technical_seo`.

Idempotently start an independently authorized plan; public networking is blocked in this build.

Classification: **network-and-local-write; independent owner grant and task authorization required**. Provider: Local retained crawl inventories / separately authorized live crawl. Capability tags: technical-seo, crawling, robots, canonicals, metadata, structured-data, reports.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: See read/write classification; retained-data reads preferred.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "properties": {
    "input": {
      "$ref": "#/$defs/StartInput"
    }
  },
  "required": [
    "input"
  ],
  "type": "object",
  "$defs": {
    "StartInput": {
      "additionalProperties": false,
      "properties": {
        "plan_id": {
          "pattern": "^[a-f0-9]{32}$",
          "title": "Plan Id",
          "type": "string"
        },
        "request_id": {
          "pattern": "^[A-Za-z0-9_-]{1,64}$",
          "title": "Request Id",
          "type": "string"
        }
      },
      "required": [
        "plan_id",
        "request_id"
      ],
      "title": "StartInput",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "seo_start_crawlStrictArguments"
}
```

### Example input - documentation only

```json
{
  "input": {
    "plan_id": "c76933efc20a441eb110c1aa945cc091",
    "request_id": "REPLACE_WITH_REVIEWED_REQUEST_ID"
  }
}
```

### Established output schema

```json
{
  "properties": {
    "ok": {
      "title": "Ok",
      "type": "boolean"
    },
    "result": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "title": "Result"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/$defs/ErrorResult"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    }
  },
  "required": [
    "ok"
  ],
  "type": "object",
  "$defs": {
    "ErrorResult": {
      "additionalProperties": false,
      "properties": {
        "code": {
          "title": "Code",
          "type": "string"
        },
        "message": {
          "title": "Message",
          "type": "string"
        }
      },
      "required": [
        "code",
        "message"
      ],
      "title": "ErrorResult",
      "type": "object"
    }
  },
  "additionalProperties": false,
  "title": "ToolResponse"
}
```

Output status: Available structured envelope; not every provider row is specified Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\technical_seo_mcp\technical_seo\server.py`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
