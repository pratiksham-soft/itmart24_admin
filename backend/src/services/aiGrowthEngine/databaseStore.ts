import { randomUUID, createHash } from "crypto";
import { emptyState, validateStateShape } from "./store";
import { cloneGrowthState, growthStorageContext, growthStorageMode, type GrowthStorageContext } from "./storageContext";
import { GROWTH_SCHEMA_SQL, GROWTH_SCHEMA_VERSION } from "./databaseSchema";
import type { AiGrowthEngineState } from "./types";

export interface GrowthPool { connect(): Promise<any> }
export const ENTITY_TYPES = ["configs", "evidence", "assignments", "jobs", "opportunities", "snapshots", "proposals", "analyticsCache", "analyticsStatus", "activity", "usage"] as const;
type Kind = typeof ENTITY_TYPES[number];
export const entityId = (kind: Kind, value: any): string => String(kind === "configs" ? value.agentId : kind === "analyticsCache" ? value.key : kind === "analyticsStatus" ? value.provider : value.id);
export const canonicalJson = (value: any): string => JSON.stringify(value, (_key, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
export const growthFingerprint = (value: unknown) => createHash("sha256").update(canonicalJson(value)).digest("hex");
export function stateRecords(state: AiGrowthEngineState): Array<{ kind: Kind; id: string; data: any }> {
  return ENTITY_TYPES.flatMap(kind => (kind === "analyticsStatus" ? Object.values(state.analyticsStatus || {}) : (state as any)[kind] || []).map((data: any) => ({ kind, id: entityId(kind, data), data })));
}
export function recordRelations(kind: Kind, data: any): Array<[string, Kind, string]> {
  const out: Array<[string, Kind, string]> = [];
  const one = (name: string, target: Kind, id: any) => { if (id && !String(id).startsWith("retained:")) out.push([name, target, String(id)]); };
  const many = (name: string, target: Kind) => { for (const id of data[name] || []) one(name, target, id); };
  if (["jobs", "opportunities", "proposals", "snapshots", "activity", "usage"].includes(kind)) one("assignmentId", "assignments", data.assignmentId);
  if (kind === "assignments") { many("evidenceIds", "evidence"); one("supersededByAssignmentId", "assignments", data.supersededByAssignmentId); }
  if (kind === "opportunities") { one("baselineSnapshotId", "snapshots", data.baselineSnapshotId); many("contributingEvidenceIds", "evidence"); }
  if (kind === "proposals") { one("opportunityId", "opportunities", data.opportunityId); many("evidenceRefs", "evidence"); }
  if (kind === "snapshots") many("sourceEvidenceIds", "evidence");
  if (kind === "activity") one("jobId", "jobs", data.jobId);
  if (kind === "analyticsCache") one("evidenceId", "evidence", data.evidenceId);
  if (kind === "analyticsStatus") one("lastEvidenceId", "evidence", data.lastEvidenceId);
  return out;
}
export function validateGrowthGraph(state: AiGrowthEngineState): void {
  const records = stateRecords(state), keys = new Set<string>();
  for (const r of records) {
    if (!r.data || typeof r.data !== "object" || Array.isArray(r.data) || !r.id || r.id === "undefined" || r.id.length > 1000) throw Object.assign(new Error("Invalid Growth Engine entity identity."), { status: 400, code: "growth_invalid_state" });
    const key = `${r.kind}:${r.id}`;
    if (keys.has(key)) throw Object.assign(new Error(`Duplicate entity: ${key}`), { status: 400, code: "growth_duplicate_entity" });
    keys.add(key);
    if (["jobs", "opportunities", "proposals", "snapshots"].includes(r.kind) && !r.data.assignmentId) throw Object.assign(new Error(`Missing assignment relationship: ${key}`), { status: 400, code: "growth_invalid_relationship" });
  }
  for (const r of records) for (const [, target, id] of recordRelations(r.kind, r.data)) {
    if (!keys.has(`${target}:${id}`)) throw Object.assign(new Error(`Unresolved relationship: ${r.kind}:${r.id} -> ${target}:${id}`), { status: 400, code: "growth_invalid_relationship" });
  }
}
const unavailable = (error: any) => {
  if (typeof error?.status === "number") return error;
  return Object.assign(new Error(error?.code === "23505" ? "Growth Engine persistence conflict." : "Growth Engine database storage is unavailable. No JSON fallback was used."), { status: error?.code === "23505" ? 409 : 503, code: error?.code === "23505" ? "growth_storage_conflict" : "growth_storage_unavailable" });
};
// Lazy access avoids importing Admin environment/bootstrap code in JSON/local mode.
const poolFor = (pool?: GrowthPool): GrowthPool => pool || require("../analyticsPostgres.service").getInitializedAnalyticsPool();
export async function installGrowthSchema(pool: GrowthPool): Promise<void> {
  const client = await pool.connect();
  try { await client.query("BEGIN"); await client.query("SELECT pg_advisory_xact_lock(7282402)"); await client.query(GROWTH_SCHEMA_SQL); await client.query("COMMIT"); }
  catch (error) { await client.query("ROLLBACK").catch(() => undefined); throw unavailable(error); }
  finally { client.release(); }
}
async function loadState(client: any, lock: boolean): Promise<AiGrowthEngineState> {
  const meta = await client.query(`SELECT schema_version, root FROM ai_growth_meta WHERE singleton=true${lock ? " FOR UPDATE" : ""}`);
  if (meta.rows[0]?.schema_version !== GROWTH_SCHEMA_VERSION) throw Object.assign(new Error("Growth Engine schema is not installed or its version is unsupported. Run the explicit schema command."), { status: 503, code: "growth_schema_unavailable" });
  const state: any = { ...emptyState(), ...meta.rows[0].root };
  for (const k of ENTITY_TYPES) state[k] = k === "analyticsStatus" ? {} : [];
  const records = await client.query("SELECT entity_type, entity_id, data FROM ai_growth_records ORDER BY order_key DESC, entity_id");
  for (const row of records.rows) {
    if (row.entity_type === "analyticsStatus") state.analyticsStatus[row.entity_id] = row.data;
    else state[row.entity_type].push(row.data);
  }
  return validateStateShape(state);
}
async function persistState(client: any, state: AiGrowthEngineState): Promise<void> {
  validateGrowthGraph(state);
  const records = stateRecords(state), existing = new Set((await client.query("SELECT entity_type,entity_id FROM ai_growth_records")).rows.map((r: any) => `${r.entity_type}:${r.entity_id}`));
  // Free old current-result uniqueness slots before inserting replacement assignments.
  const ordered = [...records.filter(r => existing.has(`${r.kind}:${r.id}`)), ...records.filter(r => !existing.has(`${r.kind}:${r.id}`)).reverse()];
  for (const r of ordered) {
    await client.query(`INSERT INTO ai_growth_records(entity_type,entity_id,data) VALUES($1,$2,$3::jsonb)
      ON CONFLICT(entity_type,entity_id) DO UPDATE SET data=excluded.data,revision=ai_growth_records.revision+1
      WHERE ai_growth_records.data IS DISTINCT FROM excluded.data`, [r.kind, r.id, JSON.stringify(r.data)]);
    await client.query("DELETE FROM ai_growth_relations WHERE entity_type=$1 AND entity_id=$2", [r.kind,r.id]);
    for (const [name,target,id] of recordRelations(r.kind,r.data)) await client.query("INSERT INTO ai_growth_relations VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[r.kind,r.id,name,target,id]);
  }
  // JSON's bounded activity/usage arrays may omit old rows. Database history is append-preserving.
  const root: any = { ...state }; for (const k of ENTITY_TYPES) delete root[k];
  await client.query("UPDATE ai_growth_meta SET revision=revision+1,root=$1::jsonb WHERE singleton=true",[JSON.stringify(root)]);
}
export interface GrowthOperationOptions { pool?: GrowthPool; readOnly?: boolean; operation?: string; executionKey?: string; recordExecution?: boolean; rollbackOnError?: boolean }
export async function withGrowthPersistence<T>(fn: () => T | Promise<T>, options: GrowthOperationOptions = {}): Promise<T> {
  if (growthStorageMode() === "json") return fn();
  if (growthStorageContext.getStore()) throw Object.assign(new Error("Nested persistence transactions are not allowed."), { status: 503, code: "growth_nested_transaction" });
  let pool: GrowthPool, client: any;
  try { pool = poolFor(options.pool); client = await pool.connect(); } catch (error) { throw unavailable(error); }
  const key = options.executionKey || randomUUID(); let context: GrowthStorageContext | undefined;
  try {
    await client.query(options.readOnly ? "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY" : "BEGIN");
    context = { state: await loadState(client,!options.readOnly), dirty: false, readOnly: options.readOnly, databaseClient: client };
    let result: T | undefined, domainError: any;
    try { result = await growthStorageContext.run(context,fn); } catch (error) { domainError = error; }
    if (domainError && options.rollbackOnError) throw domainError;
    if (context.dirty) await persistState(client,context.state);
    if (!options.readOnly && options.recordExecution !== false) await client.query(`INSERT INTO ai_growth_executions(execution_key,operation,status,error_code) VALUES($1,$2,$3,$4)
      ON CONFLICT(execution_key) DO UPDATE SET status=CASE WHEN ai_growth_executions.status='completed' THEN 'completed' ELSE excluded.status END,attempts=ai_growth_executions.attempts+1,updated_at=now(),error_code=CASE WHEN ai_growth_executions.status='completed' THEN null ELSE excluded.error_code END`,[key,options.operation || "state_change",domainError ? "failed" : "completed",domainError ? String(domainError.code || "domain_error").slice(0,80) : null]);
    await client.query("COMMIT");
    if (domainError) throw domainError;
    return result as T;
  } catch (error: any) {
    await client.query("ROLLBACK").catch(() => undefined);
    // Failed final writes leave the previous committed state intact. A separate, idempotent
    // receipt makes the failure recoverable; never overwrite an ambiguously committed success.
    if (!options.readOnly && !error?.status) {
      try { await client.query(`INSERT INTO ai_growth_executions(execution_key,operation,status,error_code) VALUES($1,$2,'failed','transaction_failed')
        ON CONFLICT(execution_key) DO UPDATE SET status='failed',attempts=ai_growth_executions.attempts+1,updated_at=now(),error_code='transaction_failed' WHERE ai_growth_executions.status<>'completed'`,[key,options.operation || "state_change"]); } catch { /* An unavailable DB cannot acknowledge a failure receipt; request still fails closed. */ }
    }
    throw unavailable(error);
  } finally { client.release(); }
}

// Read planning state, release the transaction, fetch providers, then replay only the
// final updater against the latest committed state in a new short transaction.
export async function withGrowthProviderPersistence<T>(input: unknown, fn: () => Promise<T>, pool?: GrowthPool, commit?: (result: T) => Promise<void>, execution: {prefix?:string;operation?:string} = {}): Promise<T> {
  if (growthStorageMode() === "json") return fn();
  const key = `${execution.prefix||"analytics"}:${growthFingerprint(input)}`, owner=randomUUID(); let client: any;
  try {
    client = await poolFor(pool).connect();
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7282404)");
    const monitoringInstalled=(await client.query("SELECT to_regclass('ai_growth_monitoring_runs') AS name")).rows[0].name;
    if(monitoringInstalled && (input as any)?.coordination!=="seo_monitoring" && (await client.query("SELECT 1 FROM ai_growth_monitoring_runs WHERE status='running' AND lease_until>clock_timestamp()")).rows.length)throw Object.assign(new Error("SEO monitoring is running; retry manual retrieval after it completes."),{status:409,code:"growth_monitoring_in_progress"});
    const claim = await client.query(`INSERT INTO ai_growth_executions(execution_key,operation,status,owner,lease_until) VALUES($1,$3,'running',$2,clock_timestamp()+interval '1 hour')
      ON CONFLICT(execution_key) DO UPDATE SET status='running',owner=$2,lease_until=clock_timestamp()+interval '1 hour',attempts=ai_growth_executions.attempts+1,updated_at=now(),error_code=null
      WHERE ai_growth_executions.status<>'running' OR ai_growth_executions.lease_until<clock_timestamp() RETURNING execution_key`,[key,owner,execution.operation||"analytics_refresh"]);
    if (!claim.rows.length) throw Object.assign(new Error("An identical analytics refresh is already running."),{status:409,code:"growth_execution_in_progress"});
    await client.query("COMMIT");
    client.release(); client=undefined;
    const state=await withGrowthPersistence(() => cloneGrowthState(growthStorageContext.getStore()!.state),{pool,readOnly:true});
    const context: GrowthStorageContext={state,dirty:false,deferredUpdates:[]};
    const result=await growthStorageContext.run(context,fn);
    await withGrowthPersistence(async()=>{
      // Row locking in this transaction also fences a provider process whose lease expired.
      const ctx=growthStorageContext.getStore()!;
      const valid=await ctx.databaseClient.query("SELECT 1 FROM ai_growth_executions WHERE execution_key=$1 AND owner=$2 AND status='running' AND lease_until>clock_timestamp() FOR UPDATE",[key,owner]);
      if (!valid.rows.length) throw Object.assign(new Error("Analytics execution lease was lost; no results were committed."),{status:409,code:"growth_execution_lease_lost"});
      for (const update of context.deferredUpdates!) { ctx.state=update(cloneGrowthState(ctx.state));ctx.dirty=true; }
      if (commit) await commit(result);
      await ctx.databaseClient.query("UPDATE ai_growth_executions SET status=$3,lease_until=null,updated_at=now() WHERE execution_key=$1 AND owner=$2",[key,owner,(result as any)?.ok === false ? "failed" : "completed"]);
    },{pool,operation:"analytics_commit",recordExecution:false,rollbackOnError:true});
    return result;
  } catch(error) {
    if (client) {await client.query("ROLLBACK").catch(()=>undefined);client.release();client=undefined;}
    try { const c=await poolFor(pool).connect();try {await c.query("UPDATE ai_growth_executions SET status='failed',lease_until=null,error_code='refresh_failed',updated_at=now() WHERE execution_key=$1 AND owner=$2 AND status='running'",[key,owner]);}finally{c.release();} }catch { /* Fail closed, lease expires for crash recovery. */ }
    throw unavailable(error);
  } finally {if(client)client.release();}
}
