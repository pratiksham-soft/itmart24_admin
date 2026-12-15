import { API_BASE_URL } from "../config/api";
import { getAdminAuthHeaders, readApiError } from "./adminApi";

export type Evidence = { title: string; excerpt: string; url?: string; origin?: "vendor" | "official" | "admin"; fetchedAt?: string };
export type ProsConsPoint = { id: string; kind: "pro" | "con"; text: string; sourceIds: string[]; excerpt: string; appliesTo?: string; evidenceStatus: "verified" | "needs_verification" | "excluded"; reviewedBy?: number; reviewedAt?: string };
export type ProsConsDraft = { revision: number; pros: ProsConsPoint[]; cons: ProsConsPoint[]; evidence: Record<string, Evidence>; unresolvedQuestions: string[]; internalNotes?: string; inputFingerprint?: string; updatedAt: string };
export type Proposal = Omit<ProsConsDraft, "revision" | "updatedAt"> & { proposalId: string; baseRevision: number; accepted: boolean; outdated?: boolean; outcome: string };
export type EditorialRecord = {
  productId: string; draft: ProsConsDraft | null; stale: boolean; proposals: Proposal[];
  published: { revision: number; serializedPayload: string; shopifyMetafieldType: string; approvedAt: string } | null;
  remote: { type: string; value: string; status: string; onlineStoreUrl: string | null; exists: boolean } | null;
  baselineToken: string | null; shopifyError: string | null; hasShopifyLink: boolean;
  activeAttempt: { idempotencyKey: string; revision: number; state: string } | null;
  generationAvailable: boolean; generationMessage: string | null;
  job?: Job | null;
  permissions: { read: boolean; edit: boolean; publish: boolean };
};
export type Job = { jobId: string; status: "queued" | "running" | "succeeded" | "outdated" | "failed"; error?: string; proposalId?: string };
export type HistoryPage = { entries: Array<{ id: string; action: string; timestamp: string; actorId?: number; details?: Record<string, unknown> }>; lastId?: string };
type Result<T> = { success: boolean; data: T; message?: string };
export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
async function request<T>(path: string, method = "GET", body?: unknown): Promise<Result<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, { method, headers: { "Content-Type": "application/json", ...getAdminAuthHeaders() }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), cache: "no-store" });
  if (!response.ok) throw new ApiError(response.status === 401 ? "Your admin session has expired. Sign in again to continue." : await readApiError(response, "The editorial action could not be completed."), response.status);
  return response.json();
}
const base = (id: string) => `/api/products/${encodeURIComponent(id)}/pros-cons`;
export const prosConsApi = {
  getRecord: (id: string) => request<EditorialRecord>(base(id)),
  saveDraft: (id: string, draft: ProsConsDraft) => request<ProsConsDraft>(`${base(id)}/draft`, "PATCH", { ...draft, unresolvedQuestions: draft.unresolvedQuestions.map(q => q.trim()).filter(Boolean), expectedRevision: draft.revision }),
  generate: (id: string, requestId: string) => request<Job>(`${base(id)}/generate`, "POST", { requestId }),
  getJob: (id: string, jobId: string) => request<Job>(`${base(id)}/jobs/${encodeURIComponent(jobId)}`),
  acceptProposal: (id: string, proposalId: string, expectedBaseRevision: number) => request<ProsConsDraft>(`${base(id)}/proposals/${encodeURIComponent(proposalId)}/accept`, "POST", { expectedBaseRevision }),
  rejectProposal: (id: string, proposalId: string) => request<unknown>(`${base(id)}/proposals/${encodeURIComponent(proposalId)}/reject`, "POST", {}),
  publish: (id: string, body: { expectedRevision: number; idempotencyKey: string; baselineToken?: string | null; replaceExisting: boolean; allowSingleList: boolean }) => request<{ revision: number; message: string }>(`${base(id)}/publish`, "POST", body),
  history: (id: string, afterId?: string) => request<HistoryPage>(`${base(id)}/history${afterId ? `?afterId=${encodeURIComponent(afterId)}` : ""}`),
};
