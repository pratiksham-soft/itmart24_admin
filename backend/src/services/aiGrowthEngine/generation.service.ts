import { randomUUID } from "crypto";
import { withGrowthPersistence,withGrowthProviderPersistence,growthFingerprint,type GrowthPool } from "./databaseStore";
import { growthStorageContext,growthStorageMode } from "./storageContext";
import { readState,updateState,appendActivity } from "./store";
import { generationConfig,validateGenerationConfig,generationError,type GenerationConfig } from "./generation.config";
import { resolveGenerationProvider,generationCredentials,dispatchGeneration,GENERATION_PROFILES } from "./aiProviderBridge";
import { loadGenerationContext } from "./generation.context";
import { qualifyGeneration,generationCandidates,generationPrompt,GENERATION_SYSTEM,validateGeneratedProposal } from "./generation.domain";

const poolFor=(pool?:GrowthPool):GrowthPool=>pool||require("../analyticsPostgres.service").getInitializedAnalyticsPool();
const client=()=>growthStorageContext.getStore()!.databaseClient;
export const generationAuthorized=()=>growthStorageMode()==="postgres"&&process.env.AI_GROWTH_AI_GENERATION_AUTHORIZED==="true"&&process.env.AI_GROWTH_AI_PAID_AUTHORIZED==="true";
function policy(state:any){
  const agent=state.configs.find((c:any)=>c.agentId==="seo_intelligence"),config=validateGenerationConfig(generationConfig(agent));
  if(!agent?.enabled||!config.enabled||!generationAuthorized())throw generationError("generation_disabled","AI generation requires enabled task settings, explicit runtime/paid authorization and PostgreSQL mode.");
  if(!["openai","groq_replicate"].includes(agent.provider))throw generationError("unsupported_generation_provider","Selected provider is unsupported; no fallback.");
  if(config.requestsPerDay<=0||config.dailyBudgetUsd<=0)throw generationError("generation_paid_allowance_zero","Paid execution allowance is zero.");
  if(['dailyJobLimit','maxRequestsPerAssignment','maxTokensPerAssignment'].some(k=>!Number.isSafeInteger(agent[k])||agent[k]<0)||typeof agent.maxEstimatedCostUsdPerAssignment!=='number'||!Number.isFinite(agent.maxEstimatedCostUsdPerAssignment)||agent.maxEstimatedCostUsdPerAssignment<0)throw generationError("generation_invalid_task_budget","Existing task budgets must be valid finite bounds before AI execution.");
  return {agent,config};
}
const configurationBinding=(agent:any)=>({enabled:agent.enabled,provider:agent.provider,model:agent.model,aiGeneration:generationConfig(agent),dailyJobLimit:agent.dailyJobLimit,maxRequestsPerAssignment:agent.maxRequestsPerAssignment,maxTokensPerAssignment:agent.maxTokensPerAssignment,maxEstimatedCostUsdPerAssignment:agent.maxEstimatedCostUsdPerAssignment});
function reviewRequestOf(state:any,opportunityId:string,target:any){
  const prior=state.proposals.find((p:any)=>p.opportunityId===opportunityId&&p.generation?.kind==='ai_generated'&&p.status==='needs_review'&&(p.reviewRevision||0)>0&&p.generation.target?.kind===target.kind&&(target.kind==='product'||p.generation.target?.key===`source:${target.sourceId}`));
  return prior?{proposalId:prior.id,revision:prior.reviewRevision,notes:prior.reviewNotes||""}:null;
}
function binding(plan:any){return growthFingerprint({op:plan.op,product:plan.product,evidence:plan.evidence,editorial:plan.editorial,catalog:plan.catalog,reviewRequest:plan.reviewRequest,configuration:configurationBinding(plan.agent)});}
export async function getGenerationStatus(pool?:GrowthPool){
  return withGrowthPersistence(async()=>{
    const state=readState(),agent=state.configs.find(c=>c.agentId==="seo_intelligence"),config=generationConfig(agent),database=growthStorageMode()==="postgres";
    const runs=database?(await client().query("SELECT binding_hash,opportunity_id,status,attempts,job_id,retry_at,result,error_code,created_at,updated_at FROM ai_growth_ai_runs ORDER BY created_at DESC LIMIT 100")).rows:[];
    const requests=database?(await client().query("SELECT * FROM ai_growth_ai_requests ORDER BY created_at DESC LIMIT 200")).rows:[];
    const opportunities=state.opportunities.filter(o=>state.assignments.some(a=>a.id===o.assignmentId&&a.status==='completed'&&!a.supersededByAssignmentId)).map(o=>{let blocked:string|null=null;try{qualifyGeneration(state,o.id);}catch(e:any){blocked=e.code||"ineligible";}return {id:o.id,productName:o.productName,reason:o.whyImportant,evidenceIds:o.contributingEvidenceIds,blocked};});
    return {config,provider:agent?.provider,model:agent?.model,runtimeAuthorized:generationAuthorized(),profiles:GENERATION_PROFILES,opportunities,runs,requests,disclosure:"Growth Engine generation budgets only. Reserved upper costs remain consumed; billed costs are unknown unless independently verified. Approval is review-only."};
  },{pool,readOnly:true});
}
async function makePlan(opportunityId:string,target:any,pool?:GrowthPool){
  const plan:any=await withGrowthPersistence(async()=>{const state=readState(),p=policy(state);return {...qualifyGeneration(state,opportunityId),...p,target,reviewRequest:reviewRequestOf(state,opportunityId,target),...await resolveGenerationProvider()};},{pool,readOnly:true});
  plan.editorial=await loadGenerationContext(plan.product);plan.catalog=generationCandidates(plan.editorial,target);plan.bindingHash=binding(plan);
  if(plan.editorial.lastContentUpdatedAt && plan.evidence.some((e:any)=>e.dateRangeEnd<=plan.editorial.lastContentUpdatedAt.slice(0,10)))throw generationError("generation_pre_revision_evidence","Collect new post-revision measurements before proposing changes to recently improved content.");
  plan.prompt=generationPrompt(plan);plan.inputBound=Buffer.byteLength(plan.prompt+GENERATION_SYSTEM,"utf8")+4096;
  if(plan.inputBound>plan.config.inputTokens||plan.config.inputTokens+plan.config.outputTokens>plan.agent.maxTokensPerAssignment)throw generationError("generation_input_limit","Input exceeds the bounded token envelope; no truncation or provider call occurred.");
  return plan;
}
async function claim(plan:any,requestKey:string,requestHash:string,pool?:GrowthPool){
  return withGrowthPersistence(async()=>{
    const state=readState();policy(state);
    const fresh={...qualifyGeneration(state,plan.op.id),...plan,agent:state.configs.find(c=>c.agentId==="seo_intelligence")};
    // Planning evidence and settings must still be current before any reservation.
    const qualified=qualifyGeneration(state,plan.op.id);fresh.op=qualified.op;fresh.product=qualified.product;fresh.evidence=qualified.evidence;
    fresh.reviewRequest=reviewRequestOf(state,plan.op.id,plan.target);
    if(binding(fresh)!==plan.bindingHash)throw generationError("generation_stale","Opportunity, evidence or configuration changed during planning.");
    const c=client(),key=(await c.query("SELECT * FROM ai_growth_ai_keys WHERE request_key=$1",[requestKey])).rows[0];
    if(key && key.request_hash!==requestHash)throw generationError("generation_idempotency_conflict","Generation key was used for another target/request.");
    if(key && key.binding_hash!==plan.bindingHash)throw generationError("generation_stale","The request's evidence or editorial revision changed. Use a new reviewed request.");
    const existing=(await c.query("SELECT * FROM ai_growth_ai_runs WHERE binding_hash=$1 FOR UPDATE",[plan.bindingHash])).rows[0];
    if(existing?.status==="running"&&new Date(existing.lease_until)>new Date())throw generationError("generation_in_progress","This exact evidence-bound generation is already running.");
    if(existing?.status==="succeeded"){
      await c.query("INSERT INTO ai_growth_ai_keys VALUES($1,$2,$3) ON CONFLICT DO NOTHING",[requestKey,requestHash,plan.bindingHash]);return {reused:true,result:existing.result};
    }
    const dispatched=(await c.query("SELECT count(*)::int AS n FROM ai_growth_ai_requests WHERE binding_hash=$1",[plan.bindingHash])).rows[0].n;
    if(dispatched>=plan.config.maxRetries+1)throw generationError("generation_retries_exhausted","Bounded provider attempts are exhausted for this binding.");
    if(existing?.retry_at&&new Date(existing.retry_at)>new Date())throw generationError("generation_retry_not_due","The bounded retry delay has not elapsed.");
    await c.query("UPDATE ai_growth_ai_requests SET outcome='uncertain',error_code='worker_lease_expired' WHERE binding_hash=$1 AND outcome='reserved'",[plan.bindingHash]);
    const owner=randomUUID(),jobId=existing?.job_id||`ai_job_${randomUUID()}`;
    await c.query(`INSERT INTO ai_growth_ai_runs(binding_hash,opportunity_id,owner,status,lease_until,job_id,context) VALUES($1,$2,$3,'running',clock_timestamp()+interval '1 hour',$4,$5)
      ON CONFLICT(binding_hash) DO UPDATE SET owner=$3,status='running',lease_until=clock_timestamp()+interval '1 hour',attempts=ai_growth_ai_runs.attempts+1,error_code=null,updated_at=clock_timestamp()`,[plan.bindingHash,plan.op.id,owner,jobId,JSON.stringify({entity:plan.catalog.entity,editorialRevision:plan.editorial.revision,evidenceIds:plan.op.contributingEvidenceIds,requestKey})]);
    await c.query("INSERT INTO ai_growth_ai_keys VALUES($1,$2,$3) ON CONFLICT DO NOTHING",[requestKey,requestHash,plan.bindingHash]);
    updateState(s=>{let job=s.jobs.find(j=>j.id===jobId);if(job){job.status="running";job.updatedAt=new Date().toISOString();}else s.jobs.unshift({id:jobId,assignmentId:plan.op.assignmentId,agentId:"seo_intelligence",jobType:"seo_ai_proposal",status:"running",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),progress:0,provenanceStatus:"genuine",isTestFixtureDerived:false,metrics:{evidenceRecords:plan.evidence.length,productsAnalyzed:1,opportunitiesFound:1,proposalsGenerated:0}});return s;});
    return {owner,jobId,reused:false};
  },{pool,operation:"claim_ai_generation",rollbackOnError:true});
}
async function reserve(plan:any,run:any,executionGroup:string,pool?:GrowthPool){
  const c=await poolFor(pool).connect();try{
    await c.query("BEGIN");await c.query("SELECT pg_advisory_xact_lock(7282405)");
    const active=(await c.query("SELECT 1 FROM ai_growth_ai_runs WHERE binding_hash=$1 AND owner=$2 AND status='running' AND lease_until>clock_timestamp() FOR UPDATE",[plan.bindingHash,run.owner])).rows.length;
    if(!active)throw generationError("generation_fence_lost","AI generation ownership was lost.");
    const state:any={configs:[(await c.query("SELECT data FROM ai_growth_records WHERE entity_type='configs' AND entity_id='seo_intelligence'")).rows[0]?.data]},p=policy(state),config=p.config;
    if(growthFingerprint(configurationBinding(p.agent))!==growthFingerprint(configurationBinding(plan.agent)))throw generationError("generation_stale","Generation settings changed before dispatch.");
    const day=new Date().toISOString().slice(0,10),counts=(await c.query(`SELECT count(*) FILTER(WHERE budget_day=$1)::int AS daily,count(*) FILTER(WHERE execution_group=$2)::int AS execution,
      count(DISTINCT binding_hash) FILTER(WHERE budget_day=$1)::int AS daily_jobs,count(*) FILTER(WHERE budget_day=$1 AND binding_hash=$3)::int AS this_job,
      coalesce(sum(reserved_input+reserved_output) FILTER(WHERE execution_group=$2),0)::text AS execution_tokens,coalesce(sum(reserved_usd) FILTER(WHERE execution_group=$2),0)::text AS execution_cost,
      coalesce(sum(reserved_usd) FILTER(WHERE budget_day=$1 OR outcome IN ('reserved','uncertain')),0)::text AS cost FROM ai_growth_ai_requests`,[day,executionGroup,plan.bindingHash])).rows[0];
    const upper=(config.inputTokens*plan.profile.inputPerMillion+config.outputTokens*plan.profile.outputPerMillion)/1e6;
    if(counts.daily>=config.requestsPerDay||(counts.daily_jobs>=p.agent.dailyJobLimit&&!counts.this_job)||counts.execution>=Math.min(config.requestsPerExecution,p.agent.maxRequestsPerAssignment)||Number(counts.execution_tokens)+config.inputTokens+config.outputTokens>p.agent.maxTokensPerAssignment||Number(counts.execution_cost)+upper>p.agent.maxEstimatedCostUsdPerAssignment+1e-10||Number(counts.cost)+upper>config.dailyBudgetUsd+1e-10)throw generationError("generation_budget_exhausted","Generation job, request, token or monetary budget is exhausted before dispatch.");
    const attempt=(await c.query("SELECT count(*)::int+1 AS n FROM ai_growth_ai_requests WHERE binding_hash=$1",[plan.bindingHash])).rows[0].n;
    if(attempt>config.maxRetries+1)throw generationError("generation_retries_exhausted","Provider retry limit exhausted.");
    const id=randomUUID();await c.query("INSERT INTO ai_growth_ai_requests(id,binding_hash,execution_group,attempt,owner,provider,model,budget_day,outcome,reserved_input,reserved_output,reserved_usd,pricing) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'reserved',$9,$10,$11,$12)",[id,plan.bindingHash,executionGroup,attempt,run.owner,plan.selected.provider,plan.selected.model,day,config.inputTokens,config.outputTokens,upper,JSON.stringify(plan.profile)]);
    await c.query("COMMIT");return {id,attempt,upper};
  }catch(e){await c.query("ROLLBACK").catch(()=>undefined);throw e;}finally{c.release();}
}
async function saveRequest(id:string,owner:string,response:any,error:any,plan:any,pool?:GrowthPool){
  const c=await poolFor(pool).connect();try{
    const known=response && response.inputTokens!==null && response.outputTokens!==null && response.inputTokens<=plan.config.inputTokens && response.outputTokens<=plan.config.outputTokens && plan.profile.resolvedModels.includes(response.model);
    const outcome=response?(known?"successful":"uncertain"):error?.uncertain?"uncertain":"failed";
    await c.query("UPDATE ai_growth_ai_requests SET outcome=CASE WHEN outcome='uncertain' THEN 'uncertain' ELSE $3 END,input_tokens=$4,output_tokens=$5,estimated_usd=$6,response_id=$7,provider_request_id=$8,error_code=$9,returned_model=$10 WHERE id=$1 AND owner=$2 AND outcome IN ('reserved','uncertain')",[id,owner,outcome,response?.inputTokens??null,response?.outputTokens??null,known?(response.inputTokens*plan.profile.inputPerMillion+response.outputTokens*plan.profile.outputPerMillion)/1e6:null,response?.responseId??null,response?.requestId??error?.requestId??null,error?.code||null,response?.model??null]);
  }finally{c.release();}
}
function stageUsage(state:any,row:any,assignmentId:string){
  if(!row||state.usage.some((u:any)=>u.id===`ai_usage_${row.id}`))return;
  state.usage.unshift({id:`ai_usage_${row.id}`,at:new Date(row.created_at).toISOString(),agentId:"seo_intelligence",assignmentId,provider:row.provider,model:row.model,operation:`ai_proposal_${row.outcome}`,requests:1,inputTokens:row.input_tokens,outputTokens:row.output_tokens,estimatedCostUsd:row.estimated_usd===null?null:Number(row.estimated_usd),actualCostUsd:row.billed_usd===null?null:Number(row.billed_usd),note:"Growth Engine only; billed cost unknown. Reserved upper cost remains consumed. No publication."});
}
export async function generateAiProposal(input:{opportunityId:string;idempotencyKey:string;target?:{kind:string;sourceId?:string}},options:{pool?:GrowthPool;executionGroup?:string}={}){
  if(!generationAuthorized())throw generationError("generation_disabled","Explicit AI runtime/paid authorization and database mode are required.");
  if(!/^[a-zA-Z0-9_.:-]{1,160}$/.test(input.idempotencyKey||"")||typeof input.opportunityId!=="string")throw generationError("invalid_generation_request","A stable request key and opportunity identity are required.",400);
  const target=input.target||{kind:"product"};if(!["product","category","blog","comparison"].includes(target.kind))throw generationError("unsupported_generation_target","Unsupported proposal entity.",400);
  const pool=options.pool,plan=await makePlan(input.opportunityId,target,pool),requestHash=growthFingerprint({opportunityId:input.opportunityId,target}),run:any=await claim(plan,input.idempotencyKey,requestHash,pool);
  if(run.reused)return {...run.result,reused:true};
  let reservation:any,response:any;
  try{
    const key=await generationCredentials(plan.selected.provider);
    const result=await withGrowthProviderPersistence({coordination:"seo_ai_generation",binding:plan.bindingHash},async()=>{
      reservation=await reserve(plan,run,options.executionGroup||plan.bindingHash,pool);
      try{response=await dispatchGeneration({provider:plan.selected.provider,model:plan.selected.model!,key,prompt:plan.prompt,system:GENERATION_SYSTEM,outputTokens:plan.config.outputTokens,timeoutMs:plan.config.timeoutMs,requestId:reservation.id});}
      catch(error){await saveRequest(reservation.id,run.owner,response,error,plan,pool);throw error;}
      await saveRequest(reservation.id,run.owner,response,null,plan,pool);
      if(!response.complete||!plan.profile.resolvedModels.includes(response.model)||response.inputTokens>plan.config.inputTokens||response.outputTokens>plan.config.outputTokens)throw generationError("generation_response_contract","Provider returned an incomplete response, unexpected model or excessive usage. No substitution accepted.",422);
      const proposal=validateGeneratedProposal(response.text,plan,{bindingHash:plan.bindingHash,requestKey:input.idempotencyKey,provider:plan.selected.provider,model:response.model,responseId:response.responseId,requestId:response.requestId,reviewRequest:plan.reviewRequest});
      const freshEditorial=await loadGenerationContext(plan.product);
      return {proposal,freshEditorial,reused:false};
    },pool,async result=>{
      const state=readState(),p=policy(state);let q:any;
      try{q=qualifyGeneration(state,input.opportunityId);}catch{throw generationError("generation_stale","The opportunity no longer qualifies or is no longer current.");}
      const fresh={...plan,...q,agent:p.agent,editorial:result.freshEditorial,reviewRequest:reviewRequestOf(state,input.opportunityId,target)};
      if(binding(fresh)!==plan.bindingHash)throw generationError("generation_stale","Opportunity, evidence, baseline or editorial revision changed during generation.");
      const active=await client().query("SELECT 1 FROM ai_growth_ai_runs WHERE binding_hash=$1 AND owner=$2 AND status='running' AND lease_until>clock_timestamp() FOR UPDATE",[plan.bindingHash,run.owner]);
      if(!active.rows.length)throw generationError("generation_fence_lost","Expired or replaced AI worker cannot commit.");
      const same=state.proposals.find(p=>(p.generation as any)?.contentFingerprint===(result.proposal.generation as any)?.contentFingerprint);
      if(same)result.proposal=same;
      const usage=(await client().query("SELECT * FROM ai_growth_ai_requests WHERE id=$1",[reservation.id])).rows[0];
      updateState(s=>{if(!s.proposals.some(p=>p.id===result.proposal.id))s.proposals.unshift(result.proposal);const j=s.jobs.find(j=>j.id===run.jobId)!;j.status="completed";j.progress=100;j.completedAt=new Date().toISOString();j.metrics.proposalsGenerated=1;stageUsage(s,usage,plan.op.assignmentId);appendActivity(s,{agentId:"seo_intelligence",assignmentId:plan.op.assignmentId,jobId:run.jobId,level:"info",event:"ai_proposal_generated",message:"Evidence-bound AI proposal saved for review only; no publication.",details:{bindingHash:plan.bindingHash,proposalId:result.proposal.id}});return s;});
      await client().query("UPDATE ai_growth_ai_runs SET status='succeeded',lease_until=null,retry_at=null,result=$3,updated_at=clock_timestamp() WHERE binding_hash=$1 AND owner=$2",[plan.bindingHash,run.owner,JSON.stringify({proposalId:result.proposal.id,provider:plan.selected.provider,model:response.model,reviewOnly:true})]);
    },{prefix:"generation",operation:"seo_ai_generation"});
    return {proposalId:result.proposal.id,proposal:result.proposal,reused:false};
  }catch(error:any){
    const code=typeof error.code==="string"&&/^[a-z_]{1,80}$/.test(error.code)?error.code:"generation_failed";
    await withGrowthPersistence(async()=>{
      const changed=await client().query("UPDATE ai_growth_ai_runs SET status=$3,lease_until=null,retry_at=clock_timestamp()+($4||' minutes')::interval,error_code=$5,updated_at=clock_timestamp() WHERE binding_hash=$1 AND owner=$2 AND status='running' RETURNING job_id",[plan.bindingHash,run.owner,code==="generation_stale"?"stale":code.startsWith("generation_unsupported")||code==="generation_invalid_output"?"rejected":error.uncertain?"uncertain":"failed",String(plan.config.retryMinutes),code]);
      const usage=reservation?(await client().query("SELECT * FROM ai_growth_ai_requests WHERE id=$1",[reservation.id])).rows[0]:null;
      if(changed.rows.length)updateState(s=>{const j=s.jobs.find(j=>j.id===run.jobId);if(j){j.status="failed";j.error=code;j.updatedAt=new Date().toISOString();}stageUsage(s,usage,plan.op.assignmentId);appendActivity(s,{agentId:"seo_intelligence",assignmentId:plan.op.assignmentId,jobId:run.jobId,level:"error",event:"ai_proposal_generation_failed",message:"AI generation failed or was blocked; previous proposals preserved.",details:{code,bindingHash:plan.bindingHash,requestId:reservation?.id||null}});return s;});
    },{pool,recordExecution:false,rollbackOnError:true}).catch(()=>undefined);
    throw generationError(code,"AI proposal generation did not commit. Review execution history; previous valid proposals remain preserved.",error.status||503);
  }
}

