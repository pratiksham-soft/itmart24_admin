const {createHash}=require('node:crypto');
// Synthetic reader-compatibility fixture only. This is not production authority.
function canonicalResolvedGuard({id='p1',target=111,operationId='fixture-op',holder='fixture-holder',leaseId='fixture-lease'}={}) {
 const g={protocol:'body-coordination-v3',productId:id,active:false,mode:'sync',holder,shopifyProductId:target,operationId,leaseId,expectedRevision:null,bodyHash:null,publicationAttemptId:null};
 const keys=['productId','shopifyProductId','operationId','leaseId','holder','mode','expectedRevision','bodyHash','publicationAttemptId'];
 const contextHash=createHash('sha256').update(JSON.stringify(Object.fromEntries(keys.map(k=>[k,g[k]??null])))).digest('hex');
 const at='2026-12-10T00:00:00Z';
 const c={protocol:g.protocol,kind:'remoteAccepted',productId:id,holder,operationId,leaseId,mode:'sync',contextHash,dispatchId:'synthetic-dispatch',requestKind:'productUpdate',requestTarget:target,responseTarget:target,httpStatus:200,completedAt:at};
 return {...g,resolvedAt:at,resolvedBy:'operation:'+operationId,resolutionEvidence:{...c},lifecycle:{state:'completed',dispatchId:c.dispatchId,dispatchEnteredAt:at,requestKind:c.requestKind,requestTarget:target,completion:{...c},updatedAt:at}};
}
module.exports={canonicalResolvedGuard};

