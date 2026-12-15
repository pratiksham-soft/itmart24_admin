import { createHash } from "crypto";
import DOMPurify from "isomorphic-dompurify";
import { fail, safeId, revision, hashContent, hashObject, clean } from "./productEditorial.domain";

export const BODY_SCHEMA_VERSION = 1;

/* The same established linkage fields are checked at every real writer boundary.
   A present invalid value must never disappear through numeric coercion. */
export const resolveBodyProductIdentity = (product: Record<string, any>, documentId?: string): number | null => {
  const record = (v: any) => v && typeof v === "object" && !Array.isArray(v);
  if (!record(product) || (documentId !== undefined && product.id != null && product.id !== documentId)) fail("Product document identity mismatch.", 409);
  if (product.shopify != null && !record(product.shopify)) fail("Malformed Shopify linkage.", 400);
  const shopify = product.shopify ?? {};
  if (shopify.identifiers != null && !record(shopify.identifiers)) fail("Malformed Shopify identifiers.", 400);
  const identifiers = shopify.identifiers ?? {};
  const values = new Set<number>();
  for (const value of [identifiers.productId, shopify.productId, product.shopifyProductId,
    identifiers.graphqlId, shopify.graphqlId, identifiers.shopifyGraphqlId]) {
    if (value === undefined || value === null) continue;
    let n: number;
    if (typeof value === "number") n = value;
    else if (typeof value === "string" && /^(?:gid:\/\/shopify\/Product\/)?[1-9]\d*$/.test(value)) n = Number(value.split("/").pop());
    else fail("Invalid Shopify product identifier representation or type.", 400);
    if (!Number.isSafeInteger(n) || n <= 0) fail("Invalid Shopify product identifier.", 400);
    values.add(n);
  }
  if (values.size > 1) fail("Conflicting Shopify product identifiers on the product document.", 409);
  return values.size ? [...values][0] : null;
};

/* Explicit server intent is necessary but never sufficient for creation. Reuse
   the existing approved vendor listing/claim contract, excluding imported or
   previously synchronized records even if their numeric linkage was lost. */
export const bodyNewProductEligible = (product: Record<string, any>) =>
  resolveBodyProductIdentity(product) === null && product.source === "vendor"
  && product.lifecycleStatus === "active" && typeof product.vendorId === "string" && product.vendorId.length > 0
  && product.ownership?.claimed === true && product.ownership.claimedByVendorId === product.vendorId
  && ![product.shopify?.product, product.shopify?.shopifyData, product.shopify?.syncedAt, product.shopify?.syncAction, product.shopifyHandle, product.shopifyProductURL,
    product.shopifyProductUrl, product.shopifyAdminUrl, product.shopify?.handle, product.shopify?.identifiers?.handle,
    product.shopify?.shopifyProductURL, product.shopify?.shopifyProductUrl, product.shopify?.shopifyAdminUrl].some(v => v != null && v !== "");

export type BodyProductCreationIntent = "newVendorProduct" | "adminActivation";

/* Activation is an explicit Admin decision. Pending submissions need not have
   been claimed or activated already; lifecycle changes still wait for Shopify
   success. Ordinary edits retain the narrower approved-listing contract. */
export const bodyProductCreationEligible = (product: Record<string, any>, intent: unknown) => {
  if (intent === "newVendorProduct") return bodyNewProductEligible(product);
  return intent === "adminActivation"
    && resolveBodyProductIdentity(product) === null
    && ["pending", "active", "rejected", "on-hold"].includes(product.lifecycleStatus ?? "pending");
};

export const BODY_OWNERSHIP_STATES = [
  "unowned", "draft", "approved", "publicationPending", "publicationConfirmed",
  "publicationFailed", "publicationUncertain", "replacementPending", "rollbackPending", "reviewRequired",
] as const;

export type BodyOwnershipState = typeof BODY_OWNERSHIP_STATES[number];

export const isBodyOwnershipState = (value: unknown): value is BodyOwnershipState =>
  typeof value === "string" && (BODY_OWNERSHIP_STATES as readonly string[]).includes(value);

