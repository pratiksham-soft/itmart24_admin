const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createHarness } = require('./helpers/aiGrowthHarness');
const isolated = fn => async () => { const h = createHarness(); try { await fn(h); } finally { h.close(); } };

const fixtureScript = path.resolve(__dirname, 'fixtures/fakeAnalyticsMcp.js');
const sha256 = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');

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

const toolCalls = (fixture, name) => fixture.readLog().filter(entry => entry.method === 'tools/call' && entry.params && entry.params.name === name);

test('02A-R1-01: GA4 retrieval scopes to the exact web stream, uses full-regexp landing filter, and records metadata-validated timezone', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  const pathname = new URL(h.product.productUrl).pathname.replace(/\/+$/, '');
  const handle = pathname.split('/').filter(Boolean).pop();
  fixture.writeScenario({
    ga4PropertyTimezone: 'Asia/Kolkata',
    ga4ReportTimezone: 'Asia/Kolkata',
    ga4Rows: [{ landing: pathname, metrics: [8, 5, 0.625] }],
  });

  const response = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  const result = response.body.data.results[0];
  assert.equal(result.provider, 'ga4');
  assert.equal(result.status, 'success');
  assert.equal(result.attemptedRequestCount, 2);
  assert.equal(result.successfulRequestCount, 2);
  assert.equal(result.failedRequestCount, 0);

  const metadataCalls = toolCalls(fixture, 'get_property_details');
  const reportCalls = toolCalls(fixture, 'run_report');
  assert.equal(metadataCalls.length, 1);
  assert.equal(metadataCalls[0].params.arguments.property_id, '509815873');
  assert.equal(reportCalls.length, 1);
  const args = reportCalls[0].params.arguments;
  assert.equal(args.property_id, '509815873');
  assert.equal(args.limit, 200);
  const expressions = args.dimension_filter.and_group.expressions;
  assert.deepEqual(
    expressions.find(e => e.filter?.field_name === 'streamId'),
    { filter: { field_name: 'streamId', string_filter: { match_type: 'EXACT', value: '12332876645' } } }
  );
  const landingFilter = expressions.find(e => e.filter?.field_name === 'landingPagePlusQueryString');
  assert.equal(landingFilter.filter.string_filter.match_type, 'FULL_REGEXP');
  assert.ok(landingFilter.filter.string_filter.value.includes(handle));
  assert.match(landingFilter.filter.string_filter.value, /^\^\/products\/\(\?:/);
  assert.ok(!expressions.some(e => e.filter?.string_filter?.match_type === 'REGEXP'));

  const state = h.store.readState();
  const evidence = state.evidence.find(e => e.id === result.evidenceId);
  assert.equal(evidence.timezone, 'Asia/Kolkata');
  assert.match(evidence.notes, /validated against get_property_details\.time_zone and run_report\.metadata\.time_zone/i);
  assert.equal(evidence.providerRequestCount, 2);
  assert.equal(state.analyticsStatus.ga4.lastVerifiedTimezone, 'Asia/Kolkata');
  assert.equal(state.analyticsStatus.ga4.lastAttemptedRequestCount, 2);
  assert.equal(state.analyticsStatus.ga4.lastSuccessfulRequestCount, 2);
  assert.equal(state.analyticsStatus.ga4.lastFailedRequestCount, 0);
}));

