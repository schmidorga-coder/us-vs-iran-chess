// M21 Clans & Seasons client: Extras hub, connect to a local server, found a clan, ladders, rollover rewards.
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const port=20000+Math.floor(Math.random()*1000),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--season-test','1'],{stdio:['ignore','pipe','inherit']});await new Promise(r=>srv.stdout.once('data',r));
function client(name){return new Promise(res=>{const ws=new WebSocket(`ws://127.0.0.1:${port}/ws`);const c={box:[],name,send:o=>ws.send(JSON.stringify(o)),
  wait:(t,ms=4000)=>new Promise((r,j)=>{const i=c.box.findIndex(m=>m.t===t);if(i>=0)return r(c.box.splice(i,1)[0]);const tm=setTimeout(()=>j(new Error(name+' timeout '+t)),ms);c.w={t,r:m=>{clearTimeout(tm);r(m);}};})};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(c.w&&c.w.t===m.t){const w=c.w;c.w=null;w.r(m);}else c.box.push(m);};ws.onopen=async()=>{c.send({t:'hello',name});c.me=await c.wait('welcome');res(c);};});}
async function ranked(W,L){W.send({t:'queue',nat:'us'});await W.wait('queued');L.send({t:'queue',nat:'ir'});await W.wait('start');await L.wait('start');L.send({t:'resign'});await W.wait('over');await L.wait('over');}
const bots=[];for(const n of ['Viper','Hawk','Nomad','Kestrel','Blaze'])bots.push(await client(n));
bots[0].send({t:'ccreate',tag:'IRON',name:'Iron Vanguard'});await bots[0].wait('clan');bots[1].send({t:'cjoin',tag:'IRON'});await bots[1].wait('clan');
bots[2].send({t:'ccreate',tag:'DUST',name:'Desert Foxes'});await bots[2].wait('clan');bots[3].send({t:'cjoin',tag:'DUST'});await bots[3].wait('clan');
for(const [w,l] of [[0,2],[0,3],[1,4],[2,4],[0,1],[3,4],[2,1]])await ranked(bots[w],bots[l]);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m21-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
try{
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await sleep(1500);
await E(()=>window.__m4r&&__m4r('mbext'));await sleep(400);
const mb=await E(()=>{const b=document.getElementById('mbext'),r=b.getBoundingClientRect();return {vis:b.offsetParent!==null,bottom:r.bottom,quit:document.getElementById('mquit').getBoundingClientRect().bottom};});
ok(mb.vis&&mb.bottom<720,'Extras entry is on the main menu and on screen');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await sleep(700);ok(await E(()=>document.getElementById('mext').classList.contains('on')&&document.querySelectorAll('#xgrid .mpc').length>=1),'Extras hub opens with feature cards');
await p.click('#xgrid [data-x=mclan]');await sleep(500);ok(await E(()=>!!document.getElementById('csgo')),'not connected: shows the connect form');
await p.fill('#csurl',`ws://127.0.0.1:${port}`);await p.fill('#csname','Shucki');await p.click('#csgo');
await wf(()=>__dbg.cs().season&&document.querySelector('#csb .xbig'),null,10000);await sleep(300);
let t=await E(()=>document.getElementById('csb').innerText);ok(/Season 1/i.test(t)&&/Viper/.test(t)&&/IRON/.test(t)&&/DUST/.test(t),'season ladder and clan ladder render');
await p.fill('#cstag','hq7');await p.fill('#csnm','Black Square');await p.click('#csmk');await wf(()=>__dbg.cs().clan,null,5000);await sleep(400);
t=await E(()=>document.getElementById('csb').innerText);ok(/\[HQ7\] Black Square/.test(t)&&/Leave clan/i.test(t),'founding a clan shows the roster');
await shot('clans-ladder');
// a ranked win for the player, then season rollover
const me=await client('Rookie');me.send({t:'cjoin',tag:'HQ7'});await me.wait('clan');
await E(()=>__dbg.srvTx({t:'season'}));await sleep(500);
await E(()=>__dbg.srvTx({t:'sroll'}));await wf(()=>__dbg.cs().season&&__dbg.cs().season.n===2,null,5000);await sleep(400);
t=await E(()=>document.getElementById('csb').innerText);ok(/2\/30 members/.test(t)&&/Rookie/.test(t)&&/Season 2/i.test(t)&&/IRON/.test(t)&&/🏆/.test(t),'rollover: season 2 begins and the season-1 winner holds the trophy');
await p.fill('#cstag','X').catch(()=>{});
await shot('season-rollover');
// error surface
await E(()=>__dbg.srvTx({t:'cjoin',tag:'IRON'}));await wf(()=>__dbg.cs().err,null,5000);ok(/Leave your current clan/.test(await E(()=>__dbg.cs().err)),'server errors appear in the pane');
}catch(e){ok(false,e.message);}
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();srv.kill();
