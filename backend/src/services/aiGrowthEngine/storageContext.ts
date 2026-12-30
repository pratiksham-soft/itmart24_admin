import { AsyncLocalStorage } from "async_hooks";
import type { AiGrowthEngineState } from "./types";

export interface GrowthStorageContext {
  state: AiGrowthEngineState;
  dirty: boolean;
  readOnly?: boolean;
  databaseClient?: any;
  deferredUpdates?: Array<(state: AiGrowthEngineState) => AiGrowthEngineState>;
}
export const growthStorageContext = new AsyncLocalStorage<GrowthStorageContext>();
export function growthStorageMode(): "json" | "postgres" {
  const production = process.env.NODE_ENV === "production" || process.env.APP_ENV === "production";
  const mode = process.env.AI_GROWTH_ENGINE_STORAGE || (production ? "postgres" : "json");
  if (!["json", "postgres"].includes(mode) || (production && mode === "json")) {
    throw Object.assign(new Error("Invalid Growth Engine storage mode. Production requires PostgreSQL."), { status: 503, code: "growth_storage_configuration" });
  }
  return mode as "json" | "postgres";
}
export const cloneGrowthState = <T>(state: T): T => JSON.parse(JSON.stringify(state));