test('02A-R1-02: GA4 rejects missing, mismatched, or unverified timezone metadata without storing evidence', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  const pathname = new URL(h.product.productUrl).pathname.replace(/\/+$/, '');

  fixture.writeScenario({ ga4PropertyTimezone: null, ga4ReportTimezone: null, ga4Rows: [{ landing: pathname, metrics: [1, 1, 1] }] });
  const missingProperty = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(missingProperty.status, 502);
  assert.equal(missingProperty.body.success, false);
  const missingResult = missingProperty.body.data.results[0];
  assert.equal(missingResult.status, 'error');
  assert.equal(missingResult.code, 'ga4_timezone_unavailable');
  assert.equal(missingResult.attemptedRequestCount, 1);
  assert.equal(missingResult.successfulRequestCount, 1, 'the metadata RPC itself succeeded even though its payload failed validation');
  assert.equal(missingResult.failedRequestCount, 0);
  assert.equal(missingResult.evidenceId, null);
  assert.equal(toolCalls(fixture, 'run_report').length, 0, 'report must not run when property timezone is not authoritative');
  let state = h.store.readState();
  assert.equal(state.evidence.length, 0);
  assert.equal(state.analyticsCache.length, 0, 'failed timezone verification must not create a cache entry');
  assert.equal(state.analyticsStatus.ga4.lastVerifiedTimezone, null);
  assert.equal(state.analyticsStatus.ga4.lastAttemptedRequestCount, 1);
  assert.equal(state.analyticsStatus.ga4.lastSuccessfulRequestCount, 1);
  assert.equal(state.analyticsStatus.ga4.lastFailedRequestCount, 0);

  fixture.writeScenario({ ga4PropertyTimezone: 'Asia/Kolkata', ga4ReportTimezone: 'America/Los_Angeles', ga4Rows: [{ landing: pathname, metrics: [1, 1, 1] }] });
  const mismatch = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(mismatch.status, 502);
  const mismatchResult = mismatch.body.data.results[0];
  assert.equal(mismatchResult.code, 'ga4_timezone_mismatch');
  assert.equal(mismatchResult.attemptedRequestCount, 2);
  assert.equal(mismatchResult.successfulRequestCount, 2);
  assert.equal(mismatchResult.failedRequestCount, 0);
  assert.equal(mismatchResult.evidenceId, null);
  state = h.store.readState();
  assert.equal(state.evidence.length, 0);
  assert.equal(state.analyticsCache.length, 0);
  assert.equal(state.analyticsStatus.ga4.lastVerifiedTimezone, null);
  assert.equal(state.analyticsStatus.ga4.lastAttemptedRequestCount, 2);
  assert.equal(state.analyticsStatus.ga4.lastSuccessfulRequestCount, 2);
  assert.equal(state.analyticsStatus.ga4.lastFailedRequestCount, 0);

  fixture.writeScenario({ ga4PropertyTimezone: 'Asia/Kolkata', ga4ReportTimezone: null, ga4Rows: [{ landing: pathname, metrics: [1, 1, 1] }] });
  const missingReport = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(missingReport.status, 502);
  assert.equal(missingReport.body.data.results[0].code, 'ga4_report_timezone_unavailable');
  assert.equal(missingReport.body.data.results[0].attemptedRequestCount, 2);
  assert.equal(missingReport.body.data.results[0].successfulRequestCount, 2);
  assert.equal(missingReport.body.data.results[0].failedRequestCount, 0);
  state = h.store.readState();
  assert.equal(state.evidence.length, 0);
  assert.equal(state.analyticsCache.length, 0);
}));

