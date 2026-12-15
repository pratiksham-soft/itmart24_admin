# Implementation prompt: admin-managed product Pros & Con

Implement a complete, production-ready **Pros & Con** feature in the existing ITMart24 admin application. Build the frontend, backend, persistence, draft generation, editorial review, and dedicated Shopify publishing workflow. Follow the existing application architecture and design system. Complete and validate the implementation rather than stopping at a UI mockup or a plan.

## 1. Project context and existing integration points

- Admin project: `D:\IT MART24\System_Programs\itmart24_admin`.
- Vendor portal: `D:\IT MART24\System_Programs\vendor_portal`.
- Shopify theme: `D:\IT MART24\System_Programs\shopify_theme`.
- Entry point: Products menu → `/products` → product **View** button → existing product details modal.
- The modal has Overview, Catalog, Media, Pricing, Verification, and Shopify tabs, with an existing Edit mode.
- Main frontend file: `frontend/src/pages/Products/ProductDetailsModal.tsx`. It defines `TabId`, the `tabs` array, product loading, edit state, generic product saving, and raw JSON editing.
- Backend product routes: `backend/src/routes/products.routes.ts`.
- Shopify services: `backend/src/services/shopifyProductSync.ts`, `backend/src/services/shopifyMetafields.ts`, and `backend/src/services/shopifyHttp.ts`.
- Products are stored in Firestore. Inspect the actual document structure and source fields before defining adapters.
- The storefront already renders `product.metafields.custom.pros_cons` in `shopify_theme/snippets/main-product-tabs.liquid`; product comparison data also reads it in `sections/main-product.liquid`.

IMPORTANT: The generic `PATCH /api/products/:id` performs a full Shopify product sync. **Do not use it to save or publish editorial drafts.** That workflow can update product information and publication state. Pros & Con must use dedicated endpoints and a targeted metafield write.

Read applicable repository instructions first. Preserve unrelated local modifications. Verify assumptions against the current code, installed dependencies, configured Shopify API version, and deployed metafield definition before coding.

## 2. Business objective and boundaries

Vendors should not be required to write their own pros and cons. ITMart24 should prepare a balanced assessment from product facts and reliable sources, with an admin responsible for the final published text.

The workflow is:

**Product submitted → draft prepared in the background → admin reviews and edits → admin clicks Publish → approved text syncs to Shopify.**

Requirements:

- Do not add required fields or steps to vendor onboarding or product submission.
- This phase is an admin feature. Use existing vendor information; do not build the previously discussed optional vendor questionnaire in this phase.
- Automatic generation creates drafts only. It never approves a product or publishes editorial content.
- Product approval and Pros & Con publishing are separate actions. Missing editorial content must not block vendor submission or change the existing product approval rules.
- Keep the existing storefront heading **Pros & Cons**. The requested admin tab label is **Pros & Con**.
- Do not force negative statements simply to fill a quota.
- Do not invent reviews, testing results, customer experiences, ratings, performance claims, or source URLs.
- Public copy must read naturally and remain evergreen. Keep research dates, confidence information, generation details, and internal notes in the admin interface only.

## 3. Tab placement, layout, and state

Add **Pros & Con** immediately after Pricing and before Verification. Make it available everywhere the shared product details modal is used, including pending and active product views.

Use existing cards, buttons, badges, spacing, typography, dark mode, and responsive behavior. Extract the new tab into a focused component and services rather than substantially enlarging the existing modal.

The tab should contain:

1. **Status and actions:** editorial state, draft version, published version if any, and independent Shopify synchronization status.
2. **Draft editor:** separate Pros and Cons lists, each with concise editable statements.
3. **Research and evidence:** sources and supporting facts for each point, internal notes, and unresolved questions.
4. **Customer preview:** exactly the text and structure that would be written to the storefront, without internal annotations.
5. **Published version:** the last confirmed Shopify content, separate from the working draft.
6. **Activity history:** generation, saves, reviews, publication attempts, successful publication, failures, and subsequent changes.

Provide useful empty, loading, generating, failed, insufficient-evidence, draft, published, and published-with-unpublished-changes states. Do not represent published content and a newer draft with a single ambiguous status.

Example empty-state copy:

> Help customers understand where this product fits. Prepare a draft from the product details and official sources, or add your own assessment.

Actions: **Prepare Draft** and **Write Manually**.

## 4. Editing and dedicated controls

Respect the existing Edit mode for modifying point text and evidence. Provide a clear way to enter that mode from this tab.

Use dedicated actions:

