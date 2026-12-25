import { randomUUID } from "crypto";
import {
  BodyApproved, BodyAttempt, BodyDraft, BodyLease, BodyOwnership,
  bodyHashContent, bodyInputFingerprint, bodyIsApprovedAndOwned,
  bodyLeaseExpired, bodySourceFactsFingerprint,
  isBodyStateProtective,
  validateBodyHtml, resolveBodyProductIdentity, bodyNewProductEligible,
  bodyProductCreationEligible, type BodyProductCreationIntent,
} from "./productEditorial.body.domain";
import {
  acquireBodyCoordination,
  approveBody as storeApproveBody,
  beginBodyAttempt,
  claimBodyAttempt,
  getBodyAttempt,
  getBodyDraft,
  getBodyLease,
  getBodyOwnership,
  markBodyAttempt,
  markBodyOwnershipReviewRequired,
  readBodyOwnershipDecision,
  releaseBodyLease,
  releaseBodyOwnership as storeReleaseBodyOwnership,
  renewBodyLease,
  rollbackBodyOwnership as storeRollbackBodyOwnership,
  saveBodyDraft,
  resolveBodyWriteGuard,
  inspectBodyWriteGuard,
  markBodyOwnershipUncertain,
  executeBodyProductMutation,
  enterBodyPublication,
  failBodyDispatch,
  completeBodyNoDispatch, recordBodyAuxiliaryFailure, renewBodyPublicationContext,
  captureBodyPublicationBaseline, verifyBodyPublication, reconcileBodyPublication, getConfirmedBodyPublication,
  type BodyGuardResolutionEvidence,
} from "./productEditorial.body.store";
import { fail, hashContent, revision, safeId } from "./productEditorial.domain";
import { firestore } from "../config/firebaseAdmin";

const BODY_LEASE_TTL_MS = 300000;

export type { BodyGuardResolutionEvidence };

export type BodySyncDecision = {
  omitBodyHtml: boolean;
  reason: "unowned" | "approvedOwned" | "ownershipUnavailable" | "ownershipMalformed" | "protectionActive";
  ownership?: BodyOwnership | null;
  lease?: BodyLease | null;
  /* Authoritative Shopify target established inside the coordination transaction. */
  shopifyProductId?: number | null;
  /* Internal fail-closed signals used by routes to return non-200 statuses.
     Never exposed to callers that acquire leases. */
  _failClosed?: boolean;
  _httpStatus?: number;
};

export type BodyPublishResult = {
  revision: number;
  bodyHash: string;
  publicationAttemptId: string;
  state: "succeeded" | "uncertain" | "failed";
  message: string;
};

export type BodySyncDecisionHandle = BodySyncDecision & {
  releaseLease?: () => Promise<void>;
  resolveWriteGuard?: () => Promise<boolean>;
  beginDispatch?: (details: { requestTarget: number | null; requestKind: "productUpdate" | "productCreate" }) => Promise<void>;
  executeProductMutation?: (payload: Record<string, unknown>) => Promise<import("axios").AxiosResponse>;
  failDispatch?: (state: "failed" | "uncertain", reason: string) => Promise<void>;
  completeNoDispatch?: (reason: "noExistingTarget" | "existingTargetNoUpdate" | "noActiveStatus" | "preDispatchFailure") => Promise<void>;
  operationId?: string;
  authoritativeProduct?: Record<string, any>;
  recordAuxiliaryFailure?: (persistence?: boolean) => Promise<void>;
};

