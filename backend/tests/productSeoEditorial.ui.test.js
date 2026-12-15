const test=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><body><div id="root"></div>',{url:'https://admin.example.test'});
global.window=dom.window;global.document=dom.window.document;
Object.defineProperty(global,'navigator',{value:dom.window.navigator,configurable:true});
global.HTMLElement=dom.window.HTMLElement;global.IS_REACT_ACT_ENVIRONMENT=true;
const React=require('../../frontend/node_modules/react');
const {act}=React; const {createRoot}=require('../../frontend/node_modules/react-dom/client');
const {load}=require('./helpers/editorialHarness');
const hook=load('../../frontend/src/pages/Products/useSeoProposalPreview.ts',{'../../config/api':{API_BASE_URL:'https://fixture.invalid'},'../../services/adminApi':{getAdminAuthHeaders:()=>({Authorization:'Bearer fixture-token'})}});
const badge=load('../../frontend/src/components/ui/badge/Badge.tsx');
const SeoTab=load('../../frontend/src/pages/Products/SeoContentTab.tsx',{'./useSeoProposalPreview':hook,'../../components/ui/badge/Badge':badge}).default;
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
async function flush(){await act(async()=>{await wait();await wait();});}
function button(label){return [...document.querySelectorAll('button')].find(b=>b.textContent.trim()===label);}
async function click(label){const b=button(label);assert.ok(b,`Missing ${label}`);assert.equal(b.disabled,false);await act(async()=>{b.click();});await flush();}
async function input(label,value){const e=document.querySelector(`[aria-label="${label}"]`);assert.ok(e,label);await act(async()=>{Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype,'value').set.call(e,value);e.dispatchEvent(new window.Event('input',{bubbles:true}));});await flush();}
const props=(id='p1')=>({productId:id,productName:`Product ${id}`,existingUrl:`https://itmart24.com/products/${id}`,shopifyId:123,handle:id,currentSeo:{title:{kind:'value',value:`Old ${id}`},description:{kind:'empty'},body:{kind:'value',value:'<img src=x onerror=alert(1)>'}},baselineSource:'Fixture Admin cache; not verified',baselineRetrievedAt:null,editing:true,setEditing(){}});
const result=(fingerprint='fixture-fingerprint')=>({ok:true,status:200,json:async()=>({success:true,data:{valid:true,productionReady:false,baselineVerified:false,proposalFingerprint:fingerprint,errors:[],warnings:[],diffs:[]}})});

test('actual SEO component escapes current HTML and edits invalidate validation/export',async()=>{
  const root=createRoot(document.getElementById('root'));let dirty=false,requests=[];
  global.fetch=async(url,options)=>{requests.push({url,options});return result();};
  await act(async()=>root.render(React.createElement(SeoTab,{...props(),onDirtyChange:v=>{dirty=v;}})));await flush();
  assert.equal(document.querySelector('img'),null);assert.ok(document.body.textContent.includes('<img src=x onerror=alert(1)>'));
  await act(async()=>document.getElementById('seo-title-selected').click());await input('Proposed SEO title','Product p1: reviewed');
  await click('Preview & Validate Proposal');assert.equal(requests.length,1);assert.equal(requests[0].options.headers.Authorization,'Bearer fixture-token');
  const sent=JSON.parse(requests[0].options.body);assert.deepEqual(Object.keys(sent.proposedSeo),['title']);assert.equal(sent.resourceId,'p1');assert.equal(sent.baselineRetrievedAt,null);
  assert.ok(button('Export reviewed revision JSON'));assert.equal(dirty,true);
  await input('Proposed SEO title','Product p1: changed again');assert.equal(button('Export reviewed revision JSON'),undefined);assert.doesNotMatch(document.body.textContent,/Structurally valid/);
  const unload=new window.Event('beforeunload',{cancelable:true});window.dispatchEvent(unload);assert.equal(unload.defaultPrevented,true);
  await act(async()=>root.unmount());
});
test('late responses for earlier proposals/products and failed requests never restore stale exports',async()=>{
  const root=createRoot(document.getElementById('root'));const pending=[];
  global.fetch=(_url,opts)=>new Promise(resolve=>pending.push({resolve,opts}));
  await act(async()=>root.render(React.createElement(SeoTab,{...props(),key:'p1'})));await flush();
  await click('Preview & Validate Proposal');await input('Proposed meta description','New unselected draft');
  await act(async()=>pending[0].resolve(result('obsolete')));await flush();assert.equal(button('Export reviewed revision JSON'),undefined);
  await click('Preview & Validate Proposal');await act(async()=>root.render(React.createElement(SeoTab,{...props('p2'),key:'p2'})));await flush();
  await act(async()=>pending[1].resolve(result('old-product')));await flush();assert.equal(button('Export reviewed revision JSON'),undefined);
  assert.equal(document.querySelector('[aria-label="Proposed SEO title"]').value,'Old p2');assert.equal(document.getElementById('seo-title-selected').checked,false);
  global.fetch=async()=>({ok:false,status:500,json:async()=>({success:false,message:'Fixture preview unavailable'})});await click('Preview & Validate Proposal');
  assert.match(document.body.textContent,/Fixture preview unavailable/);assert.equal(button('Export reviewed revision JSON'),undefined);
  await act(async()=>root.unmount());
});
test('export contains exact reviewed revision and invalid 422 results are visibly rejected review-only',async()=>{
  const root=createRoot(document.getElementById('root'));let latest,download;
  global.fetch=async(_url,opts)=>{latest=JSON.parse(opts.body);return result('exact-hash');};
  const originalBlob=global.Blob;global.Blob=class{constructor(parts){download=parts.join('');}};
  global.URL.createObjectURL=()=> 'blob:fixture';global.URL.revokeObjectURL=()=>{};
  const oldClick=window.HTMLAnchorElement.prototype.click;window.HTMLAnchorElement.prototype.click=function(){};
  try {
    await act(async()=>root.render(React.createElement(SeoTab,props())));await flush();await click('Preview & Validate Proposal');await click('Export reviewed revision JSON');
    const out=JSON.parse(download);assert.deepEqual(out.proposal,latest);assert.equal(out.reviewedProposalFingerprint,'exact-hash');assert.equal(out.exportClassification,'review_only');assert.equal(out.productionReady,false);
    global.fetch=async()=>({ok:false,status:422,json:async()=>({success:false,data:{valid:false,errors:[{field:'baseline',code:'unknown',message:'Unknown baseline'}],warnings:[],diffs:[],proposalFingerprint:'rejected-hash'}})});
    await click('Preview & Validate Proposal');assert.match(document.body.textContent,/Unknown baseline/);await click('Export reviewed revision JSON');assert.equal(JSON.parse(download).exportClassification,'rejected_review_only');
  } finally {await act(async()=>root.unmount());global.Blob=originalBlob;window.HTMLAnchorElement.prototype.click=oldClick;}
});

