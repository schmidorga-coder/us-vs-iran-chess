// 12.0 Commander Personalities: a play style re-ranks the engine's MultiPV candidates. Pure logic on a chess.js
// instance, no DOM. The engine still decides what is sound; the style only chooses among moves that are nearly as good.
export const IDS=['auto','balanced','aggressive','fortress','positional','gambler','trickster'];
// w = feature weights in centipawn-equivalents; margin = how many cp below the engine's choice a styled move may be
export const STYLES={
 balanced:{name:'Balanced',tag:'Plays the engine\'s move',w:{},margin:0},
 aggressive:{name:'Aggressive',tag:'Goes for your king',w:{check:28,approach:9,kingZone:14,storm:10,capture:4,castle:6,undevelop:-20},margin:45},
 fortress:{name:'Fortress',tag:'Safety first, then trades',w:{safety:22,shield:16,castle:30,trade:14,retreat:4,approach:-4,hang:-40,undevelop:-18},margin:40},
 positional:{name:'Positional',tag:'Space, centre and development',w:{center:12,develop:16,castle:18,space:8,trade:-6,check:-4,hang:-25,undevelop:-30},margin:35},
 gambler:{name:'Gambler',tag:'Sacrifices for the initiative',w:{sac:30,check:18,approach:7,kingZone:10,storm:8,trade:-10,undevelop:-20},margin:80},
 trickster:{name:'Trickster',tag:'Sets traps and forks',w:{threat:20,fork:34,check:10,pin:12,trade:-8,undevelop:-20},margin:55}};
// rivals and nations play the style their briefing describes
export const NATION={kp:'fortress',br:'gambler',sa:'gambler',tr:'aggressive',in:'positional',fr:'trickster',uk:'positional',il:'fortress',cn:'positional',ru:'aggressive',ir:'balanced',us:'balanced'};
export const resolve=(set,nation)=>set&&set!=='auto'&&STYLES[set]?set:(NATION[nation]||'balanced');
// lower levels follow their style more loosely (wider margin), the General keeps it tight
export const marginFor=(style,lvl)=>Math.round((STYLES[style]||STYLES.balanced).margin*(lvl>=4?.6:lvl>=3?.8:1));
const V={p:100,n:300,b:310,r:500,q:900,k:0};
const sqXY=s=>[s.charCodeAt(0)-97,+s[1]-1];
const cheb=(a,b)=>{const[x1,y1]=sqXY(a),[x2,y2]=sqXY(b);return Math.max(Math.abs(x1-x2),Math.abs(y1-y2));};
function kingSq(G,c){for(const r of G.board())for(const x of r)if(x&&x.type==='k'&&x.color===c)return x.square;return null;}
const CENTER=new Set(['c3','d3','e3','f3','c4','d4','e4','f4','c5','d5','e5','f5','c6','d6','e6','f6']),CORE=new Set(['d4','e4','d5','e5']);
// features of one legal move for the side to move. Leaves G unchanged.
export function features(G,m){const me=G.turn(),op=me==='w'?'b':'w',f={};const ek=kingSq(G,op),mk=kingSq(G,me);
 const home=me==='w'?1:8,fwd=me==='w'?1:-1;const[fx,fy]=sqXY(m.from),[tx,ty]=sqXY(m.to);
 if(m.captured){f.capture=V[m.captured]/100;if(Math.abs(V[m.captured]-V[m.piece])<=20&&m.piece!=='p')f.trade=1;}
 if(m.flags&&(m.flags.includes('k')||m.flags.includes('q')))f.castle=1;
 if(ek&&m.piece!=='k'){const d0=cheb(m.from,ek),d1=cheb(m.to,ek);f.approach=Math.max(-3,Math.min(3,d0-d1));if(d1<=2)f.kingZone=1;}
 if(m.piece==='p'&&ek){const kf=sqXY(ek)[0];if(Math.abs(tx-kf)<=1&&(ty-fy)*fwd>0)f.storm=1;if(mk&&Math.abs(tx-sqXY(mk)[0])<=1&&Math.abs(sqXY(mk)[1]-(home-1))<=1)f.shield=-1;}
 if(CENTER.has(m.to)&&m.piece!=='k'&&m.piece!=='q')f.center=CORE.has(m.to)?1.5:1;
 if((m.piece==='n'||m.piece==='b')&&fy===home-1)f.develop=1;
 if(m.piece!=='p'&&m.piece!=='k'&&(ty-fy)*fwd<0)f.retreat=1;
 if((m.piece==='n'||m.piece==='b')&&ty===home-1&&fy!==home-1)f.undevelop=1;
 if(m.piece==='p')f.space=Math.max(0,((me==='w'?ty:7-ty)-3))*.5;
 if(m.piece==='k'&&!f.castle&&G.history().length<40)f.safety=-1;
 G.move(m);try{
  if(G.inCheck())f.check=1;
  // after the move: is the moved piece en prise (attacked and not defended, or attacked by something cheaper)?
  const att=G.attackers(m.to,op),def=G.attackers(m.to,me);const val=V[m.promotion||m.piece];
  const cheap=att.some(s=>V[G.get(s).type]<val);
  if(att.length&&(cheap||!def.length)&&m.piece!=='k'){const gain=f.capture?V[m.captured]:0;if(val>gain+50){f.hang=val/100;f.sac=Math.min(3,(val-gain)/300);}}
  // threats: enemy pieces the moved piece now attacks that are worth more than it or undefended
  let th=0;for(const r of G.board())for(const x of r){if(!x||x.color!==op||x.type==='p')continue;
   if(!G.attackers(x.square,me).includes(m.to))continue;if(x.type==='k'||V[x.type]>val||!G.attackers(x.square,op).length)th++;}
  if(th){f.threat=Math.min(th,2);if(th>=2)f.fork=1;}
  // pin: the moved piece lines up an enemy piece with a bigger one behind it (cheap ray test on sliders)
  if('brq'.includes(m.piece)&&pinRay(G,m.to,op))f.pin=1;
  // own king safety after the move: fewer enemy attackers next to our king is better
  if(mk&&m.piece!=='k'){let a=0;const[kx,ky]=sqXY(mk);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=kx+dx,y=ky+dy;if(x<0||x>7||y<0||y>7)continue;
   if(G.isAttacked(String.fromCharCode(97+x)+(y+1),op))a++;}f.safety=(f.safety||0)+(a===0?.5:-Math.min(a,3)*.3);}
 }finally{G.undo();}
 return f;}
