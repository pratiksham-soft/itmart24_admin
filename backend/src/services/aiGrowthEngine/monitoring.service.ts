import { randomUUID } from "crypto";
import { withGrowthPersistence, withGrowthProviderPersistence, type GrowthPool, growthFingerprint } from "./databaseStore";
import { growthStorageContext, growthStorageMode } from "./storageContext";
import { readState, updateState, appendActivity, appendUsage } from "./store";
import * as seo from "./seo.service";
import { isLiveAnalyticsEnabled, GSC_TIMEZONE } from "./analyticsProviders";
import { providerDispatchBudget, providerReportingPlan } from "./providerBudget";
import { DEFAULT_MONITORING, monitoringError, type MonitoringConfig, type MonitoringProvider } from "./monitoring.types";
import { localParts, reportingWindow, scheduledInstant } from "./monitoring.time";
import { monitoringMeasurements, compareMonitoring } from "./monitoring.comparison";

const flag=(value:unknown)=>String(value||"").toLowerCase()==="true";
export const monitoringRuntimeAuthorized=()=>growthStorageMode()==="postgres" && flag(process.env.AI_GROWTH_MONITORING_LIVE_AUTHORIZED) && isLiveAnalyticsEnabled();
const poolFor=(pool?:GrowthPool):GrowthPool=>pool||require("../analyticsPostgres.service").getInitializedAnalyticsPool();
const configOf=():MonitoringConfig=>JSON.parse(JSON.stringify((readState() as any).monitoringConfig||DEFAULT_MONITORING));
const client=()=>growthStorageContext.getStore()!.databaseClient;
const validNow=(now:Date)=>{if(!Number.isFinite(now.getTime()))throw monitoringError("invalid_clock","Invalid scheduler clock.",400);return now;};
const safeFailure=(error:any)=>/^[a-z][a-z0-9_]{0,79}$/.test(error?.code||"")?error.code:"monitoring_execution_failed";