export type BodyDraft = {
  revision: number;
  shopifyProductId: number;
  handle: string;
  bodyHtml: string;
  bodyHash: string;
  sourceFactsFingerprint: string;
  inputFingerprint: string;
  proposedBy: number;
  proposedByName: string;
  proposedAt: string;
  expectedRevision: number;
  baseSourceFactsFingerprint?: string | null;
};

export type BodyApproved = {
  revision: number;
  bodyHtml: string;
  bodyHash: string;
  sourceFactsFingerprint: string;
  inputFingerprint: string;
  approverId: number;
  approverName: string;
  approvedAt: string;
  expectedRevision: number;
  shopifyProductId: number;
  shopifyGraphqlId: string;
  handle: string;
  adminDocumentId: string;
  sourceFactsFingerprintAtApproval: string;
};

export type BodyOwnership = {
  schemaVersion: number;
  adminDocumentId: string;
  shopifyProductId: number;
  shopifyGraphqlId: string;
  handle: string;
  ownershipState: BodyOwnershipState;
  bodyRevision?: number | null;
  bodyHash?: string | null;
  bodyHtml?: string | null;
  sourceFactsFingerprint?: string | null;
  inputFingerprint?: string | null;
  approverId?: number | null;
  approverName?: string | null;
  approvedAt?: string | null;
  publicationAttemptId?: string | null;
  publicationStatus?: string | null;
  lastShopifyReadback?: Record<string, unknown> | null;
  rollbackReference?: Record<string, unknown> | null;
  materialSourceChangeReviewStatus?: "none" | "pending" | "reviewed" | "rejected";
  updatedAt: string;
};

export type BodyAttempt = {
  attemptId: string;
  idempotencyKey: string;
  productId: string;
  shopifyProductId: number;
  revision: number;
  bodyHash: string;
  serializedPayload: string;
  state: "pending" | "succeeded" | "failed" | "uncertain" | "conflict";
  actorId: number;
  actorName: string;
  operationId?: string | null;
  baseline?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  error?: string | null;
  leaseOwner?: string | null;
  leaseExpiresAt?: string | null;
};

export type BodyLease = {
  leaseId: string;
  productId: string;
  holder: string;
  mode: "sync" | "publish" | "replace" | "rollback" | "release";
  acquiredAt: string;
  expiresAt: string;
  renewedAt?: string | null;
  expectedRevision?: number | null;
  bodyHash?: string | null;
  operationId?: string;
};

export const bodyHashContent = (html: string) => hashContent(html);

const bodyCanonical = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(bodyCanonical)
  : value && typeof value === "object"
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).filter(([, v]) => v !== undefined).map(([k, v]) => [k, bodyCanonical(v)]))
    : value;

export const safeGid = (value: unknown): string => {
  if (typeof value !== "string") fail("GID must be a string.");
  if (!/^gid:\/\/shopify\/Product\/\d+$/.test(value)) fail("Invalid Shopify GID. Expected gid://shopify/Product/<numericId>.");
  return value;
};

export const bodyInputFingerprint = (payload: Record<string, any>) =>
  hashContent(JSON.stringify(bodyCanonical(payload)));

export const bodySourceFactsFingerprint = (product: Record<string, any>) => {
  const vendorBasic = product.vendor && product.vendor.basic ? product.vendor.basic : {};
  const basic = product.basic || {};
  const facts = {
    productName: String(vendorBasic.productName || basic.productName || "").slice(0, 200),
    category: String(vendorBasic.categoryName || vendorBasic.category || basic.categoryName || basic.category || "").slice(0, 200),
    description: String(vendorBasic.description || basic.description || "").slice(0, 12000),
    features: Array.isArray(product.vendor?.features || product.features)
      ? (product.vendor?.features || product.features).slice(0, 30).map((f: any) =>
        ({ name: String(typeof f === "string" ? f : f?.name || "").slice(0, 200), description: String(typeof f === "string" ? "" : f?.description || "").slice(0, 1200) }))
      : [],
    integrations: Array.isArray(product.vendor?.integrations || product.integrations)
      ? (product.vendor?.integrations || product.integrations).slice(0, 20).map(String)
      : [],
    officialLinks: [...new Set([
      vendorBasic.demoLink,
      vendorBasic.website,
      vendorBasic.officialUrl,
      ...(Array.isArray(product.vendor?.officialLinks) ? product.vendor.officialLinks : [])
    ].filter((v: any) => typeof v === "string" && v.length < 2048))].slice(0, 3),
  };
  return hashContent(JSON.stringify(bodyCanonical(facts)));
};

