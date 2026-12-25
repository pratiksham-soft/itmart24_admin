import assert from 'node:assert/strict';
import test from 'node:test';
import {admin,vendor,seed,runWriter,guard,product,owned,PK,RK,OK,LK,domain,load} from './helpers/writerSafetyHarness.mjs';
const copy=()=>structuredClone(product);
const snapshot=db=>JSON.stringify([...db.records]);
for(const app of ['Admin','Vendor']){
 for(const [name,change]of Object.entries({
  conflict:p=>p.shopify.productId=222,
  boolean:p=>p.shopify.productId=true,
  unsafeNumber:p=>p.shopify.productId=Number.MAX_SAFE_INTEGER+1,
  zero:p=>p.shopify.productId=0,
  wrongGid:p=>p.shopify.identifiers.graphqlId='gid://shopify/Collection/111',
  malformed:p=>p.shopify.productId='https://example.invalid/111',
  extraEstablishedGid:p=>p.shopify.identifiers.shopifyGraphqlId='gid://shopify/Product/222',
  documentIdentity:p=>p.id='wrong-document',
 }))test(`${app} rejects ${name} before requests [IV-09]`,async()=>{
  const p=copy();change(p);const db=seed(p),before=snapshot(db),r=await runWriter(app,{p,db,caller:{...p,id:'p1'}});
  assert(r.error);assert.equal(r.calls.length,0);assert.equal(snapshot(db),before);
 });
 for(const protectedBody of [false,true])test(`${app} normal ${protectedBody?'protected':'unowned'} sync [IV-04/07/09]`,async()=>{
  const db=seed(product,protectedBody?{[OK]:owned}:{}),r=await runWriter(app,{db});
  assert.equal(r.error,null);assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'PUT');assert.equal(r.calls[0].url,'/products/111.json');assert.equal(r.calls[0].payload.product.id,111);
  assert.equal(Object.hasOwn(r.calls[0].payload.product,'body_html'),!protectedBody);
  if(!protectedBody)assert.equal(r.calls[0].payload.product.body_html,product.basic.description);
  assert.equal(r.guard.active,false);assert.equal(r.guard.lifecycle.completion.kind,'remoteAccepted');assert.equal(Date.parse(db.records.get(LK).expiresAt),0);
  assert.equal(db.records.get(PK).ownership.claimedByVendorId,product.vendorId);
 });
 for(const [name,response,classification]of[
  ['202',{status:202,data:{product:{id:111}}},'pending'],
  ['errors-scalar',{status:200,data:{product:{id:111},errors:'denied'}},'applicationError'],
  ['errors-object',{status:200,data:{product:{id:111},errors:{body_html:['denied']}}},'applicationError'],
  ['422',Object.assign(Error('REJECTED'),{response:{status:422,data:{errors:{title:['invalid']}}}}),'applicationError'],
  ['404',Object.assign(Error('NOT_FOUND'),{response:{status:404,data:{errors:'Not Found'}}}),'applicationError'],
  ['timeout',Object.assign(Error('TIMEOUT'),{code:'ETIMEDOUT'}),'timeout'],
  ['disconnect',Object.assign(Error('RESET'),{code:'ECONNRESET'}),'disconnection'],
  ['transport',Error('TRANSPORT_UNKNOWN'),'transportUncertain'],
  ['missing-identity',{status:200,data:{product:{handle:'p1'}}},'ambiguousResponse'],
 ])test(`${app} actual ${name} retains request evidence and blocks replay [IV-04]`,async()=>{
  const db=seed(),r=await runWriter(app,{db,response});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'PUT');assert.equal(r.calls[0].url,'/products/111.json');
  assert.equal(r.guard.active,true);assert.equal(r.guard.lifecycle.state,'uncertain');assert.equal(r.guard.lifecycle.outcome?.classification,classification);
  assert.deepEqual(JSON.parse(r.guard.lifecycle.serializedPayload),r.calls[0].payload);
  assert.equal(r.guard.lifecycle.requestBodyHash,domain.bodyHashContent(product.basic.description));
  const again=await runWriter(app,{db});assert(again.error);assert.equal(again.calls.length,0);assert.equal(db.records.get(PK).shopify.identifiers.productId,111);
 });
 for(const phase of ['dispatching','completed'])test(`${app} ${phase} persistence abort [IV-04]`,async()=>{
  const db=seed(),run=db.runTransaction.bind(db);
  db.runTransaction=fn=>run(tx=>fn({...tx,set(ref,data,...rest){if(ref.path===RK&&data.bodyWriteGuard?.lifecycle?.state===phase)throw Error('INJECTED_COMMIT_FAILURE');return tx.set(ref,data,...rest);}}));
  const r=await runWriter(app,{db});assert(r.error);assert.equal(r.calls.length,phase==='dispatching'?0:1);assert.equal(r.guard.active,true);assert.notEqual(r.guard.lifecycle.state,'completed');
  assert.equal(r.guard.lifecycle.outcome?.classification,'persistenceFailure');
 });
 test(`${app} auxiliary failure preserves completed product outcome [IV-04]`,async()=>{
  const r=await runWriter(app,{aux:true});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'PUT');assert.equal(r.guard.active,true);assert.equal(r.guard.lifecycle.completion.kind,'remoteAccepted');assert.equal(r.guard.lifecycle.outcome?.classification,'postDispatchAuxiliaryFailure');
 });
 test(`${app} stale target at acquisition boundary cannot dispatch [IV-07/09]`,async()=>{
  const db=seed(),run=db.runTransaction.bind(db);let changed=false;
  db.runTransaction=async fn=>{const r=await run(fn);if(!changed&&r?.lease&&r?.guard){changed=true;db.records.set(PK,{...product,shopify:{productId:222}});}return r;};
  const r=await runWriter(app,{db});assert(r.error);assert.equal(r.calls.length,0);assert.equal(r.guard.active,true);assert.equal(r.guard.shopifyProductId,111);
 });
 test(`${app} executor never infers create from a null target [IV-09]`,async()=>{
  const p=copy();p.shopify={};const db=seed(p),calls=[];
  const s=app==='Admin'?admin(db,{post:async(...args)=>{calls.push(args);return{status:201,data:{product:{id:333}}};}}).store:await vendor(db,{post:async(...args)=>{calls.push(args);return{status:201,data:{product:{id:333}}};}});
  await s.acquireBodyCoordination({productId:'p1',mode:'sync',holder:'h',operationId:'o',ttlMs:60000});
  await assert.rejects(s.executeBodyProductMutation('p1','h','o',{product:{title:'unapproved'}}));assert.equal(calls.length,0);assert.equal(guard(db).lifecycle.state,'acquired');
 });
}
test('Admin ignores stale caller content and uses authoritative body [IV-07]',async()=>{
 const caller=copy();caller.basic.description='<p>STALE CALLER</p>';
 const r=await runWriter('Admin',{caller});assert.equal(r.error,null);assert.equal(r.calls[0].payload.product.body_html,product.basic.description);
});
for(const allowCreate of [undefined,true])test(`Admin missing target cannot implicitly create (${allowCreate}) [IV-09]`,async()=>{
 const p=copy();p.shopify={};p.source='shopify';const r=await runWriter('Admin',{p,options:{allowCreate}});assert(r.error);assert.equal(r.calls.length,0);
});
test('Admin pre-dispatch payload failure terminates without permanent guard [IV-04]',async()=>{
 const r=await runWriter('Admin',{mapperFailure:true});assert(r.error);assert.equal(r.calls.length,0);assert.equal(r.guard.active,false);assert.equal(r.guard.lifecycle.completion.kind,'noDispatch');assert.equal(Date.parse(r.db.records.get(LK).expiresAt),0);
});
test('publication thrown callback marks original claimed attempt uncertain [IV-07]',async()=>{
 const db=seed(product,{[OK]:owned}),s=admin(db).service;let calls=0;
 await assert.rejects(s.publishApprovedBody('p1',product,{idempotencyKey:'throw',expectedRevision:1},{id:1,name:'Owner'},async()=>{calls++;throw Error('RESET');}));
 assert.equal(calls,1);const root=db.records.get(RK),a=db.records.get(RK+'/bodyAttempts/'+root.activeBodyPublication);
 assert.equal(a.state,'uncertain');assert.equal(a.leaseOwner,null);assert.equal(root.bodyWriteGuard.active,true);assert.equal(Date.parse(db.records.get(LK).expiresAt),0);
});
test('publication stale callback cannot change newer approved revision [IV-07]',async()=>{
 const db=seed(product,{[OK]:owned}),next={...owned,bodyRevision:2,marker:'newer'};
 try{await admin(db).service.publishApprovedBody('p1',product,{idempotencyKey:'stale',expectedRevision:1},{id:1,name:'Owner'},async()=>{db.records.set(OK,next);throw Error('RESET');});}catch{}
 assert.deepEqual(db.records.get(OK),next);assert.equal(guard(db).active,true);
});
test('expired publication claim cannot mark attempt [IV-07]',async()=>{
 const db=seed(product,{[OK]:owned}),a=admin(db);
 const attempt={attemptId:'a',productId:'p1',shopifyProductId:111,revision:1,bodyHash:owned.bodyHash,serializedPayload:owned.bodyHtml,state:'pending',operationId:'op',leaseOwner:'owner',leaseExpiresAt:new Date(0).toISOString()};
 db.records.set(RK,{activeBodyPublication:'a'});db.records.set(RK+'/bodyAttempts/a',attempt);const before=snapshot(db);
 await a.store.markBodyAttempt('p1','a','owner','uncertain','late');assert.equal(snapshot(db),before);
});

