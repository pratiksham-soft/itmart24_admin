import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { getAdminAuthHeaders } from "../../services/adminApi";

// A receipt belongs to the exact serialized inputs, including identity and baseline.
// Edits hide it immediately; late responses cannot restore an older receipt.
export function useSeoProposalPreview(proposal: Record<string, unknown>, invalidationKey = JSON.stringify(proposal)) {
  const key = invalidationKey;
  const payload = JSON.stringify(proposal);
  const currentKey = useRef(key);
  currentKey.current = key;
  const serial = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const [receipt, setReceipt] = useState<{ key: string; preview: any; exportJson: string } | null>(null);
  const [validating, setValidating] = useState(false);
  useEffect(() => {
    serial.current++;
    controller.current?.abort();
    setReceipt(null);
    setValidating(false);
    return () => { serial.current++; controller.current?.abort(); };
  }, [key]);

  const validate = async () => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const request = ++serial.current;
    setReceipt(null);
    setValidating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(String(proposal.resourceId))}/seo-copy/preview`, {
        method: "POST", headers: { "Content-Type": "application/json", ...getAdminAuthHeaders() },
        body: payload, cache: "no-store", signal: abort.signal,
      });
      const result = await response.json();
      if (request !== serial.current || currentKey.current !== key || abort.signal.aborted) return;
      if ((!response.ok && response.status !== 422) || !result.data) throw new Error(result.message || "Preview validation failed.");
      const preview = result.data;
      setReceipt({ key, preview, exportJson: JSON.stringify({
        exportClassification: preview.valid ? "review_only" : "rejected_review_only",
        productionReady: false, proposal: JSON.parse(payload), preview,
        reviewedProposalFingerprint: preview.proposalFingerprint,
        exportedAt: new Date().toISOString(),
      }, null, 2) });
    } catch (error) {
      if (request !== serial.current || currentKey.current !== key || abort.signal.aborted) return;
      setReceipt({ key, exportJson: "", preview: { valid: false, errors: [{ field: "preview", code: "preview_failed", message: error instanceof Error ? error.message : "Preview validation failed." }], warnings: [], diffs: [] } });
    } finally {
      if (request === serial.current && currentKey.current === key) setValidating(false);
    }
  };
  const active = receipt?.key === key ? receipt : null;
  return { preview: active?.preview ?? null, exportJson: active?.exportJson || null, validating, validate };
}
