# Troubleshooting knowledge base

Documentation version: 1.0.1 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07.

Evidence: Current source/configuration metadata and retained historical evidence. Related phases: Phase 1-3D.2 as referenced. Limitations: examples are not permission; historical success is not current provider verification.

## Level 1 - Read the error before changing things

An error is a clue, not permission to reinstall everything or weaken security. Keep the exact sanitized message and its date. A historical solution only applies when the same mechanism is established.

## Level 2 - Known problems

### Technical SEO MCP closes during initialization: active storage owner

- Exact Codex symptom: `Failed to initialize session: required MCP servers failed to initialize: technical_seo: handshaking with MCP server failed: connection closed: initialize response`.
- Proven December 7, 2026 cause: manual startup raised `technical_seo.models.StateError: Storage already has an active owner`; a retained Codex/Python tree held `FileLease` storage ownership. Python 3.14.10 worked.
- Follow the [beginner PowerShell recovery guide](<TECHNICAL-SEO-MCP-STARTUP-RECOVERY.md>) and preserve the [dated incident/evidence record](<TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md>). Discover fresh process identities; close gracefully; terminate only a confirmed abandoned idle tree with no active tasks/crawls. Never reuse historical PIDs, delete `controller.lock`, disable `FileLease`, terminate all Python processes or reinstall working dependencies.
- Startup resilience: only `technical_seo.required` changed from true to false, with enabled/readiness/path/arguments/cwd/timeouts preserved. Supported by Codex 0.160.1 and official guidance; byte readback verified, activation pending next normal restart. Seven servers / 102 tools exposed after recovery confirms initialization/capability discovery, not full API/runtime health.
- Multi-session shared-storage ownership remains a deferred architectural limitation. A task needing an unavailable `technical_seo` must report the gap rather than silently substitute fabricated or incomplete results.

### MCP fails to start / executable missing

- Symptom: Client cannot launch configured path or times out.
- Established/suspected cause: Stale executable, wrong runtime/cwd or missing environment is a diagnostic hypothesis until error inspected.
- Diagnostic steps: Read exact sanitized command/cwd/timeouts and Get-Item the executable; inspect installed package metadata and source without starting jobs.
- Proven resolution or controlled next step: Restore the known approved path/runtime only with configuration authorization; do not install duplicate connectors or create credentials automatically.
- Do not: Never solve by global config/security relaxation.
- State/limitation: Source/config inspection current; individual future startup errors require actual logs.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/google_search_console.md>).

### Google permission/authentication failure

- Symptom: API permission denied, unauthenticated or property not listed.
- Established/suspected cause: Credential validity and service-account property access are separate.
- Diagnostic steps: Check credential reference exists without printing it; verify exact property identifier and owner-granted permission via supported authorized metadata.
- Proven resolution or controlled next step: Existing historical GSC/GA access works only if permissions remain; owner access correction requires provider authorization.
- Do not: Do not paste private keys or assume a valid file grants all properties.
- State/limitation: No fresh account connection test during documentation.
- Evidence: [Detailed source/evidence](<../05-EXTERNAL-INTEGRATIONS/GOOGLE-SEARCH-CONSOLE.md>).

### GA4 executable names look duplicated

- Symptom: analytics-mcp and google-analytics-mcp are both installed.
- Established/suspected cause: Two aliases point to one analytics_mcp.server:run_server entry point.
- Diagnostic steps: Inspect package dist-info entry_points and current command.
- Proven resolution or controlled next step: Use existing registered analytics-mcp1.1.0; no new connector needed.
- Do not: Do not invent separate access/capabilities because alias names differ.
- State/limitation: Established current installed metadata.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/google_analytics.md>).

### Performance key or timeout failure

- Symptom: Missing key, provider error or operation deadline.
- Established/suspected cause: Key may be absent from process/HKCU or provider quota/network issue.
- Diagnostic steps: Inspect key-variable presence only; preserve request/error/cache metadata and bounded timeouts.
- Proven resolution or controlled next step: Use existing GOOGLE_PERFORMANCE_API_KEY reference; honor provider limits and source budgets.
- Do not: Never log key, disable TLS, extend to unbounded retries or run many tests to prove setup.
- State/limitation: No fresh API/quota test.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/google_performance.md>).

### Bing runtime/auth contract mismatch

