import { randomUUID, createHash } from "crypto";
import { firestore } from "../config/firebaseAdmin";
import {
  BodyApproved, BodyAttempt, BodyDraft, BodyLease, BodyOwnership, BodyOwnershipDecision,
  BodyOwnershipState,
  bodyHashContent, bodyInputFingerprint, bodyIsApprovedAndOwned,
  bodyLeaseExpired, decideBodyOwnership, validateBodyApproval, validateBodyAttempt,
  validateBodyDraft, validateBodyLease, validateBodyOwnership, resolveBodyProductIdentity,
  bodyProductCreationEligible, type BodyProductCreationIntent,
} from "./productEditorial.body.domain";
import { clean, fail, hashObject, normalizeFingerprint, productFacts } from "./productEditorial.domain";
import {
  beginAttempt as prosConsBeginAttempt,
  claimAttempt as prosConsClaimAttempt,
  finishAttempt as prosConsFinishAttempt,
  getAttempt as prosConsGetAttempt,
  markAttempt as prosConsMarkAttempt,
  rootRef as prosConsRootRef,
} from "./productEditorial.store";

export * from "./productEditorial.body.domain";

const NOW = () => new Date().toISOString();
const BODY_ROOT = (id: string) => firestore.collection("productEditorial").doc(id);
const BODY_DRAFT = (id: string) => BODY_ROOT(id).collection("bodyDraft").doc("current");
const BODY_APPROVED = (id: string) => BODY_ROOT(id).collection("bodyApproved").doc("current");
const BODY_ATTEMPTS = (id: string) => BODY_ROOT(id).collection("bodyAttempts");
const BODY_ATTEMPT = (id: string, attemptId: string) => BODY_ATTEMPTS(id).doc(attemptId);
const BODY_LEASE = (id: string) => BODY_ROOT(id).collection("bodyLease").doc("current");
const BODY_HISTORY = (id: string) => BODY_ROOT(id).collection("bodyHistory");
const _BODY_LEASES_GLOBAL = () => firestore.collection("_productEditorialBodyLeases");

const data = <T>(doc: FirebaseFirestore.DocumentSnapshot) => doc.exists ? (doc.data() as T) : null;

const historyTx = (tx: FirebaseFirestore.Transaction, id: string, action: string, actorId?: number, details: Record<string, unknown> = {}) =>
  tx.set(BODY_HISTORY(id).doc(), clean({ action, actorId, details, timestamp: NOW() }));

export const getBodyOwnership = async (id: string): Promise<BodyOwnership | null> => {
  const snap = await BODY_APPROVED(id).get();
  if (!snap.exists) return null;
  return validateBodyOwnership(snap.data());
};

export const getBodyDraft = async (id: string): Promise<BodyDraft | null> => {
  const snap = await BODY_DRAFT(id).get();
  if (!snap.exists) return null;
  return validateBodyDraft(snap.data(), 0, "");
};

export const saveBodyDraft = async (
  id: string,
  draft: BodyDraft,
  expectedRevision: number,
  actorId: number,
): Promise<BodyDraft> => {
  return firestore.runTransaction(async tx => {
    const [draftSnap, rootSnap, productSnap] = await Promise.all([
      tx.get(BODY_DRAFT(id)),
      tx.get(BODY_ROOT(id)),
      tx.get(firestore.collection("products").doc(id)),
    ]);
    if (!productSnap.exists) fail("Product not found.", 404);
    const previous = data<BodyDraft>(draftSnap);
    if ((previous?.revision || 0) !== expectedRevision) fail("Another revision saved a newer body draft. Your work is retained.", 409);
    const root = rootSnap.data() ?? {};
    if (root.activeBodyPublication) fail("Complete or reconcile the current body publication before saving another revision.", 409);
    const product = productSnap.data() as Record<string, any>;
    if (resolveBodyProductIdentity(product, id) !== draft.shopifyProductId) fail("Draft identity differs from authoritative linkage.", 409);
    const sourceFactsFingerprint = draft.sourceFactsFingerprint || normalizeFingerprint(product);
    const next: BodyDraft = clean({
      ...draft,
      revision: expectedRevision + 1,
      inputFingerprint: bodyInputFingerprint({
        bodyHtml: draft.bodyHtml,
        shopifyProductId: draft.shopifyProductId ?? 0,
        handle: draft.handle ?? "",
        sourceFactsFingerprint,
      }),
      proposedBy: actorId,
      proposedAt: NOW(),
    });
    tx.set(BODY_DRAFT(id), next);
    tx.set(BODY_ROOT(id), { productId: id, schemaVersion: 1, updatedAt: NOW() }, { merge: true });
    historyTx(tx, id, "bodyDraftSaved", actorId, { revision: next.revision });
    return next;
  });
};

export const approveBody = async (
  id: string,
  approval: BodyApproved,
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  return firestore.runTransaction(async tx => {
    const [approvedSnap, draftSnap, rootSnap, productSnap] = await Promise.all([
      tx.get(BODY_APPROVED(id)),
      tx.get(BODY_DRAFT(id)),
      tx.get(BODY_ROOT(id)),
      tx.get(firestore.collection("products").doc(id)),
    ]);
    if (!productSnap.exists) fail("Product not found.", 404);
    const linked = resolveBodyProductIdentity(productSnap.data() as Record<string, any>, id);
    if (!linked || approval.shopifyProductId !== linked || approval.shopifyGraphqlId !== `gid://shopify/Product/${linked}`) fail("Approved identity differs from authoritative linkage.", 409);
    const current = data<BodyOwnership>(approvedSnap);
    if (current && current.ownershipState === "approved" && current.bodyRevision === approval.revision && current.bodyHash === approval.bodyHash) {
      return validateBodyOwnership(current);
    }
    if (current && current.ownershipState === "publicationPending") fail("A body publication is pending. Reconcile before approving a replacement.", 409);
    if (current && current.ownershipState === "rollbackPending") fail("A body rollback is pending. Reconcile before approving a replacement.", 409);
    const draft = data<BodyDraft>(draftSnap);
    if (draft && (draft.bodyHash !== approval.bodyHash || draft.inputFingerprint !== approval.inputFingerprint)) {
      fail("Approved body hash does not match the saved body draft. Save and review the current draft first.", 409);
    }
    const root = rootSnap.data() ?? {};
    if (root.activeBodyPublication) fail("Complete or reconcile the current body publication first.", 409);
    const product = productSnap.data() as Record<string, any>;
    const numericShopifyId = resolveBodyProductIdentity(product, id);
    if (!numericShopifyId || approval.adminDocumentId !== id || approval.shopifyProductId !== numericShopifyId
      || approval.shopifyGraphqlId !== `gid://shopify/Product/${numericShopifyId}`) fail("Approved identity differs from authoritative linkage.", 409);
    const next: BodyOwnership = clean({
      schemaVersion: 1,
      adminDocumentId: id,
      shopifyProductId: numericShopifyId,
      shopifyGraphqlId: approval.shopifyGraphqlId || `gid://shopify/Product/${numericShopifyId}`,
      handle: approval.handle,
      ownershipState: "approved",
      bodyRevision: approval.revision,
      bodyHash: approval.bodyHash,
      bodyHtml: approval.bodyHtml,
      sourceFactsFingerprint: approval.sourceFactsFingerprintAtApproval,
      inputFingerprint: approval.inputFingerprint,
      approverId: actor.id,
      approverName: actor.name,
      approvedAt: approval.approvedAt,
      publicationAttemptId: null,
      publicationStatus: null,
      lastShopifyReadback: null,
      rollbackReference: current ? { previousState: current.ownershipState, previousBodyHash: current.bodyHash, previousBodyRevision: current.bodyRevision } : null,
      materialSourceChangeReviewStatus: "none",
      updatedAt: NOW(),
    });
    tx.set(BODY_APPROVED(id), next);
    tx.set(BODY_ROOT(id), { productId: id, schemaVersion: 1, activeBodyApproval: approval.revision, updatedAt: NOW() }, { merge: true });
    historyTx(tx, id, "bodyApproved", actor.id, { revision: approval.revision, bodyHash: approval.bodyHash });
    return validateBodyOwnership(next);
  });
};

/* ============================================================
   IV-03 — Atomic cross-application coordination.

   A single Firestore transaction reads product identity, current ownership,
   the live lease, the persistent guard and unresolved publication evidence,
   then either establishes one operation's lease AND guard together or fails
   without writing anything. Operation identity is supplied by the caller and
   is never regenerated inside a transaction retry.
   ============================================================ */

const productNumericShopifyId = resolveBodyProductIdentity;

const BODY_LEASE_MODES = ["sync", "publish", "replace", "rollback", "release"] as const;


type CoordinationRecord = FirebaseFirestore.DocumentData;
export type BodyGuardCompletion = CoordinationRecord;
export type BodyGuardResolutionEvidence = CoordinationRecord;
export type BodyGuardLifecycle = CoordinationRecord;

