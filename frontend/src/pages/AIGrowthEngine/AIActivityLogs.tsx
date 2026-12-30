import { useEffect, useState } from "react";
import { fetchAIActivity } from "../../services/aiGrowthEngine.service";

export default function AIActivityLogs() {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { fetchAIActivity().then(setRows).catch((e) => setError(e.message)); }, []);
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">Activity Logs</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800"><th className="py-2 pr-4">Time</th><th className="py-2 pr-4">Level</th><th className="py-2 pr-4">Agent</th><th className="py-2 pr-4">Event</th><th className="py-2">Message</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 whitespace-nowrap">{new Date(r.at).toLocaleString()}</td><td className="py-2 pr-4">{r.level}</td><td className="py-2 pr-4">{r.agentId}</td><td className="py-2 pr-4">{r.event}</td><td className="py-2 text-gray-600 dark:text-gray-300">{r.message}</td></tr>)}
            {!rows.length ? <tr><td colSpan={5} className="py-3 text-gray-500">No activity yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
