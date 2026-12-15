# Prompt for a new ChatGPT conversation

Documentation version: 2.5.0 | Updated: 2026-12-13 | Last verified: local evidence inspection 2026-12-13 (historical provider observations retain their own dates); no fresh provider or production test.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - Why this exists

A new chat does not remember local files or past conversations. Give it the saved context instead of explaining the project from memory.

## Level 2 - Copy this prompt

> We are working on ITMart24. Use the attached SEO-Agents documentation as the authoritative project starting context. Read QUICK-CONTEXT.md, MASTER-HANDOFF.md and PROJECT_STATE.json, then TOOL_REGISTRY.json and the relevant task guide. If you cannot access these local files, ask for those specific documents or a connected source; do not claim local filesystem access automatically. Reuse existing integrations, source implementations and reports before proposing another tool or audit. Distinguish historical observations, current source, uploaded production bytes and verified hosted behavior. ITMart24 currently directly sells zero products. Never infer seller, currency, availability, returns, shipping or warranty from Shopify pricing. Affiliate clicks are not sales. OpenCode is the default implementer; Codex independently verifies medium/high-risk work and implements high-risk work only when explicitly authorized for that assignment; you help with strategy, requirements and risk classification. Preserve39 backlog IDs/priorities and all previous corrections. The owner approved a 60% business / 40% engineering dual track on 2026-12-13 (engineering-first priority only is superseded; all safety/release gates remain). The current business priority is the VGP-01..VGP-05 vendor-growth follow-through, and the current engineering priority is LOCAL-QA-01; the authoritative next action is recorded in PROJECT_STATE.json. No phase or provider observation is blanket authorization. Work on the specific task I give next, with no deployment, production-write, crawl or paid-credit action without applicable authorization. Identify missing evidence honestly instead of repeating whole investigations.

### Role and authorization clarifications (v2.5.0, approved 2026-12-13)

- OpenCode is the default implementation agent.
- Medium-risk OpenCode implementations receive targeted independent Codex verification.
- High-risk Codex implementation requires explicit assignment-specific owner authorization and receives independent OpenCode QA. A risk classification never implies Codex implementation authorization.
- Independent verifiers are always read-only; they prepare correction handoffs, not source edits.
- LOCAL-QA-01 is specifically assigned to OpenCode implementation and Codex independent containment verification.
- Five distinct sequential gates: offline implementation, independent offline preflight, separately authorized synthetic-only containment qualification, independent acceptance of process/network canary evidence, and separately authorized B01/B02 actual application browser testing. Offline preflight is not runtime containment acceptance, and no gate is circular.

Upload README, QUICK-CONTEXT, MASTER-HANDOFF, PROJECT_STATE and this bootstrap first. Add TOOL_REGISTRY for tool selection (it is large), then only the relevant server guide/report. Do not upload credentials, .env files, customer data or entire session recordings. Share specific sanitized report extracts for performance questions.

## Level 3 - Maintaining context

This prompt is a bootstrap, not a permanent synchronization mechanism. After a meaningful task, update the actual knowledge base and attach the changed state/handoff next time. A ChatGPT conversation without configured MCP/filesystem access cannot run local tools merely because it knows their names. Obtain actual tool results from a connected authorized agent; do not simulate provider data.

## Phase 4C.2B completed â€” 2026-12-08

Phase 4C.2B implementation is complete and independently verified with focused corrections. Durable editorial body ownership implemented in both Admin and Vendor Portal backends. Both routine sync writers omit body_html when approved ownership is active. Per-product lease coordination prevents race conditions. Scoped publication path writes only approved descriptionHtml. Identity resolution corrected to read shopify.identifiers.productId first. Isolated tests pass (Admin 33/33 focused including 5 Concern A + 3 Concern B regression cases, Vendor Portal 10/10 from vendor_portal\\backend working directory); TypeScript typecheck clean. No production changes, no deployment, no publication. Production publication BLOCKED pending coordinated deployment and owner release approval.

Phase 4C.2B independent verification & corrections (2026-12-08): Codex independently verified actual source in both repositories and applied focused corrections â€” sync acquires the per-product lease BEFORE the ownership decision (Admin + Vendor, no 409 bypass); a persistent bodyWriteGuard survives lease expiry; uncertain publication sets durable protection (publicationUncertain) and retains the execution lease; retainApproved genuinely retains the approved body; restoreVendorSource requires a valid vendor source; requireReview keeps protection; identifier conflict detection added; wrong-resource-type GIDs/invalid IDs rejected; body draft/approval use the established isomorphic-dompurify HTML-safety mechanism; the bodyOwnership frontend prop is wired from ProductDetailsModal to SeoContentTab via authenticated fetch with cancel protection. Verification results: Admin 106/106 pass (93 full + 14 body + 13 new concurrency-safety), typecheck zero errors; Vendor Portal 10/10 pass; frontend typecheck + Vite production build pass. Verification deliverables under itmart24_seo_audit/phase-4c2b-verification/.

