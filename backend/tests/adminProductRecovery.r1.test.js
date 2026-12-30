const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {load,recoveryFirestore,services,product,taxonomy,file,actor,categoryArgs,gateway}=require('./helpers/recoveryHarness');
const {base,media,category}=services();
const mediaArgs=(role='gallery',text='image-one')=>({productId:'p1',role,file:file(text),...actor});
const fixture=()=>({db:recoveryFirestore({'products/p1':product(),...taxonomy}),g:gateway()});
const ops=db=>[...db.records].filter(([p])=>p.includes('/adminRecoveryMediaOperations/')).map(([,v])=>v);
const preserve=p=>({description:p.vendor.basic.description,pricing:p.vendor.pricing,features:p.vendor.features,editorial:p.editorial,
 ownership:p.ownership,shopify:p.shopify,subscription:p.subscription});

for(const role of ['thumbnail','gallery']) {
 test('media '+role+': real function deduplicates repeat bytes and preserves unrelated source fields',async()=>{
  const {db,g}=fixture(),before=preserve(db.records.get('products/p1'));
  const one=await media.recoverAdminProductMedia(db,g,mediaArgs(role));
  assert.equal(one.completed,true);const after=structuredClone(db.records.get('products/p1'));
  const two=await media.recoverAdminProductMedia(db,g,{...mediaArgs(role),file:{...file(),originalname:'renamed.png'}});
  assert.equal(two.reused,true);assert.equal(one.operationId,two.operationId);assert.equal(g.calls.upload,1);assert.equal(g.calls.attach,1);
  assert.deepEqual(db.records.get('products/p1'),after);assert.deepEqual(preserve(after),before);
  assert.deepEqual(after.vendor.media.gallery[0],product().vendor.media.gallery[0]);
 });
 test('media '+role+': concurrent identical requests have one provider dispatch',async()=>{
  const {db,g}=fixture();const result=await Promise.allSettled([media.recoverAdminProductMedia(db,g,mediaArgs(role)),media.recoverAdminProductMedia(db,g,mediaArgs(role))]);
  assert.equal(result.filter(r=>r.status==='fulfilled'&&r.value.completed).length,1);
  assert.equal(result.filter(r=>r.status==='rejected'&&r.reason.status===409).length,1);
  assert.equal(g.calls.upload,1);assert.equal(ops(db).length,1);assert(db.stats.conflicts>0);
 });
 test('media '+role+': Shopify success with total subsequent Firestore outage reconciles without another upload',async()=>{
  const {db,g}=fixture();let clock=1000;
  const upload=g.uploadFile;g.uploadFile=async i=>{const result=await upload(i);db.beforeCommit=()=>{throw Error('OFFLINE_FIRESTORE_OUTAGE');};return result;};
  await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs(role),()=>clock),e=>e.status===503&&Boolean(e.operationId));
  assert.equal(ops(db)[0].state,'dispatching');assert(ops(db)[0].filename);assert(ops(db)[0].marker);assert.equal(ops(db)[0].file,undefined);
  db.beforeCommit=null;clock+=120001;
  const result=await media.recoverAdminProductMedia(db,g,mediaArgs(role),()=>clock);
  assert.equal(result.completed,true);assert.equal(g.calls.upload,1);assert.equal(g.calls.find,1);assert.equal(ops(db)[0].state,'completed');
 });
 test('media '+role+': source commit failure retains saved file and retries association once',async()=>{
  const {db,g}=fixture();let once=true;
  db.beforeCommit=writes=>{if(once&&writes.some(w=>w.path==='products/p1')){once=false;throw Error('SOURCE_COMMIT_FAILED');}};
  await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs(role)));
  assert(ops(db)[0].file?.id);assert.equal(ops(db)[0].state,'uncertain');
  assert.equal((await media.recoverAdminProductMedia(db,g,mediaArgs(role))).completed,true);
  assert.equal(g.calls.upload,1);assert.equal(g.calls.attach,1);
 });
}
test('media: lost Shopify acknowledgement plus invisible filename stays uncertain and never uploads twice',async()=>{
 const {db,g}=fixture();g.uploadFile=async()=>{g.calls.upload++;throw Error('LOST_ACK');};
 await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs()));
 const result=await media.recoverAdminProductMedia(db,g,mediaArgs());assert.equal(result.completed,false);assert.equal(result.state,'uncertain');assert.equal(g.calls.upload,1);
});
test('media: different concurrent thumbnail bytes are fenced by role',async()=>{
 const {db,g}=fixture();const result=await Promise.allSettled([media.recoverAdminProductMedia(db,g,mediaArgs('thumbnail','one')),media.recoverAdminProductMedia(db,g,mediaArgs('thumbnail','two'))]);
 assert.equal(result.filter(r=>r.status==='fulfilled').length,1);assert.equal(g.calls.upload,1);
});
test('media: distinct concurrent gallery bytes append without losing existing media',async()=>{
 const {db,g}=fixture();const result=await Promise.all([media.recoverAdminProductMedia(db,g,mediaArgs('gallery','one')),media.recoverAdminProductMedia(db,g,mediaArgs('gallery','two'))]);
 assert(result.every(r=>r.completed));assert.equal(db.records.get('products/p1').vendor.media.gallery.length,3);assert.equal(g.calls.upload,2);
});
test('media: identical bytes across thumbnail and gallery reuse an owned completed file',async()=>{
 const {db,g}=fixture();const a=await media.recoverAdminProductMedia(db,g,mediaArgs('thumbnail'));
 const b=await media.recoverAdminProductMedia(db,g,mediaArgs('gallery'));
 assert.equal(a.file.id,b.file.id);assert.equal(g.calls.upload,1);assert.equal(g.calls.attach,1);assert.equal(ops(db).length,2);
});
test('media: Firestore-reordered binding maps and canonical MIME retain the same retry identity',async()=>{
 const {db,g}=fixture();await media.recoverAdminProductMedia(db,g,mediaArgs());
 const op=ops(db)[0];op.binding=Object.fromEntries(Object.entries(op.binding).reverse());
 const result=await media.recoverAdminProductMedia(db,g,{...mediaArgs(),file:{...file(),mimetype:' IMAGE/PNG '}});
 assert.equal(result.reused,true);assert.equal(g.calls.upload,1);
});
test('media: identical content cannot dispatch concurrently in different roles',async()=>{
 const {db,g}=fixture();const result=await Promise.allSettled([media.recoverAdminProductMedia(db,g,mediaArgs('thumbnail')),media.recoverAdminProductMedia(db,g,mediaArgs('gallery'))]);
 assert.equal(result.filter(r=>r.status==='fulfilled').length,1);assert.equal(g.calls.upload,1);
});
test('media: existing fingerprint without a durable receipt is preserved for review',async()=>{
 const {db,g}=fixture();db.records.get('products/p1').vendor.media.gallery[0].contentFingerprint=createHash('sha256').update(file().buffer).digest('hex');
 await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs()),e=>e.status===409);assert.equal(g.calls.upload,0);
});
for(const [name,change]of Object.entries({missingLink:p=>p.shopify={},conflictingLink:p=>p.shopifyProductId=222,
 wrongDocument:p=>p.id='other',crossVendor:p=>p.ownership.claimedByVendorId='other',completed:p=>p.submission.status='completed',
 noRequirement:p=>p.submission.requirements.mediaCount=0,inactive:p=>p.lifecycleStatus='archived'})) {
 test('media: '+name+' is rejected before provider access',async()=>{
  const {db,g}=fixture();change(db.records.get('products/p1'));await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs()));assert.equal(g.calls.verify,0);assert.equal(g.calls.upload,0);
 });
}
test('media: incorrect provider linkage cannot dispatch and a corrected preflight may retry safely',async()=>{
 const {db,g}=fixture();const verify=g.verifyProduct;g.verifyProduct=async()=>{throw Object.assign(Error('WRONG_LINK'),{status:409});};
 await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs()));assert.equal(ops(db)[0].state,'prepared');assert.equal(g.calls.upload,0);
 g.verifyProduct=verify;assert.equal((await media.recoverAdminProductMedia(db,g,mediaArgs())).completed,true);
});
test('media: processing file waits and reuses saved ID',async()=>{
 const {db,g}=fixture(),upload=g.uploadFile;g.uploadFile=async i=>{const f=await upload(i);f.status='PROCESSING';g.files.set(f.id,f);return f;};
 const a=await media.recoverAdminProductMedia(db,g,mediaArgs());assert.equal(a.completed,false);assert.equal(g.calls.attach,0);
 g.files.get(a.file.id).status='READY';assert.equal((await media.recoverAdminProductMedia(db,g,mediaArgs())).completed,true);assert.equal(g.calls.upload,1);
});
test('media: original thumbnail is never overwritten',async()=>{
 const {db,g}=fixture();db.records.get('products/p1').vendor.media.thumbnailUrl='https://fixture.invalid/existing';
 await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs('thumbnail')),e=>e.status===409);assert.equal(g.calls.upload,0);
});
for(const role of ['thumbnail','gallery'])test('media '+role+': durable prepared/dispatching records precede provider upload',async()=>{
 const {db,g}=fixture(),upload=g.uploadFile;g.uploadFile=async i=>{assert.equal(ops(db)[0].state,'dispatching');assert.equal(ops(db)[0].binding.role,role);assert.equal(ops(db)[0].binding.vendorId,'v1');return upload(i);};
 await media.recoverAdminProductMedia(db,g,mediaArgs(role));
});