const bodyHtmlText = (v: unknown, path: string): string => {
  if (typeof v !== "string" || v.length === 0 || v.length > 100000) fail(`${path} must be a nonempty string of at most 100000 characters.`);
  return v as string;
};

export const validateBodyDraft = (raw: unknown, actorId: number, actorName: string): BodyDraft => {
  const b = (typeof raw === "object" && raw !== null && !Array.isArray(raw)) ? raw as Record<string, any> : fail("Body draft must be an object.");
  if (typeof b.shopifyProductId !== "number" || !Number.isSafeInteger(b.shopifyProductId) || b.shopifyProductId <= 0) fail("shopifyProductId must be a positive integer.");
  const shopifyProductId = b.shopifyProductId;
  const handle = safeId(b.handle);
  const bodyHtml = validateBodyHtml(b.bodyHtml, "bodyHtml");
  const expectedRevision = revision(b.expectedRevision);
  const baseSourceFactsFingerprint = b.baseSourceFactsFingerprint !== undefined && b.baseSourceFactsFingerprint !== null
    ? safeId(String(b.baseSourceFactsFingerprint))
    : null;
  const bodyHash = bodyHashContent(bodyHtml);
  const sourceFactsFingerprint = b.sourceFactsFingerprint !== undefined && b.sourceFactsFingerprint !== null
    ? safeId(String(b.sourceFactsFingerprint))
    : bodyHash;
  const inputFingerprint = b.inputFingerprint !== undefined && b.inputFingerprint !== null
    ? safeId(String(b.inputFingerprint))
    : bodyInputFingerprint({ bodyHtml, shopifyProductId, handle, sourceFactsFingerprint });
  return {
    revision: expectedRevision,
    shopifyProductId,
    handle,
    bodyHtml,
    bodyHash,
    sourceFactsFingerprint,
    inputFingerprint,
    proposedBy: actorId,
    proposedByName: actorName,
    proposedAt: new Date().toISOString(),
    expectedRevision,
    baseSourceFactsFingerprint,
  };
};

export const validateBodyApproval = (raw: unknown, actorId: number, actorName: string): BodyApproved => {
  const b = (typeof raw === "object" && raw !== null && !Array.isArray(raw)) ? raw as Record<string, any> : fail("Body approval must be an object.");
  const shopifyProductId = revision(b.shopifyProductId);
  const shopifyGraphqlId = safeGid(b.shopifyGraphqlId);
  const handle = safeId(b.handle);
  const adminDocumentId = safeId(b.adminDocumentId);
  const bodyHtml = validateBodyHtml(b.bodyHtml, "bodyHtml");
  const revisionNum = revision(b.revision);
  const expectedRevision = revision(b.expectedRevision);
  const approverId = revision(b.approverId);
  const approverName = typeof b.approverName === "string" && b.approverName.trim().length > 0 ? b.approverName.trim() : fail("approverName is required.");
  const approvedAt = typeof b.approvedAt === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,3})?Z$/.test(b.approvedAt) ? b.approvedAt : fail("approvedAt must be an ISO UTC timestamp.");
  const bodyHash = bodyHashContent(bodyHtml);
  const sourceFactsFingerprint = safeId(b.sourceFactsFingerprintAtApproval ?? b.sourceFactsFingerprint);
  const inputFingerprint = safeId(b.inputFingerprint ?? bodyInputFingerprint({ bodyHtml, shopifyProductId, handle, sourceFactsFingerprint }));
  return {
    revision: revisionNum,
    bodyHtml,
    bodyHash,
    sourceFactsFingerprint,
    inputFingerprint,
    approverId,
    approverName,
    approvedAt,
    expectedRevision,
    shopifyProductId,
    shopifyGraphqlId,
    handle,
    adminDocumentId,
    sourceFactsFingerprintAtApproval: sourceFactsFingerprint,
  };
};

