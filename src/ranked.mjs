// 7.3 Ranked & Clans (local): Elo ladder, seasons, clans and knockout brackets. Pure logic, no DOM, no network.
// Everything lives in one JSON state object saved under KEY. A "host" is any object with the same API as LocalHost,
// so a future server can serve the identical calls (see HOST_API); 7.3 only ships the local, hot-seat host.
export const KEY='usir.ranked',BASE=1200,SEASON_DAYS=28;
export const expected=(ra,rb)=>1/(1+Math.pow(10,(rb-ra)/400));
// K factor: 40 for the first 30 games, 20 after that, 10 once a player has ever reached 2400 (FIDE style)
export const kOf=p=>p.peak>=2400?10:p.games<30?40:20;
// score is 1 (a wins), .5 (draw) or 0 (b wins); returns the new ratings, rounded, and the deltas
export function rate(a,b,score){const ea=expected(a.elo,b.elo),da=Math.round(kOf(a)*(score-ea)),db=Math.round(kOf(b)*((1-score)-(1-ea)));
 return {a:a.elo+da,b:b.elo+db,da,db};}
const uid=(p,s)=>{let i=1;while(s[p+i])i++;return p+i;};
export function fresh(now=Date.now()){return {v:1,players:{},clans:{},season:{n:1,start:now,end:now+SEASON_DAYS*864e5},archive:[],matches:[],tours:{}};}
export function load(ls){try{const s=JSON.parse(ls.getItem(KEY)||'null');if(s&&s.v===1)return s;}catch(e){}return fresh();}
export function save(ls,s){try{ls.setItem(KEY,JSON.stringify(s));}catch(e){}return s;}
const clean=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,20);
export function addPlayer(s,name,fac='us'){name=clean(name);if(!name)throw new Error('Name required');
 if(Object.values(s.players).some(p=>p.name.toLowerCase()===name.toLowerCase()))throw new Error('Name taken');
 const id=uid('p',s.players);s.players[id]={id,name,fac,elo:BASE,peak:BASE,games:0,w:0,d:0,l:0,clan:null,hist:[BASE]};return id;}
// record one finished game: white a, black b, result 'w'|'b'|'d'
export function record(s,a,b,res,now=Date.now(),meta={}){const A=s.players[a],B=s.players[b];if(!A||!B||a===b)throw new Error('Two different players required');
 const sc=res==='w'?1:res==='d'?.5:0,r=rate(A,B,sc);
 for(const [P,e,x] of [[A,r.a,sc],[B,r.b,1-sc]]){P.elo=e;P.peak=Math.max(P.peak,e);P.games++;P[x===1?'w':x===0?'l':'d']++;P.hist.push(e);if(P.hist.length>60)P.hist.shift();}
 const m={a,b,res,da:r.da,db:r.db,at:now,season:s.season.n,...meta};s.matches.unshift(m);if(s.matches.length>200)s.matches.pop();
 for(const [P,x] of [[A,sc],[B,1-sc]])if(P.clan&&s.clans[P.clan])s.clans[P.clan].pts+=x===1?3:x===.5?1:0;return m;}
export const ladder=s=>Object.values(s.players).sort((x,y)=>y.elo-x.elo||y.w-x.w||x.name.localeCompare(y.name)).map((p,i)=>({...p,rank:i+1}));
export const tierOf=e=>e>=1800?'Marshal':e>=1600?'General':e>=1400?'Colonel':e>=1200?'Major':'Captain';
// ---- clans ----
export function addClan(s,name,tag){name=clean(name);tag=String(tag||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);
 if(!name||tag.length<2)throw new Error('Clan name and a 2-4 letter tag required');if(Object.values(s.clans).some(c=>c.tag===tag))throw new Error('Tag taken');
 const id=uid('c',s.clans);s.clans[id]={id,name,tag,pts:0};return id;}
export function join(s,pid,cid){const p=s.players[pid];if(!p)throw new Error('No such player');if(cid&&!s.clans[cid])throw new Error('No such clan');p.clan=cid||null;}
export const members=(s,cid)=>ladder(s).filter(p=>p.clan===cid);
// clan rating: mean Elo of its best three members, so one star cannot carry a clan
export function clanRating(s,cid){const m=members(s,cid).slice(0,3);return m.length?Math.round(m.reduce((a,p)=>a+p.elo,0)/m.length):0;}
export const clanTable=s=>Object.values(s.clans).map(c=>({...c,rating:clanRating(s,c.id),size:members(s,c.id).length})).sort((a,b)=>b.pts-a.pts||b.rating-a.rating);
// ---- seasons ----
// a season ends after SEASON_DAYS or when ended by hand: standings are archived and ratings soften halfway back to 1200
export function rollover(s,now=Date.now()){const L=ladder(s);s.archive.unshift({n:s.season.n,start:s.season.start,end:now,top:L.slice(0,8).map(p=>({id:p.id,name:p.name,elo:p.elo})),clan:clanTable(s)[0]?.name||null});
 for(const p of Object.values(s.players)){p.elo=Math.round(BASE+(p.elo-BASE)/2);p.hist=[p.elo];}for(const c of Object.values(s.clans))c.pts=0;
 s.season={n:s.season.n+1,start:now,end:now+SEASON_DAYS*864e5};return s.archive[0];}