export const resolveBodySyncDecision = async (
  adminDocumentId: string,
  actorContext: { id: number; name: string; mode: "sync" | "publish" | "replace" | "rollback" | "release"; acquireLease?: boolean },
  options: { acquireLease?: boolean; expectedShopifyProductId?: number | null; allowCreate?: boolean; creationIntent?: BodyProductCreationIntent } = {},
): Promise<BodySyncDecisionHandle> => {
  const { acquireLease = true } = options;
  const holder = `sync-${actorContext.id}`;

  /* IV-01 preserved: a genuinely read-only inspection path. No lease, no
     guard mutation, no executable callbacks. */
  if (!acquireLease) {
    let ownershipDecision;
    try {
      ownershipDecision = await readBodyOwnershipDecision(adminDocumentId);
    } catch (error) {
      return { omitBodyHtml: true, reason: "ownershipUnavailable", ownership: null, lease: null, _failClosed: true, _httpStatus: 503 };
    }

    let guardState: "absent" | "active" | "resolved" | "ambiguous" = "ambiguous";
    let guardReadError: unknown = null;
    try {
      guardState = await inspectBodyWriteGuard(adminDocumentId);
    } catch (error) {
      guardReadError = error;
    }
    if (guardState === "ambiguous" || (guardReadError !== undefined && guardReadError !== null)) {
      return { omitBodyHtml: true, reason: "ownershipUnavailable", ownership: null, lease: null, _failClosed: true, _httpStatus: 503 };
    }
    if (guardState === "active") {
      return { omitBodyHtml: true, reason: "protectionActive", ownership: ownershipDecision.ownership ?? null, lease: null };
    }
    if (ownershipDecision.outcome === "absent") {
      return { omitBodyHtml: false, reason: "unowned", ownership: null, lease: null };
    }
    if (ownershipDecision.outcome === "unowned") {
      return { omitBodyHtml: false, reason: "unowned", ownership: ownershipDecision.ownership ?? null, lease: null };
    }
    if (ownershipDecision.outcome === "protected") {
      /* Phase 4C.3A-1 preservation: malformed protected metadata is unavailable
         status, never ordinary approvedOwned 200, while still omitting the body. */
      if (!ownershipDecision.metadataValid) {
        return { omitBodyHtml: true, reason: "ownershipMalformed", ownership: null, lease: null, _failClosed: true, _httpStatus: 503 };
      }
      return { omitBodyHtml: true, reason: "approvedOwned", ownership: ownershipDecision.ownership ?? null, lease: null };
    }
    return { omitBodyHtml: true, reason: "ownershipUnavailable", ownership: null, lease: null, _failClosed: true, _httpStatus: 503 };
  }

  /* IV-03: one fresh server-generated operation identity per logical
     operation, carried through acquisition, execution, renewal and cleanup. */
  const operationId = `sync-op-${randomUUID()}`;
  const acquisition = await acquireBodyCoordination({
    productId: adminDocumentId,
    mode: actorContext.mode,
    holder,
    ttlMs: BODY_LEASE_TTL_MS,
    operationId,
    allowCreate: options.allowCreate === true,
    creationIntent: options.creationIntent,
    expected: {
      adminDocumentId,
      ...(options.expectedShopifyProductId != null ? { shopifyProductId: options.expectedShopifyProductId } : {}),
    },
  });
  const decision = acquisition.ownershipDecision;
  const coordinatedShopifyProductId = acquisition.guard.shopifyProductId ?? null;
  const releaseLease = async () => { await releaseBodyLease(adminDocumentId, holder, operationId); };
  const resolveWriteGuard = async () => resolveBodyWriteGuard(adminDocumentId, holder, operationId);
  const executeProductMutation = async (payload: Record<string, unknown>) => executeBodyProductMutation(adminDocumentId, holder, operationId, payload);
  const failDispatch = async (dispatchState: "failed" | "uncertain", reason: string) => {
    await failBodyDispatch(adminDocumentId, holder, operationId, dispatchState, reason);
  };
  const completeNoDispatch = async (reason: "noExistingTarget" | "existingTargetNoUpdate" | "noActiveStatus" | "preDispatchFailure") => {
    await completeBodyNoDispatch(adminDocumentId, holder, operationId, reason);
  };

  const handle = { releaseLease, resolveWriteGuard, executeProductMutation, failDispatch, completeNoDispatch, operationId, shopifyProductId: coordinatedShopifyProductId, authoritativeProduct: acquisition.authoritativeProduct, recordAuxiliaryFailure: (persistence = false) => recordBodyAuxiliaryFailure(adminDocumentId,holder,operationId,persistence) };

  if (decision.outcome === "protected") {
    if (!decision.metadataValid) {
      /* Ordinary body-omitting sync may proceed; authoritative modes are
         rejected by the store before this point. */
      return { ...handle, omitBodyHtml: true, reason: "ownershipMalformed", ownership: decision.ownership ?? null, lease: acquisition.lease, _failClosed: true, _httpStatus: 503 };
    }
    return { ...handle, omitBodyHtml: true, reason: "approvedOwned", ownership: decision.ownership ?? null, lease: acquisition.lease };
  }
  return { ...handle, omitBodyHtml: false, reason: "unowned", ownership: decision.ownership ?? null, lease: acquisition.lease };
};