export const validateBodyOwnership = (raw: unknown): BodyOwnership => {
  const b = (typeof raw === "object" && raw !== null && !Array.isArray(raw)) ? raw as Record<string, any> : fail("Body ownership must be an object.");
  const schemaVersion = revision(b.schemaVersion);
  if (schemaVersion !== BODY_SCHEMA_VERSION) fail(`Unsupported body ownership schema version. Expected ${BODY_SCHEMA_VERSION}.`);
  const adminDocumentId = safeId(b.adminDocumentId);
  const shopifyProductId = revision(b.shopifyProductId);
  const shopifyGraphqlId = safeGid(b.shopifyGraphqlId);
  const handle = safeId(b.handle);
  const ownershipState = isBodyOwnershipState(b.ownershipState) ? b.ownershipState : fail("Unrecognized body ownership state.");
  const bodyRevision = b.bodyRevision !== undefined && b.bodyRevision !== null ? revision(b.bodyRevision) : null;
  const bodyHash = b.bodyHash !== undefined && b.bodyHash !== null ? safeId(String(b.bodyHash)) : null;
  const bodyHtml = b.bodyHtml !== undefined && b.bodyHtml !== null ? bodyHtmlText(b.bodyHtml, "bodyHtml") : null;
  const sourceFactsFingerprint = b.sourceFactsFingerprint !== undefined && b.sourceFactsFingerprint !== null ? safeId(String(b.sourceFactsFingerprint)) : null;
  const inputFingerprint = b.inputFingerprint !== undefined && b.inputFingerprint !== null ? safeId(String(b.inputFingerprint)) : null;
  const approverId = b.approverId !== undefined && b.approverId !== null ? revision(b.approverId) : null;
  const approverName = b.approverName !== undefined && b.approverName !== null ? (typeof b.approverName === "string" ? b.approverName : fail("approverName must be a string.")) : null;
  const approvedAt = b.approvedAt !== undefined && b.approvedAt !== null ? (typeof b.approvedAt === "string" ? b.approvedAt : fail("approvedAt must be a string.")) : null;
  const publicationAttemptId = b.publicationAttemptId !== undefined && b.publicationAttemptId !== null ? safeId(String(b.publicationAttemptId)) : null;
  const publicationStatus = b.publicationStatus !== undefined && b.publicationStatus !== null ? (typeof b.publicationStatus === "string" ? b.publicationStatus : fail("publicationStatus must be a string.")) : null;
  const lastShopifyReadback = b.lastShopifyReadback !== undefined && b.lastShopifyReadback !== null ? (typeof b.lastShopifyReadback === "object" ? b.lastShopifyReadback : fail("lastShopifyReadback must be an object.")) : null;
  const rollbackReference = b.rollbackReference !== undefined && b.rollbackReference !== null ? (typeof b.rollbackReference === "object" ? b.rollbackReference : fail("rollbackReference must be an object.")) : null;
  const materialSourceChangeReviewStatus = b.materialSourceChangeReviewStatus !== undefined && b.materialSourceChangeReviewStatus !== null
    ? (["none", "pending", "reviewed", "rejected"].includes(b.materialSourceChangeReviewStatus) ? b.materialSourceChangeReviewStatus : fail("Unrecognized materialSourceChangeReviewStatus."))
    : "none";
  const updatedAt = typeof b.updatedAt === "string" ? b.updatedAt : new Date().toISOString();
  return clean({
    schemaVersion,
    adminDocumentId,
    shopifyProductId,
    shopifyGraphqlId,
    handle,
    ownershipState,
    bodyRevision,
    bodyHash,
    bodyHtml,
    sourceFactsFingerprint,
    inputFingerprint,
    approverId,
    approverName,
    approvedAt,
    publicationAttemptId,
    publicationStatus,
    lastShopifyReadback,
    rollbackReference,
    materialSourceChangeReviewStatus,
    updatedAt,
  });
};

