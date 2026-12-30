import { Router } from "express";
import multer from "multer";
import { getGenerationStatus,generateAiProposal } from "../services/aiGrowthEngine/generation.service";
import { getMonitoringStatus, saveMonitoringConfig, runMonitoringCycle } from "../services/aiGrowthEngine/monitoring.service";
import { AuthenticatedAdminRequest, requireAdminAuth } from "../middleware/adminAuth.middleware";
import {
  getAnalyticsStatus,
  getSeoOverview,
  importEvidence,
  listActivity,
  listAssignments,
  listConfigs,
  listEvidence,
  listJobs,
  listOpportunities,
  listProposals,
  listUsage,
  refreshSeoAnalytics,
  reviewProposal,
  runSeoAnalysis,
  setConfig,
} from "../services/aiGrowthEngine/persistence.service";


const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(requireAdminAuth);

const permissionsFor = (role: string) => {
  const r = String(role || "").toLowerCase().replace(/[ _-]/g, "");
  const admin = ["admin", "superadmin", "owner"].includes(r);
  return { read: admin || ["editor", "moderator"].includes(r), edit: admin || r === "editor" };
};

const requireRead = (req: AuthenticatedAdminRequest, res: any) => {
  if (!req.adminUser) { res.status(401).json({ success: false, message: "Authentication is required." }); return false; }
  if (!permissionsFor(req.adminUser.role).read) { res.status(403).json({ success: false, message: "You do not have permission to access AI Growth Engine." }); return false; }
  return true;
};
const requireEdit = (req: AuthenticatedAdminRequest, res: any) => {
  if (!req.adminUser) { res.status(401).json({ success: false, message: "Authentication is required." }); return false; }
  if (!permissionsFor(req.adminUser.role).edit) { res.status(403).json({ success: false, message: "You do not have permission to modify AI Growth Engine." }); return false; }
  return true;
};

const ok = (res: any, data: unknown, extra: Record<string, unknown> = {}) => res.json({ success: true, data, ...extra });
const err = (res: any, error: any, fallback: string) => {
  const status = Number(error?.status || error?.statusCode) || 500;
  return res.status(status).json({ success: false, message: error?.message || fallback, ...(error?.code ? { code: error.code } : {}), ...(error?.details ? { details: error.details } : {}) });
};

router.get("/generation",async(req:AuthenticatedAdminRequest,res)=>{try{if(!requireRead(req,res))return;ok(res,await getGenerationStatus());}catch(error){err(res,error,"Failed to load generation status.");}});
router.post("/generation",async(req:AuthenticatedAdminRequest,res)=>{try{if(!requireEdit(req,res))return;ok(res,await generateAiProposal({opportunityId:req.body?.opportunityId,idempotencyKey:req.body?.idempotencyKey,target:req.body?.target?{kind:req.body.target.kind,sourceId:req.body.target.sourceId}:undefined}));}catch(error){err(res,error,"AI proposal generation failed.");}});
router.get("/monitoring", async (req: AuthenticatedAdminRequest, res) => {try{if(!requireRead(req,res))return;ok(res,await getMonitoringStatus());}catch(error){err(res,error,"Failed to load monitoring.");}});
router.put("/monitoring", async (req: AuthenticatedAdminRequest, res) => {try{if(!requireEdit(req,res))return;ok(res,await saveMonitoringConfig(req.body||{}));}catch(error){err(res,error,"Failed to save monitoring.");}});
router.post("/monitoring/run", async (req: AuthenticatedAdminRequest, res) => {
  try{if(!requireEdit(req,res))return;
    if(typeof req.body?.idempotencyKey!=="string")return res.status(400).json({success:false,message:"A stable Run Now idempotencyKey is required."});
    const result=await runMonitoringCycle({manualKey:req.body.idempotencyKey});
    if("skipped" in result && result.skipped==="runtime_not_authorized")return res.status(409).json({success:false,code:"monitoring_runtime_not_authorized",message:"Monitoring requires authorized live runtime and PostgreSQL storage.",data:result});
    ok(res,result);
  }catch(error){err(res,error,"Monitoring execution failed.");}
});
router.get("/overview", async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireRead(req, res)) return;
    const includeTestFixtures = String(req.query.includeTestFixtures || "false") === "true";
    const seo = await getSeoOverview({ includeTestFixtures });
    ok(res, {
      ...seo,
      agents: [
        { id: "seo_intelligence", name: "SEO Intelligence Agent", status: "functional", description: "Analyzes search/analytics evidence and prepares reviewable SEO proposals. No live publication." },
        { id: "product_intelligence", name: "Product Intelligence Agent", status: "planned", description: "Planned. Not implemented in AI-GROWTH-ENGINE-01." },
        { id: "content_intelligence", name: "Content Intelligence Agent", status: "planned", description: "Planned. Not implemented in AI-GROWTH-ENGINE-01." },
        { id: "social_marketing", name: "Social Marketing Agent", status: "planned", description: "Planned. Not implemented in AI-GROWTH-ENGINE-01." },
        { id: "vendor_growth_revenue", name: "Vendor Growth & Revenue Agent", status: "planned", description: "Planned. Not implemented in AI-GROWTH-ENGINE-01." },
      ],
      counts: seo.counts,
    });
  } catch (error) { err(res, error, "Failed to load AI Growth Engine overview."); }
});

