const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const seo = require('../src/services/productSeoEditorial.domain.ts');
const { load } = require('./helpers/editorialHarness');
const proposal = (overrides = {}) => ({
  proposalId: 'verification-1', proposalRevision: 1, schemaVersion: 1, resourceType: 'product', resourceId: 'p1', shopifyId: 123,
  existingUrl: 'https://itmart24.com/products/example', expectedResourceIdentity: { name: 'Example & édition', handle: 'example' },
  baselineSource: 'Isolated fixture; self-reported', baselineRetrievedAt: null, baselineRevisionOrFingerprint: null,
  currentSeo: { title: { kind: 'value', value: 'Old & title' }, description: { kind: 'empty' }, body: { kind: 'value', value: '<p>Old body</p>' } },
  proposedSeo: { title: 'Example & édition — buyer guide' }, selectedFieldChanges: ['seo.title'], bodyChangeApproved: false,
  targetQueries: [], searchIntent: '', factualSources: [], unknownInformation: ['Current baseline unknown'],
  reviewDecisions: { 'seo.title': 'approve_replacement' }, proposalStatus: 'draft', ...overrides,
});
const validate = p => seo.validateSeoProposal(p, {}, 'admin');

test('nested allowlists reject protected and unexpected fields at every contract level', () => {
  const injections = [p => p.price=1, p => p.proposedSeo.vendor={id:'x'}, p => p.currentSeo.price=1, p => p.currentSeo.title.extra=true,
    p => p.expectedResourceIdentity.vendor='x', p => p.reviewDecisions.productionReady=true,
    p => p.factualSources=[{sourceId:'x', token:'private'}], p => p.historicalPerformance={secret:'private'},
    p => p.currentProduct={shopify:{identifiers:{productId:123}}}, p => p.baselineVerified=true,
    p => p.proposedSeo=JSON.parse('{"__proto__":{"price":1}}')];
  for (const inject of injections) { const p=proposal(); inject(p); assert.throws(() => validate(p), /Unexpected field/); }
});
test('reject malformed, structurally invalid and oversized inputs without coercion', () => {
  for (const value of [null, [], 'x', 12, {...proposal(), proposedSeo:{title:42}}, {...proposal(), selectedFieldChanges:'seo.title'}, {...proposal(), bodyChangeApproved:'true'}, {...proposal(), currentSeo:{title:{kind:'empty',value:null},description:{kind:'empty'}}}, {...proposal(), targetQueries:[{}]}, {...proposal(), factualSources:[null]}]) assert.throws(() => validate(value));
  assert.throws(() => validate(proposal({proposedSeo:{bodyHtml:'x'.repeat(50001)}})), /at most/);
  assert.throws(() => validate(proposal({baselineSource:'x'.repeat(100001)})), e => e.status===413);
  assert.throws(() => validate(proposal({selectedFieldChanges:['seo.title','seo.title']})), /unique/);
  const circular=proposal(); circular.circular=circular; assert.throws(() => validate(circular), /bounded JSON/);
});
test('unknown, unchanged, known-empty and known-value produce exact distinct diffs', () => {
  for (const kind of ['unknown','unchanged']) {
    const r=validate(proposal({currentSeo:{title:{kind},description:{kind:'unknown'}}}));
    assert.equal(r.valid,false); assert.equal(r.diffs[0].currentValue,null); assert.equal(r.diffs[0].changed,false);
  }
  const empty=validate(proposal({currentSeo:{title:{kind:'empty'},description:{kind:'empty'}}}));
  assert.equal(empty.valid,true); assert.equal(empty.diffs[0].currentValue,''); assert.equal(empty.diffs[0].changed,true);
  const same=validate(proposal({proposedSeo:{title:'Old & title'}})); assert.equal(same.diffs[0].changed,false);
  for (const value of ['', ' ', null]) assert.equal(validate(proposal({proposedSeo:{bodyHtml:value}, selectedFieldChanges:['descriptionHtml'], bodyChangeApproved:true})).valid,false);
});
test('explicit nonblank metadata replacement decisions are required and never attest authorization', () => {
  assert.equal(validate(proposal({reviewDecisions:{}})).valid,false);
  assert.equal(validate(proposal({reviewDecisions:{'seo.title':'reject'}})).valid,false);
  assert.throws(() => validate(proposal({reviewDecisions:{'seo.title':true}})));
  const r=validate(proposal({proposalStatus:'approved',unknownInformation:[],factualSources:[]}));
  assert.equal(r.valid,true); assert.equal(r.productionReady,false); assert.equal(r.baselineVerified,false); assert.equal(r.factualVerification,'not_independently_verified');
});
test('baseline fingerprints bind identity and exact before values; expected timestamps detect stale caller context', () => {
  const p=proposal(); p.baselineRevisionOrFingerprint=`sha256:${seo.baselineFingerprint(p)}`;
  assert.equal(validate(p).valid,true); p.currentSeo.title.value='Tampered'; assert.equal(validate(p).valid,false);
  assert.throws(() => validate(proposal({baselineRevisionOrFingerprint:'revision-looking-free-text'})), /Baseline token/);
  const r=seo.validateSeoProposal(proposal({baselineRevisionOrFingerprint:'updatedAt:2026-12-01T00:00:00Z'}), {shopify:{updatedAt:'2026-12-07T00:00:00Z'}}, 'admin');
  assert.ok(r.errors.some(e => e.code==='stale_baseline'));
  assert.throws(() => validate(proposal({baselineRetrievedAt:'2026-02-31'})), /ISO/);
});
test('exact resource identity, caller linkage and URLs must agree; imported IDs are never verified live', () => {
  for (const existingUrl of ['javascript:alert(1)','https://user:password@itmart24.com/products/example','https://other.test/products/example','https://itmart24.com/products/wrong','https://itmart24.com/products/example?token=private']) assert.throws(() => validate(proposal({existingUrl})));
  const current={id:'other',shopify:{identifiers:{productId:456,handle:'wrong'},product:{title:'Different'}}};
  const before=JSON.stringify(current); const r=seo.validateSeoProposal(proposal(),current,'admin'); assert.equal(r.valid,false); assert.equal(JSON.stringify(current),before);
  assert.ok(r.errors.some(e => e.code==='incorrect_shopify_id')); assert.ok(r.errors.some(e => e.code==='identity_mismatch'));
});
test('source references validate URL, checked date, status, scope and nested keys', () => {
  const source={sourceId:'s1',sourceUrl:'https://provider.example/spec',sourceTitle:'Spec',providerIdentity:'Provider',checkedDate:'2026-12-07',relevantProductOrEdition:'Example',applicableRegion:'US',claimSupported:'Product identity',evidenceStatus:'verified'};
  assert.equal(validate(proposal({factualSources:[source]})).valid,true);
  for (const patch of [{sourceUrl:'javascript:alert(1)'},{checkedDate:'yesterday'},{evidenceStatus:'official'},{claimSupported:''},{applicableRegion:{}},{productionReady:true}]) assert.throws(() => validate(proposal({factualSources:[{...source,...patch}]})));
  assert.throws(() => validate(proposal({factualSources:[source,source]})), /unique/);
});
test('parser-based HTML checks reject encoded and obfuscated unsafe URLs, handlers and active content', () => {
  const unsafe=['<script>alert(1)</script>','<img src=x onerror=alert(1)>','<a href="jav&#x61;script:alert(1)">x</a>','<a href="java&#10;script:alert(1)">x</a>','<svg><a xlink:href="javascript:alert(1)">x</a></svg>','<iframe srcdoc="<script>alert(1)</script>"></iframe>','<form action="https://example.test"><input></form>','<a href="data:text/html,hi">x</a>','<a href="//example.test">x</a>','<p style="background:url(x)">x</p>'];
  for (const bodyHtml of unsafe) { const r=validate(proposal({proposedSeo:{bodyHtml},selectedFieldChanges:['descriptionHtml'],bodyChangeApproved:true})); assert.equal(r.unsafeHtmlDetected,true,bodyHtml); assert.equal(r.valid,false); assert.equal(r.diffs[2].proposedValue,bodyHtml); }
  const bodyHtml='<h2>Résumé &amp; choices</h2><p>Check <a href="https://provider.example/spec">specifications</a>.</p>';
  const r=validate(proposal({proposedSeo:{bodyHtml},selectedFieldChanges:['descriptionHtml'],bodyChangeApproved:true})); assert.equal(r.valid,true); assert.equal(r.diffs[2].proposedValue,bodyHtml);
  const tableHtml='<table><thead><tr><th scope="col">Choice</th></tr></thead><tbody><tr><td colspan="1">Example</td></tr></tbody></table>';
  assert.equal(seo.unsafeSeoHtml(tableHtml),false);
});
test('Unicode, ampersands and entities are preserved exactly without truncation', () => {
  const text='Example: Café & résumé — हिंदी 日本語 &amp; &#x26;';
  const p=proposal({proposedSeo:{title:text}}), r=validate(p); assert.equal(r.diffs[0].proposedValue,text);
  assert.equal(JSON.parse(JSON.stringify(p)).proposedSeo.title,text);
  assert.notEqual(r.proposalFingerprint,validate(proposal({proposedSeo:{title:text+'!'}})).proposalFingerprint);
});

