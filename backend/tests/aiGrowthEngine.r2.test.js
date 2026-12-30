const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHarness, loadFrontend } = require('./helpers/aiGrowthHarness');
const isolated = fn => async () => { const h = createHarness(); try { await fn(h); } finally { h.close(); } };

test('R2-02: classify linked pre-R1 fixture records and quarantine unclassifiable history without deleting it', isolated(async h => {
  const e = h.add([h.row()], { isTestFixture: true, sourceLabel: 'Legacy artificial input' });
  h.store.updateState(s => {
    s.assignments.push({ id: 'old-a', agentId: 'seo_intelligence', status: 'completed', evidenceIds: [e.id] });
    s.jobs.push({ id: 'old-j', assignmentId: 'old-a', status: 'completed' });
    s.opportunities.push({ id: 'old-o', assignmentId: 'old-a' }, { id: 'unclassified-o', assignmentId: 'missing' });
    s.proposals.push({ id: 'old-p', assignmentId: 'old-a', evidenceRefs: [e.id] });
    s.snapshots.push({ id: 'old-s', assignmentId: 'old-a', sourceEvidenceIds: [e.id] }); return s;
  });
  assert.equal(h.seo.listOpportunities().length, 0);
  assert.equal(h.seo.listProposals().length, 0);
  assert.equal(h.seo.listAssignments().length, 0);
  assert.equal(h.seo.listJobs().length, 0);
  const state = h.store.readState();
  for (const rows of [state.assignments, state.jobs, state.proposals, state.snapshots]) assert.equal(rows[0].provenanceStatus, 'fixture');
  assert.equal(state.opportunities.find(o => o.id === 'unclassified-o').provenanceStatus, 'unclassified');
  assert.equal(state.opportunities.length, 2, 'historical records retained');
  const counts = (await h.request('GET', '/overview')).body.data.counts;
  assert.equal(counts.opportunities, 0); assert.equal(counts.proposals, 0);
}));

test('R2-02: fixture-only and mixed evidence remain separated throughout derived output', isolated(async h => {
  h.add([h.row()], { isTestFixture: true });
  assert.equal(h.run().opportunities.length, 0);
  const f = h.run({ includeTestFixtures: true });
  assert.equal(f.assignment.isTestFixtureDerived, true);
  assert.ok(f.opportunities.every(o => o.isTestFixtureDerived));
  assert.ok(h.store.readState().snapshots.every(s => s.provenanceStatus === 'fixture'));
  h.add([h.row({ clicks: 1 })], { sourceLabel: 'Genuine evidence' });
  const genuine = h.run(); assert.equal(genuine.opportunities[0].metrics.clicks, 1);
  const mixed = h.run({ includeTestFixtures: true }); assert.equal(mixed.assignment.isTestFixtureDerived, true);
  assert.ok(h.seo.listOpportunities().every(o => !o.isTestFixtureDerived));
}));

