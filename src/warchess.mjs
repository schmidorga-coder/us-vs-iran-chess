// War Room rules layer over chess.js: special units are TAGS on ordinary pieces.
//  drone  : the tagged piece may also jump exactly two squares in any of the 8 directions, over anything,
//           onto an empty square or an enemy piece (never a king, never a fortress).
//  sniper : the tagged piece may also capture an enemy piece exactly two squares away in a straight line with the
//           middle square empty, without moving (never a king, never a fortress). `n` shots per battle (default 2).
//  fort   : the tagged piece cannot be captured by anything for its owner's next `ttl` moves (default 3).
//  fighter: (1.1 Air & Sea) the tagged queen may launch an AIR STRIKE: capture an enemy piece up to four squares away in a
//           straight or diagonal line, flying over anything, without moving (never a king, a fortress, or a piece under carrier cover). `n` strikes (default 1).
//  boss   : (1.3 Co-op Ops) ARMORED piece with `hp` plates. Any capture of it while hp>1 is a HIT: the plate breaks,
//           both pieces stay where they are and the turn passes. The last plate's capture takes it normally.
//  artillery: (1.4 Arsenal) the tagged piece may shell an enemy exactly three squares away orthogonally, over anything,
//           without moving (never a king or a fortress; air cover does not stop shells). `n` salvos (default 1).
//  special forces (sf): the tagged pawn may also step one square sideways onto an empty square.
//  carrier: the tagged rook gives AIR COVER to itself and the 8 squares around it, and BLOCKADES its file: enemy pawns on that
//           file cannot advance (they may still capture).
//  engineer (eng): (6.0) the tagged pawn may also step one square straight BACK onto an empty square (never onto its own back rank).
// 6.1 Terrain & Weather: an optional '@t' entry in specials {k:'terrain',forest:[],river:[],hills:[],mud:[],wx}
//  forest: bishops, rooks and queens cannot pass THROUGH a forest square (they may stop on it).
//  river : bishops, rooks and queens can neither cross nor stop on a river square; pawns, knights and kings ford it.
//  hills : a piece standing on a hill cannot be captured by a pawn.
//  mud   : a piece other than a knight that starts on mud moves only one square.
//  weather: rain grounds drones, snow stops pawn double steps, sandstorm silences snipers, artillery and air strikes.
//  (6.2) Check, checkmate and king safety use the same terrain rules: a piece gives check only if it could legally capture the king.
// All other chess rules (check, mate, castling, en passant, promotion, draws) are kept; mate/stalemate are
// computed from the extended move list so a special move can be the only escape (or the fortress can remove one).
import {Chess,Move} from 'chess.js';
const FILES='abcdefgh',DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const sq=(f,r)=>f>=0&&f<8&&r>=0&&r<8?FILES[f]+(r+1):null,fr=s=>[FILES.indexOf(s[0]),+s[1]-1];
export const SPECIALS={drone:{name:'Drone',cost:3,on:'n',desc:'Jumps exactly two squares in any direction, over anything.'},
 sniper:{name:'Sniper',cost:4,on:'b',desc:'Captures an enemy two squares away in a straight line without moving (2 shots).'},
 fort:{name:'Fortress Pawn',cost:3,on:'p',desc:'Cannot be captured for your next three moves.'},
 fighter:{name:'Fighter Wing',cost:5,on:'q',desc:'One air strike: hits an enemy up to four squares away in a line, over anything.'},
 boss:{name:'Armored Boss',cost:99,on:'*',desc:'Armored: each capture only breaks one plate until the last.'},
 artillery:{name:'Artillery',cost:4,on:'r',desc:'One salvo: hits an enemy exactly three squares away in a straight line, over anything.'},
 sf:{name:'Special Forces',cost:2,on:'p',desc:'This pawn may also sidestep one square left or right.'},
 eng:{name:'Engineer',cost:2,on:'p',desc:'This pawn may also step one square back.'},
 carrier:{name:'Carrier Group',cost:4,on:'r',desc:'Air cover on its 3×3 area and a pawn blockade on its file.'}};
