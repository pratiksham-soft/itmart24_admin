# Microsoft Clarity MCP (installed, held) - complete server and tool reference

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verification: 2026-12-07: local evidence inspection only

Evidence: Current local source, sanitized configuration metadata and retained reports; no provider calls. Historical observations keep their own dates. Related phases: Phase 1 through Phase 3D.2 where referenced. This document grants no execution or production permission.

## Level 1 - What this is

A held Clarity reporting connector. This installed package is a possible connector, not an available ITMart24 reporting service. Do not enable it simply because it is installed. Reuse it before building another connection. A configured tool is a door; it does not prove today's data can pass through it.

## Level 2 - Practical use

1. Read the task-to-tool router and check the current permission boundary.
2. Confirm the exact property/site/URL and reporting period. Prefer existing reports.
3. Pick a tool below and inspect all required arguments and constraints.
4. Ask the connected agent to call the existing tool only when the current task authorizes it.
5. Save a sanitized response, retrieval time, parameters, timezone, limitations and source reference in the task's evidence workspace.

Example prompt: "Use the existing Microsoft Clarity MCP (installed, held) capability for the authorized task. Reuse retained evidence first, explain missing data, and do not install a duplicate connector."

Expected output is described per tool; MCP text/structured envelopes do not by themselves prove provider success. Check `isError`, error objects, warnings, truncation and provider status. Do not retry indefinitely or misread empty rows as no issue/no demand.

## Level 3 - Architecture, configuration and operation

Discovered separate project `microsoft_clarity_mcp`, package `@microsoft/clarity-mcp-server` 3.0.0, CLI `node_modules/@microsoft/clarity-mcp-server/dist/cli.js`. It is **not registered** in the current Codex configuration and exposes no tools to this session. Thirty tool definitions are retained in the original wire schema. They are documented below as historical installed-package contracts; no callable Codex server identifier is assigned.

The December 2 security assessment concluded that no fully compatible and secure configuration was demonstrated; primary configuration stayed unchanged. Original zod 3.25.76 test results were 69 passed/3 skipped, with two historical high-severity audit findings. A candidate dependency change removed those findings but introduced six behavior differences and 27 changed schemas. These are historical results, not a fresh vulnerability scan or approval to upgrade.

Auth supports CLARITY_API_TOKEN and OAuth/login flows; never read, print or copy tokens. Some tools create/regenerate/delete remote topic insight reports and auth/project selection changes session state. Do not classify the whole package as read-only. No verified ITMart24 reporting access, session-recording delivery or reporting permissions were established in this task. The Shopify Clarity source integration is separately documented and does not prove this connector is usable.

