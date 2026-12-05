// 1.4 Arsenal: tactics card deck for Co-op Ops. Each player holds cards; playing one costs no move.
export const CARDS={
 smoke:{name:'Smoke Screen',desc:'Your most threatened piece becomes a fortress for 2 moves.'},
 resupply:{name:'Resupply',desc:'+1 shot for a sniper, fighter or artillery.'},
 recon:{name:'Recon',desc:'Shows the strongest move for your side.'},
 airdrop:{name:'Air Drop',desc:'A pawn of yours gains special-forces training.'},
 rally:{name:'Rally',desc:'Your f-, g- and h-pawns dig in as fortresses for one move.'}};
export const DECK=['smoke','resupply','recon','airdrop','smoke','resupply','recon','rally','airdrop','recon'];
export function rngDeck(seed){let s=seed>>>0||1;const r=()=>(s=(s*1664525+1013904223)>>>0)/2**32,d=DECK.slice();for(let i=d.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;}
export function deal(seed,n=3){const d=rngDeck(seed);return {deck:d.slice(2*n),hands:[d.slice(0,n),d.slice(n,2*n)]};}
const V={p:1,n:3,b:3,r:5,q:9,k:0};
// returns {ok, msg, sq?} ; g is a WarChess with White to move
export function play(g,card,hint){const sp=g.sp,c='w',opp='b';const mine=[];for(const row of g.board())for(const x of row)if(x&&x.color===c)mine.push(x);
 if(card==='smoke'){const th=mine.filter(x=>x.type!=='k'&&g.isAttacked(x.square,opp)&&!(sp[x.square])).sort((a,b)=>V[b.type]-V[a.type]);const t=th[0];if(!t)return {ok:false,msg:'Nothing is under fire.'};sp[t.square]={k:'fort',ttl:2};return {ok:true,sq:t.square,msg:'Smoke over '+t.square};}
 if(card==='resupply'){for(const s in sp){const t=sp[s];if(g.get(s)?.color===c&&['sniper','fighter','artillery'].includes(t.k)){t.n=(t.n??(t.k==='sniper'?2:1))+1;return {ok:true,sq:s,msg:'Resupplied '+s};}}return {ok:false,msg:'No unit to resupply.'};}
 if(card==='recon'){const m=hint&&hint();return m?{ok:true,msg:'Recon: '+m,sq:null,hint:m}:{ok:false,msg:'No recon available.'};}
 if(card==='airdrop'){const p=mine.find(x=>x.type==='p'&&!sp[x.square]&&'cdef'.includes(x.square[0]))||mine.find(x=>x.type==='p'&&!sp[x.square]);if(!p)return {ok:false,msg:'No pawn to train.'};sp[p.square]={k:'sf'};return {ok:true,sq:p.square,msg:'Special forces on '+p.square};}
 if(card==='rally'){let n=0;for(const x of mine)if(x.type==='p'&&'fgh'.includes(x.square[0])&&!sp[x.square]){sp[x.square]={k:'fort',ttl:1};n++;}return n?{ok:true,msg:'Rally: '+n+' pawns dig in'}:{ok:false,msg:'No pawns to rally.'};}
 return {ok:false,msg:'Unknown card'};}