export class WarChess extends Chess{
 constructor(fen,specials){super(fen);this.sp={};this.stk=[];for(const s in specials||{})this.sp[s]={...specials[s]};}
 specials(){return JSON.parse(JSON.stringify(this.sp));}
 tag(s){return this.sp[s]||null;}
 covered(s,c){for(const k in this.sp){const t=this.sp[k];if(t.k!=='carrier')continue;const p=this.get(k);if(!p||p.color===c)continue;const [a,b]=fr(k),[x,y]=fr(s);if(Math.abs(a-x)<=1&&Math.abs(b-y)<=1)return true;}return false;}
 blockaded(m){if(m.piece!=='p'||m.captured)return false;for(const k in this.sp){const t=this.sp[k];if(t.k!=='carrier')continue;const p=this.get(k);if(p&&p.color!==m.color&&k[0]===m.from[0])return true;}return false;}
 armored(s){const t=this.sp[s];return !!(t&&t.k==='boss'&&(t.hp??3)>1);}
 shielded(s){const t=this.sp[s];return !!(t&&t.k==='fort'&&t.ttl>0);}
 terr(){return this.sp['@t']||null;}
 tok(m){const T=this.sp['@t'];if(!T)return true;const has=(k,q)=>T[k]&&T[k].includes(q);const [a,b]=fr(m.from),[x,y]=fr(m.to),sl='brq'.includes(m.piece)&&!m.special;
  if(sl){const df=Math.sign(x-a),dr=Math.sign(y-b);for(let f=a+df,r=b+dr;f!==x||r!==y;f+=df,r+=dr){const q=sq(f,r);if(has('forest',q)||has('river',q))return false;}if(has('river',m.to))return false;}
  if(m.captured&&m.piece==='p'&&!m.special&&has('hills',m.to))return false;
  if(m.piece!=='n'&&has('mud',m.from)&&(Math.abs(x-a)>1||Math.abs(y-b)>1)&&!m.flags.includes('k')&&!m.flags.includes('q'))return false;
  if(T.wx==='rain'&&m.special==='drone')return false;if(T.wx==='snow'&&m.flags.includes('b'))return false;if(T.wx==='sand'&&['sniper','art','air'].includes(m.special))return false;return true;}
 moves(o={}){const all=this._all(o.square);return o.verbose?all:all.map(m=>m.san);}
 _all(only){const c=this.turn(),base=(this.sp['@t']?this._tbase(c,only):super.moves({verbose:true,...(only?{square:only}:{})})).filter(m=>{if(!m.captured)return true;const v=m.flags.includes('e')?m.to[0]+m.from[1]:m.to;return !this.shielded(v);}).filter(m=>!this.blockaded(m));
  const hits=[],seen=new Set();for(const m of base)if(m.captured&&this.armored(m.to)&&!seen.has(m.from+m.to)){seen.add(m.from+m.to);const h=this._mk(c,m.from,m.to,this.get(m.from),this.get(m.to),'h',false);if(h)hits.push(h);}
  return base.filter(m=>!(m.captured&&this.armored(m.to))).concat(hits,this._extra(c,only)).filter(m=>this.tok(m));}
 _extra(c,only){const out=[];for(const s in this.sp){if(only&&s!==only)continue;const t=this.sp[s],p=this.get(s);if(!p||p.color!==c)continue;const [f,r]=fr(s);
   if(t.k==='drone')for(const [df,dr] of DIRS){const to=sq(f+2*df,r+2*dr);if(!to)continue;const q=this.get(to);if(q&&(q.color===c||q.type==='k'||this.shielded(to)))continue;const m=this._mk(c,s,to,p,q,'z',true);if(m)out.push(m);}
   if(t.k==='sniper'&&(t.n??2)>0)for(const [df,dr] of DIRS){const mid=sq(f+df,r+dr),to=sq(f+2*df,r+2*dr);if(!to||this.get(mid))continue;const q=this.get(to);if(!q||q.color===c||q.type==='k'||this.shielded(to))continue;const m=this._mk(c,s,to,p,q,'s',false);if(m)out.push(m);}
   if(t.k==='artillery'&&(t.n??1)>0)for(const [df,dr] of DIRS.slice(0,4)){const to=sq(f+3*df,r+3*dr);if(!to)continue;const q=this.get(to);if(!q||q.color===c||q.type==='k'||this.shielded(to))continue;const m=this._mk(c,s,to,p,q,'t',false);if(m)out.push(m);}
   if(t.k==='sf'&&p.type==='p')for(const df of [-1,1]){const to=sq(f+df,r);if(!to||this.get(to))continue;const m=this._mk(c,s,to,p,null,'f',true);if(m)out.push(m);}
   if(t.k==='eng'&&p.type==='p'){const dr=c==='w'?-1:1,to=sq(f,r+dr);if(to&&!this.get(to)&&r+dr!==(c==='w'?0:7)){const m=this._mk(c,s,to,p,null,'g',true);if(m)out.push(m);}}
   if(t.k==='fighter'&&(t.n??1)>0)for(const [df,dr] of DIRS)for(let d=1;d<=4;d++){const to=sq(f+d*df,r+d*dr);if(!to)break;const q=this.get(to);if(!q||q.color===c||q.type==='k'||this.shielded(to)||this.covered(to,c))continue;if(d===1)continue;const m=this._mk(c,s,to,p,q,'a',false);if(m)out.push(m);}}
  return out.filter(m=>!this.blockaded(m));}
 _mk(c,from,to,p,q,flag,moves){const b=new Chess(this.fen()),hit=!!(q&&this.armored(to));if(hit){if(moves)return null;}else b.remove(to);if(moves){b.remove(from);b.put(p,to);}
  const ks=this._king(b,c);if(ks&&this.tAtt(b,ks,c==='w'?'b':'w'))return null;
  const parts=b.fen().split(' ');parts[1]=c==='w'?'b':'w';parts[3]='-';let cr=parts[2];
  const kill={a1:'Q',h1:'K',e1:'KQ',a8:'q',h8:'k',e8:'kq'};for(const s of [from,to])if(kill[s]&&(moves||s===to))for(const ch of kill[s])cr=cr.replace(ch,'');parts[2]=cr||'-';
  parts[4]=q||p.type==='p'?'0':String(+parts[4]+1);if(c==='b')parts[5]=String(+parts[5]+1);const after=parts.join(' ');
  const L=p.type==='p'?'':p.type.toUpperCase(),chk=(()=>{if(this._shallow&&this.sp['@t']){const t=new Chess(after),k=this._king(t,t.turn());return k&&this.tAtt(t,k,c)?'+':'';}const t=this.sp['@t']?Object.assign(new WarChess(after,{'@t':this.sp['@t']}),{_shallow:true}):new Chess(after);return t.isCheckmate()?'#':t.inCheck()?'+':'';})();
  const san=flag==='h'||hit?`${L||'P'}${flag==='a'?'*':flag==='s'?'@':flag==='t'?'~':''}!x${to}${chk}`:flag==='t'?`${L||'P'}~x${to}${chk}`:flag==='f'?`${L||'P'}>${to}${chk}`:flag==='g'?`${L||'P'}<${to}${chk}`:flag==='z'?`${L||'P'}^${q?'x':''}${to}${chk}`:flag==='a'?`${L||'P'}*x${to}${chk}`:`${L||'P'}@x${to}${chk}`;
  return {color:c,from,to,piece:p.type,captured:q?q.type:undefined,flags:flag+(q?'c':''),san,lan:from+to,before:this.fen(),after,hit,special:flag==='t'?'art':flag==='f'?'sf':flag==='g'?'eng':flag==='h'?'hit':flag==='z'?'drone':flag==='a'?'air':'sniper'};}
 // 6.2: terrain-aware attacks, check and move legality.
 tAtt(b,s,by){if(!this.sp['@t'])return b.isAttacked(s,by);for(const a of b.attackers(s,by)){const p=b.get(a);if(this.tok({from:a,to:s,piece:p.type,captured:'x',flags:'c',color:by}))return true;}return false;}
 _tbase(c,only){const o=c==='w'?'b':'w',out=[];for(const im of this._moves({legal:false,square:only})){const p0={from:'',to:''};
   this._inMv=true;let mv;try{mv=new Move(this,im);}finally{this._inMv=false;}if(!this.tok(mv)){continue;}this._makeMove(im);const ks=this._king(this,c),ok=!(ks&&this.tAtt(this,ks,o));let chk=false,mate=false;
   if(ok){const ek=this._king(this,o);chk=!!(ek&&this.tAtt(this,ek,c));if(chk&&!this._shallow){const W=new WarChess(this.fen(),{'@t':this.sp['@t']});W._shallow=true;mate=W._all().length===0;}}
   this._undoMove();if(!ok)continue;mv.san=mv.san.replace(/[+#]$/,'')+(mate?'#':chk?'+':'');mv._int=im;out.push(mv);}return out;}
 inCheck(){if(!this.sp['@t']||this._inMv)return this._isKingAttacked(this.turn());const c=this.turn(),k=this._king(this,c);return !!(k&&this.tAtt(this,k,c==='w'?'b':'w'));}
 isCheck(){return this.inCheck();}
 _king(b,c){for(const row of b.board())for(const x of row)if(x&&x.type==='k'&&x.color===c)return x.square;return null;}
 move(o){let m;const all=this._all();
  if(typeof o==='string')m=all.find(x=>x.san===o||x.san.replace(/[+#]/,'')===o.replace(/[+#]/,'')||x.lan===o);
  else m=all.find(x=>x.from===o.from&&x.to===o.to&&(!x.promotion||x.promotion===(o.promotion||'q'))&&(!o.special||x.special===o.special))||all.find(x=>x.from===o.from&&x.to===o.to&&(!x.promotion||x.promotion===(o.promotion||'q')));
  if(!m)throw new Error('Invalid move: '+JSON.stringify(o));
  const prev={fen:this.fen(),sp:this.specials()};let r;
  if(m.special){super.load(m.after);r=m;}else if(m._int){this._makeMove(m._int);r=m;}else{r=super.move({from:m.from,to:m.to,promotion:m.promotion});}
  const victim=r.captured?(r.flags.includes('e')?r.to[0]+r.from[1]:r.to):null;if(r.hit){this.sp[r.to].hp=(this.sp[r.to].hp??3)-1;}else if(victim&&victim!==r.from)delete this.sp[victim];
  const t=this.sp[r.from];if(t){if(r.special==='sniper')t.n=(t.n??2)-1;else if(r.special==='air'||r.special==='art')t.n=(t.n??1)-1;else if(r.special!=='hit'){delete this.sp[r.from];this.sp[r.to]=t;}}
  if(r.flags.includes('k')||r.flags.includes('q')){const rr=r.color==='w'?'1':'8',[a,b]=r.flags.includes('q')?['a'+rr,'d'+rr]:['h'+rr,'f'+rr];if(this.sp[a]){this.sp[b]=this.sp[a];delete this.sp[a];}}
  for(const s in this.sp){const x=this.sp[s];if(x.k==='fort'&&this.get(s)?.color===r.color){x.ttl=(x.ttl??3)-1;if(x.ttl<=0){if(x.vet)this.sp[s]={k:'vet',vet:x.vet};else delete this.sp[s];}}}
  if(r.promotion&&this.sp[r.to]&&this.sp[r.to].k==='fort'){const v=this.sp[r.to].vet;if(v)this.sp[r.to]={k:'vet',vet:v};else delete this.sp[r.to];}
  this.stk.push({...prev,mv:r});return r;}
 undo(){const e=this.stk.pop();if(!e)return null;super.load(e.fen);this.sp=e.sp;return e.mv;}
 history(o={}){return this.stk.map(e=>o.verbose?e.mv:e.mv.san);}
 pgn(){return this.stk.map((e,i)=>{const b=e.fen.split(' ');return (b[1]==='w'?b[5]+'. ':i===0?b[5]+'... ':'')+e.mv.san;}).join(' ');}
 isCheckmate(){if(this._inMv)return false;return this.inCheck()&&this._all().length===0;}
 isStalemate(){return !this.inCheck()&&this._all().length===0;}
 isThreefoldRepetition(){const k=f=>f.split(' ').slice(0,4).join(' ')+JSON.stringify(Object.keys(this.sp).sort()),cur=k(this.fen());return this.stk.filter(e=>k(e.fen)===cur).length>=2;}
 isDraw(){return this.isStalemate()||this.isInsufficientMaterial()||this.isThreefoldRepetition()||+this.fen().split(' ')[4]>=100;}
 isGameOver(){return this.isCheckmate()||this.isDraw();}
}
// Tiny search used by the War Room AI to judge special moves (material only, depth 2).
const V={p:1,n:3,b:3,r:5,q:9,k:0};
export function material(g,c){let s=0;for(const row of g.board())for(const x of row)if(x)s+=(x.color===c?1:-1)*V[x.type];return s;}
export function bestSpecial(g){const c=g.turn(),opp=c==='w'?'b':'w';let best=null,bv=-1e9;
 for(const m of g.moves({verbose:true}).filter(x=>x.special&&x.captured)){g.move(m);let worst=1e9;
  if(g.isCheckmate())worst=1e6;else for(const r of g.moves({verbose:true})){g.move(r);worst=Math.min(worst,material(g,c));g.undo();if(worst<bv)break;}
  if(worst===1e9)worst=material(g,c);g.undo();if(worst>bv){bv=worst;best=m;}}
 return best?{m:best,gain:bv-material(g,c)}:null;}