// Added after the initial 55-case before run; these are supplemental safety cases.
const newProduct=()=>({...copy(),shopify:{}});
test('Admin explicitly authorized new vendor listing creates once and links atomically [IV-09]',async()=>{
 const p=newProduct(),db=seed(p),r=await runWriter('Admin',{p,db,options:{allowCreate:true},response:{status:201,data:{product:{id:333,handle:'new-listing',admin_graphql_api_id:'gid://shopify/Product/333'}}}});
 assert.equal(r.error,null);assert.equal(r.result.action,'created');assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'POST');assert.equal(r.calls[0].url,'/products.json');assert.equal(r.calls[0].payload.product.id,undefined);
 assert.equal(r.guard.active,false);assert.equal(r.guard.shopifyProductId,null);assert.equal(r.guard.lifecycle.completion.responseTarget,333);assert.equal(db.records.get(PK).shopify.productId,333);assert.deepEqual(db.records.get(PK).ownership,p.ownership);
 const again=await runWriter('Admin',{p:db.records.get(PK),db,response:{status:200,data:{product:{id:333,handle:'new-listing'}}}});assert.equal(again.error,null);assert.equal(again.calls.length,1);assert.equal(again.calls[0].method,'PUT');assert.equal(again.calls[0].url,'/products/333.json');
});
for(const change of ['imported','unapproved','unclaimed','previousLinkage','protected'])test('Admin new listing rejects '+change+' despite explicit flag [IV-09]',async()=>{
 const p=newProduct();if(change==='imported')p.source='shopify';if(change==='unapproved')p.lifecycleStatus='pending';if(change==='unclaimed')p.ownership.claimed=false;if(change==='previousLinkage')p.shopify.syncedAt='2026-01-01';
 const db=seed(p,change==='protected'?{[OK]:owned}:{}),r=await runWriter('Admin',{p,db,options:{allowCreate:true}});assert(r.error);assert.equal(r.calls.length,0);assert.deepEqual(db.records.get(PK),p);
});
for(const failure of ['timeout','201-missing-id','linkagePersistence'])test('Admin create '+failure+' cannot create twice [IV-04/09]',async()=>{
 const p=newProduct(),db=seed(p);let response={status:201,data:{product:{id:333,handle:'new'}}};
 if(failure==='timeout')response=Object.assign(Error('TIMEOUT'),{code:'ETIMEDOUT'});
 if(failure==='201-missing-id')response={status:201,data:{product:{handle:'new'}}};
 if(failure==='linkagePersistence'){
  const run=db.runTransaction.bind(db);db.runTransaction=fn=>run(tx=>fn({...tx,set(ref,data,...rest){if(ref.path===PK&&data.shopifyProductId===333)throw Error('LINKAGE_COMMIT_FAILURE');return tx.set(ref,data,...rest);}}));
 }
 const r=await runWriter('Admin',{p,db,response,options:{allowCreate:true}});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'POST');assert.equal(r.guard.active,true);assert.equal(db.records.get(PK).shopify.productId,undefined);
 const replay=await runWriter('Admin',{p,db,options:{allowCreate:true}});assert(replay.error);assert.equal(replay.calls.length,0);
});
for(const app of ['Admin','Vendor']){
 test(`${app} wrong response GID retains protection [IV-09]`,async()=>{
  const r=await runWriter(app,{response:{status:200,data:{product:{id:111,admin_graphql_api_id:'gid://shopify/Collection/111'}}}});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.guard.active,true);assert.equal(r.guard.lifecycle.outcome.classification,'ambiguousResponse');
 });
 test(`${app} local product persistence failure stays protected [IV-04]`,async()=>{
  const db=seed(),collection=db.collection.bind(db),run=db.runTransaction.bind(db);
  if(app==='Admin')db.runTransaction=fn=>run(tx=>fn({...tx,set(ref,data,...rest){if(ref.path===PK)throw Error('LOCAL_WRITE_FAILURE');return tx.set(ref,data,...rest);}}));
  else db.collection=name=>{const col=collection(name);if(name!=='products')return col;return {...col,doc(id){const ref=col.doc(id);return {...ref,update:async()=>{throw Error('LOCAL_WRITE_FAILURE');}};}};};
  const r=await runWriter(app,{db});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.guard.active,true);assert.equal(r.guard.lifecycle.completion.kind,'remoteAccepted');assert.equal(r.guard.lifecycle.outcome.classification,'persistenceFailure');assert.equal(db.records.get(PK).shopify.identifiers.productId,111);
 });
 test(`${app} ordinary product snapshot change after acquisition blocks dispatch [IV-07]`,async()=>{
  const db=seed(),run=db.runTransaction.bind(db);let changed=false;db.runTransaction=async fn=>{const r=await run(fn);if(!changed&&r?.guard&&r?.lease){changed=true;const p=copy();p.basic.description='<p>changed after acquisition</p>';db.records.set(PK,p);}return r;};
  const r=await runWriter(app,{db});assert(r.error);assert.equal(r.calls.length,0);assert.equal(r.guard.active,true);
 });
 test(`${app} body-omitting pending product write remains an outgoing mutation [IV-04/07]`,async()=>{
  const r=await runWriter(app,{db:seed(product,{[OK]:owned}),response:{status:202,data:{product:{id:111}}}});assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.calls[0].method,'PUT');assert.equal(Object.hasOwn(r.calls[0].payload.product,'body_html'),false);assert.equal(r.guard.active,true);assert.equal(r.guard.lifecycle.bodyIncluded,false);assert.equal(r.guard.lifecycle.requestBodyHash,null);
 });
}
test('Admin draft without existing target has genuine noDispatch and no create [IV-04/09]',async()=>{
 const p=newProduct(),r=await runWriter('Admin',{p,options:{shopifyApiStatus:'draft'}});assert.equal(r.error,null);assert.equal(r.calls.length,0);assert.equal(r.guard.active,false);assert.equal(r.guard.lifecycle.completion.kind,'noDispatch');
});
for(const path of ['draft','approval','publication'])test('Admin '+path+' rejects conflicting current backend linkage before writes [IV-09]',async()=>{
 const p=copy();p.shopify.productId=222;const db=seed(p,{[OK]:owned}),s=admin(db).service,before=snapshot(db);let calls=0;
 const request=path==='draft'?s.createBodyDraft('p1',product,{bodyHtml:'<p>x</p>',expectedRevision:0},{id:1,name:'Owner'}):path==='approval'?s.approveBodyRevision('p1',product,{revision:1,expectedRevision:0,bodyHtml:owned.bodyHtml,shopifyProductId:111,shopifyGraphqlId:owned.shopifyGraphqlId,handle:'p1'},{id:1,name:'Owner'}):s.publishApprovedBody('p1',product,{idempotencyKey:'identity',expectedRevision:1},{id:1,name:'Owner'},async()=>{calls++;return{confirmed:true};});
 await assert.rejects(request);assert.equal(calls,0);assert.equal(snapshot(db),before);
});
for(const invalid of ['system','random','expired','newerRevision'])test('publication '+invalid+' context cannot change state [IV-07]',async()=>{
 const db=seed(product,{[OK]:owned}),s=admin(db).store,attemptId='a',operationId='op';
 const attempt={attemptId,idempotencyKey:'a',productId:'p1',shopifyProductId:111,revision:1,bodyHash:owned.bodyHash,serializedPayload:owned.bodyHtml,state:'pending',actorId:1,actorName:'Owner',operationId,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),leaseOwner:null,leaseExpiresAt:null};
 await s.beginBodyAttempt('p1',owned,attempt);const a=await s.acquireBodyCoordination({productId:'p1',holder:'publish-1',mode:'publish',operationId,ttlMs:60000,expectedRevision:1,bodyHash:owned.bodyHash,allowActiveAttemptId:attemptId});const context={holder:'publish-1',operationId,leaseId:a.lease.leaseId};const c=await s.claimBodyAttempt('p1',attemptId,context);
 assert(await s.renewBodyPublicationContext('p1',attemptId,c.owner,context,60000));assert.equal(db.records.get(LK).operationId,operationId);
 await s.enterBodyPublication('p1','publish-1',operationId);
 if(invalid==='expired')db.records.set(RK+'/bodyAttempts/a',{...db.records.get(RK+'/bodyAttempts/a'),leaseExpiresAt:new Date(0).toISOString()});
 if(invalid==='newerRevision')db.records.set(OK,{...owned,bodyRevision:2});
 const before=snapshot(db);await assert.rejects(s.markBodyOwnershipUncertain('p1',attemptId,'late',{...context,claimOwner:invalid==='system'?'system':invalid==='random'?'random':c.owner}));assert.equal(snapshot(db),before);
});

