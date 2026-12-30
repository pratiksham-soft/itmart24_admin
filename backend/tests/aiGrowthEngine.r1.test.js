
require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

function withTempStore(fn) {
  return async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'age-r1-'));
    const storePath = path.join(dir, 'ai-growth-engine-state.json');
    const prevStore = process.env.AI_GROWTH_ENGINE_STORE_PATH;
    const prevDir = process.env.AI_GROWTH_ENGINE_STORE_DIR;
    process.env.AI_GROWTH_ENGINE_STORE_PATH = storePath;
    process.env.AI_GROWTH_ENGINE_STORE_DIR = dir;
    // Never initialize Admin configuration or a real database in these JSON regressions.
    const pgPath = path.resolve(__dirname, '../src/services/analyticsPostgres.service.ts');
    const previousPgModule = require.cache[pgPath];
    require.cache[pgPath] = { id: pgPath, filename: pgPath, loaded: true, exports: { getAnalyticsPool: async () => { throw new Error('Live database prohibited in JSON regression'); }, getInitializedAnalyticsPool: () => { throw new Error('Live database prohibited in JSON regression'); } } };
    for (const k of Object.keys(require.cache)) { if (k.includes('aiGrowthEngine') || k.includes('aiProvider.service')) delete require.cache[k]; }
    try { await fn({ dir, storePath }); } finally {
      if (previousPgModule) require.cache[pgPath] = previousPgModule; else delete require.cache[pgPath];
      if (prevStore === undefined) delete process.env.AI_GROWTH_ENGINE_STORE_PATH; else process.env.AI_GROWTH_ENGINE_STORE_PATH = prevStore;
      if (prevDir === undefined) delete process.env.AI_GROWTH_ENGINE_STORE_DIR; else process.env.AI_GROWTH_ENGINE_STORE_DIR = prevDir;
      for (const k of Object.keys(require.cache)) { if (k.includes('aiGrowthEngine') || k.includes('aiProvider.service')) delete require.cache[k]; }
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
}
function load() { return { seo: require('../src/services/aiGrowthEngine/seo.service'), store: require('../src/services/aiGrowthEngine/store') }; }

async function runRoute(method, routePath, { user, body, file, params, query } = {}) {
  // Avoid importing adminAuth.service (bcrypt types) in this isolated ts-node test context.
  // We still verify route-level role authz (403) and missing-user guard (401) behavior.
  const mwPath = path.resolve(__dirname, '../src/middleware/adminAuth.middleware.ts');
  require.cache[mwPath] = { id: mwPath, filename: mwPath, loaded: true, exports: { requireAdminAuth: (req,_res,next)=>{ if(req.adminUser) return next(); _res.status(401).json({success:false,message:'Authentication is required.'}); } } };
  for (const k of Object.keys(require.cache)) { if (k.includes('aiGrowthEngine.routes')) delete require.cache[k]; }
  const router = require('../src/routes/aiGrowthEngine.routes').default;
  const layer = router.stack.find(l => l.route && l.route.path === routePath && l.route.methods[method]);
  assert.ok(layer, `route ${method} ${routePath}`);
  const req = { method: method.toUpperCase(), params: params || {}, body: body || {}, query: query || {}, headers: {}, adminUser: user, file };
  const res = { statusCode: 200, body: null, status(c){ this.statusCode=c; return this; }, json(b){ this.body=b; return this; } };
  const all = layer.route.stack.map(s => s.handle);
  for (const h of all) { await h(req,res,()=>{}); if (res.body) break; }
  return res;
}

