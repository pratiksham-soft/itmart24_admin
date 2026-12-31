import { NavLink, Outlet, useLocation } from "react-router";
import PageMeta from "../../components/common/PageMeta";

const settingsTabs = [
  { to: "/ai-growth-engine/settings/agent-configuration", label: "Agent Configuration" },
  { to: "/ai-growth-engine/settings/provider-model", label: "Provider & Model Settings" },
  { to: "/ai-growth-engine/settings/usage-budget", label: "Usage & Budget" },
  { to: "/ai-growth-engine/settings/integrations", label: "Integrations" },
];

export default function SettingsWorkspaceLayout() {
  const location = useLocation();
  return (
    <>
      <PageMeta title="Settings | AI Growth Engine | ITMart24 Admin" description="AI Growth Engine settings." />
      <div className="space-y-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">AI Growth Engine / Settings</p>
          <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">Settings</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Shared configuration for implemented and planned agents. No secrets are displayed.</p>
        </div>
        <div className="overflow-x-auto">
          <div className="flex min-w-max gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
            {settingsTabs.map((tab) => (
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