export const validateBodyAttempt = (raw: unknown, actorId: number, actorName: string): BodyAttempt => {
  const b = (typeof raw === "object" && raw !== null && !Array.isArray(raw)) ? raw as Record<string, any> : fail("Body attempt must be an object.");
  const attemptId = safeId(b.attemptId ?? b.idempotencyKey);
  const idempotencyKey = safeId(b.idempotencyKey ?? attemptId);
  const productId = safeId(b.productId);
  const shopifyProductId = revision(b.shopifyProductId);
  const revisionNum = revision(b.revision);
  const bodyHash = safeId(b.bodyHash);
  const serializedPayload = typeof b.serializedPayload === "string" ? b.serializedPayload : fail("serializedPayload is required.");
  const state = ["pending", "succeeded", "failed", "uncertain", "conflict"].includes(b.state) ? b.state : fail("Unrecognized body attempt state.");
  return {
    attemptId,
    idempotencyKey,
    productId,
    shopifyProductId,
    revision: revisionNum,
    bodyHash,
    serializedPayload,
    state,
    actorId,
    actorName,
    baseline: b.baseline !== undefined && b.baseline !== null ? (typeof b.baseline === "object" ? b.baseline : fail("baseline must be an object.")) : null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    error: b.error !== undefined && b.error !== null ? String(b.error).slice(0, 300) : null,
    operationId: typeof b.operationId === "string" && b.operationId.length > 0 ? b.operationId : null,
    leaseOwner: null,
    leaseExpiresAt: null,
  };
};

export const validateBodyLease = (raw: unknown): BodyLease => {
  const b = (typeof raw === "object" && raw !== null && !Array.isArray(raw)) ? raw as Record<string, any> : fail("Body lease must be an object.");
  const leaseId = safeId(b.leaseId);
  const productId = safeId(b.productId);
  const holder = safeId(b.holder);
  const mode = ["sync", "publish", "replace", "rollback", "release"].includes(b.mode) ? b.mode : fail("Unrecognized lease mode.");
  const acquiredAt = typeof b.acquiredAt === "string" ? b.acquiredAt : new Date().toISOString();
  const expiresAt = typeof b.expiresAt === "string" ? b.expiresAt : fail("lease expiresAt is required.");
  /* IV-03: operation identity must survive lease interpretation. Dropping it here
     previously allowed renewal/cleanup decisions to fall back to holder-only matching. */
  const operationId = typeof b.operationId === "string" && b.operationId.length > 0 ? safeId(b.operationId) : undefined;
  const expectedRevision = typeof b.expectedRevision === "number" && Number.isSafeInteger(b.expectedRevision) && b.expectedRevision >= 0 ? b.expectedRevision : null;
  const bodyHash = typeof b.bodyHash === "string" && b.bodyHash.length > 0 ? b.bodyHash : null;
  const renewedAt = typeof b.renewedAt === "string" ? b.renewedAt : null;
  return { leaseId, productId, holder, mode, acquiredAt, expiresAt, renewedAt, expectedRevision, bodyHash, operationId };
};

export const bodyLeaseExpired = (lease: BodyLease | null): boolean => {
  if (!lease) return true;
  return Date.parse(lease.expiresAt) <= Date.now();
};

export const bodyIsApprovedAndOwned = (ownership: BodyOwnership | null): boolean =>
  !!ownership && ownership.bodyHash != null && ownership.bodyHtml != null && BODY_PROTECTIVE_STATES.includes(ownership.ownershipState);

export const BODY_PROTECTIVE_STATES: BodyOwnershipState[] = [
  "approved", "publicationPending", "publicationConfirmed", "publicationUncertain", "reviewRequired",
  "replacementPending", "rollbackPending",
];

export const isBodyStateProtective = (ownership: BodyOwnership | null): boolean =>
  !!ownership && BODY_PROTECTIVE_STATES.includes(ownership.ownershipState) && ownership.bodyHash != null && ownership.bodyHtml != null;

/* ============================================================
   IV-05 — Explicit, fail-closed ownership decision contract.

   The decision type distinguishes every outcome the writers must act on.
   Never derive safety from truthiness of a wrapper object: a malformed or
   unavailable record is UNSAFE, a protective or transitional record is
   PROTECTED, and only a positively confirmed absence or a fully validated
   explicit "unowned" record is ELIGIBLE for an ordinary vendor body write.
   ============================================================ */

export type BodyOwnershipDecisionOutcome =
  | "absent"
  | "unowned"
  | "protected"
  | "invalid"
  | "unavailable";

export type BodyOwnershipSafety = "eligible" | "protected" | "unsafe";