test('category: real synchronizer verifies both systems, uses CAS, preserves unrelated fields and replays without writes',async()=>{
 const {db,g}=fixture(),before=preserve(db.records.get('products/p1'));
 const one=await category.synchronizeCategoryOnly(db,g,categoryArgs);assert.equal(one.completed,true);assert.equal(one.verified,true);
 assert.equal(g.calls.type,1);assert.equal(g.calls.classification,1);assert.deepEqual(preserve(db.records.get('products/p1')),before);
 const after=structuredClone(db.records.get('products/p1'));const two=await category.synchronizeCategoryOnly(db,g,categoryArgs);
 assert.equal(two.changed,false);assert.equal(g.calls.type,1);assert.equal(g.calls.classification,1);assert.deepEqual(db.records.get('products/p1'),after);
 assert.equal(db.records.get('products/p1/adminRecoveryCategory/current').state,'completed');
});
test('category: concurrent same correction has a single dispatch',async()=>{
 const {db,g}=fixture();const r=await Promise.allSettled([category.synchronizeCategoryOnly(db,g,categoryArgs),category.synchronizeCategoryOnly(db,g,categoryArgs)]);
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1);assert.equal(g.calls.type,1);assert.equal(g.calls.classification,1);
});
test('category: already-identical source and Shopify values are independently verified without product writes',async()=>{
 const {db,g}=fixture(),p=db.records.get('products/p1');Object.assign(p.vendor.basic,{categoryName:'Main',category:'Main',subCategoryName:'Sub',subSubCategories:['Leaf']});
 g.remote.productType='Main';g.remote.classification.value='["Mapped leaf"]';g.remote.collectionHandles=['mapped-leaf'];
 const before=structuredClone(p),r=await category.synchronizeCategoryOnly(db,g,categoryArgs);assert.equal(r.completed,true);assert.equal(r.changed,false);
 assert.equal(g.calls.type+g.calls.classification,0);assert.deepEqual(db.records.get('products/p1'),before);assert(!db.stats.writes.some(w=>w.path==='products/p1'));
});
test('category: product-type success/metafield failure retains original source and safely resumes',async()=>{
 const {db,g}=fixture(),set=g.setClassification;let fail=true;g.setClassification=async(...args)=>{if(fail){fail=false;throw Error('METAFIELD_TIMEOUT');}return set(...args);};
 await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs));assert.equal(db.records.get('products/p1').vendor.basic.categoryName,'Old');assert.equal(g.remote.productType,'Main');
 assert.equal((await category.synchronizeCategoryOnly(db,g,categoryArgs)).completed,true);assert.equal(g.calls.type,1);assert.equal(g.calls.classification,1);
});
test('category: uncertain successful classification acknowledgment is reconciled without rewriting',async()=>{
 const {db,g}=fixture(),set=g.setClassification;g.setClassification=async(...a)=>{await set(...a);throw Error('ACK_LOST');};
 await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs));assert.equal((await category.synchronizeCategoryOnly(db,g,categoryArgs)).completed,true);assert.equal(g.calls.classification,1);
});
test('category: Shopify success/Firestore source commit failure is durable and resume skips remote writes',async()=>{
 const {db,g}=fixture();let once=true;db.beforeCommit=w=>{if(once&&w.some(x=>x.path==='products/p1')){once=false;throw Error('SOURCE_FAILED');}};
 await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs));assert.equal(db.records.get('products/p1/adminRecoveryCategory/current').state,'uncertain');
 assert.equal(db.records.get('products/p1').vendor.basic.categoryName,'Old');assert.equal((await category.synchronizeCategoryOnly(db,g,categoryArgs)).completed,true);assert.equal(g.calls.type,1);assert.equal(g.calls.classification,1);
});
test('category: delayed smart-collection membership cannot be reported completed',async()=>{
 const {db,g}=fixture(),set=g.setClassification;g.setClassification=async(...a)=>{await set(...a);g.remote.collectionHandles=['old-leaf','mapped-leaf'];};
 const a=await category.synchronizeCategoryOnly(db,g,categoryArgs);assert.equal(a.completed,false);assert.equal(db.records.get('products/p1').vendor.basic.categoryName,'Old');
 g.remote.collectionHandles=['mapped-leaf'];assert.equal((await category.synchronizeCategoryOnly(db,g,categoryArgs)).completed,true);assert.equal(g.calls.classification,1);
});
test('category: protected remote edits, digest conflicts and unrelated source changes keep operation unresolved',async()=>{
 for(const mode of ['remote','digest','source']){
  const {db,g}=fixture(),set=g.setClassification;g.setClassification=async(...a)=>{await set(...a);if(mode==='remote')g.remote.protectedHash='concurrent-price';if(mode==='digest'){g.remote.classification.value='["Another"]';g.remote.classification.digest='foreign';}if(mode==='source')db.records.get('products/p1').vendor.basic.description='Concurrent source';};
  await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs),e=>e.status===409);assert.equal(db.records.get('products/p1').vendor.basic.categoryName,'Old');assert.notEqual(db.records.get('products/p1/adminRecoveryCategory/current').state,'completed');
 }
});
test('category: wrong existing field type fails before any Shopify mutation',async()=>{
 const {db,g}=fixture();g.remote.classification.type='single_line_text_field';await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs));assert.equal(g.calls.type,0);assert.equal(g.calls.classification,0);
});
test('category: hierarchy, inactive nodes and absent verified mapping fail before mutation',async()=>{
 for(const mode of ['hierarchy','inactive','mapping']){
  const {db,g}=fixture();if(mode==='hierarchy')db.records.delete('product_categories/main/subcategories/sub');if(mode==='inactive')db.records.get('product_categories/main').isActive=false;if(mode==='mapping')g.resolveCategory=async()=>{throw Error('NO_VERIFIED_MAPPING');};
  await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs));assert.equal(g.calls.type,0);assert.equal(g.calls.classification,0);
 }
});
test('media and category reject unresolved editorial guards without mutations',async()=>{
 for(const editorial of [{activePublication:'x'},{activeBodyPublication:'x'},{bodyWriteGuard:{active:true}}]){
  const {db,g}=fixture();db.records.set('productEditorial/p1',editorial);
  await assert.rejects(media.recoverAdminProductMedia(db,g,mediaArgs()),e=>e.status===409);await assert.rejects(category.synchronizeCategoryOnly(db,g,categoryArgs),e=>e.status===409);assert.equal(g.calls.upload+g.calls.type+g.calls.classification,0);
 }
});
for(const mode of ['absent','mismatched','inactivePointer','foreignPointerVendor','foreignPointerProduct'])test('finalize: '+mode+' current pointer reports current subscription link, retains fail-closed state',async()=>{
 const {db}=fixture();const p=db.records.get('products/p1');p.vendor.media.thumbnailUrl='https://fixture.invalid/thumb';p.submission.requirements.mediaCount=1;
 db.records.set('subscriptions/active-owned',{productId:'p1',vendorId:'v1',status:'active'});
 if(mode!=='absent')db.records.set('products/p1/subscription/current',{subscriptionId:mode==='mismatched'?'other':'active-owned',status:mode==='inactivePointer'?'pending':'active'});
 if(mode==='foreignPointerVendor')db.records.get('products/p1/subscription/current').vendorId='v2';
 if(mode==='foreignPointerProduct')db.records.get('products/p1/subscription/current').productId='p2';
 const before=structuredClone([...db.records]);const result=await base.adminFinalizeRegistrationIfEligible(db,{productId:'p1',...actor});
 assert.equal(result.completed,false);assert.deepEqual(result.missing,['current subscription link']);assert.deepEqual([...db.records],before);
});
test('finalize: actual missing/foreign subscription reports active owned subscription',async()=>{
 const {db}=fixture();db.records.set('subscriptions/foreign',{productId:'p1',vendorId:'v2',status:'active'});
 const result=await base.adminFinalizeRegistrationIfEligible(db,{productId:'p1',...actor});assert(result.missing.includes('active owned subscription'));assert(!result.missing.includes('current subscription link'));
});
test('finalize: eligible actual service completes and repeat call preserves subscriptions and unrelated fields',async()=>{
 const {db}=fixture(),p=db.records.get('products/p1');p.vendor.media.thumbnailUrl='https://fixture.invalid/thumb';p.submission.requirements.mediaCount=1;
 p.adminRecovery={lastMediaOperationId:'durable-existing-media',lastCategoryOperationId:'durable-existing-category'};
 db.records.set('subscriptions/owned',{productId:'p1',vendorId:'v1',status:'active'});db.records.set('products/p1/subscription/current',{subscriptionId:'owned',status:'active'});
 const before=preserve(p),subs=structuredClone(db.records.get('subscriptions/owned'));
 assert.equal((await base.adminFinalizeRegistrationIfEligible(db,{productId:'p1',...actor})).completed,true);assert.equal((await base.adminFinalizeRegistrationIfEligible(db,{productId:'p1',...actor})).changed,false);
 assert.deepEqual(preserve(db.records.get('products/p1')),before);assert.deepEqual(db.records.get('subscriptions/owned'),subs);assert.equal(db.records.get('products/p1/subscription/current').subscriptionId,'owned');
 assert.equal(db.records.get('products/p1').adminRecovery.lastMediaOperationId,'durable-existing-media');assert.equal(db.records.get('products/p1').adminRecovery.lastCategoryOperationId,'durable-existing-category');
});

