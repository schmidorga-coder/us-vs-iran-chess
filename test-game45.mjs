// M37 EN+DE localization, cloud saves, updater stub, perf pass
import {chromium} from 'playwright';import fs from 'fs';import {spawn} from 'child_process';
import {makeCloud,memBackend} from './src/cloudsave.mjs';import {cmpVer,check,localOnly} from './src/updater.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{const C=makeCloud(memBackend());ok(C.sync('world',null)===null,'empty cloud + empty local = nothing');
 C.push('world',{a:1},100);let r=C.sync('world',null);ok(r.src==='cloud'&&r.data.a===1,'fresh device pulls the cloud copy');
 r=C.sync('world',{t:200,data:{a:2}});ok(r.src==='local'&&C.pull('world').data.a===2,'newer local copy wins and is uploaded');
 r=C.sync('world',{t:150,data:{a:3}});ok(r.src==='cloud'&&r.data.a===2,'older local copy loses to the cloud');
 C.backend.write('bad.json','{oops');ok(C.pull('bad')===null,'corrupt slot is ignored');ok(C.slots().includes('world'),'slots listed');}
ok(cmpVer('1.0.0','0.44.0')===1&&cmpVer('0.9.0','0.10.0')===-1&&cmpVer('1.0.0','1.0.0')===0,'semver compare');
ok(localOnly('http://127.0.0.1:1/x','file:///a')&&localOnly('latest.json','file:///a/game.html')&&!localOnly('https://example.com/latest.json','file:///a'),'updater only accepts local feeds');
ok((await check('0.9.0','https://example.com/l.json')).status==='blocked','remote feed is refused');
ok((await check('0.9.0','latest.json',async()=>({v:'1.0.0'}))).status==='available','newer feed = update available');
ok((await check('1.0.0','latest.json',async()=>({v:'1.0.0'}))).status==='current','same version = up to date');
ok((await check('1.0.0','latest.json',async()=>{throw 0;})).status==='offline','fetch failure = offline');
const src='';const keys=[...fs.readFileSync('src/game.js','utf8').matchAll(/^ \['[A-Z]+','[a-z0-9]+','([^']+)'/gm)].map(m=>m[1]);
const {DE}=await import('./src/i18n.mjs');const miss=keys.filter(k=>!DE[k]);ok(miss.length===0,'every settings label has German ('+miss.join(',')+')');
const sv=spawn('python3',['-m','http.server','8803','--bind','127.0.0.1'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720},locale:'en-US'})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('http://127.0.0.1:8803/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
ok(await E(()=>__dbg.lang())==='en','English by default for en-US');
await E(()=>__dbg.setOpt('lang','de'));await sleep(300);const body=await p.textContent('#menu');ok(/Neues Spiel/.test(body)&&/Einstellungen/.test(body),'German main menu');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbset'),p).click('#mbset');await sleep(600);ok(/Grafik-Voreinstellung/.test(await p.textContent('#menu')),'German settings (rebuilt panel)');
await p.screenshot({path:'/workspace/m37-german.jpg',quality:88});
await E(()=>__dbg.setOpt('lang','en'));await sleep(300);ok(/Graphics preset/.test(await p.textContent('#menu'))&&!/Neues Spiel/.test(await p.textContent('#menu')),'switching back to English is lossless');
await E(()=>{document.querySelector('#mset .crx')?.click();});await sleep(300);await E(()=>document.getElementById('mbupd').click());await sleep(500);await p.click('#updcheck');await wf(()=>window.__upd);
const u=await E(()=>window.__upd);ok(u.status==='current'&&/up to date/.test(await p.textContent('#updres')),'updater reads the local feed: '+u.status);
// cloud: world save mirrored; clearing local autosave restores from cloud
await E(()=>{localStorage.removeItem('usir.world.auto');document.querySelector('#mupd .crx')?.click();});await sleep(300);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await p.click('.gwnat >> nth=2');await sleep(1200);
const nat=await E(()=>__dbg.world().state.player);await E(()=>__dbg.world().save());
ok(await E(()=>!!__dbg.world().state&&Object.keys(JSON.parse(localStorage.getItem('usir.steamstub')||'{}').cloud||{}).includes('world.json')),'world save mirrored to platform cloud');
await E(()=>localStorage.removeItem('usir.world.auto'));await p.reload();await wf(()=>window.__ready,null,180000);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
ok(await p.locator('#gwcont').isVisible(),'Continue offered from the cloud copy after local save loss');
await p.click('#gwcont');await sleep(1500);ok(await E(()=>__dbg.world().state.player)===nat,'cloud campaign restored ('+nat+')');
while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
await sleep(6000);const p0=await E(()=>__dbg.world().perf());await sleep(3000);const p1=await E(()=>__dbg.world().perf());const pf={n:p1.n-p0.n,skip:p1.skip-p0.skip};ok(pf.skip>pf.n*4,'idle globe skips label rewrites ('+pf.n+' writes / '+pf.skip+' skips)');
ok(errs.length===0,'no page errors '+errs.join('|'));await b.close();sv.kill();
