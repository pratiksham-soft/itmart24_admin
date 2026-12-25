import { Router } from "express";
import { firestore } from "../config/firebase";
import { requireAdminReadOnlyAuth } from "../middleware/adminAuth.middleware";
import { getProductActivityPage } from "../services/productActivity.service";
import { getAnalyticsPool } from "../services/analyticsPostgres.service";
const router = Router();
router.get("/:id/activity-logs", requireAdminReadOnlyAuth, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const data = await getProductActivityPage(firestore, String(req.params.id), {
      limit: Number(req.query.limit) || 50, before: typeof req.query.before === "string" ? req.query.before : undefined,
    }, await getAnalyticsPool());
    res.json({ success: true, data });
  } catch (error: any) { res.status(error.statusCode || 500).json({ success: false, message: error.statusCode ? error.message : "Unable to load product activity logs" }); }
});
export default router;
