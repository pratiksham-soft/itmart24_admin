export interface GenerationConfig {
  revision:number; enabled:boolean; scheduled:boolean; requestsPerExecution:number; requestsPerDay:number;
  inputTokens:number; outputTokens:number; dailyBudgetUsd:number; maxProposals:number; maxRetries:number; retryMinutes:number; timeoutMs:number;
}
export const DEFAULT_GENERATION:GenerationConfig={revision:0,enabled:false,scheduled:false,requestsPerExecution:1,requestsPerDay:0,inputTokens:24000,outputTokens:2000,dailyBudgetUsd:0,maxProposals:1,maxRetries:0,retryMinutes:5,timeoutMs:30000};
export const generationError=(code:string,message:string,status=409)=>Object.assign(new Error(message),{code,status});
export function generationConfig(config:any):GenerationConfig {return {...DEFAULT_GENERATION,...config?.aiGeneration};}
export function validateGenerationConfig(value:any):GenerationConfig {
  const c={...DEFAULT_GENERATION,...value};
  const bounds:any={revision:[0,1e9],requestsPerExecution:[1,5],requestsPerDay:[0,100],inputTokens:[4096,50000],outputTokens:[256,8000],maxProposals:[1,5],maxRetries:[0,2],retryMinutes:[1,1440],timeoutMs:[1000,60000]};
  if(Object.keys(c).some(k=>!Object.prototype.hasOwnProperty.call(DEFAULT_GENERATION,k)) || typeof c.enabled!=="boolean"||typeof c.scheduled!=="boolean" || typeof c.dailyBudgetUsd!=="number"||!Number.isFinite(c.dailyBudgetUsd)||c.dailyBudgetUsd<0||c.dailyBudgetUsd>100)throw generationError("invalid_generation_config","Invalid generation settings.",400);
  for(const [k,[min,max]]of Object.entries(bounds) as any)if(!Number.isInteger((c as any)[k])||(c as any)[k]<min||(c as any)[k]>max)throw generationError("invalid_generation_config","Invalid generation limits.",400);
  return c;
}
