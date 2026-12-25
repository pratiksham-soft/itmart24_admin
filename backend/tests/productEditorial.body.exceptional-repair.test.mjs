import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {createRequire,Module} from 'node:module';
import {createHash,randomUUID} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)), backend=resolve(here,'..'), workspace=resolve(backend,'../..');
const require=createRequire(resolve(backend,'package.json'));
const {load,versionedFirestore}=require(resolve(backend,'tests/helpers/editorialHarness.js'));
const domain=load('services/productEditorial.body.domain.ts'),core=load('services/productEditorial.domain.ts');
const product={id:'p1',vendorId:'unknown',vendorName:'Fixture',shopify:{identifiers:{productId:111,graphqlId:'gid://shopify/Product/111',handle:'p1'},shopifyStatus:'active'},basic:{productName:'Fixture',description:'<p>Source</p>',category:'Servers'},features:[],pricing:{plans:[]}};
const html='<p>Approved</p>',owned={schemaVersion:1,adminDocumentId:'p1',shopifyProductId:111,shopifyGraphqlId:'gid://shopify/Product/111',handle:'p1',ownershipState:'approved',bodyRevision:1,bodyHtml:html,bodyHash:domain.bodyHashContent(html),sourceFactsFingerprint:'fp',inputFingerprint:'ifp',approverId:1,approverName:'Fixture',approvedAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z'};
const PK='products/p1',RK='productEditorial/p1',OK=RK+'/bodyApproved/current',LK=RK+'/bodyLease/current';
const seed=extra=>versionedFirestore({[PK]:product,...extra});
const state=db=>JSON.stringify([...db.records]);
const input=(op='op-a',mode='sync')=>({productId:'p1',mode,holder:'holder',ttlMs:60000,operationId:op,expected:{adminDocumentId:'p1',shopifyProductId:111}});

function admin(db,boundary={},meta=async()=>{}){
 const store=load('services/productEditorial.body.store.ts',{'./shopifyHttp':{shopifyRest:{get:async()=>({status:200,data:{product:{id:111,handle:'p1',body_html:'<p>Unchanged remote vendor body</p>'}}}),put:async()=>{throw new Error('UNEXPECTED_PUT');},post:async()=>{throw new Error('UNEXPECTED_POST');},...boundary}},'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.domain':domain,'./productEditorial.domain':core});
 const service=load('services/productEditorial.body.service.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.store':store,'./productEditorial.body.domain':domain,'./productEditorial.domain':core});
 const http={put:async()=>{throw new Error('UNEXPECTED_PUT');},post:async()=>({status:200,data:{data:{publications:{nodes:[],edges:[]}}}}),get:async()=>{throw new Error('UNEXPECTED_GET');},...boundary};
 const writer=load('services/shopifyProductSync.ts',{'./shopifyHttp':{shopifyRest:http},'./shopifyProductMapper':load('services/shopifyProductMapper.ts'),'./shopifyMetafields':{setProductMetafields:meta},'../config/firebase':{firestore:db},'./productEditorial.body.service':service});
 return{store,service,writer};
}
async function vendor(db,boundary={}){
 const context=vm.createContext({URL,console:{log(){},warn(){},error(){}}});
 const synthetic=x=>new vm.SyntheticModule(Object.keys(x),function(){for(const[k,v]of Object.entries(x))this.setExport(k,v);},{context});
 const provider={firestore:{FieldValue:{serverTimestamp:()=> 'fixture-time',delete:()=> 'fixture-delete'}}};
 const http={put:async()=>{throw new Error('UNEXPECTED_PUT');},post:async()=>({status:200,data:{data:{metafieldsSet:{userErrors:[]},publications:{nodes:[]}}}}),get:async()=>{throw new Error('UNEXPECTED_GET');},...boundary};
 const imports={axios:synthetic({default:{create:()=>http}}),crypto:synthetic({createHash,randomUUID}),'firebase-admin':synthetic({default:provider}),'../firebaseAdmin.js':synthetic({default:{...provider,db},db}),'../config/shopify.js':synthetic({SHOPIFY_CONFIG:{STORE_DOMAIN:'fixture.invalid',API_VERSION:'2024-01',ACCESS_TOKEN:'synthetic'}})};
 const module=new vm.SourceTextModule(await readFile(resolve(workspace,'vendor_portal/backend/services/shopifyProductSync.service.js'),'utf8'),{context});
 await module.link(n=>{if(!imports[n])throw new Error('ISOLATION_REJECTS '+n);return imports[n];});await module.evaluate();return module.namespace;
}

