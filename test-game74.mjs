// 3.3 presentation: boot splash hand-off, music room tracks, battle score option, pane transitions, credits music.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const E=f=>p.evaluate(f);const sleep=ms=>p.waitForTimeout(ms);const SH=process.env.SHOTS;
await p.goto('file://'+process.cwd()+'/game.html#menu');if(SH){await sleep(300);await p.screenshot({path:'/workspace/r3x-boot.jpg',quality:82});}
ok(await E(()=>!!document.getElementById('boot')||window.__ready),'boot splash shown while loading');
await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await sleep(1500);ok(await E(()=>!document.getElementById('boot')),'boot splash removed once ready');
await p.mouse.click(5,5);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbabout'),p).click('#mbabout');await sleep(100);ok(await E(()=>document.getElementById('mabout').classList.contains('r3t')),'pane transition plays');
await p.click('#r3mus');await sleep(300);ok(await E(()=>document.querySelectorAll('#r3o [data-t]').length)===5,'music room lists 5 tracks');
await p.click('#r3o [data-t=battle]');await sleep(300);ok(await E(()=>window.__jbox==='battle'),'battle track plays');if(SH)await p.screenshot({path:'/workspace/r3x-music.jpg',quality:82});
await p.keyboard.press('Escape');await sleep(300);ok(await E(()=>window.__jbox==null),'closing returns to the menu score');
await E(()=>__dbg.tut.credits());await sleep(300);ok(await E(()=>window.__jbox==='credits'),'credits play the Debrief theme');await p.keyboard.press('Escape');await sleep(700);ok(await E(()=>window.__jbox==null),'credits music released');
ok(errs.length===0,'no page errors '+errs.join('|'));await b.close();
