const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {Pool}=require('pg');const {createHarness,loadFrontend}=require('./helpers/aiGrowthHarness');
const audit=path.resolve(__dirname,'../../../itmart24_seo_audit/ai-growth-engine-02c');
const cluster=path.resolve(audit,'../ai-growth-engine-02b/postgres-test-data');
const target={host:'127.0.0.1',port:55489,user:'growth_test',database:'postgres',max:8,connectionTimeoutMillis:3000};
const fake=path.resolve(__dirname,'fixtures/monitoringFakeMcp.js');let serial=0;
const before=new Date('2026-12-29T03:29:00Z'),due=new Date('2026-12-29T03:30:00Z');
function harness(pool){return createHarness({pgPool:pool,testRoot:path.join(audit,'test-work'),spawn(command,args,opts){assert.equal(command,process.execPath);assert.equal(args[0],fake);return cp.spawn(command,args,opts);}});}
function providers(h,extra={}){
 const scenario=path.join(h.directory,'scenario.json'),credentials=path.join(h.directory,'credentials.json'),log=path.join(h.directory,'requests.jsonl');
 fs.writeFileSync(credentials,'{}');fs.writeFileSync(scenario,JSON.stringify({gscPages:[{page:h.product.productUrl,clicks:10,impressions:1000,ctr:.01,position:12}],ga4PropertyTimezone:'America/New_York',ga4ReportTimezone:'America/New_York',ga4Rows:[{landing:new URL(h.product.productUrl).pathname,metrics:[100,60,.6]}],...extra}));
 for(const p of ['GSC','GA4']){h.setEnv(`AI_GROWTH_${p}_MCP_COMMAND`,process.execPath);h.setEnv(`AI_GROWTH_${p}_MCP_ARGS_JSON`,JSON.stringify([fake,log,scenario]));}
 h.setEnv('AI_GROWTH_GOOGLE_CREDENTIALS_PATH',credentials);h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED','true');h.setEnv('AI_GROWTH_MONITORING_LIVE_AUTHORIZED','true');h.setEnv('AI_GROWTH_MONITORING_WORKER_ENABLED','true');
 return {scenario,log};
}
function dbTest(name,fn){test(name,{skip:process.env.AI_GROWTH_TEST_POSTGRES!=='1'},async()=>{
 const admin=new Pool(target),database=`growth_02c_${process.pid}_${++serial}`;let pool,h;
 try{assert.equal((await admin.query('SHOW data_directory')).rows[0].data_directory.replaceAll('\\','/').toLowerCase(),cluster.replaceAll('\\','/').toLowerCase());await admin.query(`CREATE DATABASE "${database}"`);pool=new Pool({...target,database});h=harness(pool);
 const db=h.load('services/aiGrowthEngine/databaseStore.ts');await db.installGrowthSchema(pool);const api=h.load('services/aiGrowthEngine/persistence.service.ts'),m=h.load('services/aiGrowthEngine/monitoring.service.ts'),worker=h.load('services/aiGrowthEngine/monitoring.worker.ts');
 const read=()=>db.withGrowthPersistence(()=>h.store.readState(),{pool,readOnly:true});
 const save=async patch=>{const s=await m.getMonitoringStatus(pool);return m.saveMonitoringConfig({expectedRevision:s.config.revision,...patch},before,pool);};
 await fn({pool,h,db,api,m,worker,read,save,database});
 }finally{if(h)h.close();if(pool)await pool.end();await admin.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);await admin.end();}
});}
async function waitFor(fn){for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,30));}throw new Error('Bounded test wait timed out');}