test('02A-R1-03: partial provider failures persist attempted, successful, and failed counts instead of collapsing them to zero or total attempts', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  const productUrl = h.product.productUrl;
  fixture.writeScenario({
    gscTotals: [{ clicks: 10, impressions: 100, ctr: 0.1, position: 5 }],
    gscPages: [{ page: productUrl, clicks: 10, impressions: 100, ctr: 0.1, position: 5 }],
    gscFailOnCall: 2,
  });

  const response = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['gsc'], maxProducts: 1 });
  assert.equal(response.status, 502);
  assert.equal(response.body.success, false);
  const result = response.body.data.results[0];
  assert.equal(result.provider, 'gsc');
  assert.equal(result.status, 'error');
  assert.equal(result.code, '503');
  assert.equal(result.requestCount, 2);
  assert.equal(result.attemptedRequestCount, 2);
  assert.equal(result.successfulRequestCount, 1);
  assert.equal(result.failedRequestCount, 1);
  assert.equal(result.evidenceId, null);
  const state = h.store.readState();
  assert.equal(state.evidence.length, 0);
  assert.equal(state.analyticsStatus.gsc.lastRequestCount, 2);
  assert.equal(state.analyticsStatus.gsc.lastAttemptedRequestCount, 2);
  assert.equal(state.analyticsStatus.gsc.lastSuccessfulRequestCount, 1);
  assert.equal(state.analyticsStatus.gsc.lastFailedRequestCount, 1);
  assert.ok(state.analyticsStatus.gsc.lastError.includes('fixture failure on GSC call 2'));
  assert.equal(toolCalls(fixture, 'query_search_analytics').length, 2, 'failure on page query stops before query+page call');

  fixture.writeScenario({ ga4PropertyTimezone: 'UTC', ga4ReportTimezone: 'UTC', ga4FailOnReportCall: 1, ga4Rows: [] });
  const ga4Response = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(ga4Response.status, 502);
  assert.equal(ga4Response.body.success, false);
  const ga4Result = ga4Response.body.data.results[0];
  assert.equal(ga4Result.provider, 'ga4');
  assert.equal(ga4Result.code, '503');
  assert.equal(ga4Result.requestCount, 2);
  assert.equal(ga4Result.attemptedRequestCount, 2);
  assert.equal(ga4Result.successfulRequestCount, 1);
  assert.equal(ga4Result.failedRequestCount, 1);
  assert.equal(ga4Result.evidenceId, null);
  const afterGa4Failure = h.store.readState();
  assert.equal(afterGa4Failure.evidence.length, 0);
  assert.equal(afterGa4Failure.analyticsCache.length, 0);
  assert.equal(afterGa4Failure.analyticsStatus.ga4.lastAttemptedRequestCount, 2);
  assert.equal(afterGa4Failure.analyticsStatus.ga4.lastSuccessfulRequestCount, 1);
  assert.equal(afterGa4Failure.analyticsStatus.ga4.lastFailedRequestCount, 1);
  assert.equal(afterGa4Failure.analyticsStatus.ga4.lastVerifiedTimezone, null);
  const status = await h.request('GET', '/analytics/status');
  assert.equal(status.body.data.providers.ga4.timezone, null);
}));

test('02A-R1-04: pre-R1 GA4 property-wide cache entries are not reused by the corrected query/stream/version identity', isolated(async h => {
  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  const pathname = new URL(h.product.productUrl).pathname.replace(/\/+$/, '');
  fixture.writeScenario({ ga4PropertyTimezone: 'UTC', ga4ReportTimezone: 'UTC', ga4Rows: [{ landing: pathname, metrics: [2, 1, 0.5] }] });

  const state = h.store.readState();
  const u = new URL(h.product.productUrl);
  const normalized = `${u.protocol}//${u.hostname.toLowerCase()}${u.pathname.replace(/\/+$/, '') || '/'}`;
  const cohortFingerprint = sha256({ urls: [normalized], maxProducts: 1 });
  const oldKey = sha256({ provider: 'ga4', startDate: '2026-12-01', endDate: '2026-12-10', cohortFingerprint, queryVersion: 1 });
  state.analyticsCache = [{
    key: oldKey,
    provider: 'ga4',
    startDate: '2026-12-01',
    endDate: '2026-12-10',
    cohortFingerprint,
    evidenceId: null,
    fetchedAt: '2026-12-20T00:00:00.000Z',
    expiresAt: '2099-01-01T00:00:00.000Z',
    rowCount: 0,
    warnings: [],
    metadata: { marker: 'pre-r1-property-wide-cache' },
  }];
  h.store.writeState(state);

  const response = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 1 });
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  const result = response.body.data.results[0];
  assert.equal(result.cached, false, 'pre-R1 cache must not satisfy the corrected GA4 query');
  assert.equal(result.status, 'success');
  assert.equal(result.attemptedRequestCount, 2);
  assert.ok(toolCalls(fixture, 'get_property_details').length === 1);
  assert.ok(toolCalls(fixture, 'run_report').length === 1);
  const after = h.store.readState();
  const newCache = after.analyticsCache.find(e => e.provider === 'ga4' && e.queryVersion === 2);
  assert.ok(newCache);
  assert.notEqual(newCache.key, oldKey);
  assert.equal(newCache.timezone, 'UTC');
  assert.equal(newCache.key, sha256({ provider: 'ga4', startDate: '2026-12-01', endDate: '2026-12-10', cohortFingerprint, queryVersion: 2 }));

  const gscState = h.store.readState();
  const gscKey = sha256({ provider: 'gsc', startDate: '2026-12-01', endDate: '2026-12-10', cohortFingerprint, queryVersion: 1 });
  gscState.analyticsCache = gscState.analyticsCache.filter(e => e.provider !== 'gsc');
  gscState.analyticsCache.push({
    key: gscKey,
    provider: 'gsc',
    startDate: '2026-12-01',
    endDate: '2026-12-10',
    cohortFingerprint,
    evidenceId: null,
    fetchedAt: '2026-12-20T00:00:00.000Z',
    expiresAt: '2099-01-01T00:00:00.000Z',
    rowCount: 1,
    warnings: [],
    metadata: { marker: 'gsc-version-1-compatible' },
  });
  h.store.writeState(gscState);
  const gscResponse = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['gsc'], maxProducts: 1 });
  assert.equal(gscResponse.status, 200);
  assert.equal(gscResponse.body.data.results[0].status, 'cached', 'GSC cache identity/version remains compatible');
  assert.equal(toolCalls(fixture, 'query_search_analytics').length, 0);
}));

