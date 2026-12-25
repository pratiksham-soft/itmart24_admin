# ITMart24 SEO tools and AI continuity knowledge base

Documentation version: 2.5.0 | Updated: 2026-12-23 | Last verified: local evidence inspection 2026-12-13 (historical provider observations retain their own dated evidence); no fresh provider or production test.

Evidence: machine metadata, actual source paths and linked historical receipts. Related work: Phase 1-3D.2; this documentation-only continuity task. Limitations: dated state is not an evergreen live lookup.

Current continuity pointer (2026-12-23): vendor inventory is **32 vendor-listed products across 29 vendor IDs** (25 eligible products across 24 vendor profiles; five incomplete registrations and two unresolved iPad kiosk duplicates excluded where appropriate). Completed: SEO-PUBLISH-01..04; VENDOR-SEO-01 research/editorial preparation; the first ten vendor-product SEO publications (native SEO title/description plus five content metafields each - features, short description, summary, use cases, keywords - all readback-verified; bodies, FAQs, contextual links and Pros & Cons remain behind the protected editorial gate); VENDOR-DISCOVERY-01 theme deployment (theme 167385727215, five files exact SHA-256 readback); and vendor-profile product-reference publication (11 missing lists added, 12 preserved, 2 duplicates excluded, 25 links verified in initial HTML, 24 profiles HTTP 200). Google indexing is confirmed for Odoo CPQ (13 and 22 December indexed-state records) and OpenMAIC (owner GSC, 23 December); CSFaaS and VoiceTestLab passed live URL tests but actual indexing is not established; the remaining URLs are unknown to Google unless newer evidence exists. The 28-URL GSC 90-day report returned no page rows, so organic metrics are UNKNOWN, not zero. VENDOR-CONVERSION-01 prepared 11 personalized assessments and 11 outreach email drafts for owner review; nothing was sent and no paid subscription conversion exists yet. Temporary three-day routing decision: OpenCode is the primary working agent while Codex credits are limited - an operational decision, not a change to the permanent hybrid policy. LOCAL-QA-01 remains the next engineering priority; IV-08 and all publication gates remain. Previous continuity pointer (2026-12-13) is preserved in the historical narrative below.

**Before developing, installing or configuring any SEO or analytics tool for ITMart24, consult this documentation and the existing TOOL_REGISTRY.json inventory.**

## Level 1 - The permanent starting point

This is ITMart24's shared SEO memory: explanations, actual tools/contracts, existing reports, implementation/deployment history, security boundaries and next tasks. It exists so a new human or AI does not build the same connector, repeat a full audit or lose the distinction between local code and production evidence. Beginners get plain explanations first; practical users get recipes; developers get schemas, source paths and limits.

The observation date is December7,2026. Seven registered SEO MCP servers expose102 tools; a separate installed held Clarity package has30 historical definitions. No fresh provider readiness checks, crawls or production requests were made for this documentation. Historical data remains historical.

## Level 2 - Choose your starting point

- [Absolute beginner: five-minute start](<00-START-HERE.md>)
- [Business, architecture and repositories](<01-PROJECT-OVERVIEW.md>)
- [Human tool inventory](<02-SEO-TOOLS-INVENTORY.md>)
- [New developer/agent: comprehensive handoff](<11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md>)
- [Short context for an interrupted conversation](<11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md>)
- [Latest evidence-supported dated project state](<PROJECT_STATE.json>)
- [Machine tool registry with exact inputs](<TOOL_REGISTRY.json>)
- [OpenCode role and workflow](<11-AI-AGENT-HANDOFF/OPENCODE-WORKING-INSTRUCTIONS.md>)
- [Codex role and workflow](<11-AI-AGENT-HANDOFF/CODEX-WORKING-INSTRUCTIONS.md>)
- [Ready-to-copy prompt for a new ChatGPT chat](<11-AI-AGENT-HANDOFF/CHATGPT-CONTEXT-BOOTSTRAP.md>)

### Quick task lookup

