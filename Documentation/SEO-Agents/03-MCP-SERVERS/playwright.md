# Playwright browser inspection - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

An isolated browser helper. Use this to see rendered pages and inspect interactions when the browser security gate and current task permit it. A screenshot does not prove indexing. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Playwright browser inspection capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

Workspace package 1.0.0 wraps `@playwright/mcp` 0.0.86. The configured Node CLI uses the dedicated Chromium executable, headless isolated context, explicit `--sandbox`, `--no-webmcp`, vision/pdf/devtools capabilities, 1366x768 initial viewport, action timeout 10s, navigation 60s, dedicated output directory and URL-parameter redaction. See the sanitized exact configuration below. Never attach personal profiles or import authentication state.

42 tools are exposed; three disabled tools are `browser_run_code_unsafe`, `browser_file_upload`, `browser_drop`. Do not enable them. Ordinary `browser_evaluate` is only for authorized DOM diagnostics, not OS/file access or bypassing restrictions. `browser_network_request` actively sends an HTTP request; it does **not** install interception or default-deny containment. There is no exposed route/interception tool capable of proving complete analytics isolation.

Actual Chromium Network Service sandboxing was not proven. A December 2 experiment fell back to unsandboxed execution after executable-access failure. Phase 3A browser-runtime acceptance and independent execution review remain blocked. An explicit flag is not proof of effective sandboxing. Run only as normal non-administrator, preserve TLS validation, filesystem guards, transport and output restrictions. A 390px historical viewport resize was not mobile-device emulation. Source/copy tests cannot substitute for browser-runtime evidence. Do not execute the existing Clarity browser harness unchanged as a workaround.

Source: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Configuration: `C:/Users/PRATIKSHAM/.codex/config.toml`. Status: **configured-and-exposed; historical verification retained**. Last provider verification: `2026-12-03` (historical, not re-executed). Installed version: `@playwright/mcp 0.0.86`.

### Sanitized startup configuration

```json
{
  "command": "C:/Program Files/nodejs/node.exe",
  "args": [
    "D:/IT MART24/System_Programs/playwright_mcp/node_modules/@playwright/mcp/cli.js",
    "--browser",
    "chrome",
    "--executable-path",
    "C:/Users/PRATIKSHAM/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe",
    "--headless",
    "--isolated",
    "--sandbox",
    "--no-webmcp",
    "--caps",
    "vision,pdf,devtools",
    "--viewport-size",
    "1366x768",
    "--console-level",
    "info",
    "--timeout-action",
    "10000",
    "--timeout-navigation",
    "60000",
    "--output-dir",
    "D:/IT MART24/System_Programs/playwright_mcp/output",
    "--output-max-size",
    "524288000",
    "--redact-url-params",
    "token,access_token,refresh_token,id_token,auth,authorization,code,otp,password,email,phone,session,session_id,sessionId,sid,customer_id,verification_token,reset_token"
  ],
  "cwd": "D:/IT MART24/System_Programs/playwright_mcp",
  "startup_timeout_sec": 120.0,
  "tool_timeout_sec": 180.0,
  "disabled_tools": [
    "browser_run_code_unsafe",
    "browser_file_upload",
    "browser_drop"
  ],
  "enabled": true,
  "environmentVariableNames": [],
  "credentialReferences": [],
  "publicEnvironment": {}
}
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="browser-annotate"></a>
## browser_annotate

Registered identifier: `mcp__playwright__browser_annotate`. Server: `playwright`.

Open the Playwright Dashboard in annotation mode for the current page and wait for the user to draw annotations. Returns the annotated screenshot, ARIA snapshot, and the list of annotations.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-click"></a>
## browser_click

Registered identifier: `mcp__playwright__browser_click`. Server: `playwright`.

Perform click on a web page

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "button": {
      "type": "string",
      "enum": [
        "left",
        "right",
        "middle"
      ],
      "description": "Button to click, defaults to left"
    },
    "doubleClick": {
      "type": "boolean",
      "description": "Whether to perform a double click instead of a single click"
    },
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "modifiers": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "Alt",
          "Control",
          "ControlOrMeta",
          "Meta",
          "Shift"
        ]
      },
      "description": "Modifier keys to press"
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    }
  },
  "required": [
    "target"
  ]
}
```