const api=async(app,db,boundary={})=>app==='Admin'?admin(db,boundary).store:await vendor(db,boundary);
async function actualWriter(app,db,response={status:200,data:{product:{id:111,handle:'p1'}}},aux=false){
 const calls=[];const boundary={put:async(url,payload)=>{calls.push({url,payload,entry:structuredClone(db.records.get(RK)?.bodyWriteGuard?.lifecycle)});if(response instanceof Error)throw response;return response;},get:async()=>({status:200,data:{product:{id:111,handle:'p1'}}})};
 if(app==='Vendor'&&aux)boundary.post=async()=>{throw Object.assign(new Error('AUX_404'),{response:{status:404}});};
 let error=null,result;try{result=app==='Admin'?await admin(db,boundary,async()=>{if(aux)throw Object.assign(new Error('AUX_404'),{response:{status:404}});}).writer.syncProductWithShopify({product,shopifyApiStatus:'active'}):await(await vendor(db,boundary)).syncProductDraftToShopify('p1');}catch(e){error=e;}
 return {calls,error,result,guard:db.records.get(RK)?.bodyWriteGuard};
}
for(const app of ['Admin','Vendor']){
 test(app+' rejects historical fabricated completion without a request [A2-04]',async()=>{
  const db=seed(),s=await api(app,db);await s.acquireBodyCoordination(input());
  try{await s.beginBodyDispatch('p1','holder','op-a',{requestTarget:111,requestKind:'productUpdate'});await s.completeBodyDispatch('p1','holder','op-a',{requestTarget:111,responseTarget:111,httpStatus:200});}catch{}
  assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),false);
  assert.equal(db.records.get(RK).bodyWriteGuard.active,true);
  await s.releaseBodyLease('p1','holder','op-a');
  await assert.rejects(s.acquireBodyCoordination(input('next')));
 });
 for(const[name,response,success]of[
 ['valid200',{status:200,data:{product:{id:111,handle:'p1'}}},true],
 ['pending202',{status:202,data:{status:'pending'}},false],
 ['pending202-product',{status:202,data:{status:'pending',product:{id:111}}},false],
 ['errors-array',{status:200,data:{errors:['failed']}},false],
 ['errors-array-product',{status:200,data:{errors:['failed'],product:{id:111}}},false],
 ['errors-object',{status:200,data:{errors:{body_html:['failed']}}},false],
 ['errors-object-product',{status:200,data:{errors:{body_html:['failed']},product:{id:111}}},false],
 ['missing-id',{status:200,data:{product:{handle:'p1'}}},false],
 ['wrong-id',{status:200,data:{product:{id:222}}},false],
 ['malformed',{status:200,data:{product:[]}},false],
 ['timeout',Object.assign(new Error('TIMEOUT'),{code:'ETIMEDOUT'}),false],
 ['disconnect',Object.assign(new Error('DISCONNECT'),{code:'ECONNRESET'}),false]
 ])test(app+' actual writer '+name+' [A2-04]',async()=>{
  const db=seed(),r=await actualWriter(app,db,response);
  assert.equal(r.calls.length,1);assert.equal(r.calls[0].url,'/products/111.json');assert.equal(r.calls[0].payload.product.id,111);
  assert.equal(r.calls[0].entry.state,'dispatching');assert.equal(r.guard.active,!success);
  if(success){assert.equal(r.error,null);assert.equal(r.guard.resolutionEvidence.protocol,'body-coordination-v3');}
  else{assert(r.error);assert.notEqual(r.guard.lifecycle.state,'completed');}
 });
 test(app+' auxiliary404 after dispatch remains guarded [A2-04]',async()=>{
  const db=seed(),r=await actualWriter(app,db,undefined,true);assert(r.error);assert.equal(r.calls.length,1);assert.equal(r.guard.active,true);assert.notEqual(r.guard.lifecycle.completion?.kind,'noDispatch');
 });
 for(const phase of ['dispatching','completed'])test(app+' '+phase+' persistence failure [A2-04]',async()=>{
  const db=seed(),run=db.runTransaction.bind(db);db.runTransaction=fn=>run(tx=>fn({...tx,set(ref,data,...rest){if(ref.path===RK&&data.bodyWriteGuard?.lifecycle?.state===phase)throw new Error('INJECTED_PERSISTENCE');return tx.set(ref,data,...rest);}}));
  const r=await actualWriter(app,db);assert(r.error);assert.equal(r.calls.length,phase==='dispatching'?0:1);assert.equal(r.guard.active,true);assert.notEqual(r.guard.lifecycle.state,'completed');
 });
 const anomalies={
  'missing-product':(db)=>db.records.delete(PK),
  'wrong-product':(db)=>db.records.set(PK,{...product,id:'other',shopify:{identifiers:{productId:222}}}),
  'missing-lease':db=>db.records.delete(LK),
  'wrong-lease':db=>db.records.set(LK,{...db.records.get(LK),leaseId:'other-lease'}),
  'missing-index':(db,a)=>db.records.delete('_productEditorialBodyLeases/'+a.lease.leaseId),
  'index-holder':(db,a)=>{const k='_productEditorialBodyLeases/'+a.lease.leaseId;db.records.set(k,{...db.records.get(k),holder:'other'});},
  'index-mode':(db,a)=>{const k='_productEditorialBodyLeases/'+a.lease.leaseId;db.records.set(k,{...db.records.get(k),mode:'publish'});},
  'index-product':(db,a)=>{const k='_productEditorialBodyLeases/'+a.lease.leaseId;db.records.set(k,{...db.records.get(k),productId:'other'});},
  'guard-mode':db=>db.records.set(RK,{...db.records.get(RK),bodyWriteGuard:{...db.records.get(RK).bodyWriteGuard,mode:'publish'}}),
  'guard-lease':db=>db.records.set(RK,{...db.records.get(RK),bodyWriteGuard:{...db.records.get(RK).bodyWriteGuard,leaseId:'other'}})
 };
 for(const[name,corrupt]of Object.entries(anomalies)){
  for(const transition of ['continuation','cleanup'])test(app+' '+transition+' rejects '+name+' [A2-03]',async()=>{
   const db=seed(),s=await api(app,db),a=await s.acquireBodyCoordination(input());corrupt(db,a);const before=state(db);
   if(transition==='continuation')await assert.rejects(s.acquireBodyCoordination(input()));
   else {try{await s.releaseBodyLease('p1','holder','op-a');}catch{}}
   assert.equal(state(db),before);
  });
  test(app+' actual writer rejects changed '+name+' before dispatch [A2-03]',async()=>{
   const db=seed(),run=db.runTransaction.bind(db);let injected=false;
   db.runTransaction=async fn=>{const r=await run(fn);if(!injected&&r?.lease&&r?.guard){injected=true;corrupt(db,r);}return r;};
   const r=await actualWriter(app,db);assert(r.error);assert.equal(r.calls.length,0);
  });
 }
 for(const variant of ['old-v2','mode','target','status','operation','lease','product','missing-completion','null-root']){
  test(app+' blocks unsupported resolved '+variant+' unchanged [A2-01]',async()=>{
   const c={kind:'remoteAccepted',productId:'p1',operationId:'prior',leaseId:'prior-lease',holder:'prior-holder',mode:'sync',requestTarget:111,responseTarget:111,httpStatus:200,completedAt:'2026-01-01T00:00:00Z'};
   const g={active:false,holder:'prior-holder',mode:'sync',shopifyProductId:111,operationId:'prior',leaseId:'prior-lease',resolvedAt:c.completedAt,resolvedBy:'operation:prior',resolutionEvidence:{protocol:variant==='old-v2'?'body-coordination-v2':'body-coordination-v3',...c},lifecycle:{state:'completed',completion:{...c},updatedAt:c.completedAt}};
   if(variant==='mode')g.lifecycle.completion.mode='publish';
   if(variant==='target')Object.assign(g.lifecycle.completion,{requestTarget:222,responseTarget:222});
   if(variant==='status')g.lifecycle.completion.httpStatus=202;
   if(variant==='operation')g.lifecycle.completion.operationId='other';
   if(variant==='lease')g.lifecycle.completion.leaseId='other';
   if(variant==='product')g.lifecycle.completion.productId='other';
   if(variant==='missing-completion')delete g.lifecycle.completion;
   const db=seed({[RK]:variant==='null-root'?null:{productId:'p1',bodyWriteGuard:g}}),s=await api(app,db),before=state(db);
   await assert.rejects(s.acquireBodyCoordination(input()));assert.equal(state(db),before);
  });
 }
 const metadata=[
 ['handle',undefined],['handle',{}],['sourceFactsFingerprint',{}],['inputFingerprint',{}],
 ['publicationAttemptId',{}],['publicationStatus',{}],['lastShopifyReadback','bad'],['rollbackReference','bad'],
 ['approverId',-1],['approverName',{}],['approvedAt',{}],['materialSourceChangeReviewStatus','bad'],
 ['schemaVersion',99],['ownershipState','bad'],['adminDocumentId','other'],['shopifyProductId',222],
 ['shopifyGraphqlId','gid://shopify/Collection/111'],['bodyRevision',-1],['bodyHash','0'.repeat(64)],['bodyHtml',{}]
 ];
 for(const[field,value]of metadata)test(app+' invalid '+field+' cannot authorize publish [A2-05]',async()=>{
  const db=seed({[OK]:{...owned,[field]:value}}),s=await api(app,db),before=state(db),d=await s.readBodyOwnershipDecision('p1',{adminDocumentId:'p1',shopifyProductId:111});
  assert.equal(d.metadataValid,false);assert.equal(d.omitBodyHtml,true);
  await assert.rejects(s.acquireBodyCoordination({...input('publish','publish'),expectedRevision:1,bodyHash:owned.bodyHash}));assert.equal(state(db),before);
 });
 test(app+' valid nullable history retains authority [A2-05]',async()=>{
  const db=seed({[OK]:{...owned,sourceFactsFingerprint:null,inputFingerprint:null,publicationAttemptId:null,publicationStatus:null,lastShopifyReadback:null,rollbackReference:null}});
  const s=await api(app,db);assert.equal((await s.readBodyOwnershipDecision('p1')).metadataValid,true);await s.acquireBodyCoordination({...input('publish','publish'),expectedRevision:1,bodyHash:owned.bodyHash});
 });
 test(app+' noDispatch cannot renew or execute [A2-03/04]',async()=>{
  const db=seed(),s=await api(app,db);await s.acquireBodyCoordination(input());await s.completeBodyNoDispatch('p1','holder','op-a','noExistingTarget');
  if(s.renewBodyLease)assert.equal(await s.renewBodyLease('p1','holder',60000,'op-a'),false);
  await assert.rejects(s.executeBodyProductMutation('p1','holder','op-a',{product:{id:111}}));
  assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),true);await s.releaseBodyLease('p1','holder','op-a');
 });
}
test('Admin service handle cannot fabricate completion [A2-04]',async()=>{
 const db=seed(),d=await admin(db).service.resolveBodySyncDecision('p1',{id:1,name:'Fixture',mode:'sync'});
 try{await d.beginDispatch({requestTarget:111,requestKind:'productUpdate'});await d.completeDispatch({requestTarget:111,responseTarget:111,httpStatus:200});}catch{}
 assert.equal(await d.resolveWriteGuard(),false);assert.equal(db.records.get(RK).bodyWriteGuard.active,true);
});
test('publication callback cannot fabricate independent readback [A2-04]',async()=>{
 const db=seed({[OK]:owned}),a=admin(db);
 const r=await a.service.publishApprovedBody('p1',product,{idempotencyKey:'fake',expectedRevision:1},{id:1,name:'Fixture'},async(id,html,hash)=>({confirmed:true,readback:{independentVerified:true,shopifyProductId:id,bodyHash:hash,httpStatus:200}}));
 assert.equal(r.state,'uncertain');assert.equal(db.records.get(RK).bodyWriteGuard.active,true);
 assert.equal(db.records.get(RK+'/bodyAttempts/'+r.publicationAttemptId).state,'uncertain');
});
test('local release rejects lost lease/index with no transition [A2-03]',async()=>{
 const db=seed({[OK]:owned}),s=admin(db).store,a=await s.acquireBodyCoordination({...input('release','release'),expectedRevision:1,bodyHash:owned.bodyHash});
 db.records.delete(LK);db.records.delete('_productEditorialBodyLeases/'+a.lease.leaseId);const before=state(db);
 await assert.rejects(s.releaseBodyOwnership('p1',{id:1,name:'Fixture'},'restoreVendorSource',{holder:'holder',operationId:'release',leaseId:a.lease.leaseId}));assert.equal(state(db),before);
});
for(const policy of ['retainApproved','restoreVendorSource'])test('actual local '+policy+' remains compatible with Vendor [A2-01/03/04]',async()=>{
 const db=seed({[OK]:owned});await admin(db).service.releaseBodyOwnership('p1',{id:1,name:'Fixture'},policy);
 assert.equal(db.records.get(RK).bodyWriteGuard.resolutionEvidence.protocol,'body-coordination-v3');
 const r=await actualWriter('Vendor',db);assert.equal(r.error,null);assert.equal(r.calls.length,1);assert.equal(r.calls[0].payload.product.id,111);
 assert.equal(Object.hasOwn(r.calls[0].payload.product,'body_html'),policy==='restoreVendorSource');
});
const mountedFile=resolve(backend,'tests/productEditorial.body.mounted.test.js'),setup=(await readFile(mountedFile,'utf8')).split('const ownershipCases=[')[0];
const m=new Module(mountedFile,createRequire(mountedFile));m.filename=mountedFile;m.paths=Module._nodeModulePaths(dirname(mountedFile));m._compile(setup+'\nmodule.exports={request,app,reset,state,assertReadOnly};',mountedFile);
for(const endpoint of ['ownership','sync-decision'])for(const fixture of ['old-v2','contradiction','null-root'])test('mounted '+endpoint+' fail closed '+fixture+' [IV-01/A2-01]',async()=>{
 const t=m.exports;t.reset('resolved');const root=t.state.records.get('productEditorial/p');
 if(fixture==='old-v2')root.bodyWriteGuard.protocol='body-coordination-v2';
 if(fixture==='contradiction')Object.assign(root.bodyWriteGuard.lifecycle.completion,{mode:'publish',requestTarget:999,responseTarget:999});
 if(fixture==='null-root')t.state.records.set('productEditorial/p',null);
 const before=JSON.stringify([...t.state.records]),r=await t.request(t.app,'/api/products/p/body/'+endpoint);
 assert.equal(r.status,503);assert.equal(r.payload.data.omitBodyHtml,true);t.assertReadOnly(before);
});
 // These executor-interface cases necessarily follow introduction of the new API.
