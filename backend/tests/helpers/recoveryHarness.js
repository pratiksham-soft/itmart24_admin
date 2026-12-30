const assert = require('node:assert/strict');
const {load} = require('./editorialHarness');
const clone = value => value === undefined ? undefined : structuredClone(value);
const valueAt = (x, key) => key.split('.').reduce((v,k)=>v?.[k],x);

// Synthetic Firestore: dotted updates, query filters, atomic buffered commits,
// optimistic retry, read-before-write ordering and injected commit failures.
function recoveryFirestore(initial={}) {
 const records=new Map(Object.entries(clone(initial))), versions=new Map(), stats={commits:0,conflicts:0,writes:[]};
 let beforeCommit=null;
 const snap=(map,p)=>({id:p.split('/').at(-1),exists:map.has(p),ref:ref(p),data:()=>clone(map.get(p))});
 const query=(p,filters=[])=>({path:p,filters,where:(k,op,v)=>query(p,[...filters,[k,op,v]]),get:async()=>read(records,query(p,filters))});
 const ref=p=>({path:p,id:p.split('/').at(-1),collection:n=>collection(p+'/'+n),get:async()=>snap(records,p),
   set:async(v,opts)=>apply(records,p,v,opts),update:async v=>apply(records,p,v,{update:true})});
 const collection=p=>({...query(p),doc:id=>ref(p+'/'+id)});
 function read(map,r){if(!r.filters)return snap(map,r.path);return{docs:[...map].filter(([p,v])=>p.startsWith(r.path+'/')&&p.split('/').length===r.path.split('/').length+1&&r.filters.every(([k,op,x])=>op==='in'?x.includes(valueAt(v,k)):valueAt(v,k)===x)).map(([p])=>snap(map,p))};}
 function apply(map,p,v,opts){
  function defined(x){assert.notEqual(x,undefined,'Firestore rejects undefined');if(x&&typeof x==='object')Object.values(x).forEach(defined);} defined(v);
  if(!opts?.update){map.set(p,clone(v));return;}
  assert(map.has(p),'update requires document');const next=clone(map.get(p));
  for(const[k,x]of Object.entries(v)){const parts=k.split('.');let target=next;for(const part of parts.slice(0,-1))target=target[part]??={};target[parts.at(-1)]=clone(x);}map.set(p,next);
 }
 const db={records,stats,doc:ref,collection,set beforeCommit(fn){beforeCommit=fn;},async runTransaction(fn){
  for(let attempt=0;attempt<8;attempt++){
   const base=new Map([...records].map(([p,v])=>[p,clone(v)])),oldVersions=new Map(versions),reads=[],writes=[];let writing=false;
   const tx={get:async r=>{assert(!writing,'reads precede writes');reads.push(r);return read(base,r);},
    set:(r,v,opts)=>{writing=true;writes.push({path:r.path,value:clone(v),opts});},update:(r,v)=>{writing=true;writes.push({path:r.path,value:clone(v),opts:{update:true}});}};
   const result=await fn(tx);
   if(beforeCommit)await beforeCommit(writes,result);
   const queryValues=(map,r)=>read(map,r).docs.map(d=>({id:d.id,data:d.data()}));
   const changed=reads.some(r=>r.filters?JSON.stringify(queryValues(base,r))!==JSON.stringify(queryValues(records,r)):(versions.get(r.path)||0)!==(oldVersions.get(r.path)||0));
   if(changed){stats.conflicts++;continue;}
   const next=new Map(records);for(const w of writes)apply(next,w.path,w.value,w.opts);
   for(const w of writes){records.set(w.path,next.get(w.path));versions.set(w.path,(versions.get(w.path)||0)+1);}
   stats.commits++;stats.writes.push(...writes);return result;
  }throw Error('Synthetic transaction retry limit');
 }};return db;
}
function services(){
 const submission=load('services/productSubmission.service.ts');
 const base=load('services/adminProductRecovery.service.ts',{'./productSubmission.service':submission});
 const media=load('services/adminProductMediaRecovery.service.ts',{'./adminProductRecovery.service':base});
 const category=load('services/adminProductCategoryRecovery.service.ts',{'./adminProductRecovery.service':base});
 return{base,media,category};
}
function product(){return{id:'p1',vendorId:'v1',source:'vendor',lifecycleStatus:'active',ownership:{claimed:true,claimedByVendorId:'v1'},shopify:{productId:111},
 submission:{schemaVersion:1,status:'incomplete',requirements:{thumbnail:true,mediaCount:2}},
 vendor:{basic:{productName:'Fixture',description:'Preserved vendor body',categoryName:'Old',category:'Old',subCategoryName:'Old sub',subSubCategories:['Old leaf']},
 media:{thumbnailUrl:null,gallery:[{id:'old',type:'image',url:'https://fixture.invalid/old',shopifyFileId:'gid://shopify/MediaImage/99'}]},
 pricing:{amount:19,currency:'INR'},features:['preserved']},editorial:{seo:'preserved',pros_cons:'preserved'},subscription:'preserved'};}
const taxonomy={
 'product_categories/main':{name:'Main',isDeleted:false,isActive:true},
 'product_categories/main/subcategories/sub':{name:'Sub',isDeleted:false,isActive:true},
 'product_categories/main/subcategories/sub/subsubcategories/leaf':{name:'Leaf',isDeleted:false,isActive:true},
};
const file=(text='image-one')=>({buffer:Buffer.from(text),mimetype:'image/png',originalname:'fixture.png'});
const actor={actorId:7,actorEmail:'fixture@example.invalid'};
const categoryArgs={productId:'p1',categoryName:'Main',subCategoryName:'Sub',subSubCategoryName:'Leaf',...actor};
function gateway(){
 const files=new Map(),attached=new Set(['gid://shopify/MediaImage/99']),calls={verify:0,upload:0,find:0,attach:0,type:0,classification:0};
 let next=1,remote={productType:'Old',classification:{type:'list.single_line_text_field',value:'["Old leaf"]',digest:'old-digest'},collectionHandles:['old-leaf'],protectedHash:'protected-fixture'};
 const api={files,attached,calls,get remote(){return remote;},set remote(v){remote=v;},
  verifyProduct:async i=>{calls.verify++;assert.equal(i.gid,'gid://shopify/Product/111');},
  findFile:async(filename,marker)=>{calls.find++;return clone([...files.values()].find(f=>f.filename===filename&&f.marker===marker)||null);},
  readFile:async id=>{assert(files.has(id));return clone(files.get(id));},
  uploadFile:async input=>{calls.upload++;const result={id:'gid://shopify/MediaImage/'+next++,url:'https://fixture.invalid/new.png',status:'READY',marker:input.marker};files.set(result.id,{...result,filename:input.filename});return result;},
  ensureProductFile:async(i,f)=>{if(!attached.has(f.id)){calls.attach++;attached.add(f.id);}return true;},
  resolveCategory:async s=>({productType:s.categoryName,values:['Mapped leaf'],handle:'mapped-leaf',collectionId:'gid://shopify/Collection/1',definitionId:'gid://shopify/MetafieldDefinition/1'}),
  readCategory:async()=>clone(remote),
  updateProductType:async(i,type)=>{calls.type++;remote.productType=type;},
  setClassification:async(i,value,digest)=>{assert.equal(digest,remote.classification.digest);calls.classification++;remote.classification={value,type:'list.single_line_text_field',digest:'new-digest'};remote.collectionHandles=['mapped-leaf'];},
 };return api;
}
module.exports={load,recoveryFirestore,services,product,taxonomy,file,actor,categoryArgs,gateway};
