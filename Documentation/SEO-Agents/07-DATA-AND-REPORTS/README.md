# Saved data, reports and evidence authority

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; historical report dates remain separate.

Evidence: Inspected local implementation, manifests and historical receipts; no fresh SEO collection. Related phases: Phase 1-3D.2 as cited. Limitations: source, model, upload and hosted behavior are different evidence layers. Examples are not execution authorization.

## Level 1 - Find the saved answer first

The audit workspace is the project's evidence library. Use a report that already answers the question before asking tools to collect everything again. A report can be accurate for its old dates and still be unsuitable for today's question.

## Level 2 - Main locations

| Location | Contents | Use |
|---|---|---|
| audit root reports/baselines/opportunities | Phase 1 search/GA/Bing analysis and keyword/backlog workbooks | Historical baseline and opportunity shortlist |
| root raw-data/evidence | Sanitized source datasets/manifests | Exact parameters, row coverage, retrieval time |
| phase-2 | Historical decline/source/indexation/analytics/UI/content specifications | Existing39-item backlog and proposed17-event contract |
| phase-3a | Offline fixtures/mocks/regression matrices and integrity | Accepted151 non-browser checks; browser gate blocked |
| phase-3b1..3b4b | Scoped source corrections and rollback evidence | Do not reimplement completed work |
| phase-3c1 | Historical release planning | Later owner deployment authorization superseded held release choices |
| phase-3c2 | Full theme deployment and syntax fix receipts | Failed and successful attempts remain separate |
| phase-3d1 | Commercial JSON-LD implementation | Business rules/data contracts/focused tests |
| phase-3d2 | Candidate attempts and direct-live deployment | Latest direct-live receipt supersedes earlier blocked candidate state |
| technical_seo_mcp/output | Catalogue/crawl DB/reports | Accepted representative stored crawl, not fresh sitewide coverage |
| google_performance/reports and data | PSI/CrUX evidence/cache/baselines | Preserve lab/field distinctions |
| playwright_mcp evidence/output | Historical DOM/screenshots/security diagnostics | Not current all-device acceptance |

REPORT_CATALOG.json indexes selected human reports, workbooks, receipts, regression results, patches and manifest-listed datasets without copying their records. Each entry records actual path, purpose/category, date provenance, reporting period where established, source, coverage, limits, supersession uncertainty and recommended use. Null dates/source mean not established; filesystem mtime is separately identified and never silently substituted for observation time. The catalog does not enumerate all uploaded assets/screenshots.

Practical search examples (read-only; not provider calls):

```powershell
rg --files "D:\IT MART24\System_Programs\itmart24_seo_audit" -g '*REPORT*' -g '*RECEIPT*' -g '*MANIFEST*'
rg -n 'TECH-002|TECH-004|TECH-006|P2-SRC-001' "D:\IT MART24\System_Programs\itmart24_seo_audit" -g '*.md'
```

Do not dump entire raw analytics files into chat. Filter locally, retain source IDs/row counts and sanitize identifiers. Hash preservation proves a file was unchanged, not that its historical interpretation is correct.

## Level 3 - Data-source authority matrix

| Question | Authoritative source | Wrong substitute |
|---|---|---|
| Google impressions/clicks/queries | GSC Search Analytics | External traffic estimates or GA4 sessions |
| Google stored indexing/canonical | URL Inspection indexed state | Browser screenshot or missing analytics row |
| Current live crawlability | Authorized complete robots/HTML and applicable policy | One isolated Disallow line or guessed Liquid output |
| Website visits/events | GA4 with correct stream/host scope | GSC clicks or internal CLICK aggregates |
| Visitor friction | Clarity where actual delivery/access established | Source tag presence alone |
| Historical rendered metadata | Stored crawler/HTML evidence | Current Admin fields assumed historical |
| Current implementation | Actual source/dirty state | Old line numbers or an unapplied proposed patch |
| Uploaded production files | Dated Shopify readback hashes | Local HEAD or zero CLI exit alone |
| Actual hosted markup | Genuine hosted HTML/DOM | Preview challenge response or byte-identical readback |
| Verified payment/revenue | Reliable server/payment/partner records | Thank-you path, purchase-named event or affiliate click |
| Bing observations | Bing Webmaster | Google definitions/positions |
| Lab/field performance | Lighthouse/PSI versus CrUX respective reports | One score as lasting field experience |

