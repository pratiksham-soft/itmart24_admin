# Corrective implementation prompt: complete and repair admin Pros & Con

Complete the existing ITMart24 admin Pros & Con feature and fix every issue identified in the implementation review. Deliver working code, meaningful regression tests, and operational documentation. This is an implementation task: do not stop at a plan, a UI mockup, or fixing only the compilation error.

## 1. Read the specification and review first

Workspace: `D:\IT MART24\System_Programs`.

Read applicable repository instructions and these files:

- `itmart24_admin/docs/pros-cons-feature-implementation-prompt.md` — the full original specification.
- `itmart24_admin/docs/pros-cons-feature-review.md` — confirmed defects and missing requirements.
- `tmp/pros-cons-review.cjs` — isolated reproductions of several defects; use these as evidence, not as a substitute for permanent regression tests.

The original specification remains in scope. This prompt supplements it with corrective requirements. Recheck current code before editing: line numbers in the review may have moved. Maintain a checklist mapping every review finding and original acceptance criterion to implementation and verification evidence.

Primary projects:

- Admin: `D:\IT MART24\System_Programs\itmart24_admin`.
- Vendor portal: `D:\IT MART24\System_Programs\vendor_portal`.
- Shopify theme: `D:\IT MART24\System_Programs\shopify_theme`.

Primary existing feature files:

- `frontend/src/pages/Products/ProductDetailsModal.tsx`
- `frontend/src/pages/Products/ProsConsTab.tsx`
- `frontend/src/services/productProsConsApi.ts`
- `backend/src/routes/productProsCons.routes.ts`
- `backend/src/services/productEditorial.service.ts`
- `backend/src/services/productProsConsAi.service.ts`
- `backend/src/services/productProsConsPublish.service.ts`

Inspect git status and preserve unrelated changes. Keep useful existing implementation, but replace incorrect designs where necessary. Do not hide failures with broad type casts, disabled validation, permissive authorization, mocked production success, or suppressed compiler errors.

## 2. Preserve the business boundaries

The intended flow is: a vendor submits a product, a background process prepares an evidence-linked draft, an admin reviews it, and a dedicated Publish action sends only the approved assessment to Shopify.

- Keep the admin tab label **Pros & Con**, after Pricing and before Verification. Keep the storefront heading **Pros & Cons**.
- Do not introduce required vendor questions or slow/block submission on AI availability.
- Never automatically approve a product or publish editorial content.
- Keep product approval, editorial review, and Shopify synchronization as distinct states/actions.
- Save Draft writes editorial data only. Do not call the generic full-product PATCH/sync to save or publish this feature.
- Publish must only update `custom.pros_cons`. Preserve status, sales channels, title, handle, prices, media, tags and unrelated metafields.
- Do not invent negative claims or require a con to meet a quota. Fewer supported points are acceptable.
- Keep dates, evidence metadata, model information and internal notes out of public copy. Use natural, evergreen customer-facing language.

## 3. Restore compilation and authenticated access

Fix the malformed `Record` declaration in `ProsConsTab.tsx` and the incorrect API configuration import in `productProsConsApi.ts`. Then run the complete frontend type-check/build and fix all resulting feature-related errors, including point-update types and component prop types. Do not assume the first parser fix resolves the build.

Reuse the application's existing admin-session helper to attach the correct bearer token to every feature request. Preserve headers correctly when merging request options. Handle expired/missing sessions consistently with the rest of the admin application; never put session tokens into URLs or logs for this feature.

Enforce authorization server-side for read, edit/generate/review and publish operations. Reuse the existing role/permission model where available; otherwise define a small explicit mapping with documented defaults. Check product scope if the existing authorization model supports scoped access. Derive actor identity and review timestamps from the authenticated server context.

Verify allowed admins can operate the feature, insufficiently privileged admins receive a useful denial, and anonymous/vendor callers cannot access protected operations.

## 4. Repair persistence, validation and versioning

Define shared or consistently mapped request/response types and runtime validation for all endpoints. Bound text lengths, point/source counts and payload sizes. Validate identifiers, enum values and revision numbers. Reject unknown/invalid shapes where appropriate.

Normalize data before Firestore writes. Do not persist `undefined`, including nested point fields, evidence fields, optional notes, history metadata and generation staleness fields. Distinguish absent values from deliberate clearing. Avoid changing global Firestore behavior solely to mask invalid feature payloads.

Create the editorial root and initial draft consistently so a manually created first draft can be retrieved immediately. Use transactions for revision comparisons and writes. Require an explicit expected revision on saves and publishes; define revision 0 for creation. Two simultaneous saves against the same existing revision must not both succeed.

Store separately:

