import { getAIProviderSettings } from "../aiProvider.service";
import { readState } from "./store";
import { getAIProviderRuntimeConfig, getTaskAIProviderSelection } from "../aiProvider.service";
import { generationError } from "./generation.config";
import type { AgentId } from "./types";

export const getTaskAIProviderRuntimeConfig = async (agentId: AgentId) => {
  const base = await getAIProviderSettings();
  const state = readState();
  const cfg = state.configs.find((c) => c.agentId === agentId);
  return {
    provider: cfg?.provider || base.provider,
    model: cfg?.model || null,
    enabled: cfg?.enabled ?? agentId === "seo_intelligence",
    fallbackToOpenai: base.fallbackToOpenai,
    baseProvider: base.provider,
  };
};

export const GENERATION_PROFILES = [
  {provider:"openai",model:"gpt-5.4",resolvedModels:["gpt-5.4","gpt-5.4-2026-03-05"],inputPerMillion:2.5,outputPerMillion:15,source:"https://developers.openai.com/api/docs/models/gpt-5.4",verifiedAt:"2026-12-30",validUntil:"2027-01-06"},
  {provider:"groq_replicate",model:"openai/gpt-oss-20b",resolvedModels:["openai/gpt-oss-20b"],inputPerMillion:.17,outputPerMillion:.36,source:"https://console.groq.com/docs/model/openai/gpt-oss-20b",verifiedAt:"2026-12-30",validUntil:"2027-01-06"},
];
export async function resolveGenerationProvider(){
  const selected=await getTaskAIProviderSelection("seo_intelligence");
  if(!selected.enabled)throw generationError("generation_agent_disabled","SEO Intelligence is disabled.");
  if(!["openai","groq_replicate"].includes(selected.provider))throw generationError("unsupported_generation_provider","No supported text adapter for this provider.");
  const profile=GENERATION_PROFILES.find(p=>p.provider===selected.provider&&p.model===selected.model);
  if(!profile)throw generationError("generation_model_unavailable","Selected model has no verified capability and pricing contract. No substitution was made.");
  if(new Date()>=new Date(profile.validUntil+"T00:00:00Z"))throw generationError("generation_pricing_expired","Provider capability/pricing evidence requires renewal before paid dispatch.");
  return {selected,profile};
}
export async function generationCredentials(provider:string){
  const runtime=await getAIProviderRuntimeConfig();
  const key=provider==="openai"?String(process.env.OPENAI_API_KEY||"").trim():runtime.groqApiKey;
  if(!key)throw generationError("generation_credentials_unavailable","Selected provider credentials are not configured.");
  return key;
}
export async function dispatchGeneration(input:{provider:string;model:string;key:string;prompt:string;system:string;outputTokens:number;timeoutMs:number;requestId:string}){
  const axios=require("axios").default||require("axios"),openai=input.provider==="openai";
  const url=openai?"https://api.openai.com/v1/responses":"https://api.groq.com/openai/v1/chat/completions";
  const messages=[{role:"system",content:input.system},{role:"user",content:input.prompt}];
  const body=openai?{model:input.model,input:messages,text:{format:{type:"json_object"}},reasoning:{effort:"none"},max_output_tokens:input.outputTokens,service_tier:"default",store:false}
    :{model:input.model,messages,response_format:{type:"json_object"},max_completion_tokens:input.outputTokens,reasoning_effort:"low",service_tier:"on_demand"};
  let response:any;
  try{response=await axios.post(url,body,{headers:{Authorization:`Bearer ${input.key}`,"X-Client-Request-Id":input.requestId},timeout:input.timeoutMs,maxRedirects:0,maxContentLength:100000,maxBodyLength:100000});}
  catch(e:any){const status=e.response?.status;throw Object.assign(generationError(status===404?"generation_model_unavailable":status===401||status===403?"generation_provider_access_denied":"generation_provider_failure","Selected AI provider request failed; no fallback was attempted.",502),{uncertain:!status||status>=500,requestId:typeof e.response?.headers?.['x-request-id']==='string'?e.response.headers['x-request-id']:null});}
  const data=response.data,usage=data?.usage||{},numeric=(v:any)=>Number.isSafeInteger(v)&&v>=0?v:null;
  const text=openai?(typeof data?.output_text==="string"?data.output_text:(data?.output||[]).flatMap((o:any)=>o.type==="message"?(o.content||[]).filter((c:any)=>c.type==="output_text").map((c:any)=>c.text):[]).join("")):data?.choices?.[0]?.message?.content;
  return {text,model:data?.model,responseId:typeof data?.id==="string"?data.id:null,requestId:typeof response.headers?.["x-request-id"]==="string"?response.headers["x-request-id"]:null,inputTokens:numeric(openai?usage.input_tokens:usage.prompt_tokens),outputTokens:numeric(openai?usage.output_tokens:usage.completion_tokens),complete:openai?data?.status==="completed":data?.choices?.[0]?.finish_reason==="stop"};
}