Concern A (trusted source validation in restoreVendorSource) and Concern B (rollback hash/HTML consistency) are now implemented and accepted. Concern C previously accepted with documented residual limitations. Eight previously accepted corrections preserved. No production changes, no deployment, no publication.

Next: obtain separately authorized coordinated deployment to both Admin and Vendor Portal production writers; exact owner field/body approval; fresh Shopify/protected-field baseline and rollback; then one RISE-1 publication.

[Ownership report](<../../../../itmart24_seo_audit/phase-4c2b-preparation/FINAL_CONTENT_OWNERSHIP_REPORT.md>) | [OpenCode ownership assignment](<../../../../itmart24_seo_audit/phase-4c2b-preparation/OPENCODE_CONTENT_OWNERSHIP_HANDOFF.md>) | [RISE-1 owner packet](<../../../../itmart24_seo_audit/phase-4c2b-preparation/RISE_1_PUBLICATION_READY_PACKET.md>) | [Publication execution handoff](<../../../../itmart24_seo_audit/phase-4c2b-preparation/PUBLICATION_EXECUTION_HANDOFF.md>) | [Independent verification](<../../../../itmart24_seo_audit/phase-4c2b-verification/INDEPENDENT_VERIFICATION_REPORT.md>)

## Current status pointer â€” 2026-12-13 (documentation v2.5.0)

Phase 4C.3A-3 (IV-04/IV-07/IV-09) has bounded LOCAL acceptance with owner approval (M01-M16 16/16 PASS); IV-07 success cleanup is BLOCKED pending IV-08 and B01/B02 browser testing is BLOCKED by the Phase3A gate. The permanent risk-based hybrid working model is approved. The owner also approved a 60% business / 40% engineering dual track (engineering-first priority only superseded). The next **engineering** priority is LOCAL-QA-01 (reusable Local QA Environment) before Phase 4C.3A-4. No production release, deployment, ownership activation, publication or browser launch is authorized. The historical sections above are preserved.

### Business-track status — vendor growth pilot, 2026-12-13

VGP-01..VGP-05 completed read-only; no application/source change, production mutation, deployment or publication. Verified inventory: 7,592 active listings; 22 registered vendors; 19 genuine; 3 excluded internal/test vendors; 14 genuine vendor-listed records across 11 genuine vendors; 8 genuine vendors without listings; 11/19 ~ 57.89% participation; ~0.1844% catalog share; two iPad records are a suspected duplicate pair preserved separately.

- VGP-01: no GSC clicks/impressions/query rows established (missing rows are not zeros); Vantage latest90 1 engaged organic landing session, MirrorFly previous90 2 sessions / 1 engaged.
- VGP-02: 14/14 identities and vendor relationships; 2 bounded read-only Firestore queries; 0 mutations; 852 fingerprints unchanged.
- VGP-03: Vantage MDM editorial package (60-char title, 141-char meta, 9 FAQs, 5 Pros/4 Cons, 4 comparisons, 5 conditional links, unsent outreach); storefront 429; 871 files unchanged.
- VGP-04: 14 inspections — 1 indexed (Odoo-powered CPQ; ordinary indexing PASS, Product snippet FAIL for offers/review/aggregateRating), 2 discovered-not-indexed (VoiceTestLab, OpenMAIC), 11 unknown; 917 files unchanged.
- VGP-05: 14/14 pilot URLs in `sitemap_products_8.xml`, 0 absences; robots open; 429 `local_rate_limited` to ordinary clients (not a Googlebot finding); no confirmed deployed shared root cause; leading unverified source candidate is the conditional product completeness/noindex heuristic (VGP05-C1); 111 files unchanged.
- Owner live test (Vantage MDM, 2026-12-13 13:02:26 IST): crawl/fetch/indexing allowed, exact canonical, 1 valid breadcrumb, 1 invalid Product snippet; live schema category "Accounting Software Services" vs stored "Digital Services / Business Software & IT Services" (cause unknown); "Paid 2.75 monthly", currency/billing unit unverified. Confirms Vantage only.
- Owner manually submitted one Vantage MDM indexing request ("priority crawl queue"); indexing pending, no guarantee, do not resubmit. Owner-authorized provider action, not an agent mutation.
- Next business: monitor without resubmitting; Odoo-powered CPQ next; continue live indexability verification with separately authorized submissions; FRANS/MirrorFly/Automotive preparation (ReWords sixth, provisional); internal-link/category accuracy only when justified; Vantage vendor clarification. No catalog-wide noindex correction; VGP05-C1 stays verification-first and separately authorized.
