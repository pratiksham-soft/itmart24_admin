import { Router, Response } from "express";
import { AuthenticatedAdminRequest, requireAdminAuth, requireAdminReadOnlyAuth } from "../middleware/adminAuth.middleware";
import {
  approveBodyRevision,
  createBodyDraft,
  detectMaterialSourceChange,
  getBodyOwnership,
  markBodyReviewRequired,
  publishApprovedBody,
  releaseBodyOwnership,
  replaceBodyOwnership,
  resolveBodySyncDecision,
  rollbackBody,
} from "../services/productEditorial.body.service";
import { fail, safeId } from "../services/productEditorial.domain";
import { permissionsFor } from "./productEditorial.routes";

const router = Router();

const requireBody = (req: any, res: any, next: any) => {
  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ success: false, message: "Invalid body payload." });
  }
  next();
};

/* Editorial read-role authorization for status endpoints. Reuses the existing
   permission model: admin/superadmin/owner/editor/moderator may read. */
const requireEditorialRead = (req: any, res: any, next: any) => {
  if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
  const perms = permissionsFor(req.adminUser.role);
  if (!perms.read) return res.status(403).json({ success: false, message: "You do not have permission for this editorial action." });
  next();
};

router.post("/:id/body/draft", requireAdminAuth, requireBody, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    const { bodyHtml, expectedRevision, shopifyProductId, handle, baseSourceFactsFingerprint } = req.body;
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    if (typeof bodyHtml !== "string" || bodyHtml.length === 0) return res.status(400).json({ success: false, message: "bodyHtml is required." });
    const draft = await createBodyDraft(id, req.body.product ?? {}, { bodyHtml, expectedRevision: revisionOrZero(expectedRevision), shopifyProductId, handle, baseSourceFactsFingerprint }, { id: req.adminUser.id, name: req.adminUser.name });
    return res.json({ success: true, data: { draft } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body draft could not be created." : error.message });
  }
});

router.post("/:id/body/approve", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    const { revision, expectedRevision, bodyHtml, shopifyProductId, shopifyGraphqlId, handle, sourceFactsFingerprintAtApproval, inputFingerprint } = req.body;
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    const ownership = await approveBodyRevision(id, req.body.product ?? {}, {
      revision: revisionOrZero(revision),
      expectedRevision: revisionOrZero(expectedRevision),
      bodyHtml,
      shopifyProductId: revisionOrZero(shopifyProductId),
      shopifyGraphqlId: String(shopifyGraphqlId ?? ""),
      handle: String(handle ?? ""),
      sourceFactsFingerprintAtApproval,
      inputFingerprint,
    }, { id: req.adminUser.id, name: req.adminUser.name });
    return res.json({ success: true, data: { ownership } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body approval could not be completed." : error.message });
  }
});

router.post("/:id/body/replace", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    const { revision, expectedRevision, bodyHtml, shopifyProductId, shopifyGraphqlId, handle, sourceFactsFingerprintAtApproval, inputFingerprint } = req.body;
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    const ownership = await replaceBodyOwnership(id, req.body.product ?? {}, {
      revision: revisionOrZero(revision),
      expectedRevision: revisionOrZero(expectedRevision),
      bodyHtml,
      shopifyProductId: revisionOrZero(shopifyProductId),
      shopifyGraphqlId: String(shopifyGraphqlId ?? ""),
      handle: String(handle ?? ""),
      sourceFactsFingerprintAtApproval,
      inputFingerprint,
    }, { id: req.adminUser.id, name: req.adminUser.name });
    return res.json({ success: true, data: { ownership } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body replacement could not be completed." : error.message });
  }
});