dbTest('02C-01 disabled-by-default, explicit live/worker/DB gates, no implicit startup',async x=>{
 const s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.config.enabled,false);assert.equal(s.config.time,'09:00');assert.equal(s.runtimeAuthorized,false);
 assert.equal((await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due})).skipped,'worker_disabled');
 providers(x.h);assert.equal((await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due})).skipped,'disabled');
 await x.save({enabled:true});x.h.setEnv('AI_GROWTH_MONITORING_LIVE_AUTHORIZED','false');assert.equal((await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due})).skipped,'runtime_not_authorized');
 assert.equal((await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_monitoring_requests')).rows[0].n,0);
 const json=createHarness();try{providers(json);assert.equal((await json.load('services/aiGrowthEngine/monitoring.service.ts').runMonitoringCycle({now:due})).skipped,'runtime_not_authorized');}finally{json.close();}
});
dbTest('02C-02 due worker -> actual connectors -> evidence -> analysis -> strict review, separate dates/timezones',async x=>{
 const p=providers(x.h);const c=await x.save({enabled:true});assert.equal(c.nextRunAt,due.toISOString());
 assert.equal((await x.worker.runMonitoringWorkerTick({pool:x.pool,now:before})).skipped,'not_due');
 const r=await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due});assert.equal(r.ok,true,JSON.stringify(r.retrievals));assert.ok(r.assignmentId);assert.equal(r.measurements.length,2);
 const state=await x.read();assert.equal(state.assignments.length,1);assert.equal(state.assignments[0].provenanceStatus,'genuine');assert.equal(state.evidence.length,2);assert.equal(state.snapshots.length,1);
 assert.deepEqual(r.measurements.map(m=>[m.provider,m.startDate,m.endDate,m.timezone,m.coverage]),[['gsc','2026-11-29','2026-12-26','America/Los_Angeles',1],['ga4','2026-11-29','2026-12-26','America/New_York',1]]);
 const logs=fs.readFileSync(p.log,'utf8').trim().split('\n').map(JSON.parse).filter(l=>l.method==='tools/call');
 const ga=logs.find(l=>l.params.name==='run_report');assert.equal(ga.params.arguments.date_ranges[0].end_date,'2026-12-26');assert.ok(ga.params.arguments.dimension_filter.and_group.expressions.some(e=>e.filter.field_name==='streamId'));
 const proposal=state.proposals[0];assert.ok(proposal.validator.errors.some(e=>e.code==='unknown_baseline'));
 await x.api.reviewProposal(proposal.id,'approved','Review only',0);assert.equal((await x.api.listProposals())[0].status,'approved');
 const status=await x.m.getMonitoringStatus(x.pool);assert.equal(status.history[0].status,'succeeded');assert.equal(status.history[0].requestAccounting.attempted,logs.length);assert.equal(status.history[0].requestAccounting.failed,0);assert.equal(status.history[0].attemptHistory.length,1);
 assert.ok(logs.every(l=>['query_search_analytics','get_property_details','run_report'].includes(l.params.name)));assert.ok(r.comparisons.every(c=>['insufficient_evidence','missing_measurement'].includes(c.status)));
});
dbTest('02C-03 restart, one coalesced missed occurrence, stable identity, pause/resume',async x=>{
 providers(x.h);await x.save({enabled:true});const fresh=harness(x.pool);try{providers(fresh);const m=fresh.load('services/aiGrowthEngine/monitoring.service.ts');const now=new Date('2026-12-30T04:00:00Z');const r=await m.runMonitoringCycle({pool:x.pool,now});assert.equal(r.ok,true);assert.equal(r.runKey,'seo:scheduled:2026-12-30');assert.equal((await m.runMonitoringCycle({pool:x.pool,now})).skipped,'not_due');assert.equal((await x.m.getMonitoringStatus(x.pool)).history.length,1);
 await x.save({paused:true});assert.equal((await m.runMonitoringCycle({pool:x.pool,now})).skipped,'paused');await x.save({paused:false});assert.ok((await x.m.getMonitoringStatus(x.pool)).config.nextRunAt);
 }finally{fresh.close();}
});
dbTest('02C-04 two independent Node workers claim one occurrence and one provider execution',async x=>{
 await x.save({enabled:true});
 const worker=()=>new Promise((resolve,reject)=>{const p=cp.fork(path.resolve(__dirname,'fixtures/growthMonitoringWorker.js'),[JSON.stringify({...target,database:x.database})],{silent:true,windowsHide:true});let answered=false;p.once('error',reject);p.once('message',m=>{answered=true;resolve(m);});p.once('exit',code=>{if(!answered)reject(new Error('Worker exit '+code));});p.send({now:due.toISOString()});});
 const results=await Promise.all([worker(),worker()]);assert.equal(results.filter(r=>r.ok).length,1);assert.ok(results.some(r=>['execution_in_progress','not_due','already_executed'].includes(r.skipped)));assert.equal((await x.read()).assignments.length,1);assert.equal((await x.m.getMonitoringStatus(x.pool)).history.length,1);
});
dbTest('02C-05 manual/scheduled conflict, no transaction during provider calls, cache/dedupe, stable Run Now key',async x=>{
 providers(x.h,{delayMs:120});await x.save({enabled:true});const running=x.worker.runMonitoringWorkerTick({pool:x.pool,now:due});
 await waitFor(async()=>!!(await x.pool.query('SELECT 1 FROM ai_growth_monitoring_requests')).rows.length);
 const conflict=await x.m.runMonitoringCycle({pool:x.pool,manualKey:'manual-A',now:due});assert.equal(conflict.skipped,'execution_in_progress');
 assert.equal((await x.h.request('POST','/seo/run',{includeRetainedEvidence:false})).body.code,'growth_monitoring_in_progress');
 await assert.rejects(x.api.refreshSeoAnalytics({startDate:'2026-11-30',endDate:'2026-12-27',sources:['ga4']}),e=>e.code==='growth_monitoring_in_progress');
 assert.equal((await x.pool.query("SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname=current_database() AND state='idle in transaction'")).rows[0].n,0);
 await running;const second=await x.m.runMonitoringCycle({pool:x.pool,manualKey:'manual-A',now:due});assert.equal(second.ok,true);assert.ok(second.retrievals.every(r=>r.cachedCount===1));
 const repeat=await x.m.runMonitoringCycle({pool:x.pool,manualKey:'manual-A',now:due});assert.equal(repeat.skipped,'already_executed');assert.equal((await x.read()).evidence.length,2);
 await x.save({windowDays:14});await assert.rejects(x.m.runMonitoringCycle({pool:x.pool,manualKey:'manual-A',now:due}),e=>e.code==='monitoring_idempotency_conflict');
});
dbTest('02C-06 partial provider failure preserves last successful actionable results, bounded retry and exact accounting',async x=>{
 providers(x.h);await x.save({enabled:true});await x.m.runMonitoringCycle({pool:x.pool,now:due});const beforeState=await x.read();
 providers(x.h,{ga4Error:{code:503,message:'deterministic fixture provider failure'}});await x.pool.query("UPDATE ai_growth_records SET data=jsonb_set(data,'{expiresAt}','\"2000-01-01T00:00:00Z\"') WHERE entity_type='analyticsCache'");
 const now=new Date('2026-12-30T03:30:00Z'),r=await x.m.runMonitoringCycle({pool:x.pool,now});assert.equal(r.ok,false);assert.equal(r.assignmentId,null);assert.ok(r.comparisons.some(c=>c.provider==='ga4'&&c.status==='provider_failure'));
 assert.deepEqual((await x.read()).assignments,beforeState.assignments);let s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.history[0].status,'retry_wait');assert.equal(s.history[0].result.outcome,'partial');
 assert.equal((await x.m.runMonitoringCycle({pool:x.pool,now})).skipped,'not_due');
 const retried=await x.m.runMonitoringCycle({pool:x.pool,now:new Date(now.getTime()+30*60000)});assert.equal(retried.ok,false);s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.history[0].attempts,2);assert.equal(s.history[0].status,'partial');assert.equal(s.history[0].attemptHistory.length,2);
 assert.equal((await x.m.runMonitoringCycle({pool:x.pool,now:new Date(now.getTime()+60*60000)})).skipped,'not_due');assert.ok(s.history[0].requestAccounting.failed>=1);assert.deepEqual((await x.read()).assignments,beforeState.assignments);
});
dbTest('02C-07 dispatch budgets block before MCP, metadata counts, daily limits survive restart',async x=>{
 const files=providers(x.h);await x.save({providers:['ga4'],perRunLimits:{gsc:13,ga4:1},dailyLimits:{gsc:26,ga4:1},maxAttempts:1});
 const r=await x.m.runMonitoringCycle({pool:x.pool,now:due,manualKey:'limited'});assert.equal(r.ok,false);assert.equal(r.retrievals[0].results[0].attemptedRequestCount,1);assert.equal(r.retrievals[0].results[0].successfulRequestCount,1);assert.equal(r.retrievals[0].results[0].code,'monitoring_budget_exhausted');assert.equal((await x.read()).evidence.length,0);
 const calls=()=>fs.readFileSync(files.log,'utf8').split('\n').filter(Boolean).map(JSON.parse).filter(r=>r.method==='tools/call');assert.equal(calls().length,1);
 const fresh=harness(x.pool);try{providers(fresh);const r=await fresh.load('services/aiGrowthEngine/monitoring.service.ts').runMonitoringCycle({pool:x.pool,now:due,manualKey:'limited-B'});assert.equal(r.retrievals[0].results[0].attemptedRequestCount,0);}finally{fresh.close();}
 assert.equal((await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_monitoring_requests')).rows[0].n,1);
});
dbTest('02C-08 transient final SQL failure rolls back evidence/results/supersession; one receipt and recovery',async x=>{
 providers(x.h);await x.save({providers:['gsc','ga4'],perRunLimits:{gsc:13,ga4:6},dailyLimits:{gsc:26,ga4:12}});const r=await x.m.runMonitoringCycle({pool:x.pool,now:due,manualKey:'previous'});const previous=await x.read();
 let fail=true,armed=false,writes=0;const failing={async connect(){const c=await x.pool.connect();return {release:()=>c.release(),query(sql,values){if(sql.startsWith('UPDATE ai_growth_monitoring_runs SET status=$3'))armed=true;if(armed&&sql.startsWith('INSERT INTO ai_growth_records'))writes++;if(fail&&armed&&sql.startsWith('UPDATE ai_growth_meta')){fail=false;throw Object.assign(new Error('TRANSIENT_FINAL_SQL_FAILURE'),{code:'ECONNRESET'});}return c.query(sql,values);}};}};
 await assert.rejects(x.m.runMonitoringCycle({pool:failing,now:due,manualKey:'recover'}),e=>e.status===503);assert.ok(writes>0);assert.deepEqual((await x.read()).assignments,previous.assignments);assert.equal((await x.api.listProposals())[0].assignmentId,r.assignmentId);
 let s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.history.find(r=>r.occurrence_key==='seo:manual:recover').status,'retry_wait');
 const retry=await x.m.runMonitoringCycle({pool:x.pool,now:new Date(due.getTime()+30*60000),manualKey:'recover'});assert.equal(retry.ok,true);assert.equal((await x.read()).assignments.length,2);s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.history.find(r=>r.occurrence_key==='seo:manual:recover').attemptHistory.length,2);
});
dbTest('02C-09 expired/replaced worker fenced; newer successful result survives stale completion',async x=>{
 providers(x.h,{delayMs:250});await x.save({providers:['ga4'],maxAttempts:1});
 const old=x.m.runMonitoringCycle({pool:x.pool,now:due,manualKey:'old'});const settled=old.then(v=>({value:v}),error=>({error}));
 await waitFor(async()=>!!(await x.pool.query('SELECT 1 FROM ai_growth_monitoring_requests')).rows.length);
 await x.pool.query("UPDATE ai_growth_monitoring_runs SET lease_until=clock_timestamp()-interval '1 second' WHERE status='running'");await x.pool.query("UPDATE ai_growth_executions SET lease_until=clock_timestamp()-interval '1 second' WHERE status='running'");
 const fresh=harness(x.pool);try{providers(fresh);const newer=await fresh.load('services/aiGrowthEngine/monitoring.service.ts').runMonitoringCycle({pool:x.pool,now:due,manualKey:'new'});assert.equal(newer.ok,true);const stale=await settled;assert.ok(stale.error);assert.equal((await x.read()).assignments.length,1);assert.equal((await x.read()).assignments[0].id,newer.assignmentId);const history=(await x.m.getMonitoringStatus(x.pool)).history;assert.equal(history.find(r=>r.occurrence_key==='seo:manual:new').status,'succeeded');assert.equal(history.find(r=>r.occurrence_key==='seo:manual:old').status,'failed');}finally{fresh.close();}
});
dbTest('02C-10 actual routes authorization, config revision/validation, database unavailable, no JSON fallback',async x=>{
 assert.equal((await x.h.request('GET','/monitoring',{},null)).status,401);x.h.setUser({...x.h.baseUser,role:'viewer'});assert.equal((await x.h.request('GET','/monitoring')).status,403);x.h.setUser({...x.h.baseUser,role:'moderator'});assert.equal((await x.h.request('PUT','/monitoring',{})).status,403);assert.equal((await x.h.request('POST','/monitoring/run',{idempotencyKey:'a'})).status,403);
 x.h.setUser({...x.h.baseUser,role:'editor'});assert.equal((await x.h.request('GET','/monitoring')).status,200);assert.equal((await x.h.request('PUT','/monitoring',{expectedRevision:0,timezone:'not/a/zone'})).status,400);assert.equal((await x.h.request('PUT','/monitoring',{expectedRevision:9})).status,409);assert.equal((await x.h.request('POST','/monitoring/run',{idempotencyKey:'a',command:'malicious'})).status,409);
 const bad=harness({connect:async()=>{throw new Error('ISOLATED_DB_DOWN');}});try{assert.equal((await bad.request('GET','/monitoring')).status,503);assert.equal(fs.existsSync(bad.statePath),false);}finally{bad.close();}
});
dbTest('02C-11 empty provider rows remain missing and retain prior current results; fixture evidence excluded',async x=>{
 providers(x.h);await x.save({providers:['ga4']});await x.m.runMonitoringCycle({pool:x.pool,now:due,manualKey:'good'});const previous=await x.read();
 await x.api.importEvidence(JSON.stringify([x.h.row({impressions:999999})]),'fixture.json',{sourceType:'gsc',sourceLabel:'TEST FIXTURE',isTestFixture:true,dateRangeStart:'2026-11-30',dateRangeEnd:'2026-12-27',timezone:'America/Los_Angeles'});
 providers(x.h,{ga4Rows:[]});const r=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-12-30T03:30:00Z'),manualKey:'empty'});assert.equal(r.ok,true);assert.equal(r.assignmentId,null);assert.equal(r.measurements[0].coverage,0);assert.equal(r.measurements[0].pages[0].metrics.sessions,null);assert.ok(r.comparisons.filter(c=>c.metric!=='evidence_coverage').every(c=>c.status==='missing_measurement'));assert.deepEqual((await x.read()).assignments,previous.assignments);
});