router.get("/seo/overview", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await getSeoOverview()); } catch (error) { err(res, error, "Failed to load SEO overview."); } });
router.get("/analytics/status", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await getAnalyticsStatus()); } catch (error) { err(res, error, "Failed to load analytics provider status."); } });
router.post("/analytics/refresh", async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireEdit(req, res)) return;
    const result = await refreshSeoAnalytics({
      startDate: req.body?.startDate,
      endDate: req.body?.endDate,
      maxProducts: req.body?.maxProducts,
      sources: req.body?.sources,
      forceRefresh: req.body?.forceRefresh === true,
      requestedBy: (req as any)?.adminUser?.email || req.body?.requestedBy || null,
    });
    if (!result.ok) {
      const firstError = result.results.find((r: any) => r.status === "error" && r.error);
      const disabled = result.results.some((r: any) => r.code === "live_analytics_disabled");
      const status = disabled ? 409 : result.successCount > 0 ? 200 : 502;
      return res.status(status).json({
        success: false,
        message: disabled
          ? "Live Google analytics retrieval is disabled. Explicit owner authorization is required before any provider call."
          : (firstError && result.successCount === 0 ? `Analytics refresh failed for ${result.results.map((r: any) => r.provider.toUpperCase()).join(", ")}.` : "Analytics refresh completed with source errors."),
        ...(disabled ? { code: "live_analytics_disabled" } : {}),
        data: result,
      });
    }
    ok(res, result);
  } catch (error) { err(res, error, "Failed to refresh live analytics."); }
});
router.get("/evidence", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await listEvidence()); } catch (error) { err(res, error, "Failed to list evidence."); } });
router.get("/assignments", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; const includeTestFixtures = String(req.query.includeTestFixtures||"false") === "true"; const currentOnly = String(req.query.currentOnly||"false") === "true"; ok(res, await listAssignments({ includeTestFixtures, currentOnly })); } catch (error) { err(res, error, "Failed to list assignments."); } });
router.get("/jobs", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; const includeTestFixtures = String(req.query.includeTestFixtures||"false") === "true"; ok(res, await listJobs({ includeTestFixtures })); } catch (error) { err(res, error, "Failed to list jobs."); } });
router.get("/proposals", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; const includeTestFixtures = String(req.query.includeTestFixtures||"false") === "true"; const currentOnly = String(req.query.currentOnly||"true") === "true"; ok(res, await listProposals({ includeTestFixtures, currentOnly })); } catch (error) { err(res, error, "Failed to list proposals."); } });
router.get("/opportunities", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; const includeTestFixtures = String(req.query.includeTestFixtures||"false") === "true"; const currentOnly = String(req.query.currentOnly||"true") === "true"; ok(res, await listOpportunities({ includeTestFixtures, currentOnly })); } catch (error) { err(res, error, "Failed to list opportunities."); } });
router.get("/activity", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await listActivity()); } catch (error) { err(res, error, "Failed to list activity."); } });
router.get("/usage", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await listUsage()); } catch (error) { err(res, error, "Failed to list usage."); } });
router.get("/config", async (req: AuthenticatedAdminRequest, res) => { try { if (!requireRead(req, res)) return; ok(res, await listConfigs()); } catch (error) { err(res, error, "Failed to list config."); } });

router.put("/config/:agentId", async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireEdit(req, res)) return;
    const agentId = String(req.params.agentId || "");
    const allowed = ["seo_intelligence", "product_intelligence", "content_intelligence", "social_marketing", "vendor_growth_revenue"];
    if (!allowed.includes(agentId)) return res.status(400).json({ success: false, message: "Unknown agent id." });
    const next = await setConfig(agentId as any, req.body || {});
    ok(res, next);
  } catch (error) { err(res, error, "Failed to update config."); }
});

router.post("/seo/import-evidence", upload.single("file"), async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireEdit(req, res)) return;
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: "Evidence file is required (CSV or JSON)." });
    const meta = {
      sourceType: (req.body?.sourceType || undefined) as any,
      sourceLabel: req.body?.sourceLabel || file.originalname,
      dateRangeStart: req.body?.dateRangeStart || null,
      dateRangeEnd: req.body?.dateRangeEnd || null,
      timezone: req.body?.timezone || null,
      sourceIdentity: req.body?.sourceIdentity || null,
      notes: req.body?.notes || "",
      isTestFixture: String(req.body?.isTestFixture || "false") === "true",
      format: (file.originalname.toLowerCase().endsWith(".csv") ? "csv" : "json") as "csv" | "json",
    };
    const result = await importEvidence(file.buffer.toString("utf-8"), file.originalname, meta);
    ok(res, result);
  } catch (error) { err(res, error, "Failed to import evidence."); }
});

router.post("/seo/run", async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireEdit(req, res)) return;
    const result = await runSeoAnalysis({
      assignmentTitle: req.body?.assignmentTitle || undefined,
      includeRetainedEvidence: req.body?.includeRetainedEvidence !== false,
      includeTestFixtures: req.body?.includeTestFixtures === true,
      maxProducts: req.body?.maxProducts ? Number(req.body.maxProducts) : undefined,
      requestedBy: (req as any)?.adminUser?.email || null,
      evidenceIds: Array.isArray(req.body?.evidenceIds) ? req.body.evidenceIds.map((v: any) => String(v)) : undefined,
      idempotencyKey: typeof req.body?.idempotencyKey === "string" ? req.body.idempotencyKey : undefined,
    });
    ok(res, result);
  } catch (error) { err(res, error, "Failed to run SEO analysis."); }
});

router.post("/proposals/:id/review", async (req: AuthenticatedAdminRequest, res) => {
  try {
    if (!requireEdit(req, res)) return;
    const status = String(req.body?.status || "");
    if (!["approved", "rejected", "needs_review"].includes(status)) return res.status(400).json({ success: false, message: "Invalid review status." });
    const next = await reviewProposal(String(req.params.id), status as any, req.body?.reviewNotes, req.body?.expectedRevision);
    const proposal = next.proposals.find((p: any) => p.id === String(req.params.id));
    ok(res, proposal || null);
  } catch (error) { err(res, error, "Failed to review proposal."); }
});

export default router;