### Example input - documentation only

```json
{
  "target": "REPLACE_WITH_REVIEWED_TARGET"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-close"></a>
## browser_close

Registered identifier: `mcp__playwright__browser_close`. Server: `playwright`.

Close the browser and all open tabs.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-console-messages"></a>
## browser_console_messages

Registered identifier: `mcp__playwright__browser_console_messages`. Server: `playwright`.

Returns all console messages

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "all": {
      "type": "boolean",
      "description": "Return all console messages since the beginning of the session, not just since the last navigation. Defaults to false."
    },
    "filename": {
      "type": "string",
      "description": "File name to save the console messages to. Relative file names are resolved against the workspace root. If not provided, messages are returned as text."
    },
    "level": {
      "type": "string",
      "enum": [
        "error",
        "warning",
        "info",
        "debug"
      ],
      "description": "Level of the console messages to return. Each level includes the messages of more severe levels. Defaults to \"info\"."
    }
  },
  "required": [
    "level"
  ]
}
```

### Example input - documentation only

```json
{
  "level": "error"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-drag"></a>
## browser_drag

Registered identifier: `mcp__playwright__browser_drag`. Server: `playwright`.

Perform drag and drop between two elements

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "endElement": {
      "type": "string",
      "description": "Human-readable target element description used to obtain the permission to interact with the element"
    },
    "endTarget": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    },
    "startElement": {
      "type": "string",
      "description": "Human-readable source element description used to obtain the permission to interact with the element"
    },
    "startTarget": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    }
  },
  "required": [
    "endTarget",
    "startTarget"
  ]
}
```

### Example input - documentation only

```json
{
  "endTarget": "REPLACE_WITH_REVIEWED_ENDTARGET",
  "startTarget": "REPLACE_WITH_REVIEWED_STARTTARGET"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-emulate-media"></a>
## browser_emulate_media

Registered identifier: `mcp__playwright__browser_emulate_media`. Server: `playwright`.

Emulate CSS media features for the page, for example switch between the light and dark color scheme. Omitted parameters are left unchanged; null clears an override.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "colorScheme": {
      "anyOf": [
        {
          "const": "light",
          "type": "string"
        },
        {
          "const": "dark",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Emulates the prefers-color-scheme media feature"
    },
    "contrast": {
      "anyOf": [
        {
          "const": "more",
          "type": "string"
        },
        {
          "const": "no-preference",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Emulates the prefers-contrast media feature"
    },
    "forcedColors": {
      "anyOf": [
        {
          "const": "active",
          "type": "string"
        },
        {
          "const": "none",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Emulates the forced-colors media feature"
    },
    "media": {
      "anyOf": [
        {
          "const": "screen",
          "type": "string"
        },
        {
          "const": "print",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Changes the CSS media type of the page"
    },
    "reducedMotion": {
      "anyOf": [
        {
          "const": "reduce",
          "type": "string"
        },
        {
          "const": "no-preference",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Emulates the prefers-reduced-motion media feature"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-evaluate"></a>
## browser_evaluate

Registered identifier: `mcp__playwright__browser_evaluate`. Server: `playwright`.

Evaluate JavaScript expression on page or element

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "filename": {
      "type": "string",
      "description": "File name to save the result to. Relative file names are resolved against the workspace root. If not provided, result is returned as text."
    },
    "function": {
      "type": "string",
      "description": "() => { /* code */ } or (element) => { /* code */ } when element is provided"
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    }
  },
  "required": [
    "function"
  ]
}
```

### Example input - documentation only