export const createBodyDraft = async (
  adminDocumentId: string,
  product: Record<string, any>,
  body: { bodyHtml: string; expectedRevision: number; shopifyProductId?: number | null; handle?: string | null; baseSourceFactsFingerprint?: string | null },
  actor: { id: number; name: string },
): Promise<BodyDraft> => {
  validateBodyHtml(body.bodyHtml, "bodyHtml");
  product = await authoritativeProduct(adminDocumentId);
  const shopifyProductId = resolveBodyProductIdentity(product, adminDocumentId);
  if (!shopifyProductId || (body.shopifyProductId != null && body.shopifyProductId !== shopifyProductId)) fail("Draft identity differs from authoritative linkage.",409);
  const handle = body.handle ?? (typeof product.shopify?.identifiers?.handle === "string" ? product.shopify.identifiers.handle : product.handle ?? "");
  const sourceFactsFingerprint = body.baseSourceFactsFingerprint ?? bodySourceFactsFingerprint(product);
  const draft: BodyDraft = {
    revision: 0,
    shopifyProductId,
    handle,
    bodyHtml: body.bodyHtml,
    bodyHash: bodyHashContent(body.bodyHtml),
    sourceFactsFingerprint,
    inputFingerprint: bodyInputFingerprint({ bodyHtml: body.bodyHtml, shopifyProductId, handle, sourceFactsFingerprint }),
    proposedBy: actor.id,
    proposedByName: actor.name,
    proposedAt: new Date().toISOString(),
    expectedRevision: revision(body.expectedRevision),
    baseSourceFactsFingerprint: body.baseSourceFactsFingerprint ?? null,
  };
  return saveBodyDraft(adminDocumentId, draft, draft.expectedRevision, actor.id);
};

export const approveBodyRevision = async (
  adminDocumentId: string,
  product: Record<string, any>,
  body: {
    revision: number;
    expectedRevision: number;
    bodyHtml: string;
    shopifyProductId: number;
    shopifyGraphqlId: string;
    handle: string;
    sourceFactsFingerprintAtApproval?: string;
    inputFingerprint?: string;
  },
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  product = await authoritativeProduct(adminDocumentId);
  const numericShopifyId = resolveBodyProductIdentity(product, adminDocumentId);
  if (!numericShopifyId || body.shopifyProductId !== numericShopifyId || body.shopifyGraphqlId !== `gid://shopify/Product/${numericShopifyId}`) fail("Approved identity differs from authoritative linkage.",409);

  const approval: BodyApproved = {
    revision: revision(body.revision),
    bodyHtml: body.bodyHtml,
    bodyHash: bodyHashContent(body.bodyHtml),
    sourceFactsFingerprint: body.sourceFactsFingerprintAtApproval ?? bodySourceFactsFingerprint(product),
    inputFingerprint: body.inputFingerprint ?? bodyInputFingerprint({
      bodyHtml: body.bodyHtml,
      shopifyProductId: body.shopifyProductId,
      handle: body.handle,
      sourceFactsFingerprint: body.sourceFactsFingerprintAtApproval ?? bodySourceFactsFingerprint(product),
    }),
    approverId: actor.id,
    approverName: actor.name,
    approvedAt: new Date().toISOString(),
    expectedRevision: revision(body.expectedRevision),
    shopifyProductId: body.shopifyProductId,
    shopifyGraphqlId: body.shopifyGraphqlId,
    handle: safeId(body.handle),
    adminDocumentId,
    sourceFactsFingerprintAtApproval: body.sourceFactsFingerprintAtApproval ?? bodySourceFactsFingerprint(product),
  };

  return (await storeApproveBody(adminDocumentId, approval, actor)) as unknown as BodyOwnership;
};

