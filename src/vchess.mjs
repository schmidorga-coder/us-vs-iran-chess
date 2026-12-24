// 12.0 Rules of Engagement: Blast Radius (atomic chess) and Race to the Border (racing kings).
// Board classes keep the chess.js API the game uses (moves/move/undo/history/fen/board/turn/inCheck/isGameOver...)
// plus result() for variant wins, and a small alpha-beta AI (Stockfish 10 only knows standard chess).
import {Chess,Move} from 'chess.js';
const F='abcdefgh',SK={skipValidation:true};
export const RACE_FEN='8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1';
export const near=s=>{const f=F.indexOf(s[0]),r=+s[1],o=[];for(let df=-1;df<=1;df++)for(let dr=-1;dr<=1;dr++){if(!df&&!dr)continue;const x=f+df,y=r+dr;if(x>=0&&x<8&&y>=1&&y<=8)o.push(F[x]+y);}return o;};
export const kingSq=(b,c)=>{for(const row of b.board())for(const x of row)if(x&&x.type==='k'&&x.color===c)return x.square;return null;};
const adj=(a,b)=>a&&b&&Math.abs(F.indexOf(a[0])-F.indexOf(b[0]))<=1&&Math.abs(a[1]-b[1])<=1;
const opp=c=>c==='w'?'b':'w';
const alg=i=>F[i&15]+(8-(i>>4));
class VBase extends Chess{
 constructor(fen){super(fen,SK);this.stk=[];this._c=null;this._r=null;}
 load(fen,o={}){this._c=this._r=null;return super.load(fen,{...o,skipValidation:true});}
 // light move list (no SAN) for rules and search; full Move objects with SAN for the UI
 _raw(){const f=this.fen();if(this._r&&this._r.f===f)return this._r.a;const a=this._inMv?[]:this._gen(f);this._r={f,a};return a;}
 _list(){const f=this.fen();if(this._c&&this._c.f===f)return this._c.a;const a=this._raw().map(r=>{const mv=this._mk(r._im);mv.san=mv.san.replace(/[+#]$/,'')+r.sfx;if(r.after)mv.after=r.after;mv.boom=r.boom||[];mv.before=f;mv._im=r._im;return Object.assign({},mv);});this._c={f,a};return a;}
 moves(o={}){let a=this._list();if(o.square)a=a.filter(m=>m.from===o.square);if(o.piece)a=a.filter(m=>m.piece===o.piece);return o.verbose?a.map(m=>({...m})):a.map(m=>m.san);}
 move(o){const all=this._list();let m;
  if(typeof o==='string')m=all.find(x=>x.san===o||x.san.replace(/[+#]/g,'')===o.replace(/[+#]/g,'')||x.lan===o);
  else if(o)m=all.find(x=>x.from===o.from&&x.to===o.to&&(!x.promotion||x.promotion===(o.promotion||'q')));
  if(!m)throw new Error('Invalid move: '+JSON.stringify(o));
  this._vpush(m);this.stk[this.stk.length-1].mv.after=this.fen();return {...m,after:this.fen()};}
 _vpush(m){const prev=this.fen();if(m.after&&m.boom)super.load(m.after,SK);else this._makeMove(m._im);this._c=this._r=null;this.stk.push({fen:prev,mv:m});}
 undo(){const e=this.stk.pop();if(!e)return null;super.load(e.fen,SK);this._c=this._r=null;return e.mv;}
 history(o={}){return this.stk.map(e=>o.verbose?{...e.mv}:e.mv.san);}
 pgn(){return this.stk.map((e,i)=>{const b=e.fen.split(' ');return (b[1]==='w'?b[5]+'. ':i===0?b[5]+'... ':'')+e.mv.san;}).join(' ');}
 isThreefoldRepetition(){const k=f=>f.split(' ').slice(0,4).join(' '),cur=k(this.fen());return this.stk.filter(e=>k(e.fen)===cur).length>=2;}
 isStalemate(){if(this._inMv)return false;return !this.result()&&!this.inCheck()&&this._raw().length===0;}
 isCheckmate(){if(this._inMv)return false;return !this.result()&&this.inCheck()&&this._raw().length===0;}
 isDraw(){if(this._inMv||this.result())return false;return this.isStalemate()||this.isInsufficientMaterial()||this.isThreefoldRepetition()||+this.fen().split(' ')[4]>=100;}
 isGameOver(){return !!this.result()||this.isCheckmate()||this.isDraw();}
 isCheck(){return this.inCheck();}
 _mk(im){this._inMv=true;let mv;try{mv=new Move(this,im);}finally{this._inMv=false;}return mv;}
 _lite(im){return {_im:im,from:alg(im.from),to:alg(im.to),piece:im.piece,captured:im.captured,promotion:im.promotion,color:im.color};}
}
// Atomic: a capture explodes the target square: the capturer, the captured piece and every non-pawn piece next to it are removed.
// Kings never capture. Blowing up the enemy king wins at once, even out of check; a move that blows up your own king is illegal.
// Touching kings cannot check each other (capturing would blow up both).
export class BlastChess extends VBase{
 inCheck(){if(this._inMv)return this._isKingAttacked(this.turn());return BlastChess.chk(this,this.turn());}
 static chk(b,c){const k=kingSq(b,c),e=kingSq(b,opp(c));return !!(k&&e&&!adj(k,e)&&b.isAttacked(k,opp(c)));}
 isInsufficientMaterial(){let n=0;for(const r of this.board())for(const x of r)if(x&&x.type!=='k')n++;return n===0;}
 result(){const t=this.turn();if(!kingSq(this,t))return {w:opp(t),reason:'KING DESTROYED IN THE BLAST'};if(!kingSq(this,opp(t)))return {w:t,reason:'KING DESTROYED IN THE BLAST'};return null;}
 _gen(fen){const c=this.turn(),o=opp(c),out=[];if(this.result())return out;
  for(const im of this._moves({legal:false})){const m=this._lite(im);if(m.piece==='k'&&m.captured)continue;
   const b=new Chess(fen,SK);b._makeMove(im);const boom=[];
   if(m.captured){boom.push(m.to);b.remove(m.to);for(const q of near(m.to)){const p=b.get(q);if(p&&p.type!=='p'){b.remove(q);boom.push(q);}}}
   const mk=kingSq(b,c),ek=kingSq(b,o);if(!mk)continue;if(ek&&BlastChess.chk(b,c))continue;
   const P=b.fen().split(' ');let cr=P[2];const need={K:['e1','w','h1'],Q:['e1','w','a1'],k:['e8','b','h8'],q:['e8','b','a8']};
   for(const ch of 'KQkq'){if(!cr.includes(ch))continue;const [ks,col,rs]=need[ch],kp=b.get(ks),rp=b.get(rs);if(!(kp&&kp.type==='k'&&kp.color===col&&rp&&rp.type==='r'&&rp.color===col))cr=cr.replace(ch,'');}
   P[2]=cr||'-';if(m.captured)P[4]='0';m.after=P.join(' ');m.boom=boom;m.sfx=!ek?'#':BlastChess.chk(b,o)?'+':'';out.push(m);}
  return out;}
}
// Racing kings: nobody may give check, there is no checkmate, and the first king to reach rank 8 wins.
// If White gets there first, Black still has one move to reach it too, which makes the game a draw.
export class RaceChess extends VBase{
 inCheck(){if(this._inMv)return this._isKingAttacked(this.turn());return false;}
 isInsufficientMaterial(){return false;}
 result(){const wk=kingSq(this,'w'),bk=kingSq(this,'b');if(!wk||!bk)return null;const w8=wk[1]==='8',b8=bk[1]==='8';
  if(w8&&b8)return {w:null,reason:'BOTH KINGS REACHED THE BORDER'};if(b8)return {w:'b',reason:'BLACK KING REACHED THE BORDER'};
  if(w8){if(this.turn()==='b'&&this._legal().some(m=>m.piece==='k'&&m.to[1]==='8'))return null;return {w:'w',reason:'WHITE KING REACHED THE BORDER'};}return null;}
 _legal(){const f=this.fen();if(this._l&&this._l.f===f)return this._l.a;const out=[];
  for(const im of this._moves({legal:true})){this._makeMove(im);const chk=this._isKingAttacked(this.turn());this._undoMove();if(chk)continue;const m=this._lite(im);m.sfx='';out.push(m);}
  this._l={f,a:out};return out;}
 _gen(){if(this.result())return [];return this._legal();}
}
export const make=(id,fen)=>id==='blast'?new BlastChess(fen||undefined):id==='race'?new RaceChess(fen||RACE_FEN):null;
// ---------- AI ----------
const V={p:100,n:300,b:310,r:500,q:900,k:0};
function evalPos(g,id,me){const r=g.result();if(r)return r.w==null?0:r.w===me?1e5:-1e5;let s=0;const B=g.board();
 for(const row of B)for(const x of row){if(!x)continue;let v=V[x.type];
  if(id==='race'&&x.type==='k'){const rk=+x.square[1];v=rk*rk*18;}
  if(id==='blast'&&x.type!=='k'){const e=kingSq(g,opp(x.color));if(e&&adj(x.square,e))v+=25;}
  s+=x.color===me?v:-v;}
 if(id==='blast'){const mk=kingSq(g,me);if(mk)for(const q of near(mk)){const p=g.get(q);if(p&&p.color===me&&p.type!=='p')s-=12;}}
 return s;}
function order(ms,id){return ms.slice().sort((a,b)=>(id==='race'?(b.piece==='k')-(a.piece==='k')+(+b.to[1]-+a.to[1])*.1:(b.captured?(b.boom||[]).length+2:0)-(a.captured?(a.boom||[]).length+2:0)));}
export function best(g,id,o={}){const depth=o.depth??2,rand=o.rand||Math.random,noise=o.noise||0,t0=Date.now(),cap=o.ms??1500;const me=g.turn();let nodes=0;
 const ms0=g._raw();if(!ms0.length)return null;
 const neg=(d,a,b)=>{nodes++;const c=g.turn(),r=g.result();if(r)return r.w==null?0:(r.w===c?1e5+d:-1e5-d);const ms=g._raw();
  if(d===0||!ms.length||Date.now()-t0>cap){if(!ms.length)return g.inCheck()?-1e5:0;const e=evalPos(g,id,c);return e;}
  let bv=-Infinity;for(const m of order(ms,id)){g._vpush(m);const v=-neg(d-1,-b,-a);g.undo();if(v>bv)bv=v;if(v>a)a=v;if(a>=b)break;}return bv;};
 let bm=null,bv=-Infinity;const sc=[];
 for(const m of order(ms0,id)){g._vpush(m);const v=-neg(depth-1,-Infinity,Infinity)+(noise?(rand()-.5)*noise:0);g.undo();sc.push([m,v]);if(v>bv){bv=v;bm=m;}}
 return bm&&{from:bm.from,to:bm.to,promotion:bm.promotion,san:bm.san,score:bv,nodes};}
