const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHarness } = require('./helpers/aiGrowthHarness');
const isolated = fn => async () => { const h = createHarness(); try { await fn(h); } finally { h.close(); } };

const fixtureScript = path.resolve(__dirname, 'fixtures/fakeAnalyticsMcp.js');

function setupFixture(h) {
  h.clearEnv();
  const dir = path.join(h.directory, 'fixture');
  fs.mkdirSync(dir, { recursive: true });
  const scenarioPath = path.join(dir, 'scenario.json');
  const logPath = path.join(dir, 'requests.jsonl');
  const credentialPath = path.join(dir, 'credential-reference.json');
  fs.writeFileSync(credentialPath, '{}');
  fs.writeFileSync(scenarioPath, '{}');
  const args = JSON.stringify([fixtureScript, logPath, scenarioPath]);
  h.setEnv('AI_GROWTH_GSC_MCP_COMMAND', process.execPath);
  h.setEnv('AI_GROWTH_GSC_MCP_ARGS_JSON', args);
  h.setEnv('AI_GROWTH_GA4_MCP_COMMAND', process.execPath);
  h.setEnv('AI_GROWTH_GA4_MCP_ARGS_JSON', args);
  h.setEnv('AI_GROWTH_GOOGLE_CREDENTIALS_PATH', credentialPath);
  return {
    dir, scenarioPath, logPath, credentialPath,
    writeScenario(value) { fs.writeFileSync(scenarioPath, JSON.stringify(value)); },
    readLog() {
      if (!fs.existsSync(logPath)) return [];
      return fs.readFileSync(logPath, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
    },
  };
}

test('02A-01: analytics status is read-only, hides credential paths, and live refresh is gated without spawning providers', isolated(async h => {
  const fixture = setupFixture(h);
  const status = await h.request('GET', '/analytics/status');
  assert.equal(status.status, 200);
  assert.equal(status.body.success, true);
  assert.equal(status.body.data.liveRetrievalAuthorized, false);
  assert.equal(status.body.data.providers.gsc.configured, true);
  assert.equal(status.body.data.providers.gsc.connectionStatus, 'configured_not_authorized');
  assert.equal(status.body.data.providers.ga4.connectionStatus, 'configured_not_authorized');
  assert.equal(status.body.data.providers.gsc.propertyIdentity, 'https://itmart24.com/');
  assert.equal(status.body.data.providers.gsc.timezone, 'America/Los_Angeles');
  assert.equal(status.body.data.providers.ga4.propertyIdentity, 'property 509815873 / web stream 12332876645');
  assert.equal(status.body.data.providers.ga4.timezone, null, 'GA4 timezone is unverified until metadata is retrieved');
  assert.ok(!JSON.stringify(status.body).includes(fixture.credentialPath), 'credential reference path must not be exposed');
  assert.equal(fixture.readLog().length, 0, 'status check must not call providers');

  const refresh = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10' });
  assert.equal(refresh.status, 409);
  assert.equal(refresh.body.success, false);
  assert.equal(refresh.body.code, 'live_analytics_disabled');
  assert.equal(fixture.readLog().length, 0, 'disabled live mode must not spawn provider processes');
  assert.equal(h.store.readState().evidence.length, 0);

  h.setUser({ ...h.baseUser, role: 'moderator' });
  assert.equal((await h.request('GET', '/analytics/status')).status, 200, 'moderator can read status');
  const denied = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-05' });
  assert.equal(denied.status, 403, 'read-only moderator cannot trigger refresh');
  h.setUser({ ...h.baseUser, role: 'viewer' });
  assert.equal((await h.request('GET', '/analytics/status')).status, 403, 'unrelated role cannot read analytics status');
}));

test('02A-02: live GSC/GA4 retrieval normalizes exact cohort rows, separates grains, preserves provenance, caches, and dedupes evidence', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  const productUrl = h.product.productUrl;
  const pathname = new URL(productUrl).pathname.replace(/\/+$/, '');
  const outside = 'https://itmart24.com/products/outside-cohort-sentinel';
  const scenario = {
    gscTotals: [{ clicks: 120, impressions: 2400, ctr: 0.05, position: 8.2 }],
    gscPages: [
      { page: productUrl, clicks: 30, impressions: 600, ctr: 0.05, position: 9 },
      { page: productUrl, clicks: 30, impressions: 600, ctr: 0.05, position: 9 },
      { page: outside, clicks: 99, impressions: 1000, ctr: 0.099, position: 2 },
    ],
    gscQueries: [
      { query: 'fixture query one', page: productUrl, clicks: 12, impressions: 300, ctr: 0.04, position: 6.5 },
      { query: 'outside query', page: outside, clicks: 5, impressions: 10, ctr: 0.5, position: 1 },
    ],
    gscWarnings: ['Search Analytics sample warning'],
    gscTruncated: true,
    ga4Rows: [
      { landing: `${pathname}?utm_source=fixture`, metrics: [5, 3, 0.6] },
      { landing: pathname, metrics: [5, 4, 0.4] },
      { landing: '/products/outside-cohort-sentinel', metrics: [100, 50, 0.5] },
      { landing: '(not set)', metrics: [7, 7, 1] },
    ],
    ga4RowCount: 50,
    ga4PropertyTimezone: 'Asia/Kolkata',
    ga4ReportTimezone: 'Asia/Kolkata',
  };
  fixture.writeScenario(scenario);
  const result = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 1 });
  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  const data = result.body.data;
  assert.equal(data.ok, true);
  assert.equal(data.cohort.productsRequested, 1);
  assert.equal(data.results.length, 2);
  const gscResult = data.results.find(r => r.provider === 'gsc');
  const ga4Result = data.results.find(r => r.provider === 'ga4');
  assert.equal(gscResult.status, 'success');
  assert.equal(gscResult.requestCount, 3, 'one totals query plus page and query calls per bounded chunk');
  assert.equal(ga4Result.status, 'success');
  assert.equal(ga4Result.requestCount, 2, 'one property metadata request plus one bounded report request');
  assert.equal(ga4Result.attemptedRequestCount, 2);
  assert.equal(ga4Result.successfulRequestCount, 2);
  assert.equal(ga4Result.failedRequestCount, 0);
  assert.ok(gscResult.evidenceId);
  assert.ok(ga4Result.evidenceId);
  assert.notEqual(gscResult.evidenceId, ga4Result.evidenceId);

  const log = fixture.readLog();
  const toolCalls = log.filter(entry => entry.method === 'tools/call');
  const gscCalls = toolCalls.filter(entry => entry.params.name === 'query_search_analytics');
  const ga4MetadataCalls = toolCalls.filter(entry => entry.params.name === 'get_property_details');
  const ga4Calls = toolCalls.filter(entry => entry.params.name === 'run_report');
  assert.equal(gscCalls.length, 3);
  assert.equal(ga4MetadataCalls.length, 1);
  assert.equal(ga4MetadataCalls[0].params.arguments.property_id, '509815873');
  assert.equal(ga4Calls.length, 1);
  for (const call of gscCalls) {
    assert.equal(call.params.arguments.site_url, 'https://itmart24.com/');
    assert.equal(call.params.arguments.start_date, '2026-12-01');
    assert.equal(call.params.arguments.end_date, '2026-12-10');
    assert.equal(call.params.arguments.search_type, 'web');
    assert.equal(call.params.arguments.fetch_all, false);
    assert.ok(call.params.arguments.row_limit <= 500);
  }
  assert.deepEqual(gscCalls.map(c => c.params.arguments.dimensions), [[], ['page'], ['query', 'page']]);
  const gscFiltered = gscCalls.filter(c => c.params.arguments.filters?.[0]?.operator === 'includingRegex' && String(c.params.arguments.filters?.[0]?.expression || '').includes('products'));
  assert.equal(gscFiltered.length, 2, 'page and query calls are filtered to the exact cohort regex');
  const ga4Args = ga4Calls[0].params.arguments;
  assert.equal(ga4Args.property_id, '509815873');
  assert.deepEqual(ga4Args.dimensions, ['landingPagePlusQueryString']);
  assert.deepEqual(ga4Args.metrics, ['sessions', 'engagedSessions', 'engagementRate']);
  assert.equal(ga4Args.limit, 200);
  assert.equal(ga4Args.offset, 0);
  const expressions = ga4Args.dimension_filter.and_group.expressions;
  assert.ok(expressions.some(e => e.filter?.field_name === 'streamId' && e.filter.string_filter.match_type === 'EXACT' && e.filter.string_filter.value === '12332876645'));
  assert.ok(expressions.some(e => e.filter?.field_name === 'hostName' && e.filter.string_filter.value === 'itmart24.com'));
  assert.ok(expressions.some(e => e.filter?.field_name === 'sessionDefaultChannelGroup' && e.filter.string_filter.value === 'Organic Search'));
  assert.ok(expressions.some(e => e.filter?.field_name === 'landingPagePlusQueryString' && e.filter.string_filter.match_type === 'FULL_REGEXP' && e.filter.string_filter.value.includes('products')));
  assert.ok(!expressions.some(e => e.filter?.string_filter?.match_type === 'REGEXP'), 'unsupported REGEXP enum must not be sent');

  const state = h.store.readState();
  const gscEvidence = state.evidence.find(e => e.id === gscResult.evidenceId);
  const ga4Evidence = state.evidence.find(e => e.id === ga4Result.evidenceId);
  assert.equal(gscEvidence.sourceType, 'gsc');
  assert.equal(gscEvidence.sourceIdentity, 'https://itmart24.com/:web');
  assert.equal(gscEvidence.timezone, 'America/Los_Angeles');
  assert.equal(gscEvidence.isTestFixture, false);
  assert.ok(gscEvidence.retrievalKey && gscEvidence.dataFingerprint && gscEvidence.retrievedAt);
  assert.equal(gscEvidence.providerRequestCount, 3);
  assert.equal(gscEvidence._rows.length, 2, 'one unique page row plus one query row; duplicate and outside-cohort rows are not stored');
  assert.ok(gscEvidence._rows.some(r => r.query === 'fixture query one' && r.clicks === 12 && r.impressions === 300));
  assert.ok(!gscEvidence._rows.some(r => String(r.url || r.page || '').includes('outside-cohort') || String(r.query || '').includes('outside')));
  assert.ok(gscResult.warnings.some(w => /duplicate/i.test(w)));
  assert.ok(gscResult.warnings.some(w => /outside the exact cohort/i.test(w)));
  assert.ok(gscResult.warnings.some(w => /sample warning/i.test(w)));
  assert.ok(gscResult.warnings.some(w => /not zero/i.test(w)));

  assert.equal(ga4Evidence.sourceType, 'ga4');
  assert.equal(ga4Evidence.sourceIdentity, 'ga4:property:509815873:stream:12332876645:host:itmart24.com:channel:Organic Search');
  assert.equal(ga4Evidence.timezone, 'Asia/Kolkata', 'GA4 evidence timezone comes from verified property/report metadata, not a constant');
  assert.equal(ga4Evidence.isTestFixture, false);
  assert.equal(ga4Evidence.providerRequestCount, 2);
  assert.match(ga4Evidence.notes, /query version 2/i);
  assert.match(ga4Evidence.notes, /validated against get_property_details\.time_zone and run_report\.metadata\.time_zone/i);
  assert.equal(ga4Evidence._rows.length, 1);
  assert.equal(ga4Evidence._rows[0].sessions, 10);
  assert.equal(ga4Evidence._rows[0].engagedSessions, 7);
  assert.ok(Math.abs(ga4Evidence._rows[0].engagementRate - 0.5) < 1e-10);
  assert.ok(ga4Result.warnings.some(w => /outside the exact cohort/i.test(w)));
  assert.ok(ga4Result.warnings.some(w => /truncated/i.test(w)));
  assert.ok(ga4Result.warnings.some(w => /unknown, not zero/i.test(w)));

  const gscStatus = state.analyticsStatus.gsc;
  const ga4Status = state.analyticsStatus.ga4;
  assert.equal(gscStatus.lastRowCount, 2);
  assert.equal(gscStatus.lastRequestCount, 3);
  assert.equal(gscStatus.lastSuccessfulRequestCount, 3);
  assert.equal(gscStatus.lastFailedRequestCount, 0);
  assert.equal(ga4Status.lastRowCount, 1);
  assert.equal(ga4Status.lastRequestCount, 2);
  assert.equal(ga4Status.lastSuccessfulRequestCount, 2);
  assert.equal(ga4Status.lastFailedRequestCount, 0);
  assert.equal(ga4Status.lastVerifiedTimezone, 'Asia/Kolkata');
  assert.ok(gscStatus.lastWarnings.length >= 3 && ga4Status.lastWarnings.length >= 2);
  assert.equal(state.analyticsCache.length, 2);
  assert.ok(state.analyticsCache.every(e => e.fetchedAt && e.expiresAt && e.cohortFingerprint));
  const ga4Cache = state.analyticsCache.find(e => e.provider === 'ga4');
  assert.equal(ga4Cache.queryVersion, 2);
  assert.equal(ga4Cache.attemptedRequestCount, 2);
  assert.equal(ga4Cache.successfulRequestCount, 2);
  assert.equal(ga4Cache.failedRequestCount, 0);
  assert.equal(ga4Cache.timezone, 'Asia/Kolkata');
  assert.ok(state.usage.some(u => u.provider === 'google_search_console' && u.operation === 'cohort_analytics_retrieval' && u.requests === 3));
  assert.ok(state.usage.some(u => u.provider === 'google_analytics' && u.operation === 'cohort_analytics_retrieval' && u.requests === 2));

  const evidenceCountBeforeCache = state.evidence.length;
  const logCountBeforeCache = fixture.readLog().length;
  const cached = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 1 });
  assert.equal(cached.status, 200);
  assert.equal(cached.body.data.cachedCount, 2);
  assert.ok(cached.body.data.results.every(r => r.status === 'cached' && r.cached === true && r.requestCount === 0));
  assert.equal(fixture.readLog().length, logCountBeforeCache, 'TTL cache hit must not spawn or call providers');
  assert.equal(h.store.readState().evidence.length, evidenceCountBeforeCache);

  const forced = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 1, forceRefresh: true });
  assert.equal(forced.status, 200);
  assert.ok(forced.body.data.results.every(r => r.status === 'success' && r.cached === false && r.reusedEvidence === true));
  assert.ok(fixture.readLog().length > logCountBeforeCache, 'forced refresh calls providers');
  assert.equal(h.store.readState().evidence.length, evidenceCountBeforeCache, 'identical live retrieval data reuses evidence instead of duplicating');

  scenario.gscPages = scenario.gscPages.map(row => row.page === productUrl ? { ...row, clicks: 41 } : row);
  fixture.writeScenario(scenario);
  const changed = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 1, sources: ['gsc'], forceRefresh: true });
  assert.equal(changed.status, 200);
  const changedResult = changed.body.data.results[0];
  assert.equal(changedResult.status, 'success');
  assert.equal(changedResult.reusedEvidence, false);
  const afterChange = h.store.readState();
  assert.equal(afterChange.evidence.length, evidenceCountBeforeCache + 1, 'changed provider data creates new evidence');
  const gscRecords = afterChange.evidence.filter(e => e.sourceType === 'gsc');
  assert.equal(gscRecords.length, 2);
  assert.equal(gscRecords[0].retrievalKey, gscRecords[1].retrievalKey);
  assert.notEqual(gscRecords[0].dataFingerprint, gscRecords[1].dataFingerprint);
  assert.ok(gscRecords.some(e => e._rows.some(r => r.clicks === 41)));

  const liveEvidenceIds = new Set(afterChange.evidence.filter(e => e.sourceType === 'gsc' || e.sourceType === 'ga4').map(e => e.id));
  const analysis = h.run({ includeRetainedEvidence: false, maxProducts: 1 });
  assert.equal(analysis.assignment.status, 'completed');
  assert.ok(analysis.assignment.evidenceIds.some(id => liveEvidenceIds.has(id)), 'live provider evidence feeds the accepted R2 analysis/proposal workflow');
  assert.ok(analysis.opportunities.length >= 1);
}));

