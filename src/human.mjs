// 12.0 Human-like mistakes: weak AI levels err the way people do (natural-looking moves that overlook a threat or a
// tactic) instead of playing a uniformly random legal move. Pure logic on a chess.js instance, no DOM.
import {features} from './persona.mjs';
const V={p:1,n:3,b:3,r:5,q:9,k:0};
// chance of an error this move: the level's base rate, scaled up in busy positions (many moves, pieces under attack)
// and down when in check (people focus when the king is attacked)
export function errorRate(base,G){if(!base)return 0;const me=G.turn(),op=me==='w'?'b':'w';let att=0;
 for(const r of G.board())for(const x of r)if(x&&x.color===me&&x.type!=='k'&&G.isAttacked(x.square,op))att++;
 const n=G.moves().length,cx=Math.min(1,n/80+att*.15);return Math.min(.9,base*(.55+.9*cx)*(G.inCheck()?.5:1));}
// how natural a move looks to a club player: captures, checks, centre, development, castling; not king walks,
// early rook lifts, undeveloping or edge pawns. sloppy (0..1) = how little the player notices hanging pieces.
export function plausibility(G,m,f,sloppy=.3){const ply=G.history().length;let s=0;
 s+=1.6*(f.capture||0)+2.2*(f.check||0)+1.4*(f.center||0)+2*(f.develop||0)+1.8*(f.castle||0)+.4*Math.max(0,f.approach||0)+.5*(f.space||0);
 s-=2.5*(f.undevelop||0);if(m.piece==='k'&&!f.castle)s-=ply<50?3:.5;if(m.piece==='r'&&ply<16&&!m.captured)s-=1.5;
 if(m.piece==='q'&&ply<8)s-=1.2;if(m.piece==='p'&&'ah'.includes(m.from[0])&&ply<20)s-=1;
 if(f.hang)s-=(1-sloppy)*1.6*f.hang;return s;}
// a tactic the mover could have used: a capture of a piece that is undefended or worth more than the capturer
function tactic(G,m){if(!m.captured)return false;const op=G.turn()==='w'?'b':'w';return V[m.captured]>V[m.piece]||!G.attackers(m.to,op).length;}
// pick a human mistake: {uci, kind:'missed'|'hung'|'natural'}. avoid = the engine's best move (the mistake is something else)
export function humanMistake(G,rand=Math.random,{sloppy=.3,avoid=null,temp=.9}={}){const legal=G.moves({verbose:true});if(legal.length<2)return legal[0]?{uci:u(legal[0]),kind:'natural'}:null;
 const hasTactic=legal.some(m=>tactic(G,m));const pool=[];
 for(const m of legal){const id=u(m);if(id===avoid)continue;if(hasTactic&&tactic(G,m))continue;// the mistake is overlooking the shot
  G.move(m);const mate=G.isCheckmate();G.undo();if(mate)continue;// a mate in one is never "missed" by playing it
  const f=features(G,m);pool.push({m,id,f,s:plausibility(G,m,f,sloppy)});}
 if(!pool.length){const m=legal.find(x=>u(x)!==avoid)||legal[0];return{uci:u(m),kind:'natural'};}
 const mx=Math.max(...pool.map(p=>p.s));let tot=0;for(const p of pool){p.w=Math.exp((p.s-mx)/temp);tot+=p.w;}
 let r=rand()*tot,pick=pool[pool.length-1];for(const p of pool){r-=p.w;if(r<=0){pick=p;break;}}
 return{uci:pick.id,kind:hasTactic?'missed':pick.f.hang?'hung':'natural',san:pick.m.san};}
const u=m=>m.from+m.to+(m.promotion||'');
