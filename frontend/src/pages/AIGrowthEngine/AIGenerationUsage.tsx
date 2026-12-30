import { useEffect,useState } from "react";
import { fetchAIGeneration } from "../../services/aiGrowthEngine.service";
export default function AIGenerationUsage(){
  const [status,setStatus]=useState<any>(null),[error,setError]=useState("");
  const load=()=>fetchAIGeneration().then(setStatus).catch((e:any)=>setError(e.message));useEffect(()=>{void load();},[]);
  const value=(v:any)=>v===null||v===undefined?'unknown':String(v);
  return <section className="rounded-2xl border bg-white p-5 dark:border-gray-800 dark:bg-gray-900"><h2 className="font-semibold">AI proposal reservations and usage</h2><p className="text-xs text-gray-500">{status?.disclosure}</p>{error&&<p role="alert">{error}</p>}<button onClick={load} className="my-3 text-sm">Refresh AI usage</button>
    <div className="overflow-auto"><table className="w-full text-left text-xs"><thead><tr><th>Provider / model</th><th>Outcome / attempt</th><th>Reserved input / output</th><th>Returned input / output</th><th>Upper USD reserved</th><th>Estimated USD / billed USD</th><th>Response / request IDs</th><th>Pricing provenance</th></tr></thead><tbody>{status?.requests?.map((r:any)=><tr key={r.id}><td>{r.provider} / {r.model}</td><td>{r.outcome} / {r.attempt}</td><td>{r.reserved_input} / {r.reserved_output}</td><td>{value(r.input_tokens)} / {value(r.output_tokens)}</td><td>{r.reserved_usd}</td><td>{value(r.estimated_usd)} / {value(r.billed_usd)}</td><td>{value(r.response_id)} / {value(r.provider_request_id)}</td><td>{r.pricing?.source} ({r.pricing?.verifiedAt})</td></tr>)}</tbody></table></div>
    <p className="mt-3 text-xs text-gray-500">Unknown usage and billing remain unknown. Uncertain reservations remain consumed. These limits govern Growth Engine AI proposals only.</p></section>;
}