test('R2-03a: repeated undated exports do not double count', isolated(h => {
  for (let i = 0; i < 2; i++) h.add([h.row({ clicks: 4, impressions: 40 })], { sourceLabel: 'Export ' + i, dateRangeStart: null, dateRangeEnd: null });
  const r = h.run(); assert.equal(r.opportunities[0].metrics.clicks, 4);
  assert.equal(r.opportunities[0].metrics.impressions, 40); assert.ok(r.warnings.length);
}));
test('R2-03b: identical page aggregate rows do not double count', isolated(h => {
  h.add([h.row({ clicks: 4, impressions: 40 }), h.row({ clicks: 4, impressions: 40 })]);
  assert.equal(h.run().opportunities[0].metrics.clicks, 4);
}));
test('R2-03c: incompatible timezone windows cannot become one total', isolated(h => {
  h.add([h.row({ clicks: 2 })], { timezone: 'America/Los_Angeles', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-01' });
  h.add([h.row({ clicks: 4 })], { timezone: 'UTC', dateRangeStart: '2026-12-02', dateRangeEnd: '2026-12-02' });
  const r = h.run(); assert.notEqual(r.opportunities[0].metrics.clicks, 6); assert.ok(r.warnings.some(w => /timezone|incompatible/i.test(w)));
}));
test('R2-03d: compatible daily totals, weighted metrics and GA4 zeros survive; query rows stay separate', isolated(h => {
  h.add([{ url: h.product.productUrl, date: '2026-12-01', clicks: 2, impressions: 10, ctr: '20%', position: 5 }, { url: h.product.productUrl, date: '2026-12-02', clicks: 4, impressions: 20, ctr: '20%', position: 6 }], { dateRangeEnd: '2026-12-02' });
  h.add([{ url: h.product.productUrl, sessions: 7, engagedSessions: 0 }], { sourceType: 'ga4', dateRangeEnd: '2026-12-02' });
  h.add([{ url: h.product.productUrl, query: 'one', clicks: 100, impressions: 1000 }]);
  const o = h.run().opportunities[0]; assert.equal(o.metrics.clicks, 6); assert.equal(o.metrics.impressions, 30);
  assert.equal(o.metrics.ctr, .2); assert.ok(Math.abs(o.metrics.position - 17 / 3) < 1e-10);
  assert.equal(o.metrics.sessions, 7); assert.equal(o.metrics.engagedSessions, 0);
}));
test('R2-03e: different search providers are distinguished instead of selecting the largest', isolated(h => {
  const google = h.add([h.row({ clicks: 3, impressions: 30 })], { sourceLabel: 'Google' });
  const bing = h.add([h.row({ clicks: 90, impressions: 900 })], { sourceType: 'bing', sourceLabel: 'Bing', timezone: 'UTC' });
  const o = h.run().opportunities[0]; assert.equal(o.metrics.clicks, 3);
  assert.equal(o.primarySearchSourceType, 'gsc'); assert.deepEqual(o.contributingSourceTypes, ['gsc']);
  assert.deepEqual(o.contributingEvidenceIds, [google.id]); assert.ok(o.availableEvidenceIds.includes(bing.id));
  assert.ok(o.sourceBreakdown.some(s => s.sourceType === 'bing' && s.metrics.clicks === 90));
}));

test('R2-04: known zero plus unknown day remains incomplete and cannot support zero-click conclusions', isolated(h => {
  h.add([{ url: h.product.productUrl, date: '2026-12-01', clicks: 0, impressions: 50, ctr: 0 }, { url: h.product.productUrl, date: '2026-12-02', clicks: null, impressions: 50, ctr: null }]);
  const o = h.run().opportunities[0]; assert.equal(o.metrics.clicks, null); assert.equal(o.metrics.impressions, 100); assert.equal(o.metrics.ctr, null);
  assert.ok(!['ctr_optimization', 'indexing_or_discovery'].includes(o.opportunityType));
}));
test('R2-04: normalization preserves blanks, zeros and explicit metric units', isolated(h => {
  const n = h.seo.normalizeEvidenceRows({ sourceType: 'ga4', sourceLabel: 'unit check', rows: [{ url: h.product.productUrl, clicks: ' ', ctr: '2%', engagedSessions: 0, engagementRate: 0, sessions: 0 }], format: 'json' }).pageMetrics[0];
  assert.equal(n.clicks, null); assert.equal(n.ctr, .02); assert.equal(n.engagedSessions, 0); assert.equal(n.engagementRate, 0);
}));

test('R2-05a: omitted, nonempty and explicitly empty evidence selections are consistent', isolated(h => {
  const a = h.add([h.row({ clicks: 1 })]); h.add([h.row({ clicks: 9 })], { dateRangeEnd: '2026-12-29' });
  const selected = h.run({ evidenceIds: [a.id] }); assert.equal(selected.opportunities[0].metrics.clicks, 1);
  assert.equal(h.run({ evidenceIds: [] }).opportunities.length, 0);
  assert.ok(h.run().opportunities.length > 0);
}));
test('R2-05b: rejected overlap windows are not numeric contributors or snapshot dates', isolated(h => {
  const a = h.add([h.row({ clicks: 10 })], { dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-14' });
  const b = h.add([h.row({ clicks: 20 })], { dateRangeStart: '2026-12-08', dateRangeEnd: '2026-12-21' });
  const r = h.run(), o = r.opportunities[0], s = h.store.readState().snapshots.find(s => s.id === o.baselineSnapshotId);
  assert.equal(o.metrics.clicks, 20); assert.deepEqual(o.contributingEvidenceIds, [b.id]);
  assert.deepEqual(s.sourceEvidenceIds, [b.id]); assert.equal(s.dateRangeStart, '2026-12-08'); assert.equal(s.dateRangeEnd, '2026-12-21');
  assert.ok(o.availableEvidenceIds.includes(a.id)); assert.ok(o.discardedEvidence.some(d => d.evidenceId === a.id && /overlap/.test(d.reason))); assert.ok(r.warnings.length);
}));
for (const [label, meta] of [['source', { sourceType: 'nope' }], ['timezone', { timezone: 'not-a-timezone' }], ['calendar date', { dateRangeStart: '2026-02-31', dateRangeEnd: '2026-03-10' }], ['reversed dates', { dateRangeStart: '2026-12-10', dateRangeEnd: '2026-12-01' }]]) {
  test('R2-05c: reject invalid ' + label + ' before committing', isolated(h => { assert.throws(() => h.add([h.row()], meta), e => e.status === 400); assert.equal(h.store.readState().evidence.length, 0); }));
}
test('R2-05d: preserve strict proposal contract and field-level unknown_baseline validation', isolated(h => {
  h.add([h.row()]); const p = h.run().proposals[0];
  assert.ok(p.validator.errors.some(e => e.field === 'seo.title' && e.code === 'unknown_baseline'));
  assert.ok(p.validator.errors.some(e => e.field === 'seo.description' && e.code === 'unknown_baseline'));
  assert.ok(!p.validator.errors.some(e => e.code === 'validator_error'));
  const domain = h.load('services/productSeoEditorial.domain.ts');
  const injected = JSON.parse(JSON.stringify(p.seoProposal)); injected.historicalPerformance.extra = true;
  assert.throws(() => domain.validateSeoProposal(injected, {}, 'admin'), /Unexpected field/);
}));

test('R2-07a: transient real-store final rename failure saves one failure and no successful partial outputs', isolated(async h => {
  h.add([h.row()]); h.failRename(); assert.throws(() => h.run(), /INJECTED_FINAL_RENAME_FAILURE/);
  const s = h.store.readState(); assert.equal(s.assignments.length, 1); assert.equal(s.jobs.length, 1); assert.equal(s.jobs[0].status, 'failed');
  assert.equal(s.opportunities.length, 0); assert.equal(s.proposals.length, 0); assert.equal(s.snapshots.length, 0);
  assert.equal((await h.request('GET', '/overview')).body.data.counts.opportunities, 0);
  assert.equal(h.run().job.status, 'completed', 'storage recovers for a subsequent attempt');
}));
test('R2-07b: failed replacement preserves previous successful actionable output', isolated(async h => {
  const a = h.add([h.row()]); const good = h.run({ evidenceIds: [a.id] });
  const b = h.add([h.row({ clicks: 3 })]); h.failComputation(); assert.throws(() => h.run({ evidenceIds: [b.id] }), /INJECTED_COMPUTATION_FAILURE/);
  assert.equal(h.seo.listOpportunities({ currentOnly: true })[0].assignmentId, good.assignment.id);
  assert.equal(h.store.readState().assignments.find(x => x.id === good.assignment.id).supersededByAssignmentId, null);
  assert.equal((await h.request('GET', '/overview')).body.data.counts.opportunities, 1);
}));
test('R2-07c: corruption and legacy invalid imports recover without destructive replacement', isolated(h => {
  assert.throws(() => h.seo.importEvidence('[null]', 'bad.json', { sourceType: 'gsc' }), e => e.status === 400);
  h.store.updateState(s => { s.evidence.push({ id: 'invalid-old', sourceType: 'gsc', sourceLabel: 'old invalid', isTestFixture: false, rowCount: 1, _rows: [null] }); return s; });
  assert.equal(h.run().job.status, 'completed');
  fs.writeFileSync(h.statePath, '{broken'); assert.throws(() => h.store.readState(), /preserved|corrupt/i);
  assert.equal(fs.readFileSync(h.statePath, 'utf8'), '{broken'); assert.ok(fs.readdirSync(h.directory).some(p => p.includes('.corrupt-')));
}));

test('R2-08a: A -> retry A -> B -> retry A keeps A identity without reactivating history', isolated(h => {
  const a = h.add([h.row({ clicks: 1 })]); const inputA = { evidenceIds: [a.id], idempotencyKey: 'stable-A' };
  const first = h.run(inputA); assert.equal(h.run(inputA).assignment.id, first.assignment.id);
  const b = h.add([h.row({ clicks: 2 })]); const second = h.run({ evidenceIds: [b.id], idempotencyKey: 'stable-B' });
  assert.equal(h.run(inputA).assignment.id, first.assignment.id); assert.equal(h.store.readState().assignments.length, 2);
  assert.equal(h.seo.listOpportunities()[0].assignmentId, second.assignment.id);
}));
test('R2-08b: conflicting idempotency-key reuse is rejected by actual route', isolated(async h => {
  const a = h.add([h.row({ clicks: 1 })]); h.run({ evidenceIds: [a.id], idempotencyKey: 'stable-key' });
  const b = h.add([h.row({ clicks: 2 })]); const response = await h.request('POST', '/seo/run', { includeRetainedEvidence: false, maxProducts: 1, evidenceIds: [b.id], idempotencyKey: 'stable-key' });
  assert.equal(response.status, 409); assert.equal(h.store.readState().assignments.length, 1);
}));

test('R2-08c: real frontend cards, API lists and overview agree after superseding a run', isolated(async h => {
  const a = h.add([h.row({ clicks: 1 })]); h.run({ evidenceIds: [a.id] });
  const b = h.add([h.row({ clicks: 2 })]); h.run({ evidenceIds: [b.id] });
  const { JSDOM } = require('jsdom'); const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'https://isolated.invalid' });
  const old = { window: global.window, document: global.document, navigator: Object.getOwnPropertyDescriptor(global, 'navigator'), fetch: global.fetch, HTMLElement: global.HTMLElement, act: global.IS_REACT_ACT_ENVIRONMENT };
  global.window = dom.window; global.document = dom.window.document; global.HTMLElement = dom.window.HTMLElement; global.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(global, 'navigator', { configurable: true, value: dom.window.navigator });
  global.fetch = async (url, init = {}) => { const parsed = new URL(url); const response = await h.request(init.method || 'GET', parsed.pathname.replace('/api/ai-growth-engine', '') + parsed.search, init.body ? JSON.parse(init.body) : {}); return { ok: response.status < 400, status: response.status, json: async () => response.body }; };
  const api = loadFrontend('services/aiGrowthEngine.service.ts', { '../config/api': { API_BASE_URL: 'https://isolated.invalid' }, './adminApi': { getAdminAuthHeaders: () => ({ Authorization: 'Bearer isolated-token' }), readApiError: async () => '' } });
  const React = require('../../frontend/node_modules/react'); const { createRoot } = require('../../frontend/node_modules/react-dom/client'); const { act } = React;
  const Page = loadFrontend('pages/AIGrowthEngine/AIGrowthSeoIntelligence.tsx', { '../../services/aiGrowthEngine.service': api }).default;
  const mount = createRoot(document.getElementById('root'));
  try {
    await act(async () => mount.render(React.createElement(Page))); await act(async () => { await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); });
    const card = label => [...document.querySelectorAll('p')].find(p => p.textContent === label)?.nextElementSibling.textContent;
    assert.equal(card('Opportunities'), '1'); assert.equal(card('Reviewable proposals'), '1');
    const overview = (await h.request('GET', '/overview')).body.data.counts;
    assert.equal((await api.fetchAIOpportunities()).length, overview.opportunities); assert.equal((await api.fetchAIProposals()).length, overview.proposals);
    assert.equal(h.seo.listOpportunities({ currentOnly: false }).length, 2, 'history remains available');
  } finally {
    await act(async () => mount.unmount()); dom.window.close(); global.window = old.window; global.document = old.document; global.fetch = old.fetch; global.HTMLElement = old.HTMLElement; global.IS_REACT_ACT_ENVIRONMENT = old.act;
    if (old.navigator) Object.defineProperty(global, 'navigator', old.navigator); else delete global.navigator;
  }
}));

test('R2-preservation: actual auth middleware and route permissions remain accepted', isolated(async h => {
  const routes = h.router.stack.filter(l => l.route).map(l => ({ method: Object.keys(l.route.methods)[0].toUpperCase(), url: l.route.path.replace(':agentId', 'seo_intelligence').replace(':id', 'missing') }));
  for (const r of routes) assert.equal((await h.request(r.method, r.url, {}, null)).status, 401);
  for (const role of ['vendor', 'viewer']) { h.setUser({ ...h.baseUser, role }); for (const r of routes) assert.equal((await h.request(r.method, r.url)).status, 403); }
  h.setUser({ ...h.baseUser, role: 'moderator' }); assert.equal((await h.request('GET', '/config')).status, 200); assert.equal((await h.request('PUT', '/config/seo_intelligence')).status, 403);
}));
test('R2-preservation: product identity and preserved-publication rules remain accepted', isolated(h => {
  const n = h.load('services/aiGrowthEngine/normalization.ts');
  assert.equal(n.isDuplicateBlockedState({ notes: 'not a duplicate' }), false); assert.equal(n.isDuplicateBlockedState({ notes: 'differentiate, do not duplicate' }), false);
  assert.equal(n.isDuplicateBlockedState({ editorialStatus: 'blocked_duplicate' }), true); assert.equal(n.isRecentlyImprovedOrPreserved({ publicationStatus: 'PRIOR_PUBLICATION_PRESERVED' }), true);
  const result = h.seo.runSeoAnalysis({ includeRetainedEvidence: true, maxProducts: 200 });
  assert.ok(!result.proposals.some(p => /ipad kiosk|SampLab Pro|Vantage MDM/i.test(p.productName)));
}));
test('R2-preservation: both provider helpers retain canonical disabled configuration', isolated(async h => {
  h.store.updateState(s => { s.configs[0].enabled = false; s.configs[0].model = 'isolated-disabled-model'; return s; });
  const project = path.join(h.directory, 'canonical-project'), backend = path.join(project, 'backend'), expected = path.join(backend, 'data/ai-growth-engine-state.json');
  fs.mkdirSync(path.dirname(expected), { recursive: true }); fs.mkdirSync(path.join(project, 'frontend')); fs.copyFileSync(h.statePath, expected);
  for (const cwd of [backend, project]) { h.freshModules(cwd, { canonical: true }); const provider = h.load('services/aiProvider.service.ts'); const bridge = h.load('services/aiGrowthEngine/aiProviderBridge.ts');
    assert.equal(h.load('services/aiGrowthEngine/store.ts').getStorePath(), expected, 'canonical path without environment overrides');
    for (const cfg of [await provider.getTaskAIProviderSelection('seo_intelligence'), await bridge.getTaskAIProviderRuntimeConfig('seo_intelligence')]) { assert.equal(cfg.enabled, false); assert.equal(cfg.model, 'isolated-disabled-model'); }
  }
}));
test('R2-end-to-end: actual multipart import -> run -> proposal -> saved review, with no AI call', isolated(async h => {
  assert.equal((await h.request('POST', '/seo/import-evidence', {}, 'isolated-token', 'url,clicks,impressions,ctr,position\n' + h.product.productUrl + ',0,50,0,14.1')).status, 200);
  const response = await h.request('POST', '/seo/run', { includeRetainedEvidence: false, maxProducts: 1 }); assert.equal(response.status, 200);
  const p = response.body.data.proposals[0]; assert.ok(p); assert.ok(!p.validator.errors.some(e => e.code === 'validator_error'));
  const review = await h.request('POST', '/proposals/' + p.id + '/review', { status: 'approved', reviewNotes: 'Isolated R2 review only' }); assert.equal(review.status, 200);
  const state = h.store.readState(); assert.equal(state.proposals[0].status, 'approved'); assert.equal(state.proposals[0].reviewNotes, 'Isolated R2 review only'); assert.equal(state.usage[0].requests, 0); assert.equal(state.usage[0].estimatedCostUsd, 0);
}));

test('R2-02: conflicting child fixture references taint the assignment and siblings', isolated(h => {
  const genuine = h.add([h.row()]); const fixture = h.add([h.row()], { isTestFixture: true });
  h.store.updateState(s => {
    s.assignments.push({ id: 'conflicting-a', agentId: 'seo_intelligence', status: 'completed', evidenceIds: [genuine.id], isTestFixtureDerived: false });
    s.opportunities.push({ id: 'sibling-o', assignmentId: 'conflicting-a' });
    s.proposals.push({ id: 'fixture-child', assignmentId: 'conflicting-a', evidenceRefs: [fixture.id] }); return s;
  });
  const before = fs.readFileSync(h.statePath, 'utf8');
  assert.equal(h.seo.listOpportunities().length, 0); assert.equal(h.store.readState().assignments[0].provenanceStatus, 'fixture');
  assert.equal(fs.readFileSync(h.statePath, 'utf8'), before, 'classification alone never rewrites history');
}));
test('R2-03: explicit same property and timezone allow provably disjoint exports', isolated(h => {
  h.add([h.row({ clicks: 2, impressions: 20 })], { sourceIdentity: 'property-one', dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-01' });
  h.add([h.row({ clicks: 4, impressions: 40 })], { sourceIdentity: 'property-one', dateRangeStart: '2026-12-02', dateRangeEnd: '2026-12-02' });
  const o = h.run().opportunities[0]; assert.equal(o.metrics.clicks, 6); assert.equal(o.contributingEvidenceIds.length, 2);
}));
test('R2-03: distinct properties and dimensional exports cannot fabricate page totals', isolated(h => {
  assert.throws(() => h.add([h.row({ device: 'mobile' })]), e => e.status === 400);
  h.add([h.row({ clicks: 2 })], { sourceIdentity: 'property-one' });
  h.add([h.row({ clicks: 4 })], { sourceIdentity: 'property-two' });
  const r = h.run(); assert.notEqual(r.opportunities[0].metrics.clicks, 6); assert.equal(r.opportunities[0].sourceBreakdown.length, 2); assert.ok(r.warnings.length);
}));
test('R2-04: a completely unknown daily observation does not disappear from completeness', isolated(h => {
  h.add([{ url: h.product.productUrl, date: '2026-12-01', clicks: 0, impressions: 0, ctr: 0 }, { url: h.product.productUrl, date: '2026-12-02', clicks: null, impressions: null, ctr: null }]);
  const o = h.run().opportunities[0]; assert.equal(o.metrics.clicks, null); assert.equal(o.metrics.impressions, null); assert.equal(o.opportunityType, 'measurement_gap');
}));
test('R2-05: row calendar dates must be real and inside the declared range', isolated(h => {
  assert.throws(() => h.add([h.row({ date: '2026-02-31' })]), e => e.status === 400);
  assert.throws(() => h.add([h.row({ date: '2026-11-30' })]), e => e.status === 400);
  assert.equal(h.store.readState().evidence.length, 0);
}));
test('R2-05: differing source windows keep per-metric periods without inventing a common baseline window', isolated(h => {
  const a = h.add([h.row()], { dateRangeStart: '2026-12-01', dateRangeEnd: '2026-12-07' });
  const b = h.add([{ url: h.product.productUrl, sessions: 7, engagedSessions: 0 }], { sourceType: 'ga4', dateRangeStart: '2026-12-08', dateRangeEnd: '2026-12-14', timezone: 'UTC' });
  const o = h.run().opportunities[0], s = h.store.readState().snapshots.find(s => s.id === o.baselineSnapshotId);
  assert.equal(s.dateRangeStart, null); assert.equal(s.dateRangeEnd, null);
  assert.deepEqual(new Set(s.sourceEvidenceIds), new Set([a.id, b.id]));
  assert.equal(s.metricProvenance.clicks[0].dateRangeEnd, '2026-12-07');
  assert.equal(s.metricProvenance.sessions[0].dateRangeStart, '2026-12-08');
}));
test('R2-07: transient commit failure preserves an existing successful assignment and exact outputs', isolated(async h => {
  const a = h.add([h.row()]); const good = h.run({ evidenceIds: [a.id] });
  const snapshot = JSON.parse(JSON.stringify(h.store.readState()));
  const b = h.add([h.row({ clicks: 3 })]); h.failRename(); assert.throws(() => h.run({ evidenceIds: [b.id] }), /INJECTED_FINAL_RENAME_FAILURE/);
  const state = h.store.readState();
  assert.deepEqual(state.opportunities, snapshot.opportunities); assert.deepEqual(state.proposals, snapshot.proposals); assert.deepEqual(state.snapshots, snapshot.snapshots);
  assert.equal(state.assignments.filter(a => a.status === 'failed').length, 1); assert.equal(new Set(state.jobs.map(j => j.id)).size, state.jobs.length);
  assert.equal(state.assignments.find(a => a.id === good.assignment.id).supersededByAssignmentId, null);
  assert.equal((await h.request('GET', '/overview')).body.data.counts.opportunities, 1);
}));
test('R2-07: persistent storage failure leaves the last committed bytes intact', isolated(h => {
  h.add([h.row()]); const before = fs.readFileSync(h.statePath, 'utf8');
  h.failRename(2); assert.throws(() => h.run(), /INJECTED_FINAL_RENAME_FAILURE/);
  assert.equal(fs.readFileSync(h.statePath, 'utf8'), before); assert.equal(h.store.readState().assignments.length, 0);
}));
test('R2-08: keyed retries survive restart and new imports without rebinding their snapshot', isolated(h => {
  h.add([h.row({ clicks: 1 })]); const original = h.run({ idempotencyKey: 'all-at-first-execution' });
  h.add([h.row({ clicks: 9 })]); h.run({ idempotencyKey: 'intervening' });
  h.freshModules(h.backend); const restarted = h.load('services/aiGrowthEngine/seo.service.ts');
  const retried = restarted.runSeoAnalysis({ includeRetainedEvidence: false, maxProducts: 1, idempotencyKey: 'all-at-first-execution' });
  assert.equal(retried.assignment.id, original.assignment.id); assert.equal(retried.opportunities[0].metrics.clicks, 1);
}));
test('R2-08: failed legacy outputs never become a fallback actionable set', isolated(async h => {
  const e = h.add([h.row()]); h.store.updateState(s => {
    s.assignments.push({ id: 'failed-a', agentId: 'seo_intelligence', status: 'failed', evidenceIds: [e.id] });
    s.opportunities.push({ id: 'failed-o', assignmentId: 'failed-a' }); s.proposals.push({ id: 'failed-p', assignmentId: 'failed-a', evidenceRefs: [e.id] }); return s;
  });
  assert.equal(h.seo.listOpportunities().length, 0); assert.equal(h.seo.listProposals().length, 0);
  assert.equal((await h.request('GET', '/overview')).body.data.counts.opportunities, 0); assert.equal(h.store.readState().opportunities.length, 1);
}));
