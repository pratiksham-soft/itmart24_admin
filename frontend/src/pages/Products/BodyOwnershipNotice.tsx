import type { BodyOwnershipStatus } from "./useBodyOwnershipStatus";

export default function BodyOwnershipNotice({ status }: { status?: BodyOwnershipStatus | null }) {
  const state = status?.state ?? "loading";
  const ownership = status?.ownership;
  const messages = {
    loading: "Loading ownership and protection status…",
    unowned: "No body editorial ownership record. Status is confirmed unowned.",
    blocked: "An unresolved body operation is protected. Body changes remain blocked until reconciliation.",
    unavailable: "Ownership or protection status is unavailable. Do not treat this as unowned.",
    unauthorized: "Ownership status could not be read. Sign in with an authorized editorial account.",
    protected: "Approved editorial content is protected from routine body synchronization.",
  };
  return (
    <div role="status" className="rounded-xl border bg-gray-50 px-3 py-2 text-sm leading-6 text-gray-700 break-words dark:border-gray-800 dark:bg-gray-800/40 dark:text-gray-200">
      <p>{messages[state]}</p>
      {state === "protected" && ownership && (
        <div className="mt-1 space-y-1">
          <p><span className="font-semibold">State:</span> {ownership.ownershipState}</p>
          {ownership.bodyRevision != null && <p><span className="font-semibold">Body Revision:</span> {ownership.bodyRevision}</p>}
          {ownership.approverName && <p><span className="font-semibold">Approved By:</span> {ownership.approverName}</p>}
          {ownership.approvedAt && <p><span className="font-semibold">Approved At:</span> {ownership.approvedAt}</p>}
          {ownership.publicationStatus && <p><span className="font-semibold">Publication:</span> {ownership.publicationStatus}</p>}
          {ownership.materialSourceChangeReviewStatus && ownership.materialSourceChangeReviewStatus !== "none"
            && <p className="text-amber-600 dark:text-amber-400">Review Required: {ownership.materialSourceChangeReviewStatus}</p>}
        </div>
      )}
    </div>
  );
}
