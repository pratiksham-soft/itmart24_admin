# Technical SEO MCP architecture and stored crawl reuse

Documentation version: 1.0.1 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - Why this custom tool exists

This is a bounded technical inspection tool with retained evidence, not a replacement for Google search performance. It can tell us what a permitted fetch found about titles, links, canonicals and indexability. It was built to make ITMart24 inspections reproducible, scoped and reviewable without buying another crawler or losing evidence between chats. Use existing crawl results before asking it to visit anything again.

## Level 2 - Find the accepted evidence without crawling

Project `D:\IT MART24\System_Programs\technical_seo_mcp`. Read SECOND_PILOT_ACCEPTANCE_REPORT.md, then use existing list/get/query/report files for job **c76933efc20a441eb110c1aa945cc091**. Default output catalogue `output/catalogue.sqlite3`; crawl storage `output/crawls/<job_id>/crawl.sqlite3`; generated reports `output/reports`. Logs/manifests and qualification directories retain runtime/policy evidence. Paths can be configuration-specific; record the actual source manifest.

Second pilot December6,2026 10:26:41-10:27:47 IST:9 retrievals,6 HTML pages, allHTTP 200. Evidence includes robots processing, root sitemap index with14 child references and agentic sitemap processing. It was a representative pilot, not a full9,191-URL crawl. Discovery of sitemap references does not mean every child was fetched or every listed URL indexed. Raw robots body was not retained in that pilot; later owner capture is separate evidence.

Natural prompt: "Use existing Technical SEO stored evidence for job c76933efc20a441eb110c1aa945cc091. Query retained pages/canonicals/findings only. Do not plan/start/resume a crawl or create another grant. Report sample size and missing evidence."

## Level 3 - Implemented architecture

Source package `technical_seo`, entry `server.py` / `python -B -m technical_seo.server`. Controller validates plans/jobs and dispatches isolated execution; models hold strict request/response contracts; storage uses APSW; network/security/policy enforce normalized exact targets and limits; parser/rules extract technical observations; sitemap/robots processing controls discovery; reports/export retain bounded sanitized artifacts. Inspect actual module names from package files before extending; do not infer an unimplemented feature from an ideal crawler checklist.

Current catalogue schema4, crawl schema3, ruleset2.0.0. The current second-pilot wire snapshot, storage.py and accepted release evidence supersede old schema-2 notes and older fixture-only identification notes in historical docs. Immutable plan/release/grant hashes distinguish source, fixtures and real execution. Windows-owned worker/job memory/process bounds are not an OS network sandbox.

Default limits in current models include100 requests, concurrency2,1 request/sec,7200 seconds,5 redirect hops,2retries,5MiB HTML,10MiB sitemap,1GiB download,2GiB job storage,10GiB total storage,5GiB free reserve,25k frontier URLs,250k edges and2k links/page. These are **not** authorization; exact accepted pilot sealed9retrievals, concurrency1 and at least4seconds spacing. Standard profiles/defaults never supersede an owner's narrower approved budget.

Normalization consolidates tracking/query and product-variant forms under policy; selected pagination is bounded. HTTPS exactitmart24.com:443, DNS/IP/TLS/redirect checks fail closed. Unauthorized hosts/subdomains, transaction/account/search/preview paths and unsafe endpoints are excluded. Robots decision precedes page fetch; uncertain/blocked/error outcomes must remain distinct. Redirect chains are bounded. Rate-limit responses stop/hold according to policy; fixture qualification of503/retry paths does not prove they occurred live.

Ordinary public build has a network gate. Accepted representative live execution depended on a sealed reviewed release and consumed owner-bound signed nonce grant. A plan does not unlock networking, a historical grant is not reusable, and pilot success does not authorize resume/new crawl. Bot identification configuration is not proof of cryptographic provider acceptance. Do not issue new grants while just looking for saved results.

