# Organic Traffic Growth Roadmap and held work

Documentation version: 2.5.0 | Updated: 2026-12-13 | Last verified: local evidence inspection 2026-12-13 (previous 2026-12-07); provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - The next useful step

The next approved **engineering** priority (2026-12-13) is **LOCAL-QA-01, the reusable ITMart24 Local QA Environment** (not a new numbered editorial phase). The Phase 4C.3A-3 writer-safety work received bounded LOCAL acceptance and owner approval; the editorial sequence (Phase 4C.3A-4 onward) resumes after LOCAL-QA-01. Phase 4A/4B/4C implementation history remains below.

The owner also approved a **60% business / 40% engineering dual track** on 2026-12-13, superseding the engineering-first priority only. The current **business** priority is the vendor growth and editorial follow-through from the completed VGP-01..VGP-05 pilot (dated section below). Work remains one focused assignment at a time; all safety, security, verification and release gates are unchanged.

## Current roadmap summary (v2.5.0, 2026-12-13)

This dated summary is the current authoritative ordering. It does not relabel Phase 4C as fully complete; remaining IV gates, publication readback, security and deployment qualification are still held.

| Order | Item | Type | Status / routing |
|---|---|---|---|
| Next | **LOCAL-QA-01** Reusable ITMart24 Local QA Environment | Infrastructure (high-risk containment) | Approved priority; NOT started. OpenCode implements offline; Codex independent preflight; separately authorized containment qualification; then B01/B02 owner acceptance. |
| Then | Phase 4C.3A-4 and the remaining editorial IV sequence | Editorial | Held until LOCAL-QA-01 acceptance; 4C is not complete. |
| Held | IV-08 readback / IV-07 success cleanup; IV-06; IV-14/15; IV-10/11/12/13/16; IV-17/18/19 | Editorial correctness | Deferred; publication remains uncertain/guarded. |
| Held | Phase 4C.3B security; Phase 4C.3C coordinated Admin/Vendor deployment qualification; Phase 4C.3D owner release; Phase 4C.4 first controlled RISE-1 publication | Release | No production authorization. |

LOCAL-QA-01 sequence: offline implementation -> independent preflight -> separately authorized containment qualification -> B01/B02 owner acceptance -> return to the editorial sequence. No browser may launch until the Phase3A containment gate is independently accepted and a specific run is authorized. Readiness assessment: `D:\IT MART24\System_Programs\itmart24_seo_audit\phase-4c3a-3-independent-qa\LOCAL_QA_READINESS_ASSESSMENT.md`.

## Dated business-track overlay - vendor growth pilot VGP-01..VGP-05 and owner Google live test, 2026-12-13

This overlay records the completed business-track pilot without replacing the Level 2 sequence or any historical status. All provider observations retain their own dates; source findings are not proof of deployment.

### Confirmed inventory (13 December 2026)

- 7,592 active listings; 22 registered vendors; 19 genuine vendors.
- Excluded internal/test vendors: Samir Rana, Bhu7 tech, Pratiksham Softwares Pvt. Ltd.
- 14 genuine vendor-listed active product records across 11 genuine vendors; 8 remaining genuine vendors have no listings.
- Vendor participation 11/19 ~ 57.89%; vendor-listed share of the catalog 14/7,592 ~ 0.1844%.
- One suspected duplicate pair (two iPad kiosk records: different Firestore/Shopify IDs and handles, same Vantage vendor and destination) is preserved separately; no merge.
- The owner's earlier "approximately 15" remains historical context only.

### Pilot outcomes

