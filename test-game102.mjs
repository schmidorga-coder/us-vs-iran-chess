// 10.0 · World Order: start the grand campaign from the chooser, era banner and voiced intro, gated systems, save and reload, reach era 2, German.
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const errs=[];
await ctx.addInitScript(()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');if(!sessionStorage.getItem('r1')){localStorage.removeItem('usir.world');sessionStorage.setItem('r1','1');}});
const P=await ctx.newPage();P.setDefaultTimeout(120000);P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(1500);
const s=ms=>P.waitForTimeout(ms),E=f=>P.evaluate(f),wf=f=>P.waitForFunction(f,null,{timeout:120000});
const nostory=()=>E(()=>{const g=document.querySelector('#gwstory');g&&g.classList.remove('on');});
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mworld'));await P.click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await P.check('#gwgrand');await P.click('.gwnat[data-n="us"]');await wf(()=>document.querySelector('#gwglobe canvas'));await s(2000);await nostory();
ok(await E(()=>__dbg.world().state.wo?.era===0&&/1945/.test(document.querySelector('#gwera').textContent)),'grand campaign starts in 1945 with the era banner');
ok(await E(()=>document.querySelector('#gwerac.on')&&/Reconstruction/.test(document.querySelector('#gwerac').textContent)),'voiced era intro card');
await P.screenshot({path:'/workspace/a100-intro.jpg',quality:80});
await E(()=>document.querySelector('#gwerax').click());
// keep the player alive through the test (a fresh 1945 start can be overrun)
await nostory();
await E(()=>document.querySelector('.gwtabs [data-t="lt"]').click());await s(300);
ok(await E(()=>document.querySelector('.gwlt[data-d="sea"]').classList.contains('locked')&&document.querySelector('[data-ltgo="sea"]').disabled&&!document.querySelector('.gwlt[data-d="land"]').classList.contains('locked')),'1945: sea theatre locked, land open');
await E(()=>document.querySelector('.gwtabs [data-t="diplo"]').click());await s(300);
ok(await E(()=>[...document.querySelectorAll('[data-dp]')].every(b=>b.disabled)&&/Opens in/.test(document.querySelector('#gwside').textContent)),'1945: diplomacy locked');
// save + reload mid-era
await P.click('#gwend');await s(3000);await nostory();await E(()=>document.querySelectorAll('.gwbc').forEach(x=>x.classList.remove('on')));
await E(()=>document.querySelectorAll('.gwbc').forEach(x=>x.classList.remove('on')));await nostory();await P.click('#gwexit');await s(1000);await s(1200);
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mworld'));await P.click('#mworld');await s(1500);await P.screenshot({path:'/tmp/dbg102.jpg'});console.log(await E(()=>{const c=document.querySelector('#gwcont');const r=c.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return c.style.display+'|'+(e&&(e.id||e.className))+'|'+(()=>{try{const d=JSON.parse(localStorage.getItem('usir.world.auto'));return d?('v='+d.w.v+' t='+d.t+' wo='+!!d.w.wo):'none';}catch(e){return 'ERR '+e.message;}})()+'|'+localStorage.getItem('usir.steamstub')?.slice(0,200)}));await wf(()=>document.querySelector('#gwcont')?.style.display!=='none');await P.click('#gwcont');await wf(()=>document.querySelector('#gwglobe canvas'));await s(1500);await nostory();
ok(await E(()=>__dbg.world().state.wo?.era===0&&__dbg.world().state.turn>=2),'campaign saved, left and continued from the save');
await nostory();for(let i=0;i<8&&await E(()=>__dbg.world().state.wo.era===0);i++){await E(()=>document.querySelectorAll('.gwbc').forEach(x=>x.classList.remove('on')));await P.click('#gwend');await s(1300);await nostory();}
ok(await E(()=>__dbg.world().state.wo.era===1&&/1962/.test(document.querySelector('#gwera').textContent)&&document.querySelector('#gwerac.on')&&/Cold War/.test(document.querySelector('#gwerac').textContent)),'reaches era 2: Cold War, 1962');
await P.screenshot({path:'/workspace/a100-era2.jpg',quality:80});
await E(()=>document.querySelector('#gwerax').click());await E(()=>document.querySelector('.gwtabs [data-t="era"]').click());await s(300);
ok(await E(()=>document.querySelectorAll('.gwera').length===6&&document.querySelector('.gwera.on[data-era="1"]')&&!document.querySelector('.gwlt')),'Era tab lists six eras');
await E(()=>document.querySelector('.gwtabs [data-t="lt"]').click());await s(300);
ok(await E(()=>!document.querySelector('.gwlt[data-d="sea"]').classList.contains('locked')&&document.querySelector('.gwlt[data-d="space"]').classList.contains('locked')),'1962: sea open, space still locked');
await E(()=>document.querySelector('.gwtabs [data-t="era"]').click());await s(300);
await E(()=>__m4.opt('lang','de'));await s(800);console.log('LANG',await E(()=>document.documentElement.lang+'|'+document.querySelector('.gwtabs').textContent+'|'+document.querySelector('#gwside').textContent.slice(0,200)));
ok(await E(()=>/Kalter Krieg/.test(document.querySelector('#gwside').textContent)&&/Ära/.test(document.querySelector('.gwtabs').textContent)),'German: Kalter Krieg, Ära');
await P.screenshot({path:'/workspace/a100-de.jpg',quality:80});
ok(errs.length===0,'no errors '+errs.slice(0,3).join(' | '));await b.close();