Preserve manifests and historical source workbooks. Missing Search Console rows are not measured zeros/deindexing. Sampling, privacy, timezone, freshness and returned scope travel with conclusions. Existing SQLite examples were validated against source DDL in memory, not old job rows; use the typed query interface first.

## Report catalog

The full machine catalog is linked below. This compact view lists reports and workbooks; raw datasets remain separately indexed with source parameters in JSON.

| Artifact | Phase | Date provenance / period |
|---|---|---|
| [README.md](<../../../../bing_webmaster_mcp/README.md>) | tool-verification | Not established in catalog; read report/manifest (mtime not observation); None |
| [README.md](<../../../../itmart24_seo_audit/README.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [evidence/historical/FIRST_PILOT_ACCEPTANCE_REPORT.md](<../../../../itmart24_seo_audit/evidence/historical/FIRST_PILOT_ACCEPTANCE_REPORT.md>) | phase-1 | 2026-12-06T05:56:22.562000+00:00; None |
| [evidence/historical/HISTORICAL_SEO_AUDIT_2026-11-26.html](<../../../../itmart24_seo_audit/evidence/historical/HISTORICAL_SEO_AUDIT_2026-11-26.html>) | phase-1 | 2026-12-06T05:56:22.562000+00:00; None |
| [evidence/historical/HISTORICAL_UX_FINDINGS_2026-10-23.md](<../../../../itmart24_seo_audit/evidence/historical/HISTORICAL_UX_FINDINGS_2026-10-23.md>) | phase-1 | 2026-12-06T05:56:22.562000+00:00; None |
| [evidence/historical/SECOND_PILOT_ACCEPTANCE_REPORT.md](<../../../../itmart24_seo_audit/evidence/historical/SECOND_PILOT_ACCEPTANCE_REPORT.md>) | phase-1 | 2026-12-06T05:56:22.562000+00:00; None |
| [implementation-roadmap/PHASE_2_SCOPE.md](<../../../../itmart24_seo_audit/implementation-roadmap/PHASE_2_SCOPE.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [opportunities/SCORING_METHODOLOGY.md](<../../../../itmart24_seo_audit/opportunities/SCORING_METHODOLOGY.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/01_PHASE_2_EXECUTIVE_REPORT.md](<../../../../itmart24_seo_audit/phase-2/01_PHASE_2_EXECUTIVE_REPORT.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/02_MAY_VISIBILITY_DECLINE_INVESTIGATION.md](<../../../../itmart24_seo_audit/phase-2/02_MAY_VISIBILITY_DECLINE_INVESTIGATION.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); Current docs and historical incidentdates |
| [phase-2/03_HISTORICAL_DEPLOYMENT_TIMELINE.xlsx](<../../../../itmart24_seo_audit/phase-2/03_HISTORICAL_DEPLOYMENT_TIMELINE.xlsx>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/04_INDEXATION_CANONICAL_AND_ROBOTS_AUDIT.md](<../../../../itmart24_seo_audit/phase-2/04_INDEXATION_CANONICAL_AND_ROBOTS_AUDIT.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/05_STRUCTURED_DATA_AND_METADATA_AUDIT.md](<../../../../itmart24_seo_audit/phase-2/05_STRUCTURED_DATA_AND_METADATA_AUDIT.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md](<../../../../itmart24_seo_audit/phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx](<../../../../itmart24_seo_audit/phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/08_TRAFFIC_QUALITY_INVESTIGATION.md](<../../../../itmart24_seo_audit/phase-2/08_TRAFFIC_QUALITY_INVESTIGATION.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/09_MOBILE_AND_DESKTOP_PERFORMANCE_REPORT.md](<../../../../itmart24_seo_audit/phase-2/09_MOBILE_AND_DESKTOP_PERFORMANCE_REPORT.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/10_UI_UX_AND_ACCESSIBILITY_AUDIT.html](<../../../../itmart24_seo_audit/phase-2/10_UI_UX_AND_ACCESSIBILITY_AUDIT.html>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/11_KEYWORD_AND_COMPETITOR_INTELLIGENCE.md](<../../../../itmart24_seo_audit/phase-2/11_KEYWORD_AND_COMPETITOR_INTELLIGENCE.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/12_PRIORITY_PAGE_CONTENT_BRIEFS.md](<../../../../itmart24_seo_audit/phase-2/12_PRIORITY_PAGE_CONTENT_BRIEFS.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx](<../../../../itmart24_seo_audit/phase-2/13_UPDATED_PRIORITIZED_BACKLOG.xlsx>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/14_IMPLEMENTATION_ROADMAP.md](<../../../../itmart24_seo_audit/phase-2/14_IMPLEMENTATION_ROADMAP.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/15_OWNER_ACTIONS_AND_EVIDENCE_GAPS.md](<../../../../itmart24_seo_audit/phase-2/15_OWNER_ACTIONS_AND_EVIDENCE_GAPS.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/PHASE_2_ACCEPTANCE_REPORT.md](<../../../../itmart24_seo_audit/phase-2/PHASE_2_ACCEPTANCE_REPORT.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/README.md](<../../../../itmart24_seo_audit/phase-2/README.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-2/specifications/DIAGNOSTIC_TRAFFIC_AND_STAGING.md](<../../../../itmart24_seo_audit/phase-2/specifications/DIAGNOSTIC_TRAFFIC_AND_STAGING.md>) | phase-2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/01_PHASE_3A_EXECUTIVE_REPORT.md](<../../../../itmart24_seo_audit/phase-3a/01_PHASE_3A_EXECUTIVE_REPORT.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/03_ISOLATION_ARCHITECTURE.md](<../../../../itmart24_seo_audit/phase-3a/03_ISOLATION_ARCHITECTURE.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/04_NETWORK_CONTAINMENT_REPORT.md](<../../../../itmart24_seo_audit/phase-3a/04_NETWORK_CONTAINMENT_REPORT.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/05_TEST_FIXTURE_INVENTORY.md](<../../../../itmart24_seo_audit/phase-3a/05_TEST_FIXTURE_INVENTORY.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/06_TECHNICAL_SEO_REGRESSION_MATRIX.xlsx](<../../../../itmart24_seo_audit/phase-3a/06_TECHNICAL_SEO_REGRESSION_MATRIX.xlsx>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/07_COMMERCIAL_ANALYTICS_REGRESSION_MATRIX.xlsx](<../../../../itmart24_seo_audit/phase-3a/07_COMMERCIAL_ANALYTICS_REGRESSION_MATRIX.xlsx>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/08_UI_UX_AND_ACCESSIBILITY_REGRESSION_MATRIX.xlsx](<../../../../itmart24_seo_audit/phase-3a/08_UI_UX_AND_ACCESSIBILITY_REGRESSION_MATRIX.xlsx>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/10_IMPLEMENTATION_READINESS_MATRIX.xlsx](<../../../../itmart24_seo_audit/phase-3a/10_IMPLEMENTATION_READINESS_MATRIX.xlsx>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/11_OWNER_EVIDENCE_COLLECTION_GUIDE.md](<../../../../itmart24_seo_audit/phase-3a/11_OWNER_EVIDENCE_COLLECTION_GUIDE.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/12_PROPOSED_FIRST_IMPLEMENTATION_BATCH.md](<../../../../itmart24_seo_audit/phase-3a/12_PROPOSED_FIRST_IMPLEMENTATION_BATCH.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/PHASE_3A_ACCEPTANCE_REPORT.md](<../../../../itmart24_seo_audit/phase-3a/PHASE_3A_ACCEPTANCE_REPORT.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/README.md](<../../../../itmart24_seo_audit/phase-3a/README.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/screenshots/README.md](<../../../../itmart24_seo_audit/phase-3a/screenshots/README.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/specifications/EXECUTION_SCOPE_REVIEW.md](<../../../../itmart24_seo_audit/phase-3a/specifications/EXECUTION_SCOPE_REVIEW.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3a/specifications/INDEPENDENT_REVIEW_CHECKLIST.md](<../../../../itmart24_seo_audit/phase-3a/specifications/INDEPENDENT_REVIEW_CHECKLIST.md>) | phase-3a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b1/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3b1/IMPLEMENTATION_REPORT.md>) | phase-3b1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b1/RELEASE_GATE_STATUS.md](<../../../../itmart24_seo_audit/phase-3b1/RELEASE_GATE_STATUS.md>) | phase-3b1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b2/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3b2/IMPLEMENTATION_REPORT.md>) | phase-3b2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b2/RELEASE_GATE_STATUS.md](<../../../../itmart24_seo_audit/phase-3b2/RELEASE_GATE_STATUS.md>) | phase-3b2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b3/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3b3/IMPLEMENTATION_REPORT.md>) | phase-3b3 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b3/LIQUID_COMPATIBILITY_EVIDENCE.md](<../../../../itmart24_seo_audit/phase-3b3/LIQUID_COMPATIBILITY_EVIDENCE.md>) | phase-3b3 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b3/RELEASE_GATE_STATUS.md](<../../../../itmart24_seo_audit/phase-3b3/RELEASE_GATE_STATUS.md>) | phase-3b3 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3b4/IMPLEMENTATION_REPORT.md>) | phase-3b4 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4/METADATA_BEFORE_AFTER_EXAMPLES.md](<../../../../itmart24_seo_audit/phase-3b4/METADATA_BEFORE_AFTER_EXAMPLES.md>) | phase-3b4 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4/METADATA_SOURCE_AND_COMPATIBILITY_EVIDENCE.md](<../../../../itmart24_seo_audit/phase-3b4/METADATA_SOURCE_AND_COMPATIBILITY_EVIDENCE.md>) | phase-3b4 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4/RELEASE_GATE_STATUS.md](<../../../../itmart24_seo_audit/phase-3b4/RELEASE_GATE_STATUS.md>) | phase-3b4 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4a/METADATA_EVIDENCE_REQUEST.md](<../../../../itmart24_seo_audit/phase-3b4a/METADATA_EVIDENCE_REQUEST.md>) | phase-3b4a | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4b/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3b4b/IMPLEMENTATION_REPORT.md>) | phase-3b4b | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4b/METADATA_BEFORE_AFTER_EXAMPLES.md](<../../../../itmart24_seo_audit/phase-3b4b/METADATA_BEFORE_AFTER_EXAMPLES.md>) | phase-3b4b | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4b/OWNER_METADATA_EVIDENCE.md](<../../../../itmart24_seo_audit/phase-3b4b/OWNER_METADATA_EVIDENCE.md>) | phase-3b4b | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3b4b/RELEASE_GATE_STATUS.md](<../../../../itmart24_seo_audit/phase-3b4b/RELEASE_GATE_STATUS.md>) | phase-3b4b | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c1/CONSOLIDATED_RELEASE_READINESS.md](<../../../../itmart24_seo_audit/phase-3c1/CONSOLIDATED_RELEASE_READINESS.md>) | phase-3c1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c1/HOSTED_VALIDATION_MATRIX.md](<../../../../itmart24_seo_audit/phase-3c1/HOSTED_VALIDATION_MATRIX.md>) | phase-3c1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c1/OWNER_NEXT_ACTION.md](<../../../../itmart24_seo_audit/phase-3c1/OWNER_NEXT_ACTION.md>) | phase-3c1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c1/RELEASE_AND_ROLLBACK_PLAN.md](<../../../../itmart24_seo_audit/phase-3c1/RELEASE_AND_ROLLBACK_PLAN.md>) | phase-3c1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/DEPLOYMENT_REPORT.md](<../../../../itmart24_seo_audit/phase-3c2/DEPLOYMENT_REPORT.md>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/resume-2026-12-07/CRITICAL_HOME_BODY.html](<../../../../itmart24_seo_audit/phase-3c2/resume-2026-12-07/CRITICAL_HOME_BODY.html>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/resume-2026-12-07/EXECUTION_REPORT.md](<../../../../itmart24_seo_audit/phase-3c2/resume-2026-12-07/EXECUTION_REPORT.md>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/resume-2026-12-07/WHP_RETRY_BODY.html](<../../../../itmart24_seo_audit/phase-3c2/resume-2026-12-07/WHP_RETRY_BODY.html>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/resume-2026-12-07/_search_q_wordpress_type_product_643f70da.head-fragment.html](<../../../../itmart24_seo_audit/phase-3c2/resume-2026-12-07/_search_q_wordpress_type_product_643f70da.head-fragment.html>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3c2/resume-2026-12-07/home.head-fragment.html](<../../../../itmart24_seo_audit/phase-3c2/resume-2026-12-07/home.head-fragment.html>) | phase-3c2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d1/IMPLEMENTATION_REPORT.md](<../../../../itmart24_seo_audit/phase-3d1/IMPLEMENTATION_REPORT.md>) | phase-3d1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d1/SCHEMA_BEFORE_AFTER_EXAMPLES.md](<../../../../itmart24_seo_audit/phase-3d1/SCHEMA_BEFORE_AFTER_EXAMPLES.md>) | phase-3d1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/EXECUTION_REPORT.md](<../../../../itmart24_seo_audit/phase-3d2/EXECUTION_REPORT.md>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/PREVIEW_WHP.html](<../../../../itmart24_seo_audit/phase-3d2/PREVIEW_WHP.html>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/PREVIEW_WHP_RETRY.html](<../../../../itmart24_seo_audit/phase-3d2/PREVIEW_WHP_RETRY.html>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/direct-live-2026-12-07/EXECUTION_REPORT.md](<../../../../itmart24_seo_audit/phase-3d2/direct-live-2026-12-07/EXECUTION_REPORT.md>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/direct-live-2026-12-07/HOME.html](<../../../../itmart24_seo_audit/phase-3d2/direct-live-2026-12-07/HOME.html>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [phase-3d2/direct-live-2026-12-07/WHP.html](<../../../../itmart24_seo_audit/phase-3d2/direct-live-2026-12-07/WHP.html>) | phase-3d2 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/01_EXECUTIVE_BASELINE_REPORT.md](<../../../../itmart24_seo_audit/reports/01_EXECUTIVE_BASELINE_REPORT.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/02_SEARCH_VISIBILITY_ANALYSIS.md](<../../../../itmart24_seo_audit/reports/02_SEARCH_VISIBILITY_ANALYSIS.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/03_TRAFFIC_AND_ENGAGEMENT_ANALYSIS.md](<../../../../itmart24_seo_audit/reports/03_TRAFFIC_AND_ENGAGEMENT_ANALYSIS.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/04_KEYWORD_OPPORTUNITIES.xlsx](<../../../../itmart24_seo_audit/reports/04_KEYWORD_OPPORTUNITIES.xlsx>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/05_MEASUREMENT_GAPS.md](<../../../../itmart24_seo_audit/reports/05_MEASUREMENT_GAPS.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/06_PRIORITIZED_AUDIT_BACKLOG.xlsx](<../../../../itmart24_seo_audit/reports/06_PRIORITIZED_AUDIT_BACKLOG.xlsx>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/07_EXISTING_TECHNICAL_EVIDENCE.md](<../../../../itmart24_seo_audit/reports/07_EXISTING_TECHNICAL_EVIDENCE.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [reports/08_CROSS_PLATFORM_RECONCILIATION.md](<../../../../itmart24_seo_audit/reports/08_CROSS_PLATFORM_RECONCILIATION.md>) | phase-1 | Not established in catalog; read report/manifest (mtime not observation); None |
| [completion-report.md](<../../../../shopify_theme/docs/reports/clarity-preview/completion-report.md>) | tool-verification | Not established in catalog; read report/manifest (mtime not observation); None |
| [SECOND_PILOT_ACCEPTANCE_REPORT.md](<../../../../technical_seo_mcp/SECOND_PILOT_ACCEPTANCE_REPORT.md>) | tool-verification | Not established in catalog; read report/manifest (mtime not observation); None |

[Full machine report/dataset catalog](<REPORT_CATALOG.json>) | [Dated baseline table](<HISTORICAL-BASELINES.md>) | [Safe crawl/SQLite reuse](<../04-CUSTOM-SEO-TOOLS/TECHNICAL-SEO-ARCHITECTURE.md>)
