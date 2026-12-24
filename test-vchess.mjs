// 12.0 unit: Blast Radius (atomic) and Race to the Border (racing kings) rules and AI
import * as V from './src/vchess.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=V.make('blast');ok(b.moves().length===20,'blast start has 20 moves');
for(const x of ['Nf3','e6','Ne5','d6'])b.move(x);const m=b.move('Nxf7');
ok(m.san==='Nxf7#'&&m.boom.join()==='f7,e8,f8,g8'&&b.result().w==='w'&&b.isGameOver(),'Nxf7 blows up the king');
ok(b.fen().startsWith('rnbq3r/ppp3pp/'),'pawns survive and castling rights drop with the rook');ok(b.fen().split(' ')[2]==='KQ','black castling rights gone');
b.undo();ok(b.history().length===4&&!b.result(),'undo restores the position');
const k=V.make('blast','4k3/8/8/8/8/3p4/3K1Q2/8 w - - 0 1');ok(!k.moves().some(x=>x.includes('x')),'no king capture, no self-destroying capture');
const a=V.make('blast','8/8/8/4k3/4K3/8/8/q7 w - - 0 1');ok(!a.inCheck(),'touching kings are never in check');
const w=V.make('blast','4k3/4q3/8/8/8/8/4R3/4K3 w - - 0 1');ok(w.moves().includes('Rxe7#'),'capturing next to the king wins');
const r=V.make('race');ok(r.fen()===V.RACE_FEN&&r.moves().length>0,'race start position');
let gives=0;for(const mv of r.moves({verbose:true})){r.move(mv);if(r._isKingAttacked(r.turn()))gives++;r.undo();}ok(gives===0,'no race move gives check');
const r1=V.make('race','8/6K1/8/8/8/8/k7/8 w - - 0 1');r1.move('Kg8');ok(r1.result()&&r1.result().w==='w','white reaches rank 8 first and wins');
const r2=V.make('race','8/k5K1/8/8/8/8/8/8 w - - 0 1');r2.move('Kg8');ok(r2.result()===null&&!r2.isGameOver(),'black still gets one move');
const best=V.best(r2,'race',{depth:2});ok(best&&best.to[1]==='8','AI follows to the border');r2.move(best);ok(r2.result().w===null,'then it is a draw');
const t=Date.now();V.best(V.make('blast'),'blast',{depth:2});ok(Date.now()-t<3000,'AI depth 2 is fast ('+(Date.now()-t)+' ms)');
const tw=V.best(V.make('blast','4k3/4q3/8/8/8/8/4R3/4K3 w - - 0 1'),'blast',{depth:2});ok(tw&&tw.from==='e2'&&tw.to==='e7','AI takes the winning blast');
console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0);