```json
{
  "function": "REPLACE_WITH_REVIEWED_FUNCTION"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-fill-form"></a>
## browser_fill_form

Registered identifier: `mcp__playwright__browser_fill_form`. Server: `playwright`.

Fill multiple form fields

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "element": {
            "type": "string",
            "description": "Human-readable element description used to obtain permission to interact with the element"
          },
          "name": {
            "type": "string",
            "description": "Human-readable field name"
          },
          "target": {
            "type": "string",
            "description": "Exact target element reference from the page snapshot, or a unique element selector"
          },
          "type": {
            "type": "string",
            "enum": [
              "textbox",
              "checkbox",
              "radio",
              "combobox",
              "slider"
            ],
            "description": "Type of the field"
          },
          "value": {
            "type": "string",
            "description": "Value to fill in the field. If the field is a checkbox, the value should be `true` or `false`. If the field is a combobox, the value should be the text of the option."
          }
        },
        "required": [
          "name",
          "target",
          "type",
          "value"
        ]
      },
      "description": "Fields to fill in"
    }
  },
  "required": [
    "fields"
  ]
}
```

### Example input - documentation only

```json
{
  "fields": []
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-find"></a>
## browser_find

Registered identifier: `mcp__playwright__browser_find`. Server: `playwright`.

Search the accessibility snapshot of the current page for text or a regular expression. Returns matching snapshot nodes with a few lines of surrounding context (like search snippets), each shown under its path from the root of the tree, which is cheaper than capturing the whole snapshot when you only need to locate an element and its ref.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filename": {
      "type": "string",
      "description": "Save results to a file instead of returning them in the response. Relative file names are resolved against the workspace root."
    },
    "maxResults": {
      "type": "number",
      "description": "Maximum number of matching items to return. Defaults to returning all matches."
    },
    "regex": {
      "type": "string",
      "description": "Regular expression to search for in the page snapshot. Matching is case-sensitive by default; wrap the pattern in slashes to add flags, e.g. \"/error/i\" for case-insensitive. Provide either text or regex, not both."
    },
    "text": {
      "type": "string",
      "description": "Plain text to search for in the page snapshot (case-insensitive substring match). Provide either text or regex, not both."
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-handle-dialog"></a>
## browser_handle_dialog

Registered identifier: `mcp__playwright__browser_handle_dialog`. Server: `playwright`.

Handle a dialog

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "accept": {
      "type": "boolean",
      "description": "Whether to accept the dialog."
    },
    "promptText": {
      "type": "string",
      "description": "The text of the prompt in case of a prompt dialog."
    }
  },
  "required": [
    "accept"
  ]
}
```

### Example input - documentation only

```json
{
  "accept": false
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-hide-highlight"></a>
## browser_hide_highlight

Registered identifier: `mcp__playwright__browser_hide_highlight`. Server: `playwright`.

Remove a highlight overlay previously added for the element.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used when adding the highlight; must match the value passed to browser_highlight."
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-highlight"></a>
## browser_highlight

Registered identifier: `mcp__playwright__browser_highlight`. Server: `playwright`.

Show a persistent highlight overlay around the element on the page.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "style": {
      "type": "string",
      "description": "Additional inline CSS applied to the highlight overlay, e.g. \"outline: 2px dashed red\"."
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    }
  },
  "required": [
    "target"
  ]
}
```

### Example input - documentation only

```json
{
  "target": "REPLACE_WITH_REVIEWED_TARGET"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-hover"></a>
## browser_hover

Registered identifier: `mcp__playwright__browser_hover`. Server: `playwright`.

Hover over element on page

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    }
  },
  "required": [
    "target"
  ]
}
```

### Example input - documentation only

```json
{
  "target": "REPLACE_WITH_REVIEWED_TARGET"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-click-xy"></a>
## browser_mouse_click_xy

Registered identifier: `mcp__playwright__browser_mouse_click_xy`. Server: `playwright`.

Click mouse button at a given position

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "button": {
      "type": "string",
      "enum": [
        "left",
        "right",
        "middle"
      ],
      "description": "Button to click, defaults to left"
    },
    "clickCount": {
      "type": "number",
      "description": "Number of clicks, defaults to 1"
    },
    "delay": {
      "type": "number",
      "description": "Time to wait between mouse down and mouse up in milliseconds, defaults to 0"
    },
    "x": {
      "type": "number",
      "description": "X coordinate"
    },
    "y": {
      "type": "number",
      "description": "Y coordinate"
    }
  },
  "required": [
    "x",
    "y"
  ]
}
```

### Example input - documentation only

