// Explicit command only; deliberately does not import config/env or start Admin.
import pg from "pg";
import { readAnalyticsPoolOptions } from "../config/analyticsPostgresOptions";
import { installGrowthSchema } from "../services/aiGrowthEngine/databaseStore";
import { migrateGrowthState, validateMigrationSource } from "../services/aiGrowthEngine/migration";
import fs from "fs";

async function main() {
  const args=process.argv.slice(2), value=(key:string)=>args[args.indexOf(key)+1];
  const source=args.includes("--source")?value("--source"):undefined;
  if(args.includes("--validate-only")){if(!source)throw new Error("--source is required.");validateMigrationSource(fs.readFileSync(source,"utf8"));console.log(JSON.stringify({valid:true,databaseAccess:false}));return;}
  const schema=args.includes("--schema"),apply=args.includes("--apply"),dryRun=!schema&&!apply;
  if(!schema&&!source)throw new Error("Use --schema, or --source PATH [--dry-run|--apply --backup-dir PATH].");
  if(!process.env.ANALYTICS_PG_DATABASE)throw new Error("Maintenance requires an explicit ANALYTICS_PG_DATABASE target.");
  const config=readAnalyticsPoolOptions(process.env.ANALYTICS_PG_DATABASE);
  if(!dryRun&&(!args.includes("--confirm-target")||value("--confirm-target")!==config.database))throw new Error("Writes require --confirm-target with the exact configured database name.");
  process.env.AI_GROWTH_ENGINE_STORAGE="postgres";
  const pool=new pg.Pool(config);
  try{if(schema){await installGrowthSchema(pool);console.log(JSON.stringify({schemaInstalled:true}));}else console.log(JSON.stringify(await migrateGrowthState({pool,sourcePath:source!,dryRun,backupDirectory:args.includes("--backup-dir")?value("--backup-dir"):undefined}),null,2));}finally{await pool.end();}
}
main().catch(error=>{console.error(JSON.stringify({success:false,message:error?.status?error.message:"Growth Engine maintenance failed. Verify arguments, target, source and database availability.",code:error?.code||"maintenance_failed"}));process.exitCode=1;});
