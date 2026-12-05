// 9.1 Living World: personalities, memory persistence, event triggers, news
import * as W from './src/world.mjs';import * as LV from './src/living.mjs';import * as DP from './src/diplo.mjs';
let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m);};
const w=W.ensure(W.newWorld('us',7));DP.dip(w);ok(w,'world');LV.ensureLiving(w);
ok(w.pers.ru.trait==='Hawk'&&w.pers.ru.aggr>w.pers.us.aggr,'personalities differ');
LV.remember(w,'ir','us','attacked');ok(LV.opinion(w,'ir','us')<0,'attack remembered as hostile');
ok(LV.opinion(w,'ir','us')<LV.opinion(w,'cn','us'),'only victim holds grudge');
const vengeful=LV.opinion(w,'ir','us');w.pers.ir={...w.pers.ir,grudge:1};ok(LV.opinion(w,'ir','us')>vengeful,'grudge trait amplifies');w.pers.ir.grudge=2;
const j=JSON.parse(JSON.stringify(w));ok(LV.memories(j,'ir','us').length===1&&LV.opinion(j,'ir','us')===vengeful,'memory persists through save/load');
w.turn+=10;ok(LV.opinion(w,'ir','us')>vengeful,'memories fade');w.turn-=10;
if(w.dip){w.dip.ally[['fr','us'].sort().join('|')]=w.turn+5;LV.remember(w,'fr','us','attacked');ok(LV.memories(w,'fr','us')[0].kind==='betrayed','attacking an ally = betrayal');}
for(const k of Object.keys(LV.EVENTS)){const x=JSON.parse(JSON.stringify(w));LV.ensureLiving(x);const e=LV.fire(x,k,W.rng(5));ok(e&&e.head&&x.news[0]===e,'event '+k+' fires and makes news');}
{const x=JSON.parse(JSON.stringify(w));const c=x.cr.us;LV.fire(x,'harvest');ok(x.cr.us===c+2,'harvest pays');x.evx={};LV.fire(x,'pandemic');ok(x.evx.pand===x.turn+2,'pandemic set');const c2=x.cr.us;LV.tick(x,()=>.99);ok(x.cr.us===c2-1,'pandemic costs income');}
let fired=0;{const x=JSON.parse(JSON.stringify(w));for(let i=0;i<30;i++){x.turn++;fired+=LV.tick(x).filter(e=>LV.EVENTS[e.kind]).length;}ok(fired>=5&&fired<=25,'tick triggers events ~40% ('+fired+'/30)');}
{const x=JSON.parse(JSON.stringify(w));x.last=[{by:'ru',from:'a',to:Object.keys(x.own).find(r=>x.own[r]==='tr'),foe:'tr',win:true}];LV.tick(x,()=>.99);ok(LV.opinion(x,'tr','ru')<0,'AI attacks become memories');}
ok(Object.keys(LV.ANCHOR).length>=10,'anchor lines');
{const x=JSON.parse(JSON.stringify(w));LV.ensureLiving(x);x.pers.ru.aggr=0;for(const n in x.pers)x.pers[n].aggr=0;const o=JSON.stringify(x.own);W.endTurn(x);ok(JSON.stringify(x.own)===o&&!(x.last||[]).some(e=>e.to),'aggr 0 = no AI attacks');}
console.log(f?`${p} passed, ${f} failed`:'ALL PASS');process.exit(f?1:0);
