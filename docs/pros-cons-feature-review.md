# Pros & Con implementation review

Reviewed 29 October 2026 against `docs/pros-cons-feature-implementation-prompt.md`.

**Verdict: partial implementation; not ready for release.** The new component, dedicated endpoints, editorial storage, AI adapter and targeted Shopify writer exist, but the frontend does not compile and essential workflows and safeguards are incomplete.

## Scope and verification

- Reviewed local admin implementation, relevant vendor database rules, and existing theme rendering. This is not verification of the code or rules currently deployed to production.
- Backend TypeScript check passed: `node node_modules/typescript/bin/tsc --noEmit --pretty false`.
- Frontend TypeScript build failed: `node node_modules/typescript/bin/tsc -b --pretty false`. The first error is at `ProsConsTab.tsx:491`; subsequent parser errors cascade from it.
- Ran isolated probes in `../../tmp/pros-cons-review.cjs`. The probes load actual service source with mocked dependencies, and use Firestore's installed SDK for local input validation. They do not connect to Shopify or Firestore, load credentials, or alter application data.
- Confirmed: no authentication header from the client; publishing proceeds after a GraphQL read error; two saves using the same revision both succeed; an undefined optional field is rejected by Firestore.
- No feature-specific automated tests were found. Browser and live-store integration acceptance remain unverified because the frontend build is blocked. No application fixes or deployments were performed during this review.

## Release blockers and correctness findings

### 1. Frontend cannot compile — P1

`frontend/src/pages/Products/ProsConsTab.tsx:491` closes the `Record` generic with `} }` rather than `}>`. The TypeScript build fails here. Also, `frontend/src/services/productProsConsApi.ts:1` imports `../../config/api`, resolving to a nonexistent `frontend/config/api.ts`; the configuration is under `frontend/src/config`.

Correct the syntax/imports, then rerun the full frontend build to expose and resolve remaining diagnostics. The parser failure prevents treating later code as type-checked.

### 2. New API client omits required authentication — P1

`frontend/src/services/productProsConsApi.ts:154` sends only Content-Type. Its callers supply neither a bearer token nor an accessToken query parameter. Every feature route is guarded by `requireAdminAuth` at `backend/src/routes/productProsCons.routes.ts:218`; that middleware accepts those token mechanisms, not a browser cookie.

Consequently, even after compilation is fixed, signed-in admins cannot load or use this tab through this client. Reuse the application's existing admin session authorization helper.

### 3. Normal draft writes contain Firestore-invalid values — P1

`backend/src/routes/productProsCons.routes.ts:355` includes `appliesTo: undefined` when the optional field is absent, and line 383 can include `internalNotes: undefined`. Generation also writes an undefined `stalenessReason` for ordinary successful results around line 536. The configured Firestore instance does not enable ignoring undefined properties.

The installed SDK rejected an equivalent draft point locally: `Cannot use undefined as a Firestore value (found in field pros.0.appliesTo)`. Omit absent properties or normalize them consistently before persistence. Validate both manual and generated drafts; otherwise these paths can return errors or leave partially written state.

### 4. Existing Shopify content cannot be read reliably — P1

