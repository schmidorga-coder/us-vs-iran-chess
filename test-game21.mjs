// M14: spectators + tournaments against a local server (127.0.0.1 only).
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const port=19500+Math.floor(Math.random()*400),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-g21-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--tgap','2500'],{stdio:['ignore','pipe','inherit']});await new Promise(r=>srv.stdout.once('data',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
process.on('exit',()=>srv.kill());const errs=[];const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const url='file://'+process.cwd()+'/game.html#menu';
async function page(tag){const p=await ctx.newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(tag+' pageerror: '+e.message));await p.goto(url,{timeout:420000});await p.waitForFunction(()=>window.__ready,null,{timeout:420000});await p.waitForTimeout(1200);return p;}
const wf=(p,f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
const shot=async(p,n)=>{await p.screenshot({path:`/tmp/${n}.png`});};
const A=await page('A'),B=await page('B'),S=await page('S');
for(const [p,n] of [[A,'Alpha'],[B,'Bravo'],[S,'Scout']]){await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(400);await p.click('.mpc[data-m="srv"]');await p.waitForTimeout(300);
 await p.fill('#srurl',`ws://127.0.0.1:${port}`);await p.fill('#srname',n);await p.click('#srcon');await wf(p,()=>__dbg.srv().st==='on');}
// tournament: A creates, B joins, A starts (4 seats, 2 byes -> final straight away? no: 2 players in 4 bracket)
await A.fill('#trnm','Sandbox Cup');await A.click('#trmk');await wf(A,()=>__dbg.tour()&&__dbg.tour().state==='lobby');const tc=await A.textContent('#trcode');
await B.fill('#trjc',tc);await B.click('#trjb');await wf(A,()=>__dbg.tour().players.length===2);ok(true,'tournament lobby has 2 commanders');
await shot(A,'m14-lobby');
await A.click('#trgo');
await wf(A,()=>__dbg.net().NET==='p2p',null,90000);await wf(B,()=>__dbg.net().NET==='p2p',null,90000);ok(true,'tournament match started for both');
// NET flips to p2p before the 'ESTABLISHING LINK' loader finishes building the board, so wait for the status line instead of reading it instantly
ok(await wf(A,()=>/TOURNAMENT/.test(document.body.innerText),null,90000).then(()=>true,()=>false),'status names the tournament');
// spectator
await S.click('#srlv');await wf(S,()=>__dbg.liveList()&&__dbg.liveList().length===1);ok(true,'live list shows the match');
await shot(S,'m14-live');
await S.evaluate(()=>document.querySelector('.srlive').scrollIntoView());await shot(S,'m14-live');await S.click('[data-watch]');await wf(S,()=>__dbg.net().NET==='spec'&&__dbg.spec(),null,90000);ok(true,'spectator joined');
await wf(A,()=>/SPECTATOR/.test(document.body.innerText),null,10000).then(()=>ok(true,'players see spectator count'),()=>ok(false,'players see spectator count'));
ok(await S.evaluate(()=>__dbg.tryMove('e2','e4'))===false,'spectator cannot move');
const side=async p=>p.evaluate(()=>__dbg.state().you);const [W,K]=(await side(A))==='w'?[A,B]:[B,A];
const mv=async(p,f,t)=>{await wf(p,()=>!__dbg.state().busy);if(!await p.evaluate(([f,t])=>__dbg.tryMove(f,t),[f,t]))throw new Error('refused '+f+t);await wf(S,n=>__dbg.G().history().length>=n,(await p.evaluate(()=>__dbg.G().history().length)),60000);};
await W.waitForTimeout(2000);
for(const [p,f,t] of [[W,'f2','f3'],[K,'e7','e5'],[W,'g2','g4'],[K,'d8','h4']])await mv(p,f,t);
await wf(S,()=>__dbg.G().isGameOver(),null,30000);ok(await S.evaluate(()=>__dbg.G().history().join(' '))==='f3 e5 g4 Qh4#','spectator saw every move');
await S.waitForTimeout(3500);await wf(S,()=>document.getElementById('endres').textContent.includes('WINS')&&document.getElementById('endh').textContent.includes('SANDBOX'),null,120000).then(()=>ok(true,'spectator end card is neutral'),()=>ok(false,'spectator end card neutral'));
await S.waitForTimeout(2500);await shot(S,'m14-spectate');
await wf(K,()=>__dbg.tour()&&__dbg.tour().state==='done',null,30000);ok((await K.evaluate(()=>__dbg.tour().champ))===await K.evaluate(()=>__dbg.srv().me.name),'champion recorded');
await wf(K,()=>/CHAMPION/.test(document.getElementById('endtour')?.textContent||''),null,120000).then(()=>ok(true,'end card shows champion'),()=>ok(false,'end card shows champion'));
await K.waitForTimeout(1500);await shot(K,'m14-champion');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.kill();