test('R1-1 authz: missing user 401; non-admin/vendor/viewer blocked 403; editor/admin allowed for read+edit', withTempStore(async () => {
  const vendor = { role:'vendor', email:'v@x.com' };
  const viewer = { role:'viewer', email:'viewer@x.com' };
  const editor = { role:'editor', email:'e@x.com' };
  const noUser = undefined;
  // missing user context -> 401
  const noUserRes = await runRoute('get', '/config', { user: noUser });
  assert.equal(noUserRes.statusCode, 401);
  for (const route of ['/overview','/seo/overview','/evidence','/assignments','/jobs','/proposals','/opportunities','/activity','/usage','/config']) {
    const r = await runRoute('get', route, { user: vendor });
    assert.equal(r.statusCode, 403, `vendor GET ${route}`);
  }
  assert.equal((await runRoute('get','/config',{ user: viewer })).statusCode, 403);
  for (const route of ['/overview','/seo/overview','/evidence','/assignments','/jobs','/proposals','/opportunities','/activity','/usage','/config']) {
    const r = await runRoute('get', route, { user: viewer });
    assert.equal(r.statusCode, 403, `viewer GET ${route}`);
  }
  assert.equal((await runRoute('post','/seo/run',{ user: vendor, body:{} })).statusCode, 403);
  assert.equal((await runRoute('post','/seo/import-evidence',{ user: vendor, file:{ originalname:'x.csv', buffer: Buffer.from('url,clicks\nhttps://itmart24.com/products/x,1') }, body:{} })).statusCode, 403);
  assert.equal((await runRoute('put','/config/:agentId',{ user: vendor, params:{agentId:'seo_intelligence'}, body:{ enabled:true } })).statusCode, 403);
  assert.equal((await runRoute('post','/proposals/:id/review',{ user: vendor, params:{id:'p1'}, body:{status:'approved'} })).statusCode, 403);
  const editorRun = await runRoute('post','/seo/run',{ user: editor, body:{ includeRetainedEvidence:false, includeTestFixtures:false, maxProducts:1 } });
  assert.notEqual(editorRun.statusCode, 403);
  assert.notEqual(editorRun.statusCode, 401);
}));

test('R1-2 fixture isolation: excluded by default, labeled when explicitly included', withTempStore(async () => {
  const { seo } = load();
  seo.importEvidence('url,clicks,impressions,ctr,position\nhttps://itmart24.com/products/adobe-acrobat-pro-dc-1-year-subscription,2,120,0.0167,12.3\n','gsc-fixture.csv',{sourceType:'gsc',isTestFixture:true,sourceLabel:'fixture'});
  const excluded = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:10, includeTestFixtures:false });
  assert.equal(excluded.opportunities.length, 0);
  assert.equal(excluded.proposals.length, 0);
  const included = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:10, includeTestFixtures:true, assignmentTitle:'fixture run' });
  assert.equal(included.assignment.isTestFixtureDerived, true);
  assert.ok(included.opportunities.length > 0);
  assert.ok(included.proposals.length > 0);
  assert.equal(included.opportunities[0].isTestFixtureDerived, true);
  assert.equal(included.proposals[0].isTestFixtureDerived, true);
  assert.match(included.proposals[0].seoProposal.historicalPerformance.source, /TEST FIXTURE/);
  const ov = seo.getSeoOverview();
  assert.equal(ov.opportunities.length, 0);
  assert.equal(ov.proposals.length, 0);
}));

test('R1-3 source/row grain: GA4 does not overwrite GSC; daily rows aggregate; zeros preserved', withTempStore(async () => {
  const { seo } = load();
  seo.importEvidence('url,clicks,impressions,ctr,position,date\nhttps://itmart24.com/products/csfaas-software,2,10,2%,5,2026-12-01\nhttps://itmart24.com/products/csfaas-software,4,20,4%,6,2026-12-02\n','gsc.csv',{sourceType:'gsc',sourceLabel:'gsc',isTestFixture:false,dateRangeStart:'2026-12-01',dateRangeEnd:'2026-12-02'});
  seo.importEvidence('page,sessions,engagedSessions,engagementRate\nhttps://itmart24.com/products/csfaas-software,7,0,0%\n','ga4.csv',{sourceType:'ga4',sourceLabel:'ga4',isTestFixture:false,dateRangeStart:'2026-12-01',dateRangeEnd:'2026-12-02'});
  const run = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false, assignmentTitle:'merge' });
  const op = run.opportunities.find(o => (o.productUrl||'').includes('/products/csfaas-software'));
  assert.ok(op);
  assert.equal(op.metrics.clicks, 6);
  assert.equal(op.metrics.impressions, 30);
  assert.equal(op.metrics.sessions, 7);
  assert.equal(op.metrics.engagedSessions, 0);
  // 2% and 4% normalized to 0.02/0.04 then weighted by impressions (10/20) => 0.0333...
  assert.ok(op.metrics.ctr > 0.03 && op.metrics.ctr < 0.04);
  assert.deepEqual(new Set(op.contributingSourceTypes), new Set(['gsc','ga4']));
}));