function routeFixture(db){
 const calls=[],a=admin(db,{put:async(url,payload)=>{calls.push({method:'PUT',url,payload});return{status:200,data:{product:{id:111,handle:'p1'}}};}});
 const unused=new Proxy({}, {get:(_,key)=>key==='__esModule'?false:()=>{throw Error('UNEXPECTED_ROUTE_DEPENDENCY '+String(key));}});
 const mocks={'../config/firebase':{firestore:db},'firebase-admin':{__esModule:true,default:{firestore:{Timestamp:class FixtureTimestamp{},FieldValue:{serverTimestamp:()=> 'fixture-time',delete:()=> 'fixture-delete'}}}},'../services/shopifyProductSync':a.writer,'../utils/enrichProductsWithVendors':{enrichProductsWithVendors:async p=>p}};
  for(const n of ['../services/shopifyProductImport','../services/productsSyncLogs.service','../services/productsSyncProgress.service','../services/firestoreExport.service','../services/productDeletion.service','../utils/urlValidation'])mocks[n]=unused;
  mocks['../services/productSubmission.service']=load('services/productSubmission.service.ts');
 const router=load('routes/products.routes.ts',mocks).default;
 const request=(body,method='PATCH',url='/p1')=>new Promise((resolve,reject)=>{
  const req={method,url,headers:{},socket:{},connection:{},body};
  const headers={},res={statusCode:200,status(value){this.statusCode=value;return this;},json(payload){resolve({status:this.statusCode,payload});},setHeader(k,v){headers[k]=v;},getHeader(k){return headers[k];},end(value){let payload=value?.toString();try{payload=JSON.parse(payload);}catch{}resolve({status:this.statusCode,payload});}};
  router.handle(req,res,error=>error?reject(error):resolve({status:404}));
 });
 return{calls,request};
}
test('Admin actual PATCH uses persisted editable content and preserves identity/provenance [IV-07/09]',async()=>{
 const db=seed(),f=routeFixture(db),r=await f.request({basic:{...product.basic,description:'<p>Owner local edit</p>'},shopify:{productId:222,identifiers:{productId:222}},shopifyProductId:222,source:'shopify',ownership:{claimed:false},allowCreate:true,operationId:'client-op'});
 assert.equal(r.status,200);assert.equal(f.calls.length,1);assert.equal(f.calls[0].method,'PUT');assert.equal(f.calls[0].url,'/products/111.json');assert.equal(f.calls[0].payload.product.body_html,'<p>Owner local edit</p>');assert.equal(db.records.get(PK).source,'vendor');assert.equal(db.records.get(PK).ownership.claimed,true);assert.notEqual(guard(db).operationId,'client-op');
});
test('Admin actual PATCH client flags cannot qualify imported missing-target product for creation [IV-09]',async()=>{
 const p=newProduct();p.source='shopify';const db=seed(p),f=routeFixture(db),r=await f.request({source:'vendor',ownership:product.ownership,lifecycleStatus:'active',allowCreate:true});
 assert.equal(r.status,500);assert.equal(f.calls.length,0);assert.equal(db.records.get(PK).source,'shopify');assert.equal(db.records.get(PK).shopify.productId,undefined);
});
test('Admin actual status caller rejects contradictions before synchronization or local mutation [IV-09]',async()=>{
 const p=copy();p.shopify.productId=222;const db=seed(p),before=snapshot(db),f=routeFixture(db),r=await f.request({lifecycleStatus:'active'},'POST','/p1/status');
 assert.equal(r.status,500);assert.equal(f.calls.length,0);assert.equal(snapshot(db),before);
});