| Assignment | Outcome | Bounded actions / preservation |
|---|---|---|
| VGP-01 | Organic baseline from retained evidence. 8 historical URLs, 6 GA4 item identities, zero full joins; no GSC clicks/impressions/query rows established (missing rows are not zeros). Vantage MDM latest90 1 engaged organic landing session; MirrorFly previous90 2 sessions / 1 engaged. | 8 GSC reports of 12 allowed; 7 GA4 reports of 8 allowed + 1 metadata read; 0 paid/SerpApi. |
| VGP-02 | 14/14 records identified; 14 vendor relationships across 11 profiles; consistent stored Shopify/GraphQL IDs, handles and URLs (stored host myshopify.com). 11 vendor websites, 14 sanitized destinations; read-only IAM not established. | 2 bounded read-only Firestore queries (14 products + 11 vendors = 25 docs); 0 mutations; 852 fingerprints unchanged. |
| VGP-03 | Vantage MDM editorial package (60-char title, 141-char meta, 9 FAQs, 5 Pros/4 Cons, 4 comparisons, 5 conditional links, unsent outreach); no invented volumes. Storefront URLs returned HTTP 429; live canonical/title/robots/schema unknown. | 7 public HTTP attempts (3x200 references, 2x429 storefront, 2 sandbox failures); 12 web-research invocations; 871 files unchanged. |
| VGP-04 | 14/14 Google URL Inspections: 1 indexed (Odoo-powered CPQ; last crawl 2026-11-15; ordinary indexing PASS, Product snippet FAIL for offers/review/aggregateRating), 2 discovered-not-indexed (VoiceTestLab, OpenMAIC), 11 unknown. 0 canonical discrepancies; 13 comparisons unavailable. | 14 attempted / 14 successful inspections; 0 retries; 0 provider mutations; 917 files unchanged. |
| VGP-05 | 14/14 custom-domain URLs in sitemap_products_8.xml; 0 absences; robots not the barrier; no accessible product HTML (429 local_rate_limited). No confirmed deployed shared root cause; leading unverified source candidate is the conditional completeness/noindex heuristic (VGP05-C1). | 5 requests (3x200, 2x429); 0 retries; 111 files unchanged; 9 corrections VGP05-C1..C9. |

### Owner-operated Google live test and indexing request

On 2026-12-13 13:02:26 IST the owner ran a Google URL Inspection live test on `https://itmart24.com/products/vantage-mdm-digital-services`: crawl allowed, fetch successful, indexing allowed, user canonical the exact custom-domain URL, 1 valid breadcrumb, 1 invalid Product snippet (offers/review/aggregateRating), detected entity Vantage MDM. Live schema category was "Accounting Software Services", differing from the stored "Digital Services / Business Software & IT Services" (confirmed discrepancy, cause unknown). Live pricing text was "Paid 2.75 monthly"; currency/billing unit unverified. Results were owner-supplied and ChatGPT-reviewed; raw screenshot bytes were not independently captured locally. This confirms eligibility signals for Vantage MDM only; it does not demonstrate a catalog-wide completeness or noindex defect.

The owner then manually submitted **one** Google indexing request for Vantage MDM: "Indexing requested / URL added to a priority crawl queue". Actual indexing is pending with no guarantee and must **not** be resubmitted. This is a separately owner-authorized provider action, not an agent provider mutation.

### Mandatory qualifications

- A disabled price block does not mean price is absent.
- HTTP 429 `local_rate_limited` does not establish the precise restriction origin and is not a Googlebot block finding.
- An automated-client restriction is not evidence that Googlebot is blocked.
- A disproportionate vendor-listing effect is plausible from the heuristic but was not demonstrated.
- 13 non-indexed targets are not 13 noindex products.
- Source-level findings are not verified deployed behavior; missing fields are not negative findings.

### Next business priorities

1. Monitor the single Vantage MDM indexing request; do not repeat or resubmit it.
2. Prepare Odoo-powered CPQ as the next editorial research candidate.
3. Continue live indexability verification for the other vendor products; any further indexing submission requires separate authorization.
4. Continue FRANS, MirrorFly Chat API and Automotive Dealer Management Software editorial preparation; ReWords AI is sixth (provisional).
5. Investigate crawlable internal linking and category accuracy only when separately justified.
6. Obtain Vantage vendor clarification (category, currency/billing unit) without inventing facts.

Highest-value engineering-side growth correction remains **VGP05-C1** (verify, then under separate authorization correct the conditional product completeness/noindex heuristic); no catalog-wide noindex correction is authorized. Read-only IAM, dedicated credentials, deployment, publication and browser execution remain unauthorized.

## Level 2 - Proposed sequence, not completed work

