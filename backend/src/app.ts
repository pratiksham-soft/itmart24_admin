import express from "express";
import cors from "cors";
import productsRoutes from "./routes/products.routes";
import productActivityRoutes from "./routes/productActivity.routes";
import productListExportRoutes from "./routes/productListExport.routes";
import productProsConsRoutes from "./routes/productProsCons.routes";
import productSeoEditorialRoutes from "./routes/productSeoEditorial.routes";
import productEditorialBodyRoutes from "./routes/productEditorial.body.routes";
import productRecoveryRoutes from "./routes/productRecovery.routes";
import subscriptionPlansRoutes from "./routes/subscriptionPlans.routes";
import productCategoriesRoutes from "./routes/productCategories.routes";
import vendorsRoutes from "./routes/vendors.routes";
import shopifyRoutes from "./routes/shopify.routes";
import notificationsRoutes from "./routes/notifications.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import monthlyTargetsRoutes from "./routes/monthlyTargets.routes";
import blogManagerRoutes from "./routes/blogManager.routes";
import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import adminAuthRoutes from "./routes/adminAuth.routes";
import adminEmailRoutes from "./routes/adminEmail.routes";
import crmRoutes from "./routes/crm.routes";
import crmPublicTrackingRoutes from "./routes/crmPublicTracking.routes";
import customPortfolioLeadsRoutes from "./routes/customPortfolioLeads.routes";
import founderVendorLeadsRoutes from "./routes/founderVendorLeads.routes";
import userSettingsRoutes from "./routes/userSettings.routes";
import usersRoutes from "./routes/users.routes";
import userPortalPlansRoutes from "./routes/userPortalPlans.routes";
import userOneTimeReportPlansRoutes from "./routes/userOneTimeReportPlans.routes";
import visitorAnalyticsRoutes from "./routes/visitorAnalytics.routes";
import adminSupportRoutes from "./routes/adminSupport.routes";
import aiGrowthEngineRoutes from "./routes/aiGrowthEngine.routes";



const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use("/api/products", productListExportRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/products", productActivityRoutes);
app.use("/api/products", productProsConsRoutes);
app.use("/api/products", productSeoEditorialRoutes);
app.use("/api/products", productEditorialBodyRoutes);
app.use("/api/products", productRecoveryRoutes);
app.use("/api/shopify", shopifyRoutes);
app.use("/api/vendors", vendorsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/email", adminEmailRoutes);
app.use("/api/public/crm/email-track", crmPublicTrackingRoutes);
app.use("/api/custom-portfolio-pricing", customPortfolioLeadsRoutes);
app.use("/apps/custom-portfolio-pricing", customPortfolioLeadsRoutes);
app.use("/api/founder-vendor-program", founderVendorLeadsRoutes);
app.use("/apps/founder-vendor-program", founderVendorLeadsRoutes);
app.use("/api/crm", crmRoutes);
app.use("/api/subscription-plans", subscriptionPlansRoutes);
app.use("/api/product-categories", productCategoriesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/monthly-targets", monthlyTargetsRoutes);
app.use("/api/blog-manager", blogManagerRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/users/settings", userSettingsRoutes);
app.use("/api/user-plans", userPortalPlansRoutes);
app.use("/api/user-one-time-report-plans", userOneTimeReportPlansRoutes);
app.use("/api/admin/visitors", visitorAnalyticsRoutes);
app.use("/api/admin/support", adminSupportRoutes);
app.use("/api/ai-growth-engine", aiGrowthEngineRoutes);



app.get("/health", (_req, res) => {
  res.json({ status: "OK", service: "itmart24-admin-backend" });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const parseError = error as { type?: string };
  if (/^\/api\/products\/[^/]+\/seo-copy\/preview\/?$/.test(_req.path) &&
      ["entity.parse.failed", "entity.too.large"].includes(parseError?.type ?? "")) {
    return res.status(parseError.type === "entity.too.large" ? 413 : 400).json({
      success: false,
      message: parseError.type === "entity.too.large" ? "Proposal exceeds the 100 KB preview limit." : "Malformed JSON proposal.",
    });
  }
  console.error(
    "Unhandled API error:",
    error instanceof Error ? error.message : String(error)
  );
  res.status(500).json({
    success: false,
    message: "Request failed.",
    error: error instanceof Error ? error.message : "Unexpected server error",
  });
});

export default app;


