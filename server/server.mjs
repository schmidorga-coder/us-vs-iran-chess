// US vs IRAN Chess · matchmaking + relay server. Node 18+, one dependency (chess.js) for authoritative move checks.
// Start: node server/server.mjs [--port 8787] [--data ./server/data]   ·   Health: GET /health   ·   Leaderboard: GET /leaderboard
import http from 'node:http';import crypto from 'node:crypto';import fs from 'node:fs';import path from 'node:path';import {Chess} from 'chess.js';
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:process.env[k.toUpperCase()]||d;};
const PORT=+arg('port',8787),DATA=arg('data',path.join(path.dirname(new URL(import.meta.url).pathname),'data')),GRACE=+arg('grace',30000);
fs.mkdirSync(DATA,{recursive:true});const DB=path.join(DATA,'players.json');
let P={};try{P=JSON.parse(fs.readFileSync(DB,'utf8'));}catch{}
let dirty=false;const flush=()=>{if(!dirty)return;dirty=false;const t=DB+'.tmp';fs.writeFileSync(t,JSON.stringify(P));fs.renameSync(t,DB);};setInterval(flush,2000).unref();
export const K=g=>g<10?40:24;
function rate(pa,pb,s){const ea=1/(1+10**((pb.elo-pa.elo)/400));const da=Math.round(K(pa.games)*(s-ea)),db=Math.round(K(pb.games)*((1-s)-(1-ea)));
 pa.elo+=da;pb.elo+=db;pa.games++;pb.games++;if(s===1){pa.w++;pb.l++;}else if(s===0){pa.l++;pb.w++;}else{pa.d++;pb.d++;}dirty=true;return [da,db];}