// Fail-closed module loader: the route cannot import a writer or app singleton.
function strictLoad(relative,mocks) {
  const filename=path.resolve(__dirname,'../src',relative);
  const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText;
  const m=new Module(filename,module); m.filename=filename;
  m.require=name=>{ assert.ok(Object.hasOwn(mocks,name),`Forbidden dependency: ${name}`); return mocks[name]; }; m._compile(code,filename); return m.exports;
}
function routeFixture() {
  let profile=null, handler, auth;
  const middleware=load('middleware/adminAuth.middleware.ts',{'../services/adminAuth.service':{getAdminProfile:async token=>{if(token!=='fixture-token'||!profile) throw new Error('Authentication required'); return {user:profile};}}});
  const routes=strictLoad('routes/productSeoEditorial.routes.ts',{express:{Router:()=>({use(fn){auth=fn;},post(_path,fn){handler=fn;}})},'../middleware/adminAuth.middleware':middleware,'../services/productSeoEditorial.domain':seo});
  async function call(body=proposal(),role='admin',id='p1',contentType=true) {
    profile=role?{role,id:1}:null;
    const req={body,params:{id},headers:{authorization:role?'Bearer fixture-token':''},query:{},is:()=>contentType};
    const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},status(c){this.statusCode=c;return this;},json(b){this.body=b;return this;}};
    let next=false; await auth(req,res,()=>{next=true;}); if(next) await handler(req,res); return res;
  }
  return {call,routes};
}
test('actual authentication middleware rejects unauthenticated requests; route denies vendors',async()=>{
  const f=routeFixture(); assert.equal((await f.call(proposal(),null)).statusCode,401); assert.equal((await f.call(proposal(),'vendor')).statusCode,403);
  for(const role of ['admin','super_admin','owner','editor','moderator']) assert.equal((await f.call(proposal(),role)).statusCode,200);
});
test('preview route rejects ID mismatch, wrong type, nested injection and invalid content type',async()=>{
  const f=routeFixture(); assert.equal((await f.call(proposal({resourceId:'other'}))).statusCode,400);
  assert.equal((await f.call(proposal({resourceType:'collection'}))).statusCode,400);
  assert.equal((await f.call(proposal({proposedSeo:{title:'x',price:1}}))).statusCode,400);
  assert.equal((await f.call(proposal(),'admin','p1',false)).statusCode,415);
  assert.equal((await f.call(proposal({currentProduct:{secret:'do not echo'}}))).statusCode,400);
});
test('invalid preview returns 422/failure; safe result is review-only and contains no unrelated product data',async()=>{
  const f=routeFixture(); const invalid=await f.call(proposal({currentSeo:{title:{kind:'unknown'},description:{kind:'empty'}}})); assert.equal(invalid.statusCode,422); assert.equal(invalid.body.success,false);
  const r=await f.call(); assert.equal(r.body.data.productionReady,false); assert.equal(r.body.data.baselineVerified,false); assert.equal(r.body.data.zeroWrites,true); assert.equal(r.headers['Cache-Control'],'no-store');
  assert.equal('currentProduct' in r.body.data,false); assert.equal('proposal' in r.body.data,false);
});
test('app mounts preview after bounded parsers and existing product routes have no matching catch-all',()=>{
  const app=fs.readFileSync(path.resolve(__dirname,'../src/app.ts'),'utf8'); assert.ok(app.indexOf('app.use(express.json())')<app.indexOf('app.use("/api/products", productSeoEditorialRoutes)'));
  const products=fs.readFileSync(path.resolve(__dirname,'../src/routes/products.routes.ts'),'utf8'); assert.doesNotMatch(products,/router\.all|router\.use/); assert.doesNotMatch(products,/seo-copy/);
});

