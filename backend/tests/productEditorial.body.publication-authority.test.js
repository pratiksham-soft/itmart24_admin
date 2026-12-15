const test=require('node:test'),assert=require('node:assert/strict');
const {load,versionedFirestore}=require('./helpers/editorialHarness');
const domain=load('services/productEditorial.body.domain.ts'),core=load('services/productEditorial.domain.ts');
const html='<p>Approved</p>',owned={schemaVersion:1,adminDocumentId:'p1',shopifyProductId:111,shopifyGraphqlId:'gid://shopify/Product/111',handle:'p1',ownershipState:'approved',bodyRevision:1,bodyHtml:html,bodyHash:domain.bodyHashContent(html)};
const attempt={attemptId:'a',idempotencyKey:'a',productId:'p1',shopifyProductId:111,revision:1,bodyHash:owned.bodyHash,serializedPayload:html,state:'pending',actorId:1,actorName:'Fixture',operationId:'op',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),leaseOwner:'owner',leaseExpiresAt:'2099-01-01T00:00:00Z'};
function fixture(){const db=versionedFirestore({'products/p1':{id:'p1',shopify:{identifiers:{productId:111}}},'productEditorial/p1':{activeBodyPublication:'a'},'productEditorial/p1/bodyApproved/current':owned,'productEditorial/p1/bodyAttempts/a':attempt});
const store=load('services/productEditorial.body.store.ts',{'../config/firebaseAdmin':{firestore:db},'./productEditorial.body.domain':domain,'./productEditorial.domain':core});
return{db,store};}
for(const path of ['finish','mark','begin'])test('publication success cannot be manufactured through '+path+' [A2-04]',async()=>{
 const{db,store}=fixture();if(path==='begin'){db.records.delete('productEditorial/p1/bodyAttempts/a');db.records.set('productEditorial/p1',{});}
 const before=JSON.stringify([...db.records]);
 await assert.rejects(path==='finish'?store.finishBodyAttempt('p1',attempt,'owner',{independentVerified:true}):path==='mark'?store.markBodyAttempt('p1','a','owner','succeeded','fabricated'):store.beginBodyAttempt('p1',{...owned,revision:1},{...attempt,state:'succeeded'}));
 assert.equal(JSON.stringify([...db.records]),before);
});
test('publication acquisition cannot authorize an unrelated persisted attempt [A2-03]',async()=>{
 const {db,store}=fixture(),before=JSON.stringify([...db.records]);
 await assert.rejects(store.acquireBodyCoordination({productId:'p1',holder:'publisher',operationId:'unrelated',mode:'publish',ttlMs:60000,expectedRevision:1,bodyHash:owned.bodyHash,allowActiveAttemptId:'a',expected:{adminDocumentId:'p1',shopifyProductId:111}}));
 assert.equal(JSON.stringify([...db.records]),before);
});
