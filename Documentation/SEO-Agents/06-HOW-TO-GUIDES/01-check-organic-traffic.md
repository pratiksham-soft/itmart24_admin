# Check organic traffic

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; historical report dates remain separate.

Evidence: Inspected local implementation, manifests and historical receipts; no fresh SEO collection. Related phases: Phase 1-3D.2 as cited. Limitations: source, model, upload and hosted behavior are different evidence layers. Examples are not execution authorization.

## Level 1 - What this means and why it matters

Visits arriving from unpaid search results. Distinguish qualified visits from mere result appearances. This is one bounded task, not an invitation to repeat the whole audit.

## Level 2 - Practical instructions

### Existing tool

google_analytics.run_report. Consult the registry before substituting another service.

### Required information

Property 509815873, complete dates, storefront hostname/stream and organic channel definition.

### Exact steps

1. Read retained GA4 report.
2. Establish latest complete date/timezone.
3. Query sessions/engagedSessions by landing page and channel.
4. Apply documented storefront filter.
5. Compare equivalent windows.

### Example request to an agent

> Read SEO-Agents and use google_analytics.run_report for this task: check organic traffic. Reuse retained evidence first. Confirm exact scope/date/timezone and current authorization; do not install tools or expand into another audit. Execute only the authorized bounded work and report actual outputs, missing data and limitations.

### Expected output

Sessions, engaged sessions, engagement rate and landing pages with scope/threshold metadata.

### How to understand it

Check source, exact dates/timezone, returned coverage, retrieval time and evidence layer. Unknown/unreturned is not zero. A source test, uploaded file and actual hosted page are separate claims. Do not turn an observation into an unsupported causal or commercial conclusion.

### Previous related reports

[Report catalog and authority matrix](<../07-DATA-AND-REPORTS/README.md>); [Detailed task-specific implementation/reference](<../05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>). Original audit data remains under `itmart24_seo_audit`; create future task evidence in its separately authorized workspace, not by overwriting prior reports.

### Common mistakes

Do not substitute GSC clicks for sessions, or Direct for confirmed typed visits. Do not report a tool name or process exit alone as success.

### Security and permissions

This guide grants no API/crawl/browser/production/paid-credit authorization. Preserve credentials, source changes,39 backlog IDs and original evidence. No real forms, payments or affiliate navigation as tests. Honor provider rate limits and browser sandbox/containment gates. If blocked, continue unaffected work and record exact limitation.

### Recommended next action

Use the resulting evidence to choose one smallest supported improvement or close the specific question. If an owner/platform fact is missing, ask only for the minimum missing evidence. Update documentation after meaningful work.

## Level 3 - Developer and agent contract

[Read exact source/schema/limits here](<../05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) and [security rules](<../12-SECURITY-AND-PERMISSIONS.md>). Inspect the tool input schema, required fields, default values, provider errors and side effects before execution. Examples are inert. Validate against actual source and current task permissions; do not fabricate unsupported arguments or invoke application scripts just to inspect help. Save sanitized original response and manifest when new data collection is authorized.
