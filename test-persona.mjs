// 12.0 Commander Personalities: unit test of src/persona.mjs (node, no browser)
import {Chess} from 'chess.js';import * as P from './src/persona.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
const C=(fen,list)=>list.map(([uci,cp])=>({uci,cp}));
// 1. balanced keeps the engine move
{const G=new Chess();ok(P.pick(G,'balanced',C(0,[['e2e4',30],['d2d4',28]]),'e2e4').uci==='e2e4','balanced keeps engine move');}
// 2. aggressive prefers a check when it is nearly as good
{const G=new Chess('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
 const c=C(0,[['e1g1',40],['c4f7',20],['d2d3',35]]);const a=P.pick(G,'aggressive',c,'e1g1',2,()=>0);ok(a.uci==='c4f7','aggressive picks Bxf7+ (check) over castling: '+a.uci);
 const f=P.pick(G,'fortress',c,'e1g1',2,()=>0);ok(f.uci==='e1g1','fortress castles: '+f.uci);}
// 3. margin: a style never picks a move far worse than the engine choice
{const G=new Chess('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
 const c=C(0,[['e1g1',40],['c4f7',-200]]);ok(P.pick(G,'gambler',c,'e1g1',2,()=>0).uci==='e1g1','gambler does not throw a bishop for nothing (margin)');}
// 4. never style away from mate
{const G=new Chess('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');const c=C(0,[['a1a8',99900],['g1f1',10]]);ok(P.pick(G,'fortress',c,'a1a8').uci==='a1a8','keeps forced mate');}
// 5. trickster likes a fork
{const G=new Chess('r3k3/8/8/8/8/8/3N4/4K3 w - - 0 1');// Nc4? no fork; Nb3/Nc4/Ne4/Nf3/Nf1/Nb1
 const g2=new Chess('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1');const c=C(0,[['b5c7',50],['b5d4',55]]);const t=P.pick(g2,'trickster',c,'b5d4',2,()=>0);ok(t.uci==='b5c7','trickster plays the forking Nc7+: '+t.uci+' '+JSON.stringify(t.f));}
// 6. parseInfo
{const i=P.parseInfo('info depth 8 seldepth 10 multipv 2 score cp -34 nodes 100 nps 1 pv g8f6 b1c3');ok(i&&i.k===2&&i.cp===-34&&i.uci==='g8f6','parseInfo cp');
 const j=P.parseInfo('info depth 5 multipv 1 score mate 2 nodes 5 pv a1a8 g8h7');ok(j&&j.cp===99800,'parseInfo mate');
 ok(P.parseInfo('info depth 5 currmove e2e4 currmovenumber 1')===null,'parseInfo ignores currmove');}
// 7. resolve
ok(P.resolve('auto','ru')==='aggressive'&&P.resolve('fortress','ru')==='fortress'&&P.resolve('auto','xx')==='balanced','resolve auto/nation/explicit');
// 8. every nation maps to a known style; every style has a name
ok(Object.values(P.NATION).every(s=>P.STYLES[s])&&P.IDS.slice(1).every(s=>P.STYLES[s].name),'all mappings valid');
// 9. features never mutate the game
{const G=new Chess();const f0=G.fen();for(const m of G.moves({verbose:true}))P.features(G,m);ok(G.fen()===f0,'features leave G unchanged');}
// 10. styles differ over a sample of positions (they really change play)
{const fens=['r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3','r2qkb1r/ppp2ppp/2np1n2/4p3/2B1P1b1/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 1 6'];
 const picks={};for(const s of ['aggressive','fortress','positional','gambler','trickster']){picks[s]=[];for(const fen of fens){const G=new Chess(fen);const ms=G.moves({verbose:true}).slice(0,8).map((m,i)=>({uci:m.from+m.to+(m.promotion||''),cp:20-i*3}));picks[s].push(P.pick(G,s,ms,ms[0].uci,2,()=>0).uci);}}
 const distinct=new Set(Object.values(picks).map(a=>a.join())).size;ok(distinct>=3,'styles pick differently: '+distinct+' distinct of 5 '+JSON.stringify(picks));}
console.log(fail?`FAILED ${fail}`:'ALL PASS');process.exit(fail?1:0);