test('02A-R1-05: cohort recovers EZ Design Home canonical identity from authoritative publication inventory and uses all 33 product URLs', isolated(async h => {
  const cohort = h.seo.loadRetainedCohort();
  assert.equal(cohort.products.length, 33);
  const ez = cohort.products.find(p => p.productName === 'EZ Design Home');
  assert.ok(ez, 'EZ Design Home must remain in the retained cohort');
  assert.equal(ez.handle, 'ez-design-home-ai-tools');
  assert.equal(ez.productUrl, 'https://itmart24.com/products/ez-design-home-ai-tools');
  assert.equal(ez.shopifyId, '9956702028015');
  assert.equal(ez.adminId, 'registration_0ecb1d6a4a114c47be2c57cd07031835');
  assert.equal(ez.category, 'AI Tools');
  assert.equal(ez.subcategory, 'Creative AI');
  assert.equal(ez.vendorName, 'EZ Design Home');
  assert.equal(ez.vendorId, 'AftcwPcWb1cjBY2ocIBITQRMPtH2');
  assert.match(ez.sourceEvidence, /vendor-seo-04-final-release-and-publication\/UPDATED_VENDOR_PRODUCT_INVENTORY\.csv/);
  assert.ok(cohort.sources.some(s => s.endsWith(path.join('vendor-seo-04-final-release-and-publication', 'UPDATED_VENDOR_PRODUCT_INVENTORY.csv'))));
  assert.equal(cohort.warnings.length, 0);
  assert.equal(new Set(cohort.products.map(p => p.productUrl).filter(Boolean)).size, 33, 'recovered identity must not introduce duplicate product URLs');
  for (const product of cohort.products) {
    assert.ok(product.productUrl, `${product.productName} must have a canonical product URL`);
    assert.ok(product.handle, `${product.productName} must have a handle`);
    assert.match(product.productUrl, /^https:\/\/itmart24\.com\/products\/[^/]+$/);
  }

  const fixture = setupFixture(h);
  h.setEnv('AI_GROWTH_LIVE_ANALYTICS_ENABLED', 'true');
  fixture.writeScenario({ ga4PropertyTimezone: 'UTC', ga4ReportTimezone: 'UTC', ga4Rows: [] });
  const response = await h.request('POST', '/analytics/refresh', { startDate: '2026-12-01', endDate: '2026-12-10', sources: ['ga4'], maxProducts: 33 });
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.cohort.productsRequested, 33);
  assert.equal(response.body.data.cohort.productUrls, 33);
  const reportCalls = toolCalls(fixture, 'run_report');
  assert.ok(reportCalls.length >= 1);
  for (const call of reportCalls) {
    const expressions = call.params.arguments.dimension_filter.and_group.expressions;
    assert.ok(expressions.some(e => e.filter?.field_name === 'streamId' && e.filter.string_filter.value === '12332876645'));
    assert.ok(!expressions.some(e => e.filter?.string_filter?.match_type === 'REGEXP'));
  }
  const combined = reportCalls.map(call => call.params.arguments.dimension_filter.and_group.expressions
    .find(e => e.filter?.field_name === 'landingPagePlusQueryString')?.filter?.string_filter?.value || '').join('|');
  assert.ok(combined.includes('ez-design-home-ai-tools'));
}));