| Phase | Intended outcome | Existing capability to reuse | Status |
|-------|-----------------|------------------------------|--------|
| 4A | Actual search/keyword opportunities | GSC query/page/date reports, Phase 1 workbook | Complete |
| 4B | Product SEO content optimization functionality | Existing editorial domain, research, review/publish and analytics services | Implemented (local, undeployed) |
| 4C | Improve selected existing product content | Verified provider facts and approved editorial changes | Phase 4C.1/4C.2B local implementations are historically complete but undeployed; Phase 4C.3A-3 has only bounded LOCAL acceptance (IV-07 success cleanup BLOCKED pending IV-08); **Phase 4C is not fully complete**; publication pending separate authorization |
| 4D | Useful collection SEO and buying guides | Populated collections and real buyer intent | Pending |
| 4E | SEO-friendly comparisons | Existing comparison components and factual comparisons | Pending |
| 4F | Contextual internal links | Existing URL inventories and crawl/link evidence | Pending |
| 4G | Mobile performance improvement | Existing PSI/CrUX baselines and controlled runtime policy | Pending |
| 4H | Empty collection development | Genuine relevant catalog population, intentionally noindex until eligible | Pending |
| 4I | Vendor pricing and policy synchronization | Existing vendor inputs/sync contract; no invented currency or terms | Pending |
| 4J | Vendor and organic backlink growth | Useful content and genuine relationships, no purchased/spam links | Pending |
| 4K | Automated SEO monitoring and improvement | Existing connectors and retained baseline methodology | Pending |

## Level 3 - Held gates and dependencies

- Product-hosted commercial JSON-LD and app-injected entities remain unverified after Cloudflare HTTP 403; upload integrity is established separately.
- Determine whether challenges affect Googlebot using appropriate authorized owner/provider evidence; do not infer from an automated client alone.
- Vendor plan currency/recurrence and customer-visible refund-policy applicability need authoritative data contracts before numeric offers/policy references can be enabled.
- Theme metadata cases 20/40 retain hexadecimal-reference semantic uncertainty; case 44 remains native LiquidJS compatibility uncertainty. None of the three owner-inspected products showed the failing hexadecimal representation. Do not mark these cases passed.
- Existing incomplete stored Bluehost SEO copy requires editorial decisions and separately authorized record changes; theme fixes do not rewrite Admin data.
- Upstream Admin generator correction remains local/undeployed, with full worker isolation, frozen-lock dependency availability, body-update behavior, changed --force semantics and API persistence gates held. Do not execute it.
- Independent browser execution review and actual sandbox/containment verification remain open. Mobile runtime/performance and current full user-journey acceptance are not established by fixture checks.
- GA4 purchase classification, Customer Events/app-pixel ownership, genuine revenue attribution and cross-domain validation remain incomplete.
- Historical May visibility-loss cause remains unresolved; missing production deployment/catalog execution records cannot be reconstructed from Git commit dates.
- Seller/provider relationship verification, commercial Product/Offer accuracy, catalog content, internal linking, mobile performance and empty-collection development remain distinct workstreams.

All 39 original backlog IDs/classifications/priorities are preserved in the Phase 2 workbook and extracted historical reference. TECH-002 remains original P2. TECH-004 subfinding implementation status does not resolve every TECH-004 or P2-SRC-001 concern. Do not replace the original backlog with this roadmap or silently reprioritize it. A focused future task may update a dated status overlay while retaining history.

## Dated progress overlay — Phase 4A complete, Phase 4B implemented, Phase 4C.1 implemented, 2026-12-07

Phase4A has been executed under explicit owner authorization:27 meaningful opportunities,8 existing pilot URLs and5 purposive controls, using new GSC/GA4 plus reused history. No general technical audit or production action. Historical baseline/backlog records above remain unchanged.

Phase 4B implementation is complete and delivered to Codex for independent verification. The implementation extends the existing editor with reviewed content-only SEO preview/export while preparing page-specific copy. Existing pros/cons research/review/publishing is reusable; broad product sync is unsuitable for metadata-only changes. Reuse native Shopify editing after separate approval if appropriate; no Growth Center prerequisite. All 59 backend tests pass and TypeScript typecheck is clean. Production/product/collection publication is not authorized by this roadmap. No production changes were made.