const COORDINATION_PROTOCOL = "body-coordination-v3";
const nonEmptyString = (v: unknown) => typeof v === "string" && v.trim().length > 0;
const positiveInteger = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const validTimestamp = (v: unknown) => typeof v === "string" && Number.isFinite(Date.parse(v));
const NO_DISPATCH_REASONS = ["noExistingTarget", "existingTargetNoUpdate", "noActiveStatus", "preDispatchFailure"];
const objectRecord = (v: unknown): v is CoordinationRecord => !!v && typeof v === "object" && !Array.isArray(v);
const contextFields = ["productId", "shopifyProductId", "operationId", "leaseId", "holder", "mode", "expectedRevision", "bodyHash", "publicationAttemptId"];
const contextValue = (record: CoordinationRecord) => Object.fromEntries([...contextFields, ...["productFingerprint", "creationIntent"].filter(k => Object.prototype.hasOwnProperty.call(record,k))].map(k => [k, record[k] ?? null]));
const contextDigest = (record: CoordinationRecord) => createHash("sha256").update(JSON.stringify(contextValue(record)), "utf8").digest("hex");
const completionValid = (guard: CoordinationRecord, completion: CoordinationRecord, id: string) => {
  if (!objectRecord(guard) || guard.protocol !== COORDINATION_PROTOCOL || guard.productId !== id) return false;
  if (contextFields.some(k => !Object.prototype.hasOwnProperty.call(guard, k))
    || !(guard.shopifyProductId === null || positiveInteger(guard.shopifyProductId))
    || !(guard.expectedRevision === null || positiveInteger(guard.expectedRevision))
    || !(guard.bodyHash === null || typeof guard.bodyHash === "string" && /^[a-f0-9]{64}$/i.test(guard.bodyHash))
    || !(guard.publicationAttemptId === null || nonEmptyString(guard.publicationAttemptId))) return false;
  if (!nonEmptyString(guard.operationId) || !nonEmptyString(guard.leaseId) || !nonEmptyString(guard.holder)) return false;
  if (!BODY_LEASE_MODES.includes(guard.mode) || !objectRecord(completion)) return false;
  if (completion.protocol !== COORDINATION_PROTOCOL || completion.productId !== id
    || completion.operationId !== guard.operationId || completion.leaseId !== guard.leaseId
    || completion.holder !== guard.holder || completion.mode !== guard.mode
    || completion.contextHash !== contextDigest(guard) || !validTimestamp(completion.completedAt)) return false;
  if (completion.kind === "remoteAccepted") {
    return guard.mode === "sync" && guard.lifecycle?.state === "completed"
      && nonEmptyString(completion.dispatchId) && completion.dispatchId === guard.lifecycle.dispatchId
      && validTimestamp(guard.lifecycle.dispatchEnteredAt)
      && completion.requestKind === guard.lifecycle.requestKind
      && completion.requestTarget === guard.shopifyProductId
      && completion.requestTarget === guard.lifecycle.requestTarget
      && positiveInteger(completion.responseTarget)
      && (completion.requestTarget === null
        ? completion.requestKind === "productCreate" && completion.httpStatus === 201
        : completion.requestKind === "productUpdate" && completion.responseTarget === completion.requestTarget && completion.httpStatus === 200);
  }
  if (completion.kind === "noDispatch") {
    return guard.mode === "sync" && guard.lifecycle?.dispatchEnteredAt == null
      && guard.lifecycle?.dispatchId == null && NO_DISPATCH_REASONS.includes(completion.reason)
      && completion.target === guard.shopifyProductId;
  }
  if (completion.kind === "localRelease") {
    return guard.mode === "release" && guard.lifecycle?.dispatchEnteredAt == null
      && ["retainApproved", "restoreVendorSource", "requireReview"].includes(completion.ownershipPolicy)
      && validTimestamp(completion.releasedAt) && completion.previousBodyHash === (guard.bodyHash ?? null)
      && completion.resultingOwnershipState === ({retainApproved:"approved",restoreVendorSource:"unowned",requireReview:"reviewRequired"} as CoordinationRecord)[completion.ownershipPolicy]
      && (completion.resultingOwnershipState === "unowned"
        ? completion.resultingOwnershipRevision === null
        : Number.isSafeInteger(completion.resultingOwnershipRevision) && completion.resultingOwnershipRevision > 0);
  }
  if (completion.kind === "independentReadback") {
    return guard.mode === "publish" && guard.lifecycle?.state === "completed"
      && guard.lifecycle.requestKind === "publication"
      && completion.dispatchId === guard.lifecycle.dispatchId && nonEmptyString(completion.dispatchId)
      && validTimestamp(guard.lifecycle.dispatchEnteredAt) && validTimestamp(completion.readAt)
      && Date.parse(completion.readAt) >= Date.parse(guard.lifecycle.dispatchEnteredAt)
      && completion.target === guard.shopifyProductId && positiveInteger(completion.target)
      && completion.bodyHash === guard.bodyHash
      && typeof completion.protectedHash === "string" && /^[a-f0-9]{64}$/.test(completion.protectedHash);
  }
  return false;
};
const canonicalCompletion = (record: CoordinationRecord) => JSON.stringify(Object.fromEntries(Object.keys(record).sort().map(k => [k,record[k]])));
const validGuardResolutionRecord = (guard: CoordinationRecord, id: string) => {
  if (!objectRecord(guard) || guard.active !== false || !validTimestamp(guard.resolvedAt)
    || guard.resolvedBy !== "operation:" + guard.operationId || guard.lifecycle?.state !== "completed") return false;
  const completion = guard.lifecycle.completion, evidence = guard.resolutionEvidence;
  return completionValid(guard, completion, id) && objectRecord(evidence)
    && canonicalCompletion(completion) === canonicalCompletion(evidence);
};
const localReleaseMatches = (guard: CoordinationRecord, current: unknown) => {
  const c=guard.lifecycle?.completion;
  if (c?.kind !== "localRelease") return true;
  const ref=objectRecord(current) ? current.rollbackReference : null;
  return objectRecord(current) && objectRecord(ref)
    && current.ownershipState === c.resultingOwnershipState
    && (current.bodyRevision ?? null) === c.resultingOwnershipRevision
    && (c.resultingOwnershipState === "unowned" ? current.bodyHtml == null && current.bodyHash == null : current.bodyHash === c.previousBodyHash)
    && ref.operationId === c.operationId && ref.leaseId === c.leaseId
    && ref.policy === c.ownershipPolicy && ref.releasedAt === c.releasedAt
    && ref.previousBodyHash === c.previousBodyHash;
};
const inspectPersistentGuard = (root: unknown, id: string, exists = true): { state: "absent" | "ambiguous" } | { state: "active" | "resolved"; guard: CoordinationRecord } => {
  if (!exists) return { state: "absent" };
  if (!objectRecord(root)) return { state: "ambiguous" };
  const record = root as CoordinationRecord;
  if ((record.productId != null && record.productId !== id) || (record.schemaVersion != null && record.schemaVersion !== 1)) return { state: "ambiguous" };
  if (!Object.prototype.hasOwnProperty.call(record, "bodyWriteGuard")) return { state: "absent" };
  const guard = record.bodyWriteGuard;
  if (!objectRecord(guard)) return { state: "ambiguous" };
  if (guard.active === true) return { state: "active", guard };
  if (record.productId !== id || record.schemaVersion !== 1) return { state: "ambiguous" };
  return validGuardResolutionRecord(guard, id) ? { state: "resolved", guard } : { state: "ambiguous" };
};

export const readBodyOwnershipDecision = async (
  id: string,
  expected: { adminDocumentId?: string; shopifyProductId?: number | null } = {},
): Promise<BodyOwnershipDecision> => {
  const snap = await BODY_APPROVED(id).get();
  if (!snap.exists) return { outcome: "absent", safety: "eligible", omitBodyHtml: false, metadataValid: true, code: "recordAbsent" };
  return decideBodyOwnership(snap.data(), { adminDocumentId: id, ...expected });
};


/* One authoritative immutable-context check for every transition. All reads
   happen inside the caller's transaction before any mutation. */