function routes(f){
 const handlers=new Map(),middleware=(req,res,next)=>next();
 const multer=()=>({single:()=>middleware,array:()=>middleware});multer.memoryStorage=()=>({});
 const module=load('routes/productRecovery.routes.ts',{express:{Router:()=>({post:(path,...chain)=>handlers.set(path,chain)})},multer,
  '../config/firebase':{firestore:f.db},'../middleware/adminAuth.middleware':{requireAdminAuth:(req,res,next)=>req.adminUser?next():res.status(401).json({success:false})},
  '../services/adminProductRecovery.service':base,'../services/adminProductMediaRecovery.service':media,'../services/adminProductCategoryRecovery.service':category,
  '../services/adminProductRecovery.shopify':{createAdminRecoveryShopifyGateway:()=>f.g}});
 module.createProductRecoveryRouter(f.db,f.g);
 return async(path,extra={})=>{const req={params:{id:'p1'},body:{},adminUser:{id:7,email:actor.actorEmail},...extra},res={statusCode:200,status(c){this.statusCode=c;return this;},json(v){this.body=v;return this;}};
  const chain=handlers.get(path);let n=0;const next=async()=>{const fn=chain[n++];if(fn)await fn(req,res,next);};await next();return res;};
}
test('routes: real thumbnail and gallery handlers use adminUser actor and idempotent services',async()=>{
 const f=fixture(),call=routes(f);assert.equal((await call('/:id/recovery/thumbnail',{file:file()})).statusCode,200);
 const g=await call('/:id/recovery/media',{files:[file('gallery'),file('gallery')]});assert.equal(g.statusCode,200);assert.equal(f.g.calls.upload,2);assert.equal(g.body.data.results[1].reused,true);
 assert.equal(ops(f.db)[0].actorId,7);assert.equal((await call('/:id/recovery/thumbnail',{adminUser:null,file:file()})).statusCode,401);
});
test('routes: actual handler rejects wrong linkage and missing files without uploads',async()=>{
 const f=fixture(),call=routes(f);assert.equal((await call('/:id/recovery/media')).statusCode,400);f.db.records.get('products/p1').shopifyProductId=222;
 assert.equal((await call('/:id/recovery/thumbnail',{file:file()})).statusCode,409);assert.equal(f.g.calls.upload,0);
});
test('routes: gallery partial failure returns earlier durable results; retry does not repeat them',async()=>{
 const f=fixture(),call=routes(f),upload=f.g.uploadFile;let fail=true;
 f.g.uploadFile=async i=>{if(fail&&f.g.calls.upload===1){fail=false;throw Error('SECOND_OUTCOME_UNKNOWN');}return upload(i);};
 const a=await call('/:id/recovery/media',{files:[file('one'),file('two')]});assert.equal(a.statusCode,503);assert.equal(a.body.data.results.length,1);assert(a.body.operationId);
 const b=await call('/:id/recovery/media',{files:[file('one'),file('two')]});assert.equal(b.statusCode,202);assert.equal(b.body.success,false);assert.equal(f.g.calls.upload,1);
});
test('routes: category reports verified completion only after both systems; finalize has accurate failure',async()=>{
 const f=fixture(),call=routes(f);assert.equal((await call('/:id/category-correction',{body:categoryArgs})).statusCode,200);
 f.db.records.set('subscriptions/owned',{productId:'p1',vendorId:'v1',status:'active'});
 const r=await call('/:id/recovery/finalize');assert.equal(r.statusCode,409);assert.match(r.body.message,/current subscription link/);assert.doesNotMatch(r.body.message,/active owned subscription/);
});
test('routes: category pending collection readback returns 202 without completion claim',async()=>{
 const f=fixture(),call=routes(f),set=f.g.setClassification;f.g.setClassification=async(...a)=>{await set(...a);f.g.remote.collectionHandles=[];};
 const r=await call('/:id/category-correction',{body:categoryArgs});assert.equal(r.statusCode,202);assert.equal(r.body.success,false);assert.equal(r.body.data.completed,false);
});