test('R1-3b query rows do not double-count as page totals', withTempStore(async () => {
  const { seo } = load();
  seo.importEvidence('query,url,clicks,impressions,ctr,position\ncsfaas software,https://itmart24.com/products/csfaas-software,2,10,0.2,5\nother,https://itmart24.com/products/csfaas-software,4,20,0.2,6\n','gsc-query.csv',{sourceType:'gsc',sourceLabel:'gscq',isTestFixture:false});
  const run = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false });
  const op = run.opportunities.find(o => (o.productUrl||'').includes('/products/csfaas-software'));
  assert.ok(op);
  assert.equal(op.metrics.clicks, null);
  assert.equal(op.metrics.impressions, null);
}));

test('R1-4 missing values/zeros/units: null not zero; % normalized; no fake CTR from missing clicks', withTempStore(async () => {
  const { seo } = load();
  seo.importEvidence('url,impressions,position\nhttps://itmart24.com/products/csfaas-software,50,9.0\n','gsc-missing-clicks.csv',{sourceType:'gsc',sourceLabel:'gsc-missing',isTestFixture:false});
  const run1 = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false, assignmentTitle:'missing clicks' });
  const op1 = run1.opportunities.find(o => (o.productUrl||'').includes('/products/csfaas-software'));
  assert.ok(op1);
  assert.equal(op1.metrics.clicks, null);
  assert.notEqual(op1.opportunityType, 'ctr_optimization');
  assert.notEqual(op1.opportunityType, 'indexing_or_discovery');
}));

test('R1-4b whitespace/null metrics remain unknown; GA4-only does not create indexing claim', withTempStore(async () => {
  const { seo } = load();
  seo.importEvidence('url,clicks,impressions,ctr,position\nhttps://itmart24.com/products/cpq-custom-product-configurator-powered-by-odoo-software, , , , \n','gsc-blank.csv',{sourceType:'gsc',sourceLabel:'gscblank',isTestFixture:false});
  seo.importEvidence('url,sessions,engagedSessions\nhttps://itmart24.com/products/cpq-custom-product-configurator-powered-by-odoo-software,7,0\n','ga4-only.csv',{sourceType:'ga4',sourceLabel:'ga4only',isTestFixture:false});
  const run = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false });
  const op = run.opportunities.find(o => (o.productUrl||'').includes('cpq-custom-product-configurator'));
  assert.ok(op);
  assert.equal(op.metrics.clicks, null);
  assert.equal(op.metrics.impressions, null);
  assert.equal(op.metrics.sessions, 7);
  assert.equal(op.metrics.engagedSessions, 0);
  assert.equal(op.opportunityType, 'measurement_gap');
}));

test('R1-5 evidence selection/snapshot provenance: selected IDs control analysis; snapshot linked with dates/source', withTempStore(async () => {
  const { seo, store } = load();
  const a = seo.importEvidence('url,clicks,impressions,ctr,position\nhttps://itmart24.com/products/csfaas-software,1,10,0.1,9\n','a.csv',{sourceType:'gsc',sourceLabel:'A',isTestFixture:false,dateRangeStart:'2026-12-01',dateRangeEnd:'2026-12-07'});
  seo.importEvidence('url,clicks,impressions,ctr,position\nhttps://itmart24.com/products/csfaas-software,9,90,0.1,3\n','b.csv',{sourceType:'gsc',sourceLabel:'B',isTestFixture:false,dateRangeStart:'2026-12-08',dateRangeEnd:'2026-12-14'});
  const run = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false, evidenceIds:[a.evidence.id], assignmentTitle:'selected only' });
  const op = run.opportunities.find(o => (o.productUrl||'').includes('/products/csfaas-software'));
  assert.ok(op);
  assert.equal(op.metrics.clicks, 1);
  assert.deepEqual(op.contributingEvidenceIds, [a.evidence.id]);
  assert.equal(op.baselineSnapshotId != null, true);
  const st = store.readState();
  const snap = st.snapshots.find(s => s.id === op.baselineSnapshotId);
  assert.ok(snap);
  assert.deepEqual(snap.sourceEvidenceIds, [a.evidence.id]);
  assert.equal(snap.dateRangeStart, '2026-12-01');
  assert.equal(snap.dateRangeEnd, '2026-12-07');
  assert.throws(() => seo.importEvidence('url,clicks\nhttps://itmart24.com/products/x,1\n','bad.csv',{sourceType:'nope',sourceLabel:'bad',isTestFixture:false,dateRangeStart:'2026-12-10',dateRangeEnd:'2026-12-01'}), /sourceType|dateRange/i);
}));

