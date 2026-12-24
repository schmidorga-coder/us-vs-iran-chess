// 12.0 Learn From Your Mistakes: your own coach-reviewed mistakes become a spaced-repetition puzzle deck. Pure state.
export const KEY='usir.mdeck',MAX=200,DAY=864e5;
// box -> days until the next review after a correct answer; box 5 = mastered
export const GAPS=[1,3,7,21];export const MASTER=GAPS.length+1;
export function load(ls){try{const d=JSON.parse(ls.getItem(KEY)||'null');if(d&&Array.isArray(d.cards))return{cards:d.cards,done:d.done||0,ok:d.ok||0};}catch(e){}return{cards:[],done:0,ok:0};}
export function save(ls,d){ls.setItem(KEY,JSON.stringify(d));}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(36);};
// key moments from src/coach.js review() for your side -> cards. moves[ply] supplies the position before the move.
export function fromReview(R,moves,me,meta={},now=Date.now()){const out=[];
 for(const k of R.key||[]){if(k.color!==me||!k.best||k.best==='(none)')continue;if(!(k.kind==='mistake'||k.kind==='blunder'||k.missedMate))continue;const mv=moves[k.ply];if(!mv||!mv.before)continue;
  const fen=mv.before;out.push({id:hash(fen.split(' ').slice(0,4).join(' ')+k.best),fen,best:k.best,bestSan:k.bestSan||k.best,played:k.san,kind:k.missedMate?'missed mate':k.kind,loss:k.loss,
   vs:meta.vs||'',date:new Date(now).toISOString().slice(0,10),box:0,due:now,reps:0,miss:0});}
 return out;}
// add new cards (dedupe by id, newest first, capped)
export function add(d,cards){let n=0;for(const c of cards){if(d.cards.some(x=>x.id===c.id))continue;d.cards.unshift(c);n++;}if(d.cards.length>MAX)d.cards.length=MAX;return n;}
export const isDue=(c,now=Date.now())=>c.box<MASTER&&c.due<=now;
export function due(d,now=Date.now()){return d.cards.filter(c=>isDue(c,now)).sort((a,b)=>a.due-b.due||b.loss-a.loss);}
// result of one review: right -> next box and a longer gap; wrong -> back to box 0, due again tomorrow
export function grade(d,c,ok,now=Date.now()){c.reps++;d.done++;if(ok){d.ok++;c.box=Math.min(MASTER,c.box+1);c.due=c.box>=MASTER?Infinity:now+GAPS[c.box-1]*DAY;}else{c.miss++;c.box=0;c.due=now+DAY;}
 if(!Number.isFinite(c.due))c.due=8.64e15;return c;}
export function stats(d,now=Date.now()){const m=d.cards.filter(c=>c.box>=MASTER).length;return{total:d.cards.length,due:due(d,now).length,mastered:m,learning:d.cards.length-m,done:d.done,ok:d.ok};}
// the puzzle answer: the engine's best move, or any checkmate when the best move mates
export function check(G,c,uci){if(uci===c.best)return true;try{const m=G.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});const mate=G.isCheckmate();G.undo();if(m&&mate)return true;}catch(e){}return false;}
// a different move is just as good when the engine rates the position after it within ALT_CP centipawns of the position after
// the best move (both from the mover's side, same search). eBest and eUser are analyse() results for the opponent to move.
export const ALT_CP=30;
export function altLoss(eBest,eUser,toCp){const v=e=>e&&e.terminal==='mate'?1e6:e&&e.terminal==='draw'?0:-toCp(e);return Math.max(0,v(eBest)-v(eUser));}
export function altOk(eBest,eUser,toCp,tol=ALT_CP){return altLoss(eBest,eUser,toCp)<=tol;}
