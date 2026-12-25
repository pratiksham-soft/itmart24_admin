
const fs=require("node:fs"),assert=require("node:assert/strict"),express=require("express");
const test=require("node:test");
const {load}=require("./helpers/editorialHarness");
const core=load("services/productEditorial.domain.ts"),d=load("services/productEditorial.body.domain.ts",{"./productEditorial.domain":core}),seo=load("services/productSeoEditorial.domain.ts");
const html="<p>Approved fixture</p>",approved={schemaVersion:1,adminDocumentId:"p",shopifyProductId:123,shopifyGraphqlId:"gid://shopify/Product/123",handle:"p",ownershipState:"approved",bodyRevision:1,bodyHash:d.bodyHashContent(html),bodyHtml:html,updatedAt:new Date().toISOString()};
const state={records:new Map(),queries:[],mutablePoolCalls:0,readonlyPoolCalls:0,fsReads:0,fsWrites:0,transactions:0,storageUnavailable:false,cold:false,row:null,sqlStatements:[],sqlWrites:0,ddl:0,seeds:0,initializations:0,externalCalls:0,sets:0,updates:0,deletes:0};
const db={collection:name=>ref(name),runTransaction:async()=>{state.transactions++;throw new Error("Unexpected status mutation transaction");}};
function ref(p){return{path:p,doc:k=>ref(p+"/"+k),collection:k=>ref(p+"/"+k),get:async()=>{state.fsReads++;if((state.storageUnavailable==="ownership" && p.endsWith("/bodyApproved/current")) || (state.storageUnavailable==="guard" && p==="productEditorial/p"))throw new Error("Fixture ownership storage unavailable");return{exists:state.records.has(p),data:()=>state.records.get(p)};},set:()=>{state.fsWrites++;state.sets++;throw new Error("Blocked set");},update:()=>{state.fsWrites++;state.updates++;throw new Error("Blocked update");},delete:()=>{state.fsWrites++;state.deletes++;throw new Error("Blocked delete");}};}
const pool={query:async sql=>{const verb=sql.trim().split(/\s+/)[0];state.queries.push(verb);state.sqlStatements.push(sql);if(verb!=="SELECT")state.sqlWrites++;if(["CREATE","ALTER","DROP"].includes(verb))state.ddl++;return{rowCount:state.row?1:0,rows:state.row?[state.row]:[]};}};
const auth=load("services/adminAuth.service.ts",{"./analyticsPostgres.service":{getAnalyticsPool:async()=>{state.mutablePoolCalls++;if(state.cold)state.initializations++;if(state.cold)throw Object.assign(new Error("Fixture cold mutable pool"),{status:503});return pool;},getInitializedAnalyticsPool:()=>{state.readonlyPoolCalls++;if(state.cold)throw Object.assign(new Error("Fixture cold readonly pool"),{status:503});return pool;}}});
const middleware=load("middleware/adminAuth.middleware.ts",{"../services/adminAuth.service":auth});
const store=load("services/productEditorial.body.store.ts",{"../config/firebaseAdmin":{firestore:db},"./productEditorial.body.domain":d,"./productEditorial.domain":core});
const service=load("services/productEditorial.body.service.ts",{"../config/firebaseAdmin":{firestore:db},"./productEditorial.body.store":store,"./productEditorial.body.domain":d,"./productEditorial.domain":core});