export type BodyOwnershipDecision = {
  outcome: BodyOwnershipDecisionOutcome;
  safety: BodyOwnershipSafety;
  omitBodyHtml: boolean;
  /* Protective retention and authoritative metadata validity are separate:
     an invalid legacy record must keep protecting the stored body while
     denying operations that require trustworthy ownership metadata. */
  metadataValid: boolean;
  code: string;
  message?: string;
  ownership?: BodyOwnership | null;
};

export type BodyOwnershipExpectedIdentity = {
  adminDocumentId?: string;
  shopifyProductId?: number | null;
};

const decisionInvalid = (code: string, message: string): BodyOwnershipDecision =>
  ({ outcome: "invalid", safety: "unsafe", omitBodyHtml: true, metadataValid: false, code, message });

const decisionProtected = (ownership: BodyOwnership | null, code: string, message?: string, metadataValid = false): BodyOwnershipDecision =>
  ({ outcome: "protected", safety: "protected", omitBodyHtml: true, metadataValid, code, message, ownership });

const SHA256_HEX = /^[0-9a-f]{64}$/i;

const bodyNumericFromRaw = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return value;
  if (typeof value === "string" && /^gid:\/\/shopify\/Product\/\d+$/.test(value)) {
    const n = Number(value.split("/").pop());
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return null;
};

export const decideBodyOwnership = (
  raw: unknown,
  expected: BodyOwnershipExpectedIdentity = {},
): BodyOwnershipDecision => {
  /* A null/undefined record here is NOT the same as confirmed absence: callers
     prove absence from snapshot.exists === false. An existing-but-empty value
     is malformed and must fail closed. */
  if (raw === null || raw === undefined) {
    return decisionInvalid("malformedRecord", "Body ownership value is null or undefined.");
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return decisionInvalid("malformedRecord", "Body ownership record is not an object.");
  }
  const b = raw as Record<string, any>;

  if (b.schemaVersion !== BODY_SCHEMA_VERSION) {
    return decisionInvalid("unsupportedSchemaVersion", "Unsupported body ownership schema version.");
  }

  const adminDocumentId = typeof b.adminDocumentId === "string" && b.adminDocumentId.length > 0 ? b.adminDocumentId : null;
  if (!adminDocumentId) return decisionInvalid("incompleteMetadata", "adminDocumentId is required.");
  if (expected.adminDocumentId && adminDocumentId !== expected.adminDocumentId) {
    return decisionInvalid("identityMismatch", "Body ownership belongs to a different Admin document.");
  }

  const shopifyProductId = bodyNumericFromRaw(b.shopifyProductId);
  if (shopifyProductId === null) return decisionInvalid("invalidProductIdentity", "shopifyProductId must be a positive integer.");
  if (expected.shopifyProductId != null && shopifyProductId !== expected.shopifyProductId) {
    return decisionInvalid("identityMismatch", "Body ownership Shopify product identity does not match the product.");
  }

  if (typeof b.shopifyGraphqlId !== "string" || !/^gid:\/\/shopify\/Product\/\d+$/.test(b.shopifyGraphqlId)) {
    return decisionInvalid("invalidGid", "shopifyGraphqlId must be an exact Shopify Product GID.");
  }
  const gidNumeric = bodyNumericFromRaw(b.shopifyGraphqlId);
  if (gidNumeric === null || gidNumeric !== shopifyProductId) {
    return decisionInvalid("identityInconsistent", "Shopify numeric and GID identities disagree.");
  }

  const ownershipState = b.ownershipState;
  if (typeof ownershipState !== "string" || !(BODY_OWNERSHIP_STATES as readonly string[]).includes(ownershipState)) {
    return decisionInvalid("unknownState", "Unrecognized body ownership state.");
  }
  const state = ownershipState as BodyOwnershipState;

  const bodyHtmlPresent = typeof b.bodyHtml === "string" && b.bodyHtml.length > 0;
  const bodyHashPresent = typeof b.bodyHash === "string" && b.bodyHash.length > 0;
  const bodyRevisionValid = typeof b.bodyRevision === "number" && Number.isSafeInteger(b.bodyRevision) && b.bodyRevision >= 0;
  /* One schema-derived validity contract: reuse the established authoritative
     ownership validator instead of maintaining a partial duplicate. */
  const structurallyValid = (() => {
    try { validateBodyOwnership(b); return true; } catch { return false; }
  })();

  if (state === "unowned") {
    /* Explicit unowned is only eligible when it genuinely carries no body
       content. A body-bearing unowned record is contradictory: fail closed. */
    if (b.bodyHtml != null || b.bodyHash != null || b.bodyRevision != null) {
      return decisionInvalid("ambiguousUnowned", "Explicit unowned ownership still carries body content.");
    }
    if (!structurallyValid) return decisionInvalid("incompleteMetadata", "Explicit unowned ownership is missing required identity metadata.");
    return { outcome: "unowned", safety: "eligible", omitBodyHtml: false, metadataValid: true, code: "explicitUnowned", ownership: b as BodyOwnership };
  }

  const protectiveState = (BODY_PROTECTIVE_STATES as string[]).includes(state)
    || (state === "publicationFailed" && bodyHtmlPresent && bodyHashPresent);

  if (!protectiveState) {
    /* draft, or a transitional state whose body evidence is gone, cannot be
       interpreted as safe unowned absence. */
    return decisionInvalid("ambiguousState", `Ownership state ${state} is not positively safe for a body write.`);
  }

  /* Protective/transitional states must never be downgraded to unowned merely
     because required body evidence is missing or inconsistent. They remain
     protected, but the metadata is explicitly marked invalid so authoritative
     mutation callers can deny publish/release/replacement operations. */
  if (!bodyRevisionValid || !(b.bodyRevision > 0)) return decisionProtected(b as BodyOwnership, "incompleteProtectedMetadata", "Protected ownership has no valid positive body revision.");
  if (!bodyHtmlPresent) return decisionProtected(b as BodyOwnership, "incompleteProtectedMetadata", "Protected ownership has no stored body HTML.");
  if (!bodyHashPresent) return decisionProtected(b as BodyOwnership, "incompleteProtectedMetadata", "Protected ownership has no stored body hash.");
  if (!SHA256_HEX.test(b.bodyHash)) return decisionProtected(b as BodyOwnership, "invalidHashFormat", "Protected ownership body hash is not a SHA-256 hex digest.");
  if (bodyHashContent(b.bodyHtml) !== String(b.bodyHash).toLowerCase()) {
    return decisionProtected(b as BodyOwnership, "hashMismatch", "Stored body hash does not match the stored body HTML bytes.");
  }
  if (!structurallyValid) {
    return decisionProtected(b as BodyOwnership, "incompleteOwnershipMetadata", "Protected ownership does not satisfy the established ownership schema.");
  }

  return decisionProtected(b as BodyOwnership, state === "approved" || state === "publicationConfirmed" ? "validProtected" : "transitionalProtected", undefined, true);
};