function pinRay(G,sq,op){const p=G.get(sq);if(!p)return false;const dirs=p.type==='r'?[[1,0],[-1,0],[0,1],[0,-1]]:p.type==='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const[x0,y0]=sqXY(sq);for(const[dx,dy]of dirs){let x=x0+dx,y=y0+dy,first=null;
  while(x>=0&&x<8&&y>=0&&y<8){const q=G.get(String.fromCharCode(97+x)+(y+1));if(q){if(q.color!==op)break;if(!first)first=q;else{if(V[q.type]>V[first.type]||q.type==='k')return true;break;}}x+=dx;y+=dy;}}
 return false;}
export function styleScore(style,f){const w=(STYLES[style]||STYLES.balanced).w;let s=0;for(const k in w)if(f[k])s+=w[k]*f[k];return s;}
// UCI info parser for MultiPV lines -> {k, depth, cp (side to move POV, mate mapped), uci}
export function parseInfo(l){if(!/^info .*\bmultipv \d+.* pv /.test(l))return null;const k=+l.match(/multipv (\d+)/)[1],d=+(l.match(/ depth (\d+)/)||[0,0])[1];
 const mt=l.match(/score mate (-?\d+)/),cp=l.match(/score cp (-?\d+)/);if(!mt&&!cp)return null;if(/ (lowerbound|upperbound)/.test(l))return null;
 const v=mt?(+mt[1]>0?100000-+mt[1]*100:-100000-+mt[1]*100):+cp[1];return{k,depth:d,cp:v,uci:l.match(/ pv (\S+)/)[1]};}
// candidates: [{uci,cp}] from MultiPV; engineUci = the engine's (skill-weakened) choice. Returns {uci,why,score}.
export function pick(G,style,cands,engineUci,lvl=2,rand=Math.random){
 if(!style||style==='balanced'||!cands||!cands.length)return{uci:engineUci,why:'engine'};
 const legal=G.moves({verbose:true}),byUci=new Map(legal.map(m=>[m.from+m.to+(m.promotion||''),m]));
 const top=cands.reduce((a,c)=>c.cp>a?c.cp:a,-Infinity);
 if(top>=90000)return{uci:engineUci,why:'mate'};// never style away from a forced mate
 const anchor=(cands.find(c=>c.uci===engineUci)||{cp:top}).cp,floor=anchor-marginFor(style,lvl);
 let best=null;for(const c of cands){const m=byUci.get(c.uci);if(!m||c.cp<floor)continue;if(c.cp<=-90000)continue;
  const f=features(G,m),s=c.cp+styleScore(style,f)+rand()*2;if(!best||s>best.score)best={uci:c.uci,score:s,f,cp:c.cp};}
 if(!best)return{uci:engineUci,why:'engine'};
 return{uci:best.uci,why:best.uci===engineUci?'engine':'style',score:Math.round(best.score),f:best.f,cp:best.cp};}