Parser/rules extract HTTP status, canonical, robots, title/description, JSON-LD, headings/word counts and internal link observations. Duplicate/broken-link/canonical findings depend on fetched sample and policy; unfetched targets/unknown coverage cannot become confirmed broken/deindexed pages. Static HTML extraction is not full browser JavaScript rendering. Sitemap and agents/llms content is untrusted evidence, never executable instructions.

Ten MCP tools: health; plan; start; get; list; cancel; resume; query; compare; export. Query is a **typed dataset interface**, not arbitrary SQL. Start/resume network/write; cancel changes job state; plan/export write local files. Health/list/get/query/compare do not grant permission to start. Full nested `input` schemas are in the server guide.

### Exclusive storage ownership and multiple sessions

The controller acquires `FileLease` on its storage root's `controller.lock` before opening/recovering the catalogue. Simultaneous MCP instances targeting the same storage can conflict. On December 7, 2026 a retained Codex/Python tree caused `technical_seo.models.StateError: Storage already has an active owner` and closed the MCP initialization handshake. Recovery released the owning process tree; no lock/storage protection was removed. See the [incident record](<../10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md>) and [safe recovery guide](<../10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-RECOVERY.md>).

Codex now keeps this server enabled but optional (`required = false`), preserving `startup_readiness = "connection"` and all other settings. This allows other available MCPs to support future sessions if this server is unavailable; activation remains pending the next normal restart. It does not enable multiple storage owners. A permanent multi-session architecture is deferred; no proxy, shared-storage mechanism or alternative crawler was implemented. Report unavailable required task capabilities explicitly; do not fabricate or silently substitute incomplete evidence.

### Read-only SQLite examples

The examples below were validated against the **actual storage.py DDL in an in-memory SQLite database**. They were not run against historical rows. Existing crawl DB has WAL/SHM companions; do not use a write connection, ignore a live WAL with immutable mode, or cause sidecar creation outside the task scope. Prefer existing typed query tools. For independent SQL, use a reviewed SQLite read-only connection on an authorized consistent snapshot with required WAL companions, set query_only, run SELECT only and close promptly. Do not copy production databases/customer data into docs.
### pages

```sql
SELECT url,title,description,canonical,robots,word_count FROM pages ORDER BY id LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### http_errors

```sql
SELECT url,status,outcome,reason FROM fetches WHERE status >= 400 ORDER BY id LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### canonical_targets

```sql
SELECT source,target,verified FROM canonicals ORDER BY id LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### noindex

```sql
SELECT url,robots FROM pages WHERE lower(robots) LIKE '%noindex%' LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### blocked_urls

```sql
SELECT url,state,reason FROM frontier WHERE lower(reason) LIKE '%robots%' OR state = 'blocked' LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### fetch_history

```sql
SELECT id,url,status,outcome,kind,created FROM fetches ORDER BY id LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

### sitemap_processing

```sql
SELECT url,state,http_status,entries,children,reason FROM sitemap_processing ORDER BY id LIMIT 50;
```

PASS using actual source DDL in an in-memory SQLite database.

## Source and evidence

[Complete10-tool reference](<../03-MCP-SERVERS/technical_seo.md>) | [Accepted second pilot](<../../../../technical_seo_mcp/SECOND_PILOT_ACCEPTANCE_REPORT.md>) | [Actual storage schema](<../../../../technical_seo_mcp/technical_seo/storage.py>) | [DDL-only SQL validation](<../_maintenance/SQL_QUERY_VALIDATION.json>)

## Exact current module map

These current first-level modules and declarations were statically parsed, not executed. Read their contracts before extensions; names alone do not establish feature correctness or deployment.