export const publishApprovedBody = async (
  adminDocumentId: string,
  product: Record<string, any>,
  body: {
    idempotencyKey: string;
    expectedRevision: number;
    replaceExisting?: boolean;
    baselineToken?: string;
  },
  actor: { id: number; name: string },
  writeShopifyBody: (shopifyProductId: number, bodyHtml: string, expectedHash: string) => Promise<{ confirmed: boolean; remoteHash?: string | null; readback?: Record<string, unknown> | null }>,
): Promise<BodyPublishResult> => {
  const ownership = await getBodyOwnership(adminDocumentId);
  if (!ownership || !bodyIsApprovedAndOwned(ownership)) fail("No active approved body ownership to publish.", 409);
  if (!["approved", "publicationConfirmed", "publicationPending", "publicationUncertain"].includes(ownership.ownershipState)) fail("Current body ownership requires review before publication.", 409);
  if (ownership.bodyRevision !== body.expectedRevision) fail("Expected revision does not match the approved body revision.", 409);
  if (!ownership.bodyHtml || ownership.bodyHash !== bodyHashContent(ownership.bodyHtml)) fail("Approved body hash integrity check failed.", 409);

  product = await authoritativeProduct(adminDocumentId);
  const shopifyProductId = resolveBodyProductIdentity(product,adminDocumentId);
  if (!shopifyProductId || ownership.shopifyProductId !== shopifyProductId || ownership.shopifyGraphqlId !== `gid://shopify/Product/${shopifyProductId}`) fail("Approved publication identity differs from current linkage.",409);
  const operationId = `publish-op-${randomUUID()}`;
  const attemptId = hashContent(JSON.stringify({ idempotencyKey: body.idempotencyKey, revision: ownership.bodyRevision, productId: adminDocumentId }));
  const attempt: BodyAttempt = {
    attemptId,
    idempotencyKey: body.idempotencyKey,
    productId: adminDocumentId,
    shopifyProductId,
    revision: ownership.bodyRevision,
    bodyHash: ownership.bodyHash,
    serializedPayload: ownership.bodyHtml,
    state: "pending",
    actorId: actor.id,
    actorName: actor.name,
    operationId,
    baseline: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    error: null,
    leaseOwner: null,
    leaseExpiresAt: null,
  };

  let existing = await getBodyAttempt(adminDocumentId, attemptId);
  const resuming = !!existing;
  if (existing && existing.revision !== attempt.revision) fail("This idempotency key belongs to another body revision.", 409);
  if (!existing) {
    existing = await beginBodyAttempt(adminDocumentId, { ...ownership, revision: ownership.bodyRevision ?? 0, bodyHtml: ownership.bodyHtml ?? "", sourceFactsFingerprint: ownership.sourceFactsFingerprint ?? "", inputFingerprint: ownership.inputFingerprint ?? "", expectedRevision: ownership.bodyRevision ?? 0 } as unknown as BodyDraft, attempt);
  }
  if (existing.state === "conflict") fail("This body publication attempt conflicted with an external edit. Reload and review, then start a new publication.", 409);
  if (existing.state === "uncertain" || resuming && existing.state === "pending") {
    await reconcileBodyPublication(adminDocumentId, attemptId, actor.id);
    return { revision: attempt.revision, bodyHash: attempt.bodyHash, publicationAttemptId: attemptId, state: "succeeded", message: "The original publication was independently reconciled without repeating its write." };
  }
  if (existing.state === "succeeded") {
    await getConfirmedBodyPublication(adminDocumentId, attemptId, actor.id);
    return { revision: attempt.revision, bodyHash: attempt.bodyHash, publicationAttemptId: attemptId, state: "succeeded", message: "This publication already has a verified independent-readback receipt. No write was repeated." };
  }

  /* IV-03: atomic lease + guard acquisition under one operation identity.
     A conflicting live lease, unresolved persistent guard or unresolved
     publication attempt aborts publication before any Shopify write. */
  const holder = `publish-${actor.id}`;
  const acquisition = await acquireBodyCoordination({
    productId: adminDocumentId, mode:"publish", holder, ttlMs:BODY_LEASE_TTL_MS, operationId,
    expectedRevision:ownership.bodyRevision, bodyHash:ownership.bodyHash,
    expected:{adminDocumentId,shopifyProductId}, allowActiveAttemptId:attempt.attemptId,
  });
  const context = {holder,operationId,leaseId:acquisition.lease.leaseId};
  let claimOwner: string | null = null;
  let keepUnresolvedLease = false;
  try {
    const claimed = await claimBodyAttempt(adminDocumentId,attempt.attemptId,context);
    if (!claimed) fail("Publication execution claim could not be obtained.",409);
    claimOwner = claimed.owner;
    if (!await renewBodyPublicationContext(adminDocumentId,attempt.attemptId,claimOwner,context,BODY_LEASE_TTL_MS)) fail("Publication execution context expired.",409);
    await captureBodyPublicationBaseline(adminDocumentId,attempt.attemptId,claimOwner,context);
    await enterBodyPublication(adminDocumentId,holder,operationId);
    // Mutation echoes and callback claims never confirm publication. Even an
    // uncertain write is reconciled by a separate provider read before retry.
    let writeError: unknown;
    try { await writeShopifyBody(shopifyProductId,ownership.bodyHtml,ownership.bodyHash); } catch (error) { writeError = error; }
    try { await verifyBodyPublication(adminDocumentId,attempt.attemptId,claimOwner,context); }
    catch (error) {
      if (writeError) throw writeError;
      try { await markBodyOwnershipUncertain(adminDocumentId,attempt.attemptId,"Independent publication readback could not confirm the approved body and protected baseline.",{...context,claimOwner}); } catch {}
      keepUnresolvedLease = true;
      return {revision:attempt.revision,bodyHash:attempt.bodyHash,publicationAttemptId:attempt.attemptId,state:"uncertain",
        message:"Publication remains guarded; retry the same publication to perform readback-only reconciliation."};
    }
    return {revision:attempt.revision,bodyHash:attempt.bodyHash,publicationAttemptId:attempt.attemptId,state:"succeeded",
      message:"Approved body independently read back with protected fields unchanged."};
  } catch (error: any) {
    if (claimOwner) {
      try { await markBodyOwnershipUncertain(adminDocumentId,attempt.attemptId,"Publication outcome could not be established.",{...context,claimOwner}); } catch {}
    }
    throw error;
  } finally {
    if (!keepUnresolvedLease) { try { await releaseBodyLease(adminDocumentId,holder,operationId); } catch {} }
  }

};

