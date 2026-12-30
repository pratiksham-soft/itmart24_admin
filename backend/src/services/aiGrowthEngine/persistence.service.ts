// Async application boundary. Accepted synchronous domain functions run unchanged
// against a transaction-local snapshot; success is returned only after COMMIT.
import * as seo from "./seo.service";
import { withGrowthPersistence, withGrowthProviderPersistence } from "./databaseStore";
import { growthStorageContext } from "./storageContext";
async function guardManualAnalysis(){
  const c=growthStorageContext.getStore()?.databaseClient;if(!c)return;
  if((await c.query("SELECT to_regclass('ai_growth_monitoring_runs') AS name")).rows[0].name && (await c.query("SELECT 1 FROM ai_growth_monitoring_runs WHERE status='running' AND lease_until>clock_timestamp()")).rows.length)throw Object.assign(new Error("SEO monitoring is running. Retry manual analysis after it completes."),{status:409,code:"growth_monitoring_in_progress"});
}
const read = <F extends (...args: any[]) => any>(fn: F) => (...args: Parameters<F>): Promise<ReturnType<F>> => withGrowthPersistence(() => fn(...args), {readOnly:true});
export const getSeoOverview=read(seo.getSeoOverview);
export const getAnalyticsStatus=read(seo.getAnalyticsStatus);
export const listActivity=read(seo.listActivity);
export const listAssignments=read(seo.listAssignments);
export const listConfigs=read(seo.listConfigs);
export const listEvidence=read(seo.listEvidence);
export const listJobs=read(seo.listJobs);
export const listOpportunities=read(seo.listOpportunities);
export const listProposals=read(seo.listProposals);
export const listUsage=read(seo.listUsage);
export const importEvidence=(...args: Parameters<typeof seo.importEvidence>) => withGrowthPersistence(()=>seo.importEvidence(...args),{operation:"import_evidence"});
export const setConfig=(...args: Parameters<typeof seo.setConfig>) => withGrowthPersistence(()=>seo.setConfig(...args),{operation:"configure_agent"});
export const reviewProposal=(...args: Parameters<typeof seo.reviewProposal>) => withGrowthPersistence(()=>seo.reviewProposal(...args),{operation:"review_proposal"});
export const runSeoAnalysis=(input: Parameters<typeof seo.runSeoAnalysis>[0]) => withGrowthPersistence(async()=>{await guardManualAnalysis();return seo.runSeoAnalysis(input);},{operation:"seo_analysis",executionKey:input.idempotencyKey ? `seo:${input.idempotencyKey}` : undefined,readOnly:input.dryRun===true});
export const refreshSeoAnalytics=(input: seo.RefreshSeoAnalyticsInput) => withGrowthProviderPersistence({
  startDate:String(input.startDate || "").trim(),endDate:String(input.endDate || "").trim(),
  maxProducts:input.maxProducts===undefined||input.maxProducts===null||input.maxProducts===""?33:Number(input.maxProducts),
  sources:Array.isArray(input.sources)?[...new Set(input.sources.map(v=>String(v).trim().toLowerCase()))].sort():input.sources || ["ga4","gsc"],
},()=>seo.refreshSeoAnalytics(input));
