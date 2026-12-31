import { NavLink, Outlet, useLocation } from "react-router";
import { useEffect, useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import { fetchSeoMonitoring, fetchAIGeneration } from "../../services/aiGrowthEngine.service";
import type { SeoMonitoringStatus } from "../../types/aiGrowthEngine";
import { getGenerationRuntimeStatus, getMonitoringDisplay } from "./growthUi";

const crumbs: Record<string, string> = {
  "/ai-growth-engine/overview": "Overview",
  "/ai-growth-engine/seo/dashboard": "SEO Intelligence / SEO Dashboard",
  "/ai-growth-engine/seo/monitoring": "SEO Intelligence / Monitoring & Analytics",
  "/ai-growth-engine/seo/opportunities": "SEO Intelligence / SEO Opportunities",
  "/ai-growth-engine/seo/assignments-jobs": "SEO Intelligence / Assignments & Jobs",
  "/ai-growth-engine/seo/proposals": "SEO Intelligence / Proposals & Review",
  "/ai-growth-engine/seo/activity-logs": "SEO Intelligence / Activity Logs",
  "/ai-growth-engine/settings/agent-configuration": "Settings / Agent Configuration",
  "/ai-growth-engine/settings/provider-model": "Settings / Provider & Model Settings",
  "/ai-growth-engine/settings/usage-budget": "Settings / Usage & Budget",
  "/ai-growth-engine/settings/integrations": "Settings / Integrations",
  "/ai-growth-engine/agents/product-intelligence": "Product Intelligence Agent",
  "/ai-growth-engine/agents/content-intelligence": "Content Intelligence Agent",
  "/ai-growth-engine/agents/vendor-growth-revenue": "Vendor Growth & Revenue Agent",
  "/ai-growth-engine/agents/social-marketing": "Social Marketing Agent",
};

export default function AIGrowthEngineLayout() {
  const location = useLocation();
  const crumb = crumbs[location.pathname] || "AI Growth Engine";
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
      <PageMeta title="AI Growth Engine | ITMart24 Admin" description="AI Growth Engine workspace." />
      <div className="age-scope space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">AI Growth Engine / {crumb}</p>
            <h1 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">AI Growth Engine</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Shared growth workspace. SEO Intelligence is the implemented agent; other agents are planned and disabled.</p>
          </div>
          <div className={`rounded-lg border px-3 py-2 text-xs ${bannerTone}`}>
            <div>Monitoring: {monitoring ? monitoringDisplay.label : (statusError ? "Unknown" : "Loading...")}</div>
            <div>AI generation: {generation ? generationDisplay.label : (statusError ? "Unknown" : "Loading...")} (review-only; publication unavailable)</div>
          </div>
        </div>
        {statusError ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">Runtime status unavailable: {statusError}</div> : null}
        <div className="lg:hidden">
          <label className="sr-only" htmlFor="age-section-nav">AI Growth Engine section</label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <NavLink to="/ai-growth-engine/overview" className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}>Overview</NavLink>
            <NavLink to="/ai-growth-engine/seo/dashboard" className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${location.pathname.startsWith("/ai-growth-engine/seo") || isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}>SEO Intelligence</NavLink>
            <NavLink to="/ai-growth-engine/settings/agent-configuration" className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${location.pathname.startsWith("/ai-growth-engine/settings") || isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}>Settings</NavLink>
          </div>
        </div>
        <Outlet />
      </div>
    </>
  );
}