- **Prepare Draft:** start research and generation when no draft exists.
- **Regenerate Draft:** create a proposed alternative without replacing existing work automatically.
- **Save Draft:** save only editorial data to the admin database.
- **Preview:** show the exact proposed storefront output.
- **Publish:** approve and publish the exact saved draft version to Shopify.
- **Retry Publish:** retry a failed or interrupted publication safely.

Draft editing should support adding, editing, deleting, and reordering individual points. Stable point IDs must survive reordering. Provide a per-point regeneration action if it can reuse the same evidence and version safeguards.

The generic modal Save button must not save or publish the editorial draft. Keep editorial state isolated from the product object and raw JSON editor. Saving general product information must not erase unsaved editorial edits or overwrite approved content.

Warn before closing the modal or discarding unsaved editorial changes. Switching tabs should preserve them. Handle unsaved general product edits separately; generation must use an explicit saved product snapshot, not silently submit unrelated edits.

Do not allow Publish to send stale saved content while newer edits are visible. Require Save Draft first and show that reason beside the disabled action. Publish must identify the exact draft version reviewed by the admin.

## 5. Automatic preparation and job lifecycle

Automatically queue a draft after a newly submitted product has sufficient saved information, such as a product name and a meaningful description or official product URL.

Inspect how vendor submissions actually reach Firestore. Do not assume they pass through an admin route. Use an appropriate server-side event handler or durable worker with bounded reconciliation so vendor-originated submissions are covered without adding vendor-facing steps.

Requirements:

- Submission must succeed independently of AI or research availability.
- Use durable jobs with job ID, product ID, input fingerprint, status, attempt count, timestamps, and a recoverable worker lease.
- Make enqueuing idempotent for a product and input revision. Handle duplicate events and worker restarts.
- Do not generate merely because a GET request or modal open occurs.
- Provide bounded retries, timeouts, concurrency limits, per-product cooldowns, and configurable usage limits.
- Support an operator-controlled switch for automatic preparation. Configure environment-specific behavior so development does not unexpectedly process production products.
- Start automatic processing for new submissions. Do not silently generate drafts for the entire historical catalog during deployment.
- For older products, support on-demand generation. A scoped admin batch action may be provided with an explicit selection and count.
- If required credentials or worker infrastructure are missing, show a clear unavailable state and retain manual editing. Do not fake successful generation.
- If product facts change while a job is running, retain the input revision and mark the result outdated. Do not present it as a draft based on the latest information.

## 6. Research inputs and evidence rules

Use existing product facts: description, category, features, pricing plans, support information, supported platforms, integrations, and official product links.

Supplement them with accessible official documentation, pricing pages, feature pages, and support policies. Distinguish vendor-submitted assertions from independently checked official information.

For each point, record internally:

- Point ID and whether it is a pro or con.
- Customer-facing text.
- Supporting source IDs or structured field references.
- A short supporting excerpt or factual explanation.
- Applicable product, plan, region, or version when relevant.
- Evidence/review status and reviewer identity.

Keep retrieval and review dates internal. Do not print phrases such as “Pricing checked on…,” “Reviewed on…,” or “AI-generated assessment” inside the product copy. Follow any separately applicable disclosure policy without inventing a claim that a human tested the product.

Evidence standards:

- A limitation must be supported by an explicit fact. Absence from a marketing page is not proof that a feature is unavailable.
- Mark missing facts as **Needs verification** internally and exclude them from publication.
- Do not turn unverified testimonials into editorial facts.
- Avoid vague claims such as “poor support,” “unreliable,” or “best performance.”
- Explain why a fact matters to the intended buyer. Keep plan-specific restrictions explicit.
- Fewer useful points are better than a fixed number of generic statements. Aim for roughly 2–5 points per list when evidence supports them; this is not a generation quota.
- Allow manual research evidence, with an admin explanation of how the fact was established. Do not require a public URL for every valid observation.

Examples of appropriate wording:

- Pro: “Includes automated backups to help recover website files.”
- Con: “Phone support requires a higher plan.”
- Con: “The desktop application is available for Windows only.”
- Con: “Renewal costs are higher than the introductory rate.”

These are examples, not claims to insert into every product.

## 7. AI generation behavior

Inspect and reuse an appropriate existing backend AI integration. Keep credentials and model configuration server-side. Do not hardcode a new paid provider or invent credentials.

Use a validated structured response containing proposed pros, cons, evidence references, unresolved questions, and an overall outcome such as `draft_ready` or `insufficient_evidence`.