const retainedContext = async (tx: FirebaseFirestore.Transaction, id: string, holder: string, operationId: string, states: string[], live = false) => {
  const [productSnap, leaseSnap, rootSnap, approvedSnap] = await Promise.all([
    tx.get(firestore.collection("products").doc(id)), tx.get(BODY_LEASE(id)), tx.get(BODY_ROOT(id)), tx.get(BODY_APPROVED(id)),
  ]);
  const product = productSnap.data(), lease = leaseSnap.data(), root = rootSnap.data();
  if (!productSnap.exists || !objectRecord(product) || (product.id != null && product.id !== id)
    || !leaseSnap.exists || !objectRecord(lease) || !rootSnap.exists || !objectRecord(root)) badContext();
  const guard = root.bodyWriteGuard;
  if (!objectRecord(guard) || guard.protocol !== COORDINATION_PROTOCOL || guard.productId !== id
    || root.productId !== id || root.schemaVersion !== 1 || guard.operationId !== operationId || guard.holder !== holder
    || !nonEmptyString(operationId) || !nonEmptyString(holder) || !nonEmptyString(guard.leaseId)
    || !BODY_LEASE_MODES.includes(guard.mode) || !states.includes(guard.lifecycle?.state)) badContext();
  const target = productNumericShopifyId(product);
  if (!validTimestamp(lease.expiresAt) || (target !== guard.shopifyProductId && !(["newVendorProduct", "adminActivation"].includes(guard.creationIntent)
      && guard.shopifyProductId === null && guard.lifecycle?.linkagePersistedAt
      && completionValid(guard,guard.lifecycle.completion,id) && guard.lifecycle.completion?.kind === "remoteAccepted"
      && guard.lifecycle.completion.responseTarget === target)) || (live && bodyLeaseExpired(validateBodyLease(lease)))) badContext();
  const [indexSnap, operationSnap] = await Promise.all([
    tx.get(_BODY_LEASES_GLOBAL().doc(guard.leaseId)),
    tx.get(BODY_ROOT(id).collection("bodyHistory").doc("coord-"+operationId)),
  ]);
  const operation = operationSnap.data();
  if (!operationSnap.exists || !objectRecord(operation) || operation.protocol !== COORDINATION_PROTOCOL
    || !objectRecord(operation.details) || operation.details.contextHash !== contextDigest(guard)
    || contextFields.some(k => (operation.details[k] ?? null) !== (guard[k] ?? null))) badContext();
  const index = indexSnap.data();
  const immutable = ["productId", "operationId", "leaseId", "holder", "mode", "expectedRevision", "bodyHash"];
  if (!indexSnap.exists || !objectRecord(index)
    || immutable.some(k => (lease[k] ?? null) !== (guard[k] ?? null) || (index[k] ?? null) !== (guard[k] ?? null))) badContext();
  if (guard.active !== true && !validGuardResolutionRecord(guard, id)) badContext();
  const decision = approvedSnap.exists
    ? decideBodyOwnership(approvedSnap.data(), { adminDocumentId: id, shopifyProductId: target ?? undefined })
    : { outcome: "absent", metadataValid: true, safety: "eligible", omitBodyHtml: false, ownership: undefined };
  if (decision.safety === "unsafe") badContext();
  const completion = guard.lifecycle?.completion;
  if (completion?.kind === "localRelease" && guard.lifecycle.state === "completed") {
    const current = approvedSnap.data(), reference = current?.rollbackReference;
    if (!completionValid(guard, completion, id) || !objectRecord(current) || !objectRecord(reference)
      || current.ownershipState !== completion.resultingOwnershipState
      || (current.bodyRevision ?? null) !== completion.resultingOwnershipRevision
      || reference.operationId !== operationId || reference.leaseId !== guard.leaseId
      || reference.policy !== completion.ownershipPolicy || reference.releasedAt !== completion.releasedAt
      || reference.previousBodyHash !== completion.previousBodyHash) badContext();
  } else {
    if (decision.outcome === "protected" && !decision.metadataValid
      && (guard.mode !== "sync" || guard.expectedRevision != null || guard.bodyHash != null)) badContext();
    if ((guard.expectedRevision != null && decision.ownership?.bodyRevision !== guard.expectedRevision)
      || (guard.bodyHash != null && decision.ownership?.bodyHash !== guard.bodyHash)) badContext();
  }
  if (root.activeBodyPublication) {
    if (guard.mode !== "publish" || root.activeBodyPublication !== guard.publicationAttemptId) badContext();
    const attemptSnap = await tx.get(BODY_ATTEMPT(id, guard.publicationAttemptId));
    const attempt = attemptSnap.data();
    if (!attemptSnap.exists || !objectRecord(attempt) || attempt.operationId !== operationId
      || attempt.attemptId !== guard.publicationAttemptId || attempt.productId !== id
      || attempt.shopifyProductId !== target || attempt.revision !== guard.expectedRevision
      || attempt.bodyHash !== guard.bodyHash) badContext();
  } else if (guard.mode === "publish") {
    if (!completionValid(guard, completion, id) || completion.kind !== "independentReadback"
      || decision.ownership?.ownershipState !== "publicationConfirmed"
      || decision.ownership.publicationAttemptId !== guard.publicationAttemptId) badContext();
    const completed = (await tx.get(BODY_ATTEMPT(id, guard.publicationAttemptId))).data();
    if (!completed || completed.state !== "succeeded" || completed.operationId !== operationId
      || completed.bodyHash !== guard.bodyHash || completed.revision !== guard.expectedRevision
      || completed.shopifyProductId !== target) badContext();
  }
  return { root, guard, lease, decision, product };
};

export type BodyCoordinationAcquisition = {
  operationId: string;
  lease: BodyLease;
  guard: { active: boolean; mode: string; holder: string; shopifyProductId: number | null; startedAt: string; resolvedAt: string | null; operationId: string; leaseId?: string; expectedRevision?: number | null; bodyHash?: string | null; publicationAttemptId?: string | null; lifecycle?: BodyGuardLifecycle };
  ownershipDecision: BodyOwnershipDecision;
  authoritativeProduct: Record<string, any>;
};

