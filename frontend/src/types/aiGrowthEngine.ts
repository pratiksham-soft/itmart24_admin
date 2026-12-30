export type AIAgentStatus = "functional" | "planned" | "disabled";
export type AIJobStatus = "queued" | "running" | "paused" | "cancelled" | "completed" | "failed";

export interface AIGrowthOverview {
  agent: { id: string; name: string; status: string; implementation: string };
  cohort: { count: number; sources: string[]; warnings: string[]; products: any[] };
  retainedEvidence: { sources: string[]; warnings: string[]; dateRanges: Record<string, any>; pageMetricRows: number; queryMetricRows: number };
  importedEvidence: any[];
  recentAssignments: any[];
  recentJobs: any[];
  opportunities: any[];
  proposals: any[];
  integrationStatus: Record<string, string>;
  agents: Array<{ id: string; name: string; status: AIAgentStatus; description: string }>;
  counts: Record<string, number>;
}
