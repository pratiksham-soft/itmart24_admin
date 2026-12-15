import { Router } from "express";
import { AuthenticatedAdminRequest, requireAdminReadOnlyAuth } from "../middleware/adminAuth.middleware";
import { validateSeoProposal, safeId, SEO_SCHEMA_VERSION } from "../services/productSeoEditorial.domain";

const router = Router();
router.use(requireAdminReadOnlyAuth);
export const permissionsFor = (role: string) => {
  const r = String(role).toLowerCase().replace(/[ _-]/g, "");
  const admin = ["admin", "superadmin", "owner"].includes(r);
  return { read: admin || ["editor", "moderator"].includes(r), edit: admin || r === "editor", publish: admin };
};
// App express.json() already limits JSON to 100 KB; domain enforces its own limit.
// No product/Shopify/Firestore/research/job/AI/sync/analytics dependency.
router.post("/:id/seo-copy/preview", async (req: AuthenticatedAdminRequest, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!req.adminUser) return res.status(401).json({ success: false, message: "Authentication is required." });
    if (!permissionsFor(req.adminUser.role).read) return res.status(403).json({ success: false, message: "You do not have permission to preview SEO proposals." });
    if (!req.is("application/json")) return res.status(415).json({ success: false, message: "A JSON proposal is required." });
    const id = safeId(req.params.id);
    if (req.body?.resourceType !== "product" || req.body?.resourceId !== id) return res.status(400).json({ success: false, message: "The product route ID and proposal resource ID/type must match." });
    // Validate original payload, retaining unexpected keys for rejection. No client
    // product record or verification flags can establish current-resource evidence.
    const result = validateSeoProposal(req.body, {}, req.adminUser.role);
    return res.status(result.valid ? 200 : 422).json({ success: result.valid, data: {
      ...result, schemaVersion: SEO_SCHEMA_VERSION, proposalId: req.body.proposalId,
      proposalRevision: req.body.proposalRevision ?? null, resourceId: id,
      validatedAt: new Date().toISOString(), readOnly: true,
    } });
  } catch (error: any) {
    const status = [400, 403, 413].includes(error.status) ? error.status : 500;
    return res.status(status).json({ success: false, message: status === 500 ? "The SEO preview could not be completed." : error.message });
  }
});
export default router;
