import { useEffect,useRef,useState } from "react";
import { fetchAIGeneration,generateAIProposal } from "../../services/aiGrowthEngine.service";
export default function AIProposalGeneration({onGenerated}:{onGenerated:()=>void}){
  const [status,setStatus]=useState<any>(null),[opportunityId,setOpportunityId]=useState(""),[kind,setKind]=useState("product"),[sourceId,setSourceId]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const key=useRef<string|null>(null);
  const load=async()=>{try{const s=await fetchAIGeneration();setStatus(s);setOpportunityId(v=>v||s.opportunities.find((o:any)=>!o.blocked)?.id||"");}catch(e:any){setError(e.message);}};
  useEffect(()=>{void load();},[]);
  const run=async()=>{setBusy(true);setError("");try{key.current ||= crypto.randomUUID();await generateAIProposal({opportunityId,idempotencyKey:key.current,target:kind==='product'?{kind}:{kind,sourceId}});key.current=null;onGenerated();await load();}catch(e:any){setError(e.message);}finally{setBusy(false);}};
  return <section className="xl:col-span-2 rounded-2xl border bg-white p-5 dark:border-gray-800 dark:bg-gray-900 space-y-3">
    <h2 className="font-semibold text-gray-900 dark:text-white">AI-assisted improvement proposal</h2>
    <p className="text-xs text-gray-500">{status?.disclosure} Runtime: {status?.runtimeAuthorized?'authorized':'disabled'}. Configure provider/model and limits in Agent Configuration. Reviewed editorial facts are required. Unknown Shopify values remain unknown.</p>
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    <label className="block text-sm">Evidence-backed opportunity<select value={opportunityId} onChange={e=>{setOpportunityId(e.target.value);key.current=null;}} className="ml-2 max-w-full rounded border bg-transparent p-2 dark:border-gray-700"><option value="">Select an opportunity</option>{status?.opportunities?.map((o:any)=><option key={o.id} value={o.id} disabled={!!o.blocked}>{o.productName}{o.blocked?` — blocked: ${o.blocked}`:''}</option>)}</select></label>
    <label className="text-sm">Target<select value={kind} onChange={e=>{setKind(e.target.value);key.current=null;}} className="ml-2 rounded border bg-transparent p-2"><option value="product">Product SEO</option><option value="category">Category advisory</option><option value="blog">Blog advisory</option><option value="comparison">Comparison advisory</option></select></label>
    {kind!=='product'&&<label className="block text-sm">Reviewed internal source ID<input value={sourceId} onChange={e=>{setSourceId(e.target.value);key.current=null;}} className="ml-2 rounded border bg-transparent p-2"/><span className="block text-xs text-gray-500">Must resolve to the existing reviewed ITMart24 page URL in editorial evidence. Advisory only; no publisher.</span></label>}
    <button disabled={busy||!status?.runtimeAuthorized||!status?.config.enabled||!opportunityId} onClick={run} className="rounded bg-brand-500 px-4 py-2 text-white disabled:opacity-50">{busy?'Generating…':'Generate Proposal'}</button>
    <details className="text-xs"><summary>Provider/model contracts and execution history</summary><pre className="max-h-64 overflow-auto whitespace-pre-wrap">{JSON.stringify({profiles:status?.profiles,executions:status?.runs},null,2)}</pre></details>
  </section>;
}
