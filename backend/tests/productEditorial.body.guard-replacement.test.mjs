import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {createHash,randomUUID} from "node:crypto";
const require=createRequire(import.meta.url);
const {load,versionedFirestore}=require("./helpers/editorialHarness.js");
const domain=load("services/productEditorial.body.domain.ts"),core=load("services/productEditorial.domain.ts");
const RK="productEditorial/p1",PK="products/p1",LK=RK+"/bodyLease/current";
const product=()=>({id:"p1",vendorId:"v1",source:"vendor",lifecycleStatus:"pending",shopify:{},vendor:{basic:{productName:"Regression product",description:"Vendor body"}}});
async function store(app,db,calls){
 const http={post:async(url,payload)=>{calls.push({method:"POST",url,payload});return {status:201,data:{product:{id:111,handle:"regression",admin_graphql_api_id:"gid://shopify/Product/111"}}};},put:async(url,payload)=>{calls.push({method:"PUT",url,payload});return {status:200,data:{product:{id:111,handle:"regression"}}};}};
 if(app==="Admin")return load("services/productEditorial.body.store.ts",{"../config/firebaseAdmin":{firestore:db},"./shopifyHttp":{shopifyRest:http},"./productEditorial.body.domain":domain,"./productEditorial.domain":core});
 const context=vm.createContext({URL,console:{log(){},warn(){},error(){}}});
 const synthetic=values=>new vm.SyntheticModule(Object.keys(values),function(){for(const [k,v]of Object.entries(values))this.setExport(k,v);},{context});
 const provider={firestore:{FieldValue:{serverTimestamp:()=>"fixture-time",delete:()=>"fixture-delete"}}};
 const modules={axios:synthetic({default:{create:()=>http}}),crypto:synthetic({createHash,randomUUID}),"firebase-admin":synthetic({default:provider}),"../firebaseAdmin.js":synthetic({default:{...provider,db},db}),"../config/shopify.js":synthetic({SHOPIFY_CONFIG:{STORE_DOMAIN:"fixture.invalid",API_VERSION:"2024-01",ACCESS_TOKEN:"fixture"}})};
 const module=new vm.SourceTextModule(await readFile(new URL("../../../vendor_portal/backend/services/shopifyProductSync.service.js",import.meta.url),"utf8"),{context});
 await module.link(name=>{assert.ok(modules[name],name);return modules[name];});await module.evaluate();return module.namespace;
}
const input=(operationId,create=false)=>({productId:"p1",holder:"holder",operationId,mode:"sync",ttlMs:60000,allowCreate:create,creationIntent:"adminActivation",expected:{adminDocumentId:"p1",...(create?{}:{shopifyProductId:111})}});
async function seedCreated(app){
 const db=versionedFirestore({[PK]:product(),[RK]:{productId:"p1",schemaVersion:1,editorialNotes:{keep:"untouched"}}}),calls=[],api=await store(app,db,calls);
 await api.acquireBodyCoordination(input("create",true));await api.executeBodyProductMutation("p1","holder","create",{product:{title:"Regression",body_html:"Vendor body"}});
 assert.equal(await api.resolveBodyWriteGuard("p1","holder","create"),true);await api.releaseBodyLease("p1","holder","create");
 return {db,calls};
}

test("Firestore mock recursively merges set maps, including the stale-field behavior",async()=>{
 const db=versionedFirestore({[RK]:{bodyWriteGuard:{creationIntent:"newVendorProduct",lifecycle:{dispatchId:"old"}},notes:{keep:true}}});
 await db.collection("productEditorial").doc("p1").set({bodyWriteGuard:{lifecycle:{state:"acquired"}}},{merge:true});
 assert.equal(db.records.get(RK).bodyWriteGuard.creationIntent,"newVendorProduct");assert.equal(db.records.get(RK).bodyWriteGuard.lifecycle.dispatchId,"old");
 await db.collection("productEditorial").doc("p1").set({notes:{}},{merge:true});assert.deepEqual(db.records.get(RK).notes,{});
});

test("negative control: recursive acquisition merge reproduces Billbro's pre-dispatch refusal",async()=>{
 const {db,calls}=await seedCreated("Vendor");const run=db.runTransaction.bind(db);
 db.runTransaction=callback=>run(tx=>callback({...tx,set(ref,data,options){return tx.set(ref,data,ref.path===RK&&data.bodyWriteGuard?.operationId==="activate"?{merge:true}:options);}}));
 const api=await store("Admin",db,calls);await api.acquireBodyCoordination(input("activate"));
 await assert.rejects(api.executeBodyProductMutation("p1","holder","activate",{product:{id:111,status:"active"}}),/acquisition context/);
 assert.equal(calls.length,1);assert.equal(db.records.get(RK).bodyWriteGuard.creationIntent,"newVendorProduct");
});

for(const creator of ["Admin","Vendor"])for(const updater of ["Admin","Vendor"])test(`${creator} creation followed by ${updater} updates replaces the complete guard map`,async()=>{
 const {db,calls}=await seedCreated(creator),api=await store(updater,db,calls);
 for(const operationId of ["activate","later-update"]){
  await api.acquireBodyCoordination(input(operationId));
  const guard=db.records.get(RK).bodyWriteGuard;
  for(const key of ["creationIntent","resolutionEvidence","resolvedBy"])assert.equal(Object.hasOwn(guard,key),false,key);
  for(const key of ["dispatchId","serializedPayload","linkagePersistedAt","requestBodyHash","outcome"])assert.equal(Object.hasOwn(guard.lifecycle,key),false,key);
  assert.deepEqual(db.records.get(RK).editorialNotes,{keep:"untouched"});
  // Retrying the same acquisition keeps its lease and still has a clean context.
  const again=await api.acquireBodyCoordination(input(operationId));assert.equal(again.lease.leaseId,guard.leaseId);
  await api.executeBodyProductMutation("p1","holder",operationId,{product:{id:111,status:"active",body_html:"Vendor body"}});
  assert.equal(await api.resolveBodyWriteGuard("p1","holder",operationId),true);await api.releaseBodyLease("p1","holder",operationId);
 }
 assert.deepEqual(calls.map(c=>c.method),["POST","PUT","PUT"]);assert.equal(Date.parse(db.records.get(LK).expiresAt),0);
});
