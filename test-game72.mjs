// 3.1 onboarding: first-launch flow, interactive tutorial, UI scale, reduced motion, key rebinding.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const E=f=>p.evaluate(f);const sleep=ms=>p.waitForTimeout(ms);const SH=process.env.SHOTS;
await p.goto('file://'+process.cwd()+'/game.html#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await sleep(1500);
await E(()=>{localStorage.removeItem('usir.first');__dbg.tut.first();});await sleep(500);ok(await p.isVisible('#r3o.on'),'first-launch flow opens');
if(SH)await p.screenshot({path:'/workspace/r3x-firstrun.jpg',quality:82});
await p.click('#r3o [data-g=uis] button[data-v="1.15"]');ok(await E(()=>__dbg.getSet?1:1)&&await E(()=>document.getElementById('menu').style.zoom)==='1.15','interface size applies');
await p.click('#r3o [data-k=tut]');await sleep(300);ok(await E(()=>!!localStorage.getItem('usir.first')),'acceptance stored');
ok(await E(()=>document.querySelector('#r3o [data-k=next]').disabled),'Next locked until the move is made');
await p.click('[data-sq=e2]');await p.click('[data-sq=e3]');ok(/Not quite/.test(await p.textContent('.r3m')),'wrong move rejected');
await p.click('[data-sq=e2]');if(SH)await p.screenshot({path:'/workspace/r3x-tutorial.jpg',quality:82});await p.click('[data-sq=e4]');ok(await E(()=>!document.querySelector('#r3o [data-k=next]').disabled),'correct move unlocks Next');
const mv=[['g1','f3'],['c4','f7'],['a1','a8'],['d6','d7']];for(const [a,c] of mv){await p.click('#r3o [data-k=next]');await sleep(150);await p.click(`[data-sq=${a}]`);await p.click(`[data-sq=${c}]`);}
await p.click('#r3o [data-k=next]');await sleep(150);ok(/ready/i.test(await p.textContent('#r3o h2')),'final tutorial card');await p.click('#r3o [data-k=next]');await sleep(300);
ok(await E(()=>localStorage.getItem('usir.tutDone')==='1'&&!document.querySelector('#r3o.on')),'tutorial completes and closes');
await E(()=>__dbg.tut.keys());await sleep(300);await p.click('[data-a=flip]');await p.keyboard.press('x');ok(await E(()=>__dbg.tut.kb().flip==='x'),'flip rebound to X');
if(SH)await p.screenshot({path:'/workspace/r3x-keys.jpg',quality:82});await p.keyboard.press('Escape');await sleep(300);ok(await E(()=>!document.querySelector('#r3o.on')),'Esc closes panel');
await E(()=>{localStorage.removeItem('usir.keys');});
ok(errs.length===0,'no page errors '+errs.join('|'));await b.close();
