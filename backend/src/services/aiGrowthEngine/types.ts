export type AgentId =
  | "seo_intelligence"
  | "product_intelligence"
  | "content_intelligence"
  | "social_marketing"
  | "vendor_growth_revenue";

export type AgentStatus = "functional" | "planned" | "disabled";

export type JobStatus =
  | "queued"
  | "running"
  | "paused"
  | "cancelled"
  | "completed"
  | "failed";

export type ProposalStatus = "draft" | "needs_review" | "approved" | "rejected" | "exported";

export type EvidenceSourceType = "gsc" | "ga4" | "bing" | "technical_seo" | "internal_analytics" | "product_catalog" | "manual_import" | "test_fixture";

export type MetricValue = number | null;

export type ProvenanceStatus = "genuine" | "fixture" | "unclassified";
export type MetricName = "clicks" | "impressions" | "ctr" | "position" | "sessions" | "engagedSessions";
export type MeasurementMetrics = Record<MetricName, MetricValue>;
export interface ReportingPeriod {
  evidenceId?: string;
  sourceType: EvidenceSourceType;
  sourceIdentity?: string | null;
  sourceLabel?: string;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  timezone?: string | null;
  grain?: "page_day" | "page_window";
  dimensions?: Record<string, string>;
}
export interface DiscardedEvidence extends ReportingPeriod { reason: string }
export interface SourceMetricGroup {
  sourceType: EvidenceSourceType;
  sourceIdentity: string | null;
  timezone: string | null;
  metrics: MeasurementMetrics;
  reportingPeriods: ReportingPeriod[];
  evidenceIds: string[];
}

export interface EvidenceRecord {
  id: string;
  sourceType: EvidenceSourceType;
  sourceLabel: string;
  importedAt: string;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  timezone?: string | null;
  sourceIdentity?: string | null;
  notes?: string;
  isTestFixture: boolean;
  rowCount: number;
  payloadRef?: string;
  validationWarnings?: string[];
  retrievalKey?: string | null;
  dataFingerprint?: string | null;
  retrievedAt?: string | null;
  providerRequestCount?: number | null;
  importFingerprint?: string;
}

export interface SeoPageMetric {
  url: string;
  page?: string;
  clicks: MetricValue;
  impressions: MetricValue;
  ctr: MetricValue;
  position: MetricValue;
  sessions?: MetricValue;
  engagedSessions?: MetricValue;
  engagementRate?: MetricValue;
  conversions?: MetricValue;
  sourceType: EvidenceSourceType;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  sourceIdentity?: string | null;
  timezone?: string | null;
  grain?: "page_day" | "page_window";
  dimensions?: Record<string, string>;
  evidenceId?: string;
  evidenceLabel?: string;
  rowIndex?: number;
}

export interface SeoQueryMetric {
  query: string;
  url?: string;
  clicks: MetricValue;
  impressions: MetricValue;
  ctr: MetricValue;
  position: MetricValue;
  sourceType: EvidenceSourceType;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
}

export interface CohortProduct {
  productKey: string;
  productName: string;
  adminId?: string | null;
  shopifyId?: string | null;
  handle?: string | null;
  productUrl?: string | null;
  category?: string | null;
  subcategory?: string | null;
  vendorName?: string | null;
  vendorId?: string | null;
  editorialStatus?: string | null;
  publicationStatus?: string | null;
  priorityRank?: number | null;
  priorityScore?: number | null;
  notes?: string | null;
  sourceEvidence?: string | null;
}

