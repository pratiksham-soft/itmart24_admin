const test = require('node:test');
const assert = require('node:assert/strict');
const { load, versionedFirestore } = require('./helpers/editorialHarness');
const domain = load('services/productEditorial.body.domain.ts');
const core = load('services/productEditorial.domain.ts');
const ID='p1', RK='productEditorial/p1', OK=RK+'/bodyApproved/current', LK=RK+'/bodyLease/current';
const html='<p>Reviewed buyer guidance.</p>';
function fixture() {
  const product={id:ID,vendorId:'fixture-vendor',source:'vendor',lifecycleStatus:'active',shopify:{productId:111},vendor:{basic:{productName:'Fixture',description:'Vendor source'}}};
  const owned={schemaVersion:1,adminDocumentId:ID,shopifyProductId:111,shopifyGraphqlId:'gid://shopify/Product/111',handle:ID,ownershipState:'approved',bodyRevision:1,bodyHash:domain.bodyHashContent(html),bodyHtml:html,sourceFactsFingerprint:domain.bodySourceFactsFingerprint(product),inputFingerprint:'fixture',approverId:7,approverName:'Fixture reviewer',approvedAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z'};
  const db=versionedFirestore({'products/p1':product,[OK]:owned});
  const remote={id:111,admin_graphql_api_id:'gid://shopify/Product/111',handle:ID,title:'Fixture',vendor:'Vendor',status:'active',body_html:'<p>Original vendor body.</p>',variants:[{id:1,price:'0.00'}],images:[],options:[]};
  let reads=0,writes=0,readFailure=false,onRead=null;
  const http={get:async url=>{assert.equal(url,'/products/111.json');reads++;if(readFailure)throw Error('READ_TIMEOUT');if(onRead)await onRead(reads);return{status:200,data:{product:structuredClone(remote)}};}};
  const store=load('services/productEditorial.body.store.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.domain':domain,'./productEditorial.domain':core,'./shopifyHttp':{shopifyRest:http}});
  const service=load('services/productEditorial.body.service.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.domain':domain,'./productEditorial.domain':core,'./productEditorial.body.store':store});
  const publish=(writer=async()=>{remote.body_html=html;},key='first',actor=7)=>service.publishApprovedBody(ID,product,{idempotencyKey:key,expectedRevision:1},{id:actor,name:'Fixture reviewer'},async(...args)=>{writes++;assert.deepEqual(args,[111,html,domain.bodyHashContent(html)]);return writer();});
  return{db,store,service,remote,publish,get reads(){return reads;},get writes(){return writes;},set readFailure(v){readFailure=v;},set onRead(v){onRead=v;},guard:()=>db.records.get(RK)?.bodyWriteGuard,attempt:()=>[...db.records.entries()].find(([p])=>p.includes('/bodyAttempts/'))?.[1]};
}
test('IV-08 confirms only a separate provider read and atomically clears the exact guard/lease',async()=>{
 const f=fixture(),result=await f.publish();assert.equal(result.state,'succeeded');assert.equal(f.reads,2);assert.equal(f.writes,1);
 assert.equal(f.guard().active,false);assert.equal(f.guard().lifecycle.completion.kind,'independentReadback');assert.equal(f.attempt().state,'succeeded');
 assert.equal(f.attempt().baseline.bodyHtml,'<p>Original vendor body.</p>');assert.equal(f.db.records.get(OK).ownershipState,'publicationConfirmed');assert.equal(f.db.records.get(RK).activeBodyPublication,null);assert.equal(Date.parse(f.db.records.get(LK).expiresAt),0);assert.equal(await f.store.inspectBodyWriteGuard(ID),'resolved');
});
test('IV-08 callback success/echo cannot manufacture publication confirmation',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>({confirmed:true,readback:{descriptionHtml:html}}))).state,'uncertain');assert.equal(f.reads,2);assert.equal(f.attempt().state,'uncertain');assert.equal(f.guard().active,true);
});
test('IV-08 uncertain transport is read back before deciding on success; write is never repeated',async()=>{
 const f=fixture();const r=await f.publish(async()=>{f.remote.body_html=html;throw Error('WRITE_RESPONSE_TIMEOUT');});assert.equal(r.state,'succeeded');assert.equal(f.writes,1);assert.equal(f.reads,2);
});
test('IV-08 readback timeout retains protection and same-key retry reconciles without a write',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>{f.remote.body_html=html;f.readFailure=true;})).state,'uncertain');assert.equal(f.guard().active,true);assert.equal(f.attempt().state,'uncertain');f.readFailure=false;
 const r=await f.publish(async()=>{throw Error('MUST_NOT_REWRITE');});assert.equal(r.state,'succeeded');assert.equal(f.writes,1);assert.equal(f.guard().active,false);
});
for(const [name,change] of Object.entries({wrongId:p=>p.id=222,wrongGid:p=>p.admin_graphql_api_id='gid://shopify/Product/222',wrongHandle:p=>p.handle='other',missingBody:p=>delete p.body_html}))test('IV-08 rejects '+name+' before writing',async()=>{
 const f=fixture();change(f.remote);await assert.rejects(f.publish());assert.equal(f.writes,0);assert.equal(f.guard().active,true);
});
for(const [name,change] of Object.entries({price:p=>p.variants[0].price='10.00',title:p=>p.title='Changed',handle:p=>p.handle='changed'}))test('IV-08 preserves unresolved protection after concurrent protected '+name+' change',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>{f.remote.body_html=html;change(f.remote);})).state,'uncertain');assert.equal(f.guard().active,true);assert.notEqual(f.attempt().state,'succeeded');assert.equal(f.writes,1);
});
test('IV-08 refuses completion after authoritative linkage changes during readback',async()=>{
 const f=fixture();f.onRead=async n=>{if(n===2)f.db.records.set('products/p1',{...f.db.records.get('products/p1'),shopify:{productId:222}});};assert.equal((await f.publish()).state,'uncertain');assert.equal(f.guard().active,true);assert.notEqual(f.attempt().state,'succeeded');
});
test('IV-08 expired live claim cannot retire protection',async()=>{
 const f=fixture();f.onRead=async n=>{if(n===2){const a=f.attempt();a.leaseExpiresAt='1970-01-01T00:00:00Z';}};assert.equal((await f.publish()).state,'uncertain');assert.equal(f.guard().active,true);assert.notEqual(f.attempt().state,'succeeded');
});
test('IV-08 a different actor cannot reconcile the original uncertain publication',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>{f.remote.body_html=html;f.readFailure=true;})).state,'uncertain');f.readFailure=false;const before=JSON.stringify([...f.db.records]);await assert.rejects(f.publish(undefined,'first',8));assert.equal(JSON.stringify([...f.db.records]),before);assert.equal(f.writes,1);
});
test('IV-08 an unrelated idempotency key cannot bypass unresolved protection',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>{})).state,'uncertain');await assert.rejects(f.publish(undefined,'different'));assert.equal(f.writes,1);assert.equal(f.guard().active,true);
});
test('IV-08 confirmed receipt makes same-key replay idempotent without provider access',async()=>{
 const f=fixture();await f.publish();f.readFailure=true;assert.equal((await f.publish()).state,'succeeded');assert.equal(f.writes,1);assert.equal(f.reads,2);
});
test('IV-08 caller-written legacy success without private provenance is rejected',async()=>{
 const f=fixture();await f.publish();const root=f.db.records.get(RK);root.bodyWriteGuard.resolutionEvidence={independentVerified:true};await assert.rejects(f.publish());assert.equal(f.writes,1);
});
test('IV-08 reviewRequired ownership remains protected and cannot be published',async()=>{
 const f=fixture();f.db.records.get(OK).ownershipState='reviewRequired';await assert.rejects(f.publish());assert.equal(f.writes,0);assert.equal(f.reads,0);
});
test('IV-08 crash-left pending dispatch reconciles only after original claim expires',async()=>{
 const f=fixture();f.onRead=async n=>{if(n===2)f.attempt().leaseExpiresAt='1970-01-01T00:00:00Z';};assert.equal((await f.publish()).state,'uncertain');assert.equal(f.attempt().state,'pending');f.onRead=null;assert.equal((await f.publish()).state,'succeeded');assert.equal(f.writes,1);
});
test('IV-08 ambiguous acknowledgement of committed completion is recovered from private receipt',async()=>{
 const f=fixture(),run=f.db.runTransaction.bind(f.db);let lost=false;f.db.runTransaction=async fn=>{const value=await run(fn);if(!lost&&value?.ownershipState==='publicationConfirmed'){lost=true;throw Error('COMMIT_ACK_LOST');}return value;};assert.equal((await f.publish()).state,'uncertain');assert.equal(f.attempt().state,'succeeded');assert.equal((await f.publish()).state,'succeeded');assert.equal(f.writes,1);
});
test('IV-08 corrupt claim timestamp cannot acquire readback reconciliation authority',async()=>{
 const f=fixture();assert.equal((await f.publish(async()=>{})).state,'uncertain');f.attempt().leaseOwner='foreign';f.attempt().leaseExpiresAt='not-a-time';const before=JSON.stringify([...f.db.records]);await assert.rejects(f.publish());assert.equal(JSON.stringify([...f.db.records]),before);assert.equal(f.writes,1);
});
function prosStore(db){return load('services/productEditorial.store.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.domain':core});}
const emptyDraft=()=>({revision:0,pros:[],cons:[],evidence:{},unresolvedQuestions:[],updatedAt:'2026-01-01T00:00:00Z'});
test('shared root: saving Pros & Cons preserves completed body guard and permits the next body publication',async()=>{
 const f=fixture();await f.publish();const proof=JSON.stringify(f.guard());await prosStore(f.db).saveEditorialDraft(ID,emptyDraft(),0,7);assert.equal(f.db.records.get(RK).schemaVersion,1);assert.equal(JSON.stringify(f.guard()),proof);assert.equal(await f.store.inspectBodyWriteGuard(ID),'resolved');assert.equal((await f.publish(undefined,'next')).state,'succeeded');
});
test('shared root: accepting an evidence proposal preserves body-root version and guard',async()=>{
 const f=fixture();await f.publish();const proof=JSON.stringify(f.guard());const product=f.db.records.get('products/p1');f.db.records.set(RK+'/proposals/proposal',{...emptyDraft(),baseRevision:0,inputFingerprint:core.normalizeFingerprint(product),accepted:false,rejected:false,outdated:false});await prosStore(f.db).acceptEditorialGenerationProposal(ID,'proposal',0,7);assert.equal(f.db.records.get(RK).schemaVersion,1);assert.equal(JSON.stringify(f.guard()),proof);assert.equal(await f.store.inspectBodyWriteGuard(ID),'resolved');
});
test('shared root: queuing a proposal preserves the body guard and root contract',async()=>{
 const f=fixture();await f.publish();const proof=JSON.stringify(f.guard());await prosStore(f.db).enqueueGeneration(ID,f.db.records.get('products/p1'),'fixture-only');assert.equal(f.db.records.get(RK).schemaVersion,1);assert.equal(JSON.stringify(f.guard()),proof);assert.equal(await f.store.inspectBodyWriteGuard(ID),'resolved');
});
test('shared root: a standalone Pros & Cons record retains its existing version 2 contract',async()=>{
 const f=fixture();await prosStore(f.db).saveEditorialDraft(ID,emptyDraft(),0,7);assert.equal(f.db.records.get(RK).schemaVersion,2);assert.equal(f.db.records.get(RK).bodyWriteGuard,undefined);
});
