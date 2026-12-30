import { API_BASE_URL } from "../config/api";
import { getAdminAuthHeaders, readApiError } from "./adminApi";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...getAdminAuthHeaders(),
      ...(init?.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || await readApiError(response, "Request failed."));
  }
  return (data.data ?? data) as T;
}

export const fetchAIGrowthOverview = () => req<any>("/api/ai-growth-engine/overview");
export const fetchSeoOverview = () => req<any>("/api/ai-growth-engine/seo/overview");
export const fetchAIEvidence = () => req<any[]>("/api/ai-growth-engine/evidence");
export const fetchAIAssignments = () => req<any[]>("/api/ai-growth-engine/assignments");
export const fetchAIJobs = () => req<any[]>("/api/ai-growth-engine/jobs");
export const fetchAIProposals = () => req<any[]>("/api/ai-growth-engine/proposals?currentOnly=true");
export const fetchAIOpportunities = () => req<any[]>("/api/ai-growth-engine/opportunities?currentOnly=true");
export const fetchAIActivity = () => req<any[]>("/api/ai-growth-engine/activity");
export const fetchAIUsage = () => req<any[]>("/api/ai-growth-engine/usage");
export const fetchAIConfig = () => req<any[]>("/api/ai-growth-engine/config");
export const fetchAnalyticsStatus = () => req<any>("/api/ai-growth-engine/analytics/status");
export const fetchAIGeneration = () => req<any>("/api/ai-growth-engine/generation");
export const generateAIProposal = (payload:{opportunityId:string;idempotencyKey:string;target?:{kind:string;sourceId?:string}}) => req<any>("/api/ai-growth-engine/generation",{method:"POST",body:JSON.stringify(payload)});
export const fetchSeoMonitoring = () => req<any>("/api/ai-growth-engine/monitoring");
export const saveSeoMonitoring = (payload:any) => req<any>("/api/ai-growth-engine/monitoring",{method:"PUT",body:JSON.stringify(payload)});
export const runSeoMonitoring = (idempotencyKey:string) => req<any>("/api/ai-growth-engine/monitoring/run",{method:"POST",body:JSON.stringify({idempotencyKey})});

export interface RefreshAnalyticsEnvelope {
  success: boolean;
  httpStatus: number;
  data: any | null;
  message: string;
  code: string;
}

export const refreshSeoAnalytics = async (payload: { startDate: string; endDate: string; sources?: string[]; maxProducts?: number; forceRefresh?: boolean }): Promise<RefreshAnalyticsEnvelope> => {
  const response = await fetch(`${API_BASE_URL}/api/ai-growth-engine/analytics/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAdminAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  return {
    success: response.ok && body?.success !== false,
    httpStatus: response.status,
    data: body?.data ?? null,
    message: body?.message || (response.ok ? "" : await readApiError(response, "Live analytics refresh failed.")),
    code: body?.code || "",
  };
};

export const runSeoAnalysis = (payload: { assignmentTitle?: string; includeRetainedEvidence?: boolean; maxProducts?: number }) =>
  req<any>("/api/ai-growth-engine/seo/run", { method: "POST", body: JSON.stringify(payload) });

export const importSeoEvidence = async (file: File, meta: Record<string, string>) => {
  const form = new FormData();
  form.append("file", file);
  Object.entries(meta).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") form.append(k, v); });
  return req<any>("/api/ai-growth-engine/seo/import-evidence", { method: "POST", body: form });
};

export const reviewAIProposal = (id: string, payload: { status: string; reviewNotes?: string; expectedRevision?: number }) =>
  req<any>(`/api/ai-growth-engine/proposals/${encodeURIComponent(id)}/review`, { method: "POST", body: JSON.stringify(payload) });

export const saveAIConfig = (agentId: string, payload: any) =>
  req<any>(`/api/ai-growth-engine/config/${encodeURIComponent(agentId)}`, { method: "PUT", body: JSON.stringify(payload) });
