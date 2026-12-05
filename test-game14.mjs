// Ranked online: two browser players through a local server on the box (127.0.0.1 only).
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const port=19000+Math.floor(Math.random()*500),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-g14-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--grace','4000'],{stdio:['ignore','pipe','inherit']});await new Promise(r=>srv.stdout.once('data',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const errs=[];const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const url='file://'+process.cwd()+'/game.html#menu';
async function page(tag){const p=await ctx.newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(tag+' pageerror: '+e.message));
 await p.goto(url,{timeout:180000});await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(1500);return p;}
const wf=(p,f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
const sv=p=>p.evaluate(()=>__dbg.srv());
const A=await page('A'),B=await page('B');
// both use the lobby UI
for(const [p,n] of [[A,'Alpha'],[B,'Bravo']]){await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(500);await p.click('.mpc[data-m="srv"]');await p.waitForTimeout(300);
 await p.fill('#srurl',`ws://127.0.0.1:${port}`);await p.fill('#srname',n);await p.click('#srcon');await wf(p,()=>__dbg.srv().st==='on');}
ok((await sv(A)).me.elo===1200&&(await sv(B)).me.name==='Bravo','both players connect and get a 1200 rating');
ok(await A.evaluate(()=>/Leaderboard/.test(document.querySelector('#mpdet').textContent)),'leaderboard panel shows once connected');
ok(await A.evaluate(()=>!!localStorage.getItem('usir.srv')&&JSON.parse(localStorage.getItem('usir.srv')).token.length>10),'name, server and token are remembered');
// room code
await A.click('#srmk');await wf(A,()=>__dbg.srv().st==='room');const code=await A.textContent('#srcode');ok(/^[A-Z2-9]{5}$/.test(code),'create room shows a five-letter code '+code);
await B.fill('#srjc','bad');await B.click('#srjb');ok(/five letters/.test(await B.textContent('#srst')),'malformed codes are caught in the client');
await B.fill('#srjc',code.toLowerCase());await B.click('#srjb');await wf(A,()=>__dbg.srv().st==='paired');await wf(B,()=>__dbg.srv().st==='paired');
ok(/Bravo/.test(await A.textContent('#srst')),'host sees who joined');
await A.click('.nch[data-k="b"][data-n="ru"]');await A.click('#srgo');
await wf(A,()=>__dbg.state().you==='w'&&__dbg.net().NET==='p2p'&&__dbg.state().fac.b==='ru',null,90000);await wf(B,()=>__dbg.net().NET==='p2p'&&__dbg.state().you==='b',null,90000);
ok(true,'room match starts on both sides with the host\'s nations');
await A.waitForTimeout(2500);ok(!(await B.evaluate(()=>__dbg.tryMove('e7','e5'))),'cannot move on the opponent\'s turn');
const mv=async(p,q,f,t)=>{await wf(p,()=>!__dbg.state().busy);if(!await p.evaluate(([f,t])=>__dbg.tryMove(f,t),[f,t]))throw new Error('move refused '+f+t);await wf(q,(t)=>__dbg.G().history({verbose:true}).some(m=>m.to===t),t,60000);};
await mv(A,B,'f2','f3');await mv(B,A,'e7','e5');await mv(A,B,'g2','g4');ok(await B.evaluate(()=>__dbg.G().history().join(' '))==='f3 e5 g4','moves travel through the server');
await mv(B,A,'d8','h4');await wf(A,()=>__dbg.srv().last&&__dbg.srv().last.why==='checkmate');ok((await sv(B)).last.res===0&&(await sv(B)).last.delta===0,'server confirms the checkmate; room games are unrated');
// ranked queue
await A.waitForTimeout(3500);for(const p of [A,B]){await p.evaluate(()=>{__dbg.menu&&__dbg.menu();});await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('#mmp').click());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('.mpc[data-m="srv"]').click());await p.waitForTimeout(300);}
ok((await sv(A)).st==='on','after the match you are back in the lobby, still connected');
await A.click('#srq');await wf(A,()=>__dbg.srv().st==='queue');ok(await A.isVisible('.srq'),'searching spinner shows');await B.click('#srq');
await wf(A,()=>__dbg.srv().ranked&&__dbg.net().NET==='p2p',null,90000);await wf(B,()=>__dbg.srv().ranked&&__dbg.net().NET==='p2p',null,90000);
const ya=await A.evaluate(()=>__dbg.state().you),yb=await B.evaluate(()=>__dbg.state().you);ok(ya!==yb,'ranked queue pairs the two players with opposite colours');
await A.waitForTimeout(2500);ok(/RANKED MATCH VS/.test(await A.evaluate(()=>document.body.innerText)),'status names the ranked opponent');
const L=ya==='b'?A:B,W=L===A?B:A;await L.evaluate(()=>document.querySelector('#bresign').click());
await wf(W,()=>__dbg.srv().last&&__dbg.srv().last.ranked);await wf(L,()=>__dbg.srv().last&&__dbg.srv().last.ranked);
ok((await sv(W)).me.elo===1220&&(await sv(L)).me.elo===1180,'resigning moves Elo +20 / -20');
await wf(W,()=>/ELO 1220/.test(__dbg.state().endsub),null,20000).catch(()=>{});ok(/ELO 1220 \(\+20\)/.test(await W.evaluate(()=>__dbg.state().endsub)),'end screen shows the new rating');
const lb=await (await fetch(`http://127.0.0.1:${port}/leaderboard`)).json();ok(lb[0].elo===1220&&lb[1].elo===1180,'server leaderboard is updated');
// offline fallback (close the two finished match pages first so three WebGL pages do not share one renderer)
await A.close();await B.close();const C=await ctx.newPage();await C.goto(url,{timeout:180000});await wf(C,()=>window.__ready,null,180000);await (await C.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),C).click('#mmp');await C.waitForTimeout(400);await C.click('.mpc[data-m="srv"]');
await C.fill('#srurl','ws://127.0.0.1:1');await C.click('#srcon');await wf(C,()=>/Could not reach/.test(document.querySelector('#srst').textContent),null,20000).catch(()=>{});
ok(/Direct link/.test(await C.textContent('#srst')),'with no server it says so and points to Direct link');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.kill();