module.exports={proposal};

test('read-only authentication performs SELECT only for valid, expired and inactive sessions',async()=>{
  let row,queries=[],lazyCalls=0;
  const pool={query:async sql=>{queries.push(sql);assert.match(sql.trim(),/^SELECT/);return{rowCount:row?1:0,rows:row?[row]:[]};}};
  const auth=strictLoad('services/adminAuth.service.ts',{bcrypt:{},crypto:require('node:crypto'),'./analyticsPostgres.service':{getAnalyticsPool:async()=>{lazyCalls++;throw new Error('Forbidden initialization');},getInitializedAnalyticsPool:()=>pool}});
  for(const variant of ['active','expired','inactive','missing']){
    row=variant==='missing'?null:{id:1,name:'Fixture',role:'admin',status:variant==='inactive'?'inactive':'active',expires_at:variant==='expired'?'2000-01-01':'2099-01-01',session_id:7};
    if(variant==='active')assert.equal((await auth.getAdminProfile('fixture-token',{readOnly:true})).user.role,'admin');
    else await assert.rejects(auth.getAdminProfile('fixture-token',{readOnly:true}));
  }
  assert.equal(lazyCalls,0);assert.equal(queries.length,4);
  const notReady=strictLoad('services/adminAuth.service.ts',{bcrypt:{},crypto:require('node:crypto'),'./analyticsPostgres.service':{getInitializedAnalyticsPool:()=>{throw Object.assign(new Error('Not ready'),{status:503});}}});
  await assert.rejects(notReady.getAdminProfile('fixture-token',{readOnly:true}),e=>e.status===503);
});

