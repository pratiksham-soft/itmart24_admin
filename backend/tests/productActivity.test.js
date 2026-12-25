const test = require("node:test"), assert = require("node:assert/strict");
const { getProductActivityPage } = require("../src/services/productActivity.service");
function fixture() {
 const sessions = ["s1", "s2"].map(id => ({ id, data: { vendorId: "v1", eventCount: 3 } }));
 const rows = { s1: [6, 4, 2], s2: [5, 3, 1] }, key = n => "179768160000"+n+"_000_s1_e1";
 const db = { collection: () => ({ doc: () => ({ get: async () => ({ exists: true, data: () => ({ vendorId: "v1", submission: { stage: "uploading_media", status: "failed", lastError: "Failed to fetch" } }) }) }) }) };
 const pool = { query: async (sql, args) => {
   assert.equal(args[0],"p1");assert.equal(args[1],"v1");
   const owned=sessions.filter(s=>s.data.vendorId===args[1]);
   if(!sql.includes("JOIN"))return {rows:owned.map(s=>({...s,total_events:owned.length*3,total_sessions:owned.length}))};
   return {rows:owned.flatMap(s=>rows[s.id].map(n=>({id:"e"+n,session_id:s.id,data:{type:"step.entered",source:"browser",orderKey:key(n),details:{step:n}}})))
     .filter(e=>!args[2]||e.data.orderKey<args[2]).sort((a,b)=>b.data.orderKey.localeCompare(a.data.orderKey)).slice(0,args[3])};
 } };
 return { sessions, page: options=>getProductActivityPage(db,"p1",options,pool) };
}
test("activity pagination merges sessions without losing or repeating events", async () => {
 const f=fixture(),first=await f.page({limit:2});assert.deepEqual(first.events.map(e=>e.details.step),[6,5]);assert.equal(first.totalEvents,6);
 const second=await f.page({limit:2,before:first.nextCursor}),third=await f.page({limit:2,before:second.nextCursor});
 assert.deepEqual([...first.events,...second.events,...third.events].map(e=>e.details.step),[6,5,4,3,2,1]);assert.equal(third.nextCursor,null);assert.equal(first.currentSubmission.lastError,"Failed to fetch");
});
test("invalid cursors fail before querying and foreign sessions are excluded", async () => {
 const f=fixture();await assert.rejects(f.page({before:"invalid"}),/cursor/);f.sessions[1].data.vendorId="another";
 const page=await f.page();assert.equal(page.sessions.length,1);assert.equal(page.events.length,3);
});
test("empty history remains empty and is not reconstructed from a current plan", async () => {
 const f=fixture();f.sessions.length=0;const page=await f.page();assert.deepEqual(page.events,[]);assert.equal(page.totalEvents,0);assert.equal(page.nextCursor,null);
});

