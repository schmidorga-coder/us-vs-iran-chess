// 3.4 platform: crash log viewer/export/clear, licences screen, fullscreen option, save version.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({acceptDownloads:true,viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{if(!m)return;console.log((c?"PASS ":"FAIL ")+m);if(!c)process.exitCode=1;};const E=f=>p.evaluate(f);const sleep=ms=>p.waitForTimeout(ms);const SH=process.env.SHOTS;
await p.goto('file://'+process.cwd()+'/game.html#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await sleep(1500);
await E(()=>{window.__usirCrash.clear();window.__usirCrash.log.call?0:0;});
await E(()=>{setTimeout(()=>{throw new Error('r3test boom')},0)});await sleep(300);errs.length=0;
await p.mouse.click(5,5);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbabout'),p).click('#mbabout');await sleep(200);ok(await E(()=>!!document.getElementById('r3crash')&&!!document.getElementById('r3lic')),'About has Crash log and Licences');
await p.click('#r3crash');await sleep(300);ok(await E(()=>document.querySelector('#r3o pre').textContent.includes('r3test boom')),'crash log viewer shows the recorded error');
ok(await E(()=>/Save format v3/.test(document.querySelector('#r3o').textContent)),'save format version shown');if(SH)await p.screenshot({path:'/workspace/r3x-crashlog.jpg',quality:82});
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:10000}).catch(()=>null),p.click('#r3o [data-k=exp]')]);ok(dl&&dl.suggestedFilename()==='usir-crashlog.txt','export downloads usir-crashlog.txt');
await p.click('#r3o [data-k=clr]');await sleep(300);ok(await E(()=>document.querySelector('#r3o pre').textContent.includes('No crashes')),'clear empties the log');
await p.keyboard.press('Escape');await sleep(300);await p.click('#r3lic');await sleep(300);ok(await E(()=>/GPL/.test(document.querySelector('#r3o').textContent)&&/three\.js/.test(document.querySelector('#r3o').textContent)),'licences list Stockfish GPL and three.js');if(SH)await p.screenshot({path:'/workspace/r3x-licences.jpg',quality:82});
await p.keyboard.press('Escape');
ok(await E(()=>typeof __dbg.tut.setFull==='function'),'fullscreen toggle available');
ok(errs.length===0,'no page errors '+errs.join('|'));await b.close();
