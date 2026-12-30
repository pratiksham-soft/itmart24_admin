// A separate Admin-like process: actual persistence/domain modules, no app bootstrap.
const path=require('node:path');
const {Pool}=require('pg');
const {createHarness}=require('../helpers/aiGrowthHarness');
const config=JSON.parse(process.argv[2]);
if(config.host!=='127.0.0.1'||config.port!==55489||!/^growth_02b_\d+_\d+$/.test(config.database))throw new Error('Unsafe worker database target');
const pool=new Pool(config);
const h=createHarness({pgPool:pool,testRoot:path.resolve(__dirname,'../../../../itmart24_seo_audit/ai-growth-engine-02b/test-work'),spawn(){throw new Error('Provider spawning prohibited in database worker');}});
const api=h.load('services/aiGrowthEngine/persistence.service.ts');
process.on('message',async message=>{try{const result=await api.runSeoAnalysis(message.input);process.send({ok:true,assignmentId:result.assignment.id,reused:!!result.reused});}catch(error){process.send({ok:false,code:error.code,status:error.status});}finally{h.close();await pool.end();process.disconnect();}});
