// 1.6 Polish: live forecast HUD + pause menu fits 720p (m47/m48)
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=f=>p.evaluate(f);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(500);
await E(()=>{__dbg.opt('wx','live');__dbg.newGame('w',null,1);document.querySelector('#menu').classList.remove('live');document.body.classList.remove('inmenu');});await s(5000);
const t=await E(()=>{const e=document.getElementById('wxfc');return e&&e.style.display!=='none'?e.textContent:''});ok(/CLEAR.*→.*→/.test(t),'forecast HUD shows now + 2 fronts: '+t);
await E(()=>__dbg.fronts.force('storm'));await s(2500);ok(/^⚡ STORM/.test(await E(()=>document.getElementById('wxfc').textContent)),'forecast follows a front change');
await p.screenshot({path:'/workspace/m44-forecast.jpg',quality:80});
await E(()=>__dbg.opt('wx','auto'));await s(800);ok(await E(()=>{const e=document.getElementById('wxfc');return !e||e.style.display==='none'}),'hidden when Live is off');
await E(()=>__dbg.menu());await s(900);
const r=await E(()=>{const q=document.querySelector('#mquit').getBoundingClientRect(),m=document.querySelector('.mbar').getBoundingClientRect();return {q:q.bottom,m:m.top}});ok(r.q<=r.m,'pause menu clears the footer at 720p '+JSON.stringify(r));
await E(()=>document.querySelector('#mplay').click());await s(400);await E(()=>document.querySelector('#mconfno').click());await s(100);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mquit'),p).click('#mquit',{timeout:20000}).then(()=>ok(1,'quit clickable right after cancelling a confirm'),e=>ok(0,'quit clickable: '+e.message.slice(0,80)));
ok(errs.length===0,'no page errors '+errs.join('|'));console.log(`${P}/${P+F}`);await b.close();process.exit(F?1:0);
