// M21 clans + seasons. Local server on 127.0.0.1 with a throwaway data folder.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m);};
const port=19000+Math.floor(Math.random()*1000),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-'));
const start=()=>{const s=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--grace','600','--season-test','1'],{stdio:['ignore','pipe','inherit']});return new Promise(r=>s.stdout.once('data',()=>r(s)));};
let srv=await start();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(name,token){return new Promise(res=>{const ws=new WebSocket(`ws://127.0.0.1:${port}/ws`);const c={ws,box:[],name,send:o=>ws.send(JSON.stringify(o)),
  wait:(t,ms=3000)=>new Promise((r,j)=>{const i=c.box.findIndex(m=>m.t===t);if(i>=0)return r(c.box.splice(i,1)[0]);const tm=setTimeout(()=>j(new Error(name+' timeout '+t)),ms);c.w={t,r:m=>{clearTimeout(tm);r(m);}};})};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(c.w&&c.w.t===m.t){const w=c.w;c.w=null;w.r(m);}else c.box.push(m);};ws.onopen=async()=>{c.send({t:'hello',name,token});c.me=await c.wait('welcome');res(c);};});}
async function ranked(W,L){W.send({t:'queue',nat:'us'});await W.wait('queued');L.send({t:'queue',nat:'ir'});const a=await W.wait('start'),b=await L.wait('start');L.send({t:'resign'});await W.wait('over');await L.wait('over');W.box=W.box.filter(m=>m.t!=='resign');}
try{
let A=await client('Alpha'),B=await client('Bravo'),C=await client('Charlie');
A.send({t:'season'});let s=await A.wait('season');ok(s.n===1&&s.end>s.start&&s.rows.length===0&&s.me.pts===0&&s.me.tier===null,'season 1 is open with an empty ladder');
A.send({t:'ccreate',tag:'wo<lf',name:'Wolf Pack'});let c=await A.wait('clan');ok(c.clan.tag==='WOLF'&&c.clan.members[0].owner,'clan created, tag sanitised to WOLF');
B.send({t:'ccreate',tag:'wolf',name:'Other'});ok(/taken/.test((await B.wait('clanerr')).e),'duplicate tag rejected');
B.send({t:'ccreate',tag:'X',name:'Ab'});ok(/2–5/.test((await B.wait('clanerr')).e),'short tag rejected');
B.send({t:'cjoin',tag:'nope'});ok(/No clan/.test((await B.wait('clanerr')).e),'unknown tag rejected');
B.send({t:'cjoin',tag:'wolf'});c=await B.wait('clan');ok(c.clan.members.length===2,'second player joins by tag');
A.send({t:'cjoin',tag:'WOLF'});ok(/Already/.test((await A.wait('clanerr')).e),'cannot join twice');
C.send({t:'ccreate',tag:'RAVN',name:'Raven Wing'});await C.wait('clan');
await ranked(A,C);await ranked(A,C);await ranked(C,B);
A.send({t:'season'});s=await A.wait('season');
ok(s.rows[0].name==='Alpha'&&s.rows[0].w===2&&s.rows[0].pts>40&&s.me.streak===2,'wins award season points with a streak bonus ('+s.rows[0].pts+')');
ok(s.rows.find(r=>r.name==='Bravo').pts===0,'losses cannot go below zero');
const wolf=s.clans.find(x=>x.tag==='WOLF'),rav=s.clans.find(x=>x.tag==='RAVN');ok(wolf.pts===s.rows.find(r=>r.name==='Alpha').pts&&rav.pts>0&&s.clans[0].tag==='WOLF','clan ladder sums member season points');
ok(s.me.tier==='BRONZE'&&s.me.rank===1,'tier and rank reported to the player');
// persistence across restart
srv.kill();await sleep(300);srv=await start();A=await client('Alpha',A.me.token);B=await client('Bravo',B.me.token);
A.send({t:'cget'});c=await A.wait('clan');ok(c.clan&&c.clan.tag==='WOLF'&&c.mine==='WOLF','clan survives a server restart');
A.send({t:'season'});s=await A.wait('season');ok(s.rows[0].name==='Alpha'&&s.rows[0].w===2,'season points survive a restart');
// rollover
A.send({t:'sroll'});const h=(await A.wait('rolled')).h;ok(h.n===1&&h.top[0].name==='Alpha'&&h.clan.tag==='WOLF','season 1 closes with a champion and a winning clan');
A.send({t:'season'});s=await A.wait('season');ok(s.n===2&&s.rows.length===0&&s.me.pts===0,'season 2 starts with points reset');
ok(s.me.rewards.length===1&&s.me.rewards[0].title==='SEASON CHAMPION'&&s.me.rewards[0].tier==='BRONZE','champion title awarded');
ok(s.clans.find(x=>x.tag==='WOLF').trophies===1&&s.hist.length===1,'winning clan gets the trophy; history kept');
B.send({t:'cleave'});ok((await B.wait('clan')).clan===null,'member leaves');A.send({t:'cleave'});await A.wait('clan');A.send({t:'season'});s=await A.wait('season');ok(!s.clans.find(x=>x.tag==='WOLF'),'empty clan is disbanded');
}catch(e){ok(false,e.message);}
srv.kill();console.log(`\n${p} passed, ${f} failed`);process.exit(f?1:0);