export const replaceBodyOwnership = async (
  adminDocumentId: string,
  product: Record<string, any>,
  body: {
    revision: number;
    expectedRevision: number;
    bodyHtml: string;
    shopifyProductId: number;
    shopifyGraphqlId: string;
    handle: string;
    sourceFactsFingerprintAtApproval?: string;
    inputFingerprint?: string;
  },
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  const ownership = await getBodyOwnership(adminDocumentId);
  if (!ownership || !bodyIsApprovedAndOwned(ownership)) fail("No active approved body ownership to replace.", 409);
  if (ownership.bodyRevision !== body.expectedRevision) fail("Expected revision does not match the current approved body revision.", 409);
  return approveBodyRevision(adminDocumentId, product, body, actor);
};

export const releaseBodyOwnership = async (
  adminDocumentId: string,
  actor: { id: number; name: string },
  policy: "retainApproved" | "restoreVendorSource" | "requireReview",
): Promise<BodyOwnership> => {
  const ownership = await getBodyOwnership(adminDocumentId);
  if (!ownership || !bodyIsApprovedAndOwned(ownership)) fail("No active approved body ownership to release.", 409);
  /* Release cannot bypass unresolved publication attempts. */
  if (ownership.publicationStatus === "uncertain" || ownership.publicationStatus === "pending"
    || ownership.ownershipState === "publicationPending" || ownership.ownershipState === "publicationUncertain") {
    fail("Complete or reconcile the unresolved body publication before releasing ownership.", 409);
  }
  /* Per-product coordination for the release (atomic lease + guard). */
  const operationId = `release-op-${randomUUID()}`;
  const holder = `release-${actor.id}`;
  let releaseLeaseId: string;
  try {
    const acquisition = await acquireBodyCoordination({
      productId: adminDocumentId,
      mode: "release",
      holder,
      ttlMs: BODY_LEASE_TTL_MS,
      operationId,
      expectedRevision: ownership.bodyRevision ?? null,
      bodyHash: ownership.bodyHash ?? null,
      expected: { adminDocumentId },
    });
    releaseLeaseId = acquisition.lease.leaseId;
  } catch (error: any) {
    fail("Body ownership release could not acquire per-product coordination; a conflicting operation or missing product prevents unsafe release.", 409);
  }
  try {
    if (policy === "restoreVendorSource") {
      /* Validate the vendor source description against the authoritative
         backend product document, never against client-supplied input. */
      let product: Record<string, any>;
      try {
        const productSnap = await firestore.collection("products").doc(adminDocumentId).get();
        if (!productSnap.exists) {
          fail("restoreVendorSource requires an existing authoritative product document. Missing product record prevents unsafe release.", 400);
        }
        product = productSnap.data() as Record<string, any>;
      } catch (error: any) {
        if (error?.status === 400) throw error;
        fail("restoreVendorSource could not retrieve the authoritative product document. Fail-closed to preserve protection.", 400);
      }
      const basic = product.vendor?.basic || product.basic || {};
      const sourceDescription = String(basic.description || "").trim();
      if (!sourceDescription) {
        fail("restoreVendorSource requires a valid vendor source description. Missing vendor source prevents unsafe release.", 400);
      }
    }
    const released = await storeReleaseBodyOwnership(adminDocumentId, actor, policy, { operationId, holder, leaseId: releaseLeaseId });
    await resolveBodyWriteGuard(adminDocumentId, holder, operationId);
    return released;
  } finally {
    try { await releaseBodyLease(adminDocumentId, holder, operationId); } catch {}
  }
};

