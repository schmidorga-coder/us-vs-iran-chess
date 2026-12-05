// Measure game-start stall: time of synchronous newGame + longest rAF gap in the 6 s after.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(180000);
await p.goto('file://'+process.cwd()+'/game.html#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(+process.env.W||1500);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');
const r=await p.evaluate(async(th)=>{let last=performance.now(),max=0;let run=true;const f=t=>{max=Math.max(max,t-last);last=t;if(run)requestAnimationFrame(f);};requestAnimationFrame(f);
 await new Promise(r=>setTimeout(r,500));max=0;const t0=performance.now();window.__prof={};__dbg.newGame('w',undefined,1,'us','ir',th);const sync=performance.now()-t0;
 await new Promise(r=>setTimeout(r,6000));run=false;return {sync:Math.round(sync),maxGap:Math.round(max),prof:window.__prof};},process.argv[2]);
console.log(JSON.stringify(r));if(process.env.PROF){const {profile}=await cdp.send('Profiler.stop');const self={};const dt=profile.timeDeltas;const id2n={};for(const n of profile.nodes)id2n[n.id]=n;profile.samples.forEach((s,i)=>{const n=id2n[s].callFrame;const k=n.functionName+'@'+n.lineNumber;self[k]=(self[k]||0)+(dt[i]||0)/1000;});console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>k+' '+Math.round(v)).join('\n'));}await b.close();