```json
{
  "x": 1,
  "y": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-down"></a>
## browser_mouse_down

Registered identifier: `mcp__playwright__browser_mouse_down`. Server: `playwright`.

Press mouse down

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "button": {
      "type": "string",
      "enum": [
        "left",
        "right",
        "middle"
      ],
      "description": "Button to press, defaults to left"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-drag-xy"></a>
## browser_mouse_drag_xy

Registered identifier: `mcp__playwright__browser_mouse_drag_xy`. Server: `playwright`.

Drag left mouse button to a given position

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "endX": {
      "type": "number",
      "description": "End X coordinate"
    },
    "endY": {
      "type": "number",
      "description": "End Y coordinate"
    },
    "startX": {
      "type": "number",
      "description": "Start X coordinate"
    },
    "startY": {
      "type": "number",
      "description": "Start Y coordinate"
    }
  },
  "required": [
    "endX",
    "endY",
    "startX",
    "startY"
  ]
}
```

### Example input - documentation only

```json
{
  "endX": 1,
  "endY": 1,
  "startX": 1,
  "startY": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-move-xy"></a>
## browser_mouse_move_xy

Registered identifier: `mcp__playwright__browser_mouse_move_xy`. Server: `playwright`.

Move mouse to a given position

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "x": {
      "type": "number",
      "description": "X coordinate"
    },
    "y": {
      "type": "number",
      "description": "Y coordinate"
    }
  },
  "required": [
    "x",
    "y"
  ]
}
```

### Example input - documentation only

```json
{
  "x": 1,
  "y": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-up"></a>
## browser_mouse_up

Registered identifier: `mcp__playwright__browser_mouse_up`. Server: `playwright`.

Press mouse up

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "button": {
      "type": "string",
      "enum": [
        "left",
        "right",
        "middle"
      ],
      "description": "Button to press, defaults to left"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-mouse-wheel"></a>
## browser_mouse_wheel

Registered identifier: `mcp__playwright__browser_mouse_wheel`. Server: `playwright`.

Scroll mouse wheel

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "deltaX": {
      "type": "number",
      "description": "X delta"
    },
    "deltaY": {
      "type": "number",
      "description": "Y delta"
    }
  },
  "required": [
    "deltaX",
    "deltaY"
  ]
}
```

### Example input - documentation only

```json
{
  "deltaX": 1,
  "deltaY": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-navigate"></a>
## browser_navigate

Registered identifier: `mcp__playwright__browser_navigate`. Server: `playwright`.

Navigate to a URL

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "url": {
      "type": "string",
      "description": "The URL to navigate to"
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
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-navigate-back"></a>
## browser_navigate_back

Registered identifier: `mcp__playwright__browser_navigate_back`. Server: `playwright`.

Go back to the previous page in the history

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-network-request"></a>
## browser_network_request

Registered identifier: `mcp__playwright__browser_network_request`. Server: `playwright`.

Returns full details (headers and body) of a single network request, or a single part if `part` is set. Use the number from browser_network_requests.

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filename": {
      "type": "string",
      "description": "File name to save the result to. Relative file names are resolved against the workspace root. If not provided, output is returned as text."
    },
    "index": {
      "type": "number",
      "description": "1-based index of the request, as printed by browser_network_requests."
    },
    "part": {
      "type": "string",
      "enum": [
        "request-headers",
        "request-body",
        "response-headers",
        "response-body"
      ],
      "description": "Return only this part of the request. Omit to return full details."
    }
  },
  "required": [
    "index"
  ]
}
```

### Example input - documentation only

```json
{
  "index": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-network-requests"></a>
## browser_network_requests

Registered identifier: `mcp__playwright__browser_network_requests`. Server: `playwright`.

Returns a numbered list of network requests since loading the page. Use browser_network_request with the number to get full details.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "all": {
      "type": "boolean",
      "description": "Return all network requests since the beginning of the session, not just since the last navigation. Defaults to false."
    },
    "filename": {
      "type": "string",
      "description": "File name to save the network requests to. Relative file names are resolved against the workspace root. If not provided, requests are returned as text."
    },
    "filter": {
      "type": "string",
      "description": "Only return requests whose URL matches this regexp (e.g. \"/api/.*user\")."
    },
    "static": {
      "type": "boolean",
      "description": "Whether to include successful static resources like images, fonts, scripts, etc. Defaults to false."
    }
  },
  "required": [
    "static"
  ]
}
```