test('read-only pool accessor never initializes storage and malformed JSON errors do not echo payloads',()=>{
  const forbidden=()=>{throw new Error('Forbidden database/provider operation');};
  const analytics=strictLoad('services/analyticsPostgres.service.ts',{'pg':{Client:forbidden,Pool:forbidden},'../config/databaseTargets':{DEFAULT_ANALYTICS_DATABASE:'fixture'},'./planPromoCodes.schema':{PROMO_CODE_TABLE_STATEMENTS:[]},'./planPromoCodes.service':{ensureDefaultPromoCodeSeeds:forbidden}});
  assert.throws(()=>analytics.getInitializedAnalyticsPool(),e=>e.status===503);
  let errorHandler;
  const app={use(...args){if(typeof args[0]==='function'&&args[0].length===4)errorHandler=args[0];},get(){}};
  const express=Object.assign(()=>app,{json:()=>()=>{},urlencoded:()=>()=>{}});
  const source=fs.readFileSync(path.resolve(__dirname,'../src/app.ts'),'utf8');
  const ast=ts.createSourceFile('app.ts',source,ts.ScriptTarget.Latest,true);
  const mocks={express,cors:()=>()=>{}};
  for(const statement of ast.statements)if(ts.isImportDeclaration(statement)&&!Object.hasOwn(mocks,statement.moduleSpecifier.text))mocks[statement.moduleSpecifier.text]={};
  strictLoad('app.ts',mocks);assert.ok(errorHandler);
  for(const [type,status]of [['entity.parse.failed',400],['entity.too.large',413]]){
    const res={statusCode:200,status(c){this.statusCode=c;return this;},json(body){this.body=body;return this;}};
    errorHandler({type,message:'Do not echo private submitted text'},{path:'/api/products/p1/seo-copy/preview'},res,()=>{});
    assert.equal(res.statusCode,status);assert.equal(res.body.success,false);assert.doesNotMatch(JSON.stringify(res.body),/private submitted/);
  }
});