export interface SeoOpportunity {
  id: string;
  assignmentId: string;
  productKey: string;
  productName: string;
  productUrl?: string | null;
  priorityScore: number;
  priorityBand: "high" | "medium" | "low";
  opportunityType: string;
  title: string;
  whyImportant: string;
  evidenceSummary: string[];
  metrics: {
    clicks: MetricValue;
    impressions: MetricValue;
    ctr: MetricValue;
    position: MetricValue;
    sessions: MetricValue;
    engagedSessions: MetricValue;
  };
  unknowns: string[];
  recommendation: string;
  proposedActions: string[];
  measurementStatus: "baseline_recorded" | "awaiting_post_change_data" | "comparison_available" | "unknown";
  baselineSnapshotId?: string | null;
  provenanceStatus?: ProvenanceStatus;
  primarySearchSourceType?: EvidenceSourceType | null;
  availableEvidenceIds?: string[];
  discardedEvidence?: DiscardedEvidence[];
  sourceBreakdown?: SourceMetricGroup[];
  metricProvenance?: Partial<Record<MetricName, ReportingPeriod[]>>;
  contributingEvidenceIds?: string[];
  contributingSourceTypes?: EvidenceSourceType[];
  reportingPeriods?: Array<{ sourceType: EvidenceSourceType; dateRangeStart?: string | null; dateRangeEnd?: string | null; timezone?: string | null; sourceLabel?: string }>;
  isTestFixtureDerived?: boolean;
  latestComparison?: {
    baselineDateRange?: string | null;
    comparisonDateRange?: string | null;
    deltaClicks?: MetricValue;
    deltaImpressions?: MetricValue;
    deltaCtr?: MetricValue;
    deltaPosition?: MetricValue;
    outcome: "improved" | "declined" | "mixed" | "no_change" | "insufficient_data";
    summary: string;
  } | null;
}

export interface SeoProposalDraft {
  id: string;
  opportunityId: string;
  assignmentId: string;
  productKey: string;
  productName: string;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  evidenceRefs: string[];
  recommendation: string;
  rationale: string;
  unknowns: string[];
  targetFields: string[];
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  seoProposal?: Record<string, unknown>;
  validator: {
    valid: boolean;
    errors: Array<{ field: string; code: string; message: string }>;
    warnings: Array<{ field: string; code: string; message: string }>;
  };
  reviewNotes?: string | null;
  reviewRevision?: number;
  generation?: {kind:"ai_generated";bindingHash:string;requestKey:string;provider:string;model:string;responseId:string|null;requestId:string|null;generatedAt:string;editorialRevision:Record<string,unknown>;publicationStatus:"not_published";classification:"typed_product_review_only"|"advisory_only";changes:any[]};
  provenanceStatus?: ProvenanceStatus;
  isTestFixtureDerived?: boolean;
  contributingSourceTypes?: EvidenceSourceType[];
  reportingPeriods?: Array<{ sourceType: EvidenceSourceType; dateRangeStart?: string | null; dateRangeEnd?: string | null; timezone?: string | null; sourceLabel?: string }>;
}

export interface AgentAssignment {
  id: string;
  agentId: AgentId;
  title: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  requestedBy?: string | null;
  provenanceStatus?: ProvenanceStatus;
  idempotencyKey?: string | null;
  requestFingerprint?: string | null;
  evidenceIds: string[];
  cohortSize: number;
  configSnapshot: Record<string, unknown>;
  summary?: string | null;
  error?: string | null;
  pausedReason?: string | null;
  inputFingerprint?: string | null;
  includeTestFixtures?: boolean;
  isTestFixtureDerived?: boolean;
  supersededByAssignmentId?: string | null;
}

export interface AgentJob {
  id: string;
  assignmentId: string;
  agentId: AgentId;
  jobType: "seo_analysis" | "seo_ai_proposal" | "seo_ai_batch";
  generationBatch?: {occurrenceKey:string;maxProposals:number;attempts:number;owner?:string;leaseUntil?:string;retryAt?:string};
  status: JobStatus;
  createdAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  updatedAt: string;
  progress: number;
  provenanceStatus?: ProvenanceStatus;
  message?: string | null;
  error?: string | null;
  metrics: {
    evidenceRecords: number;
    productsAnalyzed: number;
    opportunitiesFound: number;
    proposalsGenerated: number;
  };
  inputFingerprint?: string | null;
  includeTestFixtures?: boolean;
  isTestFixtureDerived?: boolean;
}