export const rollbackBody = async (
  adminDocumentId: string,
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  return storeRollbackBodyOwnership(adminDocumentId, actor);
};

export const markBodyReviewRequired = async (
  adminDocumentId: string,
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  return markBodyOwnershipReviewRequired(adminDocumentId, actor);
};

export const detectMaterialSourceChange = (
  currentProduct: Record<string, any>,
  ownership: BodyOwnership | null,
): { changed: boolean; reason?: string } => {
  if (!ownership || !isBodyStateProtective(ownership)) return { changed: false };
  const currentFingerprint = bodySourceFactsFingerprint(currentProduct);
  if (currentFingerprint !== ownership.sourceFactsFingerprint) {
    return { changed: true, reason: "Vendor source specification facts changed since body approval." };
  }
  return { changed: false };
};

export const authoritativeProduct = async (id: string): Promise<Record<string, any>> => {
  if (typeof id !== "string" || !id || id.includes("/")) fail("A product document identity is required.",400);
  const snap = await firestore.collection("products").doc(id).get();
  if (!snap.exists) fail("Product not found.",404);
  const product = snap.data() as Record<string, any>;
  resolveBodyProductIdentity(product,id);
  return {...product,id};
};

export const validateNoCreateExistingTarget = (product: Record<string, any>, allowCreate: boolean): {shopifyProductId:number|null;resolvedFrom:string} => {
  const shopifyProductId = resolveBodyProductIdentity(product);
  if (!shopifyProductId && !allowCreate) fail("No existing Shopify target identified. Creation is not permitted for this operation.",400);
  const candidates: Array<[string,unknown]> = [
    ["shopify.identifiers.productId",product.shopify?.identifiers?.productId],
    ["shopify.productId",product.shopify?.productId], ["shopifyProductId",product.shopifyProductId],
    ["shopify.identifiers.graphqlId",product.shopify?.identifiers?.graphqlId],
    ["shopify.graphqlId",product.shopify?.graphqlId], ["shopify.identifiers.shopifyGraphqlId",product.shopify?.identifiers?.shopifyGraphqlId],
  ];
  return {shopifyProductId,resolvedFrom:candidates.find(([,value])=>value!==undefined&&value!==null)?.[0] ?? "none"};
};
export { getBodyOwnership, bodyNewProductEligible, bodyProductCreationEligible, type BodyProductCreationIntent };