| Need | Existing preferred source/tool | Read first |
|---|---|---|
| Google clicks/impressions/query opportunities | google_search_console | GSC integration and3-tool guide |
| Website sessions/engagement/events | google_analytics | GA4 host/stream/attribution guide |
| Page speed/mobile experience | google_performance | Lab/field and diagnostic-traffic limits |
| Historical technical crawl | technical_seo stored query/report | Accepted second-pilot evidence; no new crawl |
| Rendered DOM/interactions | playwright, only after applicable security gate | Browser safeguards and held isolation |
| Bing search/index/crawl | bing_webmaster |21-tool multi-vertical interpretation |
| Real competitor SERP snapshot | serpapi with bounded authorization | Cost/localization/no_cache policy |
| User behavior | Clarity where reporting/delivery access verified | Source integration != held MCP connection |
| Product copy/pros-cons tools | Existing Admin editorial services | Do not rebuild or run refresh job |
| What deployed? | Latest exact Shopify receipt/readback | Upload integrity != hosted product validation |
| Vendor growth / catalog inventory | ITMART24-ENTERPRISE-GROWTH-STRATEGY.md, VGP-01..VGP-06 evidence and `itmart24_seo_audit/vendor-conversion-01` | 32 products / 29 vendor IDs (23 December 2026); source findings != deployed behavior |

Use the full task router for fallbacks. Find old reports in the report catalog before collecting new data. A future chat without filesystem/MCP access needs selected documentation uploaded/connected; it cannot automatically read this folder.

## Level 3 - Resumption and maintenance

Read state, registry, relevant history and original evidence before coding. Preserve all 39 backlog records/priorities and existing dirty work. Under the permanent risk-based hybrid model (approved 2026-12-13), OpenCode is the default implementation agent; medium-risk OpenCode implementations receive targeted independent Codex verification; high-risk Codex implementation requires explicit assignment-specific owner authorization and receives independent OpenCode QA; independent verifiers are always read-only; ChatGPT supports strategy, requirements and risk classification. One task, sequential implementation and verification, no concurrent same-file edits. Current direct-selling count is zero; vendor price is not ITMart24 seller/stock/currency proof.

After meaningful work update the relevant detailed document, state, registry if changed, history, CHANGELOG and handoff. Use the update protocol and local validator. Do not regenerate all documents automatically or overwrite historical evidence. Examples/install/deployment commands grant no permission.

### Discoverability outside this folder

This nested AGENTS.md is not guaranteed to govern agents working elsewhere. Existing user-level Codex AGENTS supplies Playwright/SerpApi safeguards. No inspected relevant project-root AGENTS.md pointer was found at intake. No external instruction file was modified. If separately authorized later, an appropriate project-root pointer would be:

```markdown
## ITMart24 SEO work
Before SEO, analytics, website-inspection or SEO-tool development, read Documentation/SEO-Agents/README.md, Documentation/SEO-Agents/11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md, Documentation/SEO-Agents/PROJECT_STATE.json and Documentation/SEO-Agents/TOOL_REGISTRY.json. Reuse existing tools/reports and preserve current task/security boundaries. These references do not grant production-write or paid-API authorization.
```

For another repository, adjust the relative path to the Admin documentation rather than duplicating this whole knowledge base. OpenCode instruction-loading behavior is not assumed identical to Codex; explicitly supply the handoff.

## Complete linked table of contents

