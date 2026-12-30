import type { AiGrowthEngineState, ProvenanceStatus } from "./types";
import { isTestFixtureEvidence, normalizeEvidenceSourceType } from "./normalization";

const combine = (statuses: ProvenanceStatus[]): ProvenanceStatus =>
  statuses.includes("fixture") ? "fixture" : !statuses.length || statuses.includes("unclassified") ? "unclassified" : "genuine";

// A projection, not a destructive migration. Missing flags are not proof of genuine data.
export function classifyStateProvenance(state: AiGrowthEngineState): AiGrowthEngineState {
  const evidence = new Map<string, ProvenanceStatus>(state.evidence.map(e => {
    const rows = (e as any)._rows;
    const classifiable = normalizeEvidenceSourceType(e.sourceType) && Array.isArray(rows) && rows.length > 0 && rows.every(r => r && typeof r === "object" && !Array.isArray(r));
    return [e.id, isTestFixtureEvidence(e) ? "fixture" : classifiable ? "genuine" : "unclassified"];
  }));
  const evidenceStatus = (id: string): ProvenanceStatus =>
    id === "retained:phase-4a-baseline" ? "genuine" : evidence.get(id) || "unclassified";
  const assignments = new Map<string, ProvenanceStatus>();
  const classifyAssignment = (a: any): ProvenanceStatus => {
    const statuses = (Array.isArray(a.evidenceIds) ? a.evidenceIds : []).map(evidenceStatus);
    // Conflicting child evidence also taints its assignment and siblings. A false
    // or absent legacy boolean must not override an actual fixture relationship.
    const related = [...state.jobs, ...state.opportunities, ...state.proposals, ...state.snapshots].filter(r => r.assignmentId === a.id);
    for (const child of related as any[]) {
      if (child.isTestFixtureDerived === true) statuses.push("fixture");
      for (const id of [...(child.evidenceRefs || []), ...(child.sourceEvidenceIds || []), ...(child.contributingEvidenceIds || [])]) statuses.push(evidenceStatus(id));
    }
    if (a.isTestFixtureDerived === true) statuses.push("fixture");
    if (a.configSnapshot?.includeRetainedEvidence === true) statuses.push("genuine");
    return combine(statuses);
  };
  const projectedAssignments = state.assignments.map(a => {
    const provenanceStatus = classifyAssignment(a); assignments.set(a.id, provenanceStatus);
    return { ...a, provenanceStatus, isTestFixtureDerived: provenanceStatus === "fixture" };
  });
  const classify = (row: any, ids: string[] = []): ProvenanceStatus => {
    const statuses: ProvenanceStatus[] = ids.map(evidenceStatus);
    if (row.assignmentId) statuses.push(assignments.get(row.assignmentId) || "unclassified");
    if (row.isTestFixtureDerived === true) statuses.push("fixture");
    return combine(statuses);
  };
  const project = <T extends { assignmentId: string; isTestFixtureDerived?: boolean }>(row: T, ids: string[] = []) => {
    const provenanceStatus = classify(row, ids);
    return { ...row, provenanceStatus, isTestFixtureDerived: provenanceStatus === "fixture" };
  };
  return {
    ...state,
    assignments: projectedAssignments,
    jobs: state.jobs.map(j => project(j)),
    opportunities: state.opportunities.map(o => project(o, o.contributingEvidenceIds || [])),
    proposals: state.proposals.map(p => project(p, p.evidenceRefs || [])),
    snapshots: state.snapshots.map(s => project(s, s.sourceEvidenceIds || [])),
  };
}

export interface VisibilityOptions { includeTestFixtures?: boolean; includeQuarantined?: boolean; currentOnly?: boolean }
export const isVisible = (row: { provenanceStatus?: ProvenanceStatus }, opts: VisibilityOptions = {}) =>
  row.provenanceStatus === "genuine" || (row.provenanceStatus === "fixture" && opts.includeTestFixtures === true) || (row.provenanceStatus === "unclassified" && opts.includeQuarantined === true);

export function currentAssignmentIds(state: AiGrowthEngineState, opts: VisibilityOptions = {}): Set<string> {
  return new Set(state.assignments.filter(a => a.status === "completed" && !a.supersededByAssignmentId && isVisible(a, opts)).map(a => a.id));
}