export const acquireBodyCoordination = async (input: {
  productId: string;
  mode: BodyLease["mode"];
  holder: string;
  ttlMs: number;
  operationId: string;
  expectedRevision?: number | null;
  bodyHash?: string | null;
  expected?: { adminDocumentId?: string; shopifyProductId?: number | null };
  /* Only a publication operation may authorize the attempt record it just
     created for itself; any other unresolved attempt still blocks. */
  allowActiveAttemptId?: string | null;
  allowCreate?: boolean;
  creationIntent?: BodyProductCreationIntent;
}): Promise<BodyCoordinationAcquisition> => {
  const { productId, mode, holder, ttlMs, operationId } = input;
  const creationIntent = input.creationIntent ?? "newVendorProduct";
  if (typeof operationId !== "string" || operationId.length === 0) {
    fail("A unique operation identity is required for body coordination.", 400);
  }
  if (input.expected?.adminDocumentId && input.expected.adminDocumentId !== productId) {
    fail("Body coordination Admin document identity mismatch.", 409);
  }
  const expectedRevision = input.expectedRevision ?? null;
  const bodyHash = input.bodyHash ?? null;
  /* Lease identity is derived before the transaction callback so a retry
     uses the same identity and cannot create duplicate records. */
  const leaseId = `body-lease-${randomUUID()}`;
  const acquiredAt = new Date().toISOString();
  const lease: BodyLease = {
    leaseId,
    productId,
    holder,
    mode,
    acquiredAt,
    expiresAt: new Date(Date.now() + ttlMs).toISOString(),
    renewedAt: null,
    expectedRevision,
    bodyHash,
    operationId,
  };

  return firestore.runTransaction(async tx => {
    /* All reads precede every write (Firestore transaction requirement). */
    const [productSnap, leaseSnap, rootSnap, approvedSnap] = await Promise.all([
      tx.get(firestore.collection("products").doc(productId)),
      tx.get(BODY_LEASE(productId)),
      tx.get(BODY_ROOT(productId)),
      tx.get(BODY_APPROVED(productId)),
    ]);

    if (!productSnap.exists) fail("Product not found for body coordination.", 404);
    const productData = productSnap.data();
    if (!objectRecord(productData) || (productData.id != null && productData.id !== productId)) badContext();
    const numericShopifyId = resolveBodyProductIdentity(productData, productId);
    if (input.allowCreate && (mode !== "sync" || numericShopifyId !== null || !bodyProductCreationEligible(productData, creationIntent))) fail("Product is not eligible for explicit Shopify product creation.", 409);
    const expectedNumeric = input.expected?.shopifyProductId ?? null;
    if (expectedNumeric != null) {
      if (numericShopifyId === null) fail("No valid Shopify product linkage found for coordination.", 400);
      if (numericShopifyId !== expectedNumeric) fail("Shopify product identity mismatch for coordination.", 409);
    }

    const ownershipDecision = approvedSnap.exists
      ? decideBodyOwnership(approvedSnap.data(), { adminDocumentId: productId, shopifyProductId: numericShopifyId ?? undefined })
      : { outcome: "absent" as const, safety: "eligible" as const, omitBodyHtml: false, metadataValid: true, code: "recordAbsent" };
    if (input.allowCreate && ownershipDecision.outcome !== "absent") fail("Existing editorial linkage prevents new-product creation.",409);
    if (ownershipDecision.safety === "unsafe") {
      fail(`Body ownership is not safe for coordination (${ownershipDecision.code}).`, ownershipDecision.outcome === "unavailable" ? 503 : 409);
    }
    /* Protective retention is not mutation authority. Publish/replace/rollback/
       release, or any caller supplying expected revision/hash, requires valid
       authoritative metadata. Ordinary body-omitting sync may proceed. */
    if (ownershipDecision.outcome === "protected" && !ownershipDecision.metadataValid
      && (mode !== "sync" || expectedRevision != null || bodyHash != null)) {
      fail(`Body ownership metadata is not authoritative for this operation (${ownershipDecision.code}).`, 409);
    }

    const currentLease = data<BodyLease>(leaseSnap);
    const currentLeaseOp = currentLease ? (currentLease as BodyLease).operationId : undefined;
    const leaseActive = currentLease ? !bodyLeaseExpired(currentLease) : false;
    let effectiveLease = lease;
    let isRetry = false;
    if (leaseActive && currentLease) {
      const sameOperation = !!currentLeaseOp && currentLeaseOp === operationId
        && currentLease.holder === holder && currentLease.mode === mode
        && currentLease.productId === productId;
      if (!sameOperation) {
        fail(`Body lease is held by another operation (${currentLease.holder}/${currentLeaseOp || "legacy"}) until ${currentLease.expiresAt}.`, 409);
      }
      /* Incomplete continuation context (missing/foreign index entry) is not a
         retained acquisition. */
      const indexSnap = await tx.get(_BODY_LEASES_GLOBAL().doc(currentLease.leaseId));
      const indexRecord = indexSnap.exists ? indexSnap.data() : null;
      if (!indexRecord || indexRecord.leaseId !== currentLease.leaseId
        || indexRecord.operationId !== operationId || indexRecord.productId !== productId) {
        fail("Body lease continuation context is incomplete or inconsistent; coordination refused.", 409);
      }
      if ((currentLease.expectedRevision ?? null) !== expectedRevision || (currentLease.bodyHash ?? null) !== bodyHash) {
        throw Object.assign(new Error("Continuation cannot change immutable revision/hash context."), {status:409});
      }
      effectiveLease = validateBodyLease(currentLease);
      isRetry = true;
    }

    const rawRoot = rootSnap.exists ? rootSnap.data() : {};
    const guardInspection = inspectPersistentGuard(rawRoot, productId, rootSnap.exists);
    const root = objectRecord(rawRoot) ? rawRoot : fail("Malformed editorial root.", 409);
    if (input.allowCreate && (root.activeBodyApproval || root.bodyWriteGuard?.shopifyProductId != null || root.bodyWriteGuard?.lifecycle?.completion?.responseTarget != null)) fail("Historical existing-target evidence prevents creation.",409);
    if (guardInspection.state === "ambiguous") {
      fail("A malformed or ambiguous body write guard is present; coordination refused.", 409);
    }
    if (guardInspection.state === "resolved" && !localReleaseMatches(guardInspection.guard, approvedSnap.data())) {
      throw Object.assign(new Error("Resolved protection has inconsistent ownership transition evidence."), {status:409});
    }
    const retainedGuard: Record<string, any> | null = guardInspection.state === "active" ? guardInspection.guard : null;
    if (guardInspection.state === "active") {
      const existing = guardInspection.guard;
      const sameOperation = existing.operationId === operationId
        && existing.holder === holder
        && existing.mode === mode
        && (existing.shopifyProductId ?? null) === (numericShopifyId ?? null);
      if (!sameOperation) {
        fail(`A persistent body write guard is active for operation ${String(existing.operationId || "legacy")}; coordination refused.`, 409);
      }
      if (isRetry) await retainedContext(tx, productId, holder, operationId, ["acquired"], true);
      if (!isRetry || existing.leaseId !== effectiveLease.leaseId) {
        fail("Active body protection has no matching retained lease; coordination refused.", 409);
      }
      if (!existing.lifecycle || existing.lifecycle.state !== "acquired") {
        fail("This operation has already entered dispatch or reached a terminal state; a new operation is required after reconciliation.", 409);
      }
    }
    if (root.activeBodyPublication) {
      if (mode !== "publish" || root.activeBodyPublication !== (input.allowActiveAttemptId ?? null)) {
        fail("An unresolved body publication attempt blocks body coordination.", 409);
      }
      const attemptSnap = await tx.get(BODY_ATTEMPT(productId, root.activeBodyPublication));
      const attempt = attemptSnap.data();
      if (!attemptSnap.exists || !objectRecord(attempt) || attempt.state !== "pending"
        || attempt.attemptId !== root.activeBodyPublication || attempt.operationId !== operationId
        || attempt.productId !== productId || attempt.shopifyProductId !== numericShopifyId
        || attempt.revision !== expectedRevision || attempt.bodyHash !== bodyHash
        || attempt.serializedPayload !== ownershipDecision.ownership?.bodyHtml) {
        fail("Publication acquisition requires its own exact persisted pending attempt.", 409);
      }
    }
    if (isRetry && !retainedGuard) {
      fail("Active lease continuation requires matching active protection; coordination refused.", 409);
    }

    if (ownershipDecision.outcome === "protected") {
      const owned = ownershipDecision.ownership!;
      if (expectedRevision != null && owned.bodyRevision !== expectedRevision) {
        fail("Expected body revision does not match the current protected ownership.", 409);
      }
      if (bodyHash != null && owned.bodyHash !== bodyHash) {
        fail("Expected body hash does not match the current protected ownership.", 409);
      }
    } else if (expectedRevision != null || bodyHash != null) {
      fail("Expected body revision/hash preconditions cannot be satisfied without protected ownership.", 409);
    }

    const previousOperation = await tx.get(BODY_ROOT(productId).collection("bodyHistory").doc("coord-"+operationId));
    if (!isRetry && previousOperation.exists) {
      throw Object.assign(new Error("A terminal operation identity cannot acquire another lease; start a new logical operation."), {status:409});
    }
    if (!isRetry) {
      const guard = {
        protocol: COORDINATION_PROTOCOL, productId,
        active: true,
        mode,
        holder,
        shopifyProductId: numericShopifyId,
        startedAt: acquiredAt,
        resolvedAt: null as string | null,
        operationId,
        leaseId: lease.leaseId,
        expectedRevision,
        bodyHash,
        publicationAttemptId: input.allowActiveAttemptId ?? null,
        productFingerprint: hashObject(productData),
        ...(input.allowCreate ? { creationIntent } : {}),
        lifecycle: { state: "acquired" as const, dispatchEnteredAt: null, requestTarget: null, requestKind: null, completion: null, updatedAt: NOW() },
      };
      tx.set(_BODY_LEASES_GLOBAL().doc(lease.leaseId), { ...lease }, { merge: true });
      tx.set(BODY_LEASE(productId), lease, { merge: true });
      // Replace the operation's map, preserving the transaction-read root. A
      // recursive merge would retain a previous operation's creation intent,
      // completion or dispatch fields and invalidate this acquisition's context.
      tx.set(BODY_ROOT(productId), { ...root, productId, schemaVersion: 1, bodyWriteGuard: guard, updatedAt: NOW() });
      tx.set(BODY_ROOT(productId).collection("bodyHistory").doc("coord-"+operationId), {
        protocol:COORDINATION_PROTOCOL,action:"bodyCoordinationAcquired",
        details:{...contextValue(guard),contextHash:contextDigest(guard)},timestamp:acquiredAt,
      });
      return { operationId, lease, guard, ownershipDecision, authoritativeProduct: productData };
    }

    const retryGuard = {
      protocol: COORDINATION_PROTOCOL, productId,
      active: true,
      mode,
      holder,
      shopifyProductId: numericShopifyId,
      startedAt: (currentLease as any).acquiredAt || acquiredAt,
      resolvedAt: null as string | null,
      operationId,
      leaseId: effectiveLease.leaseId,
      expectedRevision,
      bodyHash,
      publicationAttemptId: input.allowActiveAttemptId ?? retainedGuard?.publicationAttemptId ?? null,
      lifecycle: retainedGuard?.lifecycle,
      ...(retainedGuard?.productFingerprint ? { productFingerprint: retainedGuard.productFingerprint } : {}),
      ...(retainedGuard?.creationIntent ? { creationIntent: retainedGuard.creationIntent } : {}),
    };
    tx.set(BODY_ROOT(productId), { ...root, productId, schemaVersion: 1, bodyWriteGuard: retryGuard, updatedAt: NOW() });
    return { operationId, lease: effectiveLease, guard: retryGuard, ownershipDecision, authoritativeProduct: productData };
  });
};

/* ============================================================
   IV-03.A2-04: controlled execution lifecycle.

   The persisted guard lifecycle is the only completion authority. Writers must
   record entry into the dispatch boundary before issuing a request, and may
   only record completion after validating the actual response. Resolution reads
   this record; it never accepts caller-supplied evidence as proof.
   ============================================================ */


function badContext(): never { throw Object.assign(new Error("Incomplete, inconsistent or terminal body acquisition context."), { status: 409 }); }
/* These old claim-taking interfaces cannot mint completion or dispatch authority. */
export const beginBodyDispatch = async (..._claims: unknown[]): Promise<void> => { throw Object.assign(new Error("Standalone dispatch transition is retired; use controlled product execution."), { status: 409 }); };
export const completeBodyDispatch = async (..._claims: unknown[]): Promise<void> => { throw Object.assign(new Error("Caller completion claims are retired; only controlled request execution can complete."), { status: 409 }); };

