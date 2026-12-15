import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { getAdminAuthHeaders } from "../../services/adminApi";

export type BodyOwnership = {
  ownershipState: string;
  bodyRevision?: number | null;
  bodyHash?: string | null;
  approverName?: string | null;
  approvedAt?: string | null;
  publicationStatus?: string | null;
  materialSourceChangeReviewStatus?: string | null;
};
export type BodyOwnershipStatus = {
  productId: string | null;
  state: "loading" | "unowned" | "protected" | "blocked" | "unavailable" | "unauthorized";
  ownership: BodyOwnership | null;
};

export function interpretBodyOwnershipStatus(productId: string, status: number, payload: unknown): BodyOwnershipStatus {
  const result = (state: BodyOwnershipStatus["state"], ownership: BodyOwnership | null = null): BodyOwnershipStatus =>
    ({ productId, state, ownership });
  if (status === 401 || status === 403) return result("unauthorized");
  if (status === 423) return result("blocked");
  if (status !== 200 || !payload || typeof payload !== "object") return result("unavailable");
  const response = payload as { success?: boolean; data?: { reason?: string; omitBodyHtml?: boolean; ownership?: BodyOwnership | null } };
  const data = response.data;
  if (response.success !== true || !data) return result("unavailable");
  if (data.reason === "unowned" && data.omitBodyHtml === false
    && (data.ownership === null || data.ownership?.ownershipState === "unowned")) return result("unowned");
  if (data.reason === "approvedOwned" && data.omitBodyHtml === true && data.ownership
    && typeof data.ownership.bodyHash === "string"
    && (data.ownership.bodyRevision == null || (Number.isSafeInteger(data.ownership.bodyRevision) && data.ownership.bodyRevision >= 0))
    && ["approverName", "approvedAt", "publicationStatus", "materialSourceChangeReviewStatus"].every(key => {
      const value = (data.ownership as unknown as Record<string, unknown>)[key];
      return value == null || typeof value === "string";
    })
    && ["approved", "publicationPending", "publicationConfirmed", "publicationUncertain", "reviewRequired"].includes(data.ownership.ownershipState)) {
    return result("protected", data.ownership);
  }
  if (data.reason === "protectionActive" && data.omitBodyHtml === true) return result("blocked");
  return result("unavailable");
}

export function useBodyOwnershipStatus(productId: string | null, isOpen: boolean): BodyOwnershipStatus {
  const [status, setStatus] = useState<BodyOwnershipStatus>({ productId: null, state: "loading", ownership: null });
  useEffect(() => {
    if (!isOpen || !productId) return;
    let current = true;
    const controller = new AbortController();
    setStatus({ productId, state: "loading", ownership: null });
    void (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/body/ownership`, {
          headers: getAdminAuthHeaders(), signal: controller.signal,
        });
        let payload: unknown = null;
        try { payload = await response.json(); } catch { /* Preserve HTTP safety/auth status even when JSON is invalid. */ }
        if (current) setStatus(interpretBodyOwnershipStatus(productId, response.status, payload));
      } catch {
        if (current) setStatus({ productId, state: "unavailable", ownership: null });
      }
    })();
    return () => { current = false; controller.abort(); };
  }, [productId, isOpen]);
  // A product switch must never render the previous product's status, even before effects run.
  return !isOpen || status.productId !== productId
    ? { productId, state: "loading", ownership: null } : status;
}