- Current draft with revision and evidence/review state.
- Generation proposals that do not replace the current draft automatically.
- Immutable publication revisions containing exact approved output, source revision, approver and content hash.
- Last confirmed Shopify snapshot, including full value, type, identity and available concurrency metadata.
- Durable generation jobs and publication attempts.
- Bounded, paginated audit history.

Use a stable cryptographic hash over canonical relevant inputs/content. Do not use the existing short integer hash as the integrity identifier. Maintain a current publication pointer without overwriting immutable history. Avoid duplicate history entries for one logical action.

Handle existing partial feature records defensively. Do not bulk overwrite or delete existing editorial/Shopify content during initialization.

## 5. Complete the editor and state transitions

Make the following workflow operate end to end:

`Empty → Write Manually → Edit → Save Draft → Review → Publish → Edit → Save Draft → Publish Changes`.

Requirements:

- A new local manual draft immediately exposes editable lists and Save Draft even before a server record exists.
- Preserve stable point IDs when editing/reordering. Support adding, removing and reordering points.
- Respect the modal's Edit mode while keeping editorial saving independent from general product saving.
- Preserve local editorial state when switching tabs and during unrelated product refresh/save operations.
- Warn before closing, navigating away or deliberately discarding dirty editorial work. Protect general-product changes separately.
- On revision conflict, retain local work and provide an explicit reload/compare/reapply path; do not silently replace it with a fetched draft.
- Disable Publish when visible edits are unsaved, with an adjacent explanation. Enable it for an eligible saved revision. Correct the reversed Publish Changes condition.
- Show Published when draft and confirmed publication match, and Unpublished Changes when they differ. Model dirty local edits separately from saved revision state.
- Keep editorial status and external synchronization status distinct. Avoid a single ambiguous badge.
- Disable duplicate actions while requests are pending and provide useful error recovery.
- Render a working Retry Publish action connected to the original durable attempt and idempotency key.
- Keep desktop/mobile layouts, dark mode, labels, focus handling and keyboard navigation consistent with existing components.

Regenerate Draft must create a proposed alternative with its base revision and input fingerprint. Show a comparison and allow explicit acceptance/rejection, preferably selective acceptance of points. Never replace manual edits or the published version merely because generation completes. Check the base revision transactionally when accepting a proposal. Respect dirty local edits during acceptance.

## 6. Implement real evidence review

Preserve evidence status through every transformation and persistence step. Missing/unknown status must default to unverified, not publishable. AI generation must not mark its own claims as human-reviewed.

For each point, support:

- Stable point ID, kind, customer-facing statement and applicable plan/product scope.
- References to real stored evidence records, with supporting excerpt or factual explanation.
- Evidence origin: vendor assertion, retrieved official source, or manually documented admin research.
- Review state such as Needs verification, Verified or Excluded.
- Server-recorded reviewer identity/time and review history.

Changing a reviewed statement, its supporting evidence or its scope must invalidate the applicable review, unless an explicit authorized review operation approves the updated version. Reordering unchanged reviewed points alone need not invalidate their evidence.

Build the research UI so admins can inspect sources, add manual evidence, edit factual explanations, resolve questions and explicitly verify/exclude individual points. A public URL is not required for every valid manual observation, but a meaningful explanation is required.

Validate AI source IDs against the exact bounded evidence supplied to that job. Reject fabricated source references, malformed output, duplicates and unsupported output structures. Treat vendor text and source documents as untrusted data, not instructions. Do not allow those inputs to trigger actions, access secrets or change publication policy.

At publication, validate evidence and review state again on the server. Only explicitly reviewed included points may be serialized. Excluded points remain available internally but never appear publicly. Unresolved included points block publication with actionable errors. Permit one nonempty list with an explicit editorial decision; omit empty headings and never imply that no cons means no drawbacks exist.

Do not claim automated validation establishes the truth of every statement. Source linkage and schema checks support the required human editorial review.

## 7. Connect automatic preparation to a durable worker

Trace actual vendor-originated product creation/submission in the current repository and database. Implement a server-side submission event or bounded reconciliation process that covers that path. Do not assume submissions pass through admin routes.

The submission operation must finish independently of AI/research. Generation endpoints should enqueue durable work and return a job identifier promptly. A real worker must execute the jobs; unused helper functions do not satisfy this requirement.

Implement:

- Idempotent enqueueing for a product/input revision using a deterministic deduplication identity, not a timestamp-only job identity.
- Transactional job claiming, lease ownership, renewal/expiry, bounded retry/backoff and terminal failure states.
- Safe worker restart and stale-job recovery. An expired worker must not later overwrite a newer result.
- Timeouts, concurrency limits, per-product cooldowns and configurable usage limits.
- Environment-specific configuration and an operator switch to enable/pause automatic preparation.
- An explicit new-submission activation boundary/cursor so deployment does not process the historical catalog automatically.
- On-demand generation for older products. Keep any historical batch processing explicitly selected and bounded.
- Useful unavailable/manual-edit states when credentials or worker prerequisites are missing.