test('02C-12 calendar dates, weekly cadence and DST wall times are deterministic',()=>{const h=createHarness();try{const t=h.load('services/aiGrowthEngine/monitoring.time.ts'),c=h.load('services/aiGrowthEngine/monitoring.types.ts').DEFAULT_MONITORING;
 assert.equal(t.scheduledInstant(c,before,'next').toISOString(),due.toISOString());assert.equal(t.wallInstant('2026-03-08','02:30','America/New_York').toISOString(),'2026-03-08T07:00:00.000Z');assert.equal(t.wallInstant('2026-11-01','01:30','America/New_York').toISOString(),'2026-11-01T05:30:00.000Z');assert.equal(t.scheduledInstant({...c,frequency:'weekly',weekday:1},due,'next').toISOString(),'2027-01-04T03:30:00.000Z');assert.deepEqual(t.reportingWindow(new Date('2026-12-30T01:00:00Z'),'America/Los_Angeles',28,2),{startDate:'2026-11-30',endDate:'2026-12-27'});
 }finally{h.close();}});
test('02C-13 changes require disjoint source/scope/timezone/definition compatibility and sufficient per-metric evidence',()=>{const h=createHarness();try{const m=h.load('services/aiGrowthEngine/monitoring.comparison.ts'),c=h.load('services/aiGrowthEngine/monitoring.types.ts').DEFAULT_MONITORING;
 const baseline={provider:'gsc',sourceIdentity:'property:web',timezone:'America/Los_Angeles',cohortFingerprint:'cohort',queryVersion:1,grain:'page_window',metricDefinitionVersion:1,startDate:'2026-11-01',endDate:'2026-11-28',status:'success',coverage:1,cohortSize:33,evidenceId:'old',pages:[{productKey:'p',metrics:{impressions:1000,clicks:100,ctr:.1,position:12}}]};
 const current={...baseline,startDate:'2026-11-29',endDate:'2026-12-26',evidenceId:'new',pages:[{productKey:'p',metrics:{impressions:1500,clicks:60,ctr:.04,position:9}}]};
 const compare=v=>m.compareMonitoring([v],[{result:{measurements:[baseline]}}],c);const r=compare(current);assert.equal(r.find(c=>c.metric==='impressions').status,'improved');assert.equal(r.find(c=>c.metric==='clicks').status,'declined');assert.equal(r.find(c=>c.metric==='position').status,'improved');assert.equal(r.find(c=>c.metric==='ctr').unit,'fraction');
 for(const change of [{startDate:'2026-11-20',endDate:'2026-12-17'},{timezone:'UTC'},{sourceIdentity:'other'},{queryVersion:2},{cohortFingerprint:'other'},{grain:'page_day'},{metricDefinitionVersion:2}])assert.ok(compare({...current,...change}).every(c=>c.status==='insufficient_evidence'));
 assert.equal(compare({...current,pages:[{productKey:'p',metrics:{impressions:1,clicks:0,ctr:0,position:2}}]})[0].status,'insufficient_evidence');assert.equal(compare({...current,pages:[{productKey:'p',metrics:{impressions:null,clicks:0,ctr:null,position:null}}]})[0].status,'missing_measurement');assert.equal(compare({...current,status:'error'})[0].status,'provider_failure');
 const ga={...baseline,provider:'ga4',sourceIdentity:'property:stream:host:channel',pages:[{productKey:'p',metrics:{sessions:100,engagedSessions:60,engagementRate:.6}}]};const gaNow={...ga,startDate:current.startDate,endDate:current.endDate,pages:[{productKey:'p',metrics:{sessions:150,engagedSessions:100,engagementRate:2/3}}]};assert.ok(m.compareMonitoring([gaNow],[{result:{measurements:[ga]}}],c).filter(c=>c.metric!=='evidence_coverage').every(c=>c.status==='improved'));
 }finally{h.close();}});
