import fs from 'node:fs';fs.copyFileSync('src/coach.js','./.coach-t.mjs');
const C=await import('./.coach-t.mjs');let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f=1;};
ok(C.classify(0,false)==='best'&&C.classify(30)==='good'&&C.classify(80)==='inaccuracy'&&C.classify(200)==='mistake'&&C.classify(500)==='blunder','classify thresholds');
ok(Math.abs(C.winPct(0)-50)<1e-9&&C.winPct(400)>80&&C.winPct(-400)<20,'win% curve');
ok(C.moveAcc(50,50)>99&&C.moveAcc(300,-300)<20,'move accuracy');
ok(C.toCp({mate:3})>9000&&C.toCp({mate:-2})<-9000,'mate scores');
const mv=[{from:'f2',to:'f3',san:'f3',color:'w',fenBefore:'A',fenAfter:'B'},{from:'e7',to:'e5',san:'e5',color:'b',fenBefore:'B',fenAfter:'C'},{from:'g2',to:'g4',san:'g4',color:'w',fenBefore:'C',fenAfter:'D'},{from:'d8',to:'h4',san:'Qh4#',color:'b',fenBefore:'D',fenAfter:'E'}];
const E={A:{cp:30,best:'e2e4'},B:{cp:20,best:'e7e5'},C:{cp:-60,best:'e2e4'},D:{mate:1,best:'d8h4',bestSan:'Qh4#'},E:{terminal:'mate'}};
let prog=0;const R=await C.review(mv,async f=>E[f],(i,n)=>prog=i/n);
ok(prog===1,'progress reaches 100%');
ok(R.moves[2].kind==='blunder'&&R.moves[3].kind==='best','g4 blunder, Qh4# best');
ok(R.key.some(k=>k.san==='g4'),'g4 is a key moment');ok(R.acc.b>R.acc.w,'black more accurate');
{const L=C.coachLine(R.moves[2]);ok(C.ALL_LINES.includes(L.say)&&/Best was e2e4/.test(L.text),'coach line: voiced phrase + best move');}
ok(C.verdict(95)==='OUTSTANDING'&&C.verdict(40)==='ROUGH','verdicts');
fs.unlinkSync('./.coach-t.mjs');process.exitCode=f;