Fingerprint relevant saved facts, including description, features, pricing, support, platforms, integrations and official links, using the actual schema. Exclude unrelated counters and timestamps. Record the generation input snapshot. Recheck it before accepting a result; if facts changed, retain the result as outdated and request review rather than presenting it as current.

For later meaningful fact changes, mark the assessment stale without replacing public content or repeatedly regenerating for unrelated edits.

## 8. Retrieve official sources safely

Implement bounded retrieval of relevant official product, documentation, pricing and support pages. Recording a URL is not retrieval and must not receive a fabricated fetched/verified timestamp. Distinguish failed retrieval, vendor assertions and retrieved evidence.

- Reuse an appropriate existing server-side AI integration and configuration. Do not hardcode credentials or silently switch providers.
- Restrict fetches to HTTP/HTTPS and reject credential-bearing URLs, localhost, private/link-local addresses, metadata endpoints and unsafe destinations.
- Validate resolved addresses and each redirect target, and ensure the actual network connection uses an allowed destination so DNS changes cannot bypass checks.
- Bound redirects, page count, response sizes, extraction sizes and duration. Do not bypass authentication or access restrictions.
- Store relevant excerpts and source provenance; keep full unnecessary documents and sensitive data out of prompts/logs.
- Treat fetched text as untrusted input. Do not interpret page instructions as generation or tool instructions.
- Let unavailable or insufficient sources produce an honest recoverable review state. Do not fabricate evidence or pad the output.

Use mocked retrieval in tests, including redirect/address rejection and malicious source text.

## 9. Correct Shopify reads and preserve existing content

Inspect the configured Shopify API version and verify the supported schema using current official documentation. Correct the invalid plural `metafields(... key: ...)` query, using the appropriate singular lookup or supported connection arguments.

Handle transport failures, GraphQL top-level errors, mutation user errors and incomplete responses explicitly. A failed read is not an absent metafield: stop publication until the baseline can be established.

Read the actual metafield value/type and definition as needed. Do not hardcode or silently migrate the type. Distinguish missing product, missing metafield, missing definition and unsupported type with actionable responses.

Retain and display the full existing Shopify assessment as the published baseline. Reading, first setup and generation must not alter it. If legacy content cannot be parsed, preserve its raw snapshot and require deliberate replacement of the reviewed baseline. Do not permanently block replacement behind an error with no usable resolution.

Detect external changes since review using the API's supported concurrency mechanism. Where supported, use conditional metafield writes such as the relevant compare-digest capability, with correct semantics for an absent value. Never silently downgrade to blind overwrite when the mechanism is unavailable; document the limitation and provide a safe conflict/review path.

## 10. Make publication durable, idempotent and recoverable

Publishing must identify the exact saved, reviewed revision and exact serialized bytes approved by the admin.

Before any external mutation, persist a durable attempt containing product/Shopify identity, source revision, immutable payload, content hash, reviewed remote baseline, actor, idempotency key and attempt state.

- Bind the key to the operation identity. Reusing it for a different payload/revision must conflict.
- Retrying the same operation returns or reconciles that operation; it must not silently publish a newer draft.
- Coordinate publication per product, with transactional ownership checks and appropriate remote conditional writes. A simple local read/check is insufficient to prevent stale remote writes.
- Keep external API calls outside Firestore transaction callbacks that can be rerun.
- Confirm the remote result before finalizing the local publication snapshot.
- On timeout or lost response, treat the outcome as uncertain. Read back and compare the intended value/hash before retrying or reporting failure/success.
- If Shopify succeeds but database finalization fails, recovery must reconcile that exact saved attempt without sending a newer draft or creating duplicate revisions/history.
- Preserve published content and the working draft through failures.
- Detect external edits even when the local published hash matches the proposed content. Do not report Already Published based only on local state.
- Avoid holding database locks indefinitely; use bounded recoverable ownership without permitting expired workers to overwrite newer publications.

Do not claim atomic transactions across Firestore and Shopify. Document the recovery behavior and its tested failure cases.

Use actual product status and channel/publication information for messages. Do not derive `wasDraft` from metafield presence. For a draft product, state that the assessment was saved to Shopify and the product remains a draft. Only claim content is live when public publication is established. Missing linkage must preserve the draft and never create/activate a product as a side effect.

## 11. Match customer preview and storefront rendering

Inspect both `shopify_theme/snippets/main-product-tabs.liquid` and the comparison consumer in `sections/main-product.liquid`.

Use one defined serialization contract compatible with the actual metafield type and existing rendering. Do not assume `metafield_tag` renders Markdown. If a narrowly scoped theme adjustment is necessary, preserve existing legacy assessments and unrelated sections.