// Write guard with operation fencing identity.
export type BodyWriteGuard = {
  active: boolean;
  mode: string;
  holder: string;
  shopifyProductId: number | null;
  startedAt: string;
  resolvedAt: string | null;
  operationId?: string;
};

// DOMPurify validation reused from the established SEO editorial mechanism.
// Rejects unsafe HTML (scripts, event handlers, unsafe URL schemes, SVG active content, obfuscated URLs)
// without silently transforming reviewed content.
const bodyDomPurify = DOMPurify;

export const unsafeBodyHtml = (html: string): boolean => {
  bodyDomPurify.sanitize(`<p></p>${html}`, {
    ALLOWED_TAGS: ["body", "p", "br", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "strong", "em", "b", "i", "a", "table", "thead", "tbody", "tr", "th", "td", "caption", "blockquote", "pre", "code"],
    ALLOWED_ATTR: ["href", "title", "scope", "colspan", "rowspan"], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false,
    ADD_URI_SAFE_ATTR: ["scope", "colspan", "rowspan"],
    ALLOWED_URI_REGEXP: /^(?:https:\/\/|\/(?!\/)|#)/i,
  });
  return bodyDomPurify.removed.some((item) => Boolean(item && ("element" in item || "attribute" in item)));
};

export const validateBodyHtml = (html: unknown, path: string): string => {
  const value = bodyHtmlText(html, path);
  if (unsafeBodyHtml(value)) fail(`${path} contains unsafe HTML. Scripts, event handlers, unsafe URL schemes and active content are rejected.`);
  return value;
};
