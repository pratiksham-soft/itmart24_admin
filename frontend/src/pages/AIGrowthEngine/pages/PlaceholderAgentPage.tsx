type AgentDef = { name: string; purpose: string };

const agents: Record<string, AgentDef> = {
  "product-intelligence": {
    name: "Product Intelligence Agent",
    purpose: "Analyzes product content quality, completeness, and enrichment opportunities across the catalog.",
  },
  "content-intelligence": {
    name: "Content Intelligence Agent",
    purpose: "Identifies content gaps and prepares evidence-based content improvement recommendations.",
  },
  "vendor-growth-revenue": {
    name: "Vendor Growth & Revenue Agent",
    purpose: "Surfaces vendor growth and revenue optimization opportunities using available business signals.",
  },
  "social-marketing": {
    name: "Social Marketing Agent",
    purpose: "Plans and evaluates social marketing opportunities and campaign performance.",
  },
};

export default function PlaceholderAgentPage({ agentKey }: { agentKey: keyof typeof agents }) {
  const agent = agents[agentKey];
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">AI Growth Engine / {agent.name}</p>
        <h2 className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">{agent.name}</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{agent.purpose}</p>
        <div className="mt-4 inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200">Not yet implemented</div>
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          This agent is planned and currently disabled. No dashboards, analytics, execution controls, or results are shown because no implementation is active for this agent.
        </div>
      </div>
    </div>
  );
}