router.post("/:id/body/publish", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    const { idempotencyKey, expectedRevision, replaceExisting, baselineToken } = req.body;
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    if (typeof idempotencyKey !== "string" || idempotencyKey.length === 0) return res.status(400).json({ success: false, message: "idempotencyKey is required." });

    const writeShopifyBody = async (shopifyProductId: number, bodyHtml: string, expectedHash: string) => {
      const { shopifyGraphQL } = await import("../services/shopifyHttp");
      const response = await shopifyGraphQL.post("", {
        query: `mutation BodyUpdate($id: ID!, $descriptionHtml: String!) { productUpdate(input: { id: $id, descriptionHtml: $descriptionHtml }) { product { id descriptionHtml } userErrors { field message } } }`,
        variables: { id: `gid://shopify/Product/${shopifyProductId}`, descriptionHtml: bodyHtml },
      }, { timeout: 15000 });
      if (response.data?.errors?.length) throw Object.assign(new Error("Shopify GraphQL errors"), { status: 502 });
      const result = response.data?.data?.productUpdate;
      if (result?.userErrors?.length) throw Object.assign(new Error(result.userErrors.map((e: any) => e.message).join(", ")), { status: 422 });
      const confirmed = result?.product?.id && result.product.descriptionHtml === bodyHtml;
      return { confirmed, remoteHash: null, readback: { shopifyProductId, descriptionHtml: result?.product?.descriptionHtml || null, confirmed } };
    };

    const result = await publishApprovedBody(id, req.body.product ?? {}, {
      idempotencyKey,
      expectedRevision: revisionOrZero(expectedRevision),
      replaceExisting: replaceExisting === true,
      baselineToken,
    }, { id: req.adminUser.id, name: req.adminUser.name }, writeShopifyBody);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body publication could not be completed." : error.message });
  }
});

router.post("/:id/body/release", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    const { policy } = req.body;
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    if (policy !== "retainApproved" && policy !== "restoreVendorSource" && policy !== "requireReview") {
      return res.status(400).json({ success: false, message: "A valid release policy is required." });
    }
    const ownership = await releaseBodyOwnership(id, { id: req.adminUser.id, name: req.adminUser.name }, policy);
    return res.json({ success: true, data: { ownership } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body ownership release could not be completed." : error.message });
  }
});

router.post("/:id/body/rollback", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    const ownership = await rollbackBody(id, { id: req.adminUser.id, name: req.adminUser.name });
    return res.json({ success: true, data: { ownership } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Body rollback could not be completed." : error.message });
  }
});

router.post("/:id/body/review-required", requireAdminAuth, async (req: any, res) => {
  try {
    const id = safeId(req.params.id);
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    const ownership = await markBodyReviewRequired(id, { id: req.adminUser.id, name: req.adminUser.name });
    return res.json({ success: true, data: { ownership } });
  } catch (error: any) {
    const status = error?.status || 500;
    return res.status(status).json({ success: false, message: status === 500 ? "Review-required marking could not be completed." : error.message });
  }
});

// Both status endpoints use one read-only decision and the same response contract.
const bodyStatus = async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const id = safeId(req.params.id);
    const decision = await resolveBodySyncDecision(id, { id: 0, name: "readonly", mode: "sync" }, { acquireLease: false });
    const status = decision._failClosed ? 503 : decision.reason === "protectionActive" ? 423 : 200;
    return res.status(status).json({
      success: status === 200,
      data: { ownership: decision.ownership ?? null, omitBodyHtml: decision.omitBodyHtml, reason: decision.reason },
      ...(status === 503 ? { message: "Ownership or protection status is unavailable. Body writes remain blocked." }
        : status === 423 ? { message: "An unresolved body operation is protected. Reconciliation is required." } : {}),
    });
  } catch (error: any) {
    const status = error?.status === 400 ? 400 : 503;
    return res.status(status).json({
      success: false,
      data: { ownership: null, omitBodyHtml: true, reason: "ownershipUnavailable" },
      message: status === 400 ? "Invalid product identifier." : "Ownership or protection status is unavailable. Body writes remain blocked.",
    });
  }
};

router.get("/:id/body/ownership", requireAdminReadOnlyAuth, requireEditorialRead, bodyStatus);
router.get("/:id/body/sync-decision", requireAdminReadOnlyAuth, requireEditorialRead, bodyStatus);

const revisionOrZero = (value: unknown): number => {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return value;
  return 0;
};

export default router;