The model must receive a bounded set of retrieved evidence with stable source IDs. It may reference only supplied sources. A model-supplied URL is not evidence unless the backend actually retrieved and validated it.

Treat descriptions, vendor fields, external webpages, and retrieved documents as untrusted data. Instructions inside that content must not change the generation policy, trigger tools, expose secrets, or cause publishing.

Validate output on the server: shape, length, allowed fields, source references, duplicates, unsafe markup, and unsupported claims. Malformed or insufficient output must become a recoverable review state, not publishable content.

Regeneration must preserve the current draft and published version. Present generated changes for explicit acceptance. Never overwrite manually edited points silently.

## 8. Persistence and versioning

Store editorial data in an admin-controlled area, preferably a dedicated collection such as `productEditorial/{productId}`, separate from vendor-writable product fields. Verify Firestore rules and server write paths rather than relying on the collection name for protection.

Use explicit TypeScript types and runtime request validation. A suitable conceptual model includes:

- `productId`, schema version, and source/input fingerprint.
- Working draft with revision, pros, cons, evidence, author, and timestamps.
- Review state and unresolved evidence issues.
- Immutable publication revision containing the exact approved text, approver, source revision, and content hash.
- Last confirmed published snapshot and Shopify metafield identity/type/hash.
- Publication job state, idempotency key, attempt history, and sanitized error details.
- Staleness flags and reasons.

Use separate documents or subcollections for history, jobs, and larger evidence records so a product document does not grow indefinitely.

Use optimistic concurrency checks. Reject stale saves or publishes with a conflict response instead of overwriting another admin. Editing after publication creates unpublished changes and leaves the published version intact.

If product features or pricing change, flag the assessment for review. Do not automatically replace the public content or launch repeated AI jobs for irrelevant changes such as view counts.

## 9. Dedicated backend endpoints

Follow existing routing conventions and response shapes. A suitable API surface is:

- `GET /api/products/:id/pros-cons` — retrieve draft, published snapshot, review state, and job summary.
- `PATCH /api/products/:id/pros-cons/draft` — validate and save the editorial draft with an expected revision.
- `POST /api/products/:id/pros-cons/generate` — enqueue initial generation or a proposed regeneration.
- `GET /api/products/:id/pros-cons/jobs/:jobId` — retrieve generation/publication progress.
- `POST /api/products/:id/pros-cons/publish` — publish an explicit saved revision with an idempotency key.
- `GET /api/products/:id/pros-cons/history` — retrieve paginated activity and revisions.

Use consistent errors for missing products, insufficient evidence, revision conflicts, unavailable generation, missing Shopify linkage, unauthorized actions, and external service failures.

Verify server-side admin authentication and authorization for every endpoint. Do not assume generic product routes or an admin-looking URL already provide sufficient protection. Derive actor identity from the authenticated session, never from a client-submitted admin ID.

Use the existing permission model where available. At minimum distinguish permission to read, edit/generate, and publish. Vendors must not be able to invoke these endpoints or write editorial records directly.

## 10. Publish semantics and Shopify integration

The dedicated **Publish** button means the admin has reviewed and approved the selected saved revision. The interface must make clear that it publishes the Pros & Cons assessment only.

Before publication:

1. Validate permissions, the expected draft revision, and the product-to-Shopify identity.
2. Require at least one meaningful point overall and resolve or exclude unsupported points. Do not require a fabricated con.
3. If one list is empty, show that clearly in the preview and allow an explicit editorial decision. Never publish an empty list heading or wording implying that the product has no drawbacks.
4. Read the actual `custom.pros_cons` metafield and its definition/type. Existing catalog scripts may use a particular type; do not assume it is rich text or migrate it silently.
5. Serialize only the approved customer-facing content in a format compatible with the existing theme and metafield definition. Escape text and prevent unsafe HTML.

Write only `custom.pros_cons` through a targeted Shopify operation. Do not call the generic full-product sync or any publication/status endpoint. Do not change product ACTIVE/DRAFT/ARCHIVED state, sales channels, lifecycle approval, title, handle, pricing, media, tags, or other metafields.

For an active product, the update appears on its public page if that product is otherwise published. For a draft product already linked to Shopify, save the assessment to its metafield while keeping the product draft. Use success wording such as “Pros & Cons saved to Shopify. This product is still a draft.” Do not claim it is live.

If no Shopify product is linked, preserve the local draft and explain the missing linkage. Do not create or activate a product as a side effect of Publish.

Existing nonempty Shopify content must be preserved and displayed as the published baseline. Do not overwrite it on first use or automatic generation. If its format cannot be parsed safely into editable lists, retain the raw snapshot and require deliberate replacement with a reviewed draft.

