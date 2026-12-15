# Beginner and developer glossary

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07.

Evidence: Current source/configuration metadata and retained historical evidence. Related phases: Phase 1-3D.2 as referenced. Limitations: examples are not permission; historical success is not current provider verification.

## Level 1 - Plain meanings

Use the simple column first. The technical column gives precision without changing the evidence rules.

## Level 2 - Terms and ITMart24 examples

| Term | Simple meaning | Technical meaning | ITMart24 example | Detail |
|---|---|---|---|---|
| SEO | Help search engines understand useful pages | Search engine optimization spans crawlability, content, relevance and experience | Correct a misleading canonical without promising rank | [Read more](<01-PROJECT-OVERVIEW.md>) |
| Organic traffic | Visits from unpaid search | Traffic attributed to organic search channels | GA4 organic sessions differ from GSC clicks | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| SERP | The search results page | Search engine results page with organic and other features | A bounded localized SerpApi snapshot | [Read more](<03-MCP-SERVERS/serpapi.md>) |
| Keyword | Words someone searches | A query/intent expression, not necessarily one word | WordPress hosting alternatives | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>) |
| Search intent | What the searcher wants | Informational, comparison, commercial or navigational task | Pricing explanation versus support login | [Read more](<06-HOW-TO-GUIDES/04-near-first-page.md>) |
| Impression | A result was shown | Provider-defined search-result display count | Historical5,744 GSC impressions in a dated90-day window | [Read more](<07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md>) |
| Click | Someone selected a result/action | GSC result click differs from internal CLICK and outbound event | Google click is not confirmed purchase | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>) |
| CTR | Share of displays that got clicked | Clicks divided by impressions, weighted from totals | 2 clicks/100 impressions=2% | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>) |
| Average position | Reported average result place | Provider-specific averaged result position under aggregation rules | Position12 is a candidate, not fixed live rank | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>) |
| Index | A search engine library | Stored searchable document representation | Indexed does not guarantee a high rank | [Read more](<00-START-HERE.md>) |
| Crawl | A robot visits a page | HTTP retrieval under robots/network/policy limits | Second pilot retrieved9 resources, not entire catalog | [Read more](<04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md>) |
| Crawler | A program that visits pages | Automated fetch/discovery client | Existing bounded Technical SEO engine | [Read more](<04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md>) |
| Googlebot | Google search robot | Google search crawler with user-agent-specific policy | Feedbackly path was unintentionally disallowed | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Sitemap | A list/map of website URLs | XML sitemap or sitemap index assists discovery | 14 child references are not proof all URLs indexed | [Read more](<07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md>) |
| Robots.txt | Instructions about crawler visits | Group-specific Allow/Disallow rules with matching precedence | Precise feed endpoints replace broad feed prefix | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Noindex | Ask not to list a page | Indexing directive distinct from crawl disallow | Empty CRM collection intentionally noindex | [Read more](<06-HOW-TO-GUIDES/08-investigate-noindex.md>) |
| Canonical | Preferred representative URL | Declared canonical is a hint; Google selection may differ | Valid collection page 2 should represent distinct content | [Read more](<06-HOW-TO-GUIDES/10-investigate-canonical.md>) |
| Pagination | A list split across pages | Distinct page-numbered content and navigation | Collection pages1-3 with different products | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Meta title | Page title for HTML/search context | HTML title element; Google can generate a different title link | Avoid duplicate ITMart24 suffix | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Meta description | Short page summary | HTML meta name=description, not guaranteed search snippet | Escape once at output boundary under actual contract | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Structured data | Machine-readable page labels | Vocabulary such as Schema.org embedded as JSON-LD | Product identity without invented shipping | [Read more](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>) |
| JSON-LD | Structured labels written as JSON | Linked Data JSON script serialization | Parse all genuine hosted blocks, including app output | [Read more](<06-HOW-TO-GUIDES/13-product-schema.md>) |
| Rich result | Enhanced search appearance | Eligibility depends on feature requirements and engine decisions | Valid JSON does not guarantee rich result | [Read more](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>) |
| Product snippet | Product-style search result | Search enhancement with applicable evidence requirements | External product may need different treatment from merchant listing | [Read more](<05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md>) |
| Merchant listing | Shopping-oriented result | Direct purchasing/merchant requirements beyond generic Product markup | ITMart24 currently has zero direct sales | [Read more](<05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md>) |
| Backlink | Another site links here | External contextual link; quality/relevance matter | Vendor cites an original useful comparison | [Read more](<13-ROADMAP-AND-PENDING-TASKS.md>) |
| Internal link | Link between our pages | Crawlable contextual discovery/navigation edge | Populated collection links to relevant product | [Read more](<06-HOW-TO-GUIDES/16-internal-linking.md>) |
| Affiliate link | A tracked provider referral link | Potential commission relationship, not proof of paid sale | Get Now destination preserved without artificial visit | [Read more](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>) |
| Referral | A visitor/action from another place | Context-dependent channel or outbound business referral | External click and GA4 referral acquisition are different | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| Conversion | A meaningful completed outcome | Configured analytics key event may not be authoritative business success | Verified subscription activation differs from button click | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| Session | A visit grouping | GA4 session rules and attribution define grouping | Session count is not user count | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| Engaged session | A visit meeting engagement rules | GA4 configured criteria, distinct from simple pageview | Compare engaged organic sessions by landing page | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| Attribution | Who gets credit for a visit/outcome | Source/medium/channel and identity rules assign credit | Direct dominance needs investigation, not bot assertion | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| GA4 | Google website/app analytics | Event-based Google Analytics property/stream reporting | Property 509815873 storefront scope | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |
| API | A doorway for programs | Defined request/response interface with auth and limits | GSC Search Analytics API | [Read more](<03-MCP-SERVERS/google_search_console.md>) |
| MCP | An adapter for an AI to use tools | Model Context Protocol client/server tool interface | Seven registered SEO servers | [Read more](<02-SEO-TOOLS-INVENTORY.md>) |
| API key | A service access key | Sensitive credential or project/quota identifier | GOOGLE_PERFORMANCE_API_KEY value never in docs | [Read more](<12-SECURITY-AND-PERMISSIONS.md>) |
| Environment variable | A named setting given to a process | Runtime configuration separate from source | GOOGLE_APPLICATION_CREDENTIALS points to a file | [Read more](<12-SECURITY-AND-PERMISSIONS.md>) |
| OAuth | Permission without sharing a password | Delegated authorization with tokens/scopes/refresh | Bing webmaster.read DPAPI token storage | [Read more](<03-MCP-SERVERS/bing_webmaster.md>) |
| Service account | A program identity | Google nonhuman credential requiring resource permissions | Existing GSC/GA credential reference | [Read more](<12-SECURITY-AND-PERMISSIONS.md>) |
| JSON | Structured text data | Objects/arrays/scalars with strict syntax | TOOL_REGISTRY.json can be parsed by agents | [Read more](<TOOL_REGISTRY.json>) |
| SQLite | A database in files | Embedded SQL storage with WAL consistency considerations | Existing crawl.sqlite3, prefer typed query | [Read more](<04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md>) |
| Shopify Liquid | Theme template language | Server-side template objects/filters with scope rules | Offline LiquidJS is not complete hosted parity | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Git | Source history tool | Commits/branches/index/worktree track code changes | Commit date does not prove theme deployment | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Deployment | Put approved code into an environment | Upload/publication can be distinct operations | Four schema files pushed directly to existing live theme | [Read more](<08-SEO-WORKFLOWS/06-production-deployment.md>) |
| Rollback | Reverse a bad change | Scoped inverse patch or verified prior theme recovery | Restore only four files for schema regression when authorized | [Read more](<08-SEO-WORKFLOWS/06-production-deployment.md>) |
| Regression test | Check something still works | Test preserved behavior after a change | Original metadata expectations stay unchanged | [Read more](<08-SEO-WORKFLOWS/05-technical-correction.md>) |
| Cloudflare | A website protection/delivery service | CDN/security/challenge layer can restrict automated requests | 403 challenge is not product HTML | [Read more](<10-TROUBLESHOOTING/README.md>) |
| Rate limit | A cap on request speed/count | Provider throttling such as HTTP 429/Retry-After | Stop repeated local_rate_limited requests | [Read more](<10-TROUBLESHOOTING/README.md>) |
| Lighthouse | A page laboratory test | Simulated loading/accessibility/SEO diagnostics | Historical mobile68 is not current field score | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>) |
| Core Web Vitals | Real-user page experience measures | LCP, INP, CLS, with eligible field coverage | TBT cannot be substituted for field INP | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>) |
| LCP | When main content appears | Largest Contentful Paint | Historical mobile7.276s lab | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>) |
| CLS | How much the layout jumps | Cumulative Layout Shift | Reserve image dimensions to investigate shifts | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>) |
| INP | How quickly interaction responds | Interaction to Next Paint, field responsiveness | Needs real-user data, not TBT substitution | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>) |
| Consent | A user permission choice | Allowed/denied/unknown collection state per integration | Clarity runtime not loaded on denied/unknown analytics | [Read more](<05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md>) |
| Readback | Read uploaded files back | Remote byte/hash verification after upload | Four byte-identical files do not prove hosted rendering | [Read more](<09-IMPLEMENTATION-HISTORY/README.md>) |
| Fixture | Controlled test input | Synthetic/copied-source model with explicit parity limits | Future direct-sale fixture does not activate real products | [Read more](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>) |
| Entity escaping | Represent special characters safely | HTML output encoding differs from JSON serialization/semantic text | HTML source amp entity is not itself corruption | [Read more](<04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md>) |
| Publisher versus seller | Page operator versus commercial merchant | Separate schema relationships requiring different evidence | ITMart24 Organization retained, seller not assumed | [Read more](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>) |
| Webhook | Server notifies another server | Authenticated business event requiring dedup/order/retry rules | Duplicate payment webhook must not duplicate revenue | [Read more](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) |

## Level 3 - Definitions depend on provider

Google and Bing positions differ; GA4 and internal analytics event counts differ; lab and field metrics differ. Always retain provider definitions, dates, aggregation and limitations instead of assuming similarly named fields are equivalent.
