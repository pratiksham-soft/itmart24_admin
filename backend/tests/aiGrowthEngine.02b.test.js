const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {Pool}=require('pg');const {createHarness,loadFrontend}=require('./helpers/aiGrowthHarness');
const audit=path.resolve(__dirname,'../../../itmart24_seo_audit/ai-growth-engine-02b');
const enabled=process.env.AI_GROWTH_TEST_POSTGRES==='1';let serial=0;
const target={host:'127.0.0.1',port:55489,user:'growth_test',database:'postgres',connectionTimeoutMillis:3000,max:8};
function makeHarness(pool){return createHarness({pgPool:pool,testRoot:path.join(audit,'test-work'),spawn(command,args,opts){assert.equal(command,process.execPath);assert.equal(args[0],path.resolve(__dirname,'fixtures/fakeAnalyticsMcp.js'));return cp.spawn(command,args,opts);}});}
function dbTest(name,fn){test(name,{skip:!enabled},async()=>{
  const admin=new Pool(target),database=`growth_02b_${process.pid}_${++serial}`;let pool,h;
  try{
    const location=(await admin.query('SHOW data_directory')).rows[0].data_directory.replaceAll('\\','/').toLowerCase();
    assert.equal(location,path.join(audit,'postgres-test-data').replaceAll('\\','/').toLowerCase(),'Only the dedicated test cluster may be used');
    await admin.query(`CREATE DATABASE "${database}"`);pool=new Pool({...target,database});h=makeHarness(pool);
    const db=h.load('services/aiGrowthEngine/databaseStore.ts');await db.installGrowthSchema(pool);
    const api=h.load('services/aiGrowthEngine/persistence.service.ts');
    await fn({pool,h,db,api,database,read:()=>db.withGrowthPersistence(()=>h.store.readState(),{pool,readOnly:true}),write:fn=>db.withGrowthPersistence(fn,{pool})});
  }finally{if(h)h.close();if(pool)await pool.end();await admin.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);await admin.end();}
});}
const add=({api,h},extra={})=>api.importEvidence(JSON.stringify([h.row()]),'measured.json',{sourceType:'gsc',sourceLabel:'Measured local regression',sourceIdentity:'https://itmart24.com/:web',dateRangeStart:'2026-11-30',dateRangeEnd:'2026-12-27',timezone:'America/Los_Angeles',...extra});
const runInput=id=>({includeRetainedEvidence:false,maxProducts:1,evidenceIds:[id]});
function fixture(h,scenario){const source=path.join(h.directory,'scenario.json'),credentials=path.join(h.directory,'credential-reference.json');fs.writeFileSync(source,JSON.stringify(scenario));fs.writeFileSync(credentials,'{}');h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED','true');h.setEnv('AI_GROWTH_GA4_MCP_COMMAND',process.execPath);h.setEnv('AI_GROWTH_GA4_MCP_ARGS_JSON',JSON.stringify([path.resolve(__dirname,'fixtures/fakeAnalyticsMcp.js'),path.join(h.directory,'fake-log.jsonl'),source]));h.setEnv('AI_GROWTH_GOOGLE_CREDENTIALS_PATH',credentials);}
dbTest('02B-01 actual routes import -> analysis -> revision-protected review and restart',async x=>{
  const imported=await add(x),first=await x.h.request('POST','/seo/run',{...runInput(imported.evidence.id),idempotencyKey:'route-first'});assert.equal(first.status,200);const proposal=first.body.data.proposals[0];assert.ok(proposal.validator.errors.some(e=>e.code==='unknown_baseline'));
  const reviewed=await x.h.request('POST',`/proposals/${proposal.id}/review`,{status:'approved',reviewNotes:'Review only',expectedRevision:0});assert.equal(reviewed.status,200);assert.equal(reviewed.body.data.reviewRevision,1);assert.equal(reviewed.body.data.status,'approved');
  const fresh=makeHarness(x.pool);try{const api=fresh.load('services/aiGrowthEngine/persistence.service.ts');const proposals=await api.listProposals();assert.equal(proposals[0].reviewNotes,'Review only');assert.equal(proposals[0].reviewRevision,1);const retry=await api.runSeoAnalysis({...runInput(imported.evidence.id),idempotencyKey:'route-first'});assert.equal(retry.assignment.id,first.body.data.assignment.id);assert.equal(retry.reused,true);}finally{fresh.close();}
});
dbTest('02B-02 two separate processes: identical requests produce one committed assignment',async x=>{
  const e=await add(x),input={...runInput(e.evidence.id),idempotencyKey:'same-process-request'};
  const worker=()=>new Promise((resolve,reject)=>{const p=cp.fork(path.resolve(__dirname,'fixtures/growthDatabaseWorker.js'),[JSON.stringify({...target,database:x.database})],{silent:true,windowsHide:true});let answered=false;p.once('error',reject);p.once('message',m=>{answered=true;resolve(m);});p.once('exit',code=>{if(!answered)reject(new Error('Worker exited '+code));});p.send({input});});
  const [a,b]=await Promise.all([worker(),worker()]);assert.equal(a.ok,true);assert.equal(b.ok,true);assert.equal(a.assignmentId,b.assignmentId);const restarted=await worker();assert.equal(restarted.ok,true);assert.equal(restarted.assignmentId,a.assignmentId);assert.equal(restarted.reused,true);const s=await x.read();assert.equal(s.assignments.length,1);assert.equal(s.jobs.length,1);assert.equal(s.proposals.length,1);
});
dbTest('02B-03 concurrent distinct requests supersede atomically; stable A -> retry A -> B -> retry A',async x=>{
  const e=await add(x),input=runInput(e.evidence.id),other=makeHarness(x.pool);try{
    const api=other.load('services/aiGrowthEngine/persistence.service.ts');const [a,b]=await Promise.all([x.api.runSeoAnalysis({...input,idempotencyKey:'A'}),api.runSeoAnalysis({...input,idempotencyKey:'B'})]);assert.notEqual(a.assignment.id,b.assignment.id);
    const s=await x.read();assert.equal(s.assignments.filter(a=>a.status==='completed'&&!a.supersededByAssignmentId).length,1);assert.equal(s.assignments.length,2);const current=(await x.api.listProposals());assert.equal(current.length,1);const retry=await x.api.runSeoAnalysis({...input,idempotencyKey:'A'});assert.equal(retry.assignment.id,a.assignment.id);assert.equal((await x.read()).assignments.length,2);
    await assert.rejects(x.api.runSeoAnalysis({...input,maxProducts:2,idempotencyKey:'A'}),e=>e.status===409&&e.code==='idempotency_conflict');
  }finally{other.close();}
});
dbTest('02B-04 concurrent conflicting reviews: one commits, stale/missing revisions rejected',async x=>{
  const e=await add(x),r=await x.api.runSeoAnalysis(runInput(e.evidence.id)),id=r.proposals[0].id;
  const results=await Promise.allSettled([x.api.reviewProposal(id,'approved','first',0),x.api.reviewProposal(id,'rejected','second',0)]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.find(r=>r.status==='rejected').reason.code,'review_conflict');
  await assert.rejects(x.api.reviewProposal(id,'approved','without version'),e=>e.status===428);const p=(await x.api.listProposals())[0];assert.equal(p.reviewRevision,1);
});
dbTest('02B-05 actual transaction rollback after staged SQL writes, failed receipt and same-key retry',async x=>{
  const e=await add(x),input=runInput(e.evidence.id),first=await x.api.runSeoAnalysis({...input,idempotencyKey:'previous'}),before=await x.read();let injected=false,writes=0;
  const failingPool={async connect(){const c=await x.pool.connect();return{query:async(sql,values)=>{if(sql.startsWith('INSERT INTO ai_growth_records'))writes++;if(!injected&&sql.startsWith('UPDATE ai_growth_meta')){injected=true;throw Object.assign(new Error('INJECTED_FINAL_WRITE_FAILURE'),{code:'ECONNRESET'});}return c.query(sql,values);},release:()=>c.release()};}};
  await assert.rejects(x.db.withGrowthPersistence(()=>x.h.seo.runSeoAnalysis({...input,idempotencyKey:'retryable'}),{pool:failingPool,executionKey:'retryable-final-write',operation:'seo_analysis'}),e=>e.status===503);assert.ok(injected&&writes>0);
  const after=await x.read();assert.deepEqual(after,before);assert.equal((await x.api.listProposals())[0].assignmentId,first.assignment.id);const failed=await x.pool.query("SELECT status FROM ai_growth_executions WHERE execution_key='retryable-final-write'");assert.equal(failed.rows[0].status,'failed');
  const retried=await x.api.runSeoAnalysis({...input,idempotencyKey:'retryable'});assert.equal(retried.assignment.status,'completed');assert.equal((await x.read()).assignments.length,2);
});
dbTest('02B-06 concurrent evidence import and repeated provider cache refresh do not duplicate',async x=>{
  const [a,b]=await Promise.all([add(x),add(x)]);assert.equal(a.evidence.id,b.evidence.id);assert.equal((await x.read()).evidence.length,1);
  fixture(x.h,{ga4PropertyTimezone:'Etc/GMT',ga4ReportTimezone:'Etc/GMT',ga4Rows:[{landing:new URL(x.h.product.productUrl).pathname,metrics:[2,0,0]}]});
  const input={startDate:'2026-11-30',endDate:'2026-12-27',sources:['ga4'],maxProducts:33};const first=await x.api.refreshSeoAnalytics(input),cached=await x.api.refreshSeoAnalytics(input);assert.equal(first.ok,true);assert.equal(cached.cachedCount,1);assert.equal(cached.results[0].attemptedRequestCount,0);assert.equal(first.results[0].attemptedRequestCount,2);
  const forced=await x.api.refreshSeoAnalytics({...input,forceRefresh:true});assert.equal(forced.results[0].evidenceId,first.results[0].evidenceId);const s=await x.read();assert.equal(s.evidence.length,2);assert.equal(s.analyticsCache.length,1);assert.equal(s.analyticsCache[0].queryVersion,2);assert.equal(s.analyticsStatus.ga4.lastVerifiedTimezone,'Etc/GMT');
});
dbTest('02B-07 provider lease excludes duplicates, no transaction during external work, expired owner fenced',async x=>{
  const input={range:'same'},ctx=x.h.load('services/aiGrowthEngine/storageContext.ts');let release,entered;const enteredPromise=new Promise(r=>entered=r),gate=new Promise(r=>release=r);
  const running=x.db.withGrowthProviderPersistence(input,async()=>{entered();await gate;return{ok:true};},x.pool);await enteredPromise;
  const locks=await x.pool.query("SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname=current_database() AND state='idle in transaction'");assert.equal(locks.rows[0].n,0);
  await assert.rejects(x.db.withGrowthProviderPersistence(input,async()=>{throw new Error('Must not execute duplicate provider work');},x.pool),e=>e.code==='growth_execution_in_progress');
  const key='analytics:'+x.db.growthFingerprint(input);await x.pool.query("UPDATE ai_growth_executions SET lease_until=clock_timestamp()-interval '1 second' WHERE execution_key=$1",[key]);
  const recovered=await x.db.withGrowthProviderPersistence(input,async()=>{x.h.seo.setConfig('seo_intelligence',{notes:'Recovered execution owns the final commit'});return{ok:true};},x.pool);assert.equal(recovered.ok,true);
  release();await assert.rejects(running,e=>e.code==='growth_execution_lease_lost');assert.equal((await x.read()).configs.find(c=>c.agentId==='seo_intelligence').notes,'Recovered execution owns the final commit');
});
dbTest('02B-08 explicit migration: dry run, backup, exact provenance/history, repeat and conflict recovery',async x=>{
  const json=createHarness();try{const genuine=json.add([json.row()]),a=json.run({evidenceIds:[genuine.id]});json.add([json.row({impressions:999})],{isTestFixture:true,sourceLabel:'Test fixture source'});json.run({includeTestFixtures:true});const source=json.store.readState(),sourcePath=path.join(x.h.directory,'migration-source.json');fs.writeFileSync(sourcePath,JSON.stringify(source));
    const migration=x.h.load('services/aiGrowthEngine/migration.ts'),options={pool:x.pool,sourcePath,backupDirectory:path.join(x.h.directory,'backups')};const dry=await migration.migrateGrowthState(options);assert.equal(dry.dryRun,true);assert.equal((await x.read()).assignments.length,0);
    const applied=await migration.migrateGrowthState({...options,dryRun:false});assert.ok(fs.existsSync(applied.backupPath));assert.equal(fs.readFileSync(applied.backupPath,'utf8'),fs.readFileSync(sourcePath,'utf8'));
    const persisted=await x.read();assert.deepEqual(persisted.assignments,source.assignments);assert.deepEqual(persisted.evidence,source.evidence);assert.equal((await x.api.listAssignments()).length,1);assert.equal((await x.api.listAssignments({includeTestFixtures:true})).length,2);
    const count=(await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_records')).rows[0].n;assert.equal((await migration.migrateGrowthState({...options,dryRun:false})).alreadyImported,true);assert.equal((await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_records')).rows[0].n,count);
    const changed=JSON.parse(JSON.stringify(source));changed.assignments[0].title='conflicting source';fs.writeFileSync(sourcePath,JSON.stringify(changed));await assert.rejects(migration.migrateGrowthState({...options,dryRun:false}),e=>e.code==='migration_conflict');assert.equal((await x.pool.query('SELECT count(*)::int AS n FROM ai_growth_records')).rows[0].n,count);
    fs.writeFileSync(sourcePath,'{bad');await assert.rejects(migration.migrateGrowthState({...options,dryRun:false}),e=>e.code==='migration_invalid_source');assert.equal((await x.api.listAssignments()).length,1);
  }finally{json.close();}
});
dbTest('02B-09 saved genuine GSC+GA4 migration and offline analysis preserve periods, zeros and validator',async x=>{
  const sourcePath=path.resolve(audit,'../ai-growth-engine-02a-live-02/isolated-state-final.json'),migration=x.h.load('services/aiGrowthEngine/migration.ts');await migration.migrateGrowthState({pool:x.pool,sourcePath,dryRun:false,backupDirectory:path.join(x.h.directory,'backup')});
  const s=await x.read(),ids=s.evidence.map(e=>e.id);const a=await x.api.runSeoAnalysis({includeRetainedEvidence:false,evidenceIds:ids,maxProducts:33,idempotencyKey:'offline-genuine'});assert.equal(a.assignment.status,'completed');assert.equal(a.assignment.provenanceStatus,'genuine');const image=a.opportunities.find(o=>o.productName==='Images2Layers');assert.equal(image.metrics.sessions,1);assert.equal(image.metrics.engagedSessions,0);assert.equal(image.metrics.impressions,null);assert.equal(image.reportingPeriods[0].timezone,'UTC');const csf=a.opportunities.find(o=>o.productName==='CSFaaS');assert.equal(csf.metrics.impressions,2);assert.equal(csf.reportingPeriods[0].timezone,'America/Los_Angeles');assert.ok(a.proposals.every(p=>p.validator.errors.some(e=>e.code==='unknown_baseline')));
});
dbTest('02B-10 role authorization is preserved; unavailable database fails closed without JSON files',async x=>{
  assert.equal((await x.h.request('GET','/overview',{},null)).status,401);x.h.setUser({...x.h.baseUser,role:'viewer'});assert.equal((await x.h.request('GET','/overview')).status,403);x.h.setUser({...x.h.baseUser,role:'moderator'});assert.equal((await x.h.request('POST','/seo/run',{})).status,403);
  const bad={connect:async()=>{throw new Error('ISOLATED_DATABASE_UNAVAILABLE');}},other=makeHarness(bad);try{const response=await other.request('GET','/overview');assert.equal(response.status,503);assert.equal(response.body.code,'growth_storage_unavailable');assert.equal(fs.existsSync(other.statePath),false);assert.throws(()=>other.store.readState(),e=>e.code==='growth_storage_context_required');}finally{other.close();}
});
dbTest('02B-11 database constraints enforce idempotency and relationships outside application locks',async x=>{
  const e=await add(x),r=await x.api.runSeoAnalysis({...runInput(e.evidence.id),idempotencyKey:'unique-key'});const duplicate={...r.assignment,id:'different-assignment-id'};await assert.rejects(x.pool.query("INSERT INTO ai_growth_records(entity_type,entity_id,data) VALUES('assignments',$1,$2::jsonb)",[duplicate.id,JSON.stringify(duplicate)]),e=>e.code==='23505');
  await assert.rejects(x.pool.query("INSERT INTO ai_growth_relations VALUES('jobs','missing-job','assignmentId','assignments','missing-assignment')"),e=>e.code==='23503');
});
dbTest('02B-12 database task provider configuration preserves disabled state/model and unavailable errors',async x=>{
  await x.api.setConfig('seo_intelligence',{enabled:false,model:'db-local-model'});const provider=x.h.load('services/aiProvider.service.ts');const selected=await provider.getTaskAIProviderSelection('seo_intelligence');assert.equal(selected.enabled,false);assert.equal(selected.model,'db-local-model');assert.equal(selected.source,'task_config');
});
dbTest('02B-13 database history retains activity and usage beyond JSON caps',async x=>{
  await x.write(()=>{const s=x.h.store.readState();for(let i=0;i<505;i++)s.activity.push({id:'historical-'+i,at:'2026-12-01T00:00:00Z',agentId:'system',level:'info',event:'history',message:'Preserved history'});x.h.store.writeState(s);});await x.api.setConfig('seo_intelligence',{notes:'new activity'});assert.equal((await x.read()).activity.length,506);
});
test('02B-14 frontend review submits the version of the displayed proposal',async()=>{
  const selected={id:'selected-proposal',productName:'Offline product',reviewRevision:7,unknowns:[],status:'needs_review'},calls=[];let index=0;
  const ui=loadFrontend('pages/AIGrowthEngine/AIProposalsReview.tsx',{
    react:{useEffect(){},useState(initial){const value=index++===1?selected:initial;return[value,()=>{}];}},
    '../../services/aiGrowthEngine.service':{fetchAIProposals:async()=>[selected],reviewAIProposal:async(id,payload)=>calls.push({id,payload})},
  });
  const tree=ui.default();let button;
  const visit=node=>{if(!node||typeof node!=='object')return;if(node.type==='button'&&node.props.children==='Mark Approved (review only)')button=node;for(const child of [node.props?.children].flat(Infinity))visit(child);};visit(tree);assert.ok(button);await button.props.onClick();assert.deepEqual(calls,[{id:'selected-proposal',payload:{status:'approved',reviewNotes:'',expectedRevision:7}}]);
});
test('02B-15 shared PostgreSQL configuration extraction preserves existing aliases and defaults',()=>{
  const h=createHarness();try{const options=h.load('config/analyticsPostgresOptions.ts');h.setEnv('PGHOST','127.0.0.1');h.setEnv('PGUSER','isolated');h.setEnv('PGPASSWORD','not-a-real-password');h.setEnv('PGDATABASE','isolated_database');h.setEnv('PGPORT','55489');h.setEnv('PGSSLMODE','require');const config=options.readAnalyticsPoolOptions('unused-default');assert.equal(config.host,'127.0.0.1');assert.equal(config.database,'isolated_database');assert.equal(config.port,55489);assert.equal(config.max,8);assert.equal(config.connectionTimeoutMillis,15000);assert.equal(config.query_timeout,60000);assert.deepEqual(config.ssl,{rejectUnauthorized:false});h.setEnv('ANALYTICS_PG_DATABASE','explicit_database');assert.equal(options.readAnalyticsPoolOptions('unused-default').database,'explicit_database');}finally{h.close();}
});