// They are not included in the retained pre-correction safety receipts.
for(const app of ['Admin','Vendor']){
 test(app+' controlled executor has one concurrent request and terminal cleanup [A2-03/04]',async()=>{
  const db=seed(),calls=[],s=await api(app,db,{put:async(url,payload)=>{calls.push({url,payload});return{status:200,data:{product:{id:111,handle:'p1'}}};}});
  const a=await s.acquireBodyCoordination(input()),again=await s.acquireBodyCoordination(input());
  assert.equal(a.lease.leaseId,again.lease.leaseId);
  assert.equal(await s.renewBodyLease('p1','holder',60000,'op-a'),true);
  const outcomes=await Promise.allSettled([1,2].map(()=>s.executeBodyProductMutation('p1','holder','op-a',{product:{id:111,body_html:'<p>Source</p>'}})));
  assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);assert.equal(calls.length,1);
  assert.equal(await s.renewBodyLease('p1','holder',60000,'op-a'),false);
  await assert.rejects(s.executeBodyProductMutation('p1','holder','op-a',{product:{id:111}}));
  assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),true);
  const before=JSON.stringify([...db.records].filter(([k])=>k!==LK));
  await s.releaseBodyLease('p1','holder','op-a');assert.equal(Date.parse(db.records.get(LK).expiresAt),0);
  assert.equal(JSON.stringify([...db.records].filter(([k])=>k!==LK)),before);
 });
 test(app+' genuine completed sync is accepted by other application [A2-01/04]',async()=>{
  const db=seed(),r=await actualWriter(app,db);assert.equal(r.error,null);
  const s=await api(app==='Admin'?'Vendor':'Admin',db);await s.acquireBodyCoordination(input('other-application'));
 });
 test(app+' noDispatch completion is recognized by other application [A2-01/04]',async()=>{
  const db=seed(),s=await api(app,db);await s.acquireBodyCoordination(input());
  await s.completeBodyNoDispatch('p1','holder','op-a','noExistingTarget');assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),true);await s.releaseBodyLease('p1','holder','op-a');
  await(await api(app==='Admin'?'Vendor':'Admin',db)).acquireBodyCoordination(input('other-application'));
 });
 for(const anomaly of ['index-holder','missing-index','guard-lease'])test(app+' renewal/resolution reject '+anomaly+' [A2-03]',async()=>{
  const db=seed(),s=await api(app,db,{put:async()=>({status:200,data:{product:{id:111}}})}),a=await s.acquireBodyCoordination(input());
  await s.executeBodyProductMutation('p1','holder','op-a',{product:{id:111}});
  const key='_productEditorialBodyLeases/'+a.lease.leaseId;
  if(anomaly==='index-holder')db.records.set(key,{...db.records.get(key),holder:'other'});
  if(anomaly==='missing-index')db.records.delete(key);
  if(anomaly==='guard-lease')db.records.set(RK,{...db.records.get(RK),bodyWriteGuard:{...db.records.get(RK).bodyWriteGuard,leaseId:'other'}});
  const before=state(db);assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),false);
  assert.equal(await s.renewBodyLease('p1','holder',60000,'op-a'),false);
  await s.releaseBodyLease('p1','holder','op-a');assert.equal(state(db),before);
 });
}
for(const app of ['Admin','Vendor'])test(app+' terminal operation identity cannot acquire a different lease [A2-03/04]',async()=>{
 const db=seed(),s=await api(app,db);await s.acquireBodyCoordination(input());
 await s.completeBodyNoDispatch('p1','holder','op-a','noExistingTarget');
 assert.equal(await s.resolveBodyWriteGuard('p1','holder','op-a'),true);await s.releaseBodyLease('p1','holder','op-a');
 const before=state(db);
 await assert.rejects(s.acquireBodyCoordination(input()));
 assert.equal(state(db),before);
});
