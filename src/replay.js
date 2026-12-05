// Match replays: storage and highlight scoring. Pure data; the player lives in game.js.
// A replay: {id, at, mode:'duel'|'team', title, result, line, fac, fac4, fen, moves:[san], m4:[{s,san,cap,f,t}], setup, turn0, meta:[{v,chk,mate,promo}]}
export const KEY='usir.replays',MAX=30;
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
export function list(){try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[];}catch(e){return [];}}
function put(a){if(!a.length){try{localStorage.setItem(KEY,'[]');}catch(e){}return 0;}for(let n=a.length;n>0;n--){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,n)));return n;}catch(e){}}return 0;}
export function add(r){if(!r||!(r.moves&&r.moves.length||r.m4&&r.m4.length))return null;r.id=r.id||(Date.now().toString(36)+Math.random().toString(36).slice(2,6));r.at=r.at||Date.now();
 const a=list().filter(x=>x.id!==r.id);a.unshift(r);put(a.slice(0,MAX));return r.id;}
export function del(id){put(list().filter(x=>x.id!==id));}
export function get(id){return list().find(x=>x.id===id)||null;}
export function plies(r){return r.mode==='team'?r.m4.length:r.moves.length;}
// Per-ply drama score: captures by value, checks, mate, promotion.
export function score(m){return (m.v||0)*10+(m.chk?6:0)+(m.mate?80:0)+(m.promo?25:0);}
// Best n moments, returned in match order. Only moves worth a highlight (a capture, promotion or mate).
export function highlights(r,n=5){const ms=(r.meta||[]).map((m,i)=>({i,s:score(m),m})).filter(x=>x.m.v>=1||x.m.mate||x.m.promo);
 ms.sort((a,b)=>b.s-a.s||b.i-a.i);return ms.slice(0,n).map(x=>x.i).sort((a,b)=>a-b);}
// Short caption for a highlight.
const PN={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
export function caption(r,i){const m=r.meta[i]||{},san=r.mode==='team'?r.m4[i].san:(x=>x&&typeof x==='object'?x.san:x)(r.moves[i]);const no=r.mode==='team'?`ROUND ${Math.floor(i/4)+1}`:`MOVE ${Math.floor(i/2)+1}`;
 const what=m.mate?'Checkmate':m.promo?'Promotion':m.cap?`${PN[m.by]||'Piece'} takes ${PN[m.cap]||'piece'}`:m.chk?'Check':'Move';return {no,what,san};}
// Build meta from a chess.js verbose history.
export function metaDuel(hv){return hv.map(m=>({v:m.captured?VAL[m.captured]:0,cap:m.captured||null,by:m.piece,chk:/\+/.test(m.san),mate:/#/.test(m.san),promo:!!m.promotion}));}
export function metaTeam(m4){return m4.map(m=>{const c=m.cap?m.cap.toLowerCase():null;return {v:c?VAL[c]||0:0,cap:c,by:(/^[NBRQK]/.test(m.san)?m.san[0].toLowerCase():'p'),chk:/\+/.test(m.san),mate:/#/.test(m.san),promo:/=Q/.test(m.san)};});}
export function fmtWhen(t){const d=new Date(t);return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'}).toUpperCase()+' · '+d.toTimeString().slice(0,5);}
