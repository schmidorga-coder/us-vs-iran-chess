// 12.0 Tactics Pack trainer logic: themes, puzzle rating, picking and move checking. Pure state, no DOM.
// Puzzles come from src/tactics-pack.mjs ({id,fen,m,r,th}); see tools/gen-tactics.mjs for source and verification.
export const KEY='usir.tactics',START=1000;
export const THEMES=[['all','All themes'],['fork','Forks'],['pin','Pins'],['skewer','Skewers'],['discovered','Discovered attacks'],
 ['deflection','Deflection'],['material','Win material'],['promotion','Promotion'],['defend','Defence'],['backrank','Back-rank mates'],
 ['mate2','Mate in 2'],['mate3','Mate in 3'],['endgame','Endgames']];
export function load(ls){try{const s=JSON.parse(ls.getItem(KEY)||'null');if(s&&typeof s.r==='number')return{r:s.r,rd:s.rd??350,n:s.n||0,ok:s.ok||0,streak:s.streak||0,best:s.best||0,peak:s.peak||s.r,seen:s.seen||{},th:s.th||{}};}catch(e){}
 return{r:START,rd:350,n:0,ok:0,streak:0,best:0,peak:START,seen:{},th:{}};}
export function save(ls,s){ls.setItem(KEY,JSON.stringify(s));}
export const moves=p=>p.m.split(' ');
export const playerSide=p=>p.fen.split(' ')[1]==='w'?'b':'w';// the setup move is the opponent's
// next puzzle: unseen (or least recently seen) in the theme, closest to the player's rating with a little spread
export function pick(pack,s,theme='all',rand=Math.random){const pool=pack.filter(p=>theme==='all'||p.th===theme);if(!pool.length)return null;
 const target=s.r+(rand()-.5)*200;const sc=p=>Math.abs(p.r-target)+(s.seen[p.id]?600+Math.max(0,2000-(s.n-s.seen[p.id].at)*40):0);
 return pool.slice().sort((a,b)=>sc(a)-sc(b))[0];}
// check one player move against step i (player steps are odd indexes). G = chess.js at the position before the move.
// Returns 'ok' | 'win' (puzzle solved) | 'wrong'. The final move may be any checkmate.
export function check(G,p,i,uci){const ms=moves(p);if(uci===ms[i])return i>=ms.length-1?'win':'ok';
 if(i>=ms.length-1){try{const m=G.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});const mate=G.isCheckmate();G.undo();if(m&&mate)return 'win';}catch(e){}}
 return 'wrong';}
// Glicko-lite update: rating moves by K that shrinks with experience (rd), expected score from the puzzle rating
export function record(s,p,solved,hinted=false){const sc=solved?(hinted?.5:1):0,exp=1/(1+10**((p.r-s.r)/400));const K=Math.max(16,Math.round(s.rd/6));
 const before=s.r;s.r=Math.max(400,Math.min(3000,Math.round(s.r+K*(sc-exp))));s.rd=Math.max(60,Math.round(s.rd*.94));s.n++;if(solved&&!hinted){s.ok++;s.streak++;s.best=Math.max(s.best,s.streak);}else s.streak=0;
 s.peak=Math.max(s.peak,s.r);s.seen[p.id]={at:s.n,ok:!!solved};const t=s.th[p.th]||(s.th[p.th]={n:0,ok:0});t.n++;if(solved)t.ok++;return{before,after:s.r,delta:s.r-before};}