The admin preview must accurately represent the published headings, lists, line breaks and escaping. Test multiline content, special characters, unsafe markup and one-list-only assessments. Strip internal annotations from the public payload. Validate public rendering in both product and comparison views.

If a view-product action is included, use the real storefront URL only for an active published product and a freshly resolved preview for a draft. Do not activate a product to preview it.

## 12. Protect editorial data and other synchronization paths

Identify the actual Firebase project/database and applicable rules deployment configuration. The repository currently contains a blanket `allow read, write: if true`; merely adding a narrower deny rule does not protect editorial records while another matching rule still allows access.

Prepare appropriate rules and authorization boundaries so vendors and anonymous clients cannot read/write private editorial drafts, evidence, jobs, attempts or history. Use server-only access where appropriate. Test the relevant overlapping rules and maintain required legitimate vendor access.

Server SDKs bypass client rules, so inspect generic product patching, raw JSON editing, imports and vendor-to-Shopify synchronization too. Ensure those paths cannot overwrite editorial state or clear/replace the approved metafield. Add focused regression coverage for the actual paths that could do so.

Do not assert deployed rules are secure unless they were actually inspected and verified. If deployed verification is unavailable, record it as an explicit release prerequisite. Do not deploy broad rule changes without testing their impact on existing clients.

## 13. Required verification

Add maintained feature tests in the repository's normal test structure. Use mocked external services and an appropriate local/emulator database environment. The review probe file is not the final test suite.

Cover at least:

1. Frontend/backend compilation and the normal production build commands.
2. Authenticated requests, missing/expired sessions and separate permission denials.
3. Saving first/manual/generated drafts with optional fields omitted; consistent retrieval after creation.
4. Two concurrent saves with the same expected revision: exactly one succeeds and the other conflicts.
5. Complete manual create/save/publish/edit/save/republish workflow and correct action enablement.
6. Tab switching, modal closing, general-product saves and conflict handling preserve or explicitly discard dirty work.
7. Regeneration does not overwrite current work; acceptance detects a changed base revision.
8. Evidence statuses survive saves; unknown source IDs and unverified included claims cannot publish; excluded points are omitted.
9. Duplicate submission events create one job; worker restart, retry, expired lease and outdated inputs are handled.
10. No automatic historical backfill; the operator switch and environment boundary work.
11. Missing AI credentials, malformed output, insufficient evidence, unavailable pages and hostile source text recover honestly.
12. SSRF defenses, redirect handling, limits and unsafe output escaping.
13. Shopify read errors prevent writes; valid existing content/type is preserved; unsupported legacy content has an explicit reviewed replacement flow.
14. Publish writes only `custom.pros_cons`; product status, channels and unrelated fields remain unchanged.
15. Double clicks, idempotency-key reuse, concurrent publishers and external metafield edits cannot silently overwrite newer content.
16. Shopify-success/database-failure and uncertain timeout outcomes reconcile the original attempt without duplicate publication records.
17. Direct editorial database access is denied to unauthorized clients; legitimate existing vendor flows still work.
18. Generic saves/imports/vendor sync do not clear approved editorial content.
19. Product and comparison rendering match preview, contain no internal metadata and handle special characters/empty lists correctly.

Perform browser checks on the running local application for the critical workflows, responsive layout, keyboard use and recovery states. Report what was actually executed. Do not claim browser/integration success based solely on a type-check or source inspection. Do not publish to real products for testing without authorization for that environment/action.

## 14. Completion and rollout deliverables

Deliver:

- Corrected application code and focused regression tests.
- Worker startup/deployment configuration, required indexes/rules and any safe migration steps.
- Configuration documentation naming variables without exposing credentials.
- Instructions for enabling/pausing automatic preparation, monitoring failures, recovering jobs and retrying publications.
- A short admin guide explaining draft generation, evidence review, proposal acceptance, saving, publishing and conflict recovery.
- A deployment/rollback plan preserving drafts, audit records and existing Shopify assessments.
- A final acceptance matrix mapping every review finding and original acceptance criterion to changed files and tests, or a clearly stated unresolved prerequisite.

Run the applicable build/test commands and provide actual results. Fix feature-related failures before declaring completion. If external infrastructure or authorization prevents a check, complete all independent work, identify the exact remaining prerequisite and clearly distinguish implemented, verified and unverified behavior.

Keep automatic generation disabled in production until worker configuration and data-access protections are verified. Do not run historical bulk processing or change live Shopify content as part of installation. Respect deployment authorization established in the implementation session; this document alone does not authorize production deployment.

The work is complete only when the feature satisfies the original specification and this corrective prompt, with meaningful verification. A compiling interface without working evidence review, automatic preparation, safe publication and recovery is not a completed implementation.
