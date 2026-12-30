// Reuse accepted fake provider protocol, with bounded latency for worker races.
const fs=require('node:fs');
const scenario=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const write=process.stdout.write.bind(process.stdout);
if(scenario.delayMs)process.stdout.write=data=>{setTimeout(()=>write(data),Math.min(1000,Number(scenario.delayMs)));return true;};
require('./fakeAnalyticsMcp.js');
