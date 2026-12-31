# Growth Engine persistence — 02B

## PRODUCTION-01 active monitoring — 2026-12-31

Documentation version: 2.11.0 | Updated/verified: 2026-12-31 Asia/Kolkata; provider receipt timestamps retain UTC.

Current Growth Engine status — 2026-12-31 (PRODUCTION-01): owner-pushed dc98d16e755a5275c081c6381aa69dfb02bec17b deployed through the existing authorized VPS script after one GitHub rerun remained unallocated and was cancelled. All 63 source fingerprints and backend/frontend deployment checks passed. PostgreSQL additive schema/readback complete; 33/33 cohort identities reconciled. One genuine deployed monitoring run succeeded: GSC 3, GA4 2 successful tool attempts; 2 evidence records, 33 measurement gaps, no proposals. Daily 09:00 Asia/Kolkata/28-day monitoring enabled, maxAttempts=1, limits GSC13/13 and GA4 6/6; supervised worker online/boot-saved. Next due 2026-12-31 09:00 IST; first natural run unobserved. Paid AI/generation/scheduled generation disabled; requests/USD allowances zero; exact profile expiry 2027-01-06 00:00 UTC unchanged. No publication/indexing/product mutations. Owner final production acceptance not claimed.

Evidence: [production activation report](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [current checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/RESUME_CHECKPOINT.json), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier status entries below are preserved historical checkpoints; use the current activation report for deployed state.

## PRODUCTION-01 historical predeployment checkpoint — 2026-12-30

Current Growth Engine status — 2026-12-30 (PRODUCTION-01): 02D-IV-01 independently PASS (107/107, zero skips; 34/34 source and all preservation checks), owner accepts bounded 01–02D technical milestones. Production preflight/backup and disabled startup guards completed; 63-file release reconciled (57 Growth Engine + six existing production preservation files), focused recovery 67/67 and final backend/frontend type checks/builds 4/4 PASS. Owner will manually commit/push main. Growth Engine NOT deployed; schema/import/live monitoring/worker/schedule NOT activated; first-run GSC/GA4/AI attempts zero. Await owner SHA + successful GitHub Actions result, then resume actual deployment verification and bounded activation. AI/paid generation stays disabled; exact expiry 2027-01-06 00:00 UTC. Policy v2.5.0, unrelated work and historical backlog remain unchanged.

Evidence: [production checkpoint](../../../itmart24_seo_audit/ai-growth-engine-production-01/PRODUCTION_ACTIVATION_REPORT.md), [final owner release handoff](../../../itmart24_seo_audit/ai-growth-engine-production-01/FINAL_OWNER_RELEASE_HANDOFF.md), [02D independent PASS](../../../itmart24_seo_audit/ai-growth-engine-02d-iv-01/INDEPENDENT_VERIFICATION_REPORT.md).

Earlier dated status entries below are historical and superseded for current Growth Engine deployment status.

**Current Growth Engine status — 2026-12-30 (02C):** 02B-IV-01 independently PASS: bounded local PostgreSQL persistence accepted (71/71 tests, zero skips; 45/45 fingerprints matched). Owner-authorized Codex implemented 02C locally: durable daily/weekly SEO monitoring, explicit disabled-by-default live/worker gates, PostgreSQL occurrence/attempt/budget coordination, fenced atomic commits, bounded recovery, conservative source-specific comparisons and controls within the existing SEO screen. **89/89 combined regressions PASS, zero skips; backend/frontend type checks and builds PASS.** 02C independent OpenCode verification, owner acceptance, production readiness and activation remain pending. Zero live provider requests, paid AI, indexing, publication, production database access or deployment. Permanent Working Policy v2.5.0 and all prior milestones/backlog identities remain unchanged.

Current operating guide: [MONITORING-02C.md](MONITORING-02C.md). Historical planning and evidence below retain their original scope and observation dates.

Documentation version: 2.7.0 | Updated: 2026-12-30.

**Status:** implemented and locally verified by Codex under explicit owner authorization. Independent OpenCode verification and owner acceptance of 02B remain pending. Not deployed; production readiness is not declared. Permanent Working Policy v2.5.0 is unchanged.

LIVE-02 independently accepted the bounded GSC/GA4 runtime integration. Its genuine artifacts are reused offline in persistence tests. No new live provider retrieval is needed or authorized by 02B.

## Architecture

Use the existing initialized Admin PostgreSQL pool (`analyticsPostgres.service`). Firestore is retained for its existing catalog/editorial ownership; Growth Engine persistence neither reads nor changes those ownership records. No database dependency was added.

Dedicated tables are `ai_growth_meta`, `ai_growth_records`, `ai_growth_relations`, `ai_growth_executions`, `ai_growth_imports`, plus the `ai_growth_record_order` sequence. Existing entity IDs and complete typed payloads live in indexed JSONB entity rows. Configurations, evidence, assignments, jobs, opportunities, snapshots, proposals, status/cache, logs and usage have separate entity kinds; future agents reuse these kinds and agent IDs. This keeps the existing domain/API representation without introducing a separate orchestration platform.

The metadata row is the database-wide transaction lock/revision boundary for state changes. PostgreSQL serializes concurrent writers across processes; uniqueness indexes enforce idempotency, current result scopes, evidence fingerprints and cache identities. Deferred foreign keys on the relationship table prevent committing unresolved internal relationships. `retained:` references are explicitly external retained-file evidence, not database entity IDs.

Normal state operations load a consistent snapshot and commit changes in a short transaction. Successful outputs and supersession commit together. Responses await COMMIT. Failed final writes roll back successful-path data and record a stable failure receipt when the database remains reachable. The previous committed result remains available. If commit acknowledgement itself is lost, the caller receives failure rather than an invented success; retrying the stable request key resolves the committed assignment without duplication.

Provider planning and retrieval use a database lease and **no open transaction during external calls**. The final updater runs against the latest committed state in a new transaction; lease ownership/expiry is checked under a row lock in that same transaction. An expired/replaced owner cannot commit. Default leases expire after one hour for crash recovery; there is no autonomous retry/scheduler. No local mutex is required for database correctness.

The existing synchronous domain functions remain available for controlled JSON tests. Production/API database callers use `persistence.service.ts`; low-level database-mode calls without a context fail closed. PostgreSQL mode never reads/writes JSON as a fallback. `NODE_ENV=production` or `APP_ENV=production` defaults to PostgreSQL and rejects explicit JSON mode. Nonproduction defaults to JSON for backward-compatible controlled local development; `AI_GROWTH_ENGINE_STORAGE=postgres` explicitly selects PostgreSQL.

## Migration and activation

Runtime requests do **not** install schemas or migrate data. The initialized Admin pool and explicit Growth Engine schema are required. Missing/unavailable schema/storage produces 503; there is no automatic fallback or broad lazy Admin initializer.

Run maintenance from `itmart24_admin/backend`, only in the separately approved target environment. The command deliberately does not load dotenv, `app.environment.json`, Firebase or Admin bootstrap. Supply the existing approved `ANALYTICS_PG_*` connection variables through the maintenance environment, including explicit `ANALYTICS_PG_DATABASE`. Do not print credential values. Writes require the exact configured database name as `--confirm-target`.

```powershell
# Source-only validation; no database access.
node -r ts-node/register/transpile-only src/scripts/migrateAiGrowthEngine.ts --validate-only --source "D:\approved-backup\ai-growth-engine-state.json"

# Explicit schema install in an already existing approved Admin database.
node -r ts-node/register/transpile-only src/scripts/migrateAiGrowthEngine.ts --schema --confirm-target YOUR_APPROVED_DATABASE

# Read-only reconciliation against that database.
node -r ts-node/register/transpile-only src/scripts/migrateAiGrowthEngine.ts --source "D:\approved-backup\ai-growth-engine-state.json" --dry-run

# Explicit import, only after dry-run review and target authorization.
node -r ts-node/register/transpile-only src/scripts/migrateAiGrowthEngine.ts --source "D:\approved-backup\ai-growth-engine-state.json" --apply --backup-dir "D:\approved-private-backups\growth-engine" --confirm-target YOUR_APPROVED_DATABASE
```

These examples grant no production permission. No production command above was executed in 02B.

Migration validates source version, entity identities, metadata/timestamps and relationship resolution. Apply creates/verifies a byte-identical SHA-256-named original-state backup before database changes. Existing identical entities are reconciled without duplication; conflicting IDs/payloads fail atomically and require explicit reconciliation, never destructive replacement. A source-hash receipt makes a repeated import a no-op even if later legitimate reviews changed imported records. IDs, timestamps, provenance flags, fixture/genuine history, analytics source metadata and original payloads are preserved. Legacy provenance remains classified/quarantined by the accepted read projection. Unresolved relationship sources are rejected without deleting the original file.

Database history retains old activity/usage even when the JSON domain's bounded arrays omit old rows. Mutable status/config/cache records are updated by identity; evidence and analysis history remain separate records. Exact repeated imports are deduplicated by canonical payload and source/provenance metadata; the accepted observation aggregator still handles overlapping/duplicate exports without double-counting metrics.

## Reviews and preserved boundaries

Proposal responses add optional `reviewRevision` (initial revision 0). The existing review endpoint accepts `expectedRevision`; PostgreSQL reviews require an integer revision (428 when omitted, 409 when stale). The frontend sends the displayed revision. One concurrent reviewer commits; another must reload before saving. JSON callers retain their existing optional-revision behavior.

Approval remains a review decision only. Strict SEO proposal validation, unknown Shopify baseline protection, source-specific periods/timezones, null/zero semantics, fixture exclusion, current/historical classification, GA4 v2/GSC v1 identities and existing role gates remain in force. Canonical task provider configuration reads PostgreSQL in database mode and fails closed if unavailable; a disabled agent is not silently re-enabled from JSON/global defaults.

## Verification and remaining requirements

71/71 combined Growth Engine regressions passed (56 retained + 15 focused 02B tests, no skips), including real isolated PostgreSQL, separate Node processes, a restarted process, reviews, failure injection, migration and offline genuine evidence. Maintenance CLI checks passed. Backend/frontend type checks and builds passed. Builds were redirected under the audit report directory; existing dirty distribution outputs were preserved. Existing Vite/CSS/chunk warnings remain warnings.

The dedicated local test cluster used only `127.0.0.1:55489`; test code verifies its data-directory identity before creating temporary test databases. It does not use application environment credentials or a production database. The cluster is stopped at completion.

Before any production activation: obtain focused independent OpenCode QA and owner acceptance/deployment authorization; verify the approved existing database, role/TLS configuration, backup/restore and capacity; explicitly install schema; review a backed-up source dry run/import; configure database mode; and verify the deployed API in a separately authorized release. None of these production steps is marked complete.

The compatibility adapter hydrates the existing state model and serializes short writes at one metadata row. Large future histories/high write volume may require narrower read queries or lock scopes; no throughput/SLA claim is made. This does not reinstate a process-local single-writer restriction. JSON mode remains single-writer/local only. If the entire database is unreachable, a new failure receipt cannot be durably acknowledged; the request fails and no JSON success is invented.

Evidence: [02B implementation report](../../../itmart24_seo_audit/ai-growth-engine-02b/IMPLEMENTATION_REPORT.md), [OpenCode handoff](../../../itmart24_seo_audit/ai-growth-engine-02b/OPENCODE_INDEPENDENT_VERIFICATION_HANDOFF.md), [LIVE-02 independent acceptance](../../../itmart24_seo_audit/ai-growth-engine-02a-live-02/INDEPENDENT_VERIFICATION_REPORT.md).