export interface ActivityLogEntry {
  id: string;
  at: string;
  agentId: AgentId | "system";
  assignmentId?: string | null;
  jobId?: string | null;
  level: "info" | "warn" | "error";
  event: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface UsageLedgerEntry {
  id: string;
  at: string;
  agentId: AgentId;
  assignmentId?: string | null;
  provider?: string | null;
  model?: string | null;
  operation: string;
  requests: number;
  inputTokens: number | null;
  outputTokens: number | null;
  estimatedCostUsd: number | null;
  actualCostUsd: number | null;
  note: string;
}

export interface AgentConfig {
  aiGeneration?: import("./generation.config").GenerationConfig;
  agentId: AgentId;
  enabled: boolean;
  executionMode: "manual" | "scheduled" | "autonomous_disabled";
  provider: string;
  model: string;
  dailyJobLimit: number;
  maxRequestsPerAssignment: number;
  maxTokensPerAssignment: number;
  maxEstimatedCostUsdPerAssignment: number;
  scheduleCron?: string | null;
  notes?: string | null;
}

export interface MeasurementSnapshot {
  id: string;
  assignmentId: string;
  productKey: string;
  capturedAt: string;
  sourceEvidenceIds: string[];
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  sourceTypes?: EvidenceSourceType[];
  isTestFixtureDerived?: boolean;
  provenanceStatus?: ProvenanceStatus;
  reportingPeriods?: ReportingPeriod[];
  metricProvenance?: Partial<Record<MetricName, ReportingPeriod[]>>;
  primarySearchSourceType?: EvidenceSourceType | null;
  metrics: {
    clicks: MetricValue;
    impressions: MetricValue;
    ctr: MetricValue;
    position: MetricValue;
    sessions: MetricValue;
    engagedSessions: MetricValue;
  };
}


export type AnalyticsProviderId = "gsc" | "ga4";
export type AnalyticsConnectionStatus = "connected" | "configured_not_verified" | "configured_not_authorized" | "not_configured" | "error";

export interface AnalyticsProviderPersistedStatus {
  provider: AnalyticsProviderId;
  lastAttemptAt?: string | null;
  lastSuccessfulRetrievalAt?: string | null;
  lastError?: string | null;
  lastDateRangeStart?: string | null;
  lastDateRangeEnd?: string | null;
  lastRowCount?: number | null;
  lastWarnings?: string[];
  lastRequestCount?: number | null;
  lastAttemptedRequestCount?: number | null;
  lastSuccessfulRequestCount?: number | null;
  lastFailedRequestCount?: number | null;
  lastVerifiedTimezone?: string | null;
  lastSourceIdentity?: string | null;
  lastEvidenceId?: string | null;
}

export interface AnalyticsProviderStatus extends AnalyticsProviderPersistedStatus {
  provider: AnalyticsProviderId;
  label: string;
  connectionStatus: AnalyticsConnectionStatus;
  configured: boolean;
  liveRetrievalAuthorized: boolean;
  propertyIdentity: string;
  timezone: string | null;
  scope: string;
  cacheTtlMinutes: number;
  activeCacheEntries: number;
}

export interface AnalyticsCacheEntry {
  key: string;
  provider: AnalyticsProviderId;
  startDate: string;
  endDate: string;
  cohortFingerprint: string;
  fetchedAt: string;
  expiresAt: string;
  evidenceId: string | null;
  rowCount: number;
  requestCount: number;
  attemptedRequestCount?: number;
  successfulRequestCount?: number;
  failedRequestCount?: number;
  queryVersion?: number;
  timezone?: string | null;
  warnings: string[];
  metadata?: Record<string, unknown>;
}

export interface AiGrowthEngineState {
  version: 1;
  updatedAt: string;
  configs: AgentConfig[];
  evidence: EvidenceRecord[];
  assignments: AgentAssignment[];
  jobs: AgentJob[];
  proposals: SeoProposalDraft[];
  opportunities: SeoOpportunity[];
  activity: ActivityLogEntry[];
  usage: UsageLedgerEntry[];
  snapshots: MeasurementSnapshot[];
  analyticsStatus: Partial<Record<AnalyticsProviderId, AnalyticsProviderPersistedStatus>>;
  analyticsCache: AnalyticsCacheEntry[];
}
