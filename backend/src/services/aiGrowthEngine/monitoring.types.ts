export type MonitoringProvider = "gsc" | "ga4";
export interface MonitoringConfig {
  revision: number; enabled: boolean; paused: boolean;
  frequency: "daily" | "weekly"; weekday: number; time: string; timezone: string;
  windowDays: number; delays: Record<MonitoringProvider, number>;
  providers: MonitoringProvider[];
  perRunLimits: Record<MonitoringProvider, number>; dailyLimits: Record<MonitoringProvider, number>;
  maxAttempts: number; retryMinutes: number;
  thresholds: { impressions: number; sessions: number; relativeChange: number; ratePoints: number; position: number };
  nextRunAt: string | null;
}
export const DEFAULT_MONITORING: MonitoringConfig = {
  revision: 0, enabled: false, paused: false, frequency: "daily", weekday: 1, time: "09:00", timezone: "Asia/Kolkata",
  windowDays: 28, delays: {gsc: 2, ga4: 2}, providers: ["gsc", "ga4"],
  perRunLimits: {gsc: 13, ga4: 6}, dailyLimits: {gsc: 26, ga4: 12}, maxAttempts: 2, retryMinutes: 30,
  thresholds: {impressions: 100, sessions: 30, relativeChange: 0.2, ratePoints: 0.02, position: 2}, nextRunAt: null,
};
export const monitoringError = (code: string, message: string, status = 409) => Object.assign(new Error(message), {code, status});