const unused=new Proxy({}, {get:(_,key)=>key==="__esModule"?false:()=>{state.externalCalls++;throw new Error("Unrelated feature invoked: "+String(key));}});
const productsMocks={"../config/firebase":{firestore:db},"firebase-admin":{__esModule:true,default:{}}};
productsMocks["../services/productSubmission.service"] = require("../src/services/productSubmission.service");
for(const n of ["../services/shopifyProductSync","../utils/enrichProductsWithVendors","../services/shopifyProductImport","../services/productsSyncLogs.service","../services/productsSyncProgress.service","../services/firestoreExport.service","../services/productDeletion.service","../utils/urlValidation"])productsMocks[n]=unused;
const products=load("routes/products.routes.ts",productsMocks).default;
const prosExports=load("routes/productEditorial.routes.ts",{"../config/firebaseAdmin":{firestore:db},"../middleware/adminAuth.middleware":middleware,"../services/productEditorial.domain":core,"../services/productEditorial.store":unused,"../services/productEditorial.shopify":unused,"../services/productEditorial.publish":unused,"../services/productEditorialWorker.service":unused});
const pros=prosExports.default;
const body=load("routes/productEditorial.body.routes.ts",{"../middleware/adminAuth.middleware":middleware,"../services/productEditorial.body.service":service,"../services/productEditorial.domain":core,"./productEditorial.routes":prosExports}).default;
const preview=load("routes/productSeoEditorial.routes.ts",{"../middleware/adminAuth.middleware":middleware,"../services/productSeoEditorial.domain":seo}).default;
const appSource=fs.readFileSync("src/app.ts","utf8"),appMocks={};
for(const match of appSource.matchAll(/from "(.*routes\/[^"]+)"/g))appMocks[match[1]]={__esModule:true,default:express.Router()};
appMocks["./routes/products.routes"]={__esModule:true,default:products};
appMocks["./routes/productProsCons.routes"]={__esModule:true,default:pros};
appMocks["./routes/productSeoEditorial.routes"]={__esModule:true,default:preview};
appMocks["./routes/productEditorial.body.routes"]={__esModule:true,default:body};
const app=load("app.ts",appMocks).default;
function request(target,url,token="fixture",method="GET"){return new Promise((resolve,reject)=>{
 const headers={},req={method,url,headers:token?{authorization:"Bearer "+token}:{},socket:{},connection:{},body:{role:"owner",actor:{id:999,role:"owner"}},adminUser:{id:999,role:"owner"}};
 const res={statusCode:200,setHeader(k,v){headers[k.toLowerCase()]=v;},getHeader(k){return headers[k.toLowerCase()];},removeHeader(k){delete headers[k.toLowerCase()];},end(value){let payload=value?.toString();try{payload=JSON.parse(payload);}catch{}resolve({status:this.statusCode,payload});}};
 try{target.handle(req,res,error=>error?reject(error):resolve({status:404}));}catch(e){reject(e);}
});}

function reset(kind="protected",session="valid"){
 const guard={active:true,holder:"original",operationId:"original-op",mode:"sync",startedAt:"2000-01-01T00:00:00Z",resolvedAt:null};
 state.records=new Map();
 if(["protected","guardProtected"].includes(kind))state.records.set("productEditorial/p/bodyApproved/current",approved);
 if(kind==="unowned")state.records.set("productEditorial/p/bodyApproved/current",{...approved,ownershipState:"unowned",bodyHtml:null,bodyHash:null,bodyRevision:null});
 if(kind==="malformed")state.records.set("productEditorial/p/bodyApproved/current",{schemaVersion:99});
 if(kind==="invalidProtected")state.records.set("productEditorial/p/bodyApproved/current",{...approved,bodyHtml:null});
 if(kind==="missingHandle"){const r={...approved};delete r.handle;state.records.set("productEditorial/p/bodyApproved/current",r);}
 if(kind==="malformedApprovalMetadata")state.records.set("productEditorial/p/bodyApproved/current",{...approved,approverId:"not-a-number"});
 if(["guard","guardProtected","expiredLease"].includes(kind))state.records.set("productEditorial/p",{bodyWriteGuard:guard});
 if(kind==="expiredLease")state.records.set("productEditorial/p/bodyLease/current",{holder:"original",expiresAt:"2000-01-01T00:00:00Z"});
 if(kind==="malformedGuard")state.records.set("productEditorial/p",{bodyWriteGuard:"invalid guard"});
 if(kind==="legacyGuard")state.records.set("productEditorial/p",{bodyWriteGuard:{mode:"sync",holder:"legacy",startedAt:"2000-01-01T00:00:00Z",resolvedAt:null}});
 if(kind==="resolved")state.records.set("productEditorial/p",{productId:"p",schemaVersion:1,bodyWriteGuard:require("./helpers/bodyCoordinationFixtures").canonicalResolvedGuard({id:"p",target:123})});
 if(kind==="legacyActiveGuard")state.records.set("productEditorial/p",{bodyWriteGuard:{active:true,mode:"sync",holder:"legacy",resolvedAt:null}});
 state.sqlStatements=[];state.sqlWrites=0;state.ddl=0;state.seeds=0;state.initializations=0;state.externalCalls=0;state.sets=0;state.updates=0;state.deletes=0;
 state.queries=[];state.mutablePoolCalls=0;state.readonlyPoolCalls=0;state.fsReads=0;state.fsWrites=0;state.transactions=0;
 state.storageUnavailable=kind==="ownershipFailure"?"ownership":kind==="guardFailure"?"guard":false;
 state.cold=session==="cold";
 const role=session.startsWith("role:")?session.slice(5):session==="unauthorized"?"viewer":"admin";
 state.row=session==="unknown"?null:{id:1,name:"Fixture",role,status:session==="inactive"?"inactive":"active",session_id:1,expires_at:session==="expired"?"2000-01-01T00:00:00Z":"2099-01-01T00:00:00Z"};
}


