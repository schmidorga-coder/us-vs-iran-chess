// Spectators + tournaments. Runs the matchmaking server locally on a spare port with a throwaway data folder and plays games through it.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m);};
const port=18000+Math.floor(Math.random()*1000),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--grace','600','--tgap','300'],{stdio:['ignore','pipe','inherit']});
await new Promise(r=>srv.stdout.once('data',r));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(name,token){return new Promise(res=>{const ws=new WebSocket(`ws://127.0.0.1:${port}/ws`);const c={ws,box:[],name,send:o=>ws.send(JSON.stringify(o)),
  wait:(t,ms=3000)=>new Promise((r,j)=>{const i=c.box.findIndex(m=>m.t===t);if(i>=0)return r(c.box.splice(i,1)[0]);const tm=setTimeout(()=>j(new Error(name+' timeout '+t)),ms);c.w={t,r:m=>{clearTimeout(tm);r(m);}};})};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(c.w&&c.w.t===m.t){const w=c.w;c.w=null;w.r(m);}else c.box.push(m);};ws.onopen=async()=>{c.send({t:'hello',name,token});c.me=await c.wait('welcome');res(c);};});}
try{
const A=await client('Alpha'),B=await client('Bravo'),C=await client('Charlie'),D=await client('Delta'),E=await client('Echo');
// spectating
A.send({t:'create'});const rm=await A.wait('room');B.send({t:'join',code:rm.code});await A.wait('paired');await B.wait('paired');A.send({t:'start',w:'cn',b:'ru'});await B.wait('start');
A.send({t:'mv',o:{from:'e2',to:'e4'}});await B.wait('mv');
const live=await (await fetch(`http://127.0.0.1:${port}/live`)).json();ok(live.length===1&&live[0].code===rm.code&&live[0].w.name==='Alpha'&&live[0].moves===1,'/live lists the running match');
E.send({t:'live'});const lv=await E.wait('live');ok(lv.rows[0].code===rm.code,'live list over the socket');
E.send({t:'watch',code:rm.code});const wt=await E.wait('watching');ok(wt.hist.length===1&&wt.names.b==='Bravo'&&wt.w==='cn'&&/4P3/.test(wt.fen),'watching sends the position, history, names and nations');
ok((await A.wait('spec')).n===1&&(await B.wait('spec')).n===1,'players see the spectator count');
B.send({t:'mv',o:{from:'e7',to:'e5'}});await A.wait('mv');const sm=await E.wait('smv');ok(sm.o.from==='e7'&&/4p3/.test(sm.fen),'spectator receives each move');
E.send({t:'mv',o:{from:'d2',to:'d4'}});ok(/not in a room/.test((await E.wait('err')).m),'spectators cannot move');
E.send({t:'watch',code:'ZZZZZ'});ok(/not live/.test((await E.wait('err')).m),'bad watch code rejected');
A.send({t:'resign'});await B.wait('resign');await A.wait('over');await B.wait('over');const so=await E.wait('sover');ok(so.res===0&&so.why==='resignation','spectator gets the result');
// tournament
A.send({t:'tcreate',name:'Mirage <b>Cup',size:4});let ta=await A.wait('tour');ok(ta.T.name==='Mirage bCup'&&ta.T.state==='lobby'&&/^[A-Z2-9]{5}$/.test(ta.T.code),'tournament created '+ta.T.code);
const code=ta.T.code;B.send({t:'tjoin',code});await B.wait('tour');C.send({t:'tjoin',code:code.toLowerCase()});await C.wait('tour');
E.send({t:'tstart'});ok(/Only the host/.test((await E.wait('err')).m),'only the host can start');
D.send({t:'tjoin',code});
const starts={};for(const X of [A,B,C,D]){const s=await X.wait('start',4000);starts[X.name]=s;}
ok(Object.values(starts).every(s=>s.tour==='Mirage bCup'&&!s.ranked),'a full bracket starts round 1 for all four');
const pairs=new Set(Object.values(starts).map(s=>s.code));ok(pairs.size===2,'two semi-final rooms');
E.send({t:'live'});const lv2=await E.wait('live');ok(lv2.rows.length===2&&lv2.rows.every(r=>r.tour==='Mirage bCup'),'tournament games appear in the live list');
for(const X of [A,B,C,D])X.box=X.box.filter(m=>m.t!=='tour');
// in each semi, Black resigns -> White advances
const wh=[A,B,C,D].filter(X=>starts[X.name].side==='w'),bl=[A,B,C,D].filter(X=>starts[X.name].side==='b');
for(const X of bl)X.send({t:'resign'});for(const X of [A,B,C,D])await X.wait('over');
const fin=[];for(const X of wh){const s=await X.wait('start',8000);fin.push([X,s]);}ok(fin.length===2&&fin[0][1].code===fin[1][1].code,'winners meet in the final');
for(const X of bl){let m;do{m=await X.wait('tour',8000);}while(m.T.rounds.length<2);ok(m.T.rounds[0].some(g=>g.win&&g.win!==X.name),X.name+' sees they are out');}
const [fw]=fin.find(([X,s])=>s.side==='w'),[fb]=fin.find(([X,s])=>s.side==='b');
// final: fool's mate for black
const seq=[[fw,'f2','f3'],[fb,'e7','e5'],[fw,'g2','g4'],[fb,'d8','h4']];for(const [X,f,t] of seq){X.send({t:'mv',o:{from:f,to:t}});await (X===fw?fb:fw).wait('mv');}
await fw.wait('over');const ob=await fb.wait('over');ok(ob.res===0&&ob.tour===code,'final decided by checkmate');
let tt;do{tt=await fb.wait('tour',4000);}while(tt.T.state!=='done');ok(tt.T.champ===fb.name&&tt.T.rounds.length===2,'champion crowned: '+tt.T.champ);
const h=await (await fetch(`http://127.0.0.1:${port}/health`)).json();ok(h.ok&&h.tours===1,'health counts tournaments');
// byes: 3-player bracket of 4
const Z=[await client('Z1'),await client('Z2'),await client('Z3')];Z[0].send({t:'tcreate',size:4});const tz=(await Z[0].wait('tour')).T.code;for(const X of Z.slice(1)){X.send({t:'tjoin',code:tz});await X.wait('tour');}
Z[0].send({t:'tstart'});let bz;do{bz=await Z[0].wait('tour');}while(bz.T.state==='lobby');ok(bz.T.rounds[0].some(g=>g.why==='bye'),'empty seat becomes a bye');
const ss=[];for(const X of Z){try{ss.push([X,await X.wait('start',1500)]);}catch{}}ok(ss.length===2,'only the non-bye pair plays');
}catch(e){ok(false,'crash '+e.message);}
srv.kill();console.log(`${p} passed, ${f} failed`);process.exit(f?1:0);
