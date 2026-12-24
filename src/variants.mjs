// 2.5 Rules of Engagement: 1v1 rule variants. Pure logic on a chess.js instance, no DOM.
export const KEY='usir.variants';
export const HILL=['d4','e4','d5','e5'];
export const LIST=[
 {id:'std',name:'Standard',short:'STANDARD',btn:'STANDARD',tag:'Classic rules',desc:'Classic rules. Checkmate wins; stalemate and repetition are draws.'},
 {id:'koth',name:'King of the Hill',short:'KING OF THE HILL',btn:'HILL',tag:'Take the centre',desc:'Checkmate, or march your king onto a lit centre square (d4 e4 d5 e5) to win.'},
 {id:'check3',name:'Three-Check',short:'THREE-CHECK',btn:'3-CHECK',tag:'Every check counts',desc:'Checkmate, or put the enemy king in check three times to win.'},
 {id:'arma',name:'Armageddon',short:'ARMAGEDDON',btn:'ARMAGEDDON',tag:'No draws',desc:'No draws: any draw counts as a win for Black. White must win outright.'},
 {id:'shuffle',name:'Shuffle Chess',short:'SHUFFLE',btn:'SHUFFLE',tag:'New setup every game',desc:'Back rank shuffled and mirrored, bishops on opposite colours. No castling.'},
 {id:'fog',name:'Fog of War',short:'FOG OF WAR',btn:'FOG',tag:'See only what your troops see',desc:'You only see squares your pieces can reach. Knights scout two squares around them, kings and pawns see the squares next to them. Hidden moves show as ??.'},
 {id:'brigade',name:'Light Brigade',short:'LIGHT BRIGADE',btn:'BRIGADE',tag:'Queens vs knights',desc:'Three white queens charge seven black knights. No castling.'},
 {id:'blast',name:'Blast Radius',short:'BLAST RADIUS',btn:'BLAST',tag:'Every capture explodes',desc:'Every capture explodes: the capturing piece, the captured piece and every piece next to it except pawns are destroyed. Kings cannot capture. Blow up the enemy king to win, and never blow up your own.'},
 {id:'race',name:'Race to the Border',short:'RACE TO THE BORDER',btn:'RACE',tag:'First king to the border wins',desc:'Both armies start side by side on the first two ranks. Checks are forbidden. The first king to reach the far border (rank 8) wins. If Black reaches it on the very next move, the race is a draw.'}];
export const byId=id=>LIST.find(v=>v.id===id)||LIST[0];
export const ownSetup=id=>id==='shuffle'||id==='brigade'||id==='race';
export function shuffleRank(rand=Math.random){for(;;){const s=Array(8).fill(null);const free=()=>s.map((x,i)=>x?null:i).filter(i=>i!=null);
 const dark=[0,2,4,6],light=[1,3,5,7];s[dark[rand()*4|0]]='b';s[light[rand()*4|0]]='b';
 for(const p of ['q','n','n','r','r','k']){const f=free();s[f[rand()*f.length|0]]=p;}
 const r=s.join('');if(r!=='rnbqkbnr')return r;}}
export function setupFen(id,rand=Math.random){
 if(id==='shuffle'){const r=shuffleRank(rand);return `${r}/pppppppp/8/8/8/8/PPPPPPPP/${r.toUpperCase()} w - - 0 1`;}
 if(id==='brigade')return 'nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/1Q1QK1Q1 w - - 0 1';
 if(id==='race')return '8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1';
 return null;}
