// 12.0 Tactics Pack: pack integrity (legal, unique, themed, licensed) + trainer logic (node, no browser)
import {Chess} from 'chess.js';import fs from 'fs';import PACK from './src/tactics-pack.mjs';import * as T from './src/tacpack.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
const src=fs.readFileSync('src/tactics-pack.mjs','utf8');ok(/CC0/.test(src)&&/database\.lichess\.org/.test(src),'pack header names the Lichess CC0 source');
ok(PACK.length>=200,'at least 200 puzzles: '+PACK.length);ok(new Set(PACK.map(p=>p.id)).size===PACK.length,'ids unique');
const themes=T.THEMES.slice(1).map(t=>t[0]);const cnt={};for(const p of PACK)cnt[p.th]=(cnt[p.th]||0)+1;
ok(PACK.every(p=>themes.includes(p.th)),'every puzzle has a known theme');ok(themes.filter(t=>(cnt[t]||0)>=8).length>=11,'at least 11 themes with 8+ puzzles '+JSON.stringify(cnt));
const rs=PACK.map(p=>p.r).sort((a,b)=>a-b);ok(rs[0]<900&&rs[rs.length-1]>2000,'ratings span beginner to expert: '+rs[0]+'..'+rs[rs.length-1]);
let bad=[];for(const p of PACK){try{const g=new Chess(p.fen);const ms=T.moves(p);for(const u of ms)g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
 if(['mate2','mate3','backrank'].includes(p.th)){if(!g.isCheckmate())bad.push(p.id+' no mate');}}catch(e){bad.push(p.id+' '+e.message.slice(0,40));}}
ok(!bad.length,'every line is legal and mate themes end in mate '+bad.slice(0,5).join('; '));
ok(PACK.every(p=>T.moves(p).length%2===0),'setup move + player/opponent pairs (even length)');
// trainer logic
const m={};const ls={getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v};const s=T.load(ls);ok(s.r===1000&&s.n===0,'puzzle rating starts at 1000');
const p0=T.pick(PACK,s,'fork',()=>.5);ok(p0&&p0.th==='fork'&&Math.abs(p0.r-1000)<400,'pick finds a fork near your rating: '+p0.r);
{const g=new Chess(p0.fen);const ms=T.moves(p0);g.move({from:ms[0].slice(0,2),to:ms[0].slice(2,4),promotion:ms[0][4]});ok(T.playerSide(p0)===g.turn(),'player side is the side to move after the setup move');
 ok(T.check(g,p0,1,ms[1])===(ms.length===2?'win':'ok'),'solution move accepted');const wrong=g.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')).find(u=>u!==ms[1]);ok(T.check(g,p0,1,wrong)==='wrong'||ms.length===2,'other move rejected');}
{const mp=PACK.find(p=>p.th==='mate2');const g=new Chess(mp.fen);const ms=T.moves(mp);for(let i=0;i<ms.length-1;i++)g.move({from:ms[i].slice(0,2),to:ms[i].slice(2,4),promotion:ms[i][4]});
 const mates=g.moves({verbose:true}).filter(x=>{g.move(x);const r=g.isCheckmate();g.undo();return r;}).map(x=>x.from+x.to+(x.promotion||''));ok(mates.every(u=>T.check(g,mp,ms.length-1,u)==='win'),'any mate is accepted on the final move ('+mates.length+')');}
const r1=T.record(s,{id:'x',r:1000,th:'fork'},true);ok(r1.delta>0&&s.streak===1&&s.th.fork.ok===1,'solving raises rating '+r1.delta);
const r2=T.record(s,{id:'y',r:1000,th:'pin'},false);ok(r2.delta<0&&s.streak===0,'failing lowers it and breaks the streak '+r2.delta);
const r3=T.record(s,{id:'z',r:1000,th:'pin'},true,true);ok(s.streak===0&&s.ok===1,'hinted solve counts half and keeps no streak');
T.save(ls,s);ok(T.load(ls).n===3,'saved and loaded');
const p1=T.pick(PACK,{...s,seen:{[p0.id]:{at:s.n}}},'fork',()=>.5);ok(p1.id!==p0.id,'a just-seen puzzle is not repeated');
console.log(fail?`FAILED ${fail}`:'ALL PASS');process.exit(fail?1:0);
