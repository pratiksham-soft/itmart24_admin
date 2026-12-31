import { useEffect, useState } from "react";
import { fetchAIAssignments, fetchAIJobs } from "../../services/aiGrowthEngine.service";
import { formatAgentName, formatStatusLabel } from "./growthUi";

function Card({ title, children }: { title: string; children: any }) {
  return <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"><h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2><div className="mt-4">{children}</div></div>;
}
const fmt = (v: any) => (v ? new Date(v).toLocaleString() : "-");

export default function AIAssignmentsJobs() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { Promise.all([fetchAIAssignments(), fetchAIJobs()]).then(([a, j]) => { setAssignments(a); setJobs(j); }).catch((e) => setError(e.message)); }, []);
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>;
  return (
    <div className="space-y-6">
      <Card title="Assignments">
        <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Title</th><th className="py-2 pr-4">Agent</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Cohort</th><th className="py-2 pr-4">Created</th><th className="py-2">Summary</th></tr></thead><tbody>
          {assignments.map((a) => <tr key={a.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{a.title}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatAgentName(a.agentId)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(a.status)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{a.cohortSize ?? "-"}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{fmt(a.createdAt)}</td><td className="py-2 text-gray-600 dark:text-gray-300">{a.summary || "-"}</td></tr>)}
          {!assignments.length ? <tr><td colSpan={6} className="py-3 text-gray-500 dark:text-gray-400">No assignments yet.</td></tr> : null}
        </tbody></table></div>
      </Card>
      <Card title="Jobs / Execution History">
        <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Job</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Progress</th><th className="py-2 pr-4">Started</th><th className="py-2">Result</th></tr></thead><tbody>
          {jobs.map((j) => <tr key={j.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 font-mono text-xs text-gray-700 dark:text-gray-300">{j.id}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(j.jobType)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(j.status)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{j.progress ?? 0}%</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{fmt(j.startedAt || j.createdAt)}</td><td className="py-2 text-gray-600 dark:text-gray-300">{j.message || j.error || "-"} {j.metrics ? `(opportunities ${j.metrics.opportunitiesFound ?? 0}, proposals ${j.metrics.proposalsGenerated ?? 0})` : ""}</td></tr>)}
          {!jobs.length ? <tr><td colSpan={6} className="py-3 text-gray-500 dark:text-gray-400">No jobs yet.</td></tr> : null}
        </tbody></table></div>
      </Card>
    </div>
  );
}