- Symptom: Runtime guard or API/auth envelope error.
- Established/suspected cause: Old interpreter, expiry or unsupported response contract.
- Diagnostic steps: Use exact .venv_mcp3.14.10; inspect runtime/auth status only when authorized; keep DPAPI store private.
- Proven resolution or controlled next step: Preserve bounded GET retries and no automatic token/code POST retries; validate known tool contracts.
- Do not: Do not switch old env/live credentials or infer empty issues from malformed response.
- State/limitation: Representative historical closure exists; not all operations reverified.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/bing_webmaster.md>).

### Unsupported MCP capability

- Symptom: Needed operation absent from tool list.
- Established/suspected cause: Tool filtering/connector limitation, not permission to bypass.
- Diagnostic steps: Read exact schemas and registry; distinguish installed write tools from exposed tools.
- Proven resolution or controlled next step: Use a documented authorized fallback or report missing capability.
- Do not: Do not enable unsafe tools/write mode or develop replacement without gap evidence.
- State/limitation: Current exposed list102; held Clarity not available.
- Evidence: [Detailed source/evidence](<../11-AI-AGENT-HANDOFF/TASK-TO-TOOL-ROUTER.md>).

### Browser sandbox/isolation blocked

- Symptom: Network Service sandbox unverified; executable-access experiment fell back unsandboxed.
- Established/suspected cause: Explicit --sandbox flag did not establish effective process protection.
- Diagnostic steps: Read December2 hardening evidence and Phase 3A gate; inspect actual status only under separately reviewed execution.
- Proven resolution or controlled next step: Keep browser blocked until independent review/default-deny canary and effective sandbox satisfied; use authorized raw HTML/manual evidence.
- Do not: No admin launch, personal profile, no-sandbox flag, unsafe runner or certificate bypass.
- State/limitation: Unresolved runtime acceptance.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/playwright.md>).

### HTTP 429 local_rate_limited

- Symptom: Candidate requests return local_rate_limited.
- Established/suspected cause: Automated access rate limit; not Shopify upload rejection.
- Diagnostic steps: Record status/body/Retry-After safely, stop repeated requests, retain attempt count.
- Proven resolution or controlled next step: Earlier candidate publication was held; later owner explicitly authorized direct four-file upload despite missing hosted verification.
- Do not: Do not bypass limits, rotate identity or treat blocked test as successful product HTML.
- State/limitation: Historical candidate limitation; hosted product verification remains separate.
- Evidence: [Detailed source/evidence](<../09-IMPLEMENTATION-HISTORY/README.md>).

### Cloudflare HTTP 403 challenge

- Symptom: Verifying your connection... instead of product page.
- Established/suspected cause: Challenge response to automated client, cause/scope beyond client not established.
- Diagnostic steps: Record403/content type/challenge markers and stop; never parse as genuine product JSON-LD.
- Proven resolution or controlled next step: Report hosted verification incomplete; use independently authorized owner/provider evidence later.
- Do not: Do not bypass Cloudflare or claim Googlebot/ordinary users blocked without evidence.
- State/limitation: Latest direct-live WHP check blocked; upload integrity successful.
- Evidence: [Detailed source/evidence](<../09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>).

### Shopify CLI returns0 with rejected file

- Symptom: theme.warning/theme.errors despite process exit0.
- Established/suspected cause: Structured upload response can contain file-level failure.
- Diagnostic steps: Inspect JSON theme.errors and rejected paths, then readback intended target.
- Proven resolution or controlled next step: Prior product-variant-options render argument value: value | escape rejected Expected end_of_string but found pipe; minimal corrected argument uses receiving output escaping.
- Do not: Do not count exit0 as complete upload or bypass Liquid validation.
- State/limitation: Historical syntax correction deployed after retry.
- Evidence: [Detailed source/evidence](<../09-IMPLEMENTATION-HISTORY/README.md>).

### Wrong preview/theme identity

- Symptom: Preview HTML does not prove expected theme rendered.
- Established/suspected cause: Preview/session parameters or canonical/robots behavior differ.
- Diagnostic steps: Confirm actual theme ID/preview context from genuine response and CLI receipt within authorization.
- Proven resolution or controlled next step: Retain exact identity; do not assume unpublished theme robots equals live policy.
- Do not: No publishing/writing merely to identify a preview; no production data edits to create fixtures.
- State/limitation: Preview167217365231 not analytics-isolated; candidate167389397231 unpublished.
- Evidence: [Detailed source/evidence](<../05-EXTERNAL-INTEGRATIONS/MICROSOFT-CLARITY.md>).

