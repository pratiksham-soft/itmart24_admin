export type AIAgentStatus = "functional" | "planned" | "disabled";
export type AIJobStatus = "queued" | "running" | "paused" | "cancelled" | "completed" | "failed";

export interface AIAgent {
  id: string;
  name: string;
  status: AIAgentStatus | string;
  description?: string;
  implementation?: string;
}

export interface SEOOpportunityMetrics {
  clicks?: number | null;
  impressions?: number | null;
  ctr?: number | null;
  position?: number | null;
  sessions?: number | null;
  engagedSessions?: number | null;
  [key: string]: unknown;
}

export interface SEOOpportunity {
  id: string;
  assignmentId?: string;
  productId?: string;
  productKey?: string;
  productName?: string;
  productUrl?: string | null;
  opportunityType: string;
  title?: string;
  whyImportant?: string;
  priorityBand?: string;
  priorityScore?: number;
  recommendation?: string;
  proposedActions?: string[];
  evidenceSummary?: string[];
  measurementStatus?: string;
  primarySearchSourceType?: string | null;
  provenanceStatus?: string;
  contributingEvidenceIds?: string[];
  contributingSourceTypes?: string[];
  availableEvidenceIds?: string[];
  reportingPeriods?: Array<Record<string, unknown>>;
  metricProvenance?: Record<string, unknown>;
  sourceBreakdown?: Array<Record<string, unknown>>;
  discardedEvidence?: Array<Record<string, unknown>>;
  isTestFixtureDerived?: boolean;
  baselineSnapshotId?: string | null;
  latestComparison?: Record<string, unknown> | null;
  metrics?: SEOOpportunityMetrics;
  /** Legacy/alternate qualification flags retained for compatibility; not emitted by the accepted backend opportunity contract. */
  evidence?: { searchMetricsPresent?: boolean; ga4MetricsPresent?: boolean; cohortEvidencePresent?: boolean; technicalSignalsPresent?: boolean };
  qualification?: string;
  unknowns?: string[];
  [key: string]: unknown;
}

export interface AIGrowthOverview {
  agent: { id: string; name: string; status: string; implementation: string };
  cohort: { count: number; sources: string[]; warnings: string[]; products: any[] };
  retainedEvidence: { sources: string[]; warnings: string[]; dateRanges: Record<string, any>; pageMetricRows: number; queryMetricRows: number };
  importedEvidence: any[];
  recentAssignments: any[];
  recentJobs: any[];
  opportunities: SEOOpportunity[] | any[];
  proposals: any[];
  integrationStatus: Record<string, string>;
  agents: AIAgent[];
  counts: Record<string, number>;
  monitoring?: { enabled?: boolean; paused?: boolean; lastRunAt?: string | null; lastSuccessfulRunAt?: string | null };
}

export interface SeoMonitoringStatus {
  config?: {
    enabled?: boolean;
    paused?: boolean;
    nextRunAt?: string | null;
    revision?: number;
    [key: string]: unknown;
  };
  lastSuccess?: { completed_at?: string | null; status?: string | null; [key: string]: unknown } | null;
  lastAttempt?: { completed_at?: string | null; started_at?: string | null; attempted_at?: string | null; status?: string | null; [key: string]: unknown } | null;
  runtimeAuthorized?: boolean;
  workerEnabled?: boolean;
  [key: string]: unknown;
}

export interface AnalyticsProviderStatus {
  connectionStatus?: string;
  propertyIdentity?: string;
  lastError?: string | null;
  [key: string]: unknown;
}

export interface AnalyticsStatus {
  providers?: {
    gsc?: AnalyticsProviderStatus;
    ga4?: AnalyticsProviderStatus;
    [key: string]: AnalyticsProviderStatus | undefined;
  };
  [key: string]: unknown;
}
