// 9.0 · Linked Theatres: results on one board change the others and the map.
import * as W from './src/world.mjs';import * as L from './src/linked.mjs';
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++;};
const w=W.newWorld('us',5);W.ensure(w);L.lt(w);
ok(L.DK.length===5&&L.DK.every(d=>L.DOM[d].fen.split(' ')[0].split('/').length===8),'five boards with valid 8-rank layouts');
const i0=W.income(w,'us');L.apply(w,'us','ir','sea','win');ok(W.income(w,'us')===i0+1,'sea win: +1 income on the map');
const pr=(()=>{for(const r of W.REGIONS)for(const x of W.ADJ[r.id])if(w.own[x]!==w.own[r.id])return [r.id,x];})();const [ra,rb]=pr;w.army[ra]=3;w.army[rb]=3;
const odds=()=>{let c=0;for(let i=0;i<2000;i++){const R=W.rng((i+1)*2654435761);R();R();c+=W.clash(w,ra,rb,R)?1:0;};return c;};const s0=odds();L.apply(w,w.own[ra],w.own[rb],'air','win');L.apply(w,w.own[ra],w.own[rb],'air','win');const s1=odds();
ok(s1>s0,'air superiority raises map attack odds ('+s0+' → '+s1+' of 2000)');L.lt(w).sup[w.own[rb]].land=3;ok(odds()<s1,'land superiority raises defence');
w.cr.ru=10;L.apply(w,'us','ru','cyber','win');ok(w.cr.ru===7,'cyber win drains 3 credits from the rival');
L.lt(w).sup.ru.sea=2;L.lt(w).sup.ru.air=2;L.apply(w,'us','ru','cyber','win');ok(L.sup(w,'ru','sea')===1&&L.sup(w,'ru','air')===1,'cyber win cuts rival sea and air');
w.cr.us=100;const c0=w.cr.us;L.lt(w).sup.us.space=2;W.research(w,'us','logi');ok(c0-w.cr.us===W.TECH.logi.cost-4,'space superiority makes research cheaper');
L.lt(w).sup.us.land=1;L.apply(w,'us','ir','sea','loss');ok(L.sup(w,'us','land')===0,'sea loss cuts land supply');
const cap=W.REGIONS.find(r=>r.home==='us').id;const a0=w.army[cap];L.apply(w,'us','ir','land','win');ok(w.army[cap]===a0+1,'land win: +1 army at the capital');
w.turn=3;ok(L.canOp(w)&&L.launch(w,'air')&&!L.canOp(w)&&!L.launch(w,'sea'),'one theatre operation per turn');
const r=L.resolve(w,'win');ok(r&&r.d==='air'&&!L.lt(w).pend,'battle result resolves the pending theatre');
let n=0;for(let t=0;t<10;t++){W.endTurn(w);n+=L.tick(w).length;}ok(n>0,'AI nations fight theatre battles: '+n);
ok(JSON.parse(JSON.stringify(w)).lt.hist.length>0,'theatres survive save/load');
console.log(bad?bad+' FAIL':'ALL PASS');process.exitCode=bad?1:0;