function assertReadOnly(before) {
 assert.equal(state.mutablePoolCalls,0,"no mutable SQL pool access or lazy initialization");
 assert(state.queries.every(x=>x==="SELECT"),"no DDL, seed, INSERT, UPDATE or DELETE statements");
 assert.deepEqual([state.sqlWrites,state.ddl,state.seeds,state.initializations,state.externalCalls,state.sets,state.updates,state.deletes],[0,0,0,0,0,0,0,0],"zero mutation, initialization, seed or external-request counters");
 assert.equal(state.fsWrites,0,"no Firestore writes");
 assert.equal(state.transactions,0,"no mutating transactions");
 assert.equal(JSON.stringify([...state.records]),before,"all synthetic records preserved byte-for-byte");
}
const ownershipCases=[
 ["absent",200,"unowned",false],["unowned",200,"unowned",false],["protected",200,"approvedOwned",true],
 ["malformed",503,"ownershipUnavailable",true],["ownershipFailure",503,"ownershipUnavailable",true],
 ["guard",423,"protectionActive",true],["guardProtected",423,"protectionActive",true],
 ["expiredLease",423,"protectionActive",true],["guardFailure",503,"ownershipUnavailable",true],
 ["malformedGuard",503,"ownershipUnavailable",true],["legacyGuard",503,"ownershipUnavailable",true],
 ["legacyActiveGuard",423,"protectionActive",true],["resolved",200,"unowned",false],["invalidProtected",503,"ownershipMalformed",true],
 ["missingHandle",503,"ownershipMalformed",true],["malformedApprovalMetadata",503,"ownershipMalformed",true],
];
for(const endpoint of ["ownership","sync-decision"]){
 for(const [fixture,status,reason,omit]of ownershipCases){
  test("mounted "+endpoint+": "+fixture,async()=>{
   reset(fixture);const before=JSON.stringify([...state.records]);
   for(let repeat=0;repeat<2;repeat++){
    const response=await request(app,"/api/products/p/body/"+endpoint);
    assert.equal(response.status,status);assert.equal(response.payload.success,status===200);
    assert.equal(response.payload.data.reason,reason);assert.equal(response.payload.data.omitBodyHtml,omit);
    assertReadOnly(before);
   }
   const decision=await service.resolveBodySyncDecision("p",{id:0,name:"readonly",mode:"sync"},{acquireLease:false});
   assert.equal(decision.omitBodyHtml,omit);
   assert.equal(Object.values(decision).some(x=>typeof x==="function"),false,"no mutation callbacks");
   assertReadOnly(before);
  });
 }
 for(const session of ["valid","missing","unknown","expired","inactive","unauthorized","cold",
   "role:admin","role:superadmin","role:owner","role:editor","role:moderator","role:read-only","role:viewer","role:arbitrary"]){
  test("mounted "+endpoint+": session "+session+" (forged request identity ignored)",async()=>{
   reset("protected",session);const before=JSON.stringify([...state.records]);
   const response=await request(app,"/api/products/p/body/"+endpoint,session==="missing"?null:"fixture");
   const expected=["missing","unknown","expired","inactive"].includes(session)?401:session==="cold"?503:
    ["unauthorized","role:read-only","role:viewer","role:arbitrary"].includes(session)?403:200;
   assert.equal(response.status,expected);
   assert.equal(state.sqlStatements.length,["missing","cold"].includes(session)?0:["unknown","expired","inactive"].includes(session)?1:2,"actual session SELECT count");
   assertReadOnly(before);
  });
 }
}
for(const [label,router]of[["Pros & Cons",pros],["body POST",body]]){
 for(const layer of router.stack.filter(x=>x.route)){
  const method=Object.keys(layer.route.methods)[0];if(router===body&&method==="get")continue;
  const url="/api/products"+layer.route.path.replace(":id","p").replace(":jobId","j").replace(":proposalId","q");
  test(label+" authentication preserved: "+method+" "+layer.route.path,async()=>{
   assert.equal(layer.route.stack[0].handle,middleware.requireAdminAuth);
   reset("protected");const response=await request(app,url,null,method.toUpperCase());assert.equal(response.status,401);
  });
 }
}
for(const [method,url,role]of[["POST","/api/products/p/pros-cons/publish","moderator"],
 ["PATCH","/api/products/p/pros-cons/draft","moderator"],["GET","/api/products/p/pros-cons","viewer"]]){
 test("Pros & Cons action permission preserved: "+role+" "+method+" "+url,async()=>{
  reset("protected","role:"+role);assert.equal((await request(app,url,"fixture",method)).status,403);
 });
}
test("SEO preview remains authenticated",async()=>{
 reset("protected");assert.equal((await request(app,"/api/products/p/seo-copy/preview",null,"POST")).status,401);
});
test("ambiguous legacy lease release is refused and preserves guard, ownership and history",async()=>{
 const {memoryFirestore}=require("./helpers/editorialHarness");
 const records={"productEditorial/p/bodyLease/current":{holder:"holder-a",expiresAt:"2099-01-01T00:00:00Z"},
  "productEditorial/p":{bodyWriteGuard:{active:true,holder:"holder-a",operationId:"op-a"}},
  "productEditorial/p/bodyApproved/current":approved,"productEditorial/p/bodyHistory/retained":{action:"fixture"}};
 const mem=memoryFirestore(records),before=JSON.stringify([...mem.records]);
 const isolatedStore=load("services/productEditorial.body.store.ts",{"../config/firebaseAdmin":{firestore:mem},
  "./productEditorial.body.domain":d,"./productEditorial.domain":core});
 await isolatedStore.releaseBodyLease("p","holder-a");
 await isolatedStore.releaseBodyLease("p","holder-a","stale-op");
 assert.equal(JSON.stringify([...mem.records]),before,"identity-less legacy lease is never mutated by holder alone");
});
test("modern lease release preserves persistent guard, ownership and history",async()=>{
 const {memoryFirestore}=require("./helpers/editorialHarness");
 const records={"products/p":{id:"p",shopify:{identifiers:{productId:123}}},
  "productEditorial/p/bodyApproved/current":approved,"productEditorial/p/bodyHistory/retained":{action:"fixture"}};
 const mem=memoryFirestore(records);
 const isolatedStore=load("services/productEditorial.body.store.ts",{"../config/firebaseAdmin":{firestore:mem},
  "./productEditorial.body.domain":d,"./productEditorial.domain":core});
 await isolatedStore.acquireBodyCoordination({productId:"p",holder:"holder-a",mode:"sync",ttlMs:60000,operationId:"op-a"});
 const expires=mem.records.get("productEditorial/p/bodyLease/current").expiresAt;
 const before=JSON.stringify([...mem.records].filter(([p])=>!p.includes("/bodyLease/")));
 await isolatedStore.releaseBodyLease("p","holder-a","wrong-op");
 assert.equal(mem.records.get("productEditorial/p/bodyLease/current").expiresAt,expires);
 await isolatedStore.releaseBodyLease("p","holder-a","op-a");
 assert.equal(JSON.stringify([...mem.records].filter(([p])=>!p.includes("/bodyLease/"))),before);
 assert.equal(mem.records.get("productEditorial/p/bodyLease/current").expiresAt,new Date(0).toISOString());
});
for(const entry of ["config/firebaseAdmin.ts","services/adminAuth.service.ts","services/shopifyHttp.ts"]){
 test("isolation rejects direct/uninjected provider dependency before initialization: "+entry,()=>{
  assert.throws(()=>load(entry),/Test isolation:/);
 });
}
test("isolation rejects nested permissions-router fallback before Firebase can initialize",()=>{
 assert.throws(()=>load("routes/productEditorial.body.routes.ts",{
  "../middleware/adminAuth.middleware":middleware,"../services/productEditorial.body.service":service,
  "../services/productEditorial.domain":core,
 }),/Test isolation: unlisted dependency.*productEditorial.routes/);
});
test("isolation permits pure domain imports while rejecting an uninjected store provider",()=>{
 assert.equal(load("services/productEditorial.body.domain.ts").bodyHashContent(html),d.bodyHashContent(html));
 assert.throws(()=>load("services/productEditorial.body.store.ts"),/Test isolation: unlisted dependency.*firebaseAdmin/);
});
