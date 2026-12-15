# Product assessment operation

The admin feature uses a separate editorial collection and dedicated metafield publisher. Product approval remains separate. No historical catalog generation or production deployment is performed by installing this code.

## Before enabling preparation

1. Build the admin frontend/backend and run the editorial regression tests. `frontend/tests/prosCons.browser.cjs` exercises the actual product modal with mocked API traffic; pass a path to an installed Playwright/Playwright Core package as its first argument if it is not on the module path.
2. Deploy the updated rules and indexes from the **vendor_portal** Firebase project configuration, after confirming its target project matches the admin backend's `FIREBASE_PROJECT_ID`. `vendor_portal/firestore.rules` is canonical; the admin copy matches it. The change denies all direct client access to `productEditorial`, `_productEditorialJobs`, and `_productEditorialWorker`, including descendants, while preserving the existing portal access rules for other collections. This is not a broader audit of the legacy portal rules. Verify the deployed rules and vendor access in the intended environment.
3. Supply the settings shown in `backend/pros-cons.env.example` through the backend's existing environment loader. `PROS_CONS_FIREBASE_PROJECT_ID` must equal the intended `FIREBASE_PROJECT_ID`; otherwise the worker remains disabled. Jobs and submission cursors are scoped by `APP_ENV`/`NODE_ENV`. Do not configure development as production when sharing a database.
4. Configure the existing selected AI provider and its credentials. OpenAI uses the existing `OPENAI_API_KEY`; Groq uses the existing provider configuration and a configured Groq text model. No new credentials belong in the browser. Ensure Shopify permissions can read the product/metafield definition and write its metafield, and the effective Shopify API supports `compareDigest` (introduced in 2024-07). An unsupported query fails without a blind-write fallback.
5. Set `PROS_CONS_WORKER_ENABLED=true` and restart the backend for on-demand preparation. Set `PROS_CONS_AUTO_PREPARE_ENABLED=true` only when ready to process **new** submissions. Neither switch is enabled by default. The worker starts independently of analytics/blog scheduler initialization.

The first automatic reconciliation stores an activation timestamp. Existing products before that timestamp are excluded. A bounded scan of root `products.createdAt`, which the vendor writes directly with a server timestamp, detects new vendor submissions. A cursor and short overlap window handle pagination and delayed timestamps; deterministic jobs and transactions deduplicate them. Products must already contain sufficient saved facts to qualify. Later completion of a much older incomplete submission can be handled with Prepare Draft; it does not launch a historical backfill.

The worker polls every 15 seconds, renews leases while processing, caps concurrency at 1–5, observes a daily environment-scoped budget, and retries transient failures at most five times. It never writes Shopify or replaces a current draft. Pausing automatic preparation stops new automatic enqueueing; disable the worker/restart to pause job execution too. Already-running operations finish or recover after lease expiry. Do not delete durable attempt records to clear an uncertain publication.

## Admin workflow

Open Products → View → Pros & Con. Admin/owner roles can read, edit and publish; editors can read/edit/generate; moderators can read. Other roles have no editorial access.

Use Write Manually or Prepare Draft. Preparation runs in the background and returns a proposal. Compare it with the current draft, then accept or reject it. Acceptance replaces the working draft only after confirmation and a revision/facts check. Published content stays intact.

Add source excerpts or manual research explanations. Link supporting sources to each point, state applicable plans/regions, and choose Needs verification, Verified by me, or Exclude from publication. Save Draft records reviewer identity on the server. Editing verified claims or their evidence invalidates the review; save and re-review the changed facts. Resolve research questions. A missing con is acceptable when the admin explicitly approves a one-list assessment.

Preview the customer output, review the full existing Shopify assessment and explicitly approve its replacement. Publish sends the exact saved revision only to `custom.pros_cons`. Existing multiline/rich-text definitions are supported without migrating them. Unknown types preserve their existing content and require an appropriate serializer before publication. Draft products stay draft.

Switching tabs keeps local changes. Closing via any modal path warns before discarding dirty edits. Save conflicts retain local work; use Reload saved data only after choosing whether to discard/reapply it. General product saving cannot publish editorial content.

## Publication failures and recovery

Publication stores its immutable payload and idempotency key before writing, acquires a per-product attempt lease, and uses the reviewed Shopify compare digest. After writing, it reads back the exact value/type and finalizes publication/history transactionally.

Retry Publish reuses the original attempt and payload. An uncertain remote response or database failure keeps the product locked against newer editorial writes until reconciliation. A retry reads the current remote value first: matching content finalizes locally without rewriting; the original unchanged baseline permits a conditional retry; an external change produces a conflict and preserves that remote content. Concurrent attempts cannot claim the same product. Expired attempts can be retried after their 90-second ownership window.

External-edit conflicts require Reload saved data and another explicit review/replacement decision. A previously succeeded key refers only to its original revision, even if a newer draft exists. Published revisions are retained under their attempt identities as well as a current pointer. Activity history records one successful publication event per attempt.

Monitor `_productEditorialJobs` for failed/outdated jobs and `productEditorial/{id}/publicationAttempts` for uncertain attempts. Keep these records private. Operator errors are sanitized; inspect normal server configuration/logging rather than exposing provider responses in the browser. A failed generation can be retried through a new Prepare/Regenerate request after the cooldown, subject to the daily limit.

## Release and rollback

Deploy backend, frontend and matching database configuration together. Validate against an authorized test product before enabling automatic production processing. A local build or mocked browser test does not verify live credentials, deployed access rules, indexes or Shopify writes.

To roll back processing, disable both switches and restart. Preserve editorial records, immutable publications and attempts, and keep the private collection restrictions in place. Reverting application code does not automatically restore a prior Shopify value; any restoration is a separate reviewed targeted metafield operation. Never reactivate legacy blanket database rules as a rollback step.