test('actual modal isolates SEO editing, preserves tab drafts, warns on close and resets on reopen/product switch',async()=>{
  const requests=[];let closed=0,confirmations=0,prosMounts=0;
  function ProsFixture(){React.useEffect(()=>{prosMounts++;},[]);return React.createElement('div',null,'Pros fixture');}
  window.confirm=()=>{confirmations++;return false;};
  global.fetch=async(url,options={})=>{
    requests.push({url,options});
    if(String(url).endsWith('/api/product-categories'))return{ok:true,json:async()=>[]};
    if(String(url).includes('seo-copy/preview'))return result();
    const id=String(url).split('/').pop();return{ok:true,json:async()=>({success:true,data:{id,vendor:{basic:{productName:`Product ${id}`}},shopify:{identifiers:{productId:123,handle:id,shopifyProductURL:`https://itmart24.com/products/${id}`},shopifyData:{seo:{title:`Old ${id}`,description:''}},product:{title:`Product ${id}`,descriptionHtml:''}}}})};
  };
  const Modal=load('../../frontend/src/pages/Products/ProductDetailsModal.tsx',{
    '../../components/ui/badge/Badge':badge,
    '../../config/api':{API_BASE_URL:'https://fixture.invalid'},'./SeoContentTab':{default:SeoTab,__esModule:true},
    './ProsConsTab':{default:ProsFixture,__esModule:true},
    '../../components/ui/modal':{Modal:({isOpen,children})=>isOpen?React.createElement('div',null,children):null},
  }).default;
  const root=createRoot(document.getElementById('root'));
  const render=async(id='p1',isOpen=true)=>{await act(async()=>root.render(React.createElement(Modal,{isOpen,productId:id,onClose:()=>closed++})));await flush();};
  await render();await click('SEO & Content');await click('Edit SEO proposal');assert.equal(button('Save Changes'),undefined);assert.equal(prosMounts,0);
  await input('Proposed SEO title','SEO draft for p1');await click('Overview');await click('SEO & Content');assert.equal(document.querySelector('[aria-label="Proposed SEO title"]').value,'SEO draft for p1');
  await click('Pros & Con');assert.equal(prosMounts,1);await click('SEO & Content');assert.equal(prosMounts,1);
  await click('Close');assert.equal(confirmations,1);assert.equal(closed,0);
  await render('p1',false);await render('p1');await click('SEO & Content');assert.ok(button('Edit SEO proposal'));await click('Edit SEO proposal');assert.equal(document.querySelector('[aria-label="Proposed SEO title"]').value,'Old p1');
  await input('Proposed SEO title','Second dirty p1 draft');await render('p2');await click('SEO & Content');await click('Edit SEO proposal');assert.equal(document.querySelector('[aria-label="Proposed SEO title"]').value,'Old p2');
  assert.equal(requests.some(r=>r.options.method==='PATCH'),false);
  await act(async()=>root.unmount());
});

test('search context labels scope and period and distinguishes measured zero from missing values',async()=>{
  const root=createRoot(document.getElementById('root'));
  const performance={source:'GSC isolated fixture',metricScope:'page',primaryTargetQuery:'example',secondaryQueries:[],searchIntent:'Evaluation',reportingPeriod:'2026-11-08 to 2026-12-05 (PT); historical',impressions:10,clicks:0,ctr:0,averagePosition:null,opportunityPriority:null,dataConfidence:null};
  await act(async()=>root.render(React.createElement(SeoTab,{...props(),searchPerformance:performance})));await flush();
  assert.match(document.body.textContent,/Page-wide metrics/);assert.match(document.body.textContent,/2026-11-08 to 2026-12-05/);
  const cards=[...document.querySelectorAll('p')];assert.equal(cards.find(e=>e.textContent==='Clicks (reported period)').nextElementSibling.textContent,'0');
  assert.equal(cards.find(e=>e.textContent==='Avg Position').nextElementSibling.textContent,'—');
  await act(async()=>root.render(React.createElement(SeoTab,{...props(),searchPerformance:{...performance,metricScope:'query-page'}})));await flush();
  assert.match(document.body.textContent,/Exact query-page metrics/);
  await act(async()=>root.unmount());
});
