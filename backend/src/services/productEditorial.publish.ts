import { Attempt, fail, hashContent, hashObject, normalizeFingerprint, publishable, resolveShopifyProductId } from "./productEditorial.domain";
import { beginAttempt, claimAttempt, finishAttempt, getAttempt, getEditorialDraft, markAttempt } from "./productEditorial.store";
import { baselineToken, publicationMessage, readShopifySnapshot, serializeForType, writeShopifyAttempt } from "./productEditorial.shopify";

export async function publishAssessment(id: string, product: Record<string, any>, body: { expectedRevision: number; idempotencyKey: string; baselineToken?: string; replaceExisting?: boolean; allowSingleList?: boolean }, actor: { id: number; name: string }) {
  let attempt = await getAttempt(id, body.idempotencyKey);
  if (attempt && attempt.revision !== body.expectedRevision) fail("This idempotency key belongs to another revision.", 409);
  const shopifyId = resolveShopifyProductId(product);
  if (!shopifyId) fail("No Shopify product is linked. The editorial draft has been preserved.");
  if (attempt && attempt.shopifyProductId !== shopifyId) fail("The product's Shopify linkage changed. Reconcile the original linked product before proceeding.", 409);
  if (!attempt) {
    const draft = await getEditorialDraft(id);
    if (!draft) fail("Save a reviewed draft before publishing.");
    if (draft.revision !== body.expectedRevision || draft.inputFingerprint !== normalizeFingerprint(product)) fail("Saved facts or draft revision changed. Review and save the current assessment first.", 409);
    const { pros, cons } = publishable(draft, body.allowSingleList === true);
    const baseline = await readShopifySnapshot(shopifyId);
    if (!body.baselineToken || body.baselineToken !== baselineToken(baseline)) fail("Shopify content changed or has not been reviewed. Reload the published baseline first.", 409);
    if (baseline.value.trim() && body.replaceExisting !== true) fail("Confirm replacement of the displayed existing Shopify assessment.");
    const serializedPayload = serializeForType(pros, cons, baseline.type);
    const proposed: Attempt = { attemptId: hashObject(body.idempotencyKey), idempotencyKey: body.idempotencyKey, productId: id, shopifyProductId: shopifyId, revision: draft.revision, contentHash: hashContent(serializedPayload), serializedPayload, type: baseline.type, baseline, actorId: actor.id, actorName: actor.name, pros, cons, state: "pending", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    attempt = await beginAttempt(id, draft, proposed);
  }
  if (attempt.state === "conflict") fail("This attempt conflicted with an external edit. Reload and review, then start a new publication.", 409);
  if (attempt.state === "succeeded") return { revision: attempt.revision, message: "This saved revision was already confirmed in Shopify.", alreadyPublished: true };
  const claimed = await claimAttempt(id, attempt.attemptId);
  if (!claimed) fail("Publication is already being reconciled. Retry shortly.", 409);
  const { owner } = claimed;
  try {
    let remote = await readShopifySnapshot(shopifyId);
    if (remote.value !== attempt.serializedPayload || remote.type !== attempt.type) {
      if (baselineToken(remote) !== baselineToken(attempt.baseline)) fail("Shopify content was edited externally. Reload and review before replacing it.", 409);
      await writeShopifyAttempt(attempt);
      remote = await readShopifySnapshot(shopifyId);
      if (remote.value !== attempt.serializedPayload || remote.type !== attempt.type) fail("Shopify has not confirmed the exact approved content. Retry the original request to reconcile.", 502);
    }
    await finishAttempt(id, attempt, owner, remote);
    return { revision: attempt.revision, message: publicationMessage(remote), wasDraft: remote.status === "DRAFT" };
  } catch (error: any) {
    // Keep the immutable attempt and product lock for uncertain outcomes. A retry reads back first.
    await markAttempt(id, attempt.attemptId, owner, error.status === 409 || error.status === 422 ? "conflict" : "uncertain", error.message || "Publication could not be confirmed.").catch(() => {});
    throw error;
  }
}