export function tick(s,now=Date.now()){let n=0;while(now>=s.season.end&&n<12){rollover(s,s.season.end);n++;}return n;}
// ---- knockout brackets ----
// standard seed order so 1 and 2 can only meet in the final: 8 -> 1,8,4,5,2,7,3,6
export function seedOrder(n){let o=[1];while(o.length<n){const m=o.length*2+1;o=o.flatMap(x=>[x,m-x]);}return o;}
export function bracket(s,name,ids,now=Date.now()){ids=[...new Set(ids)].filter(i=>s.players[i]);if(ids.length<2)throw new Error('At least two players');
 const seeded=ids.slice().sort((x,y)=>s.players[y].elo-s.players[x].elo),size=1<<Math.ceil(Math.log2(seeded.length)),ord=seedOrder(size);
 const slots=ord.map(k=>seeded[k-1]||null),rounds=[];let cur=[];for(let i=0;i<size;i+=2)cur.push({a:slots[i],b:slots[i+1],w:null});
 rounds.push(cur);for(let n=size/4;n>=1;n/=2)rounds.push(Array.from({length:n},()=>({a:null,b:null,w:null})));
 const id=uid('t',s.tours),T={id,name:clean(name)||'Tournament',at:now,rounds,champ:null};s.tours[id]=T;settle(T);return id;}
// byes: a slot with one player and no possible opponent advances automatically
function settle(T){for(let r=0;r<T.rounds.length;r++)T.rounds[r].forEach((m,i)=>{
 const feeds=r===0?null:[T.rounds[r-1][2*i],T.rounds[r-1][2*i+1]];const dead=k=>r===0?!m[k]:(feeds[k==='a'?0:1].w===null&&!feeds[k==='a'?0:1].a&&!feeds[k==='a'?0:1].b);
 if(!m.w&&(m.a&&!m.b&&dead('b')||m.b&&!m.a&&dead('a')))adv(T,r,i,m.a||m.b);});}
function adv(T,r,i,w){const m=T.rounds[r][i];m.w=w;if(r+1<T.rounds.length){const n=T.rounds[r+1][i>>1];n[i&1?'b':'a']=w;}else T.champ=w;}
// open games, in order: both sides known, no winner yet
export const pending=T=>T.rounds.flatMap((R,r)=>R.map((m,i)=>({...m,r,i}))).filter(m=>m.a&&m.b&&!m.w);
// report a bracket game. A draw is replayed (knockouts need a winner), so only 'w' or 'b' advance.
export function report(s,tid,r,i,res,now=Date.now()){const T=s.tours[tid],m=T&&T.rounds[r]&&T.rounds[r][i];if(!m||!m.a||!m.b||m.w)throw new Error('No open game there');
 const rec=record(s,m.a,m.b,res,now,{tour:tid});if(res==='d')return {rec,replay:true};adv(T,r,i,res==='w'?m.a:m.b);settle(T);return {rec,champ:T.champ};}
export const roundName=(T,r)=>{const left=T.rounds.length-r;return left===1?'Final':left===2?'Semi-finals':left===3?'Quarter-finals':'Round '+(r+1);};
// ---- host interface ----
// every call takes and returns plain JSON, so the same messages can later go over a socket to a hosted ladder
export const HOST_API=['ladder','clans','season','addPlayer','addClan','join','record','bracket','report','rollover'];
export class LocalHost{constructor(ls){this.ls=ls;this.s=load(ls);tick(this.s);save(ls,this.s);}
 call(op,...a){if(!HOST_API.includes(op))throw new Error('Unknown call '+op);const s=this.s;let r;
  switch(op){case 'ladder':r=ladder(s);break;case 'clans':r=clanTable(s);break;case 'season':r={...s.season,archive:s.archive};break;
   case 'addPlayer':r=addPlayer(s,...a);break;case 'addClan':r=addClan(s,...a);break;case 'join':r=join(s,...a);break;case 'record':r=record(s,...a);break;
   case 'bracket':r=bracket(s,...a);break;case 'report':r=report(s,...a);break;case 'rollover':r=rollover(s,...a);break;}
  save(this.ls,s);return r===undefined?null:JSON.parse(JSON.stringify(r));}}
// placeholder for a hosted ladder; nothing in 7.3 connects anywhere
export class RemoteHost{constructor(url){this.url=url;}call(){throw new Error('Online ranked hosting is not enabled in this build');}}