function validateConfig(input:any):MonitoringConfig {
  const c=JSON.parse(JSON.stringify(input));
  const invalid=()=>{throw monitoringError("invalid_monitoring_config","Invalid monitoring settings. Check schedule, timezone, providers, thresholds, retry and request limits.",400);};
  const integer=(v:any,min:number,max:number)=>Number.isInteger(v)&&v>=min&&v<=max;
  if(typeof c.enabled!=="boolean"||typeof c.paused!=="boolean"||!["daily","weekly"].includes(c.frequency)||!integer(c.weekday,0,6)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time))invalid();
  try{new Intl.DateTimeFormat("en",{timeZone:c.timezone}).format();}catch{invalid();}
  if(typeof c.timezone!=="string" || !c.timezone || !integer(c.windowDays,1,90)||!integer(c.maxAttempts,1,3)||!integer(c.retryMinutes,5,1440))invalid();
  if(!Array.isArray(c.providers)||!c.providers.length||c.providers.length>2||new Set(c.providers).size!==c.providers.length||c.providers.some((p:any)=>!["gsc","ga4"].includes(p)))invalid();
  for(const p of ["gsc","ga4"]){if(!integer(c.delays?.[p],1,30)||!integer(c.perRunLimits?.[p],0,p==="gsc"?39:9)||!integer(c.dailyLimits?.[p],0,p==="gsc"?130:30))invalid();}
  if(!integer(c.thresholds?.impressions,1,1000000)||!integer(c.thresholds?.sessions,1,1000000))invalid();
  for(const key of ["relativeChange","ratePoints","position"])if(typeof c.thresholds[key]!=="number"||!Number.isFinite(c.thresholds[key])||c.thresholds[key]<=0||c.thresholds[key]>(key==="position"?100:1))invalid();
  return c;
}
export async function saveMonitoringConfig(input:any, now=new Date(), pool?:GrowthPool) {
  validNow(now);
  return withGrowthPersistence(()=>{
    const previous=configOf();
    if(input?.expectedRevision!==previous.revision)throw monitoringError("monitoring_config_conflict","Monitoring settings changed. Reload before saving.");
    const allowed=["enabled","paused","frequency","weekday","time","timezone","windowDays","delays","providers","perRunLimits","dailyLimits","maxAttempts","retryMinutes","thresholds"];
    const next=validateConfig({...previous,...Object.fromEntries(allowed.filter(k=>input[k]!==undefined).map(k=>[k,input[k]])),revision:previous.revision+1});
    next.nextRunAt=next.enabled&&!next.paused?scheduledInstant(next,now,"next").toISOString():null;
    updateState(state=>{(state as any).monitoringConfig=next;appendActivity(state,{agentId:"seo_intelligence",assignmentId:null,jobId:null,level:"info",event:"monitoring_configuration_saved",message:next.enabled?(next.paused?"SEO monitoring paused.":"SEO monitoring schedule enabled; runtime authorization remains separately required."):"SEO monitoring disabled.",details:{revision:next.revision}});return state;});
    return next;
  },{pool,operation:"configure_monitoring",rollbackOnError:true});
}
export async function getMonitoringStatus(pool?:GrowthPool) {
  return withGrowthPersistence(async()=>{
    const config=configOf(),databaseMode=growthStorageMode()==="postgres";
    const history=databaseMode?(await client().query("SELECT * FROM ai_growth_monitoring_runs ORDER BY scheduled_at DESC,occurrence_key DESC LIMIT 100")).rows:[];
    if(databaseMode)for(const r of history){
      const counts=(await client().query("SELECT count(*)::int AS attempted,count(*) FILTER(WHERE status='successful')::int AS successful,count(*) FILTER(WHERE status='failed')::int AS failed,count(*) FILTER(WHERE status='attempted')::int AS uncertain FROM ai_growth_monitoring_requests WHERE occurrence_key=$1",[r.occurrence_key])).rows[0];
      r.requestAccounting=counts;r.attemptHistory=(await client().query("SELECT * FROM ai_growth_monitoring_attempts WHERE occurrence_key=$1 ORDER BY attempt",[r.occurrence_key])).rows;
    }
    return {config,databaseMode,runtimeAuthorized:monitoringRuntimeAuthorized(),workerEnabled:flag(process.env.AI_GROWTH_MONITORING_WORKER_ENABLED),history,
      lastAttempt:history.slice().sort((a:any,b:any)=>new Date(b.attempted_at).getTime()-new Date(a.attempted_at).getTime())[0]||null,
      lastSuccess:databaseMode?(await client().query("SELECT * FROM ai_growth_monitoring_runs WHERE status='succeeded' ORDER BY completed_at DESC LIMIT 1")).rows[0]||null:null,
      limitsDisclosure:"MCP tool attempts, including metadata and retries, count before dispatch. UTC daily budgets. Unacknowledged attempts remain reserved. No AI, indexing or publication calls."};
  },{pool,readOnly:true});
}

