import { AsyncLocalStorage } from "async_hooks";
import type { AnalyticsProviderId } from "./types";
// Internal-only dispatch guard; public request parameters cannot install a budget.
export interface ProviderDispatchBudget { before(provider: AnalyticsProviderId): Promise<string>; after(id: string, success: boolean): Promise<void> }
export const providerDispatchBudget = new AsyncLocalStorage<ProviderDispatchBudget>();
export const providerReportingPlan = new AsyncLocalStorage<{ range(timezone: string): {startDate: string; endDate: string} }>();