Source: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\node_modules\@microsoft\clarity-mcp-server`. Configuration: `None`. Status: **installed-unregistered-held-security-and-compatibility**. Last provider verification: `2026-12-02` (historical, not re-executed). Installed version: `3.0.0`.

### Sanitized startup configuration

```json
null
```

This preserves executable/argument/timeouts and environment-variable **names/references**, never credential values. Credential paths identify where authorized setup lives; they are not files to upload. Reinstallation is a separately authorized recovery procedure, not an action to take during ordinary SEO work.

### Tool contracts and examples

The input schema is the contract: `required` lists mandatory fields, `enum` restricts values, defaults apply only where explicitly supplied. No documented default means unspecified, not invented. Structured return schemas are included where exposed; a generic object is not a complete provider row specification. Additional runtime/provider validation may be stricter. Examples are inert documentation, not permission to execute. Placeholder IDs must be replaced by retained authorized IDs, never guessed.

<a id="query-analytics-dashboard"></a>
## query-analytics-dashboard

Registered identifier: `not registered; historical installed-package tool query-analytics-dashboard`. Server: `@microsoft/clarity-mcp-server`.

Fetch Microsoft Clarity analytics data using a simplified natural language search query. The query should be focused on one specific data retrieval or aggregation task. Avoid complex multi-purpose queries. Time ranges should be explicitly specified when possible. If no time range is provided, prompt the user to specify one. Do NOT use this tool for AI bot, crawler, or crawling-activity questions (which bots or AI crawlers accessed the site, crawled paths, content or page types, HTTP status codes, robots.txt violations, or scrape-to-referral) - use the dedicated Bot Activity tools for those instead.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "A natural language search query string for filtering and shaping analytics data. The query should be specific and include temporal constraints when available. (e.g., 'Top browsers last 3 days', 'The active time duration for mobile devices in United States last week'). Time ranges should be explicitly specified when possible. If no time range is provided, prompt the user to specify one."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "query"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "query": "ITMart24 product comparison"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-session-recordings"></a>
## list-session-recordings

Registered identifier: `not registered; historical installed-package tool list-session-recordings`. Server: `@microsoft/clarity-mcp-server`.

List Microsoft Clarity session recordings based on specified filters. The filters allow you to narrow down the recordings by various criteria such as URLs, device types, browser, OS, country, city, and more. The date filter is required and must be in UTC ISO 8601 format.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "referringUrl": {
          "type": "string",
          "description": "Filter by the referring URL that brought users to the site"
        },
        "userType": {
          "type": "string",
          "enum": [
            "NewUser",
            "ReturningUser"
          ],
          "description": "Filter by user type. Accepted values: NewUser, ReturningUser"
        },
        "sessionIntent": {
          "type": "string",
          "enum": [
            "Low Intention",
            "Medium Intention",
            "High Intention"
          ],
          "description": "Filter by session intention level/user behavior classification."
        },
        "visitedUrls": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "url": {
                "type": "string"
              },
              "operator": {
                "type": "string",
                "enum": [
                  "contains",
                  "startsWith",
                  "endsWith",
                  "excludes",
                  "isExactly",
                  "isExactlyNot",
                  "matchesRegex",
                  "excludesRegex"
                ]
              }
            },
            "required": [
              "url",
              "operator"
            ],
            "additionalProperties": false
          },
          "description": "Filter by URLs visited during the session with pattern matching."
        },
        "entryUrls": {
          "type": "array",
          "items": {
            "$ref": "#/properties/filters/properties/visitedUrls/items"
          },
          "description": "Filter by entry/landing page URLs with pattern matching."
        },
        "exitUrls": {
          "type": "array",
          "items": {
            "$ref": "#/properties/filters/properties/visitedUrls/items"
          },
          "description": "Filter by exit page URLs with pattern matching."
        },
        "country": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by country names (e.g., ['United States', 'Canada', 'United Kingdom'])"
        },
        "city": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by city names (e.g., ['New York', 'London', 'Tokyo'])"
        },
        "state": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by state/province names (e.g., ['California', 'Ontario', 'Bavaria'])"
        },
        "deviceType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Mobile",
              "Tablet",
              "PC",
              "Email",
              "Other"
            ]
          },
          "description": "Filter by device types."
        },
        "browser": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Bot",
              "MiuiBrowser",
              "Chrome",
              "CoralWebView",
              "Edge",
              "Other",
              "Firefox",
              "IE",
              "Unknown",
              "Headless",
              "MobileApp",
              "Opera",
              "OperaMini",
              "Safari",
              "Samsung",
              "SamsungInternet",
              "Sogou",
              "UCBrowser",
              "YandexBrowser",
              "QQBrowser"
            ]
          },
          "description": "Filter by browser types."
        },
        "os": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "BlackBerry",
              "Android",
              "ChromeOS",
              "iOS",
              "Linux",
              "MacOS",
              "Other",
              "Windows",
              "WindowsMobile"
            ]
          },
          "description": "Filter by operating systems."
        },
        "source": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by UTM source parameter values (e.g., ['google', 'facebook', 'direct'])"
        },
        "medium": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by UTM medium parameter values. Common values: ['organic', 'cpc', 'email', 'social', 'referral']"
        },
        "campaign": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by UTM campaign parameter values (e.g., ['summer_sale', 'product_launch'])"
        },
        "channel": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "OrganicSearch",
              "Direct",
              "Email",
              "Display",
              "Social",
              "PaidSearch",
              "Other",
              "Affiliate",
              "Referral",
              "Video",
              "Audio",
              "SMS",
              "AITools",
              "PaidAITools"
            ]
          },
          "description": "Filter by marketing channel classifications."
        },
        "smartEvents": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by smart event names/IDs. Can be user-defined events or Clarity auto events: 'Purchase', 'ContactUs', 'SubmitForm', 'AddToCart', 'RequestQuote', 'SignUp', 'BeginCheckout', 'Download', 'Login', 'Search', 'Play', 'Deposit', 'Schedule', 'Subscribe', 'FindLocation', 'OutboundClick', 'ShowMore', 'Book', 'RetryRefresh', 'Pay', 'Pause', 'Upload', 'CheckAvailability', 'Withdraw', 'Export', 'SeeReviews', 'AddPaymentMethod', 'AddToWishlist', 'NotifyMe', 'CheckIn', 'TransferMoney', 'Upgrade', 'ContinueAsGuest', 'Mute', 'Exchange', 'ApplyCoupon', 'Unsubscribe', 'AddToCalendar', 'Unmute', 'EnterFullScreen', 'DeleteAccount', 'AppInstall', 'Checkout', 'OrderSuccess'"
        },
        "javascriptErrors": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by JavaScript error messages or patterns. Use empty string '' to match any JavaScript error"
        },
        "clickErrors": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by click error patterns or messages. Use empty string '' to match any click error"
        },
        "clickedText": {
          "type": "string",
          "description": "Filter by specific text content that was clicked (partial match supported)"
        },
        "enteredTextPresent": {
          "type": "boolean",
          "description": "Filter sessions where text input events occurred. Set to true to include only sessions with text input"
        },
        "selectedTextPresent": {
          "type": "boolean",
          "description": "Filter sessions where text selection events occurred. Set to true to include only sessions with text selection"
        },
        "resizeEventPresent": {
          "type": "boolean",
          "description": "Filter sessions where page resize events occurred. Set to true to include only sessions with resize events"
        },
        "cursorMovement": {
          "type": "boolean",
          "description": "Filter sessions with cursor/pointer movement activity. Set to true to include only sessions with cursor movement"
        },
        "deadClickPresent": {
          "type": "boolean",
          "description": "Filter sessions containing dead clicks (clicks with no response). Set to true to include only sessions with dead clicks"
        },
        "rageClickPresent": {
          "type": "boolean",
          "description": "Filter sessions containing rage clicks (rapid repeated clicks). Set to true to include only sessions with rage clicks"
        },
        "excessiveScrollPresent": {
          "type": "boolean",
          "description": "Filter sessions with excessive scrolling behavior. Set to true to include only sessions with excessive scrolling"
        },
        "quickbackClickPresent": {
          "type": "boolean",
          "description": "Filter sessions with quick back navigation clicks. Set to true to include only sessions with quick back clicks"
        },
        "visiblePageDuration": {
          "type": "object",
          "properties": {
            "min": {
              "type": [
                "number",
                "null"
              ]
            },
            "max": {
              "type": [
                "number",
                "null"
              ]
            }
          },
          "required": [
            "min",
            "max"
          ],
          "additionalProperties": false,
          "description": "Filter by time spent on visible pages in minutes. Set to null to ignore this filter."
        },
        "hiddenPageDuration": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by time spent on hidden/background pages in minutes. Set to null to ignore this filter."
        },
        "pageDuration": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by total page duration in minutes. Set to null to ignore this filter."
        },
        "sessionDuration": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by total session duration in minutes. Set to null to ignore this filter."
        },
        "scrollDepth": {
          "type": "object",
          "properties": {
            "min": {
              "anyOf": [
                {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                {
                  "type": "null"
                }
              ]
            },
            "max": {
              "anyOf": [
                {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "min",
            "max"
          ],
          "additionalProperties": false,
          "description": "Filter by maximum scroll depth percentage. Set to null to ignore this filter."
        },
        "pagesCount": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by number of pages visited in session. Set to null to ignore this filter."
        },
        "pageClickEventCount": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by number of clicks per page. Set to null to ignore this filter."
        },
        "sessionClickEventCount": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by total clicks per session. Set to null to ignore this filter."
        },
        "performanceScore": {
          "type": "object",
          "properties": {
            "min": {
              "anyOf": [
                {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                {
                  "type": "null"
                }
              ]
            },
            "max": {
              "anyOf": [
                {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                {
                  "type": "null"
                }
              ]
            }
          },
          "required": [
            "min",
            "max"
          ],
          "additionalProperties": false,
          "description": "Filter by overall performance score. Set to null to ignore this filter."
        },
        "largestContentfulPaint": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by Largest Contentful Paint web vital in seconds. Set to null to ignore this filter."
        },
        "cumulativeLayoutShift": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by Cumulative Layout Shift web vital in seconds. Set to null to ignore this filter."
        },
        "firstInputDelay": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by First Input Delay web vital in milliseconds. Set to null to ignore this filter."
        },
        "productRating": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by product ratings (e.g., 1-5 stars). Set to null to ignore this filter."
        },
        "productRatingsCount": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by number of product ratings. Set to null to ignore this filter."
        },
        "productPrice": {
          "$ref": "#/properties/filters/properties/visiblePageDuration",
          "description": "Filter by product price range. Set to null to ignore this filter."
        },
        "productName": {
          "type": "string",
          "description": "Filter by product name (partial match supported using contains operator)"
        },
        "productPurchases": {
          "type": "boolean",
          "description": "Filter sessions with checkout conversion/purchases. Set to true to include only sessions with purchases"
        },
        "productAvailability": {
          "type": "boolean",
          "description": "Filter by product availability status. Set to true to include only sessions with available products"
        },
        "productBrand": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by product brand names (e.g., ['Nike', 'Apple', 'Samsung'])"
        },
        "checkoutAbandonmentStep": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Filter by checkout abandonment steps/stages (e.g., ['cart', 'shipping', 'payment'])"
        },
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "description": "The start date of the time interval in UTC ISO 8601 with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "description": "The end date of the time interval in UTC ISO 8601 with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "date"
      ],
      "additionalProperties": false,
      "description": "A set of filters that can be applied to the Microsoft Clarity to session recordings. This allows you to filter recordings based on various criteria such as URLs, device types, browser, OS, country, city, and more. The date filter is required and must be in UTC ISO 8601 format."
    },
    "sortBy": {
      "type": "string",
      "enum": [
        "SessionStart_DESC",
        "SessionStart_ASC",
        "SessionDuration_ASC",
        "SessionDuration_DESC",
        "SessionClickCount_ASC",
        "SessionClickCount_DESC",
        "PageCount_ASC",
        "PageCount_DESC"
      ],
      "default": "SessionStart_DESC",
      "description": "Sort option for session recordings. Default is SessionStart_DESC (newest first)."
    },
    "count": {
      "type": "number",
      "maximum": 250,
      "default": 100,
      "description": "The number of sample session recordings to return. Default is 100. Maximum is 250."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "filters"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "filters": {
    "date": {
      "start": "REPLACE_WITH_REVIEWED_START",
      "end": "REPLACE_WITH_REVIEWED_END"
    }
  }
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-citation-overview"></a>
## get-citation-overview

Registered identifier: `not registered; historical installed-package tool get-citation-overview`. Server: `@microsoft/clarity-mcp-server`.

Get an AI Visibility citations overview for the Clarity project, including citation counts, share of authority, branded and non-branded citation shares, AI referred traffic, topic availability, and data freshness. Supports date, query type, query, query topic, and cited-page filters.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-citation-queries"></a>
## list-citation-queries

Registered identifier: `not registered; historical installed-package tool list-citation-queries`. Server: `@microsoft/clarity-mcp-server`.

List the AI queries that cite the Clarity project's verified domain, ranked by citation count. Returns query topic, citation count, share of authority, and branded status. Supports citation filters and pagination.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "skip": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Number of matching rows to skip."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "default": 100,
      "description": "Number of rows to return, at most 100."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-citation-topics"></a>
## list-citation-topics

Registered identifier: `not registered; historical installed-package tool list-citation-topics`. Server: `@microsoft/clarity-mcp-server`.

List AI query topics that cite the Clarity project's verified domain, ranked by citation count. Returns citation count and share of authority. Supports citation filters and pagination.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "skip": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Number of matching rows to skip."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "default": 10,
      "description": "Number of rows to return, at most 100."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-top-cited-pages"></a>
## list-top-cited-pages

Registered identifier: `not registered; historical installed-package tool list-top-cited-pages`. Server: `@microsoft/clarity-mcp-server`.

List pages from the Clarity project's verified domain that were cited in AI answers, ranked by citation count. Supports citation filters and pagination.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "skip": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Number of matching rows to skip."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "default": 100,
      "description": "Number of rows to return, at most 100."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-citation-metric-trends"></a>
## get-citation-metric-trends

Registered identifier: `not registered; historical installed-package tool get-citation-metric-trends`. Server: `@microsoft/clarity-mcp-server`.

Get AI Visibility citation trends over time for whole-project metrics: total citations or share of authority. Returns one series of dated values. Does not take selected items.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "dimension": {
      "type": "string",
      "enum": [
        "citations",
        "shareOfAuthority"
      ],
      "description": "Whole-project metric to trend over time."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "dimension"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "dimension": "citations"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-citation-item-trends"></a>
## get-citation-item-trends

Registered identifier: `not registered; historical installed-package tool get-citation-item-trends`. Server: `@microsoft/clarity-mcp-server`.

Get AI Visibility citation trends over time for specific queries or cited pages. Requires values containing exact values previously returned by list-citation-queries or list-top-cited-pages for the matching dimension - do not invent values. Returns one dated series per selected item.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the citation data interval in UTC ISO 8601 format with milliseconds format (yyyy-MM-ddTHH:mm:ss.fffZ)."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Citation data date range. Defaults to the last 7 days when omitted."
        },
        "queryType": {
          "type": "string",
          "enum": [
            "all",
            "branded",
            "nonbranded"
          ],
          "default": "all",
          "description": "Filter citations by branded query type."
        },
        "queries": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains"
                ]
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by exact or partially matching AI queries."
        },
        "queryTopic": {
          "type": "string",
          "minLength": 1,
          "description": "Filter by one exact query topic name."
        },
        "citedPages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the cited page URL. StarstWith matches the start of the URL."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by cited page URLs using the selected match operator."
        }
      },
      "additionalProperties": false
    },
    "dimension": {
      "type": "string",
      "enum": [
        "query",
        "page"
      ],
      "description": "Item type to trend over time."
    },
    "values": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "minItems": 1,
      "maxItems": 5,
      "description": "Up to 5 exact values previously returned by list-citation-queries or list-top-cited-pages for the matching dimension - do not invent values."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "dimension",
    "values"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "dimension": "query",
  "values": [
    "REPLACE_WITH_REVIEWED_VALUE"
  ]
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-bot-activity-overview"></a>
## get-bot-activity-overview

Registered identifier: `not registered; historical installed-package tool get-bot-activity-overview`. Server: `@microsoft/clarity-mcp-server`.

Get Bot Activity (also called Crawling Activity or AI crawler activity) summary metrics for the Clarity project. Use this and the other Bot Activity tools - not the analytics dashboard tool - for any question about AI bots, crawlers, crawling activity, or bot traffic. Returns raw counts plus the percentages shown on the dashboard cards: shareOfTotalTrafficPercent (scoped vs all-traffic requests), uniqueHtmlPathsSharePercent (scoped vs all-traffic unique HTML paths), and violationsSharePercent (robots.txt violations vs scoped requests). Also returns selectedCdnProvider and cdnProviders with their connection status and last data timestamps. Does not require a verified AI Visibility domain. Unless overridden, results are scoped to the selected default CDN provider and to the domains covered by both the CDN logs and the Clarity tag.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-ai-crawlers"></a>
## list-ai-crawlers

Registered identifier: `not registered; historical installed-package tool list-ai-crawlers`. Server: `@microsoft/clarity-mcp-server`.

List AI crawlers and their request counts for the Clarity project. Supports Bot Activity filters plus labelColumn and itemColumn grouping.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "labelColumn": {
      "type": "string",
      "enum": [
        "BotOperator",
        "BotAgent",
        "BotCategory"
      ],
      "description": "Column used to group crawlers into top-level rows."
    },
    "itemColumn": {
      "type": "string",
      "enum": [
        "BotOperator",
        "BotAgent",
        "BotCategory"
      ],
      "description": "Column used to break each top-level row into nested items."
    },
    "skip": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Number of matching rows to skip."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "default": 100,
      "description": "Number of rows to return, at most 100."
    },
    "isSortAscending": {
      "type": "boolean",
      "description": "Sort ascending by request count instead of descending."
    }
  },
  "required": [
    "labelColumn",
    "itemColumn"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "labelColumn": "BotOperator",
  "itemColumn": "BotOperator"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-bot-path-requests"></a>
## list-bot-path-requests

Registered identifier: `not registered; historical installed-package tool list-bot-path-requests`. Server: `@microsoft/clarity-mcp-server`.

List the paths requested by AI bots for the Clarity project, ranked by request count. Each row includes count and its percent share. Supports Bot Activity filters, pagination, sorting, and optional content-type grouping.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "skip": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Number of matching rows to skip."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "default": 100,
      "description": "Number of rows to return, at most 100."
    },
    "isAscending": {
      "type": "boolean",
      "description": "Sort ascending by request count instead of descending."
    },
    "groupByContentType": {
      "type": "boolean",
      "description": "Group the returned paths by response content type."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-bot-activity-distribution"></a>
## get-bot-activity-distribution

Registered identifier: `not registered; historical installed-package tool get-bot-activity-distribution`. Server: `@microsoft/clarity-mcp-server`.

Get a Bot Activity distribution for one dimension: content type, page type, or HTTP status code. Each entry includes count and its percent share of the distribution total. Supports all Bot Activity filters.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "dimension": {
      "type": "string",
      "enum": [
        "contentType",
        "pageType",
        "statusCode"
      ],
      "description": "Dimension to break the bot requests down by."
    }
  },
  "required": [
    "dimension"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "dimension": "contentType"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-bot-activity-metric-trends"></a>
## get-bot-activity-metric-trends

Registered identifier: `not registered; historical installed-package tool get-bot-activity-metric-trends`. Server: `@microsoft/clarity-mcp-server`.

Get Bot Activity trends over time for whole-project metrics: total AI requests, unique site pages crawled, or robots.txt violations. Returns one dated series where value is the filtered metric, totalValue is the comparable unfiltered total, and percent is value as a share of totalValue. Does not take selected items. The bucket size follows the date range, as in the dashboard.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "dimension": {
      "type": "string",
      "enum": [
        "totalRequests",
        "sitePagesCrawled",
        "violations"
      ],
      "description": "Whole-project metric to trend over time."
    }
  },
  "required": [
    "dimension"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "dimension": "totalRequests"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-bot-activity-item-trends"></a>
## get-bot-activity-item-trends

Registered identifier: `not registered; historical installed-package tool get-bot-activity-item-trends`. Server: `@microsoft/clarity-mcp-server`.

Get Bot Activity trends over time for specific crawled paths, HTTP status codes, or content types. Requires values containing exact values previously returned by list-bot-path-requests (its full url field for paths) or get-bot-activity-distribution for the matching dimension - do not invent values. Returns one dated series per selected item.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "dimension": {
      "type": "string",
      "enum": [
        "path",
        "statusCode",
        "contentType"
      ],
      "description": "Item type to trend over time."
    },
    "values": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "minItems": 1,
      "maxItems": 5,
      "description": "Up to 5 exact values previously returned for the matching dimension - do not invent values. For path, use the full url field (not the path field) returned by list-bot-path-requests; for statusCode or contentType, use the values returned by get-bot-activity-distribution."
    }
  },
  "required": [
    "dimension",
    "values"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "dimension": "path",
  "values": [
    "REPLACE_WITH_REVIEWED_VALUE"
  ]
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-ai-crawler-trends"></a>
## get-ai-crawler-trends

Registered identifier: `not registered; historical installed-package tool get-ai-crawler-trends`. Server: `@microsoft/clarity-mcp-server`.

Get Bot Activity trends over time for specific AI crawlers. Requires values containing exact label and item values previously returned by list-ai-crawlers, using the same labelColumn and itemColumn - do not invent values. Returns one dated series per selected crawler.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    },
    "labelColumn": {
      "type": "string",
      "enum": [
        "BotOperator",
        "BotAgent",
        "BotCategory"
      ],
      "description": "Must match the labelColumn used in the list-ai-crawlers call the values came from."
    },
    "itemColumn": {
      "type": "string",
      "enum": [
        "BotOperator",
        "BotAgent",
        "BotCategory"
      ],
      "description": "Must match the itemColumn used in the list-ai-crawlers call the values came from."
    },
    "values": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "minLength": 1,
            "description": "Exact labelColumn value previously returned by list-ai-crawlers."
          },
          "item": {
            "type": "string",
            "minLength": 1,
            "description": "Exact itemColumn value nested under that label. Omit to trend the label total."
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 5,
      "description": "Up to 5 crawler selections previously returned by list-ai-crawlers - do not invent values."
    }
  },
  "required": [
    "labelColumn",
    "itemColumn",
    "values"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "labelColumn": "BotOperator",
  "itemColumn": "BotOperator",
  "values": [
    {
      "label": "REPLACE_WITH_REVIEWED_LABEL"
    }
  ]
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-scrape-to-referral-ratio"></a>
## get-scrape-to-referral-ratio

Registered identifier: `not registered; historical installed-package tool get-scrape-to-referral-ratio`. Server: `@microsoft/clarity-mcp-server`.

Get the scrape-to-referral ratio for the Clarity project: how many AI scrapes each operator performed for every visit it referred back. Returns per-provider ratios, referrer breakdowns, the domains covered by CDN logs and by the Clarity tag, and a coverage state explaining any gap. Requires a date filter.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Required Bot Activity date range for the scrape-to-referral ratio."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "required": [
        "date"
      ],
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "filters"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "filters": {
    "date": {
      "start": "2026-12-01T00:00:00Z",
      "end": "2026-12-01T00:00:00Z"
    }
  }
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-connected-cdn-providers"></a>
## list-connected-cdn-providers

Registered identifier: `not registered; historical installed-package tool list-connected-cdn-providers`. Server: `@microsoft/clarity-mcp-server`.

List the CDN providers connected to the Clarity project, with each provider's connection status and the domain its bot logs cover. Use this to explain missing Bot Activity data before analyzing crawl coverage.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "filters": {
      "type": "object",
      "properties": {
        "date": {
          "type": "object",
          "properties": {
            "start": {
              "type": "string",
              "format": "date-time",
              "description": "Start of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T00:00:00) - it is interpreted in the user's local timezone to match the dashboard. Append Z only for an explicit UTC instant."
            },
            "end": {
              "type": "string",
              "format": "date-time",
              "description": "End of the Bot Activity interval. Prefer local wall-clock with no timezone (e.g. 2026-08-24T23:59:59), interpreted in the user's local timezone. Append Z only for an explicit UTC instant."
            }
          },
          "required": [
            "start",
            "end"
          ],
          "additionalProperties": false,
          "description": "Bot Activity date range. Defaults to the last 7 days in your local timezone when omitted, matching the dashboard."
        },
        "botType": {
          "type": "string",
          "enum": [
            "AIBots",
            "AllBots",
            "AllTraffic"
          ],
          "default": "AIBots",
          "description": "Which traffic to scope to. AIBots covers AI crawlers only, AllBots covers every known bot, AllTraffic covers bots and humans."
        },
        "botOperator": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot operator names (e.g., ['OpenAI', 'Anthropic']). Multiple values are OR-ed."
        },
        "botAgent": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot user agent names (e.g., ['GPTBot', 'ClaudeBot']). Multiple values are OR-ed."
        },
        "botActivity": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by bot category (e.g., ['AI Crawler', 'AI Assistant', 'AI Search'] for AI bots). Multiple values are OR-ed."
        },
        "violation": {
          "type": "string",
          "enum": [
            "Violation",
            "NoViolation"
          ],
          "description": "Filter to requests that did or did not violate robots.txt."
        },
        "cdnProvider": {
          "type": "string",
          "enum": [
            "Azure",
            "Akamai",
            "Fastly",
            "Cloudflare",
            "WordPress",
            "CloudFront"
          ],
          "description": "Filter to logs from one connected CDN provider. Omit to use the project's default provider, which is what the dashboard shows."
        },
        "statusCode": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by HTTP response status codes (e.g., ['200', '404']). Multiple values are OR-ed."
        },
        "domain": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by the customer domain that was crawled. Multiple values are OR-ed. Omit to use the dashboard default, which covers the domains present in both the CDN logs and the Clarity tag."
        },
        "path": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "operator": {
                "type": "string",
                "enum": [
                  "Equals",
                  "Contains",
                  "StarstWith",
                  "EndsWith",
                  "RegexMatch"
                ],
                "description": "The match operator to apply to the path value. StarstWith matches the start of the path."
              },
              "value": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "operator",
              "value"
            ],
            "additionalProperties": false
          },
          "description": "Filter by crawled path using the selected match operator. Multiple entries are OR-ed."
        },
        "contentType": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "Image",
              "Audio",
              "Video",
              "HTML",
              "JSON",
              "XML",
              "PDF",
              "Unknown",
              "JavaScript",
              "CSS",
              "Markdown",
              "Text",
              "Font"
            ]
          },
          "description": "Filter by response content type. Multiple values are OR-ed."
        },
        "pageType": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Filter by inferred page type (e.g., ['Product', 'Blog']). Multiple values are OR-ed."
        }
      },
      "additionalProperties": false
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-topic-insight-constraints"></a>
## get-topic-insight-constraints

Registered identifier: `not registered; historical installed-package tool get-topic-insight-constraints`. Server: `@microsoft/clarity-mcp-server`.

Get the current validation rules for Topic Insights: the maximum topic name length, the allowed range of questions per topic, the allowed question length, the maximum number of reports a project can generate in a 7-day window, and the per-topic regeneration cooldown in days. Call this before create-topic-insight-report or regenerate-topic-insight-report and state the rules to the user before collecting their input, so their topic and questions satisfy the rules on the first try. Requires a verified AI Visibility domain.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-topic-insights"></a>
## list-topic-insights

Registered identifier: `not registered; historical installed-package tool list-topic-insights`. Server: `@microsoft/clarity-mcp-server`.

List the Topic Insight (AI Economy simulation) topics for the Clarity project. Returns two groups matching the dashboard: topics (the user's own topics - approved or already generated) and suggestedTopics (auto-generated topic suggestions the user has not adopted yet). Each entry has topicId, topicName, userApproved, questions, and its generated reports (runId, status, citationRate, competitiveShare). Also returns reportsMetadata (canGenerate and the number of reports generated in the current window). Treat suggestedTopics as suggestions, not the user's active topics, unless they ask about suggestions. Requires a verified AI Visibility domain.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-topic-insight-report"></a>
## get-topic-insight-report

Registered identifier: `not registered; historical installed-package tool get-topic-insight-report`. Server: `@microsoft/clarity-mcp-server`.

Get a completed Topic Insight report for one topic (topicId required, runId optional for a specific run; omitted selects the latest completed run). Returns the resolved runId, status, dataReady, simulation metrics (citation rate, competitive share, answer/citation counts), per-domain ranking, content strengths/opportunities, and simulated questions. In-progress runs cannot be read as final reports. If dataReady=false, wait for ingestion and do not interpret metrics. Requires a verified AI Visibility domain.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "topicId": {
      "type": "string",
      "minLength": 1,
      "description": "The topic to fetch the report for - use a topicId from list-topic-insights."
    },
    "runId": {
      "type": "string",
      "minLength": 1,
      "description": "A specific generation run. Omit to use the topic's latest completed run."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "topicId"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "topicId": "REPLACE_WITH_REVIEWED_TOPICID"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="get-topic-insight-status"></a>
## get-topic-insight-status

Registered identifier: `not registered; historical installed-package tool get-topic-insight-status`. Server: `@microsoft/clarity-mcp-server`.

Get the generation status for one or more Topic Insight runs (runIds required). Returns each run's status, progress percentage, and - once completed - its citation rate and competitive share. Poll this after create-topic-insight-report or regenerate-topic-insight-report until the status is Completed, then call get-topic-insight-report.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "runIds": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "minItems": 1,
      "maxItems": 100,
      "description": "Between 1 and 100 run ids returned by create-topic-insight-report or regenerate-topic-insight-report to check generation status for."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "runIds"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "runIds": [
    "REPLACE_WITH_REVIEWED_RUNID"
  ]
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="create-topic-insight-report"></a>
## create-topic-insight-report

Registered identifier: `not registered; historical installed-package tool create-topic-insight-report`. Server: `@microsoft/clarity-mcp-server`.

Create a new Topic Insight topic and start generating its report. Call get-topic-insight-constraints first and state its rules to the user before collecting the topic name and questions. Returns the topicId and the generation runId to poll with get-topic-insight-status. If the project has hit its weekly report limit or the topic's cooldown, the response has generated=false with a reason to relay to the user. To refresh an existing topic use regenerate-topic-insight-report instead. Requires a verified AI Visibility domain.

Classification: **remote state-changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May create/delete topic reports or authenticate/open browser.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "topicName": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100,
      "description": "Name of the topic to analyze."
    },
    "questions": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 3,
        "maxLength": 500
      },
      "minItems": 10,
      "maxItems": 15,
      "description": "Between 10 and 15 real questions users might ask AI assistants about this topic."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "topicName",
    "questions"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "topicName": "REPLACE_WITH_REVIEWED_TOPICNAME",
  "questions": [
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION",
    "REPLACE_WITH_REVIEWED_QUESTION"
  ]
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="regenerate-topic-insight-report"></a>
## regenerate-topic-insight-report

Registered identifier: `not registered; historical installed-package tool regenerate-topic-insight-report`. Server: `@microsoft/clarity-mcp-server`.

Regenerate the report for an existing Topic Insight topic (topicId and topicName required). Returns the new generation runId to poll with get-topic-insight-status. If the topic is within its 7-day cooldown or the project hit its weekly limit, the response has generated=false with a reason to relay to the user. Requires a verified AI Visibility domain.

Classification: **remote state-changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May create/delete topic reports or authenticate/open browser.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "topicId": {
      "type": "string",
      "minLength": 1,
      "description": "The existing topic to regenerate - use a topicId from list-topic-insights."
    },
    "topicName": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100,
      "description": "The topic's name."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "topicId",
    "topicName"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "topicId": "REPLACE_WITH_REVIEWED_TOPICID",
  "topicName": "REPLACE_WITH_REVIEWED_TOPICNAME"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="delete-topic-insight"></a>
## delete-topic-insight

Registered identifier: `not registered; historical installed-package tool delete-topic-insight`. Server: `@microsoft/clarity-mcp-server`.

Delete a Topic Insight topic and its reports (topicId required). This is destructive and cannot be undone - confirm with the user before calling. Requires a verified AI Visibility domain.

Classification: **remote state-changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May create/delete topic reports or authenticate/open browser.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "topicId": {
      "type": "string",
      "minLength": 1,
      "description": "The topic to delete - use a topicId from list-topic-insights."
    },
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "Optional id of the Clarity project to query, as returned by list-projects. Omit to query the selected project. To compare several projects, call this tool once per project with its id. Passing it does not change the selected project. Not supported with a Data Export API token, which always queries its own project."
    }
  },
  "required": [
    "topicId"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "topicId": "REPLACE_WITH_REVIEWED_TOPICID"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="list-projects"></a>
## list-projects

Registered identifier: `not registered; historical installed-package tool list-projects`. Server: `@microsoft/clarity-mcp-server`.

List the Microsoft Clarity projects the signed-in user can access as an admin or member, with each project's id, name and hostname, and which one is selected. Each API request is restricted by the user's permissions for that project; being listed does not grant every action. The list is reused for a few minutes; pass refresh: true to re-read it, e.g. after the user gains access to a new project. Requires a Clarity sign-in: not available with a Data Export API token, which is tied to a single project.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "refresh": {
      "type": "boolean",
      "description": "Re-read the projects from Clarity instead of reusing the recent list, e.g. after the user gained or lost access to a project."
    }
  },
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="select-project"></a>
## select-project

Registered identifier: `not registered; historical installed-package tool select-project`. Server: `@microsoft/clarity-mcp-server`.

Select the user's default Microsoft Clarity project: the one the Clarity data tools (such as query-analytics-dashboard and list-session-recordings) query when no projectId is passed. The choice is remembered for this sign-in until another one is selected. Call it when the user chooses a default project or asks to switch their default; to query or compare other projects without changing the default, pass projectId to those tools instead. Take the project id from list-projects. Not used with a Data Export API token, which is tied to one project.

Classification: **auth/local-session state changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "projectId": {
      "type": "string",
      "minLength": 1,
      "description": "The id of the project to query, as returned by list-projects."
    }
  },
  "required": [
    "projectId"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "projectId": "REPLACE_WITH_REVIEWED_PROJECTID"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="query-documentation-resources"></a>
## query-documentation-resources

Registered identifier: `not registered; historical installed-package tool query-documentation-resources`. Server: `@microsoft/clarity-mcp-server`.

Retrieve Microsoft Clarity documentation snippets for finding answers to user questions including step-by-step screenshots for setup guides, features, usage, troubleshooting, and integration instructions. The query should be focused on one specific documentation topic or question. Avoid complex multi-purpose queries.

Classification: **provider read; privacy-sensitive where recordings are involved**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May access sensitive behavior/session data or change selected project.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "A natural language search query string for filtering and shaping analytics data. The query should be specific and include temporal constraints when available. (e.g., 'Top browsers last 3 days', 'The active time duration for mobile devices in United States last week'). Time ranges should be explicitly specified when possible. If no time range is provided, prompt the user to specify one."
    }
  },
  "required": [
    "query"
  ],
  "additionalProperties": false,
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

### Example input - documentation only

```json
{
  "query": "ITMart24 product comparison"
}
```

### Established output schema

```json
null
```

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="login"></a>
## login

Registered identifier: `not registered; historical installed-package tool login`. Server: `@microsoft/clarity-mcp-server`.

Sign in to Microsoft Clarity with the user's Clarity account. Opens the Clarity sign-in and consent page in the browser and returns its URL so it can be shown to the user if the browser does not open. Returns immediately; call login-status right away and repeat while loginPending is true, without asking the user to confirm completion. The server automatically receives the authorization code and exchanges tokens when the browser redirects. Project requests are restricted by the user's admin or member permissions for each project. Recommended instead of using a Data Export API token, especially after HTTP 401 or 403 token failures.

Classification: **auth/local-session state changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May create/delete topic reports or authenticate/open browser.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {},
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="login-status"></a>
## login-status

Registered identifier: `not registered; historical installed-package tool login-status`. Server: `@microsoft/clarity-mcp-server`.

Show whether the user is signed in to Microsoft Clarity, accessible projects, the selected project, and the active credentials. While browser sign-in is pending, waits up to 10 seconds for completion or failure. Call immediately after login and repeat while loginPending is true without asking for user confirmation. Report lastLoginError and stop on failure. Project requests are restricted by the user's admin or member permissions for each project, not OAuth scopes.

Classification: **read-only local authentication/session status; package remains held**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May inspect existing local session/auth metadata; does not establish reporting access.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {},
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

<a id="logout"></a>
## logout

Registered identifier: `not registered; historical installed-package tool logout`. Server: `@microsoft/clarity-mcp-server`.

Sign out of Microsoft Clarity: ends the sign-in on the Clarity service and removes it from this machine. Does not affect a configured Data Export API token.

Classification: **auth/local-session state changing**. Provider: Microsoft Clarity. Capability tags: clarity, installed-unregistered, held-security.

Permissions: Separate registration/security/authentication approval; current integration held. Side effects: May create/delete topic reports or authenticate/open browser.

Appropriate: Use only for the named supported operation and authorized scope.

Inappropriate: Do not infer project access or permission from installed-package presence; do not enable or run held capabilities.

### Full input schema

```json
{
  "type": "object",
  "properties": {},
  "$schema": "http://json-schema.org/draft-07/schema#"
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

Output status: No complete output schema established; inspect retained original result and source. Error handling: inspect the MCP `isError`/text error and provider error envelope; honor the server-specific retry/timeout policy above. Tool presence and a zero process exit are not data-success evidence.

Source contract: `D:\IT MART24\System_Programs\microsoft_clarity_mcp\security-assessment-2026-12-02\evidence\original\wire-tools-1.json`. Provenance: Historical original-package STDIO schema snapshot 2026-12-02, not a fresh connection test. Last verification: Historical synthetic security/compatibility assessment, NOT ITMart24 reporting access.

## Related documentation

[Choose the correct tool](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>) | [Security](<../12-SECURITY-AND-PERMISSIONS.md>) | [Recovery](<../15-RECOVERY-AND-REINSTALLATION.md>) | [Evidence catalog](<../07-DATA-AND-REPORTS/README.md>)