const lifecycleHistory = (tx: FirebaseFirestore.Transaction, id: string, guard: CoordinationRecord, action: string) => {
  tx.set(BODY_ROOT(id).collection("bodyHistory").doc(), {
    action, details:{operationId:guard.operationId,leaseId:guard.leaseId,holder:guard.holder,mode:guard.mode},timestamp:NOW(),
  });
};
const enterDispatch = async (id: string, holder: string, operationId: string, publication = false, payload: CoordinationRecord = {}) => {
  const dispatchId = randomUUID();
  return firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const { root, guard, decision, product } = await retainedContext(tx, id, holder, operationId, ["acquired"], true);
    if (!publication && guard.shopifyProductId === null && !bodyProductCreationEligible(product, guard.creationIntent)) badContext();
    if (publication ? guard.mode !== "publish" : guard.mode !== "sync") badContext();
    if (guard.productFingerprint && guard.productFingerprint !== hashObject(product)) badContext();
    if (!publication) {
      if (!objectRecord(payload) || !objectRecord(payload.product)) badContext();
      if (guard.shopifyProductId === null ? payload.product.id != null : payload.product.id !== guard.shopifyProductId) badContext();
      if (decision.omitBodyHtml && Object.prototype.hasOwnProperty.call(payload.product, "body_html")) badContext();
    }
    const lifecycle = { ...guard.lifecycle, state: "dispatching", dispatchId, dispatchEnteredAt: NOW(),
      serializedPayload: publication ? null : JSON.stringify(payload),
      requestBodyHash: !publication && typeof payload.product?.body_html === "string" ? bodyHashContent(payload.product.body_html) : null,
      bodyIncluded: !publication && Object.prototype.hasOwnProperty.call(payload.product, "body_html"),
      requestTarget: guard.shopifyProductId, requestKind: publication ? "publication" : guard.shopifyProductId === null ? "productCreate" : "productUpdate", completion: null, updatedAt: NOW() };
    tx.set(BODY_ROOT(id), { ...root, bodyWriteGuard: { ...guard, lifecycle }, updatedAt: NOW() }, { merge: true });
    lifecycleHistory(tx,id,guard,"bodyDispatchBegun");
    return { dispatchId, requestTarget: guard.shopifyProductId, requestKind: lifecycle.requestKind };
  });
};
const applicationErrors = (data: any) => {
  const present = (v: any) => v != null && (Array.isArray(v) ? v.length > 0 : typeof v === "object" ? Object.keys(v).length > 0 : Boolean(v));
  return [data?.errors,data?.error,data?.userErrors,data?.data?.errors].some(present);
};
const remoteOutcome = (response: any, error: any, stage: any) => {
  let classification = "ambiguousResponse";
  if (stage === "completionPersistence" || stage === "localPersistence") classification = "persistenceFailure";
  else if (stage === "auxiliary") classification = "postDispatchAuxiliaryFailure";
  else if (response?.status === 202) classification = "pending";
  else if (applicationErrors(response?.data)) classification = "applicationError";
  else if (["ETIMEDOUT","ECONNABORTED"].includes(error?.code)) classification = "timeout";
  else if (["ECONNRESET","EPIPE","ENOTCONN"].includes(error?.code)) classification = "disconnection";
  else if (error && !response) classification = "transportUncertain";
  return {classification, stage, httpStatus: Number.isInteger(response?.status) ? response.status : null,
    errorCode: typeof error?.code === "string" ? error.code.slice(0,64) : null, recordedAt:NOW()};
};
const validateProductResponse = (response: CoordinationRecord, target: number | null) => {
  const status = response?.status, data = response?.data;
  const hasErrors = (v: unknown) => v != null && (Array.isArray(v) ? v.length > 0 : typeof v === "object" ? Object.keys(v).length > 0 : Boolean(v));
  if (status !== (target === null ? 201 : 200) || !objectRecord(data) || hasErrors(data.errors)
    || hasErrors(data.error) || hasErrors(data.userErrors) || hasErrors(data.data?.errors)
    || !objectRecord(data.product) || !positiveInteger(data.product.id)
    || (target !== null && data.product.id !== target)
    || (data.product.admin_graphql_api_id != null && data.product.admin_graphql_api_id !== `gid://shopify/Product/${data.product.id}`)) {
    throw Object.assign(new Error("Shopify product response is pending, ambiguous or contains application errors."), { status: 502 });
  }
  return data.product.id;
};
const recordRemoteCompletion = async (id: string, holder: string, operationId: string, dispatch: CoordinationRecord, response: CoordinationRecord) => {
  const responseTarget = validateProductResponse(response, dispatch.requestTarget), responseStatus = response.status;
  await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const { root, guard } = await retainedContext(tx, id, holder, operationId, ["dispatching"]);
    if (guard.mode !== "sync" || guard.lifecycle.dispatchId !== dispatch.dispatchId
      || guard.lifecycle.requestTarget !== dispatch.requestTarget || guard.lifecycle.requestKind !== dispatch.requestKind) badContext();
    const completion = { protocol: COORDINATION_PROTOCOL, kind: "remoteAccepted", productId: id, holder, operationId,
      leaseId: guard.leaseId, mode: guard.mode, contextHash: contextDigest(guard),
      dispatchId: dispatch.dispatchId, requestKind: dispatch.requestKind,
      requestTarget: dispatch.requestTarget, responseTarget, httpStatus: responseStatus, completedAt: NOW() };
    if (dispatch.requestTarget === null) {
      // Linkage and completion commit atomically. A failed local commit cannot
      // leave a resolved create or authorize a second POST.
      const productSnap = await tx.get(firestore.collection("products").doc(id));
      const product = productSnap.data() as Record<string, any>;
      const handle = typeof response.data.product.handle === "string" ? response.data.product.handle : null;
      tx.set(firestore.collection("products").doc(id), { ...product, shopifyProductId:responseTarget,
        shopify:{...product.shopify, productId:responseTarget, graphqlId:`gid://shopify/Product/${responseTarget}`, ...(handle ? {handle} : {})} });
    }
    tx.set(BODY_ROOT(id), { ...root, bodyWriteGuard: { ...guard, lifecycle: { ...guard.lifecycle, state: "completed", completion,
      ...(dispatch.requestTarget === null ? {linkagePersistedAt:NOW()} : {}),
      outcome:{classification:"synchronousSuccess",stage:"productResponse",httpStatus:responseStatus,errorCode:null,recordedAt:NOW()}, updatedAt: NOW() } }, updatedAt: NOW() }, { merge: true });
    lifecycleHistory(tx,id,guard,"bodyDispatchCompleted");
  });
};
/* No callback/response parameter: the fixed trusted HTTP client owns execution.
   No network request runs inside a retryable transaction. Completion is private. */
export const executeBodyProductMutation = async (id: string, holder: string, operationId: string, payload: CoordinationRecord) => {
  const safePayload = JSON.parse(JSON.stringify(payload));
  let dispatch: any;
  try { dispatch = await enterDispatch(id, holder, operationId, false, safePayload); }
  catch (error: any) {
    // No request is issued from this branch. Do not erase protection when the
    // dispatch transaction itself is unavailable or its commit is ambiguous.
    if (![400,404,409].includes(error?.status)) {
      try { await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
        const {root,guard} = await retainedContext(tx,id,holder,operationId,["acquired","dispatching"]);
        tx.set(BODY_ROOT(id),{...root,bodyWriteGuard:{...guard,lifecycle:{...guard.lifecycle,outcome:{classification:"persistenceFailure",stage:"dispatchEntry",httpStatus:null,errorCode:null,recordedAt:NOW()},updatedAt:NOW()}},updatedAt:NOW()},{merge:true});
        lifecycleHistory(tx,id,guard,"bodyDispatchEntryPersistenceFailure");
      }); } catch {}
    }
    throw error;
  }
  let response: any, stage = "transport";
  try {
    const { shopifyRest } = require("./shopifyHttp") as typeof import("./shopifyHttp");
    response = dispatch.requestTarget === null
      ? await shopifyRest.post("/products.json", safePayload)
      : await shopifyRest.put("/products/" + dispatch.requestTarget + ".json", safePayload);
    stage = "productResponse";
    validateProductResponse(response, dispatch.requestTarget);
    stage = "completionPersistence";
    await recordRemoteCompletion(id, holder, operationId, dispatch, response);
    return response;
  } catch (error: any) {
    try { await recordExecutionFailure(id, holder, operationId, dispatch.dispatchId, remoteOutcome(response ?? error?.response, error, stage)); } catch {}
    throw error;
  }
};
const recordExecutionFailure = async (id: any, holder: any, operationId: any, dispatchId: any, outcome: any) => {
  await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const {root,guard} = await retainedContext(tx,id,holder,operationId,["dispatching"]);
    if (guard.lifecycle.dispatchId !== dispatchId) badContext();
    tx.set(BODY_ROOT(id), {...root, bodyWriteGuard:{...guard,lifecycle:{...guard.lifecycle,state:"uncertain",completion:null,outcome,updatedAt:NOW()}},updatedAt:NOW()}, {merge:true});
    lifecycleHistory(tx,id,guard,"bodyDispatchUncertain");
  });
};
/* Advisory failure metadata can only add protection; it cannot complete or
   resolve an operation, replace its product response, or accept remote proof. */
export const recordBodyAuxiliaryFailure = async (id: any, holder: any, operationId: any, persistence = false) => {
  await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const {root,guard} = await retainedContext(tx,id,holder,operationId,["completed"]);
    if (guard.active !== true || guard.mode !== "sync" || guard.lifecycle.completion?.kind !== "remoteAccepted") badContext();
    const outcome = remoteOutcome(null,null,persistence ? "localPersistence" : "auxiliary");
    tx.set(BODY_ROOT(id),{...root,bodyWriteGuard:{...guard,lifecycle:{...guard.lifecycle,outcome,updatedAt:NOW()}},updatedAt:NOW()},{merge:true});
    lifecycleHistory(tx,id,guard,"bodyPostDispatchFailure");
  });
};

/* Dispatch entry alone never confirms publication. Independent provider
   readback and its fenced atomic completion are required below. */
export const enterBodyPublication = async (id: string, holder: string, operationId: string) => enterDispatch(id, holder, operationId, true);
export const failBodyDispatch = async (id: string, holder: string, operationId: string, state: "failed" | "uncertain", reason: string) => {
  if (!["failed", "uncertain"].includes(state)) badContext();
  await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const { root, guard } = await retainedContext(tx, id, holder, operationId, ["dispatching"]);
    tx.set(BODY_ROOT(id), { ...root, bodyWriteGuard: { ...guard, lifecycle: { ...guard.lifecycle, state, completion: null, failureReason: String(reason).slice(0,300), updatedAt: NOW() } }, updatedAt: NOW() }, { merge: true });
    lifecycleHistory(tx,id,guard,"bodyDispatchFailed");
  });
};
export const completeBodyNoDispatch = async (id: string, holder: string, operationId: string, reason: string) => {
  return firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const { root, guard } = await retainedContext(tx, id, holder, operationId, ["acquired"], true);
    if (guard.mode !== "sync" || !NO_DISPATCH_REASONS.includes(reason)) badContext();
    const completion = { protocol: COORDINATION_PROTOCOL, kind: "noDispatch", productId: id, holder, operationId,
      leaseId: guard.leaseId, mode: guard.mode, contextHash: contextDigest(guard), reason, target: guard.shopifyProductId, completedAt: NOW() };
    tx.set(BODY_ROOT(id), { ...root, bodyWriteGuard: { ...guard, lifecycle: { ...guard.lifecycle, state: "completed", completion, updatedAt: NOW() } }, updatedAt: NOW() }, { merge: true });
    lifecycleHistory(tx,id,guard,"bodyNoDispatchCompleted");
    return completion;
  });
};

export const beginBodyLease = async (
  productId: string,
  mode: BodyLease["mode"],
  holder: string,
  ttlMs: number,
  expectedRevision?: number,
  bodyHash?: string,
  operationId?: string,
): Promise<BodyLease> => {
  const acquisition = await acquireBodyCoordination({
    productId, mode, holder, ttlMs,
    operationId: operationId ?? `op-${randomUUID()}`,
    expectedRevision: expectedRevision ?? null,
    bodyHash: bodyHash ?? null,
  });
  return acquisition.lease;
};

