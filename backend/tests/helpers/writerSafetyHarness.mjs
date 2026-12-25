import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash,randomUUID} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export const backend=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const require=createRequire(resolve(backend,'package.json'));
const {load,versionedFirestore}=require(resolve(backend,'tests/helpers/editorialHarness.js'));
export {load};
export const domain=load('services/productEditorial.body.domain.ts'),core=load('services/productEditorial.domain.ts');
export const PK='products/p1',RK='productEditorial/p1',OK=RK+'/bodyApproved/current',LK=RK+'/bodyLease/current';
export const product={id:'p1',vendorId:'fictional-vendor',vendorName:'Fixture',source:'vendor',lifecycleStatus:'active',ownership:{claimed:true,claimedByVendorId:'fictional-vendor'},shopify:{identifiers:{productId:111,graphqlId:'gid://shopify/Product/111',handle:'p1'},shopifyStatus:'active'},basic:{productName:'Fixture',description:'<p>Authoritative source</p>',category:'Servers'},features:[],pricing:{plans:[]}};
const html='<p>Approved</p>';
export const owned={schemaVersion:1,adminDocumentId:'p1',shopifyProductId:111,shopifyGraphqlId:'gid://shopify/Product/111',handle:'p1',ownershipState:'approved',bodyRevision:1,bodyHtml:html,bodyHash:domain.bodyHashContent(html),sourceFactsFingerprint:'fp',inputFingerprint:'ifp',approverId:1,approverName:'Fixture',approvedAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z'};
export const seed=(p=product,extra={})=>versionedFirestore({[PK]:structuredClone(p),...structuredClone(extra)});
export function admin(db,http={},meta=async()=>{},mapperFailure=false){
 const boundary={put:async()=>{throw Error('UNEXPECTED_PUT');},post:async()=>({status:200,data:{data:{publications:{nodes:[],edges:[]}}}}),get:async()=>({status:200,data:{product:{id:111,handle:'p1',body_html:'<p>Unchanged remote vendor body</p>'}}}),...http};
 const store=load('services/productEditorial.body.store.ts',{'./shopifyHttp':{shopifyRest:boundary},'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.domain':domain,'./productEditorial.domain':core});
 const service=load('services/productEditorial.body.service.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.store':store,'./productEditorial.body.domain':domain,'./productEditorial.domain':core});
 const writer=load('services/shopifyProductSync.ts',{'./shopifyHttp':{shopifyRest:boundary},'./shopifyProductMapper':mapperFailure?{buildShopifyProductPayload(){throw Error('PAYLOAD_PREPARATION_FAILURE');}}:load('services/shopifyProductMapper.ts'),'./shopifyMetafields':{setProductMetafields:meta},'../config/firebase':{firestore:db},'./productEditorial.body.service':service});
 return{store,service,writer};
}
export async function vendor(db,boundary={}){
 const context=vm.createContext({URL,console:{log(){},warn(){},error(){}}});
 const synthetic=x=>new vm.SyntheticModule(Object.keys(x),function(){for(const[k,v]of Object.entries(x))this.setExport(k,v);},{context});
 const provider={firestore:{FieldValue:{serverTimestamp:()=> 'fixture-time',delete:()=> 'fixture-delete'}}};
 const http={put:async()=>{throw Error('UNEXPECTED_PUT');},post:async()=>({status:200,data:{data:{metafieldsSet:{userErrors:[]},publications:{nodes:[]}}}}),get:async()=>({status:200,data:{product:{id:111,handle:'p1'}}}),...boundary};
 const imports={axios:synthetic({default:{create:()=>http}}),crypto:synthetic({createHash,randomUUID}),'firebase-admin':synthetic({default:provider}),'../firebaseAdmin.js':synthetic({default:{...provider,db},db}),'../config/shopify.js':synthetic({SHOPIFY_CONFIG:{STORE_DOMAIN:'fixture.invalid',API_VERSION:'2024-01',ACCESS_TOKEN:'synthetic-not-a-credential'}})};
 const module=new vm.SourceTextModule(await readFile(resolve(backend,'../../vendor_portal/backend/services/shopifyProductSync.service.js'),'utf8'),{context});
 await module.link(n=>{if(!imports[n])throw Error('ISOLATION_REJECTS '+n);return imports[n];});await module.evaluate();return module.namespace;
}
export const guard=db=>db.records.get(RK)?.bodyWriteGuard;
export async function runWriter(app,{p=product,db=seed(p),caller=p,response={status:200,data:{product:{id:111,handle:'p1'}}},aux=false,options={},beforeResponse,mapperFailure=false}={}){
 const calls=[];
 const record=async(method,url,payload)=>{
  calls.push({method,url,payload:structuredClone(payload),entry:structuredClone(guard(db)?.lifecycle)});
  if(beforeResponse)await beforeResponse(db);
  if(response instanceof Error)throw response;
  return response;
 };
 const boundary={put:(url,payload)=>record('PUT',url,payload),post:(url,payload)=>url==='/products.json'?record('POST',url,payload):aux?Promise.reject(Error('AUXILIARY_FAILURE')):Promise.resolve({status:200,data:{data:{metafieldsSet:{userErrors:[]},publications:{nodes:[],edges:[]}}}})};
 let error=null,result;
 try{result=app==='Admin'?await admin(db,boundary,async()=>{if(aux)throw Error('AUXILIARY_FAILURE');},mapperFailure).writer.syncProductWithShopify({product:caller,shopifyApiStatus:'active',...options}):await(await vendor(db,boundary)).syncProductDraftToShopify('p1');}catch(e){error=e;}
 return {db,calls,error,result,guard:guard(db)};
}
