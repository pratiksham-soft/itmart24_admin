import { useEffect, useState } from "react";
import { fetchAIActivity } from "../../services/aiGrowthEngine.service";
import { formatAgentName, formatStatusLabel } from "./growthUi";

export default function AIActivityLogs() {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { fetchAIActivity().then(setRows).catch((e) => setError(e.message)); }, []);
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>;
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">Activity Logs</h2>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Execution and review history for the AI Growth Engine.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Time</th><th className="py-2 pr-4">Level</th><th className="py-2 pr-4">Agent</th><th className="py-2 pr-4">Event</th><th className="py-2">Message</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 whitespace-nowrap text-gray-700 dark:text-gray-200">{new Date(r.at).toLocaleString()}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(r.level)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatAgentName(r.agentId)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(r.event)}</td><td className="py-2 text-gray-600 dark:text-gray-300">{r.message}</td></tr>)}
            {!rows.length ? <tr><td colSpan={5} className="py-3 text-gray-500 dark:text-gray-400">No activity yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
