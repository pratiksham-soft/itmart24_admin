import { runMonitoringCycle } from "./monitoring.service";
import type { GrowthPool } from "./databaseStore";
// Polling is only a wake-up hint; importing this module starts nothing.
export async function runMonitoringWorkerTick(options:{now?:Date;pool?:GrowthPool}={}) {
  if(process.env.AI_GROWTH_MONITORING_WORKER_ENABLED!=="true")return {skipped:"worker_disabled"};
  const result=await runMonitoringCycle(options);
  // The durable queued batch was committed with monitoring. A restarted worker
  // can drain it even when no new analytics occurrence is due.
  let aiGeneration:any;
  try{aiGeneration=await require("./generation.service").drainScheduledGeneration(options.pool);}catch(error:any){aiGeneration={blocked:error.code||"generation_unavailable"};}
  return {...result,aiGeneration};
}