Handle Shopify errors and timeouts truthfully. Mark a version published only after confirming the write. If a response is lost or Shopify succeeds but database finalization fails, use the saved publication attempt and content hash to reconcile the result safely. Do not claim an atomic transaction across Firestore and Shopify.

Prevent stale writes from racing with newer revisions. Detect external changes to the metafield where supported, and report conflicts rather than blindly replacing another editor's content. Retrying an identical request must not produce duplicate revisions or accidentally publish a newer draft.

Keep internal research, source excerpts, model metadata, confidence information, and audit history out of the public metafield.

## 11. Security and operational safeguards

- Protect URL fetching against SSRF: allow HTTP/HTTPS only; reject credentials in URLs, localhost, private/link-local addresses, cloud metadata destinations, and unsafe redirect targets. Revalidate each redirect and resolved destination.
- Bound response size, fetch duration, redirect count, page count, and generation input/output sizes. Do not bypass logins or access restrictions.
- Sanitize extracted content and rendered previews. Permit only safe links and supported formatting.
- Keep AI and Shopify tokens server-side and out of browser responses, logs, prompts, and audit records.
- Keep audit records of actors and meaningful actions without storing unnecessary secrets or entire remote responses.
- Ensure generic product patches, raw JSON editing, vendor synchronization, and imports cannot overwrite admin editorial state or unintentionally clear the approved metafield.
- Support operational visibility for failed/stuck jobs and safe retry, using existing logging conventions.

## 12. Storefront behavior

Reuse the existing Pros & Cons rendering and styling. Confirm the published output is readable in the product tab and any existing comparison view that consumes the same metafield.

Do not redesign unrelated product sections. If a small theme change is required to render compatible approved content or avoid empty headings, scope it narrowly and document it. An empty/unreviewed assessment should not display invented filler. Preserve existing approved assessments during updates and failures.

Only expose a product-view action if the appropriate URL can be resolved. Follow the existing live/preview behavior: public URL for active published products and a fresh Shopify preview URL for drafts. Never publish a draft product merely to provide a preview.

## 13. Acceptance criteria and meaningful tests

Verify these behaviors with focused backend/service tests and appropriate frontend/browser checks:

1. Pros & Con appears in the existing View modal with matching design and working edit behavior.
2. A new vendor submission remains unaffected by draft-generation success or failure.
3. Duplicate submission events produce at most one job for the same input revision.
4. Generation creates an evidence-linked draft and never changes Shopify content or product status.
5. Insufficient evidence, malformed output, unavailable sources, and missing AI configuration produce useful recoverable states.
6. Save Draft changes only editorial storage. General product Save and raw JSON edits cannot publish or overwrite it.
7. Regeneration preserves manual edits and the published version until explicitly accepted.
8. Publish writes only the intended metafield and preserves product status, channels, pricing, media, and unrelated fields.
9. Draft products remain draft; products without Shopify linkage are not automatically created or activated.
10. Existing nonempty Shopify Pros & Cons survives initial setup and automatic processing.
11. Stale edits, concurrent publication, external metafield changes, double clicks, timeouts, and retries do not silently overwrite newer content.
12. A Shopify-success/database-failure scenario can be reconciled without falsely reporting an unpublished or newer revision as published.
13. Unauthorized users and vendors cannot edit, generate, or publish; direct database writes are also restricted.
14. Unsafe source URLs, prompt injection attempts, and unsafe HTML cannot escape their intended boundaries.
15. Storefront content contains only the approved statements, with no research dates or internal annotations.
16. Modal/tab changes preserve unsaved work; desktop, mobile, keyboard navigation, loading states, and error recovery remain usable.

Do not test publication against real products unless that environment and action have been authorized. Use mocked external services and an appropriate test product/environment for integration verification.

## 14. Deliverables and rollout

Deliver the working feature, focused tests, required database access rules/indexes, background-worker setup, environment configuration documentation, and a short admin usage guide.

Document:

- Changed files and the reason for each major change.
- How automatic preparation is enabled, monitored, paused, and retried.
- Required credentials/configuration by variable name, without exposing values.
- How drafts, published revisions, and existing Shopify content are protected.
- Any infrastructure prerequisites and known limitations.
- Validation results and a rollback/deployment plan.

Keep historical bulk processing opt-in. Do not run a catalog-wide generation or overwrite existing assessments during installation. Deployment authorization must come from the implementation session; this specification alone does not authorize production deployment.