`backend/src/services/productProsConsPublish.service.ts:98` calls `metafields(namespace: ..., key: ..., first: 1)`. The plural connection does not accept the singular `key` argument; the singular `metafield(namespace:, key:)` lookup is appropriate. See the [Shopify Product schema](https://shopify.dev/docs/api/admin-graphql/latest/objects/Product).

The reader at line 119 treats a response without product data as an absent metafield and does not inspect GraphQL errors. An isolated error-response probe confirmed that `publishProsConsToShopify` still calls the writer and reports success. This bypasses existing-content protections.

The writer also hardcodes `multi_line_text_field` at line 167 rather than respecting the actual metafield definition. Read failures must stop publication; retain the existing value/type and require an explicit reviewed replacement where appropriate.

### 5. Evidence review can be bypassed — P1

The draft normalizer in `backend/src/routes/productProsCons.routes.ts:333–368` drops `evidenceStatus`. The publish check at line 656 rejects only explicit `needs_verification` or `excluded` values, so an undefined status passes. It does not require source IDs to resolve to reviewed supporting evidence.

`backend/src/services/productProsConsAi.service.ts:171` validates basic point shape but does not establish that referenced source IDs belong to the supplied evidence. The research interface lacks the required per-point review and evidence-management workflow. Preserve review state, validate source membership and supporting facts, and enforce the publication rule server-side. Excluded points must be omitted deliberately rather than treated as approved statements.

### 6. Concurrency and retry safeguards are incomplete — P1

`backend/src/services/productEditorial.service.ts:155–176` performs revision read/check/write without a transaction. The isolated test submitted two saves with expected revision 1: both succeeded, both wrote revision 2, and one editor's work was lost.

`backend/src/routes/productProsCons.routes.ts:608` requires an idempotency key but does not persist or use it. There is no durable publication attempt before the Shopify write, no recovery for Shopify-success/database-failure, and no protection against concurrent stale publishers. Its already-published check at line 674 compares local content hashes, not the actual remote content. Published snapshots overwrite `published/current` instead of retaining immutable publication revisions.

Use transactional revision checks, persisted attempts tied to exact saved revisions, retry/reconciliation logic, and remote change detection. A read-before-write alone does not provide concurrency protection.

### 7. Manual creation and publishing changes have broken UI states — P1

`frontend/src/pages/Products/ProsConsTab.tsx:507` creates a local manual draft, but status selection uses only the fetched record (`computeTabStatus`, line 39). The empty-state actions therefore remain selected and do not expose Save Draft for that first manual draft.

At line 599, Publish Changes is disabled when there are no unsaved edits. Before saving, the handler at line 215 refuses publication because edits are unsaved; after saving, the button is disabled. This prevents publishing an edited published assessment. Equal draft/published revisions also resolve to Draft Ready rather than Published at line 48.

Exercise the complete empty → manual draft → saved draft → published → edited → saved → republished workflow after correcting the state model.

### 8. Unsaved and manually edited work can be lost — P1

`frontend/src/pages/Products/ProductDetailsModal.tsx:1319` conditionally mounts the tab. Switching away unmounts its local draft state without preservation or a dirty-state guard. Closing has no editorial-specific warning.

Regeneration calls `saveEditorialDraft` directly in `backend/src/routes/productProsCons.routes.ts:520`, replacing the working draft. It does not create a proposed alternative for explicit acceptance, as required. Preserve local state across tab switches and store regeneration proposals separately from the current draft.

### 9. Automatic preparation and official-source research are missing — P1 requirement gap

Generation occurs synchronously within the manual HTTP endpoint (`backend/src/routes/productProsCons.routes.ts:489`). There is no submission hook or running editorial worker. Lease/stale-job helpers are declared but not called. Job IDs include the current timestamp at line 444, so the subsequent lookup does not deduplicate a product/input revision across normal requests.

There are no wired retry/lease recovery, operator switch, environment isolation, cooldown or usage-limit controls. Official URLs are recorded as evidence without retrieving their contents; the generation input supplies an empty `officialLinks` array at line 483. This does not satisfy automatic, durable, evidence-backed preparation.

Implement the submission-to-worker path and bounded source retrieval, with the security controls specified in the prompt, before claiming these requirements complete. Adding URL labels alone is not independent verification.

### 10. Editorial authorization and database protection are incomplete — P1 requirement gap

The router applies admin authentication but does not distinguish read, edit/generate and publish permissions. Repository file `../vendor_portal/firestore.rules:4–5` permits unrestricted document reads/writes, and this implementation adds no editorial-specific protection.

If those rules are deployed to the relevant database, a separate collection name does not prevent direct client writes. The deployed rules were not inspected, so production exposure is not asserted by this review. Verify the actual database/project and deployed rules, then add and test the required protections.

## Additional prompt gaps

- **Existing published baseline:** GET exposes only a short existing-value preview; the published view does not retain/display the full legacy Shopify snapshot as required.
- **Customer preview parity:** the serializer emits Markdown-style headings and bullets, but the existing theme uses `metafield_tag` in `../shopify_theme/snippets/main-product-tabs.liquid:18`. The React preview does not demonstrate the same rendered structure. Verify output against the actual metafield definition and both storefront consumers.
- **Product-state messaging:** `wasDraft` at `productProsConsPublish.service.ts:174` is inferred from metafield presence/value rather than Shopify product status. The UI can label published editorial content “Live on Shopify” without establishing that the product is publicly published.
- **Staleness:** the fingerprint omits important facts such as pricing/features, and generation does not recheck the product snapshot after completion. Changes during generation are not handled as required.
- **Failed publication recovery:** a retry handler exists in the component, but the dedicated recovery workflow is not wired into the rendered actions or backed by durable publication records.
- **Deliverables:** feature tests, worker/configuration instructions, database protection verification, admin usage guide, and rollout/rollback documentation are absent. The specification itself is not implementation documentation.

## Correct foundations

- The tab is extracted into a separate component and added to the shared product modal.
- Editorial endpoints and storage are separate from the generic full-product save path.
- The publishing service targets the intended metafield rather than intentionally changing product status or sales channels.
- AI and Shopify operations are server-side, and actor identity comes from admin authentication.
- Generation does not intentionally publish to Shopify, and no required vendor questionnaire was added.

These foundations are useful, but do not offset the build, functional, evidence, integrity and workflow failures above. Correct the blockers, add focused regression tests, and repeat end-to-end acceptance before deployment.