### Metadata semantic test differences

- Symptom: Cases20/40 hexadecimal; native LiquidJS44 fail expectations.
- Established/suspected cause: Synthetic encoding and filter compatibility gaps.
- Diagnostic steps: Read original56-case report, adapter/native distinction and owner fields.
- Proven resolution or controlled next step: Keep expectations unchanged and hosted/stored-field gates open; no new recursive decoder.
- Do not: Do not claim current catalog hex corruption or allcasespassed.
- State/limitation: Theme provisional semantic acceptance; zero new regressions reported.
- Evidence: [Detailed source/evidence](<../09-IMPLEMENTATION-HISTORY/README.md>).

### Missing analytics delivery proof

- Symptom: Tag ID/source present but no verified delivery/report.
- Established/suspected cause: Configuration, runtime loading, consent and report access are separate.
- Diagnostic steps: Trace actual emitter/consent/destination and retained diagnostics; inspect app pixels separately.
- Proven resolution or controlled next step: Report configured/source-preserved versus delivered/access-verified separately; use safe controlled tests after gate.
- Do not: Do not assume purchase event is sale or emit duplicate test events into production.
- State/limitation: GA4purchase5 classification/pixel ownership held.
- Evidence: [Detailed source/evidence](<../05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>).

### Clarity connector installed but unavailable

- Symptom: No registered Clarity tools despite package present.
- Established/suspected cause: Security/compatibility assessment held registration.
- Diagnostic steps: Read original30 schemas and December2 assessment.
- Proven resolution or controlled next step: Keep unregistered until separately authorized secure compatible configuration established.
- Do not: Do not npm install latest/enable held connector just to make reporting work.
- State/limitation: Historical assessment not a fresh vulnerability result.
- Evidence: [Detailed source/evidence](<../03-MCP-SERVERS/microsoft_clarity_unregistered.md>).

### Historical structured-data claims misleading

- Symptom: ITMart24 seller, defaultshipping/returns or placeholder zero offer.
- Established/suspected cause: Old commercial defaults exceeded evidence.
- Diagnostic steps: Inspect shared renderer and actual vendor mappings; parse all entities only on real HTML.
- Proven resolution or controlled next step: Deployed conservative omission; currency/customerpolicy gatesfalse; preserve plan text andCTAs.
- Do not: Do not fabricate missing requiredfields or promise merchant eligibility.
- State/limitation: Source/readback verified; hosted product/app injection held.
- Evidence: [Detailed source/evidence](<../09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>).

### Filesystem sandbox denies operation

- Symptom: Access denied or command requires approval.
- Established/suspected cause: Workspace/managed permissions can block legitimate operation.
- Diagnostic steps: Confirm resolved target, intended task/write scope and exact failed command.
- Proven resolution or controlled next step: Use the tool provided approval/escalation mechanism only if required; explain actual blocking reason.
- Do not: No alternate shell/tool to circumvent permissions; no destructive reset/clean/stash.
- State/limitation: This documentation writes only SEO-Agents.
- Evidence: [Detailed source/evidence](<../12-SECURITY-AND-PERMISSIONS.md>).

## Level 3 - HTTP status interpretation

| Status/header | Meaning | What to do |
|---|---|---|
| 200 | Request succeeded at HTTP layer | Check body is actual intended content, not unrelated/challenge text |
| 301 | Permanent redirect | Preserve chain/target/domain; do not assume destination fetched |
| 302 | Temporary redirect | Inspect intended routing/context; avoid transactions/auth navigation |
| 403 | Server refuses request | Preserve response; no bypass; not proof all users/Googlebot refused |
| 404 | Resource not found in this response | Confirm route/context and stored evidence, not automatic global deindexing |
| 429 | Too many requests / rate limit | Honor Retry-After and stop repeated requests within task budget |
| 500 | Server error | Capture bounded evidence; critical new storefront failure may warrant authorized rollback |
| Retry-After | Suggested wait/date before retry | Follow provider policy; waiting is not new authorization or permission for unlimited retries |

Rate limiting protects services from excess traffic. Bounded retries apply only where source/task allows; token/payment/write operations require stronger idempotency and must not be blindly retried. No fresh startup/requalification, vulnerability scan, browser execution or production request was performed for this troubleshooting documentation.
