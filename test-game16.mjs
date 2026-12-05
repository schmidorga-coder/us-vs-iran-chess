// Ranked reconnect: a player's server link drops mid-match and the game resumes (local server, 127.0.0.1 only).
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const port=19000+Math.floor(Math.random()*500),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-g16-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--grace','4000'],{stdio:['ignore','pipe','inherit']});await new Promise(r=>srv.stdout.once('data',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const errs=[];const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const url='file://'+process.cwd()+'/game.html#menu';
async function page(tag){const p=await ctx.newPage();p.setDefaultTimeout(120000);await p.addInitScript(()=>{const W=window.WebSocket;window.__ws=[];window.WebSocket=function(...a){const w=new W(...a);__ws.push(w);return w;};window.WebSocket.prototype=W.prototype;Object.assign(window.WebSocket,{OPEN:1,CLOSED:3});});p.on('pageerror',e=>errs.push(tag+' pageerror: '+e.message));
 await p.goto(url,{timeout:180000});await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(1500);return p;}
const wf=(p,f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
const sv=p=>p.evaluate(()=>__dbg.srv());
const A=await page('A'),B=await page('B');
for(const [p,n] of [[A,'Alpha'],[B,'Bravo']]){await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(500);await p.click('.mpc[data-m="srv"]');await p.waitForTimeout(300);
 await p.fill('#srurl',`ws://127.0.0.1:${port}`);await p.fill('#srname',n);await p.click('#srcon');await wf(p,()=>__dbg.srv().st==='on');}
await A.click('#srmk');await wf(A,()=>__dbg.srv().st==='room');const code=await A.textContent('#srcode');
await B.fill('#srjc',code);await B.click('#srjb');await wf(A,()=>__dbg.srv().st==='paired');await A.click('#srgo');
await wf(A,()=>__dbg.net().NET==='p2p'&&__dbg.state().you==='w',null,90000);await wf(B,()=>__dbg.net().NET==='p2p'&&__dbg.state().you==='b',null,90000);
const mv=async(p,q,f,t)=>{await wf(p,()=>!__dbg.state().busy);if(!await p.evaluate(([f,t])=>__dbg.tryMove(f,t),[f,t]))throw new Error('move refused '+f+t);await wf(q,(t)=>__dbg.G().history({verbose:true}).some(m=>m.to===t),t,60000);};
await A.waitForTimeout(2500);await mv(A,B,'e2','e4');await mv(B,A,'e7','e5');ok(true,'room match running: e4 e5');
await A.evaluate(()=>__ws.at(-1).close());
await wf(A,()=>/RECONNECTING/.test(document.body.innerText),null,10000).then(()=>ok(true,'dropped link shows RECONNECTING'),()=>ok(false,'dropped link shows RECONNECTING'));
await wf(A,()=>/RECONNECTED/.test(document.body.innerText)&&__dbg.srv().st!=='off',null,30000).then(()=>ok(true,'link comes back and the match resumes'),()=>ok(false,'link comes back and the match resumes'));
ok(await A.evaluate(()=>__dbg.G().history().join(' '))==='e4 e5','position kept after reconnect');
await mv(A,B,'g1','f3');await mv(B,A,'b8','c6');ok(await B.evaluate(()=>__dbg.G().history().join(' '))==='e4 e5 Nf3 Nc6','moves flow both ways after reconnect');
await A.screenshot({path:'shots/qa-reconnect.png'}).catch(()=>{});
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.kill();