export const getBodyLease = async (productId: string): Promise<BodyLease | null> => {
  const snap = await BODY_LEASE(productId).get();
  if (!snap.exists) return null;
  const lease = validateBodyLease(snap.data());
  return bodyLeaseExpired(lease) ? null : lease;
};


export const renewBodyLease = async (id: string, holder: string, ttlMs: number, operationId?: string) => {
  return firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    let ctx;
    try { ctx = await retainedContext(tx, id, holder, operationId || "", ["acquired", "dispatching"], true); } catch { return false; }
    tx.set(BODY_LEASE(id), { ...ctx.lease, expiresAt: new Date(Date.now()+ttlMs).toISOString(), renewedAt: NOW() }, { merge: true });
    return true;
  });
};
export const releaseBodyLease = async (id: string, holder: string, operationId?: string) => {
  await firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    let ctx;
    try { ctx = await retainedContext(tx, id, holder, operationId || "", ["acquired", "dispatching", "completed", "failed", "uncertain"]); } catch { return; }
    tx.set(BODY_LEASE(id), { ...ctx.lease, expiresAt: new Date(0).toISOString() }, { merge: true });
  });
};
export const resolveBodyWriteGuard = async (id: string, holder: string, operationId: string, _callerClaim: unknown = undefined) => {
  return firestore.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    let ctx;
    try { ctx = await retainedContext(tx, id, holder, operationId, ["completed"]); } catch { return false; }
    const { root, guard } = ctx, completion = guard.lifecycle.completion;
    if (guard.active !== true || !completionValid(guard, completion, id)) return false;
    /* Publication cleanup is atomic with private independent-readback completion. */
    if (guard.mode === "publish") return false;
    tx.set(BODY_ROOT(id), { ...root, bodyWriteGuard: { ...guard, active: false, resolvedAt: NOW(),
      resolvedBy: "operation:"+operationId, resolutionEvidence: completion }, updatedAt: NOW() }, { merge: true });
    lifecycleHistory(tx,id,guard,"bodyWriteGuardResolved");
    return true;
  });
};

export const beginBodyAttempt = async (
  id: string,
  draft: BodyDraft | BodyApproved,
  attempt: BodyAttempt,
): Promise<BodyAttempt> => {
  if (attempt.state !== "pending") fail("A new publication attempt must be pending, never caller-confirmed.", 409);
  return firestore.runTransaction(async tx => {
    const ref = BODY_ATTEMPT(id, attempt.attemptId);
    const [existing, root, product] = await Promise.all([
      tx.get(ref), tx.get(BODY_ROOT(id)), tx.get(firestore.collection("products").doc(id)),
    ]);
    if (existing.exists) {
      const old = existing.data() as BodyAttempt;
      if (old.revision !== attempt.revision || old.bodyHash !== attempt.bodyHash) {
        fail("Idempotency key was already used for different body content.", 409);
      }
      return validateBodyAttempt(old, 0, "");
    }
    const linked = resolveBodyProductIdentity(product.data() as Record<string, any>,id);
    if (!product.exists || !linked || attempt.shopifyProductId !== linked) fail("Publication target is not the authoritative linked product.",409);
    const rootData = root.data() ?? {};
    if (rootData.activeBodyPublication) fail("Another body publication must be completed or reconciled first.", 409);
    const ownership = data<BodyOwnership>(await tx.get(BODY_APPROVED(id)));
    if (ownership && ownership.ownershipState === "approved" && ownership.bodyRevision !== attempt.revision) {
      fail("A different approved body revision exists. Start a replacement revision first.", 409);
    }
    tx.set(ref, clean(attempt));
    tx.set(BODY_ROOT(id), { activeBodyPublication: attempt.attemptId, updatedAt: NOW() }, { merge: true });
    historyTx(tx, id, "bodyPublicationStarted", attempt.actorId, { attemptId: attempt.attemptId, revision: attempt.revision });
    return attempt;
  });
};

type PublicationContext = {holder:string;operationId:string;leaseId:string};
const publicationClaimContext = async (tx: FirebaseFirestore.Transaction,id:string,attemptId:string,context:PublicationContext,states:string[],owner?:string) => {
  if (!context) badContext();
  const retained = await retainedContext(tx,id,context.holder,context.operationId,states,true);
  const attemptSnap = await tx.get(BODY_ATTEMPT(id,attemptId)), attempt = attemptSnap.data();
  if (retained.guard.mode !== "publish" || retained.guard.leaseId !== context.leaseId || retained.guard.publicationAttemptId !== attemptId
    || !attempt || attempt.state !== "pending" || attempt.operationId !== context.operationId
    || attempt.productId !== id || attempt.shopifyProductId !== retained.guard.shopifyProductId
    || attempt.revision !== retained.guard.expectedRevision || attempt.bodyHash !== retained.guard.bodyHash
    || attempt.serializedPayload !== retained.decision.ownership?.bodyHtml) badContext();
  if (owner !== undefined && (attempt.leaseOwner !== owner || !owner || Date.parse(attempt.leaseExpiresAt || "") <= Date.now()
    || !Number.isFinite(Date.parse(attempt.leaseExpiresAt || "")))) badContext();
  return {...retained,attempt};
};
export const claimBodyAttempt = async (id:string,attemptId:string,context?:PublicationContext): Promise<{attempt:BodyAttempt;owner:string}|null> => {
  if (!context) return null;
  const owner = randomUUID();
  return firestore.runTransaction(async tx => {
    const {attempt} = await publicationClaimContext(tx,id,attemptId,context,["acquired"]);
    if (Date.parse(attempt.leaseExpiresAt || "") > Date.now()) fail("Publication claim is already active.",409);
    tx.update(BODY_ATTEMPT(id,attemptId),{leaseOwner:owner,leaseExpiresAt:new Date(Date.now()+90000).toISOString(),updatedAt:NOW()});
    return {attempt:attempt as BodyAttempt,owner};
  });
};
export const renewBodyPublicationContext = async (id:string,attemptId:string,owner:string,context:PublicationContext,ttlMs:number) => {
  return firestore.runTransaction(async tx => {
    let retained;
    try { retained = await publicationClaimContext(tx,id,attemptId,context,["acquired","dispatching"],owner); } catch { return false; }
    tx.set(BODY_LEASE(id),{...retained.lease,expiresAt:new Date(Date.now()+ttlMs).toISOString(),renewedAt:NOW()});
    tx.update(BODY_ATTEMPT(id,attemptId),{leaseExpiresAt:new Date(Date.now()+90000).toISOString(),updatedAt:NOW()});
    return true;
  });
};

export const finishBodyAttempt = async (
  id: string,
  attempt: BodyAttempt,
  owner: string,
  remote: Record<string, unknown> | null,
): Promise<void> => {
  fail("Caller-supplied publication completion is retired; use independent provider readback.", 409);
};

/* IV-08: provider observations are obtained here, never accepted from a route,
   mutation callback, request payload or caller-supplied completion claim. */
const stablePublicationValue = (value: any): any => Array.isArray(value)
  ? value.map(stablePublicationValue)
  : objectRecord(value) ? Object.fromEntries(Object.keys(value).sort().map(k => [k, stablePublicationValue(value[k])])) : value;
const publicationProtectedHash = (product: CoordinationRecord) => {
  const { body_html: _body, updated_at: _updated, ...protectedFields } = product;
  return hashObject(stablePublicationValue(protectedFields));
};
const readPublicationProduct = async (target: number, handle: string) => {
  const { shopifyRest } = require("./shopifyHttp") as typeof import("./shopifyHttp");
  const response = await shopifyRest.get(`/products/${target}.json`, { timeout: 15000, maxRedirects: 0 });
  const product = response.data?.product;
  if (response.status !== 200 || applicationErrors(response.data) || !objectRecord(product)
    || product.id !== target || product.handle !== handle || typeof product.body_html !== "string"
    || (product.admin_graphql_api_id != null && product.admin_graphql_api_id !== `gid://shopify/Product/${target}`)) {
    fail("Independent Shopify product retrieval did not establish the exact publication target.", 502);
  }
  return { product, readAt: NOW(), protectedHash: publicationProtectedHash(product) };
};

export const captureBodyPublicationBaseline = async (id: string, attemptId: string, owner: string, context: PublicationContext) => {
  const initial = await firestore.runTransaction(tx => publicationClaimContext(tx, id, attemptId, context, ["acquired"], owner));
  const snapshot = await readPublicationProduct(initial.attempt.shopifyProductId, initial.decision.ownership!.handle);
  await firestore.runTransaction(async tx => {
    const current = await publicationClaimContext(tx, id, attemptId, context, ["acquired"], owner);
    if (current.attempt.baseline != null) fail("Publication baseline is already captured; reconcile the existing attempt.", 409);
    tx.update(BODY_ATTEMPT(id, attemptId), { baseline: {
      productId: current.attempt.shopifyProductId, handle: snapshot.product.handle,
      bodyHtml: snapshot.product.body_html, protectedHash: snapshot.protectedHash, readAt: snapshot.readAt,
    }, updatedAt: NOW() });
  });
};

