// Runs the matchmaking server locally on a spare port with a throwaway data folder and plays games through it.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m);};
const port=18000+Math.floor(Math.random()*1000),data=fs.mkdtempSync(path.join(os.tmpdir(),'usir-'));
const srv=spawn(process.execPath,['server/server.mjs','--port',port,'--data',data,'--grace','600'],{stdio:['ignore','pipe','inherit']});
await new Promise(r=>srv.stdout.once('data',r));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(name,token){return new Promise(res=>{const ws=new WebSocket(`ws://127.0.0.1:${port}/ws`);const c={ws,box:[],name,send:o=>ws.send(JSON.stringify(o)),
  wait:(t,ms=3000)=>new Promise((r,j)=>{const i=c.box.findIndex(m=>m.t===t);if(i>=0)return r(c.box.splice(i,1)[0]);const tm=setTimeout(()=>j(new Error(name+' timeout '+t)),ms);c.w={t,r:m=>{clearTimeout(tm);r(m);}};})};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(c.w&&c.w.t===m.t){const w=c.w;c.w=null;w.r(m);}else c.box.push(m);};ws.onopen=async()=>{c.send({t:'hello',name,token});c.me=await c.wait('welcome');res(c);};});}
try{
const A=await client('Alpha'),B=await client('Bravo<script>');
ok(A.me.elo===1200&&A.me.token&&B.me.name==='Bravoscript','hello gives a 1200 rating, a resume token and a cleaned name');
A.send({t:'create'});const room=await A.wait('room');ok(/^[A-Z2-9]{5}$/.test(room.code),'room code '+room.code);
B.send({t:'join',code:room.code.toLowerCase()});const pa=await A.wait('paired'),pb=await B.wait('paired');ok(pa.opp.name==='Bravoscript'&&pb.role==='join','both sides are paired by room code');
A.send({t:'start',w:'us',b:'ru'});const st=await B.wait('start');ok(st.side==='b'&&st.b==='ru'&&!st.ranked,'host start reaches the guest with nations');
B.send({t:'mv',o:{from:'e7',to:'e5'}});ok((await B.wait('err')).m==='not your turn','moving out of turn is refused');
A.send({t:'mv',o:{from:'e2',to:'e5'}});ok((await A.wait('err')).m==='illegal move','illegal moves are refused');
for(const [c,o,from,to] of [[A,B,'f2','f3'],[B,A,'e7','e5'],[A,B,'g2','g4']]){c.send({t:'mv',o:{from,to}});const m=await o.wait('mv');if(m.o.from!==from)throw new Error('relay');}
ok(true,'moves are relayed to the opponent');B.send({t:'mv',o:{from:'d8',to:'h4'}});const oa=await A.wait('over'),ob=await B.wait('over');
ok(oa.res===0&&oa.why==='checkmate'&&oa.delta===0&&ob.delta===0,'server detects checkmate; casual rooms do not change Elo');
// ranked
A.send({t:'queue',nat:'us'});await A.wait('queued');B.send({t:'queue',nat:'us'});const sa=await A.wait('start'),sb=await B.wait('start');
ok(sa.ranked&&sa.side!==sb.side&&sa.w!==sa.b,'ranked queue pairs two players with opposite colours and different nations');
const W=sa.side==='w'?A:B,L=W===A?B:A;L.send({t:'resign'});await W.wait('resign');const ow=await W.wait('over'),ol=await L.wait('over');
ok(ow.delta===20&&ol.delta===-20&&ow.elo===1220,'resigning a ranked game moves Elo (+20 / -20 between equal new players)');
const lb=await (await fetch(`http://127.0.0.1:${port}/leaderboard`)).json();ok(lb[0].name===W.me.name&&lb[0].w===1&&lb.length===2,'leaderboard ranks the winner first');
W.send({t:'lb'});const l2=await W.wait('lb');ok(l2.rows.length===2&&l2.me.elo===1220,'leaderboard also comes over the socket');
// disconnect + resume
A.send({t:'create'});const r2=await A.wait('room');B.send({t:'join',code:r2.code});await A.wait('paired');await B.wait('paired');A.send({t:'start',w:'cn',b:'ir'});await B.wait('start');
A.send({t:'mv',o:{from:'d2',to:'d4'}});await B.wait('mv');const tok=A.me.token;A.ws.close();ok((await B.wait('away')).grace===600,'opponent is told when you drop');
const A2=await client('Alpha',tok);const rs=await A2.wait('resume');ok(rs.code===r2.code&&rs.side==='w'&&/3P4/.test(rs.fen)&&A2.me.id===A.me.id,'reconnecting with your token resumes the same game');
ok(!!(await B.wait('back')),'opponent is told you are back');
A2.ws.close();await B.wait('away');await sleep(900);ok((await B.wait('resign'))&&(await B.wait('over')).why==='disconnected','staying away past the grace period forfeits');
B.send({t:'join',code:'ZZZZZ'});ok(/No open room/.test((await B.wait('err')).m),'bad codes are rejected');
const h=await (await fetch(`http://127.0.0.1:${port}/health`)).json();ok(h.ok&&h.players===2,'health endpoint');
await sleep(2300);ok(JSON.parse(fs.readFileSync(path.join(data,'players.json'))).hasOwnProperty(A.me.id),'ratings persist to disk');
}catch(e){ok(false,'crash '+e.message);}
srv.kill();for(const c of [])c;console.log(`${p} passed, ${f} failed`);process.exit(f?1:0);