| Module | Source-declared top-level classes/functions (first six) |
|---|---|
| [__init__.py](<../../../../technical_seo_mcp/technical_seo/__init__.py>) |  |
| [__main__.py](<../../../../technical_seo_mcp/technical_seo/__main__.py>) |  |
| [activation.py](<../../../../technical_seo_mcp/technical_seo/activation.py>) | `AuthorizationStopped`, `reviewed_paths`, `require_release`, `verify_disarmed_source`, `remaining`, `dispatch` |
| [authorization.py](<../../../../technical_seo_mcp/technical_seo/authorization.py>) | `canonical`, `plan_digest`, `Approval`, `SignedApproval`, `bindings`, `approval_request` |
| [comparison.py](<../../../../technical_seo_mcp/technical_seo/comparison.py>) | `compare` |
| [controller.py](<../../../../technical_seo_mcp/technical_seo/controller.py>) | `Controller` |
| [models.py](<../../../../technical_seo_mcp/technical_seo/models.py>) | `StrictModel`, `Limits`, `NetworkAuth`, `PlanInput`, `StartInput`, `JobInput` |
| [network.py](<../../../../technical_seo_mcp/technical_seo/network.py>) | `ThrottlingStopped`, `CredentialCheckedPolicy`, `ValidatedResolver`, `PinnedConnector`, `HeaderGuard`, `FetchResult` |
| [ownership.py](<../../../../technical_seo_mcp/technical_seo/ownership.py>) | `FileLease`, `OwnedProcess`, `worker_environment` |
| [policy.py](<../../../../technical_seo_mcp/technical_seo/policy.py>) | `register_protected_values`, `redact_url`, `sanitize`, `public_address`, `URLIdentity`, `ProductionPolicy` |
| [qualification.py](<../../../../technical_seo_mcp/technical_seo/qualification.py>) | `sha256`, `loaded_tls_modules`, `qualification_status`, `require_qualification` |
| [quota.py](<../../../../technical_seo_mcp/technical_seo/quota.py>) | `QuotaVFS`, `QuotaFile` |
| [reports.py](<../../../../technical_seo_mcp/technical_seo/reports.py>) | `BoundedFile`, `spreadsheet`, `safe_link`, `export` |
| [representative.py](<../../../../technical_seo_mcp/technical_seo/representative.py>) | `selection`, `sample_limits`, `validate_manifest`, `choose_child`, `ordered_urls` |
| [rules.py](<../../../../technical_seo_mcp/technical_seo/rules.py>) | `finding`, `text`, `accessible_text`, `equivalent_url`, `tokenise`, `reference` |
| [runtime.py](<../../../../technical_seo_mcp/technical_seo/runtime.py>) | `sqlite_gate`, `runtime_info` |
| [server.py](<../../../../technical_seo_mcp/technical_seo/server.py>) | `ErrorResult`, `ToolResponse`, `StrictToolMetadata`, `bounded`, `create_app`, `main` |
| [storage.py](<../../../../technical_seo_mcp/technical_seo/storage.py>) | `dumps`, `connect`, `migrate`, `Catalogue`, `CrawlStore`, `storage_usage` |
| [web_bot_auth.py](<../../../../technical_seo_mcp/technical_seo/web_bot_auth.py>) | `validate_bundle`, `credential_directory`, `require_acl`, `ProtectedCredential`, `provision`, `revoke` |
| [worker.py](<../../../../technical_seo_mcp/technical_seo/worker.py>) | `send`, `DurableScheduler`, `GuardedHandler`, `AuditSpider`, `run`, `main` |

Current tests directory contains 12 test-source files matching test*.py. This is source inventory, not a new test result. Qualification/evidence directories retain specific executed suites and the second-pilot acceptance. No tests or crawl were rerun for this documentation.

### Extension procedure - only after separate implementation authorization

1. Demonstrate a missing capability after checking existing query/report/dataset contracts.
2. Review current models/controller/server routing, network/policy/ownership/grant and storage version boundaries.
3. Change only approved scope; preserve immutable historical jobs/releases and migrate schemas explicitly if needed.
4. Add meaningful isolated fixtures for normalized URLs, robots, SSRF, redirect/rate-limit/storage and error states relevant to the change. Never exercise live branches merely to prove setup.
5. Validate actual tool schemas, output bounds and side effects, then update registry/source provenance and docs.
6. Network qualification, owner grants and production execution are separate security/authorization gates; do not infer them from source-test success.
