// 8.3 · Diplomacy logic: alliances block attacks both ways, trade pays, sanctions cost, UN votes tally and apply, one action per turn.
import * as W from './src/world.mjs';import * as D from './src/diplo.mjs';
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++;};
const w=W.newWorld('us',42);W.ensure(w);D.dip(w);
const nb=W.REGIONS.find(r=>r.home==='br').id;
// make a Brazilian region attackable for the player
const us=W.REGIONS.find(r=>r.home==='us').id;const adjBr=W.ADJ[nb].find(a=>a!==us);w.own[adjBr]='us';w.army[adjBr]=5;
ok(W.canAttack(w,nb),'before diplomacy the player can attack Brazil');
D.bump(w,'us','br',30);const a=D.propose(w,'br','alliance');ok(a.ok&&D.allied(w,'us','br'),'friendly Brazil accepts an alliance');
ok(!W.canAttack(w,nb),'an ally cannot be attacked');
ok(!D.propose(w,'ru','trade').ok&&/One diplomatic/.test(D.propose(w,'ru','trade').why),'only one diplomatic action per turn');
// AI respects the alliance
w.army[nb]=9;w.army[adjBr]=1;const ev=W.aiPhase(w,()=>0);ok(!ev.some(e=>e.by==='br'&&e.foe==='us'),'allied AI does not attack the player');
w.turn++;D.bump(w,'us','ru',-60);ok(!D.propose(w,'ru','alliance').ok,'hostile Russia rejects an alliance');
w.turn++;const c0=w.cr.us,c1=w.cr.cn;D.bump(w,'us','cn',10);ok(D.propose(w,'cn','trade').ok,'China accepts trade');D.tick(w,()=>.99);
ok(w.cr.us===c0+D.TRADE_CR&&w.cr.cn===c1+D.TRADE_CR,'trade pays both sides each turn');
w.turn++;w.cr.us=10;const i0=w.cr.ir;ok(D.sanction(w,'ir').ok&&w.cr.us===10-D.SANC_COST,'sanction costs credits');D.tick(w,()=>.99);ok(w.cr.ir===Math.max(0,i0-D.SANC_CR),'sanctioned nation loses income');
ok(D.rel(w,'us','ir')<-20,'sanctions hurt relations');
w.turn++;w.cr.us=20;
for(const n of Object.keys(W.WN))if(n!=='us'&&n!=='ir')D.bump(w,n,'us',40);
const v=D.callVote(w,'sanction','ir');ok(v.ok&&v.vote.pass&&v.vote.tally.no.includes('ir'),'UN sanction vote passes, the target votes no: '+v.vote.tally.yes.length+'–'+v.vote.tally.no.length);
ok(D.sanctioned(w,'cn','ir')&&D.sanctioned(w,'fr','ir'),'passed resolution makes every nation sanction the target');
w.turn++;for(const n of Object.keys(W.WN))if(n!=='us')D.bump(w,n,'us',-100);const v2=D.callVote(w,'censure','cn');ok(v2.ok&&!v2.vote.pass,'unpopular proposer loses a vote');
w.turn++;const v3=D.vote(w,'ceasefire',null,'cn');ok(typeof v3.pass==='boolean'&&v3.tally.yes.includes('cn'),'AI can call a vote');
const z=W.newWorld('us',7);W.ensure(z);D.dip(z);z.dip.cease=z.turn+2;ok(W.targets(z).every(t=>!W.canAttack(z,t)),'ceasefire blocks every attack');
const y=W.newWorld('fr',9);W.ensure(y);D.dip(y);let calls=0;for(let i=0;i<12;i++){W.endTurn(y);calls+=D.tick(y,W.rng(i+1)).filter(e=>e.k==='un').length;}ok(calls>=2,'AI calls UN votes every few turns: '+calls);
ok(JSON.parse(JSON.stringify(y)).dip.votes.length>=2,'diplomacy survives save/load');
console.log(bad?bad+' FAIL':'ALL PASS');process.exitCode=bad?1:0;
