import { Router } from "express";
import multer from "multer";
import { firestore } from "../config/firebase";
import { requireAdminAuth } from "../middleware/adminAuth.middleware";
import { adminFinalizeRegistrationIfEligible } from "../services/adminProductRecovery.service";
import { recoverAdminProductMedia, MediaRecoveryGateway } from "../services/adminProductMediaRecovery.service";
import { synchronizeCategoryOnly, CategoryRecoveryGateway } from "../services/adminProductCategoryRecovery.service";
import { createAdminRecoveryShopifyGateway } from "../services/adminProductRecovery.shopify";
import type { Firestore } from "firebase-admin/firestore";

// Actual route handlers are testable with injected storage/provider adapters.
export function createProductRecoveryRouter(db: Firestore, gateway: MediaRecoveryGateway & CategoryRecoveryGateway) {
  const router = Router();
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024, files: 10 } });
  const actor = (req: any) => ({ actorId: Number(req.adminUser?.id || 0), actorEmail: String(req.adminUser?.email || "") });
  const failed = (res: any, error: any) => res.status(error?.status || 500).json({ success: false,
    message: error?.status ? error.message : "Recovery failed; inspect the durable operation before retrying.",
    ...(error?.operationId ? { operationId: error.operationId } : {}) });

  router.post("/:id/category-correction", requireAdminAuth, async (req: any, res) => {
    try {
      const result = await synchronizeCategoryOnly(db, gateway, { productId: String(req.params.id || "").trim(),
        categoryName: String(req.body?.categoryName || ""), subCategoryName: String(req.body?.subCategoryName || ""),
        subSubCategoryName: String(req.body?.subSubCategoryName || ""), ...actor(req) });
      res.status(result.completed ? 200 : 202).json({ success: result.completed, data: result,
        message: result.completed ? "Category verified in Firestore and Shopify." : "Category synchronization awaits reconciliation and verification." });
    } catch (error) { failed(res, error); }
  });

  router.post("/:id/recovery/media", requireAdminAuth, upload.array("mediaFiles", 10), async (req: any, res) => {
    const results: any[] = [];
    try {
      const files = Array.isArray(req.files) ? req.files : [];
      if (!files.length) throw Object.assign(new Error("At least one media file is required."), { status: 400 });
      for (const file of files) results.push(await recoverAdminProductMedia(db, gateway, {
        productId: String(req.params.id || "").trim(), role: "gallery", file, ...actor(req) }));
      const complete = results.every(r => r.completed);
      res.status(complete ? 200 : 202).json({ success: complete, data: { results } });
    } catch (error: any) {
      // Earlier files remain independently committed and replayable on retry.
      res.status(error?.status || 500).json({ success: false, data: { results },
        message: error?.status ? error.message : "Media recovery requires reconciliation.",
        ...(error?.operationId ? { operationId: error.operationId } : {}) });
    }
  });

  router.post("/:id/recovery/thumbnail", requireAdminAuth, upload.single("thumbnail"), async (req: any, res) => {
    try {
      const result = await recoverAdminProductMedia(db, gateway, { productId: String(req.params.id || "").trim(),
        role: "thumbnail", file: req.file, ...actor(req) });
      res.status(result.completed ? 200 : 202).json({ success: result.completed, data: result });
    } catch (error) { failed(res, error); }
  });

  router.post("/:id/recovery/finalize", requireAdminAuth, async (req: any, res) => {
    try {
      if (!actor(req).actorId) throw Object.assign(new Error("An authenticated Admin recovery actor is required."), { status: 403 });
      const result = await adminFinalizeRegistrationIfEligible(db, { productId: String(req.params.id || "").trim(), ...actor(req) });
      res.status(result.completed ? 200 : 409).json({ success: result.completed, data: result,
        message: result.completed ? "Registration completion verified." : `Registration is not eligible: missing ${(result as any).missing.join(", ")}` });
    } catch (error) { failed(res, error); }
  });
  return router;
}

export default createProductRecoveryRouter(firestore, createAdminRecoveryShopifyGateway());