### Example input - documentation only

```json
{
  "static": false
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-pdf-save"></a>
## browser_pdf_save

Registered identifier: `mcp__playwright__browser_pdf_save`. Server: `playwright`.

Save page as PDF

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filename": {
      "type": "string",
      "description": "File name to save the pdf to. Relative file names are resolved against the workspace root. If not specified, the pdf is saved into the output directory as `page-{timestamp}.pdf`."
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-press-key"></a>
## browser_press_key

Registered identifier: `mcp__playwright__browser_press_key`. Server: `playwright`.

Press a key on the keyboard

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "key": {
      "type": "string",
      "description": "Name of the key to press or a character to generate, such as `ArrowLeft` or `a`"
    }
  },
  "required": [
    "key"
  ]
}
```

### Example input - documentation only

```json
{
  "key": "REPLACE_WITH_REVIEWED_KEY"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-resize"></a>
## browser_resize

Registered identifier: `mcp__playwright__browser_resize`. Server: `playwright`.

Resize the browser window

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "height": {
      "type": "number",
      "description": "Height of the browser window"
    },
    "width": {
      "type": "number",
      "description": "Width of the browser window"
    }
  },
  "required": [
    "height",
    "width"
  ]
}
```

### Example input - documentation only

```json
{
  "height": 1,
  "width": 1
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-resume"></a>
## browser_resume

Registered identifier: `mcp__playwright__browser_resume`. Server: `playwright`.

Resume script execution after it was paused. When called with step set to true, execution will pause again before the next action.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "location": {
      "type": "string",
      "description": "Pause execution at a specific <file>:<line>, e.g. \"example.spec.ts:42\"."
    },
    "step": {
      "type": "boolean",
      "description": "When true, execution will pause again before the next action, allowing step-by-step debugging."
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-select-option"></a>
## browser_select_option

Registered identifier: `mcp__playwright__browser_select_option`. Server: `playwright`.

Select an option in a dropdown

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    },
    "values": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Array of values to select in the dropdown. This can be a single value or multiple values."
    }
  },
  "required": [
    "target",
    "values"
  ]
}
```

### Example input - documentation only

```json
{
  "target": "REPLACE_WITH_REVIEWED_TARGET",
  "values": []
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-snapshot"></a>
## browser_snapshot

Registered identifier: `mcp__playwright__browser_snapshot`. Server: `playwright`.

Capture accessibility snapshot of the current page, this is better than screenshot

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "boxes": {
      "type": "boolean",
      "description": "Include each element's bounding box as [box=x,y,width,height] in the snapshot. Coordinates are viewport-relative, in CSS pixels (Element.getBoundingClientRect)"
    },
    "depth": {
      "type": "number",
      "description": "Limit the depth of the snapshot tree"
    },
    "filename": {
      "type": "string",
      "description": "Save snapshot to a file instead of returning it in the response. Relative file names are resolved against the workspace root."
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-start-recording"></a>
## browser_start_recording

Registered identifier: `mcp__playwright__browser_start_recording`. Server: `playwright`.

Start recording actions that the user performs in the browser as Playwright code. Use it when the user wants to demonstrate a flow manually. Call browser_stop_recording when the user says they are done to retrieve the recorded actions.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-start-tracing"></a>
## browser_start_tracing

Registered identifier: `mcp__playwright__browser_start_tracing`. Server: `playwright`.

Start trace recording

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-start-video"></a>
## browser_start_video

Registered identifier: `mcp__playwright__browser_start_video`. Server: `playwright`.

Start video recording

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "cursor": {
      "type": "boolean",
      "description": "Render an animated mouse cursor that travels to each action point. Paces actions by 800ms so that the cursor has time to travel."
    },
    "filename": {
      "type": "string",
      "description": "File name to save the video to. Relative file names are resolved against the workspace root. If not specified, the video is saved into the output directory as `video-{timestamp}.webm`."
    },
    "fps": {
      "type": "number",
      "description": "Video frame rate in frames per second, defaults to 25"
    },
    "size": {
      "type": "object",
      "properties": {
        "height": {
          "type": "number",
          "description": "Video height"
        },
        "width": {
          "type": "number",
          "description": "Video width"
        }
      },
      "required": [
        "height",
        "width"
      ],
      "description": "Video size"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-stop-recording"></a>
## browser_stop_recording

Registered identifier: `mcp__playwright__browser_stop_recording`. Server: `playwright`.

Stop the recording started with browser_start_recording and return the recorded actions as Playwright code.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-stop-tracing"></a>
## browser_stop_tracing

Registered identifier: `mcp__playwright__browser_stop_tracing`. Server: `playwright`.

Stop trace recording

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-stop-video"></a>
## browser_stop_video

Registered identifier: `mcp__playwright__browser_stop_video`. Server: `playwright`.

Stop video recording

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-tabs"></a>
## browser_tabs

Registered identifier: `mcp__playwright__browser_tabs`. Server: `playwright`.

List, create, close, or select a browser tab.

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "list",
        "new",
        "close",
        "select"
      ],
      "description": "Operation to perform"
    },
    "index": {
      "type": "number",
      "description": "Tab index, used for close/select. If omitted for close, current tab is closed."
    },
    "isolatedContext": {
      "type": "string",
      "description": "Name of an isolated browser context to create the new tab in, used for new. Tabs in the same isolated context share cookies and storage, tabs in different contexts are fully isolated. If omitted or \"default\", the tab is created in the default context."
    },
    "url": {
      "type": "string",
      "description": "URL to navigate to in the new tab, used for new."
    }
  },
  "required": [
    "action"
  ]
}
```

