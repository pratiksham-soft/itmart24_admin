import { NavLink, Outlet, useLocation } from "react-router";
import { useEffect, useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import { fetchAIGeneration, fetchSeoMonitoring } from "../../services/aiGrowthEngine.service";
import type { SeoMonitoringStatus } from "../../types/aiGrowthEngine";
import { getGenerationRuntimeStatus, getMonitoringDisplay } from "./growthUi";

const seoTabs = [
  { to: "/ai-growth-engine/seo/dashboard", label: "SEO Dashboard" },
  { to: "/ai-growth-engine/seo/monitoring", label: "Monitoring & Analytics" },
  { to: "/ai-growth-engine/seo/opportunities", label: "SEO Opportunities" },
  { to: "/ai-growth-engine/seo/assignments-jobs", label: "Assignments & Jobs" },
  { to: "/ai-growth-engine/seo/proposals", label: "Proposals & Review" },
  { to: "/ai-growth-engine/seo/activity-logs", label: "Activity Logs" },
];

export default function SeoAgentWorkspaceLayout() {
  const location = useLocation();
  const [monitoring, setMonitoring] = useState<SeoMonitoringStatus | null>(null);
  const [generation, setGeneration] = useState<{ runtimeAuthorized?: boolean; config?: { enabled?: boolean } } | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([fetchSeoMonitoring(), fetchAIGeneration()]).then(([m, g]) => {
      if (cancelled) return;
      if (m.status === "fulfilled") setMonitoring(m.value as SeoMonitoringStatus);
      if (g.status === "fulfilled") setGeneration(g.value as { runtimeAuthorized?: boolean; config?: { enabled?: boolean } });
      const errors: string[] = [];
      if (m.status === "rejected") errors.push(`monitoring:${m.reason instanceof Error ? m.reason.message : String(m.reason)}`);
      if (g.status === "rejected") errors.push(`generation:${g.reason instanceof Error ? g.reason.message : String(g.reason)}`);
      setStatusError(errors.length ? errors.join("; ") : null);
    });
    return () => { cancelled = true; };
  }, []);
  const monitoringDisplay = getMonitoringDisplay(monitoring);
  const generationDisplay = getGenerationRuntimeStatus(generation);
  const bannerTone = monitoringDisplay.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
    : monitoringDisplay.tone === "warning" ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
    : "border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200";
  return (
    <>
      <PageMeta title="SEO Intelligence Agent | AI Growth Engine | ITMart24 Admin" description="SEO Intelligence Agent workspace." />
      <div className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">AI Growth Engine / SEO Intelligence Agent</p>
            <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">SEO Intelligence Agent</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Production-deployed SEO Intelligence workspace with review-only recommendations and proposals. No auto-publishing.</p>
          </div>
          <div className={`rounded-lg border px-3 py-2 text-xs ${bannerTone}`}>
            <div>Monitoring: {monitoring ? monitoringDisplay.label : (statusError ? "Unknown" : "Loading...")}</div>
            <div>AI generation: {generation ? generationDisplay.label : (statusError ? "Unknown" : "Loading...")}</div>
          </div>
        </div>
        {statusError ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">Runtime status unavailable: {statusError}</div> : null}
        <div className="overflow-x-auto">
          <div className="flex min-w-max gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
            {seoTabs.map((tab) => (
              <NavLink key={tab.to} to={tab.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive || location.pathname === tab.to ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"}`}>
                {tab.label}
              </NavLink>
            ))}
          </div>
        </div>
        <Outlet />
      </div>
    </>
  );
}