const board=(n=20)=>Object.values(P).filter(p=>p.games>0).sort((a,b)=>b.elo-a.elo||b.games-a.games).slice(0,n).map((p,i)=>({rank:i+1,name:p.name,elo:p.elo,games:p.games,w:p.w,d:p.d,l:p.l}));
const clean=s=>String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,18)||'Commander';
const NAT=['us','ir','ru','cn','il','uk','kp','fr','tr','in','sa'];const code=()=>{let c;do c=Array.from(crypto.randomBytes(5),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');while(rooms.has(c));return c;};
const rooms=new Map(),queue=[],tours=new Map();const tokens=new Map(Object.values(P).map(p=>[p.token,p.id]));
// ---- minimal RFC 6455 WebSocket (text frames, ping/pong, close) ----
function frame(s){const b=Buffer.from(s);const n=b.length;const h=n<126?Buffer.from([0x81,n]):n<65536?Buffer.from([0x81,126,n>>8,n&255]):Buffer.concat([Buffer.from([0x81,127]),Buffer.alloc(4),Buffer.from([n>>>24,(n>>16)&255,(n>>8)&255,n&255])]);return Buffer.concat([h,b]);}
function wsAccept(req,sock){const key=req.headers['sec-websocket-key'];if(!key){sock.destroy();return;}
 const acc=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${acc}\r\n\r\n`);sock.setNoDelay(true);
 const c={sock,send:o=>{try{sock.write(frame(JSON.stringify(o)));}catch{}},alive:true};CONNS.add(c);let buf=Buffer.alloc(0);
 sock.on('data',d=>{buf=Buffer.concat([buf,d]);if(buf.length>1<<20){sock.destroy();return;}
  for(;;){if(buf.length<2)return;const op=buf[0]&15,m=buf[1]&128;let n=buf[1]&127,o=2;if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4;}else if(n===127){if(buf.length<10)return;n=Number(buf.readBigUInt64BE(2));o=10;}
   if(!m){sock.destroy();return;}if(buf.length<o+4+n)return;const k=buf.subarray(o,o+4),p=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=k[i&3];buf=buf.subarray(o+4+n);
   if(op===8){sock.end(Buffer.from([0x88,0]));return;}if(op===9){sock.write(Buffer.concat([Buffer.from([0x8a,p.length]),p]));continue;}if(op===10){c.alive=true;continue;}
   if(op===1){const t=Date.now();if(!c.rw||t-c.rw>1000){c.rw=t;c.rn=0;}if(++c.rn>RATE){sock.destroy();return;}let msg;try{msg=JSON.parse(p.toString());}catch{continue;}try{on(c,msg);}catch(e){c.send({t:'err',m:String(e.message||e)});}}}});
 sock.on('close',()=>gone(c));sock.on('error',()=>{});}
// ---- game logic ----
function on(c,m){
 if(m.t==='hello'){let id=tokens.get(m.token);if(!id||!P[id]){id=crypto.randomUUID();const token=crypto.randomBytes(18).toString('base64url');P[id]={id,token,name:clean(m.name),elo:1200,games:0,w:0,d:0,l:0};tokens.set(token,id);}
  const p=P[id];if(m.name)p.name=clean(m.name);dirty=true;c.id=id;
  for(const r of rooms.values())for(const s of ['w','b'])if(r.pid[s]===id&&r.left===s){r.c[s]=c;c.room=r;r.left=null;clearTimeout(r.grace);other(r,s)?.send({t:'back'});c.send({t:'resume',code:r.code,side:s,fen:r.g.fen(),w:r.nat.w,b:r.nat.b,ranked:r.ranked});}
  c.send({t:'welcome',id,name:p.name,elo:p.elo,games:p.games,token:p.token});return;}
 if(!c.id)throw new Error('say hello first');const me=P[c.id];
 if(clanMsg(c,me,m))return;
 if(wwMsg(c,me,m))return;
 if(m.t==='lb'){c.send({t:'lb',rows:board(+m.n||20),me:{elo:me.elo,games:me.games}});return;}
 if(m.t==='create'){leave(c);const r=mk(false);r.c.w=c;r.pid.w=c.id;c.room=r;c.send({t:'room',code:r.code});return;}
 if(m.t==='join'){const r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r||r.c.b||r.ranked)throw new Error('No open room with that code.');if(r.pid.w===c.id)throw new Error('That is your own room.');leave(c);
  r.c.b=c;r.pid.b=c.id;c.room=r;r.c.w.send({t:'paired',code:r.code,role:'host',opp:pub(c.id)});c.send({t:'paired',code:r.code,role:'join',opp:pub(r.pid.w)});return;}
 if(m.t==='queue'){leave(c);c.nat=NAT.includes(m.nat)?m.nat:'us';c.qt=Date.now();queue.push(c);c.send({t:'queued',size:queue.length});match();return;}
 if(m.t==='cancel'){leave(c);c.send({t:'cancelled'});return;}
 if(m.t==='live'){c.send({t:'live',rows:liveRows()});return;}
 if(m.t==='watch'){const r=rooms.get(String(m.code||'').toUpperCase().trim());if(!r||!r.started||r.done)throw new Error('That match is not live.');unwatch(c);if(c.room&&!r.spec.has(c))throw new Error('Leave your own match first.');
  r.spec.add(c);c.watch=r;c.send({t:'watching',code:r.code,fen:r.g.fen(),hist:r.g.history({verbose:true}).map(x=>({from:x.from,to:x.to,promotion:x.promotion})),w:r.nat.w,b:r.nat.b,names:{w:P[r.pid.w]?.name,b:P[r.pid.b]?.name},elo:{w:P[r.pid.w]?.elo,b:P[r.pid.b]?.elo},ranked:r.ranked,tour:r.tour?tours.get(r.tour.code)?.name:null});specN(r);return;}
 if(m.t==='unwatch'){unwatch(c);c.send({t:'unwatched'});return;}
 if(m.t==='tcreate'){const size=[4,8].includes(+m.size)?+m.size:4;const T={code:code(),name:clean(m.name||me.name+' Cup').slice(0,24),host:c.id,size,players:[c.id],rounds:[],state:'lobby',champ:null,t:Date.now()};
  tours.set(T.code,T);c.tour=T.code;tourCast(T);return;}
 if(m.t==='tjoin'){const T=tours.get(String(m.code||'').toUpperCase().trim());if(!T||T.state!=='lobby')throw new Error('No open tournament with that code.');
  if(!T.players.includes(c.id)){if(T.players.length>=T.size)throw new Error('That tournament is full.');T.players.push(c.id);}c.tour=T.code;tourCast(T);if(T.players.length===T.size)tourStart(T);return;}
 if(m.t==='tstart'){const T=tours.get(c.tour);if(!T||T.host!==c.id||T.state!=='lobby')throw new Error('Only the host can start the tournament.');if(T.players.length<2)throw new Error('You need at least two commanders.');tourStart(T);return;}
 if(m.t==='tleave'){const T=tours.get(c.tour);c.tour=null;if(T&&T.state==='lobby'){T.players=T.players.filter(x=>x!==c.id);if(!T.players.length||T.host===c.id){for(const x of conns(T))x.send({t:'tour',T:null,m:'The host closed the tournament.'});tours.delete(T.code);}else tourCast(T);}c.send({t:'tour',T:null});return;}
 if(m.t==='tget'){const T=tours.get(String(m.code||c.tour||'').toUpperCase());c.send({t:'tour',T:T?tpub(T):null});return;}
 const r=c.room;if(!r)throw new Error('not in a room');const s=r.c.w===c?'w':'b',o=other(r,s);
 if(m.t==='start'){if(s!=='w'||r.started)return;r.nat={w:NAT.includes(m.w)?m.w:'us',b:NAT.includes(m.b)?m.b:'ir'};r.started=true;o?.send({t:'start',w:r.nat.w,b:r.nat.b,side:'b',ranked:false,code:r.code});return;}
 if(m.t==='mv'){if(!r.started||r.done)return;if(r.g.turn()!==s){c.send({t:'err',m:'not your turn'});return;}let mv;try{mv=r.g.move(m.o);}catch{c.send({t:'err',m:'illegal move'});return;}
  o?.send({t:'mv',o:{from:mv.from,to:mv.to,promotion:mv.promotion}});for(const x of r.spec)x.send({t:'smv',o:{from:mv.from,to:mv.to,promotion:mv.promotion},fen:r.g.fen()});
  if(r.g.isGameOver()){const res=r.g.isCheckmate()?(s==='w'?1:0):.5;over(r,res,r.g.isCheckmate()?'checkmate':r.g.isStalemate()?'stalemate':r.g.isThreefoldRepetition()?'repetition':r.g.isInsufficientMaterial()?'material':'fifty moves');}return;}
 if(m.t==='resign'){if(!r.started||r.done)return;o?.send({t:'resign'});over(r,s==='w'?0:1,'resignation');return;}
 if(m.t==='chat'){o?.send({t:'chat',m:String(m.m||'').slice(0,140)});return;}}
const conns=T=>[...CONNS].filter(x=>x.id&&T.players.includes(x.id));const CONNS=new Set();
const pub=id=>({name:P[id].name,elo:P[id].elo,games:P[id].games});
const other=(r,s)=>r.c[s==='w'?'b':'w'];
function mk(ranked){const r={code:code(),ranked,spec:new Set(),tour:null,c:{},pid:{},g:new Chess(),nat:{w:'us',b:'ir'},started:false,done:false,left:null,t:Date.now()};rooms.set(r.code,r);return r;}
function match(){queue.sort((a,b)=>a.qt-b.qt);for(let i=0;i<queue.length;i++)for(let j=i+1;j<queue.length;j++){const a=queue[i],b=queue[j];if(a.id===b.id)continue;
  const wait=(Date.now()-Math.min(a.qt,b.qt))/1000,win=100+wait*20;if(Math.abs(P[a.id].elo-P[b.id].elo)>win)continue;
  queue.splice(j,1);queue.splice(i,1);const [w,bl]=Math.random()<.5?[a,b]:[b,a];const r=mk(true);r.c={w,b:bl};r.pid={w:w.id,b:bl.id};w.room=bl.room=r;
  let nw=w.nat,nb=bl.nat;if(nb===nw)nb=({us:'ir',ir:'us',ru:'cn',cn:'ru',il:'kp',kp:'il',uk:'ru',fr:'tr',tr:'fr',in:'sa',sa:'in'})[nw]||NAT.find(n=>n!==nw);r.nat={w:nw,b:nb};r.started=true;
  w.send({t:'start',w:nw,b:nb,side:'w',ranked:true,code:r.code,opp:pub(bl.id)});bl.send({t:'start',w:nw,b:nb,side:'b',ranked:true,code:r.code,opp:pub(w.id)});return match();}}
setInterval(match,2000).unref();
function over(r,res,why){if(r.done)return;r.done=true;let d=null;if(r.ranked){const [a,b]=rate(P[r.pid.w],P[r.pid.b],res);d={w:a,b};seasonResult(r.pid.w,r.pid.b,res);}
 for(const s of ['w','b'])r.c[s]?.send({t:'over',res,why,ranked:r.ranked,delta:d?d[s]:0,elo:P[r.pid[s]]?.elo,tour:r.tour?r.tour.code:null});for(const s of ['w','b'])if(r.c[s]&&r.c[s].room===r)r.c[s].room=null;
 for(const x of r.spec)x.send({t:'sover',res,why,code:r.code});setTimeout(()=>{for(const x of r.spec)if(x.watch===r)x.watch=null;rooms.delete(r.code);},5000);
 if(r.tour)tourResult(r,res);}
// ---- spectators ----
function liveRows(){return [...rooms.values()].filter(r=>r.started&&!r.done).map(r=>({code:r.code,w:{name:P[r.pid.w]?.name,elo:P[r.pid.w]?.elo,nat:r.nat.w},b:{name:P[r.pid.b]?.name,elo:P[r.pid.b]?.elo,nat:r.nat.b},moves:r.g.history().length,ranked:r.ranked,tour:r.tour?tours.get(r.tour.code)?.name||null:null,spec:r.spec.size})).sort((a,b)=>b.spec-a.spec||b.moves-a.moves).slice(0,30);}
function specN(r){for(const s of ['w','b'])r.c[s]?.send({t:'spec',n:r.spec.size});for(const x of r.spec)x.send({t:'spec',n:r.spec.size});}
function unwatch(c){const r=c.watch;if(!r)return;r.spec.delete(c);c.watch=null;specN(r);}
// ---- single-elimination tournaments: 4 or 8 commanders, byes for empty seats, draws go to the higher seed (Black on a tie of seeds) ----
const tpub=T=>({code:T.code,name:T.name,size:T.size,host:P[T.host]?.name,state:T.state,champ:T.champ?P[T.champ]?.name:null,players:T.players.map(id=>({name:P[id]?.name,elo:P[id]?.elo})),
 rounds:T.rounds.map(rd=>rd.map(g=>({a:g.a?P[g.a]?.name:null,b:g.b?P[g.b]?.name:null,win:g.win?P[g.win]?.name:null,code:g.room||null,why:g.why||null})))});
function tourCast(T){const o=tpub(T);for(const x of conns(T))x.send({t:'tour',T:o});}
export function seedPairs(ids,size){const s=ids.slice(0,size);while(s.length<size)s.push(null);const out=[];for(let i=0;i<size/2;i++)out.push([s[i],s[size-1-i]]);return out;}
function tourStart(T){T.state='live';T.players.sort((a,b)=>(P[b]?.elo||0)-(P[a]?.elo||0));T.rounds=[seedPairs(T.players,T.size).map(([a,b])=>({a,b,win:null,room:null}))];tourRound(T);}
function tourRound(T){const rd=T.rounds[T.rounds.length-1];
 for(const g of rd){if(g.win)continue;if(!g.a||!g.b){g.win=g.a||g.b;g.why='bye';continue;}
  const ca=[...CONNS].find(x=>x.id===g.a&&!x.room),cb=[...CONNS].find(x=>x.id===g.b&&!x.room);
  if(!ca||!cb){g.win=ca?g.a:cb?g.b:g.a;g.why='no-show';continue;}
  unwatch(ca);unwatch(cb);const r=mk(false);r.tour={code:T.code,g};const [w,bl]=rd.indexOf(g)%2?[cb,ca]:[ca,cb];r.c={w,b:bl};r.pid={w:w.id,b:bl.id};w.room=bl.room=r;g.room=r.code;r.nat={w:'us',b:'ir'};r.started=true;
  const nw=NAT[(T.rounds.length+rd.indexOf(g))%4],nb=NAT[(T.rounds.length+rd.indexOf(g)+1)%4];r.nat={w:nw,b:nb};
  w.send({t:'start',w:nw,b:nb,side:'w',ranked:false,code:r.code,opp:pub(bl.id),tour:T.name});bl.send({t:'start',w:nw,b:nb,side:'b',ranked:false,code:r.code,opp:pub(w.id),tour:T.name});}
 tourAdvance(T);}
function tourAdvance(T){const rd=T.rounds[T.rounds.length-1];tourCast(T);if(rd.some(g=>!g.win))return;
 if(rd.length===1){T.state='done';T.champ=rd[0].win;tourCast(T);setTimeout(()=>tours.delete(T.code),10*60000).unref?.();return;}
 const nx=[];for(let i=0;i<rd.length;i+=2)nx.push({a:rd[i].win,b:rd[i+1].win,win:null,room:null});T.rounds.push(nx);setTimeout(()=>tourRound(T),+arg('tgap',4000));}
function tourResult(r,res){const T=tours.get(r.tour.code);if(!T)return;const g=r.tour.g;
 const seed=id=>T.players.indexOf(id);g.win=res===1?r.pid.w:res===0?r.pid.b:(seed(r.pid.w)<seed(r.pid.b)?r.pid.w:r.pid.b);g.why=res===.5?'draw · higher seed':null;tourAdvance(T);}
function leave(c){unwatch(c);const q=queue.indexOf(c);if(q>=0)queue.splice(q,1);const r=c.room;if(!r)return;c.room=null;const s=r.c.w===c?'w':'b';
 if(r.started&&!r.done){other(r,s)?.send({t:'resign'});over(r,s==='w'?0:1,'left the match');}else{other(r,s)?.send({t:'left'});rooms.delete(r.code);}}
function gone(c){CONNS.delete(c);if(c.war){const R=wars.get(c.war);const p=R?.pl.find(p=>p.c===c);if(p){if(R.started){p.c=null;wcast(R);}else wout(c);}}unwatch(c);const T=tours.get(c.tour);if(T&&T.state==='lobby'&&!T.players.some(id=>id!==c.id&&[...CONNS].some(x=>x.id===id))&&T.players.length<=1)tours.delete(T.code);const q=queue.indexOf(c);if(q>=0)queue.splice(q,1);const r=c.room;if(!r)return;const s=r.c.w===c?'w':'b';
 if(r.started&&!r.done){r.left=s;r.c[s]=null;other(r,s)?.send({t:'away',grace:GRACE});r.grace=setTimeout(()=>{if(r.left===s){other(r,s)?.send({t:'resign'});over(r,s==='w'?0:1,'disconnected');}},GRACE);}
 else{other(r,s)?.send({t:'left'});rooms.delete(r.code);}}
const srv=http.createServer((req,res)=>{const h={'access-control-allow-origin':'*','content-type':'application/json'};
 if(req.url==='/health'){res.writeHead(200,h);res.end(JSON.stringify({ok:true,rooms:rooms.size,tours:tours.size,queue:queue.length,players:Object.keys(P).length}));return;}
 if(req.url==='/live'){res.writeHead(200,h);res.end(JSON.stringify(liveRows()));return;}
 if(req.url.startsWith('/leaderboard')){res.writeHead(200,h);res.end(JSON.stringify(board(50)));return;}
 res.writeHead(404,h);res.end('{"error":"not found"}');});
const MAXIP=+arg('maxip',20),ORIGINS=String(arg('origins','')).split(',').map(x=>x.trim()).filter(Boolean),RATE=+arg('rate',40),PERIP=new Map();
const ipOf=req=>(arg('trustproxy','')?String(req.headers['x-forwarded-for']||'').split(',')[0].trim():'')||req.socket.remoteAddress||'?';
srv.on('upgrade',(req,sock)=>{if(!req.url.startsWith('/ws')){sock.destroy();return;}const o=req.headers.origin;if(ORIGINS.length&&o&&o!=='null'&&!ORIGINS.includes(o)){sock.end('HTTP/1.1 403 Forbidden\r\n\r\n');return;}
 const ip=ipOf(req),n=PERIP.get(ip)||0;if(n>=MAXIP){sock.end('HTTP/1.1 429 Too Many Requests\r\n\r\n');return;}PERIP.set(ip,n+1);sock.on('close',()=>{const k=(PERIP.get(ip)||1)-1;k?PERIP.set(ip,k):PERIP.delete(ip);});
 wsAccept(req,sock);});
srv.listen(PORT,arg('host','127.0.0.1'),()=>console.log(`usir server on ${arg('host','127.0.0.1')}:${PORT} · data ${DATA}`));
process.on('SIGINT',()=>{flush();process.exit(0);});process.on('SIGTERM',()=>{flush();process.exit(0);});

// ---- clans + seasons (M21): local-only; data lives next to players.json ----
const MDB=path.join(DATA,'meta.json'),SEASON_MS=+arg('season-days',28)*864e5,TEST=!!arg('season-test','');
let M={clans:{},season:null};try{M=Object.assign(M,JSON.parse(fs.readFileSync(MDB,'utf8')));}catch{}
let mdirty=false;const mflush=()=>{if(!mdirty)return;mdirty=false;const t=MDB+'.tmp';fs.writeFileSync(t,JSON.stringify(M));fs.renameSync(t,MDB);};setInterval(mflush,2000).unref();process.on('exit',()=>{flush();mflush();});
export const TIERS=[['COMMANDER',400],['PLATINUM',250],['GOLD',150],['SILVER',75],['BRONZE',1]];
export const tierOf=pts=>(TIERS.find(([,m])=>pts>=m)||[null])[0];
const newSeason=(n)=>({n,start:Date.now(),end:Date.now()+SEASON_MS,sp:{}});
if(!M.season)M.season=newSeason(1),mdirty=true;
const spOf=id=>M.season.sp[id]||(M.season.sp[id]={pts:0,w:0,d:0,l:0,streak:0});
function seasonResult(a,b,res){rollCheck();const A=spOf(a),B=spOf(b);const ea=1/(1+10**(((P[b]?.elo||1200)-(P[a]?.elo||1200))/400));
 const win=(x,opp,e)=>{x.w++;x.streak++;x.pts+=Math.round(20+15*(1-e))+Math.min(4,x.streak-1)*3;},loss=x=>{x.l++;x.streak=0;x.pts=Math.max(0,x.pts-8);};
 if(res===1){win(A,B,ea);loss(B);}else if(res===0){win(B,A,1-ea);loss(A);}else{A.d++;B.d++;A.pts+=5;B.pts+=5;A.streak=B.streak=0;}mdirty=true;}
function seasonRows(n=50){return Object.entries(M.season.sp).filter(([id,s])=>P[id]&&s.w+s.d+s.l).sort((x,y)=>y[1].pts-x[1].pts||y[1].w-x[1].w).slice(0,n).map(([id,s],i)=>({rank:i+1,name:P[id].name,clan:P[id].clan||null,pts:s.pts,w:s.w,d:s.d,l:s.l,tier:tierOf(s.pts)}));}
function clanRows(){const t={};for(const [id,s] of Object.entries(M.season.sp)){const c=P[id]?.clan;if(c&&M.clans[c])t[c]=(t[c]||0)+s.pts;}
 return Object.values(M.clans).map(c=>({tag:c.tag,name:c.name,members:c.members.length,pts:t[c.tag]||0,trophies:(c.trophies||[]).length})).sort((a,b)=>b.pts-a.pts||b.members-a.members).map((c,i)=>({rank:i+1,...c}));}
export function rollSeason(){const S=M.season,rows=seasonRows(1e6),cl=clanRows();
 for(const r of rows){const id=Object.keys(P).find(k=>P[k].name===r.name&&M.season.sp[k]);if(!id)continue;const p=P[id];p.rewards=p.rewards||[];
  const title=r.rank===1?'SEASON CHAMPION':r.rank<=3?'TOP 3':r.rank<=10?'TOP 10':null;p.rewards.push({season:S.n,tier:r.tier,rank:r.rank,pts:r.pts,title,skin:r.tier==='COMMANDER'||r.tier==='PLATINUM'?'gold-trim':r.tier==='GOLD'?'silver-trim':null});dirty=true;}
 if(cl[0]&&cl[0].pts>0){const c=M.clans[cl[0].tag];(c.trophies=c.trophies||[]).push({season:S.n,pts:cl[0].pts});}
 (M.hist=M.hist||[]).push({n:S.n,end:Date.now(),top:rows.slice(0,3),clan:cl[0]||null});M.season=newSeason(S.n+1);mdirty=true;return M.hist[M.hist.length-1];}
function rollCheck(){if(Date.now()>=M.season.end)rollSeason();}
setInterval(rollCheck,60000).unref();
const cleanTag=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),cleanName=t=>String(t||'').replace(/[^\w \-'.]/g,'').trim().slice(0,24);
function seasonInfo(id){rollCheck();const me=M.season.sp[id]||{pts:0,w:0,d:0,l:0,streak:0},rows=seasonRows();return {t:'season',n:M.season.n,start:M.season.start,end:M.season.end,rows,clans:clanRows(),me:{...me,tier:tierOf(me.pts),rank:(seasonRows(1e6).findIndex(r=>r.name===P[id].name)+1)||null,clan:P[id].clan||null,rewards:P[id].rewards||[]},myclan:P[id].clan&&M.clans[P[id].clan]?clanPub(P[id].clan):null,tiers:TIERS,hist:(M.hist||[]).slice(-5)};}
function clanMsg(c,me,m){const id=c.id,err=e=>{c.send({t:'clanerr',e});return true;};
 if(m.t==='season'){c.send(seasonInfo(id));return true;}
 if(m.t==='ccreate'){const tag=cleanTag(m.tag),name=cleanName(m.name);if(tag.length<2)return err('Tag needs 2–5 letters or digits');if(name.length<3)return err('Name needs at least 3 characters');if(M.clans[tag])return err('That tag is taken');if(me.clan)return err('Leave your current clan first');
  M.clans[tag]={tag,name,owner:id,members:[id],created:Date.now(),trophies:[]};me.clan=tag;dirty=mdirty=true;c.send({t:'clan',clan:clanPub(tag)});return true;}
 if(m.t==='cjoin'){const tag=cleanTag(m.tag),C=M.clans[tag];if(!C)return err('No clan with that tag');if(me.clan===tag)return err('Already a member');if(me.clan)return err('Leave your current clan first');if(C.members.length>=30)return err('Clan is full (30)');
  C.members.push(id);me.clan=tag;dirty=mdirty=true;c.send({t:'clan',clan:clanPub(tag)});return true;}
 if(m.t==='cleave'){const C=M.clans[me.clan];if(!C)return err('You are not in a clan');C.members=C.members.filter(x=>x!==id);delete me.clan;if(!C.members.length)delete M.clans[C.tag];else if(C.owner===id)C.owner=C.members[0];dirty=mdirty=true;c.send({t:'clan',clan:null});return true;}
 if(m.t==='cget'){const tag=cleanTag(m.tag||me.clan);c.send({t:'clan',clan:M.clans[tag]?clanPub(tag):null,mine:me.clan||null});return true;}
 if(m.t==='sroll'&&TEST){const h=rollSeason();c.send({t:'rolled',h});return true;}
 return false;}
function clanPub(tag){const C=M.clans[tag];return {tag:C.tag,name:C.name,owner:P[C.owner]?.name,trophies:C.trophies||[],members:C.members.filter(x=>P[x]).map(x=>({name:P[x].name,elo:P[x].elo,pts:M.season.sp[x]?.pts||0,owner:x===C.owner})).sort((a,b)=>b.pts-a.pts)};}

// M33 · online World War: hot-seat over the network. Server owns membership and turn order; clients run battles locally.
const wars=new Map();const WNAT=['us','ir','ru','cn','uk','il','de','fr','tr','in','sa'];
function wpub(R){return {t:'wroom',code:R.code,started:R.started,host:P[R.host]?.name,hid:R.host,players:R.pl.map(p=>({name:P[p.id]?.name,nat:p.nat,on:!!p.c})),cur:R.cur,order:R.pl.map(p=>p.nat)};}
function wcast(R,x){for(const p of R.pl)p.c?.send(x||wpub(R));}
function wout(c){const R=wars.get(c.war);c.war=null;if(!R)return;const p=R.pl.find(p=>p.c===c);if(!p)return;if(R.started){p.c=null;wcast(R);}else{R.pl=R.pl.filter(x=>x!==p);if(!R.pl.length||R.host===p.id)wars.delete(R.code),wcast(R,{t:'wclosed'});else wcast(R);}}
function wwMsg(c,me,m){if(!/^w[a-z]+$/.test(m.t)||!['wcreate','wjoin','wstart','wend','wleave','wsync'].includes(m.t))return false;
 const err=e=>{c.send({t:'werr',e});return true;};
 if(m.t==='wcreate'){wout(c);const nat=WNAT.includes(m.nat)?m.nat:'us';const R={code:code(),host:c.id,pl:[{id:c.id,nat,c}],started:false,cur:0,state:null,seq:0};wars.set(R.code,R);c.war=R.code;wcast(R);return true;}
 const R=wars.get(String(m.code||c.war||'').toUpperCase().trim());
 if(m.t==='wjoin'){if(!R)return err('No World War with that code.');const back=R.pl.find(p=>p.id===c.id);
  if(back){back.c=c;c.war=R.code;wcast(R);if(R.started)c.send({t:'wstate',state:R.state,cur:R.cur,seq:R.seq});return true;}
  if(R.started)return err('That war has already begun.');if(R.pl.length>=4)return err('That war is full (4 players).');
  if(!WNAT.includes(m.nat)||R.pl.some(p=>p.nat===m.nat))return err('Pick a nation nobody else has.');
  wout(c);R.pl.push({id:c.id,nat:m.nat,c});c.war=R.code;wcast(R);return true;}
 if(!R||!R.pl.some(p=>p.c===c))return err('You are not in a World War.');
 if(m.t==='wleave'){wout(c);c.send({t:'wclosed'});return true;}
 if(m.t==='wsync'){c.send({t:'wstate',state:R.state,cur:R.cur,seq:R.seq});return true;}
 if(m.t==='wstart'){if(R.host!==c.id||R.started)return err('Only the host can start.');if(R.pl.length<2)return err('Need at least two commanders.');
  const st=m.state;if(!st||typeof st!=='object'||JSON.stringify(st).length>400000)return err('Bad world state.');
  R.started=true;R.state=st;R.cur=0;R.seq=1;wcast(R);wcast(R,{t:'wstate',state:R.state,cur:R.cur,seq:R.seq});return true;}
 if(m.t==='wend'){if(!R.started)return err('Not started.');const p=R.pl[R.cur];if(p.c!==c)return err('Not your turn.');
  const st=m.state;if(!st||typeof st!=='object'||JSON.stringify(st).length>400000)return err('Bad world state.');
  R.state=st;R.seq++;let n=0;do{R.cur=(R.cur+1)%R.pl.length;n++;}while(n<R.pl.length&&R.state.out?.includes(R.pl[R.cur].nat));
  wcast(R,{t:'wstate',state:R.state,cur:R.cur,seq:R.seq});return true;}
 return false;}
