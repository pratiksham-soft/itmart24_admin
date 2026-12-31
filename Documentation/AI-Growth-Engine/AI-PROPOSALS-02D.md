# AI-assisted SEO proposals — 02D

## PRODUCTION-01 active monitoring — 2026-12-31

Documentation version: 2.11.0 | Updated/verified: 2026-12-31 Asia/Kolkata; provider receipt timestamps retain UTC.

Current Growth Engine status — 2026-12-31 (PRODUCTION-01): owner-pushed dc98d16e755a5275c081c6381aa69dfb02bec17b deployed through the existing authorized VPS script after one GitHub rerun remained unallocated and was cancelled. All 63 source fingerprints and backend/frontend deployment checks passed. PostgreSQL additive schema/readback complete; 33/33 cohort identities reconciled. One genuine deployed monitoring run succeeded: GSC 3, GA4 2 successful tool attempts; 2 evidence records, 33 measurement gaps, no proposals. Daily 09:00 Asia/Kolkata/28-day monitoring enabled, maxAttempts=1, limits GSC13/13 and GA4 6/6; supervised worker online/boot-saved. Next due 2026-12-31 09:00 IST; first natural run unobserved. Paid AI/generation/scheduled generation disabled; requests/USD allowances zero; exact profile expiry 2027-01-06 00:00 UTC unchanged. No publication/indexing/product mutations. Owner final production acceptance not claimed.

