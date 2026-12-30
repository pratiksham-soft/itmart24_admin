const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {load,recoveryFirestore,services,product,file,actor}=require('./helpers/recoveryHarness');
const identity={productId:'p1',vendorId:'v1',shopifyId:111,gid:'gid://shopify/Product/111'};
const mapping={top_category:'Main',subcategory:'Sub',final_category:'Leaf',collection_title:'Mapped leaf',collection_handle:'mapped-leaf'};
function fixture(){
 const page=nodes=>({nodes,pageInfo:{hasNextPage:false}});
 const p={id:identity.gid,title:'Preserved',handle:'fixture',vendor:'Vendor',status:'ACTIVE',descriptionHtml:'<p>Preserved</p>',productType:'Old',category:{id:'native-category',name:'Native'},tags:['original'],seo:{title:'Old SEO',description:'Old metadata'},
  options:[{id:'option1',name:'Title',values:['Default']}],variants:page([{id:'variant1',price:'19.00',compareAtPrice:null,sku:'sku'}]),
  images:page([{id:'gid://shopify/MediaImage/99',url:'https://fixture.invalid/original',altText:'Original image'}]),media:page([{id:'gid://shopify/MediaImage/99',mediaContentType:'IMAGE',status:'READY'}]),
  collections:page([{id:'gid://shopify/Collection/8',handle:'manual',title:'Preserved'}]),
  metafields:page([{namespace:'custom',key:'product_id',value:'p1',type:'single_line_text_field'},
   {namespace:'custom',key:'vendor_id',value:'v1',type:'single_line_text_field'},
   {namespace:'custom',key:'pros_cons',value:'Preserved Pros/Cons',type:'multi_line_text_field'},
   {namespace:'custom',key:'subscription_id',value:'owned',type:'single_line_text_field'},
   {namespace:'custom',key:'type_multiple',value:'["Old leaf"]',type:'list.single_line_text_field',compareDigest:'baseline-digest'}])};
 const files=new Map(),requests=[];let afterAssociate=null,capability=true;
 const capabilities={fileInput:{inputFields:[{name:'duplicateResolutionMode'}]},fileUpdate:{inputFields:[{name:'referencesToAdd'}]},metafieldInput:{inputFields:[{name:'compareDigest'}]}};
 const request=async(query,variables)=>{
  requests.push({query,variables:structuredClone(variables)});
  if(query.includes('query RecoveryCapabilities'))return capability?capabilities:{};
  if(query.includes('query RecoveryProduct('))return{product:structuredClone(p)};
  if(query.includes('query RecoveryFile('))return{node:structuredClone(files.get(variables.id))};
  if(query.includes('query RecoverFileByFilename'))return{files:page([...files.values()].filter(f=>variables.query==='filename:'+f.filename).map(f=>structuredClone(f)))};
  if(query.includes('mutation RecoveryStage'))return{stagedUploadsCreate:{userErrors:[],stagedTargets:[{url:'https://fixture.invalid/stage',resourceUrl:'https://fixture.invalid/resource',parameters:[]}]}};
  if(query.includes('mutation RecoveryFileCreate')){
   const input=variables.files[0],f={id:'gid://shopify/MediaImage/'+(100+files.size),fileStatus:'READY',alt:input.alt,filename:input.filename,image:{url:'https://fixture.invalid/new'},preview:{image:{url:'https://fixture.invalid/preview'}}};files.set(f.id,f);return{fileCreate:{files:[f],userErrors:[]}};
  }
  if(query.includes('mutation RecoveryFileReference')){
   const id=variables.files[0].id;if(!p.media.nodes.some(m=>m.id===id)){p.media.nodes.push({id,mediaContentType:'IMAGE',status:'READY'});p.images.nodes.push({id,url:'https://fixture.invalid/new',altText:'New'});}
   if(afterAssociate)afterAssociate(p);return{fileUpdate:{files:[{id}],userErrors:[]}};
  }
  if(query.includes('query RecoveryCategoryMapping'))return{collectionByHandle:{id:'gid://shopify/Collection/1',handle:'mapped-leaf',title:'Mapped leaf',ruleSet:{rules:[{column:'PRODUCT_METAFIELD_DEFINITION',relation:'EQUALS',condition:'Mapped leaf',conditionObject:{metafieldDefinition:{id:'definition',namespace:'custom',key:'type_multiple'}}}]}},metafieldDefinitions:{nodes:[{id:'definition',type:{name:'list.single_line_text_field'}}],pageInfo:{hasNextPage:false}}};
  if(query.includes('mutation RecoveryProductType')){p.productType=variables.product.productType;return{productUpdate:{product:{id:p.id,productType:p.productType},userErrors:[]}};}
  if(query.includes('mutation RecoveryClassification')){const input=variables.metafields[0],m=p.metafields.nodes.find(m=>m.key==='type_multiple');assert.equal(input.compareDigest,m.compareDigest);m.value=input.value;m.compareDigest='new-digest';return{metafieldsSet:{metafields:[m],userErrors:[]}};}
  throw Error('Unexpected synthetic GraphQL operation');
 };
 const module=load('services/adminProductRecovery.shopify.ts',{axios:{post:()=>{throw Error('Default transport must never be used in offline tests');}},fs,path,'csv-parser':()=>{throw Error('Explicit synthetic mappings expected');},'../config/shopify':{SHOPIFY_CONFIG:{STORE_DOMAIN:'fixture.invalid',API_VERSION:'synthetic',ACCESS_TOKEN:'no-real-credential'}}});
 const g=module.createAdminRecoveryShopifyGateway({request,upload:async()=>{},mappings:async()=>[mapping,{...mapping,collection_handle:'old-leaf'}]});
 // Default mapping list in tests must be unambiguous for the selected hierarchy.
 return{p,files,requests,module,request,g,make:rows=>module.createAdminRecoveryShopifyGateway({request,upload:async()=>{},mappings:async()=>rows||[mapping]}),
  set afterAssociate(fn){afterAssociate=fn;},set capability(v){capability=v;}};
}
for(const [name,change]of Object.entries({wrongProduct:p=>p.id='gid://shopify/Product/222',wrongVendor:p=>p.metafields.nodes.find(m=>m.key==='vendor_id').value='v2',
 wrongDocument:p=>p.metafields.nodes.find(m=>m.key==='product_id').value='p2',inactive:p=>p.status='DRAFT',truncated:p=>p.media.pageInfo.hasNextPage=true})) {
 test('Shopify adapter rejects '+name+' linkage/baseline before mutations',async()=>{const f=fixture();change(f.p);await assert.rejects(f.g.verifyProduct(identity));assert(!f.requests.some(r=>r.query.includes('mutation')));});
}
test('Shopify adapter refuses unavailable idempotency capabilities',async()=>{
 const f=fixture();f.capability=false;await assert.rejects(f.g.verifyProduct(identity));assert(!f.requests.some(r=>r.query.includes('mutation')));
});
test('actual adapter and actual media service dispatch deterministic RAISE_ERROR upload only after durable evidence',async()=>{
 const f=fixture(),db=recoveryFirestore({'products/p1':product()}),{media}=services();
 const g=f.module.createAdminRecoveryShopifyGateway({request:async(q,v)=>{
  if(q.includes('mutation RecoveryFileCreate')){const op=[...db.records].find(([k])=>k.includes('/adminRecoveryMediaOperations/'))?.[1];assert.equal(op.state,'dispatching');assert.equal(v.files[0].filename,op.filename);assert.equal(v.files[0].alt,op.marker);assert.equal(v.files[0].duplicateResolutionMode,'RAISE_ERROR');}
  return f.request(q,v);
 },upload:async()=>{}});
 const a=await media.recoverAdminProductMedia(db,g,{productId:'p1',role:'gallery',file:file(),...actor});assert.equal(a.completed,true);
 const created=f.requests.find(r=>r.query.includes('mutation RecoveryFileCreate'));assert.deepEqual(Object.keys(created.variables.files[0]).sort(),['alt','contentType','duplicateResolutionMode','filename','originalSource']);
 const association=f.requests.find(r=>r.query.includes('mutation RecoveryFileReference'));assert.deepEqual(association.variables,{files:[{id:a.file.id,referencesToAdd:[identity.gid]}]});
 assert.equal((await media.recoverAdminProductMedia(db,g,{productId:'p1',role:'gallery',file:file(),...actor})).reused,true);
 assert.equal(f.requests.filter(r=>r.query.includes('mutation RecoveryFileCreate')).length,1);
});
test('adapter file read and filename reconciliation retain exact marker and file ID',async()=>{
 const f=fixture(),name='recovery-'+'a'.repeat(64)+'.png',marker='admin-recovery:'+'a'.repeat(64);
 const a=await f.g.uploadFile({buffer:Buffer.from('fixture'),filename:name,mimeType:'image/png',contentType:'IMAGE',marker});
 const read=await f.g.readFile(a.id),found=await f.g.findFile(name,marker);assert.equal(read.id,a.id);assert.equal(read.marker,marker);assert.equal(found.id,a.id);
 const query=f.requests.find(r=>r.query.includes('query RecoveryFile(')).query;assert(!query.includes('MediaImage{id alt fileStatus ... on Video'));
 await assert.rejects(f.g.findFile(name,'foreign-marker'));assert.equal(await f.g.findFile('recovery-'+'b'.repeat(64)+'.png',marker),null);
});
for(const [name,change]of Object.entries({price:p=>p.variants.nodes[0].price='99.00',body:p=>p.descriptionHtml='<p>Other</p>',seo:p=>p.seo.title='Other',
 pros:p=>p.metafields.nodes.find(m=>m.key==='pros_cons').value='Other',image:p=>p.images.nodes[0].altText='Other',deletedMedia:p=>p.media.nodes.shift()})) {
 test('adapter detects concurrent protected '+name+' edit after association',async()=>{const f=fixture();f.afterAssociate=change;await assert.rejects(f.g.ensureProductFile(identity,{id:'gid://shopify/MediaImage/100',url:'https://fixture.invalid/new',status:'READY'}));});
}
test('adapter already-associated file does not mutate Shopify',async()=>{
 const f=fixture();assert.equal(await f.g.ensureProductFile(identity,{id:'gid://shopify/MediaImage/99',url:'https://fixture.invalid/original',status:'READY'}),true);assert(!f.requests.some(r=>r.query.includes('mutation')));
});
test('category adapter validates existing smart-collection rule/definition and exact mapping',async()=>{
 const f=fixture(),selection={categoryName:'Main',subCategoryName:'Sub',subSubCategoryName:'Leaf',ids:{mainCategoryId:'main',subCategoryId:'sub',subSubCategoryId:'leaf'}};
 const g=f.make();assert.deepEqual(await g.resolveCategory(selection),{productType:'Main',values:['Mapped leaf'],handle:'mapped-leaf',collectionId:'gid://shopify/Collection/1',definitionId:'definition'});
 await assert.rejects(f.make([]).resolveCategory(selection));await assert.rejects(f.g.resolveCategory(selection));
 const bad=f.module.createAdminRecoveryShopifyGateway({request:async(q,v)=>{const d=await f.request(q,v);if(d.collectionByHandle)d.collectionByHandle.ruleSet.rules[0].conditionObject.metafieldDefinition.key='unrelated';return d;},mappings:async()=>[mapping]});
 await assert.rejects(bad.resolveCategory(selection));assert(!f.requests.some(r=>r.query.includes('mutation')));
});
test('category adapter uses only productType and compareDigest classification mutations; protected hash excludes only mapped category fields',async()=>{
 const f=fixture(),g=f.make(),a=await g.readCategory(identity);
 await g.updateProductType(identity,'Main');await g.setClassification(identity,'["Mapped leaf"]','baseline-digest');
 const b=await g.readCategory(identity);assert.equal(a.protectedHash,b.protectedHash);
 const writes=f.requests.filter(r=>r.query.includes('mutation'));assert.equal(writes.length,2);assert.deepEqual(writes[0].variables,{product:{id:identity.gid,productType:'Main'}});
 assert.deepEqual(writes[1].variables,{metafields:[{ownerId:identity.gid,namespace:'custom',key:'type_multiple',type:'list.single_line_text_field',value:'["Mapped leaf"]',compareDigest:'baseline-digest'}]});
 f.p.descriptionHtml='<p>Concurrent body</p>';assert.notEqual((await g.readCategory(identity)).protectedHash,b.protectedHash);
});