async function claim(now:Date,manualKey:string|undefined,pool?:GrowthPool) {
  return withGrowthPersistence(async()=>{
    const config=configOf(),c=client();
    if(!readState().configs.find(c=>c.agentId==="seo_intelligence")?.enabled)return {skipped:"agent_disabled"};
    if(!manualKey && (!config.enabled||config.paused))return {skipped:config.paused?"paused":"disabled"};
    await c.query("SELECT pg_advisory_xact_lock(7282404)");
    if((await c.query("SELECT 1 FROM ai_growth_executions WHERE operation='analytics_refresh' AND status='running' AND lease_until>clock_timestamp()")).rows.length)return {skipped:"execution_in_progress"};
    // Crash recovery is bounded, never a replay of every missed calendar occurrence.
    await c.query("UPDATE ai_growth_monitoring_attempts a SET outcome='worker_lease_expired',completed_at=$1 FROM ai_growth_monitoring_runs r WHERE a.occurrence_key=r.occurrence_key AND a.owner=r.owner AND a.outcome='running' AND r.status='running' AND r.lease_until<clock_timestamp()",[now.toISOString()]);
    await c.query(`UPDATE ai_growth_monitoring_runs SET status=CASE WHEN attempts<(config->>'maxAttempts')::int THEN 'retry_wait' ELSE 'failed' END,
      retry_at=$1::timestamptz+((config->>'retryMinutes')||' minutes')::interval,lease_until=null,error_code='worker_lease_expired'
      WHERE status='running' AND lease_until<clock_timestamp()`,[now.toISOString()]);
    if((await c.query("SELECT 1 FROM ai_growth_monitoring_runs WHERE status='running'")).rows.length)return {skipped:"execution_in_progress"};
    let existing:any;
    if(manualKey){
      existing=(await c.query("SELECT * FROM ai_growth_monitoring_runs WHERE occurrence_key=$1",[`seo:manual:${manualKey}`])).rows[0];
      if(existing && growthFingerprint({...existing.config,nextRunAt:null,revision:0})!==growthFingerprint({...config,nextRunAt:null,revision:0}))throw monitoringError("monitoring_idempotency_conflict","Manual run key was used with different settings.");
    }else existing=(await c.query("SELECT * FROM ai_growth_monitoring_runs WHERE status='retry_wait' AND retry_at<=$1 ORDER BY attempted_at LIMIT 1",[now.toISOString()])).rows[0];
    if(existing && existing.status!=="retry_wait")return {skipped:"already_executed",run:existing};
    if(existing && new Date(existing.retry_at)>now)return {skipped:"retry_not_due",run:existing};
    if(!existing && !manualKey && (!config.nextRunAt || new Date(config.nextRunAt)>now))return {skipped:"not_due"};
    const scheduled=existing?new Date(existing.scheduled_at):manualKey?now:scheduledInstant(config,now,"latest");
    const key=existing?.occurrence_key || (manualKey?`seo:manual:${manualKey}`:`seo:scheduled:${localParts(scheduled,config.timezone).day}`);
    const owner=randomUUID();
    const row=existing
      ?(await c.query("UPDATE ai_growth_monitoring_runs SET status='running',owner=$2,lease_until=clock_timestamp()+interval '1 hour',attempts=attempts+1,attempted_at=$3,retry_at=null,error_code=null WHERE occurrence_key=$1 RETURNING *",[key,owner,now.toISOString()])).rows[0]
      :(await c.query("INSERT INTO ai_growth_monitoring_runs(occurrence_key,mode,scheduled_at,config,status,owner,lease_until,attempted_at) VALUES($1,$2,$3,$4,'running',$5,clock_timestamp()+interval '1 hour',$6) ON CONFLICT(occurrence_key) DO NOTHING RETURNING *",[key,manualKey?"manual":"scheduled",scheduled.toISOString(),JSON.stringify(config),owner,now.toISOString()])).rows[0];
    if(!manualKey){updateState(s=>{(s as any).monitoringConfig={...config,nextRunAt:scheduledInstant(config,now,"next").toISOString()};return s;});}
    if(row)await c.query("INSERT INTO ai_growth_monitoring_attempts(occurrence_key,attempt,owner,started_at,outcome) VALUES($1,$2,$3,$4,'running')",[key,row.attempts,owner,now.toISOString()]);
    return row?{run:row}:{skipped:"already_executed"};
  },{pool,operation:"claim_monitoring",recordExecution:false,rollbackOnError:true});
}