test('02C-14 actual frontend monitoring save/run handlers and persisted status rendering',async()=>{
 const c={revision:4,enabled:false,paused:false,frequency:'daily',weekday:1,time:'09:00',timezone:'Asia/Kolkata',windowDays:28,providers:['gsc','ga4'],delays:{gsc:2,ga4:2},perRunLimits:{gsc:13,ga4:3},dailyLimits:{gsc:26,ga4:6},maxAttempts:2,retryMinutes:30,thresholds:{impressions:100}};let i=0,saved,ran,completed=false;
 const status={config:c,runtimeAuthorized:true,history:[{occurrence_key:'actual',status:'retry_wait',attempts:1,error_code:'provider_retrieval_failed',requestAccounting:{attempted:2,successful:1,failed:1},result:{measurements:[],comparisons:[],recommendations:[]}}]};
 const Page=loadFrontend('pages/AIGrowthEngine/SeoMonitoringPanel.tsx',{react:{useEffect(){},useRef(){return{current:'stable-ui-key'};},useState(value){return [i++===0?status:i===2?c:value,()=>{}];}},'../../services/aiGrowthEngine.service':{fetchSeoMonitoring:async()=>status,saveSeoMonitoring:async p=>{saved=p;},runSeoMonitoring:async key=>{ran=key;return{ok:true};}}}).default;
 const tree=Page({onCompleted(){completed=true;}}),nodes=[];function walk(n){if(!n||typeof n!=='object')return;nodes.push(n);for(const c of [].concat(n.props?.children||[]))walk(c);}walk(tree);
 await nodes.find(n=>n.type==='button'&&n.props.children==='Save monitoring').props.onClick();assert.equal(saved.expectedRevision,4);await nodes.find(n=>n.type==='button'&&n.props.children==='Run Now').props.onClick();assert.equal(ran,'stable-ui-key');assert.equal(completed,true);assert.ok(JSON.stringify(tree).includes('provider_retrieval_failed'));
});
dbTest('02C-15 authoritative GA4 date recalculation at UTC boundary; zero, low volume and incomplete retrieval remain conservative',async x=>{
 providers(x.h,{gscPages:[{page:x.h.product.productUrl,clicks:0,impressions:10,ctr:0,position:12}]});await x.save({enabled:true,delays:{gsc:3,ga4:2}});
 const r=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-12-30T01:00:00Z'),manualKey:'boundary'});assert.equal(r.ok,true);
 const gsc=r.measurements.find(m=>m.provider==='gsc'),ga4=r.measurements.find(m=>m.provider==='ga4');assert.equal(gsc.endDate,'2026-12-26');assert.equal(ga4.endDate,'2026-12-27');assert.equal(ga4.timezone,'America/New_York');
 const state=await x.read();assert.equal(state.opportunities.find(o=>o.productKey===x.h.product.productKey).opportunityType,'measurement_gap');assert.equal(state.opportunities[0].metrics.clicks,0);assert.equal(r.recommendations.length,0);assert.equal(state.proposals.length,0);
 providers(x.h,{gscTruncated:true});const incomplete=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-12-30T12:00:00Z'),manualKey:'incomplete'});assert.equal(incomplete.ok,false);assert.equal(incomplete.assignmentId,null);assert.equal(incomplete.measurements.find(m=>m.provider==='gsc').complete,false);assert.deepEqual((await x.read()).assignments,state.assignments);
});
dbTest('02C-16 actual monitoring history comparison selects disjoint observations, not yesterday rolling overlap',async x=>{
 providers(x.h);await x.save({providers:['gsc']});const baseline=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-11-30T12:00:00Z'),manualKey:'baseline'});assert.equal(baseline.ok,true);
 providers(x.h,{gscPages:[{page:x.h.product.productUrl,clicks:20,impressions:1500,ctr:20/1500,position:9}]});const current=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-12-29T12:00:00Z'),manualKey:'current'});assert.equal(current.ok,true);const c=current.comparisons.find(c=>c.productKey===x.h.product.productKey&&c.metric==='impressions');assert.equal(c.status,'improved');assert.equal(c.previous,1000);assert.equal(c.value,1500);assert.ok(c.baselinePeriod.end<c.currentPeriod.start);
 const overlap=await x.m.runMonitoringCycle({pool:x.pool,now:new Date('2026-12-30T12:00:00Z'),manualKey:'overlap'});assert.equal(overlap.ok,true);const o=overlap.comparisons.find(c=>c.productKey===x.h.product.productKey&&c.metric==='impressions');assert.equal(o.previous,1000,'Older disjoint baseline chosen instead of yesterday');assert.equal((await x.read()).assignments.filter(a=>!a.supersededByAssignmentId&&a.status==='completed').length,1);
});
dbTest('02C-17 disable during a provider call stops subsequent dispatch and fences result commit',async x=>{
 providers(x.h,{delayMs:250});await x.save({enabled:true});const pending=x.worker.runMonitoringWorkerTick({pool:x.pool,now:due}),settled=pending.then(value=>({value}),error=>({error}));
 await waitFor(async()=>!!(await x.pool.query('SELECT 1 FROM ai_growth_monitoring_requests')).rows.length);await x.save({paused:true});const r=await settled;assert.ok(r.error);assert.equal((await x.read()).assignments.length,0);const counts=(await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_monitoring_requests')).rows[0].n;assert.equal(counts,1);assert.equal((await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due})).skipped,'paused');
});
dbTest('02C-18 failed GA4 report recovers within budget and retry delay, retaining attempt history',async x=>{
 providers(x.h,{ga4Error:{code:503,message:'temporary fixture failure'}});await x.save({enabled:true,providers:['ga4']});
 const first=await x.worker.runMonitoringWorkerTick({pool:x.pool,now:due});assert.equal(first.ok,false);assert.equal(first.retrievals[0].results[0].attemptedRequestCount,2);
 providers(x.h);const retry=await x.worker.runMonitoringWorkerTick({pool:x.pool,now:new Date(due.getTime()+30*60000)});assert.equal(retry.ok,true);assert.ok(retry.assignmentId);const s=await x.m.getMonitoringStatus(x.pool);assert.equal(s.history.length,1);assert.equal(s.history[0].status,'succeeded');assert.equal(s.history[0].attemptHistory[0].outcome,'failed');assert.equal(s.history[0].attemptHistory[1].outcome,'succeeded');assert.deepEqual(s.history[0].requestAccounting,{attempted:4,successful:3,failed:1,uncertain:0});
});