test('02A-03: provider failures and empty results stay explicit, never zero-filled, and surface source-specific errors', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  fixture.writeScenario({ gscError: { code: 403, message: 'fixture permission denied' }, ga4Rows: [] });
  const partial = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10' });
  assert.equal(partial.status, 200);
  assert.equal(partial.body.success, false);
  const gsc = partial.body.data.results.find(r => r.provider === 'gsc');
  const ga4 = partial.body.data.results.find(r => r.provider === 'ga4');
  assert.equal(gsc.status, 'error');
  assert.equal(gsc.code, '403');
  assert.match(gsc.error, /fixture permission denied/);
  assert.equal(gsc.evidenceId, null);
  assert.equal(gsc.requestCount, 1);
  assert.equal(gsc.attemptedRequestCount, 1);
  assert.equal(gsc.successfulRequestCount, 0);
  assert.equal(gsc.failedRequestCount, 1);
  assert.equal(ga4.status, 'success');
  assert.equal(ga4.rows.length, 0);
  assert.equal(ga4.evidenceId, null);
  assert.equal(ga4.requestCount, 2);
  assert.equal(ga4.attemptedRequestCount, 2);
  assert.equal(ga4.successfulRequestCount, 2);
  assert.equal(ga4.failedRequestCount, 0);
  assert.ok(ga4.warnings.some(w => /unknown, not zero/i.test(w)));
  const afterPartial = h.store.readState();
  assert.equal(afterPartial.evidence.length, 0, 'failed or empty provider results create no evidence records');
  assert.equal(afterPartial.analyticsStatus.gsc.lastError.includes('fixture permission denied'), true);
  assert.equal(afterPartial.analyticsStatus.gsc.lastRequestCount, 1);
  assert.equal(afterPartial.analyticsStatus.gsc.lastSuccessfulRequestCount, 0);
  assert.equal(afterPartial.analyticsStatus.gsc.lastFailedRequestCount, 1);
  assert.equal(afterPartial.analyticsStatus.ga4.lastRowCount, 0);
  assert.equal(afterPartial.analyticsStatus.ga4.lastVerifiedTimezone, 'UTC');
  assert.equal(afterPartial.analyticsCache.length, 1);
  assert.equal(afterPartial.analyticsCache[0].provider, 'ga4');
  assert.equal(afterPartial.analyticsCache[0].evidenceId, null);
  assert.equal(afterPartial.analyticsCache[0].queryVersion, 2);
  assert.equal(afterPartial.analyticsCache[0].attemptedRequestCount, 2);
  const ga4EvidenceNone = partial.body.data.results.find(r => r.provider === 'ga4').metadata.reportedRowCount;
  assert.equal(ga4EvidenceNone, 0);

  fixture.writeScenario({ gscError: { code: 500, message: 'fatal fixture failure' } });
  const failed = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-02', endDate: '2026-12-10', sources: ['gsc'] });
  assert.equal(failed.status, 502);
  assert.equal(failed.body.success, false);
  assert.equal(failed.body.data.results[0].status, 'error');
  assert.equal(failed.body.data.results[0].attemptedRequestCount, 1);
  assert.equal(failed.body.data.results[0].successfulRequestCount, 0);
  assert.equal(failed.body.data.results[0].failedRequestCount, 1);
  assert.equal(h.store.readState().analyticsStatus.gsc.lastFailedRequestCount, 1);

  fixture.writeScenario({});
  const empty = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-03', endDate: '2026-12-10', sources: ['gsc'] });
  assert.equal(empty.status, 200);
  assert.equal(empty.body.success, true);
  const emptyGsc = empty.body.data.results[0];
  assert.equal(emptyGsc.status, 'success');
  assert.equal(emptyGsc.rows.length, 0);
  assert.equal(emptyGsc.evidenceId, null);
  assert.ok(emptyGsc.warnings.some(w => /unknown, not zero/i.test(w)));
  assert.equal(h.store.readState().analyticsStatus.gsc.lastRowCount, 0);
}));

