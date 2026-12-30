import { NavLink, Outlet } from "react-router";
import PageMeta from "../../components/common/PageMeta";

const tabs = [
  { to: "/ai-growth-engine/overview", label: "Overview" },
  { to: "/ai-growth-engine/seo-intelligence", label: "SEO Intelligence" },
  { to: "/ai-growth-engine/assignments-jobs", label: "Assignments & Jobs" },
  { to: "/ai-growth-engine/proposals", label: "Proposals & Review" },
  { to: "/ai-growth-engine/activity-logs", label: "Activity Logs" },
  { to: "/ai-growth-engine/usage-budget", label: "Usage & Budget" },
  { to: "/ai-growth-engine/configuration", label: "Agent Configuration" },
];

export default function AIGrowthEngineLayout() {
  return (
    <>
      <PageMeta title="AI Growth Engine | ITMart24 Admin" description="AI Growth Engine - functional SEO Intelligence agent and shared foundation." />
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">AI Growth Engine</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Shared foundation + functional SEO Intelligence Agent (local). No live publishing, no paid AI calls in this assignment.</p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            Safe mode: evidence/proposals only. Production publishing & paid provider calls disabled.
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
          {tabs.map((tab) => (
            <NavLink key={tab.to} to={tab.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"}`}>
              {tab.label}
            </NavLink>
          ))}
        </div>
        <Outlet />
      </div>
    </>
  );
}