Phase 4C.1 implementation is complete: current Shopify baselines retrieved for 7 of 8 pilot resources via 4 corrected read-only Admin GraphQL requests (API 2024-01); the 8th resource (AI Code Generator collection) is blocked — all request budget consumed and collection query syntax error on final attempt. Eight owner review packets prepared under phase-4c1/FINAL_EDITORIAL_PROPOSALS/. P4A-01 OVHcloud RISE-1 recommended as earliest publication candidate (metadata only, baseline obtained). P4A-07 Square Invoices requires owner market choice (US-specific). P4A-08 blocked pending collection baseline. Phase 4C.2 publication handoff prepared. No production changes were made.

Phase 4C.2B implementation is complete: durable editorial body ownership implemented in both Admin and Vendor Portal backends. Both routine sync writers omit body_html when approved ownership is active. Per-product lease coordination prevents race conditions. Scoped publication path writes only approved descriptionHtml. Identity resolution corrected to read shopify.identifiers.productId first. Isolated tests pass (Admin 33/33 focused including 5 Concern A + 3 Concern B regression cases, Vendor Portal 10/10); TypeScript typecheck clean. No production changes, no deployment, no publication. Production publication BLOCKED pending coordinated deployment and owner release approval.

Phase 4C.2B independent verification & corrections (2026-12-08): Codex independently verified actual source in both repositories and applied focused corrections. Defects corrected: (1) sync now acquires the per-product lease BEFORE the ownership decision and holds it through the write (Admin + Vendor), closing the first-ownership-activation race; lease 409 conflicts are not bypassed. (2) A persistent bodyWriteGuard survives lease expiry; unconfirmed writes are not silently cleared on TTL expiry; unresolved writes block conflicting operations per-product (no global freeze). (3) Uncertain publication sets durable protection (ownership publicationUncertain + publicationStatus uncertain), retains the execution lease, and blocks re-publish/release/replacement until reconciliation; body protected across all protective states. (4) retainApproved genuinely retains the approved body; restoreVendorSource requires a valid vendor source (missing source fails); requireReview keeps protection; release blocks on unresolved publication and uses per-product lease coordination. (5) Rollback requires an existing snapshot and preserves bodyHtml. (6) Identifier conflict detection added; wrong-resource-type GIDs and invalid IDs rejected; no silent create fallback. (7) Body draft/approval use the established isomorphic-dompurify HTML-safety mechanism. (8) The bodyOwnership frontend prop is wired from ProductDetailsModal to SeoContentTab via authenticated /api/products/:id/body/ownership fetch with cancel protection. Verification results: Admin 106/106 pass (93 full + 14 body + 13 new concurrency-safety), typecheck zero errors; Vendor Portal 10/10 pass; frontend typecheck + Vite production build pass. Verification deliverables under itmart24_seo_audit/phase-4c2b-verification/. No production changes, no deployment, no publication. Production publication BLOCKED pending coordinated deployment and owner release approval.

Prioritize RISE-1, Check Point, nulogx and Funnelback; stage Onit and the storage/Square/AI-code pages after current facts/copy checks. Do not target the unverified Hyland SKU. Keep controls unchanged and log shared-template/link contamination. Dec5 baseline predates Dec6–7 technical releases, so future growth cannot be attributed exclusively to content. All held gaps above remain open; do not reopen infrastructure troubleshooting. TOOL_REGISTRY and technical_seo startup/lease protections unchanged.


## Phase 4B independent verification — 2026-12-07

Documentation update 1.1.1. Evidence: independent source/component/security verification and retained command logs, 7 December 2026. Latest decision supersedes earlier unverified implementation claims while preserving their history.

**CONDITIONAL PASS after focused local corrections; production publication BLOCKED.** Original backend 59/59 reproduced; original frontend build failed seven unused declarations. Strict nested proposal validation, correct identity/fingerprint/diff semantics, read-only authentication without session cleanup or lazy DDL, 422/redacted parser errors, safe escaped HTML, stale-preview/export invalidation and modal dirty/product isolation were corrected. Actual modal testing also corrected a URL-validation render loop and defers the existing ProsConsTab initialization until first visit, preserving it across later tab switches.

