// 7.4 Four Fronts rules: turn order, skipping eliminated seats, mate/king-capture elimination, FFA and 2v2 winners, ply cap.
import * as F from './src/fronts.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const at=(x,y)=>y*14+x,P=(s,t)=>s*6+'pnbrqk'.indexOf(t)+1;
let S=F.newMatch('ffa');ok(S.team.join()==='0,1,2,3'&&F.newMatch('team').team.join()==='0,1,0,1','team maps for FFA and 2v2');
ok([0,1,2,3].every(s=>F.legal(S,s).length===20),'each seat starts with 20 moves');
const order=[];for(let i=0;i<8;i++){order.push(S.turn);F.play(S,F.legal(S,S.turn)[0]);}ok(order.join('')==='01230123','clockwise turn order 0,1,2,3');
// empty board scenarios
const empty=mode=>{const S=F.newMatch(mode);S.b=S.b.map(()=>0);return S;};
S=empty('ffa');S.b[at(7,0)]=P(0,'k');S.b[at(0,7)]=P(1,'k');S.b[at(7,13)]=P(2,'k');S.b[at(13,7)]=P(3,'k');S.b[at(0,9)]=P(0,'r');
S.alive[1]=true;S.turn=0;ok(F.legal(S,1).length>0,'west king free before');
// rook to (1,9)? use king capture: put west king attacked and capture it directly
S.b[at(0,9)]=P(0,'r');S.b[at(0,8)]=0;let ev;S.turn=0;ev=F.play(S,[at(0,9),at(0,7)]);
ok(!S.alive[1]&&S.out[0].why==='king'&&S.score[0]===20,'king capture eliminates West and scores +20: '+S.score[0]);
ok(S.turn===2,'turn skips the eliminated seat: after South comes North');
ok(S.b.every(p=>!p||F.seatOf(p)!==1),'eliminated pieces removed');
F.play(S,F.legal(S,2)[0]);ok(S.turn===3,'North then East');F.play(S,F.legal(S,3)[0]);ok(S.turn===0,'East then South (West skipped)');
// checkmate elimination: North king in corner of its arm, boxed by South queen + rook
S=empty('ffa');S.b[at(3,0)]=P(0,'k');S.b[at(0,3)]=P(1,'k');S.b[at(13,10)]=P(3,'k');
S.b[at(3,13)]=P(2,'k');S.b[at(5,11)]=P(0,'q');S.b[at(10,12)]=P(0,'r');S.turn=0;
ev=F.play(S,[at(5,11),at(4,12)]);// queen to (4,12): covers (3,12),(4,13),(4,12); rook on row 12 covers... 
ok(S.alive[2]&&S.turn===1&&F.inCheck(S,2),'North is in check, West moves first');ev=F.play(S,F.legal(S,1)[0]);
ok(!S.alive[2]&&ev.mate&&ev.mate.includes(2)&&S.score[0]===20&&S.out[0].by===0,'when its turn comes, mated North is eliminated and South (the mating seat) scores +20 '+JSON.stringify(ev));
ok(S.turn===3,'turn passes to East after the mated seat is removed');
// last standing wins (FFA)
S=empty('ffa');S.b[at(7,0)]=P(0,'k');S.b[at(7,13)]=P(2,'k');S.b[at(7,5)]=P(0,'q');S.alive=[true,false,true,false];S.turn=0;S.b[at(7,12)]=0;
F.play(S,[at(7,5),at(7,13)]);ok(S.over&&S.winner.seat===0&&S.winner.why==='last','FFA: last seat standing wins');
// 2v2: team loses only when both seats are out
S=empty('team');S.b[at(7,0)]=P(0,'k');S.b[at(0,7)]=P(1,'k');S.b[at(7,13)]=P(2,'k');S.b[at(13,7)]=P(3,'k');S.b[at(0,9)]=P(0,'r');S.turn=0;
F.play(S,[at(0,9),at(0,7)]);ok(!S.alive[1]&&!S.over,'2v2: West out, East still fights, no winner yet');
ok(F.legal(S,2).every(m=>S.b[m[1]]===0||F.seatOf(S.b[m[1]])%2===1),'2v2: North never captures its partner');
S.b[at(13,9)]=P(2,'r');S.turn=2;F.play(S,[at(13,9),at(13,7)]);ok(S.over&&S.winner.team===0&&S.winner.why==='team','2v2: both enemy seats out, team South+North wins');
// stalemate eliminates too
S=empty('ffa');S.b[at(3,13)]=P(2,'k');S.b[at(5,12)]=P(0,'q');S.b[at(7,0)]=P(0,'k');S.b[at(13,7)]=P(3,'k');S.alive=[true,false,true,true];S.turn=0;S.b[at(0,7)]=0;
// queen to (5,12)->(4,11): north king at (3,13) moves: (3,12),(4,12),(4,13)... queen on (4,11) attacks (4,12),(4,13)? column4 yes; (3,12) diag yes; king not in check -> stalemate
ev=F.play(S,[at(5,12),at(4,11)]);ok(!S.alive[2]&&S.out.at(-1).why==='stalemate'&&S.score[0]===0,'stalemate eliminates without points '+JSON.stringify(S.out));
// ply cap decides by score
S=F.newMatch('ffa');S.ply=F.PLY_CAP-1;S.score=[3,9,1,0];F.play(S,F.legal(S,0)[0]);ok(S.over&&S.winner.why==='cap'&&S.winner.seat===1,'200-ply cap: highest score wins');
// AI full game terminates
for(const mode of ['ffa','team']){S=F.newMatch(mode);let n=0;while(!S.over&&n<400){F.play(S,F.aiMove(S));n++;}ok(S.over&&S.winner,mode+': AI vs AI finishes in '+S.ply+' plies, '+JSON.stringify(S.winner));}