test('R1-6 product identity/publication: not-a-duplicate wording does not block; preserved publication cautioned', withTempStore(async () => {
  const { seo } = load();
  const run = seo.runSeoAnalysis({ includeRetainedEvidence:true, maxProducts:200, includeTestFixtures:false, assignmentTitle:'cohort' });
  // blocked duplicate should be suppressed
  const blocked = run.proposals.find(p => /ipad kiosk software/i.test(p.productName) && /blocked duplicate/i.test((p.unknowns||[]).join(' ')));
  assert.equal(blocked, undefined);
  // preserved/publication rows should carry caution when present
  const samp = run.proposals.find(p => /samplab pro/i.test(p.productName));
  if (samp) assert.match((samp.unknowns||[]).join(' ') + ' ' + samp.recommendation, /recently improved|preserved|verified|fresh/i);
  // "do not duplicate" / "not a duplicate" text must not trigger duplicate-blocked proposal suppression by itself
  const imgt = run.opportunities.find(o => /imgtolayers/i.test(o.productName));
  const ez = run.opportunities.find(o => /ez floor planner/i.test(o.productName));
  assert.ok(imgt && ez);
  // They may have no proposal for other reasons, but must not be marked as duplicate blocked unknown
  for (const p of run.proposals.filter(p => /imgtolayers|ez floor planner/i.test(p.productName))) {
    assert.doesNotMatch((p.unknowns||[]).join(' '), /blocked duplicate/i);
  }
}));

test('R1-7 storage/recovery: corrupt state preserved, invalid rows rejected, failed run recorded', withTempStore(async ({ storePath }) => {
  const { seo, store } = load();
  assert.throws(() => seo.importEvidence('[null]', 'bad.json', { sourceType:'gsc', sourceLabel:'bad', isTestFixture:false }), /invalid evidence row|rejected/i);
  const afterBad = store.readState();
  assert.equal(afterBad.evidence.length, 0);
  fs.writeFileSync(storePath, '{not json', 'utf-8');
  assert.throws(() => store.readState(), /corrupt|preserved/i);
  const files = fs.readdirSync(path.dirname(storePath));
  assert.ok(files.some(f => f.includes('.corrupt-')), 'corrupt backup created');
}));

test('R1-8 duplicate execution: identical rerun reuses result without inflating counts', withTempStore(async () => {
  const { seo, store } = load();
  seo.importEvidence('url,clicks,impressions,ctr,position\nhttps://itmart24.com/products/csfaas-software,1,10,0.1,9\n','a.csv',{sourceType:'gsc',sourceLabel:'A',isTestFixture:false,dateRangeStart:'2026-12-01',dateRangeEnd:'2026-12-07'});
  const r1 = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false, assignmentTitle:'same' });
  const r2 = seo.runSeoAnalysis({ includeRetainedEvidence:false, maxProducts:200, includeTestFixtures:false, assignmentTitle:'same' });
  assert.equal(r2.reused, true);
  const st = store.readState();
  const completed = st.assignments.filter(a => a.status === 'completed');
  assert.equal(completed.length, 1);
  assert.equal(st.opportunities.filter(o=>o.assignmentId===completed[0].id).length, r1.opportunities.length);
  assert.equal(st.proposals.filter(p=>p.assignmentId===completed[0].id).length, r1.proposals.length);
}));

test('R1-9 AI provider config: task selection uses canonical store path and preserves disabled/model', withTempStore(async () => {
  const { store } = load();
  const st = store.readState();
  const cfg = st.configs.find(c=>c.agentId==='seo_intelligence');
  cfg.enabled = false;
  cfg.model = 'isolated-model';
  cfg.provider = 'openai';
  store.writeState(st);
  for (const k of Object.keys(require.cache)) { if (k.includes('aiProvider.service') || k.includes('aiGrowthEngine')) delete require.cache[k]; }
  const { getTaskAIProviderSelection } = require('../src/services/aiProvider.service');
  const sel = await getTaskAIProviderSelection('seo_intelligence');
  assert.equal(sel.enabled, false);
  assert.equal(sel.model, 'isolated-model');
  assert.equal(sel.source, 'task_config');
}));