export function checks(G){const c={w:0,b:0};for(const m of G.history({verbose:true}))if(/[+#]/.test(m.san))c[m.color]++;return c;}
// after mv has been played on G: variant victory for the mover, or null
export function winner(id,G,mv){if(!mv||G.isCheckmate())return null;
 if(id==='koth'&&mv.piece==='k'&&HILL.includes(mv.to))return{w:mv.color,reason:'KING OF THE HILL'};
 if(id==='check3'&&G.inCheck()&&checks(G)[mv.color]>=3)return{w:mv.color,reason:'THIRD CHECK'};
 return null;}
// draws: who wins instead (Armageddon gives Black draw odds)
export const drawWinner=id=>id==='arma'?'b':null;
// side to move: a move that wins on the spot under the variant rules
export function immediateWin(id,G){if(id!=='koth'&&id!=='check3')return null;
 const ms=id==='koth'?G.moves({verbose:true}).filter(m=>m.piece==='k'&&HILL.includes(m.to)):G.moves({verbose:true}).filter(m=>/\+/.test(m.san));
 for(const m of ms){G.move(m);const w=winner(id,G,m)||(G.isCheckmate()?{w:m.color}:null);G.undo();if(w)return m;}return null;}
const V={p:1,n:3,b:3,r:5,q:9,k:0};
function material(G,c){let s=0;for(const r of G.board())for(const x of r)if(x)s+=(x.color===c?1:-1)*V[x.type];return s;}
// engine move -> keep it unless it lets the opponent win at once under the variant rules
export function safeFix(id,G,uci,rand=Math.random){if(id!=='koth'&&id!=='check3'||!uci)return uci;const me=G.turn();
 const play=u=>{try{return G.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});}catch(e){return null;}};
 const m0=play(uci);if(!m0)return uci;const bad=!G.isCheckmate()&&immediateWin(id,G);G.undo();if(!bad)return uci;
 let best=null,bv=-1e9;for(const m of G.moves({verbose:true})){G.move(m);let v;if(G.isCheckmate())v=1e6;else if(immediateWin(id,G))v=-1e6;else{v=material(G,me)*10+(G.inCheck()?2:0)+rand();if(G.moves({verbose:true}).some(r=>r.to===m.to))v-=V[m.piece]*6;
   if(id==='koth'){const k=G.board().flat().find(x=>x&&x.type==='k'&&x.color!==me);if(k){const f=k.square.charCodeAt(0)-97,r=+k.square[1]-1;v+=Math.max(Math.abs(f-3.5),Math.abs(r-3.5));}}}
  G.undo();if(v>bv){bv=v;best=m;}}
 return best&&bv>-1e6?best.from+best.to+(best.promotion||''):uci;}
// engine contempt: Armageddon makes the side with draw odds happy to draw and the other side avoid draws
export function contempt(id,side){if(id!=='arma')return null;return side==='b'?-100:100;}
// per-variant record
export function load(ls){try{return JSON.parse(ls.getItem(KEY)||'{}')||{};}catch(e){return{};}}
export function record(ls,id,res){const s=load(ls),r=s[id]||{w:0,d:0,l:0};r[res[0]]++;s[id]=r;try{ls.setItem(KEY,JSON.stringify(s));}catch(e){}return r;}

// 6.2 Fog of War: vision per piece class. A side sees its own squares, every square its pieces could move to or
// attack (sliders stop at the first piece), plus: knights (scouts) everything within two squares, kings and pawns the 8 neighbours.
const F='abcdefgh',S=(f,r)=>f>=0&&f<8&&r>=0&&r<8?F[f]+(r+1):null;
export function vision(G,c){const v=new Set(),B=G.board(),at=(f,r)=>B[7-r][f];
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=at(f,r);if(!p||p.color!==c)continue;v.add(S(f,r));
  const ring=n=>{for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const q=S(f+a,r+b);if(q)v.add(q);}};
  const ray=(dirs)=>{for(const [a,b] of dirs)for(let k=1;k<8;k++){const q=S(f+a*k,r+b*k);if(!q)break;v.add(q);if(at(f+a*k,r+b*k))break;}};
  const D=[[1,1],[1,-1],[-1,1],[-1,-1]],O=[[1,0],[-1,0],[0,1],[0,-1]];
  if(p.type==='p'){ring(1);const d=c==='w'?1:-1,q=S(f,r+2*d);if((c==='w'?r===1:r===6)&&!at(f,r+d)&&q)v.add(q);}
  else if(p.type==='n'){ring(2);}else if(p.type==='k')ring(1);else if(p.type==='b')ray(D);else if(p.type==='r')ray(O);else ray(D.concat(O));}
 return v;}
export const VALS={p:1,n:3,b:3,r:5,q:9,k:0};
// Fog AI memory: remembers where it last saw each enemy piece. Never reads hidden squares of the real board.
export function fogSee(G,c,mem={}){const v=vision(G,c),B=G.board();for(const q of v){const p=B[8-+q[1]][F.indexOf(q[0])];if(p&&p.color!==c)mem[q]=p.type;else delete mem[q];}
 if(!Object.values(mem).includes('k')){const prev=mem.__k;if(prev&&!v.has(prev))mem[prev]='k';}for(const q in mem)if(q!=='__k'&&mem[q]==='k')mem.__k=q;return mem;}
// Pick a move from the believed board (own pieces + remembered enemy pieces); the real move must also be legal.
export function fogBest(G,c,mem,Chess,rand=Math.random){const legal=G.moves({verbose:true});if(!legal.length)return null;
 const B=G.board(),rows=[];for(let r=7;r>=0;r--){let row='',e=0;for(let f=0;f<8;f++){const p=B[7-r][f],q=S(f,r);let ch=null;if(p&&p.color===c)ch=p.type;else if(mem[q])ch=mem[q];if(ch){const C=p&&p.color===c?c:(c==='w'?'b':'w');if(e){row+=e;e=0;}row+=C==='w'?ch.toUpperCase():ch;}else e++;}if(e)row+=e;rows.push(row);}
 const fen=rows.join('/')+' '+c+' - - 0 1',mat=b=>{let s=0;for(const r of b.board())for(const x of r)if(x)s+=(x.color===c?1:-1)*VALS[x.type];return s;};
 let Bel=null;try{Bel=new Chess(fen);}catch(e){Bel=null;}
 const sc=new Map();
 if(Bel){for(const m of Bel.moves({verbose:true})){Bel.move(m);let worst=99;const rs=Bel.moves({verbose:true});if(Bel.isCheckmate())worst=999;else{for(const x of rs){if(x.captured&&x.captured==='k'){worst=-999;break;}Bel.move(x);worst=Math.min(worst,mat(Bel));Bel.undo();}if(!rs.length)worst=mat(Bel);}
   Bel.undo();sc.set(m.from+m.to+(m.promotion||''),worst+(m.captured==='k'?999:0)+rand()*.3);}}
 let best=null,bv=-1e9;for(const m of legal){const k=m.from+m.to+(m.promotion||''),v=sc.has(k)?sc.get(k):-50+rand();if(v>bv){bv=v;best=m;}}return best;}