Evidence: [production activation report](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [current checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/RESUME_CHECKPOINT.json), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier status entries below are preserved historical checkpoints; use the current activation report for deployed state.

## PRODUCTION-01 historical predeployment checkpoint — 2026-12-30

Current Growth Engine status — 2026-12-30 (PRODUCTION-01): 02D-IV-01 independently PASS (107/107, zero skips; 34/34 source and all preservation checks), owner accepts bounded 01–02D technical milestones. Production preflight/backup and disabled startup guards completed; 63-file release reconciled (57 Growth Engine + six existing production preservation files), focused recovery 67/67 and final backend/frontend type checks/builds 4/4 PASS. Owner will manually commit/push main. Growth Engine NOT deployed; schema/import/live monitoring/worker/schedule NOT activated; first-run GSC/GA4/AI attempts zero. Await owner SHA + successful GitHub Actions result, then resume actual deployment verification and bounded activation. AI/paid generation stays disabled; exact expiry 2027-01-06 00:00 UTC. Policy v2.5.0, unrelated work and historical backlog remain unchanged.

Evidence: [production checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [final owner release handoff](../../../itmart24_seo_audit/ai-growth-engine-production-01/FINAL_OWNER_RELEASE_HANDOFF.md), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier dated status entries below are historical and superseded for current Growth Engine deployment status.

Documentation version: 2.9.0. Updated: 2026-12-30 Asia/Kolkata. Owner-authorized local Codex implementation under Permanent Working Policy v2.5.0. Independent OpenCode verification, owner acceptance and production activation remain separate. [02C-IV-01](../../../itmart24_seo_audit/ai-growth-engine-02c-iv-01/INDEPENDENT_VERIFICATION_REPORT.md) independently accepted bounded monitoring; earlier foundation, analytics and persistence acceptance is retained.

## Workflow and evidence

The existing SEO Intelligence Agent can request a real supported AI model to select evidence-backed improvements, validate the result deterministically, persist it and review it in the existing Proposals & Review screen. Agent Configuration and Usage & Budget hold the settings and accounting. There is no additional agent, dashboard, database, credential store or publisher.

Generation is **disabled by default**, including scheduled generation. Daily AI requests and the daily monetary allowance default to **zero**. Existing manual deterministic recommendations and analytics imports retain their behavior.

A current genuine `ctr_optimization` or `striking_distance` opportunity must meet the accepted monitoring impression threshold (default 100) with observed clicks, exact cohort identity/URL and complete source identity, dates and timezone. Low traffic, missing observations, successful indexing or an AI opinion do not qualify. Existing source/fixture classification and current-versus-historical checks are reused. These are the supported opportunity classes in this local slice; it does not invent technical/content-gap findings that the accepted analyzer has not established.

The server reads the exact existing Admin product and editorial draft/root/body revision through read-only existing Firestore contracts. Product/Shopify ID and handle must agree with the verified cohort. Factual candidates require explicitly reviewed verified positive statements, reviewer identity/date, matching product fingerprint and official/vendor evidence excerpts and dates. Raw imports, client baselines, unreviewed claims, fixture context and cross-product statements cannot establish factual support. Reporting windows predating the applicable content revision are held for new measurement.

The generation binding includes opportunity/reason, exact entity/URL, complete evidence records, current unknown/known states, factual sources, editorial/body/product revisions, review revision request and task settings. Input is treated as untrusted data. The model can select and order bounded factual candidates; it cannot introduce new wording, factual claims, citations, URLs, permissions or actions outside the catalog. Candidate text excludes instructions, unsupported prices/guarantees/reviews/testing claims, keyword stuffing, unsafe markup and other cohort identities. Returned JSON must exactly preserve target/opportunity/evidence and candidate values. This is intentionally constrained AI assistance, not unrestricted copywriting.

The existing strict `validateSeoProposal` is unchanged. Typed product output uses the Admin resource ID plus separate Shopify identity. Unknown live Shopify title/meta/body remain **unknown**; an Admin mirror, source excerpt or caller assertion does not become a current Shopify baseline. Unknown-baseline and separate-body-approval errors remain visible. Other deterministic validation failures reject generation. Every result remains review-only and not published.

## Supported entity/field matrix

| Target | Supported output | Contract / limitation |
|---|---|---|
| Verified cohort product | `seo.title`, `seo.description` | Existing typed SEO proposal; unknown baseline blocks publication readiness |
| Verified cohort product | `descriptionHtml` factual section, features/use-case section, grounded FAQ section, reviewed internal link | Existing body field schema; advisory section content, not an automatically merged full-body replacement. Unknown baseline and separate body ownership/approval remain required |
| Features, use cases, FAQ | Grounded sections inside the body suggestion | No edits to protected structured product features, variants, prices, metadata ownership or vendor records |
| Category | `advisory.metadata`, `advisory.content_intent`, `advisory.internal_links` | Exact reviewed internal `/collections/` source URL; no collection mutation contract is invented |
| Blog | Same advisory fields | Exact reviewed internal `/blogs/` source URL; no article generation or publishing |
| Comparison | Same advisory fields | Exact reviewed internal comparison `/pages/` source URL; no comparison publisher |

Non-product advisories are product-opportunity-supported suggestions for an existing reviewed page, not claims about independent category/blog/comparison analytics. Targets use their reviewed source identity/URL, never an invented publisher ID. Arbitrary target URLs are rejected. Internal links must already exist in reviewed evidence. External factual source URLs remain citations only, never model-created links.

## Provider/model contracts

Task selection reuses `aiProvider.service.ts` and `aiGrowthEngine/aiProviderBridge.ts`. Change the existing SEO agent Provider/Model controls; there is no second provider setting. Global fallback preferences do not authorize fallback in this workflow. A disabled task, unsupported provider/model, expired pricing evidence, missing credentials, access denial or returned-model mismatch fails closed.

| Existing provider selection | Verified model profile | Transport / limits |
|---|---|---|
| `openai` | `gpt-5.4` (documented resolved snapshot `gpt-5.4-2026-03-05`) | Fixed OpenAI Responses endpoint, JSON object format, reasoning none, bounded `max_output_tokens`, standard service tier, `store:false`, no tools |
| `groq_replicate` | `openai/gpt-oss-20b` | Existing Groq-compatible text convention, fixed chat-completions endpoint, JSON object mode, low reasoning, bounded `max_completion_tokens`, on-demand service tier; no Replicate or OpenAI fallback |

Official capability/pricing evidence was read on 2026-12-30; no model/account execution occurred. Profiles expire at **2027-01-06 00:00 UTC**, after which dispatch is blocked until the server-side verified catalog is renewed. OpenAI standard input/output rates are $2.50/$15 per million tokens ([model documentation](https://developers.openai.com/api/docs/models/gpt-5.4)); Groq GPT-OSS 20B is $0.17/$0.36 ([model documentation](https://console.groq.com/docs/model/openai/gpt-oss-20b)). Request parameters follow [OpenAI Responses](https://developers.openai.com/api/reference/resources/responses/methods/create) and [Groq chat reference](https://console.groq.com/docs/api-reference).

Other models are blocked until a verified capability and reliable pricing contract is added, even if used elsewhere in Admin. For example, the current Groq documentation lists Llama 3.3 pricing as contact-sales; this workflow does not invent that account's rate. Documented capability is not proof of account access/availability. Requests use the existing environment/stored credentials and fixed server endpoints; public parameters cannot supply keys, base URLs, headers, model overrides or transport functions. Never put credentials in reports or schedule inputs.

## Configuration and budgets

`AgentConfig.aiGeneration` extends the existing SEO agent configuration. Settings use `expectedGenerationRevision` for concurrent configuration protection. Limits: requests/execution 1–5; requests/day 0–100; input ceiling 4,096–50,000; output 256–8,000; daily USD 0–100; proposals/scheduled batch 1–5; retries 0–2; retry delay 1–1,440 minutes; timeout 1–60 seconds. Defaults are one request, zero daily requests/USD, 24,000 input/2,000 output, one proposal, no retries, five-minute delay and 30-second timeout.

The existing daily job limit, maximum requests/tokens and estimated USD per assignment also apply. Reservations count cumulatively per execution, including retries; configure ceilings to leave retry headroom. Batch execution groups share their request, token and monetary bounds across opportunities. Task budgets must be finite valid numbers or dispatch is blocked.

Before each dispatch a short PostgreSQL transaction locks the accepted run/fence and shared AI budget, checks current settings and reserves an input/output token envelope and upper USD amount. Text UTF-8 bytes plus a conservative framing allowance must fit the configured input ceiling; input is not silently truncated. The output cap also bounds reasoning output. Reservations use the entire configured envelope and undiscounted documented rates. No paid dispatch is permitted when a reliable supported bound or current pricing evidence is missing.

Requests, retries, returned usage, estimated token cost, provider/model/returned model, response/request IDs, currency, pricing source and outcomes are recorded separately. Returned usage is nullable. Verified billed cost is **unknown/null**: token estimates are not invoices. Reservations are not automatically released, including known failures. Uncertain/reserved liabilities carry into later daily monetary checks instead of disappearing at midnight. Late fenced-owner responses may record their actual returned usage while remaining uncertain/consumed. There is no automated billing reconciliation or refund assumption. These budgets govern Growth Engine proposal execution only, not all ITMart24 provider activity or provider-wide quotas.

## Durable execution, reviews and scheduling

The existing explicit schema command installs three optional tables: `ai_growth_ai_runs`, `ai_growth_ai_keys`, `ai_growth_ai_requests`. Normal application startup never installs schemas. Runs bind one exact input snapshot; stable request-key aliases reject conflicting reuse. Existing jobs reference the original analysis assignment. No extra current analysis assignment is created. Identical bindings reuse saved results, and identical validated content preserves the existing proposal/review instead of duplicating it.

The accepted PostgreSQL provider execution wrapper is reused with a generation operation/key namespace. AI calls run outside database transactions. Current evidence/settings/opportunity and editorial source revisions are checked after response; fenced atomic final persistence saves the proposal, job, outcome and activity. A final write failure rolls back successful outputs and preserves prior proposals. Provider accounting remains independently durable, so rollback cannot erase consumed requests/costs. Failures record one still-owner receipt and configured delayed bounded recovery. Leases are one hour, matching the accepted infrastructure.

Reviews retain existing role and `expectedRevision` protection. Approve is review-only; reject is persisted; Request revision saves review notes/revision, which bind a subsequent explicit Generate request. Review text is untrusted and cannot bypass candidate validation. No Shopify/publication/indexing action exists. Later editorial changes require the protected publisher's own exact baseline/ownership checks; this implementation does not claim a distributed atomic Firestore/PostgreSQL publication transaction.

When generation and its scheduled setting are explicitly enabled, successful monitoring commits a durable bounded AI batch job with its analysis result. The existing worker drains it, including after restart when no new analytics occurrence is due. Batch owner/lease/retry checks, per-opportunity bindings and shared execution budgets coordinate workers. A failure never downgrades already accepted monitoring results. Automatic generation is disabled by default and cannot start merely because Admin/database starts.

## Local operation and future activation

No live activation was performed. For a separately authorized deployment only: explicitly install the optional schema through the existing `migrateAiGrowthEngine.ts --schema --confirm-target APPROVED_DATABASE` command; configure the existing SEO task model/credential and budgets; authorize both `AI_GROWTH_AI_GENERATION_AUTHORIZED=true` and `AI_GROWTH_AI_PAID_AUTHORIZED=true` with PostgreSQL mode. Scheduled use additionally needs the existing explicit monitoring worker, scheduled generation setting and applicable monitoring authorization. No flag is set persistently by this assignment.

Before paid activation, renew capability/pricing evidence when expired, verify account permissions/approved spending and runtime credentials, confirm reviewed product sources/revisions, qualify actual new measurement evidence and complete independent OpenCode QA plus owner/deployment authorization. Normal future production database, worker supervision, backup/TLS/capacity and operational monitoring gates remain. Low-volume saved genuine evidence may legitimately produce no eligible AI requests.

Evidence: [implementation report](../../../itmart24_seo_audit/ai-growth-engine-02d/IMPLEMENTATION_REPORT.md), [verification results](../../../itmart24_seo_audit/ai-growth-engine-02d/VERIFICATION_RESULTS.json), [fingerprints](../../../itmart24_seo_audit/ai-growth-engine-02d/SOURCE_FINGERPRINTS.json), [OpenCode handoff](../../../itmart24_seo_audit/ai-growth-engine-02d/OPENCODE_INDEPENDENT_VERIFICATION_HANDOFF.md).