### Example input - documentation only

```json
{
  "action": "list"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-take-screenshot"></a>
## browser_take_screenshot

Registered identifier: `mcp__playwright__browser_take_screenshot`. Server: `playwright`.

Take a screenshot of the current page. Use browser_snapshot for actions by default. With the vision capability enabled, use screenshot coordinates with the coordinate-based mouse tools for elements not exposed in the accessibility snapshot.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "filename": {
      "type": "string",
      "description": "File name to save the screenshot to. Relative file names are resolved against the workspace root. If not specified, the screenshot is saved into the output directory as `page-{timestamp}.{png|jpeg|webp}`."
    },
    "fullPage": {
      "type": "boolean",
      "description": "When true, takes a screenshot of the full scrollable page, instead of the currently visible viewport. Cannot be used with element screenshots."
    },
    "scale": {
      "type": "string",
      "enum": [
        "css",
        "device"
      ],
      "description": "Image resolution scale. \"css\" produces a screenshot sized in CSS pixels (smaller, consistent across devices). \"device\" produces a high-resolution screenshot using device pixels (larger, accounts for the device pixel ratio). Default is css."
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    },
    "type": {
      "type": "string",
      "enum": [
        "png",
        "jpeg",
        "webp"
      ],
      "description": "Image format for the screenshot. If unset, inferred from the filename extension, otherwise png."
    }
  },
  "required": [
    "scale"
  ]
}
```

### Example input - documentation only

```json
{
  "scale": "css"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-type"></a>
## browser_type

Registered identifier: `mcp__playwright__browser_type`. Server: `playwright`.

Type text into editable element

Classification: **potentially state-changing browser/network; task authorization and safeguards required**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "element": {
      "type": "string",
      "description": "Human-readable element description used to obtain permission to interact with the element"
    },
    "slowly": {
      "type": "boolean",
      "description": "Whether to type one character at a time. Useful for triggering key handlers in the page. By default entire text is filled in at once."
    },
    "submit": {
      "type": "boolean",
      "description": "Whether to submit entered text (press Enter after)"
    },
    "target": {
      "type": "string",
      "description": "Exact target element reference from the page snapshot, or a unique element selector"
    },
    "text": {
      "type": "string",
      "description": "Text to type into the element"
    }
  },
  "required": [
    "target",
    "text"
  ]
}
```

### Example input - documentation only

