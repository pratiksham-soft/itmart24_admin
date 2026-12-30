import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import { emptyState, validateStateShape } from "./store";
import { cloneGrowthState, growthStorageContext } from "./storageContext";
import { canonicalJson, ENTITY_TYPES, entityId, stateRecords, validateGrowthGraph, withGrowthPersistence, type GrowthPool } from "./databaseStore";
import { validateEvidenceMeta } from "./normalization";
import type { AiGrowthEngineState } from "./types";

export function validateMigrationSource(raw: string): AiGrowthEngineState {
  let parsed: any;
  try { parsed=JSON.parse(raw); } catch { throw Object.assign(new Error("Migration source is not valid JSON."),{status:400,code:"migration_invalid_source"}); }
  if (parsed.version!==1) throw Object.assign(new Error("Unsupported Growth Engine source version."),{status:400,code:"migration_invalid_source"});
  const state=validateStateShape(cloneGrowthState(parsed));
  validateGrowthGraph(state);
  for (const record of stateRecords(state)) {
    for (const field of ["createdAt","updatedAt","importedAt","capturedAt","at","retrievedAt"]) if (record.data[field] && Number.isNaN(Date.parse(record.data[field]))) throw Object.assign(new Error(`Invalid timestamp: ${record.kind}:${record.id}.${field}`),{status:400,code:"migration_invalid_source"});
    if (record.kind==="evidence") {
      const validation=validateEvidenceMeta(record.data);
      if (validation.errors.length || (record.data._rows!==undefined&&!Array.isArray(record.data._rows))) throw Object.assign(new Error(`Invalid evidence metadata/rows: ${record.id}`),{status:400,code:"migration_invalid_source"});
    }
  }
  return state;
}
export interface GrowthMigrationOptions { sourcePath: string; dryRun?: boolean; backupDirectory?: string; pool: GrowthPool }
export async function migrateGrowthState(options: GrowthMigrationOptions) {
  const raw=fs.readFileSync(options.sourcePath,"utf8"), incoming=validateMigrationSource(raw);
  const sha=createHash("sha256").update(raw).digest("hex"), dryRun=options.dryRun!==false;
  let backupPath: string | null=null;
  if (!dryRun) {
    if (!options.backupDirectory) throw Object.assign(new Error("An explicit original-state backup directory is required."),{status:400});
    fs.mkdirSync(options.backupDirectory,{recursive:true});backupPath=path.join(path.resolve(options.backupDirectory),`growth-state-${sha}.json`);
    if (fs.existsSync(backupPath)) {
      if (createHash("sha256").update(fs.readFileSync(backupPath)).digest("hex")!==sha) throw new Error("Existing migration backup fingerprint differs.");
    } else fs.writeFileSync(backupPath,raw,{flag:"wx"});
  }
  return withGrowthPersistence(async()=>{
    const context=growthStorageContext.getStore()!, client=context.databaseClient;
    const receipt=await client.query("SELECT result FROM ai_growth_imports WHERE source_sha256=$1",[sha]);
    if (receipt.rows.length) return {...receipt.rows[0].result,alreadyImported:true,dryRun,backupPath};
    const stored=new Set((await client.query("SELECT entity_type,entity_id FROM ai_growth_records")).rows.map((r:any)=>`${r.entity_type}:${r.entity_id}`));
    const merged: any=cloneGrowthState(context.state), counts:Record<string,{inserted:number;identical:number}>={};
    const conflicts:string[]=[];
    for (const kind of ENTITY_TYPES) {
      counts[kind]={inserted:0,identical:0};
      const current:any[]=kind==="analyticsStatus"?Object.values(merged[kind]||{}):merged[kind];
      const input:any[]=kind==="analyticsStatus"?Object.values(incoming[kind]||{}):(incoming as any)[kind];
      for (const value of [...input].reverse()) {
        const id=entityId(kind,value), index=current.findIndex(v=>entityId(kind,v)===id);
        if (index>=0 && stored.has(`${kind}:${id}`)) {
          if (canonicalJson(current[index])!==canonicalJson(value)) conflicts.push(`${kind}:${id}`);else counts[kind].identical++;
        } else {
          if(index>=0)current.splice(index,1);current.unshift(cloneGrowthState(value));counts[kind].inserted++;
        }
      }
      merged[kind]=kind==="analyticsStatus"?Object.fromEntries(current.map(v=>[v.provider,v])):current;
    }
    if(conflicts.length)throw Object.assign(new Error("Migration conflicts with existing records; nothing was imported."),{status:409,code:"migration_conflict",details:{conflicts}});
    for(const [k,v]of Object.entries(incoming))if(!ENTITY_TYPES.includes(k as any))merged[k]=v;
    validateGrowthGraph(merged);
    const result={sourceSha256:sha,dryRun,alreadyImported:false,backupPath,counts,sourceRecords:stateRecords(incoming).length,conflicts:[]};
    if(!dryRun){context.state=merged;context.dirty=true;await client.query("INSERT INTO ai_growth_imports(source_sha256,result) VALUES($1,$2::jsonb)",[sha,JSON.stringify(result)]);}
    return result;
  },{pool:options.pool,readOnly:dryRun,operation:"migrate_json",executionKey:`migration:${sha}`});
}