test('02A-04: refresh input validation rejects invalid dates, oversized ranges, future dates, bad sources and over-cap cohorts before any provider call', isolated(async h => {
  const fixture = setupFixture(h);
  const logBefore = fixture.readLog().length;
  const futureDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  const recentStart = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
  const cases = [
    [{}, 400, 'invalid_date_range'],
    [{ startDate: '2026-12-10', endDate: '2026-12-01' }, 400, 'invalid_date_range'],
    [{ startDate: '2026-02-30', endDate: '2026-03-01' }, 400, 'invalid_date_range'],
    [{ startDate: '2026-01-01', endDate: '2026-04-01' }, 400, 'date_range_too_large'],
    [{ startDate: recentStart, endDate: futureDate }, 400, 'end_date_in_future'],
    [{ startDate: '2026-12-01', endDate: '2026-12-10', sources: [] }, 400, 'invalid_sources'],
    [{ startDate: '2026-12-01', endDate: '2026-12-10', sources: ['bing'] }, 400, 'invalid_sources'],
    [{ startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 34 }, 400, 'invalid_max_products'],
    [{ startDate: '2026-12-01', endDate: '2026-12-10', maxProducts: 0 }, 400, 'invalid_max_products'],
  ];
  for (const [body, status, code] of cases) {
    const response = await h.request('POST', '/analytics/refresh', body);
    assert.equal(response.status, status, JSON.stringify(body));
    assert.equal(response.body.success, false);
    assert.equal(response.body.code, code, JSON.stringify(body));
  }
  assert.equal(fixture.readLog().length, logBefore, 'validation failures never invoke providers');
  assert.equal(h.store.readState().evidence.length, 0);
}));