```json
{
  "target": "REPLACE_WITH_REVIEWED_TARGET",
  "text": "REPLACE_WITH_REVIEWED_TEXT"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-video-chapter"></a>
## browser_video_chapter

Registered identifier: `mcp__playwright__browser_video_chapter`. Server: `playwright`.

Add a chapter marker to the video recording. Shows a full-screen chapter card with blurred backdrop.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "description": {
      "type": "string",
      "description": "Chapter description"
    },
    "duration": {
      "type": "number",
      "description": "Duration in milliseconds to show the chapter card"
    },
    "title": {
      "type": "string",
      "description": "Chapter title"
    }
  },
  "required": [
    "title"
  ]
}
```

### Example input - documentation only

```json
{
  "title": "REPLACE_WITH_REVIEWED_TITLE"
}
```

### Established output schema

```json
null
```

Output status: No complete output JSON Schema established; see description, declaration and source Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-video-hide-actions"></a>
## browser_video_hide_actions

Registered identifier: `mcp__playwright__browser_video_hide_actions`. Server: `playwright`.

Stop annotating actions performed on the page.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {}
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-video-show-actions"></a>
## browser_video_show_actions

Registered identifier: `mcp__playwright__browser_video_show_actions`. Server: `playwright`.

Annotate subsequent actions performed on the page with a callout that names the action and, when styled, marks the action point and highlights the target element. Useful while video recording or screencasting.

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "cursor": {
      "type": "string",
      "enum": [
        "none",
        "pointer"
      ],
      "description": "Cursor decoration for pointer actions. \"pointer\" (default) animates a mouse pointer from the previous action point to the next one; \"none\" disables the cursor decoration."
    },
    "duration": {
      "type": "number",
      "description": "How long each action annotation stays on screen, in milliseconds. Defaults to 500."
    },
    "position": {
      "type": "string",
      "enum": [
        "top-left",
        "top",
        "top-right",
        "bottom-left",
        "bottom",
        "bottom-right"
      ],
      "description": "Where to place the action title relative to the page. Defaults to top-right."
    },
    "style": {
      "type": "object",
      "properties": {
        "highlight": {
          "type": "string",
          "description": "CSS declarations for the box that covers the target element, e.g. \"outline: 2px solid #333\". Not shown when omitted."
        },
        "point": {
          "type": "string",
          "description": "CSS declarations for the zero-sized marker centered on the action point, e.g. \"width: 20px; height: 20px; border-radius: 50%; background: red\". Not shown when omitted."
        },
        "title": {
          "type": "string",
          "description": "CSS declarations for the action title, e.g. \"font-size: 16px\"."
        }
      },
      "description": "Styles of the action decorations."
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

<a id="browser-wait-for"></a>
## browser_wait_for

Registered identifier: `mcp__playwright__browser_wait_for`. Server: `playwright`.

Wait for text to appear or disappear or a specified time to pass. When both text and textGone are provided, waits for the first one to happen

Classification: **browser/local-artifact operation; not intrinsically harmless**. Provider: Actual browser DOM/network/console observations. Capability tags: browser, screenshots, rendered-html, accessibility, responsive.

Permissions: Current owner task authorization; Existing filesystem/network security gates. Side effects: May fetch remote pages and create local browser artifacts.

Appropriate: Use for the exact operation described, with explicit scope/date/limits and valid owner authorization.

Inappropriate: Do not use as a substitute for another data source, as proof of absent data, or outside its permission/cost boundary.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "text": {
      "type": "string",
      "description": "The text to wait for"
    },
    "textGone": {
      "type": "string",
      "description": "The text to wait for to disappear"
    },
    "time": {
      "type": "number",
      "description": "The time to wait in seconds, at most 30. When combined with text or textGone, serves as a timeout for them instead of the default action timeout"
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

Source contract: `D:\IT MART24\System_Programs\playwright_mcp\node_modules\@playwright\mcp\cli.js`. Provenance: TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.. Last verification: Historical saved evidence; NOT a fresh account/endpoint test.

### Explicitly disabled

`browser_run_code_unsafe`, `browser_file_upload`, `browser_drop` are disabled in configuration. Their full schemas were not acquired by enabling them. Preserve this restriction.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
