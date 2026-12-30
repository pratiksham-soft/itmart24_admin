const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process'),{Pool}=require('pg');
const {createHarness}=require('../helpers/aiGrowthHarness');const config=JSON.parse(process.argv[2]);
if(config.host!=='127.0.0.1'||config.port!==55489||!/^growth_02c_\d+_\d+$/.test(config.database))throw new Error('Unsafe worker target');
const pool=new Pool(config),fake=path.resolve(__dirname,'monitoringFakeMcp.js');
const h=createHarness({pgPool:pool,testRoot:path.resolve(__dirname,'../../../../itmart24_seo_audit/ai-growth-engine-02c/test-work'),spawn(command,args,opts){if(command!==process.execPath||args[0]!==fake)throw new Error('Only fake MCP execution allowed');return cp.spawn(command,args,opts);}});
const scenario=path.join(h.directory,'scenario.json'),credentials=path.join(h.directory,'credentials.json');fs.writeFileSync(credentials,'{}');fs.writeFileSync(scenario,JSON.stringify({delayMs:60,gscPages:[{page:h.product.productUrl,clicks:10,impressions:1000,ctr:.01,position:12}],ga4Rows:[]}));
for(const p of ['GSC','GA4']){h.setEnv(`AI_GROWTH_${p}_MCP_COMMAND`,process.execPath);h.setEnv(`AI_GROWTH_${p}_MCP_ARGS_JSON`,JSON.stringify([fake,path.join(h.directory,'log.jsonl'),scenario]));}
for(const key of ['AI_GROWTH_MONITORING_WORKER_ENABLED','AI_GROWTH_MONITORING_LIVE_AUTHORIZED','AI_GROWTH_LIVE_ANALYTICS_ENABLED'])h.setEnv(key,'true');h.setEnv('AI_GROWTH_GOOGLE_CREDENTIALS_PATH',credentials);
process.on('message',async message=>{try{const r=await h.load('services/aiGrowthEngine/monitoring.worker.ts').runMonitoringWorkerTick({pool,now:new Date(message.now)});process.send({ok:r.ok||false,skipped:r.skipped||null,runKey:r.runKey||null});}catch(e){process.send({ok:false,code:e.code});}finally{h.close();await pool.end();process.disconnect();}});
