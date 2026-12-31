// Pure frontend regression coverage: actual modules, no app bootstrap or provider/database access.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { createRequire } = require('node:module');
const { loadFrontend } = require('./helpers/aiGrowthHarness');

const frontendRequire = createRequire(path.resolve(__dirname, '../../frontend/package.json'));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');
const ui = loadFrontend('pages/AIGrowthEngine/growthUi.ts');
const conflicts = [
  {
    id: 'fixture-derived', opportunityType: 'striking_distance', qualification: 'qualified',
    isTestFixtureDerived: true, provenanceStatus: 'genuine',
    contributingEvidenceIds: ['isolated-evidence'], metrics: { impressions: 1000 },
  },
  { id: 'fixture-provenance', opportunityType: 'striking_distance', qualification: 'qualified', provenanceStatus: 'fixture' },
  { id: 'unclassified-provenance', opportunityType: 'striking_distance', qualification: 'qualified', provenanceStatus: 'unclassified' },
  { id: 'fixture-flags', opportunityType: 'content_refresh', provenanceStatus: 'fixture', evidence: { searchMetricsPresent: true, technicalSignalsPresent: true } },
];
const genuine = {
  id: 'genuine', opportunityType: 'striking_distance', provenanceStatus: 'genuine',
  contributingEvidenceIds: ['isolated-evidence'], metrics: { clicks: 20, impressions: 1000 },
};
const legacy = { id: 'legacy', opportunityType: 'striking_distance', qualification: 'qualified' };
const gap = { id: 'gap', opportunityType: 'measurement_gap', isTestFixtureDerived: true, qualification: 'qualified' };

for (const [index, record] of conflicts.entries()) {
  test(`UI-PROV-${String.fromCharCode(65 + index)} explicit ${record.id} cannot use a legacy promotion path`, () => {
    assert.equal(ui.classifyOpportunity(record), 'other');
    assert.deepEqual(ui.getOpportunityCounts([record]), { total: 1, measurementGaps: 0, evidenceQualified: 0, other: 1 });
  });
}

test('UI-PROV-E genuine evidence-backed and explicitly genuine qualified opportunities remain qualified', () => {
  assert.equal(ui.classifyOpportunity(genuine), 'evidence_qualified');
  assert.equal(ui.classifyOpportunity({ ...legacy, provenanceStatus: 'genuine' }), 'evidence_qualified');
});

test('UI-PROV-F legacy compatibility survives absent provenance without explicit conflict', () => {
  for (const record of [legacy, { ...legacy, provenanceStatus: null }, {
    id: 'legacy-flags', opportunityType: 'content_refresh', evidence: { technicalSignalsPresent: true },
  }]) assert.equal(ui.classifyOpportunity(record), 'evidence_qualified');
});

test('UI-PROV-G measurement gaps retain their classification and are never actionable', () => {
  assert.equal(ui.classifyOpportunity(gap), 'measurement_gap');
  assert.deepEqual(ui.getOpportunityCounts([gap]), { total: 1, measurementGaps: 1, evidenceQualified: 0, other: 0 });
});

test('UI-PROV-H missing or ambiguous evidence stays conservative', () => {
  for (const record of [null, undefined, { id: 'missing', opportunityType: 'content_refresh' },
    { ...genuine, contributingEvidenceIds: [] },
    { ...genuine, metrics: { clicks: null, impressions: null } },
    { ...genuine, provenanceStatus: 'unclassified' },
  ]) assert.equal(ui.classifyOpportunity(record), 'other');
});

test('UI-PROV-I every legacy evidence flag respects explicit non-genuine and fixture exclusions', () => {
  for (const flag of ['searchMetricsPresent', 'ga4MetricsPresent', 'cohortEvidencePresent', 'technicalSignalsPresent']) {
    for (const provenanceStatus of ['fixture', 'unclassified', 'unknown', 'mixed', '']) {
      assert.equal(ui.classifyOpportunity({ id: 'conflict', opportunityType: 'content_refresh', provenanceStatus,
        evidence: { [flag]: true } }), 'other', `${flag} / ${provenanceStatus}`);
    }
    assert.equal(ui.classifyOpportunity({ id: 'derived', opportunityType: 'content_refresh',
      isTestFixtureDerived: true, evidence: { [flag]: true } }), 'other', flag);
  }
});

function walk(node) {
  if (Array.isArray(node)) return node.flatMap(walk);
  if (!node || typeof node !== 'object') return [];
  return [node, ...[].concat(node.props?.children || []).flatMap(walk)];
}

function renderGroups(records) {
  let index = 0;
  const states = [{ cohort: { products: [] } }, records, null, false];
  const unavailable = () => { throw new Error('No API dispatch is permitted in this pure rendering test'); };
  const Page = loadFrontend('pages/AIGrowthEngine/pages/SeoOpportunitiesPage.tsx', {
    react: { ...React, useEffect() {}, useState() { return [states[index++], () => {}]; } },
    '../../../services/aiGrowthEngine.service': { fetchSeoOverview: unavailable, fetchAIOpportunities: unavailable },
    '../growthUi': ui,
  }).default;
  const tree = Page();
  const groups = walk(tree).filter(node => node.type === 'div' && node.props.className === 'mt-5');
  const ids = groups.map(group => walk(group).filter(node => node.type === 'tr' && node.key !== null).map(node => node.key));
  return { ids, markup: renderToStaticMarkup(tree) };
}

test('UI-PROV-J actual opportunity groups and shared actionable counters agree', () => {
  assert.deepEqual(ui.getOpportunityCounts(conflicts), { total: 4, measurementGaps: 0, evidenceQualified: 0, other: 4 });
  const onlyConflicts = renderGroups(conflicts);
  assert.deepEqual(onlyConflicts.ids, [[], [], conflicts.map(record => record.id)]);
  assert.match(onlyConflicts.markup, /Evidence-qualified: 0/);
  assert.match(onlyConflicts.markup, /Other: 4/);

  const mixed = [...conflicts, genuine, legacy, gap];
  assert.deepEqual(ui.getOpportunityCounts(mixed), { total: 7, measurementGaps: 1, evidenceQualified: 2, other: 4 });
  const displayed = renderGroups(mixed);
  assert.deepEqual(displayed.ids, [['genuine', 'legacy'], ['gap'], conflicts.map(record => record.id)]);
  assert.match(displayed.markup, /Evidence-qualified: 2/);
  assert.match(displayed.markup, /Measurement gaps: 1/);
  assert.match(displayed.markup, /Other: 4/);
});