export const verifyBodyPublication = async (id: string, attemptId: string, owner: string, context: PublicationContext): Promise<BodyOwnership> => {
  const initial = await firestore.runTransaction(tx => publicationClaimContext(tx, id, attemptId, context, ["dispatching"], owner));
  if (!objectRecord(initial.attempt.baseline) || !nonEmptyString(initial.guard.lifecycle.dispatchId)) badContext();
  const snapshot = await readPublicationProduct(initial.attempt.shopifyProductId, initial.decision.ownership!.handle);
  if (snapshot.product.body_html !== initial.attempt.serializedPayload
    || bodyHashContent(snapshot.product.body_html) !== initial.attempt.bodyHash
    || snapshot.protectedHash !== initial.attempt.baseline.protectedHash) {
    fail("Independent readback differs from the approved body or protected baseline. No automatic rewrite or rollback was attempted.", 409);
  }
  return firestore.runTransaction(async tx => {
    const current = await publicationClaimContext(tx, id, attemptId, context, ["dispatching"], owner);
    if (current.guard.lifecycle.dispatchId !== initial.guard.lifecycle.dispatchId
      || hashObject(current.attempt.baseline) !== hashObject(initial.attempt.baseline)
      || current.attempt.serializedPayload !== snapshot.product.body_html
      || current.guard.productFingerprint !== hashObject(current.product)) badContext();
    const { root, guard, lease } = current;
    const completion = { protocol: COORDINATION_PROTOCOL, kind: "independentReadback", productId: id,
      holder: context.holder, operationId: context.operationId, leaseId: context.leaseId, mode: "publish",
      contextHash: contextDigest(guard), dispatchId: guard.lifecycle.dispatchId, target: guard.shopifyProductId,
      bodyHash: current.attempt.bodyHash, protectedHash: snapshot.protectedHash, readAt: snapshot.readAt, completedAt: NOW() };
    const next: BodyOwnership = clean({ ...current.decision.ownership!, ownershipState: "publicationConfirmed",
      publicationStatus: "confirmed", publicationAttemptId: attemptId, updatedAt: NOW(),
      lastShopifyReadback: { verification: "independentShopifyRead", ...completion },
      rollbackReference: { publicationAttemptId: attemptId, bodyHtml: current.attempt.baseline.bodyHtml, capturedAt: current.attempt.baseline.readAt } });
    tx.set(BODY_APPROVED(id), next);
    tx.update(BODY_ATTEMPT(id, attemptId), { state: "succeeded", error: null, leaseOwner: null, leaseExpiresAt: null, updatedAt: NOW() });
    tx.set(BODY_ROOT(id), { ...root, activeBodyPublication: null, updatedAt: NOW(), bodyWriteGuard: { ...guard,
      active: false, resolvedAt: NOW(), resolvedBy: "operation:" + context.operationId, resolutionEvidence: completion,
      lifecycle: { ...guard.lifecycle, state: "completed", completion, updatedAt: NOW() } } });
    tx.set(BODY_LEASE(id), { ...lease, expiresAt: new Date(0).toISOString() });
    tx.set(_BODY_LEASES_GLOBAL().doc(context.leaseId), { expiresAt: new Date(0).toISOString() }, { merge: true });
    historyTx(tx, id, "bodyPublicationIndependentlyVerified", current.attempt.actorId, { attemptId, operationId: context.operationId });
    return next;
  });
};

/* Recovery is readback-only: never replay the write after a timeout, crash,
   ambiguous commit, expired claim or uncertain provider response. */
export const reconcileBodyPublication = async (id: string, attemptId: string, actorId: number): Promise<BodyOwnership> => {
  const owner = randomUUID();
  const context = await firestore.runTransaction(async tx => {
    const rootSnap = await tx.get(BODY_ROOT(id)), raw = rootSnap.data()?.bodyWriteGuard;
    if (!objectRecord(raw) || !raw.active || raw.mode !== "publish" || raw.publicationAttemptId !== attemptId) badContext();
    const retained = await retainedContext(tx, id, raw.holder, raw.operationId, ["dispatching", "uncertain"]);
    const attempt = (await tx.get(BODY_ATTEMPT(id, attemptId))).data();
    if (!attempt || !["pending", "uncertain"].includes(attempt.state) || attempt.actorId !== actorId
      || attempt.operationId !== raw.operationId || attempt.revision !== raw.expectedRevision
      || attempt.bodyHash !== raw.bodyHash || attempt.serializedPayload !== retained.decision.ownership?.bodyHtml
      || !objectRecord(attempt.baseline) || !nonEmptyString(raw.lifecycle.dispatchId)
      || !(attempt.leaseOwner == null && attempt.leaseExpiresAt == null
        || nonEmptyString(attempt.leaseOwner) && validTimestamp(attempt.leaseExpiresAt) && Date.parse(attempt.leaseExpiresAt) <= Date.now())) badContext();
    tx.update(BODY_ATTEMPT(id, attemptId), { state: "pending", leaseOwner: owner, leaseExpiresAt: new Date(Date.now() + 90000).toISOString(), updatedAt: NOW() });
    tx.set(BODY_LEASE(id), { ...retained.lease, expiresAt: new Date(Date.now() + 300000).toISOString(), renewedAt: NOW() });
    tx.set(BODY_ROOT(id), { ...retained.root, bodyWriteGuard: { ...raw, lifecycle: { ...raw.lifecycle, state: "dispatching", completion: null, updatedAt: NOW() } } });
    return { holder: raw.holder, operationId: raw.operationId, leaseId: raw.leaseId } as PublicationContext;
  });
  try { return await verifyBodyPublication(id, attemptId, owner, context); }
  catch (error) {
    try { await markBodyOwnershipUncertain(id, attemptId, "Independent reconciliation could not confirm the publication.", { ...context, claimOwner: owner }); } catch {}
    throw error;
  }
};

export const getConfirmedBodyPublication = async (id: string, attemptId: string, actorId: number): Promise<BodyOwnership> => {
  return firestore.runTransaction(async tx => {
    const [rootSnap, approvedSnap, attemptSnap, productSnap] = await Promise.all([
      tx.get(BODY_ROOT(id)), tx.get(BODY_APPROVED(id)), tx.get(BODY_ATTEMPT(id, attemptId)),
      tx.get(firestore.collection("products").doc(id)),
    ]);
    const root = rootSnap.data(), attempt = attemptSnap.data(), guard = root?.bodyWriteGuard;
    const current = approvedSnap.data();
    const decision = decideBodyOwnership(current, { adminDocumentId: id, shopifyProductId: productNumericShopifyId(productSnap.data() as Record<string, any>) ?? undefined });
    if (!root || root.activeBodyPublication || !attempt || attempt.state !== "succeeded" || attempt.actorId !== actorId
      || !validGuardResolutionRecord(guard, id) || guard.lifecycle.completion.kind !== "independentReadback"
      || guard.publicationAttemptId !== attemptId || guard.operationId !== attempt.operationId
      || !decision.metadataValid || current?.ownershipState !== "publicationConfirmed" || current.publicationAttemptId !== attemptId
      || current.bodyHash !== attempt.bodyHash || current.bodyRevision !== attempt.revision
      || guard.bodyHash !== attempt.bodyHash || guard.expectedRevision !== attempt.revision
      || current.shopifyProductId !== attempt.shopifyProductId) badContext();
    return validateBodyOwnership(current);
  });
};

export const markBodyAttempt = async (id:string,attemptId:string,owner:string,state:"uncertain"|"conflict",error:string,context?:PublicationContext): Promise<void> => {
  if (state !== "uncertain" && state !== "conflict") fail("Unsupported publication state transition.",409);
  // An unfenced legacy call (including system or a claim owner alone) has no authority.
  if (!context) return;
  await markBodyOwnershipUncertain(id,attemptId,error,{...context,claimOwner:owner});
};