- [00-START-HERE.md - Start here - no technical knowledge needed](<00-START-HERE.md>)
- [01-PROJECT-OVERVIEW.md - ITMart24 project and business overview](<01-PROJECT-OVERVIEW.md>)
- [02-SEO-TOOLS-INVENTORY.md - SEO tools inventory](<02-SEO-TOOLS-INVENTORY.md>)
- [03-MCP-SERVERS/bing_webmaster.md - Bing Webmaster - complete server and tool reference](<03-MCP-SERVERS/bing_webmaster.md>)
- [03-MCP-SERVERS/google_analytics.md - Google Analytics 4 - complete server and tool reference](<03-MCP-SERVERS/google_analytics.md>)
- [03-MCP-SERVERS/google_performance.md - Google Performance - complete server and tool reference](<03-MCP-SERVERS/google_performance.md>)
- [03-MCP-SERVERS/google_search_console.md - Google Search Console - complete server and tool reference](<03-MCP-SERVERS/google_search_console.md>)
- [03-MCP-SERVERS/microsoft_clarity_unregistered.md - Microsoft Clarity MCP (installed, held) - complete server and tool reference](<03-MCP-SERVERS/microsoft_clarity_unregistered.md>)
- [03-MCP-SERVERS/playwright.md - Playwright browser inspection - complete server and tool reference](<03-MCP-SERVERS/playwright.md>)
- [03-MCP-SERVERS/README.md - MCP server references](<03-MCP-SERVERS/README.md>)
- [03-MCP-SERVERS/serpapi.md - SerpApi - complete server and tool reference](<03-MCP-SERVERS/serpapi.md>)
- [03-MCP-SERVERS/technical_seo.md - Technical SEO - complete server and tool reference](<03-MCP-SERVERS/technical_seo.md>)
- [04-CUSTOM-SEO-TOOLS/ANALYTICS-AND-COMPARISON-CONTRACTS.md - Internal analytics, comparison and editorial integration contracts](<04-CUSTOM-SEO-TOOLS/ANALYTICS-AND-COMPARISON-CONTRACTS.md>)
- [04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md - Existing editorial, analytics, comparison and SEO scripts](<04-CUSTOM-SEO-TOOLS/APPLICATION-CAPABILITIES.md>)
- [04-CUSTOM-SEO-TOOLS/README.md - Existing custom SEO capabilities](<04-CUSTOM-SEO-TOOLS/README.md>)
- [04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md - Technical SEO MCP architecture and stored crawl reuse](<04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md>)
- [04-CUSTOM-SEO-TOOLS/THEME-SEO-MECHANISMS.md - Theme metadata, pagination, robots and source evidence boundaries](<04-CUSTOM-SEO-TOOLS/THEME-SEO-MECHANISMS.md>)
- [04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md - Upstream SEO copy refresh script - read before any execution](<04-CUSTOM-SEO-TOOLS/UPSTREAM-SEO-GENERATOR.md>)
- [05-EXTERNAL-INTEGRATIONS/BING-WEBMASTER.md - Bing Webmaster - actual integration and interpretation](<05-EXTERNAL-INTEGRATIONS/BING-WEBMASTER.md>)
- [05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md - GA4, internal events and commercial measurement](<05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>)
- [05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md - PageSpeed, Lighthouse and CrUX](<05-EXTERNAL-INTEGRATIONS/GOOGLE-PERFORMANCE.md>)
- [05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md - Google Search Console - authoritative Google search intelligence](<05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>)
- [05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md - Merchant, SERP and other integration status](<05-EXTERNAL-INTEGRATIONS/MERCHANT-AND-OTHER-INTEGRATIONS.md>)
- [05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md - Microsoft Clarity - source integration versus reporting access](<05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md>)
- [05-EXTERNAL-INTEGRATIONS/README.md - External integration guides](<05-EXTERNAL-INTEGRATIONS/README.md>)
- [06-HOW-TO-GUIDES/01-check-organic-traffic.md - Check organic traffic](<06-HOW-TO-GUIDES/01-check-organic-traffic.md>)
- [06-HOW-TO-GUIDES/02-find-impression-keywords.md - Find keywords bringing impressions](<06-HOW-TO-GUIDES/02-find-impression-keywords.md>)
- [06-HOW-TO-GUIDES/03-find-click-keywords.md - Find keywords bringing clicks](<06-HOW-TO-GUIDES/03-find-click-keywords.md>)
- [06-HOW-TO-GUIDES/04-near-first-page.md - Find near-first-page opportunities](<06-HOW-TO-GUIDES/04-near-first-page.md>)
- [06-HOW-TO-GUIDES/05-compare-28-days.md - Compare latest28 days with previous28](<06-HOW-TO-GUIDES/05-compare-28-days.md>)
- [06-HOW-TO-GUIDES/06-declining-pages.md - Find declining pages](<06-HOW-TO-GUIDES/06-declining-pages.md>)
- [06-HOW-TO-GUIDES/07-inspect-indexing.md - Inspect stored indexing status](<06-HOW-TO-GUIDES/07-inspect-indexing.md>)
- [06-HOW-TO-GUIDES/08-investigate-noindex.md - Investigate a noindex URL](<06-HOW-TO-GUIDES/08-investigate-noindex.md>)
- [06-HOW-TO-GUIDES/09-investigate-robots.md - Investigate robots restrictions](<06-HOW-TO-GUIDES/09-investigate-robots.md>)
- [06-HOW-TO-GUIDES/10-investigate-canonical.md - Investigate canonical problems](<06-HOW-TO-GUIDES/10-investigate-canonical.md>)
- [06-HOW-TO-GUIDES/11-mobile-performance.md - Analyze mobile performance](<06-HOW-TO-GUIDES/11-mobile-performance.md>)
- [06-HOW-TO-GUIDES/12-desktop-performance.md - Analyze desktop performance](<06-HOW-TO-GUIDES/12-desktop-performance.md>)
- [06-HOW-TO-GUIDES/13-product-schema.md - Inspect product structured data](<06-HOW-TO-GUIDES/13-product-schema.md>)
- [06-HOW-TO-GUIDES/14-misleading-commercial-schema.md - Identify misleading commercial claims](<06-HOW-TO-GUIDES/14-misleading-commercial-schema.md>)
- [06-HOW-TO-GUIDES/15-visitor-behavior.md - Analyze visitor behavior](<06-HOW-TO-GUIDES/15-visitor-behavior.md>)
- [06-HOW-TO-GUIDES/16-internal-linking.md - Find contextual internal linking opportunities](<06-HOW-TO-GUIDES/16-internal-linking.md>)
- [06-HOW-TO-GUIDES/17-find-audit-reports.md - Find existing audit reports](<06-HOW-TO-GUIDES/17-find-audit-reports.md>)
- [06-HOW-TO-GUIDES/18-find-historical-crawl.md - Find historical crawl data](<06-HOW-TO-GUIDES/18-find-historical-crawl.md>)
- [06-HOW-TO-GUIDES/19-new-bounded-crawl.md - Create a crawl only when separately authorized](<06-HOW-TO-GUIDES/19-new-bounded-crawl.md>)
- [06-HOW-TO-GUIDES/20-prepare-implementation-prompt.md - Prepare a focused implementation prompt](<06-HOW-TO-GUIDES/20-prepare-implementation-prompt.md>)
- [06-HOW-TO-GUIDES/21-verify-implementation.md - Verify a completed implementation](<06-HOW-TO-GUIDES/21-verify-implementation.md>)
- [06-HOW-TO-GUIDES/22-deploy-approved-shopify.md - Deploy an approved Shopify correction](<06-HOW-TO-GUIDES/22-deploy-approved-shopify.md>)
- [06-HOW-TO-GUIDES/23-measure-after-deployment.md - Measure SEO results after deployment](<06-HOW-TO-GUIDES/23-measure-after-deployment.md>)
- [06-HOW-TO-GUIDES/24-resume-after-interruption.md - Resume after a long interruption](<06-HOW-TO-GUIDES/24-resume-after-interruption.md>)
- [06-HOW-TO-GUIDES/README.md - Practical how-to guides](<06-HOW-TO-GUIDES/README.md>)
- [07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md - Dated baselines and historical findings](<07-DATA-AND-REPORTS/HISTORICAL-BASELINES.md>)
- [07-DATA-AND-REPORTS/README.md - Saved data, reports and evidence authority](<07-DATA-AND-REPORTS/README.md>)
- [08-SEO-WORKFLOWS/01-organic-research.md - A - Organic performance research](<08-SEO-WORKFLOWS/01-organic-research.md>)
- [08-SEO-WORKFLOWS/02-product-optimization.md - B - Product SEO optimization](<08-SEO-WORKFLOWS/02-product-optimization.md>)
- [08-SEO-WORKFLOWS/03-collection-optimization.md - C - Collection SEO optimization](<08-SEO-WORKFLOWS/03-collection-optimization.md>)
- [08-SEO-WORKFLOWS/04-comparison-development.md - D - Product comparison development](<08-SEO-WORKFLOWS/04-comparison-development.md>)
- [08-SEO-WORKFLOWS/05-technical-correction.md - E - Focused technical SEO correction](<08-SEO-WORKFLOWS/05-technical-correction.md>)
- [08-SEO-WORKFLOWS/06-production-deployment.md - F - Authorized Shopify production deployment](<08-SEO-WORKFLOWS/06-production-deployment.md>)
- [08-SEO-WORKFLOWS/07-post-deployment-measurement.md - G - Post-deployment measurement](<08-SEO-WORKFLOWS/07-post-deployment-measurement.md>)
- [08-SEO-WORKFLOWS/08-task-intake.md - H - New SEO task intake](<08-SEO-WORKFLOWS/08-task-intake.md>)
- [08-SEO-WORKFLOWS/README.md - Standard SEO workflows](<08-SEO-WORKFLOWS/README.md>)
- [09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md - Commercial structured data - actual source mappings](<09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>)
- [09-IMPLEMENTATION-HISTORY/README.md - Implementation and integration history](<09-IMPLEMENTATION-HISTORY/README.md>)
- [10-TROUBLESHOOTING/README.md - Troubleshooting knowledge base](<10-TROUBLESHOOTING/README.md>)
- [11-AI-AGENT-HANDOFF/CHATGPT-CONTEXT-BOOTSTRAP.md - Prompt for a new ChatGPT conversation](<11-AI-AGENT-HANDOFF/CHATGPT-CONTEXT-BOOTSTRAP.md>)
- [11-AI-AGENT-HANDOFF/CODEX-WORKING-INSTRUCTIONS.md - Codex working instructions](<11-AI-AGENT-HANDOFF/CODEX-WORKING-INSTRUCTIONS.md>)
- [11-AI-AGENT-HANDOFF/DOCUMENTATION-UPDATE-PROTOCOL.md - Documentation update protocol](<11-AI-AGENT-HANDOFF/DOCUMENTATION-UPDATE-PROTOCOL.md>)
- [11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md - Master handoff - self-contained continuity](<11-AI-AGENT-HANDOFF/MASTER-HANDOFF.md>)
- [11-AI-AGENT-HANDOFF/NEW-TASK-CHECKLIST.md - New task intake checklist](<11-AI-AGENT-HANDOFF/NEW-TASK-CHECKLIST.md>)
- [11-AI-AGENT-HANDOFF/OPENCODE-WORKING-INSTRUCTIONS.md - Opencode working instructions](<11-AI-AGENT-HANDOFF/OPENCODE-WORKING-INSTRUCTIONS.md>)
- [11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md - ITMart24 quick context](<11-AI-AGENT-HANDOFF/QUICK-CONTEXT.md>)
- [11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md - Task-to-tool router](<11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>)
- [12-SECURITY-AND-PERMISSIONS.md - Security, credentials and permissions](<12-SECURITY-AND-PERMISSIONS.md>)
- [13-ROADMAP-AND-PENDING-TASKS.md - Organic Traffic Growth Roadmap and held work](<13-ROADMAP-AND-PENDING-TASKS.md>)
- [ITMART24-ENTERPRISE-GROWTH-STRATEGY.md - Owner-approved growth strategy, verified inventory and dual track](<ITMART24-ENTERPRISE-GROWTH-STRATEGY.md>)
- [ITMART24-COMPLETE-SYSTEM-ARCHITECTURE.md - Complete system architecture reference](<ITMART24-COMPLETE-SYSTEM-ARCHITECTURE.md>)
- [14-GLOSSARY.md - Beginner and developer glossary](<14-GLOSSARY.md>)
- [15-RECOVERY-AND-REINSTALLATION.md - Recovery and new-computer reconstruction](<15-RECOVERY-AND-REINSTALLATION.md>)
- [AGENTS.md - Mandatory SEO agent working rules](<AGENTS.md>)
- [CHANGELOG.md - Documentation changelog](<CHANGELOG.md>)
- [DOCUMENTATION_COMPLETENESS_REPORT.md - Documentation completeness and local validation](<DOCUMENTATION_COMPLETENESS_REPORT.md>)

### Machine and validation files

- [TOOL_REGISTRY.json](<TOOL_REGISTRY.json>)
- [PROJECT_STATE.json](<PROJECT_STATE.json>)
- [REPORT_CATALOG.json](<07-DATA-AND-REPORTS/REPORT_CATALOG.json>)
- [SCRIPT_CATALOG.json](<04-CUSTOM-SEO-TOOLS/SCRIPT_CATALOG.json>)
- [SCHEMAS-AND-PROVENANCE.md](<_maintenance/SCHEMAS-AND-PROVENANCE.md>)
- [DOCUMENTATION_VALIDATION.json](<_maintenance/DOCUMENTATION_VALIDATION.json>)
- [DOCUMENTATION_COMPLETENESS_REPORT.md](<DOCUMENTATION_COMPLETENESS_REPORT.md>)

Official Codex details were checked against [MCP documentation](https://developers.openai.com/codex/mcp) and [AGENTS guidance](https://developers.openai.com/codex/guides/agents-md). Installed local configuration remains the evidence for this machine; do not change it merely to match a future example.
