// Standalone explicit worker. No Admin, Firebase, dotenv or automatic schema setup.
import pg from "pg";
import { readAnalyticsPoolOptions } from "../config/analyticsPostgresOptions";
import { monitoringRuntimeAuthorized } from "../services/aiGrowthEngine/monitoring.service";
import { runMonitoringWorkerTick } from "../services/aiGrowthEngine/monitoring.worker";
async function main(){
  if(process.env.AI_GROWTH_MONITORING_WORKER_ENABLED!=="true" || !monitoringRuntimeAuthorized())throw new Error("Explicit authorization and PostgreSQL mode required.");
  if(!process.env.ANALYTICS_PG_DATABASE)throw new Error("Explicit database target required.");
  const pool=new pg.Pool(readAnalyticsPoolOptions(process.env.ANALYTICS_PG_DATABASE));let stopping=false;
  process.on("SIGTERM",()=>{stopping=true;});process.on("SIGINT",()=>{stopping=true;});
  try{do{
    try{const r:any=await runMonitoringWorkerTick({pool});console.log(JSON.stringify({event:"seo_monitoring_tick",runKey:r.runKey||null,skipped:r.skipped||null,ok:r.ok??null}));}
    catch{console.error(JSON.stringify({event:"seo_monitoring_tick_failed",message:"Inspect durable history and database availability."}));}
    if(process.argv.includes("--once"))break;
    for(let n=0;n<30&&!stopping;n++)await new Promise(resolve=>setTimeout(resolve,1000));
  }while(!stopping);}finally{await pool.end();}
}
main().catch(()=>{console.error("SEO monitoring worker did not start. Verify explicit authorization, database mode and target.");process.exitCode=1;});
