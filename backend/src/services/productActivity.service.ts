import type { Firestore } from "firebase-admin/firestore";
const iso = (value: any) => value?.toDate?.()?.toISOString() || (typeof value === "string" ? value : null);
export async function getProductActivityPage(db: Firestore, productId: string, options: { limit?: number; before?: string } = {}, pool?: { query: (sql: string, args: any[]) => Promise<any> }) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(productId)) throw Object.assign(new Error("Invalid product ID"), { statusCode: 400 });
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options.limit) || 50)));
  if (options.before && !/^\d{13}_\d{3}_[A-Za-z0-9_-]{1,100}_[A-Za-z0-9_-]{1,100}$/.test(options.before)) throw Object.assign(new Error("Invalid activity cursor"), { statusCode: 400 });
  const product = await db.collection("products").doc(productId).get();
  if (!product.exists) throw Object.assign(new Error("Product not found"), { statusCode: 404 });
  if (!pool) throw new Error("Activity database is not available");
  const p = product.data() || {};
  const sessions = await pool.query("SELECT id,data,count(*) OVER() AS total_sessions,sum((data->>'eventCount')::int) OVER() AS total_events FROM product_activity_sessions WHERE product_id=$1 AND vendor_id=$2 ORDER BY updated_at DESC LIMIT 100", [productId, p.vendorId || ""]);
  const page = await pool.query("SELECT e.id,e.session_id,e.data FROM product_activity_events e JOIN product_activity_sessions s ON s.id=e.session_id WHERE s.product_id=$1 AND s.vendor_id=$2 AND ($3::text IS NULL OR e.order_key < $3) ORDER BY e.order_key DESC LIMIT $4", [productId, p.vendorId || "", options.before || null, limit + 1]);
  const rows = page.rows.slice(0, limit).map((row: any) => {
    const e = row.data;
    return { id: row.session_id+":"+row.id, sessionId: row.session_id, type: e.type, source: e.source,
      severity: e.severity, stage: e.stage, status: e.status, message: e.message,
      clientAt: e.clientAt || null, recordedAt: iso(e.recordedAt), sequence: e.sequence,
      details: e.details || {}, orderKey: String(e.orderKey || "") };
  });
  return { events: rows, nextCursor: page.rows.length > limit ? rows[rows.length - 1].orderKey : null,
    totalEvents: Number(sessions.rows[0]?.total_events || 0), sessionLimitReached: Number(sessions.rows[0]?.total_sessions || 0) > 100,
    sessions: sessions.rows.map((row: any) => ({ id: row.id, createdAt: iso(row.data.createdAt), updatedAt: iso(row.data.updatedAt),
      eventCount: row.data.eventCount || 0, lastStage: row.data.lastStage || null, lastStatus: row.data.lastStatus || null })),
    currentSubmission: p.submission ? { stage: p.submission.stage || null, status: p.submission.status || null,
      lastError: p.submission.lastError || null, selectedPlan: p.submission.selectedPlan || null,
      outstandingUploads: p.submission.adminRepair?.outstandingUploads || [] } : null,
    coverageMessage: "The timeline contains activity recorded after logging was enabled. Browser observations are labelled separately from server results. Missing events do not prove that an action did not occur.",
  };
}

