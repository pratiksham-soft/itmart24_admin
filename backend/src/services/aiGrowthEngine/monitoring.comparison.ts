import { normalizeEvidenceRows, loadRetainedCohort } from "./seo.service";
import { ANALYTICS_QUERY_VERSIONS, GSC_SOURCE_IDENTITY, GA4_SOURCE_IDENTITY } from "./analyticsProviders";
import { normalizeTimezone, isTestFixtureEvidence } from "./normalization";
import type { MonitoringConfig, MonitoringProvider } from "./monitoring.types";

const names = {gsc:["impressions","clicks","ctr","position"],ga4:["sessions","engagedSessions","engagementRate"]};
export function monitoringMeasurements(state: any, retrievals: any[]) {
  const cohort=loadRetainedCohort().products;
  return retrievals.map(retrieval=>{
    const r=retrieval.results[0], e=state.evidence.find((e:any)=>e.id===r.evidenceId);
    const safe=e && !isTestFixtureEvidence(e) && e.retrievalKey && e.dataFingerprint;
    const rows=safe?normalizeEvidenceRows({...e,rows:e._rows,format:"json"}).pageMetrics:[];
    const pages=cohort.map(p=>{
      const matching=rows.filter(row=>row.url===p.productUrl && row.grain==="page_window");
      // Runtime produces one page-window row per URL. Never sum ambiguous rows.
      const row=matching.length===1?matching[0]:null;
      return {productKey:p.productKey,productName:p.productName,metrics:Object.fromEntries(names[r.provider as MonitoringProvider].map(k=>[k,row?(row as any)[k]??null:null]))};
    });
    const complete=!r.warnings.some((w:string)=>/truncat|incomplete|row limit/i.test(w));
    return {provider:r.provider,status:r.status,complete,evidenceId:safe?e.id:null,sourceIdentity:safe?e.sourceIdentity:r.provider==="gsc"?GSC_SOURCE_IDENTITY:GA4_SOURCE_IDENTITY,
      timezone:normalizeTimezone(r.timezone),startDate:retrieval.startDate,endDate:retrieval.endDate,
      cohortFingerprint:retrieval.cohort.cohortFingerprint,queryVersion:ANALYTICS_QUERY_VERSIONS[r.provider as MonitoringProvider],grain:"page_window",metricDefinitionVersion:1,
      capturedAt:safe?e.retrievedAt:null,coverage:pages.filter(p=>Object.values(p.metrics).some(v=>v!==null)).length,cohortSize:cohort.length,pages};
  });
}
const days=(m:any)=>(Date.parse(m.endDate)-Date.parse(m.startDate))/86400000+1;
export function compatibleMeasurements(a:any,b:any) {
  return a.provider===b.provider && a.sourceIdentity && a.sourceIdentity===b.sourceIdentity && a.timezone && a.timezone===b.timezone
    && a.cohortFingerprint===b.cohortFingerprint && a.queryVersion===b.queryVersion && a.grain===b.grain && a.metricDefinitionVersion===b.metricDefinitionVersion
    && days(a)===days(b) && b.endDate<a.startDate;
}
export function compareMonitoring(current:any[],history:any[],config:MonitoringConfig) {
  return current.flatMap(m=>{
    const baseline=m.complete===false?null:history.flatMap(r=>r.result?.measurements||[]).find((b:any)=>b.status!=="error" && b.complete!==false && compatibleMeasurements(m,b));
    const comparisons:any[]=[];
    for(const page of m.pages){
      const old=baseline?.pages.find((p:any)=>p.productKey===page.productKey);
      for(const metric of names[m.provider as MonitoringProvider]){
        const value=page.metrics[metric],previous=old?.metrics[metric]??null;
        let status="insufficient_evidence", delta:number|null=null;
        if(m.status==="error")status="provider_failure";
        else if(value===null)status="missing_measurement";
        else if(baseline && previous!==null){
          const exposure=m.provider==="gsc"?"impressions":"sessions",minimum=m.provider==="gsc"?config.thresholds.impressions:config.thresholds.sessions;
          if(page.metrics[exposure]!==null && old.metrics[exposure]!==null && Math.min(page.metrics[exposure],old.metrics[exposure])>=minimum){
            delta=value-previous;
            const rate=metric==="ctr" || metric==="engagementRate";
            const significant=metric==="position"?Math.abs(delta)>=config.thresholds.position:rate?Math.abs(delta)>=config.thresholds.ratePoints:Math.abs(delta)>=Math.max(1,Math.abs(previous)*config.thresholds.relativeChange);
            status=!significant?"no_meaningful_change":(metric==="position"?delta<0:delta>0)?"improved":"declined";
          }
        }
        comparisons.push({provider:m.provider,productKey:page.productKey,productName:page.productName,metric,value,previous,delta,status,
          unit:metric==="ctr"||metric==="engagementRate"?"fraction":metric==="position"?"average_position":"count",
          currentPeriod:{start:m.startDate,end:m.endDate,timezone:m.timezone},baselinePeriod:baseline?{start:baseline.startDate,end:baseline.endDate,timezone:baseline.timezone}:null,
          evidenceId:m.evidenceId,baselineEvidenceId:baseline?.evidenceId||null});
      }
    }
    comparisons.push({provider:m.provider,metric:"evidence_coverage",value:m.coverage,previous:baseline?.coverage??null,unit:"observed_products",status:m.status==="error"?"provider_failure":!baseline?"insufficient_evidence":m.coverage===baseline.coverage?"no_meaningful_change":m.coverage>baseline.coverage?"improved":"declined",note:"Coverage changes reflect observed rows, not zero performance or causation."});
    return comparisons;
  });
}
