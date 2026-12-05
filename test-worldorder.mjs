// 10.0 World Order: grand campaign start, era gating, goals, calendar, save, reaching era 2 and the end
import * as W from './src/world.mjs';import * as WO from './src/worldorder.mjs';import * as LT from './src/linked.mjs';import * as DP from './src/diplo.mjs';import * as LV from './src/living.mjs';
let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m);};
const w=W.ensure(W.newWorld('us',11));WO.start(w);
ok(w.wo.era===0&&w.wo.year===1945&&WO.ERAS.length===6&&WO.ERAS[5].y===2050,'campaign starts in 1945, six eras to 2050');
ok(!LT.isOpen(w,'sea')&&!LT.isOpen(w,'space')&&LT.isOpen(w,'land')&&!LT.launch(w,'sea'),'1945: only the land theatre');
ok(!WO.can(w,'alliance')&&!WO.can(w,'un'),'1945: no diplomacy');
const j=JSON.parse(JSON.stringify(w));ok(j.wo.era===0&&j.wo.open.join()==='land','campaign state saves');
// play turns until the calendar or the goal opens era 2
let r=null,t=0;while(w.wo.era===0&&t<10){W.endTurn(w);DP.tick?.(w);LT.tick(w);LV.tick(w);r=WO.tick(w);t++;}
ok(w.wo.era===1&&w.wo.year===1962&&r&&r.era===1,'reaches era 2 (Cold War) after '+t+' turns'+(r?.met?' with the goal met':' by the calendar'));
ok(LT.isOpen(w,'sea')&&LT.isOpen(w,'air')&&!LT.isOpen(w,'cyber')&&WO.can(w,'alliance')&&!WO.can(w,'trade'),'1962 opens sea, air and alliances');
// goal path gives a bonus
{const x=JSON.parse(JSON.stringify(w));x.lt=x.lt||{sup:{},used:-1,pend:null,hist:[]};x.lt.hist.unshift({t:x.turn,n:'us',foe:'ru',d:'sea',res:'win'});const c=x.cr.us;x.turn++;const q=WO.tick(x);ok(q&&q.met&&x.wo.era===2&&x.cr.us===c+WO.BONUS&&x.wo.done.includes('cold'),'meeting the goal opens the next era with a bonus');}
// years move inside an era
{const x=JSON.parse(JSON.stringify(w));x.turn+=3;WO.tick(x);ok(x.wo.year>1962&&x.wo.year<1991,'year advances within the era ('+x.wo.year+')');}
// run all the way
{const x=JSON.parse(JSON.stringify(w));for(let i=0;i<60&&x.wo.era<5;i++){x.turn++;WO.tick(x);}ok(x.wo.era===5&&x.wo.year===2050&&LT.isOpen(x,'space')&&WO.can(x,'un'),'calendar reaches 2050 with every system open');
 for(const r of W.REGIONS.slice(0,Math.ceil(W.REGIONS.length/2)+1))x.own[r.id]='us';const q=WO.tick(x);ok(q&&q.won&&x.wo.won,'holding half the world wins the World Order');}
// 1945 balance: a passive US survives the whole first era on every seed
{let lost=0;for(let sd=1;sd<=20;sd++){const x=W.ensure(W.newWorld('us',sd));WO.start(x);for(let i=0;i<6;i++){W.endTurn(x);DP.tick?.(x);LT.tick(x);LV.tick(x);WO.tick(x);}if(!Object.values(x.own).includes('us'))lost++;}ok(lost===0,'1945: the US is never overrun in the first era (20 seeds, '+lost+' lost)');}
{const x=W.ensure(W.newWorld('us',3));ok(!x.wo&&LT.isOpen(x,'space')&&WO.can(x,'un'),'normal World War is unchanged');}
console.log(f?`${p} passed, ${f} failed`:'ALL PASS');process.exit(f?1:0);
