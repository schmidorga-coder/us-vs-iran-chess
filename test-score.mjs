// 8.1 music state machine: priorities, hysteresis, dwell, urgent switches, stingers.
import * as S from './src/score.mjs';
let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++;};
const m=S.create();let o=S.step(m,{I:.2,mood:0,phase:'opening'});ok(o.state==='calm'&&o.theme==='game','starts calm');
o=S.step(m,{I:.6,mood:0});ok(o.state==='calm','one tense tick is not enough (hysteresis)');
o=S.step(m,{I:.6,mood:0});ok(o.state==='tension'&&o.changed,'two tense ticks switch to tension');
o=S.step(m,{I:.2,mood:0});o=S.step(m,{I:.2,mood:0});ok(o.state==='tension','dwell keeps tension for a minimum time');
o=S.step(m,{I:.2,mood:0});ok(o.state==='calm','then falls back to calm');
o=S.step(m,{I:.3,check:true});ok(o.state==='crisis'&&o.sting==='check'&&o.theme==='battle'&&o.I>=.86,'check is urgent: crisis at once, check stinger, battle theme');
o=S.step(m,{I:.3,mood:.6});o=S.step(m,{I:.3,mood:.6});ok(o.state==='crisis','crisis dwell holds');
o=S.step(m,{I:.3,mood:.6});ok(o.state==='advantage'&&o.sting==='swing','winning position → advantage with swing stinger');
o=S.step(m,{I:.3,mood:-.6});o=S.step(m,{I:.3,mood:-.6});o=S.step(m,{I:.3,mood:-.6});ok(o.state==='pressure'&&o.I>=.5,'losing → pressure with raised intensity');
const m2=S.create();S.step(m2,{});S.step(m2,{});S.step(m2,{});o=S.step(m2,{phase:'endgame',I:.1});o=S.step(m2,{phase:'endgame',I:.1});ok(o.state==='endgame'&&o.theme==='endgame'&&o.I>=.35,'endgame theme');
o=S.step(m2,{over:'win'});ok(o.state==='victory'&&o.theme===null,'victory is immediate');
o=S.step(S.create(),{over:'lose'});ok(o.state==='defeat','defeat');
ok(Object.keys(S.STATES).length===8&&m.log.join()==='calm,tension,calm,crisis,advantage,pressure','state log '+m.log.join());
console.log(f?f+' FAIL':'ALL PASS');process.exitCode=f?1:0;
