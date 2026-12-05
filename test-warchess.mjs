// Node unit tests for the War Room special-piece rules (no browser).
import {WarChess,bestSpecial} from './src/warchess.mjs';
let pass=0,fail=0;const ok=(c,n)=>{if(c){pass++;console.log('PASS '+n);}else{fail++;console.log('FAIL '+n);}};
const has=(g,f,t)=>g.moves({verbose:true}).some(m=>m.from===f&&m.to===t);
// drone
let g=new WarChess('4k3/8/8/8/8/8/PPPP4/1N2K3 w - - 0 1',{b1:{k:'drone'}});
ok(has(g,'b1','d3')&&has(g,'b1','b3'),'drone jumps two squares straight and diagonally over its own pawns');
ok(has(g,'b1','a3')&&has(g,'b1','c3'),'drone keeps its normal knight moves');
let m=g.move({from:'b1',to:'b3'});ok(m.special==='drone'&&g.get('b3')?.type==='n'&&!g.get('b1')&&g.tag('b3')?.k==='drone','drone jump moves the piece and its tag');
ok(g.turn()==='b'&&g.history().length===1,'turn passes and history records the jump');
g.undo();ok(g.get('b1')?.type==='n'&&g.tag('b1')?.k==='drone'&&g.turn()==='w','undo restores the drone');
g=new WarChess('4k3/8/8/8/2p5/8/8/2N1K3 w - - 0 1',{c1:{k:'drone'}});ok(g.moves({verbose:true}).some(x=>x.from==='c1'&&x.to==='c3'),'drone to empty square');
g=new WarChess('4k3/8/8/8/8/2p5/8/2N1K3 w - - 0 1',{c1:{k:'drone'}});m=g.move({from:'c1',to:'c3'});ok(m.captured==='p','drone can capture by jumping');
g=new WarChess('8/8/8/8/8/2k5/8/2N1K3 w - - 0 1',{c1:{k:'drone'}});ok(!has(g,'c1','c3'),'drone can never capture a king');
// sniper
g=new WarChess('4k3/8/8/3r4/8/1B6/8/4K3 w - - 0 1',{b3:{k:'sniper'}});ok(has(g,'b3','d5'),'sniper sees an enemy two squares away on a clear line');
m=g.move({from:'b3',to:'d5',special:'sniper'});ok(m.special==='sniper'&&g.get('b3')?.type==='b'&&!g.get('d5'),'sniper capture removes the target and the sniper stays put');
ok(g.tag('b3').n===1,'sniper uses one of its two shots');
g=new WarChess('4k3/8/8/3r4/2p5/1B6/8/4K3 w - - 0 1',{b3:{k:'sniper'}});ok(!g.moves({verbose:true}).some(x=>x.special==='sniper'),'sniper line of sight is blocked by the middle square');
g=new WarChess('4k3/8/8/3r4/8/1B6/8/4K3 w - - 0 1',{b3:{k:'sniper',n:0}});ok(!g.moves({verbose:true}).some(x=>x.special),'sniper with no shots left cannot fire');
// fortress
g=new WarChess('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',{d5:{k:'fort',ttl:3}});ok(!has(g,'e4','d5'),'fortress pawn cannot be captured');
g.move('Kf2');ok(g.tag('d5')?.ttl===3,'fortress does not count down on the enemy\'s moves');g.move('Kd7');g.move('Kf3');g.move('Kc7');ok(g.tag('d5')?.ttl===1,'fortress counts down on its owner\'s moves');
g.move('Kg3');g.move('Kb7');ok(!g.tag('d5')&&has(g,'e4','d5'),'fortress expires after three owner moves and can then be taken');
// king safety + mate with extended moves
g=new WarChess('4k3/8/8/8/8/8/3r4/2N1K3 w - - 0 1',{c1:{k:'drone'}});ok(g.moves({verbose:true}).every(x=>{const t=new WarChess(g.fen(),g.specials());t.move(x);return !t.isAttacked(t._king(t,'w'),'b');}),'no special move may leave your own king in check');
g=new WarChess('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1');ok(g.isCheckmate(),'ordinary back-rank mate is still mate');
g=new WarChess('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1',{h7:{k:'fort',ttl:3}});ok(g.isCheckmate(),'fortress tag does not invent escapes');
g=new WarChess('6k1/5ppp/8/8/1b6/8/8/R5K1 w - - 0 1',{}) ;g.move('Ra8+');ok(!g.isCheckmate(),'blockable check is not mate');
g=new WarChess('R5k1/5ppp/2p5/8/8/8/8/6K1 b - - 0 1');ok(g.isCheckmate(),'back-rank mate without a sniper');
g=new WarChess('R5k1/5ppp/2p5/8/8/8/8/6K1 b - - 0 1',{c6:{k:'sniper'}});ok(!g.isCheckmate()&&g.moves().length===1&&g.moves({verbose:true})[0].special==='sniper','a sniper shot can be the only escape from mate');
// AI helper
g=new WarChess('4k3/8/8/3q4/8/1B6/8/4K3 w - - 0 1',{b3:{k:'sniper'}});const b=bestSpecial(g);ok(b&&b.m.to==='d5'&&b.gain>=9,'AI finds the sniper shot on a free queen');
// pgn / san
g=new WarChess(undefined,{b1:{k:'drone'}});g.move('e4');g.move('e5');g.move({from:'b1',to:'d3'});ok(/N\^d3/.test(g.pgn()),'special moves have readable notation: '+g.pgn());
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
