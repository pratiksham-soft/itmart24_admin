import { Router } from "express";
import { firestore } from "../config/firebase";
import { requireAdminReadOnlyAuth } from "../middleware/adminAuth.middleware";
import { parseProductListFilters, PRODUCT_LIST_STATUSES, type ProductListStatus } from "../services/productListFilters.service";
import { buildProductListCsv } from "../services/productListExport.service";

const router = Router();
router.get("/export/:status", requireAdminReadOnlyAuth, async (req, res) => {
  const status = String(req.params.status) as ProductListStatus;
  if (!PRODUCT_LIST_STATUSES.includes(status)) return res.status(400).json({ success: false, message: "Invalid product list." });
  try {
    parseProductListFilters(req.query);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="products-${status}-${new Date().toISOString().slice(0, 10)}.csv"`);
    await buildProductListCsv(firestore, status, req.query, { write: async chunk => {
      if (res.destroyed) throw new Error("CSV download connection closed.");
      if (!res.write(chunk)) await new Promise<void>((resolve, reject) => {
        const closed = () => { res.off("drain", drained); reject(new Error("CSV download connection closed.")); };
        const drained = () => { res.off("close", closed); resolve(); };
        res.once("close", closed); res.once("drain", drained);
      });
    } });
    return res.end();
  } catch (error: any) {
    if (error.statusCode !== 400) console.error("Product CSV export failed", error);
    if (res.headersSent) { res.destroy(); return; }
    return res.status(error.statusCode || 500).json({ success: false, message: error.statusCode === 400 ? error.message : "Unable to export products. Please retry." });
  }
});
export default router;