export function queueScheduledGeneration(state:any,assignmentId:string,occurrenceKey:string){
  const agent=state.configs.find((c:any)=>c.agentId==="seo_intelligence"),config=generationConfig(agent);
  if(!config.enabled||!config.scheduled)return;
  const id=`ai_batch_${growthFingerprint({assignmentId,occurrenceKey})}`;
  if(state.jobs.some((j:any)=>j.id===id))return;
  state.jobs.unshift({id,assignmentId,agentId:"seo_intelligence",jobType:"seo_ai_batch",status:"queued",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),progress:0,provenanceStatus:"genuine",isTestFixtureDerived:false,generationBatch:{occurrenceKey,maxProposals:config.maxProposals,attempts:0},metrics:{evidenceRecords:0,productsAnalyzed:0,opportunitiesFound:0,proposalsGenerated:0}});
}
export async function drainScheduledGeneration(pool?:GrowthPool){
  if(!generationAuthorized())return {skipped:"generation_disabled"};
  const claimed:any=await withGrowthPersistence(()=>{
    let state=readState();const {config}=policy(state);if(!config.scheduled)return {skipped:"scheduled_generation_disabled"};
    if(state.jobs.some(j=>j.jobType==='seo_ai_batch'&&j.status==='running'&&new Date(j.generationBatch!.leaseUntil!)<new Date()&&j.generationBatch!.attempts>config.maxRetries)){
      updateState(s=>{for(const j of s.jobs)if(j.jobType==='seo_ai_batch'&&j.status==='running'&&new Date(j.generationBatch!.leaseUntil!)<new Date()&&j.generationBatch!.attempts>config.maxRetries){j.status='failed';j.error='generation_batch_retries_exhausted';}return s;});state=readState();
    }
    const now=new Date(),job=state.jobs.find(j=>j.jobType==="seo_ai_batch"&&(j.status==="queued"||(j.status==="failed"&&j.generationBatch!.attempts<=config.maxRetries&&(!j.generationBatch!.retryAt||new Date(j.generationBatch!.retryAt)<=now))||(j.status==="running"&&new Date(j.generationBatch!.leaseUntil!)<now)));
    if(!job)return {skipped:"no_generation_batch"};
    const owner=randomUUID();updateState(s=>{const j=s.jobs.find(j=>j.id===job.id)!;j.status="running";j.generationBatch={...j.generationBatch!,attempts:j.generationBatch!.attempts+1,owner,leaseUntil:new Date(Date.now()+3600000).toISOString()};return s;});
    const ids=state.opportunities.filter(o=>o.assignmentId===job.assignmentId).sort((a,b)=>b.priorityScore-a.priorityScore).filter(o=>{try{qualifyGeneration(state,o.id);return true;}catch{return false;}}).slice(0,Math.min(job.generationBatch!.maxProposals,config.maxProposals)).map(o=>o.id);
    return {job,owner,ids,config};
  },{pool,rollbackOnError:true,recordExecution:false});
  if(claimed.skipped)return claimed;
  const results:any[]=[];
  for(const id of claimed.ids){try{results.push(await generateAiProposal({opportunityId:id,idempotencyKey:`scheduled:${claimed.job.id}:${id}`},{pool,executionGroup:claimed.job.id}));}catch(e:any){results.push({error:e.code||"generation_failed"});}}
  await withGrowthPersistence(()=>updateState(s=>{const j=s.jobs.find(j=>j.id===claimed.job.id)!;if(j.generationBatch?.owner!==claimed.owner||new Date(j.generationBatch!.leaseUntil!)<new Date())throw generationError("generation_batch_fence_lost","Scheduled generation batch ownership expired.");j.status=results.some(r=>r.error)?"failed":"completed";j.progress=100;j.updatedAt=new Date().toISOString();j.error=results.find(r=>r.error)?.error||null;j.metrics.proposalsGenerated=results.filter(r=>!r.error).length;j.generationBatch!.retryAt=new Date(Date.now()+claimed.config.retryMinutes*60000).toISOString();return s;}),{pool,recordExecution:false,rollbackOnError:true});
  return {jobId:claimed.job.id,results};
}