Expanded isolated backend regression 79/79; final targeted component integration 6/6 including existing ProsCons regression. Backend no-emit and isolated compiler output pass; standard dist build hit filesystem EPERM. Final frontend tsc -b/Vite production build passes with existing third-party warnings. No browser rendering/focus-containment/mobile/dark-light runtime claim: existing isolation gate remains held.

Eight original-identifier proposals now have reviewed concise metadata and substantive body candidates. All are owner **draft-review** ready with conditions; none is final-approval/publication ready. Product/edition/region and storage-generation questions remain. AI-code current membership, full current-member matrix and four validated member links remain blocked. Bodies are not selected/approved replacements. Metrics/history, all 39 backlog records and controls remain preserved.

One bounded read-only query through the existing Shopify client returned GraphQL undefinedField (HTTP 200), no resource values; not repeated. All current pilot fields remain null. Native owner capture instructions, exact candidate strings, field ownership/sync/rollback/readback gates and measurement refresh are in the [Phase 4C handoff](../../../itmart24_seo_audit/phase-4b-verification/PHASE_4C_HANDOFF.md). [Independent report](../../../itmart24_seo_audit/phase-4b-verification/INDEPENDENT_VERIFICATION_REPORT.md). No production/database/product/theme/deployment, generator execution, crawl, indexing/sitemap, paid/SerpApi or external-AI generation action occurred. Do not repeat startup/infrastructure review or treat provider flags as production authorization.

## Phase 4C.2B final polishing and ownership preparation — 2026-12-07

Latest dated status supersedes earlier provisional publication advice: Phase 4C.2A content is editorially accepted with minor polishing; four codex-review-3 packets now contain natural customer wording, accurate metadata counts, canonical UTF-8 HTML, real body SHA-256/domain fingerprints and actual DOMPurify validation. Structural/HTML safety passes; application validation correctly remains blocked by pending field decisions and separate body approval. No content rewrite cycle is required.

Both full sync writers always map editable vendor.basic.description (legacy fallback basic.description) to Shopify body_html; no approved body override is honored. Native Shopify editing or a temporary freeze alone is not durable. Existing protected productEditorial infrastructure is pros/cons only and should be extended narrowly. A focused coordinated OpenCode assignment is required, with ordinary approved-product sync omitting body_html, per-product concurrency and explicit revision/approval/removal controls; no replacement platform or global freeze.

One bounded read-only Firestore lookup returned RISE-1 at products/9345707245807, nested imported Shopify ID matching 9345707245807. vendorId is literally unknown, with no vendor/legacy description. Stored destination shopify.shopifyData.metafields.custom points to https://eco.us.ovhcloud.com/; European specs remain reference-only. Imported identifiers are not read by the two full-sync ID paths, requiring explicit no-create existing-target protection. Admin SDK project is production vendor-portal-91ecc; local Vendor configuration is development, not deployed-runtime proof.

Actual isolated writer checks pass 16/16, reproducing the overwrite and linkage risks and proving verification-only body preservation; no deployed durable-override success is claimed. Four final HTML checks pass, six unsafe fixtures reject. No application code/dependency changes or builds; no Phase 4B rerun. Corrected a pre-existing truncated PROJECT_STATE.json while preserving complete history and all 39 backlog records. Original codex-review-2 files remain unchanged. No production writes, publication, deployment, theme changes, generator execution, crawl, paid research, indexing or sitemap request occurred.

Next: bounded OpenCode implementation and Codex verification, separately authorized coordinated deployment, exact owner field/body approval, fresh Shopify/protected-field rollback and conflict/readback gates, then one RISE-1 publication. Refresh measurement immediately before that future release; traffic growth and production publication remain uncompleted.

[Ownership report](<../../../itmart24_seo_audit/phase-4c2b-preparation/FINAL_CONTENT_OWNERSHIP_REPORT.md>) | [OpenCode ownership assignment](<../../../itmart24_seo_audit/phase-4c2b-preparation/OPENCODE_CONTENT_OWNERSHIP_HANDOFF.md>) | [RISE-1 owner packet](<../../../itmart24_seo_audit/phase-4c2b-preparation/RISE_1_PUBLICATION_READY_PACKET.md>) | [Publication execution handoff](<../../../itmart24_seo_audit/phase-4c2b-preparation/PUBLICATION_EXECUTION_HANDOFF.md>)