async function assertFence(c:any,run:any) {
  const r=await c.query("SELECT 1 FROM ai_growth_monitoring_runs WHERE occurrence_key=$1 AND owner=$2 AND status='running' AND lease_until>clock_timestamp() FOR UPDATE",[run.occurrence_key,run.owner]);
  if(!r.rows.length)throw monitoringError("monitoring_fence_lost","Monitoring worker ownership expired or was replaced; results were discarded.");
}
function dispatchBudget(run:any,pool?:GrowthPool) {
  return {
    async before(provider:MonitoringProvider){
      const c=await poolFor(pool).connect();
      try{
        await c.query("BEGIN");await c.query("SELECT pg_advisory_xact_lock(7282403)");await assertFence(c,run);
        const config=(await withConfigRow(c)), day=new Date().toISOString().slice(0,10);
        if(!monitoringRuntimeAuthorized() || (run.mode==="scheduled" && (!config.enabled||config.paused)))throw monitoringError("monitoring_paused","Monitoring authorization or schedule was paused.");
        const count=(await c.query("SELECT count(*) FILTER(WHERE occurrence_key=$1)::int AS per_run,count(*) FILTER(WHERE budget_day=$2)::int AS daily FROM ai_growth_monitoring_requests WHERE provider=$3",[run.occurrence_key,day,provider])).rows[0];
        // A settings reduction takes effect immediately, including a running job.
        if(count.per_run>=Math.min(run.config.perRunLimits[provider],config.perRunLimits[provider]) || count.daily>=Math.min(run.config.dailyLimits[provider],config.dailyLimits[provider]))throw monitoringError("monitoring_budget_exhausted","Scheduled provider request budget exhausted.");
        const id=randomUUID();await c.query("INSERT INTO ai_growth_monitoring_requests(id,occurrence_key,owner,provider,budget_day,status) VALUES($1,$2,$3,$4,$5,'attempted')",[id,run.occurrence_key,run.owner,provider,day]);
        await c.query("COMMIT");return id;
      }catch(e){await c.query("ROLLBACK").catch(()=>undefined);throw e;}finally{c.release();}
    },
    async after(id:string,success:boolean){const c=await poolFor(pool).connect();try{await c.query("UPDATE ai_growth_monitoring_requests SET status=$2 WHERE id=$1 AND owner=$3 AND status='attempted'",[id,success?"successful":"failed",run.owner]);}finally{c.release();}},
  };
}
async function withConfigRow(c:any):Promise<MonitoringConfig> {
  const r=await c.query("SELECT root FROM ai_growth_meta WHERE singleton=true");return r.rows[0].root.monitoringConfig||DEFAULT_MONITORING;
}
export async function runMonitoringCycle(options:{now?:Date;manualKey?:string;pool?:GrowthPool}={}) {
  const now=validNow(options.now||new Date()),pool=options.pool;
  if(!monitoringRuntimeAuthorized())return {skipped:"runtime_not_authorized"};
  if(options.manualKey!==undefined && !/^[a-zA-Z0-9_-]{1,100}$/.test(options.manualKey))throw monitoringError("invalid_monitoring_key","Run Now requires a stable alphanumeric request key.",400);
  const claimed=await claim(now,options.manualKey,pool);
  if(claimed.skipped || !claimed.run)return claimed;
  const run=claimed.run, config:MonitoringConfig=run.config;
  try{
    const result=await providerDispatchBudget.run(dispatchBudget(run,pool),()=>withGrowthProviderPersistence({coordination:"seo_monitoring"},async()=>{
      const retrievals=[];
      for(const provider of config.providers){
        const state=readState(), timezone=provider==="gsc"?GSC_TIMEZONE:state.analyticsStatus.ga4?.lastVerifiedTimezone||"UTC";
        const range=(tz:string)=>reportingWindow(new Date(run.scheduled_at),tz,config.windowDays,config.delays[provider]);
        retrievals.push(await providerReportingPlan.run({range},()=>seo.refreshSeoAnalytics({...range(timezone),sources:[provider],maxProducts:33,requestedBy:"seo_monitoring"})));
      }
      return {ok:retrievals.every(r=>r.ok),retrievals,assignmentId:null as string|null,comparisons:[] as any[],measurements:[] as any[],recommendations:[] as any[]};
    },pool,async result=>{
      const c=client();await assertFence(c,run);
      const latest=configOf();
      if(!monitoringRuntimeAuthorized() || (!options.manualKey && (!latest.enabled||latest.paused)))throw monitoringError("monitoring_paused","Monitoring was paused or authorization removed before commit.");
      result.measurements=monitoringMeasurements(readState(),result.retrievals);
      if(result.measurements.some(m=>!m.complete))result.ok=false;
      const history=(await c.query("SELECT result FROM ai_growth_monitoring_runs WHERE status='succeeded' ORDER BY scheduled_at DESC")).rows;
      result.comparisons=compareMonitoring(result.measurements,history,config);
      if(result.ok){
        const ids=result.retrievals.flatMap(r=>r.results.map(r=>r.evidenceId).filter((v):v is string=>!!v));
        // No numeric observations: retain the last successful actionable result.
        if(ids.length){const analysis=seo.runSeoAnalysis({includeRetainedEvidence:false,includeTestFixtures:false,evidenceIds:ids,maxProducts:33,idempotencyKey:`monitoring:${run.occurrence_key}`,assignmentTitle:"Scheduled SEO monitoring",monitoringMinimumImpressions:config.thresholds.impressions});
          result.assignmentId=analysis.assignment.id;result.recommendations=analysis.opportunities.filter(o=>o.opportunityType!=="measurement_gap").map(o=>({productKey:o.productKey,productName:o.productName,priority:o.priorityScore,recommendation:o.recommendation,evidenceIds:o.contributingEvidenceIds}));}
      }
      const failures=result.retrievals.filter(r=>!r.ok).length,status=result.ok?"succeeded":failures<result.retrievals.length?"partial":"failed";
      const retry=!result.ok && run.attempts<config.maxAttempts;
      await c.query("UPDATE ai_growth_monitoring_runs SET status=$3,lease_until=null,completed_at=$4,result=$5,error_code=$6,retry_at=$7 WHERE occurrence_key=$1 AND owner=$2",[run.occurrence_key,run.owner,retry?"retry_wait":status,now.toISOString(),JSON.stringify({...result,outcome:status}),result.ok?null:"provider_retrieval_failed",retry?new Date(now.getTime()+config.retryMinutes*60000).toISOString():null]);
      await c.query("UPDATE ai_growth_monitoring_attempts SET outcome=$3,completed_at=$4,result=$5 WHERE occurrence_key=$1 AND owner=$2",[run.occurrence_key,run.owner,status,now.toISOString(),JSON.stringify(result)]);
      updateState(s=>{if(result.ok && result.assignmentId)require("./generation.service").queueScheduledGeneration(s,result.assignmentId,run.occurrence_key);appendActivity(s,{agentId:"seo_intelligence",assignmentId:result.assignmentId,jobId:null,level:result.ok?"info":"error",event:"monitoring_execution_completed",message:`SEO monitoring ${status}; previous actionable results preserved unless a replacement analysis committed.`,details:{occurrenceKey:run.occurrence_key,attempt:run.attempts}});
        for(const r of result.retrievals.flatMap(r=>r.results).filter(r=>r.status==="error"))appendUsage(s,{agentId:"seo_intelligence",assignmentId:null,provider:r.provider==="gsc"?"google_search_console":"google_analytics",model:null,operation:"failed_monitoring_retrieval",requests:r.attemptedRequestCount,inputTokens:0,outputTokens:0,estimatedCostUsd:0,actualCostUsd:0,note:"Read-only failed scheduled retrieval; no paid AI."});return s;});
    }));
    return {runKey:run.occurrence_key,...result};
  }catch(error:any){
    // Separate failure receipt only for the still-owning worker; SQL rollback
    // preserves all previously committed evidence, proposals and current results.
    await withGrowthPersistence(async()=>{await client().query("UPDATE ai_growth_monitoring_runs SET status=CASE WHEN attempts<(config->>'maxAttempts')::int THEN 'retry_wait' ELSE 'failed' END,lease_until=null,error_code=$3,completed_at=$4,retry_at=$4::timestamptz+((config->>'retryMinutes')||' minutes')::interval WHERE occurrence_key=$1 AND owner=$2 AND status='running'",[run.occurrence_key,run.owner,safeFailure(error),now.toISOString()]);
      await client().query("UPDATE ai_growth_monitoring_attempts SET outcome=$3,completed_at=$4 WHERE occurrence_key=$1 AND owner=$2 AND outcome='running'",[run.occurrence_key,run.owner,safeFailure(error),now.toISOString()]);
    },{pool,recordExecution:false}).catch(()=>undefined);
    throw monitoringError(safeFailure(error),"SEO monitoring failed; inspect durable execution history. Previous successful results were preserved.",error.status||503);
  }
}
