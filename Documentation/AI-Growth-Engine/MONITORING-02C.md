# Scheduled SEO monitoring — 02C

## PRODUCTION-01 active monitoring — 2026-12-31

Documentation version: 2.11.0 | Updated/verified: 2026-12-31 Asia/Kolkata; provider receipt timestamps retain UTC.

Current Growth Engine status — 2026-12-31 (PRODUCTION-01): owner-pushed dc98d16e755a5275c081c6381aa69dfb02bec17b deployed through the existing authorized VPS script after one GitHub rerun remained unallocated and was cancelled. All 63 source fingerprints and backend/frontend deployment checks passed. PostgreSQL additive schema/readback complete; 33/33 cohort identities reconciled. One genuine deployed monitoring run succeeded: GSC 3, GA4 2 successful tool attempts; 2 evidence records, 33 measurement gaps, no proposals. Daily 09:00 Asia/Kolkata/28-day monitoring enabled, maxAttempts=1, limits GSC13/13 and GA4 6/6; supervised worker online/boot-saved. Next due 2026-12-31 09:00 IST; first natural run unobserved. Paid AI/generation/scheduled generation disabled; requests/USD allowances zero; exact profile expiry 2027-01-06 00:00 UTC unchanged. No publication/indexing/product mutations. Owner final production acceptance not claimed.