export const releaseBodyOwnership = async (
  id: string,
  actor: { id: number; name: string },
  replacementPolicy: "retainApproved" | "restoreVendorSource" | "requireReview",
  context?: { operationId: string; holder: string; leaseId: string },
): Promise<BodyOwnership> => {
  return firestore.runTransaction(async tx => {
    if (!["retainApproved","restoreVendorSource","requireReview"].includes(replacementPolicy)) badContext();
    if (!context) badContext();
    const retained = await retainedContext(tx, id, context.holder, context.operationId, ["acquired"], true);
    if (retained.guard.mode !== "release" || retained.guard.leaseId !== context.leaseId) badContext();
    const [currentSnap, rootSnap] = await Promise.all([
      tx.get(BODY_APPROVED(id)), tx.get(BODY_ROOT(id)),
    ]);
    const current = data<BodyOwnership>(currentSnap);
    const currentState = current?.ownershipState ?? null;
    const currentPubStatus = current?.publicationStatus ?? null;
    if (!current || current.ownershipState !== "approved") fail("No active approved body ownership to release.", 409);
    /* IV-05.A2-01: protective retention is not authoritative metadata validity.
       A malformed approved record must never be released into eligible unowned. */
    const releaseDecision = decideBodyOwnership(current, { adminDocumentId: id });
    if (releaseDecision.outcome !== "protected" || !releaseDecision.metadataValid) {
      fail(`Body ownership metadata is not authoritative for release (${releaseDecision.code}).`, 409);
    }
    /* Ownership release cannot bypass unresolved publication attempts. */
    if (currentPubStatus === "uncertain" || currentPubStatus === "pending"
      || currentState === "publicationPending" || currentState === "publicationUncertain") {
      fail("Complete or reconcile the unresolved body publication before releasing ownership.", 409);
    }
    const root = rootSnap.data() ?? {};
    if (root.activeBodyPublication) fail("Complete or reconcile the current body publication before releasing ownership.", 409);
    const guard = root.bodyWriteGuard;
    if (!context || !guard || typeof guard !== "object" || Array.isArray(guard)) {
      fail("Ownership release requires the exact retained coordination context.", 409);
    }
    if (guard.active !== true || guard.mode !== "release"
      || guard.operationId !== context.operationId || guard.holder !== context.holder
      || guard.leaseId !== context.leaseId || guard.lifecycle?.state !== "acquired") {
      fail("Ownership release coordination context is incomplete, inconsistent or already terminal.", 409);
    }
    const releaseReference = { releasedAt: NOW(), releasedBy: actor.id, previousState: current.ownershipState, previousBodyHash: current.bodyHash, policy: replacementPolicy, operationId: context.operationId, leaseId: context.leaseId };

    let next: BodyOwnership;
    if (replacementPolicy === "retainApproved") {
      /* retainApproved genuinely retains the approved description: keep the
         approved body and protection, clear only approver accountability. */
      next = clean({
        ...current,
        ownershipState: "approved",
        approverId: null,
        approverName: null,
        approvedAt: null,
        publicationAttemptId: null,
        publicationStatus: null,
        rollbackReference: { ...(current.rollbackReference || {}), ...releaseReference },
        updatedAt: NOW(),
      });
    } else if (replacementPolicy === "restoreVendorSource") {
      next = clean({
        ...current,
        ownershipState: "unowned",
        bodyRevision: null,
        bodyHash: null,
        bodyHtml: null,
        approverId: null,
        approverName: null,
        approvedAt: null,
        publicationAttemptId: null,
        publicationStatus: null,
        lastShopifyReadback: null,
        rollbackReference: releaseReference,
        materialSourceChangeReviewStatus: "none",
        updatedAt: NOW(),
      });
    } else {
      /* requireReview: preserve protection while review is pending. */
      next = clean({
        ...current,
        ownershipState: "reviewRequired",
        materialSourceChangeReviewStatus: "pending",
        publicationAttemptId: null,
        publicationStatus: null,
        rollbackReference: { ...(current.rollbackReference || {}), ...releaseReference },
        updatedAt: NOW(),
      });
    }
    tx.set(BODY_APPROVED(id), next);
    tx.set(BODY_ROOT(id), {
      activeBodyApproval: null,
      bodyWriteGuard: {
        ...guard,
        lifecycle: {
          ...guard.lifecycle, state: "completed", updatedAt: NOW(),
          completion: {
            protocol: COORDINATION_PROTOCOL, productId: id, holder: context.holder, contextHash: contextDigest(guard),
            kind: "localRelease", operationId: context.operationId, leaseId: context.leaseId,
            mode: "release", ownershipPolicy: replacementPolicy, releasedAt: releaseReference.releasedAt,
            previousBodyHash: guard.bodyHash ?? null,
            resultingOwnershipState: next.ownershipState,
            resultingOwnershipRevision: next.bodyRevision ?? null,
            completedAt: NOW(),
          },
        },
      },
      updatedAt: NOW(),
    }, { merge: true });
    historyTx(tx, id, "bodyOwnershipReleased", actor.id, { previousRevision: current.bodyRevision, policy: replacementPolicy });
    return next;
  });
};

export const rollbackBodyOwnership = async (
  id: string,
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  return firestore.runTransaction(async tx => {
    const [currentSnap, rootSnap] = await Promise.all([
      tx.get(BODY_APPROVED(id)), tx.get(BODY_ROOT(id)),
    ]);
    const current = data<BodyOwnership>(currentSnap);
    if (!current || current.ownershipState !== "approved") fail("No active approved body ownership to rollback.", 409);
    const root = rootSnap.data() ?? {};
    if (root.activeBodyPublication) fail("Complete or reconcile the current body publication before rolling back.", 409);
    const rollbackRef = current.rollbackReference;
    if (!rollbackRef || typeof rollbackRef !== "object") fail("No rollback snapshot available for this approved body.", 409);
    const previousState = (rollbackRef as any).previousState || "unowned";
    const previousBodyRevision = (rollbackRef as any).previousBodyRevision;
    const previousBodyHash = (rollbackRef as any).previousBodyHash;
    /* Preserve the current body HTML so protection is not dropped; a confirmed
       Shopify restoration is a separate authorized write. */
    const preservedBodyHtml = current.bodyHtml;
    /* The restored bodyHash must always match the SHA-256 of the preserved HTML
       bytes. Never associate a historical hash with different HTML content. */
    const expectedBodyHash = preservedBodyHtml !== null && preservedBodyHtml !== undefined
      ? bodyHashContent(preservedBodyHtml)
      : null;
    if (previousBodyHash !== null && previousBodyHash !== undefined && expectedBodyHash !== null) {
      if (previousBodyHash !== expectedBodyHash) {
        fail("Rollback rejected: historical body hash does not match preserved body HTML bytes. Refusing to restore inconsistent ownership state.", 409);
      }
    }
    const bodyHash = previousBodyHash ?? expectedBodyHash ?? current.bodyHash;
    /* Restore only explicitly selected ownership fields from the rollback
       snapshot. bodyHtml is preserved so protection is retained. */
    const next: BodyOwnership = clean({
      ...current,
      ownershipState: previousState as BodyOwnershipState,
      bodyRevision: previousBodyRevision ?? current.bodyRevision,
      bodyHash,
      rollbackReference: { ...rollbackRef, rolledBackAt: NOW(), rolledBackBy: actor.id },
      updatedAt: NOW(),
    });
    tx.set(BODY_APPROVED(id), next);
    tx.set(BODY_ROOT(id), { updatedAt: NOW() }, { merge: true });
    historyTx(tx, id, "bodyRolledBack", actor.id, { previousState: next.ownershipState });
    return next;
  });
};

export const getBodyAttempt = async (id: string, key: string) => {
  const snap = await BODY_ATTEMPT(id, key).get();
  return snap.exists ? (snap.data() as BodyAttempt) : null;
};

export const markBodyOwnershipReviewRequired = async (
  id: string,
  actor: { id: number; name: string },
): Promise<BodyOwnership> => {
  return firestore.runTransaction(async tx => {
    const [currentSnap] = await Promise.all([tx.get(BODY_APPROVED(id))]);
    const current = data<BodyOwnership>(currentSnap);
    if (!current || current.ownershipState !== "approved") fail("No active approved body ownership to mark for review.", 409);
    const next: BodyOwnership = clean({
      ...current,
      ownershipState: "reviewRequired",
      materialSourceChangeReviewStatus: "pending",
      updatedAt: NOW(),
    });
    tx.set(BODY_APPROVED(id), next);
    historyTx(tx, id, "bodyReviewRequired", actor.id, { revision: current.bodyRevision });
    return next;
  });
}

// Status-only interpretation. Keep the ordinary writer API unchanged: uncertain
// legacy data must not become evidence that an unowned body write is safe.
export const inspectBodyWriteGuard = async (id : string): Promise<"absent" | "active" | "resolved" | "ambiguous"> => {
  const snap=await BODY_ROOT(id).get();
  const result=inspectPersistentGuard(snap.data(),id,snap.exists);
  if(result.state==="resolved" && result.guard.lifecycle?.completion?.kind==="localRelease"){
    const approved=await BODY_APPROVED(id).get();
    if(!approved.exists || !localReleaseMatches(result.guard,approved.data()))return "ambiguous";
  }
  return result.state;
};

export const getBodyWriteGuard = async (id: string): Promise<{ active: boolean; mode: string; holder: string; shopifyProductId: number | null; startedAt: string; resolvedAt: string | null } | null> => {
  const snap = await BODY_ROOT(id).get();
  if (!snap.exists) return null;
  const root = snap.data() ?? {};
  const guard = root.bodyWriteGuard;
  if (!guard || typeof guard !== "object") return null;
  return guard as { active: boolean; mode: string; holder: string; shopifyProductId: number | null; startedAt: string; resolvedAt: string | null };
};

export const setBodyWriteGuard = async (
  _id: string,
  _guard: { active: boolean; mode: string; holder: string; shopifyProductId: number | null; startedAt: string; resolvedAt: string | null } & { operationId: string },
): Promise<void> => {
  fail("Standalone body write guard creation is retired; use acquireBodyCoordination so protection is bound to an authoritative acquisition.", 409);
};

/* IV-03: Guard resolution is separate from lease release and must be fenced by
   the exact operation identity. Resolution requires an active guard whose
   operationId and holder match; an omitted identity is rejected. */
export const markBodyOwnershipUncertain = async (id:string,attemptId:string,error:string,context?:PublicationContext & {claimOwner:string}): Promise<BodyOwnership> => {
  if (!context) badContext();
  return firestore.runTransaction(async tx => {
    const retained = await publicationClaimContext(tx,id,attemptId,context,["dispatching"],context.claimOwner);
    const current = retained.decision.ownership;
    if (!current || current.bodyRevision !== retained.attempt.revision || current.bodyHash !== retained.attempt.bodyHash) badContext();
    const next:BodyOwnership = clean({...current,ownershipState:"publicationUncertain",publicationStatus:"uncertain",publicationAttemptId:attemptId,updatedAt:NOW()});
    tx.set(BODY_APPROVED(id),next);
    tx.update(BODY_ATTEMPT(id,attemptId),{state:"uncertain",error:error.slice(0,300),updatedAt:NOW(),leaseOwner:null,leaseExpiresAt:null});
    tx.set(BODY_ROOT(id),{...retained.root,bodyWriteGuard:{...retained.guard,lifecycle:{...retained.guard.lifecycle,state:"uncertain",completion:null,failureReason:error.slice(0,300),updatedAt:NOW()}},updatedAt:NOW()});
    historyTx(tx,id,"bodyPublishUncertain",undefined,{attemptId,operationId:context.operationId,leaseId:context.leaseId});
    return next;
  });
};

export { bodyIsApprovedAndOwned };
