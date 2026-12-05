// Node unit tests for the War Room strategy layer.
import * as W from './src/war.mjs';
import {WarChess} from './src/warchess.mjs';
let pass=0,fail=0;const ok=(c,n)=>{if(c){pass++;console.log('PASS '+n);}else{fail++;console.log('FAIL '+n);}};
ok(W.LAND.length===16,'16 land sectors on the map');
ok(W.LAND.every(s=>W.ADJ[s].length>=2),'every sector borders at least two others');
const seen=new Set(['s0']),q=['s0'];while(q.length){for(const t of W.ADJ[q.shift()])if(!seen.has(t)){seen.add(t);q.push(t);}}ok(seen.size===16,'the map is connected (land + sea lanes)');
ok(W.LAND.every(a=>W.ADJ[a].every(b=>W.ADJ[b].includes(a))),'borders are symmetric');
let st=W.newWar('us',42);ok(W.NK.every(n=>W.owned(st,n).length===4),'each nation starts with four sectors');
ok(W.NK.every(n=>st.hand[n].length===2),'each nation starts with two command cards');
ok(W.targets(st,'us').length>0&&W.targets(st,'us').every(t=>t.foe!=='us'),'the player has border targets');
st.supply.us=10;ok(W.buy(st,'us','sniper')&&st.supply.us===6&&st.kit.us.sniper===1,'buying a Sniper costs 4 supply');ok(!W.buy(st,'us','sniper')||st.supply.us>=0,'cannot overspend');
st.supply.us=0;ok(!W.buy(st,'us','drone'),'not enough supply blocks a purchase');
// Liar's Bar resolution
st=W.newWar('us',7);st.hand.us=['intel','air'];let pl=W.playCard(st,'us',0,'air');ok(st.hand.us.length===1,'a played card is used up');
let r=W.resolveCard(st,pl,false);ok(r.effect==='air'&&!r.honest,'an uncalled bluff still takes effect');
r=W.resolveCard(st,pl,true);ok(r.effect===null&&r.penalty==='liar','a called bluff fizzles and punishes the liar');
pl={by:'us',card:'air',claim:'air'};r=W.resolveCard(st,pl,true);ok(r.effect==='air'&&r.penalty==='caller','calling an honest claim punishes the caller');
// battle setup
st=W.newWar('us',3);st.kit.us={drone:1,sniper:1,fort:1};let b=W.battleSetup(st,'us','ir',[{by:'us',effect:'air'},{by:'ir',penalty:'liar',effect:null}]);
let g=new WarChess(b.fen,b.specials);ok(!g.get('h7')&&!g.get('a7'),'air strike and liar penalty remove the right pawns: '+b.fen);
ok(b.specials.b1?.k==='drone'&&b.specials.g1?.k==='sniper'&&b.specials.d2?.k==='fort','your armory is deployed on b1, g1 and d2');
ok(g.moves().length>20,'the battle position is playable');
b=W.battleSetup(st,'ir','us',[{by:'ir',effect:'jam'}]);ok(Object.keys(b.specials).length===0&&b.side.us==='b','a jammer switches off your special units; defending you play Black');
// apply battle results
st=W.newWar('us',5);const t0=W.targets(st,'us')[0];W.applyBattle(st,{A:'us',D:t0.foe,from:t0.from,to:t0.to},'win');ok(st.owner[t0.to]==='us'&&W.owned(st,'us').length===5,'winning captures the sector');
ok(st.supply.us>=6,'winning pays out supply');
st.owner=Object.fromEntries(W.LAND.map((s,i)=>[s,i<12?'us':'ru']));ok(W.checkOver(st)==='victory','holding 12 sectors wins the war');
st=W.newWar('us',5);for(const s of W.LAND)st.owner[s]='ru';ok(W.checkOver(st)==='defeat','losing every sector loses the war');
// diplomacy over many rounds: pacts form, betrayals can happen, game keeps a consistent state
let pacts=0,betr=0,offers=0;for(let seed=1;seed<=40;seed++){const s=W.newWar('ir',seed);for(let k=0;k<12&&!s.over;k++){const ev=W.diplomacy(s);for(const e of ev){if(e.t==='ally')pacts++;if(e.t==='betray')betr++;if(e.t==='offer'){offers++;if(seed%2)W.accept(s,e.by);}}W.aiTurns(s);W.endRound(s);}
 if(s.allies.some(p=>p[0]===p[1]))ok(false,'no nation allies itself');}
ok(pacts>0,'AI nations sign pacts ('+pacts+')');ok(betr>0,'AI nations sometimes betray allies ('+betr+')');ok(offers>0,'the player receives alliance offers ('+offers+')');
// AI never attacks its ally
st=W.newWar('us',9);W.accept(st,'ir');ok(W.targets(st,'ir').every(t=>t.foe!=='us')&&W.targets(st,'us').every(t=>t.foe!=='ir'),'allies never appear as targets');
// save / load
st=W.newWar('cn',11);W.diplomacy(st);W.aiTurns(st);const s2=W.restore(W.serialize(st));ok(JSON.stringify(s2)===JSON.stringify(st),'war state survives a save and load');
let threw=false;try{W.restore('{"x":1}');}catch(e){threw=true;}ok(threw,'a foreign save is rejected');
ok(typeof W.quip(st,'cn')==='string'&&W.quip(st,'cn','betray').length>5,'commanders have a line for the war situation');
// determinism
const a=W.newWar('us',99),c=W.newWar('us',99);W.diplomacy(a);W.diplomacy(c);W.aiTurns(a);W.aiTurns(c);ok(JSON.stringify(a.owner)===JSON.stringify(c.owner),'the same seed plays out the same war');
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