Evidence: [production activation report](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [current checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/RESUME_CHECKPOINT.json), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier status entries below are preserved historical checkpoints; use the current activation report for deployed state.

## PRODUCTION-01 historical predeployment checkpoint — 2026-12-30

Current Growth Engine status — 2026-12-30 (PRODUCTION-01): 02D-IV-01 independently PASS (107/107, zero skips; 34/34 source and all preservation checks), owner accepts bounded 01–02D technical milestones. Production preflight/backup and disabled startup guards completed; 63-file release reconciled (57 Growth Engine + six existing production preservation files), focused recovery 67/67 and final backend/frontend type checks/builds 4/4 PASS. Owner will manually commit/push main. Growth Engine NOT deployed; schema/import/live monitoring/worker/schedule NOT activated; first-run GSC/GA4/AI attempts zero. Await owner SHA + successful GitHub Actions result, then resume actual deployment verification and bounded activation. AI/paid generation stays disabled; exact expiry 2027-01-06 00:00 UTC. Policy v2.5.0, unrelated work and historical backlog remain unchanged.

Evidence: [production checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [final owner release handoff](../../../itmart24_seo_audit/ai-growth-engine-production-01/FINAL_OWNER_RELEASE_HANDOFF.md), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier dated status entries below are historical and superseded for current Growth Engine deployment status.

**Current Growth Engine status — 2026-12-30 (02D):** 02C-IV-01 independently PASS: bounded autonomous monitoring accepted (89/89 final regressions, 34/34 source and 45/45 preservation fingerprints). Owner-authorized Codex implemented AI-assisted evidence-backed SEO proposals locally: existing OpenAI/Groq task selection, reviewed factual candidates, strict validation and unknown-baseline protection, durable budget reservations/fencing/idempotency/review revisions, optional disabled scheduled batches and existing-screen controls. **107/107 regressions PASS, zero skips; backend/frontend type checks/builds PASS.** AI generation and scheduled generation remain disabled by default; paid allowance defaults to zero. 02D independent OpenCode QA, owner acceptance and all production/spending activation remain pending. No live AI/Google, paid API, publication/indexing, production database access or deployment. Policy v2.5.0 and prior milestones/backlog remain unchanged.

Current AI proposal guide: [AI-PROPOSALS-02D.md](AI-PROPOSALS-02D.md). Historical entries below retain their original scope and dates.

Date: 2026-12-30 Asia/Kolkata. Owner-authorized local implementation by Codex. Independent OpenCode verification, owner acceptance and production activation remain separate gates. 02B PostgreSQL persistence was independently accepted by [02B-IV-01](../../../itmart24_seo_audit/ai-growth-engine-02b-iv-01/INDEPENDENT_VERIFICATION_REPORT.md). Permanent Working Policy v2.5.0 is unchanged.

## Architecture and defaults

The existing SEO Intelligence screen now includes monitoring configuration, Run Now, persisted execution/retry history, source-specific coverage and historical changes. Existing current actionable cards and proposal review continue to use the accepted services. No second dashboard or new agent exists.

The Blog scheduler's process-local calendar state cannot provide durable occurrences. Its periodic wake-up pattern is reused by an explicit standalone Growth Engine worker, with due times and coordination in the accepted PostgreSQL infrastructure. Importing modules, starting Admin or opening a database starts no monitoring worker and grants no live authorization.

Defaults: disabled; daily 09:00 Asia/Kolkata; 28 inclusive reporting days; two-day GSC and GA4 reporting delays; both providers; two attempts maximum, 30-minute retry delay. Weekly schedules support weekday 0 (Sunday) through 6. Pause preserves settings and history. Re-enabling/resuming calculates the next future occurrence. Downtime coalesces into the latest due occurrence rather than replaying every missed day. An already claimed occurrence retains its original reporting anchor and settings across retries/restarts.

GSC dates use America/Los_Angeles. GA4 dates are recalculated from genuine `get_property_details.time_zone` before its report; the existing report metadata timezone agreement is still required. Schedule timezone determines wake-up time, never substitutes for provider reporting timezone. DST gaps advance to the first valid minute; folds execute at the first matching instant, with one durable local-calendar occurrence identity.

## Explicit schema and worker operation

The existing [02B maintenance command](PERSISTENCE-02B.md) installs the additive extension only when explicitly invoked: `migrateAiGrowthEngine.ts --schema --confirm-target YOUR_APPROVED_DATABASE`. The base schema remains version 1, with optional 02C tables. Runtime never installs or migrates schemas. Existing 02B-only manual endpoints continue to work without the extension; monitoring endpoints fail closed if it is missing. No production schema command was executed.

Tables added: `ai_growth_monitoring_runs` (stable occurrence primary key, settings snapshot, owner/lease/status/retry/result), `ai_growth_monitoring_attempts` (append-preserved occurrence/attempt primary key and outcomes), `ai_growth_monitoring_requests` (durable per-tool reservations/outcomes and UTC budget date). Configuration is kept in the existing metadata root as `monitoringConfig`, with optimistic configuration revision checks. Existing evidence, caches, assignments, jobs, opportunities, proposals, snapshots, activity and usage retain their accepted tables/contracts.

After separate target/deployment/provider authorization, provide approved existing `ANALYTICS_PG_*` variables and all three gates in the worker environment:

```text
AI_GROWTH_ENGINE_STORAGE=postgres
AI_GROWTH_MONITORING_WORKER_ENABLED=true
AI_GROWTH_MONITORING_LIVE_AUTHORIZED=true
AI_GROWTH_LIVE_ANALYTICS_ENABLED=true
```

The standalone command deliberately does not load dotenv, Firebase, the Admin bootstrap or application environment files. `ANALYTICS_PG_DATABASE` must be explicit. Use the existing approved connector command/credential environment; never put credentials in schedule requests.

```powershell
# From backend; illustrative only, not production permission.
node -r ts-node/register/transpile-only src/scripts/runAiGrowthMonitoring.ts --once
# Omit --once for a sequential 30-second polling worker.
```

No persistent live flags were enabled during implementation. The worker is not registered with Admin startup or any operating-system scheduler. A separately authorized supervisor/service installation is required for production operation. Stop signals stop further polls; an in-flight bounded attempt finishes or recovers by lease expiry after abrupt termination.

GET `/api/ai-growth-engine/monitoring` returns settings, gates, last attempts/success, recent 100 occurrences, attempt history and request accounting. PUT uses `expectedRevision` and only documented settings. POST `/monitoring/run` requires a stable `idempotencyKey`; body clocks, commands, provider arguments, pools and authorization overrides are never accepted. Existing authenticated read/edit roles apply. Run Now needs database and live-runtime authorization; it can run explicitly while the automatic schedule is disabled. The background worker additionally requires its own enable flag. Disabling/pausing blocks automatic retries and subsequent scheduled dispatch/commit; it cannot retract an already dispatched read-only request.

## Atomicity, budgets and recovery

Schedule claims use the accepted metadata transaction lock plus a shared provider-claim advisory lock. Occurrence primary keys and the single-running-worker unique index prevent multi-process duplicate work. Existing manual retrieval and analysis coordinate with active monitoring. Provider work reuses the accepted fenced analytics lease; all external MCP work runs outside database transactions. Ownership and lease expiry are checked again in the atomic final transaction containing evidence/cache updates, analysis, supersession and the occurrence outcome. SQL or validator failures roll back successful outputs; a separate still-owner failure receipt records a bounded retry. Expired/replaced workers cannot overwrite newer successful results.

Leases expire after one hour. Crash recovery marks the prior attempt once and schedules a delayed retry if attempts remain. Permanent failure retains prior committed actionable results. Partial provider success stores valid source evidence and explicit failures, but does not replace the last successful analysis. Truncated/incomplete observations also retain the previous analysis. Successful retrieval with no numeric evidence records is reported as missing coverage and creates no replacement analysis. Cache reuse is explicit (`cached`, original retrieval timestamp, zero new tool calls), only within the accepted TTL and query identity; expired cache is not used as a fresh fallback.

Each tool call, including GA4 metadata, reserves budget in a short database transaction **before dispatch**. All retries share the occurrence limit; every scheduled/monitoring Run Now attempt shares UTC daily limits. Defaults: GSC 13 per occurrence / 26 daily; GA4 6 / 12. Configurable maxima: GSC 39 / 130; GA4 9 / 30. Setting zero blocks that provider's uncached dispatch. Lowered limits take effect on the next dispatch. Cache hits consume no new requests. Unacknowledged reservations remain consumed and appear as uncertain, never successful; external delivery cannot be proven exactly once after a process/network failure. Non-monitoring manual retrieval retains its previously accepted accounting and is outside these scheduled budgets. There is no unlimited provider retry, paid AI, indexing or publication path.

## Comparisons and editorial protection

Monitoring stores normalized page-window observations with exact evidence IDs, source identities/property-stream-host-channel scope, cohort fingerprint, query/metric-definition version, source timezone and periods. Query rows and property totals are not added to page rows. Ambiguous multiple page-window observations are not summed.

Comparisons choose the latest compatible **non-overlapping** historical successful window of equal length; daily rolling windows do not become independent samples. GSC and GA4 stay separate. Missing values remain null and zero remains numeric zero. CTR and engagement rate use fractions; positions are average positions. Coverage counts observed cohort products and does not establish missing products' performance. Insufficient volume, missing observations, incomplete retrieval, provider failures and no meaningful change remain distinct from improvement/decline. No causal claim is made.

Default minima: 100 impressions or 30 sessions in each compared window; significant relative count change 20%, absolute rate change .02 (two percentage points), average position change 2. Configure thresholds in the existing panel. Monitoring applies an additional minimum-impression policy to the accepted analyzer: below threshold it retains measurements but issues measurement recommendations and suppresses metadata drafts. Manual analysis semantics remain unchanged. Strict proposal validation, unknown Shopify baselines, fixture exclusion and review-only approval remain intact.

## Verification and production gates

See the [implementation report](../../../itmart24_seo_audit/ai-growth-engine-02c/IMPLEMENTATION_REPORT.md), [fingerprints](../../../itmart24_seo_audit/ai-growth-engine-02c/SOURCE_FINGERPRINTS.json) and [independent verification handoff](../../../itmart24_seo_audit/ai-growth-engine-02c/OPENCODE_INDEPENDENT_VERIFICATION_HANDOFF.md) for final actual counts and bounded evidence.

Remaining production requirements: focused OpenCode verification and owner acceptance, approved database schema extension and runtime role/backup/capacity review, separately authorized deployment and worker supervision, explicit schedule/live provider authorization, approved credentials/environment, operational clock/alerts and runtime checks under a separately authorized provider budget. No production readiness or activation is declared. Existing 02B state-hydration/short global-write-lock capacity limits remain; no throughput SLA is claimed.
