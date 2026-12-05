// 2.7 Analysis Board: pure helpers (no DOM). Engine-line parsing, score formatting and FEN/PGN import.
export const KEY='usir.analysis';
export const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
// Parse one UCI "info" line. Returns null for lines without a scored PV.
export function parseInfo(l){l=String(l);if(!l.startsWith('info')||!/ pv /.test(l)||/ (lower|upper)bound/.test(l))return null;
 const g=k=>{const m=l.match(new RegExp(' '+k+' (-?\\d+)'));return m?+m[1]:null;};const sc=l.match(/ score (cp|mate) (-?\d+)/);if(!sc)return null;
 return {depth:g('depth')||0,multipv:g('multipv')||1,nodes:g('nodes'),[sc[1]]:+sc[2],pv:(()=>{const o=[];for(const t of l.split(' pv ')[1].trim().split(/\s+/)){if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t))break;o.push(t);}return o;})()};}
// Engine scores are from the side to move; turn them into White's point of view.
export function white(s,turn){if(!s)return null;const f=turn==='b'?-1:1;return s.mate!=null?{mate:s.mate*f}:{cp:(s.cp||0)*f};}
export function fmt(s){if(!s)return '…';if(s.mate!=null)return (s.mate<0?'−':'+')+'M'+Math.abs(s.mate);const v=(s.cp||0)/100;return (v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2);}
// Share of the evaluation bar that belongs to White (0..100). Logistic curve so ±3 pawns is roughly 85/15.
export function bar(s){if(!s)return 50;if(s.mate!=null)return s.mate>0?100:s.mate<0?0:50;return Math.round(100/(1+Math.exp(-(s.cp||0)/170)));}
export function verdict(s){if(!s)return '';if(s.mate!=null)return s.mate>0?'WHITE MATES':'BLACK MATES';const c=s.cp||0,a=Math.abs(c),w=c>0?'WHITE':'BLACK';
 return a<35?'EQUAL':a<90?w+' SLIGHTLY BETTER':a<200?w+' BETTER':w+' WINNING';}
// UCI move list → numbered SAN text, starting from fen. Stops at the first illegal move.
export function pvSan(Chess,fen,pv,max=10){const c=new Chess(fen);const out=[];let n=+fen.split(' ')[5]||1,first=true;
 for(const u of pv.slice(0,max)){let m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});}catch(e){m=null;}if(!m)break;
  if(m.color==='w')out.push(n+'.'+m.san);else{out.push(first?n+'…'+m.san:m.san);n++;}first=false;}return out.join(' ');}
export const isFen=t=>/^\s*([pnbrqkPNBRQK1-8]+\/){7}[pnbrqkPNBRQK1-8]+\s+[wb](\s+(-|[KQkq]+)(\s+(-|[a-h][36])(\s+\d+\s+\d+)?)?)?\s*$/.test(t);
export function normFen(t){const p=t.trim().split(/\s+/);while(p.length<6)p.push(['w','-','-','0','1'][p.length-1]);return p.slice(0,6).join(' ');}
// Paste box: accepts a FEN, a PGN (with or without headers) or a bare SAN move list.
// chess.js accepts some impossible set-ups (touching kings, the side not to move in check, pawns on the back ranks); reject them here.
export function legalFen(Chess,f){try{new Chess(f);}catch(e){return false;}const [b,t]=f.split(' ');const rk=b.split('/');if(rk.length!==8)return false;
 if((b.match(/K/g)||[]).length!==1||(b.match(/k/g)||[]).length!==1)return false;if(/[pP]/.test(rk[0])||/[pP]/.test(rk[7]))return false;
 const o=f.split(' ');o[1]=t==='w'?'b':'w';o[3]='-';try{const c=new Chess(o.join(' '));if(c.isCheck())return false;}catch(e){return false;}return true;}
export function parseInput(Chess,text){const t=String(text||'').trim();if(!t)return {err:'Paste a FEN or a PGN first'};
 if(isFen(t)){const f=normFen(t);if(!legalFen(Chess,f))return {err:'That FEN is not a legal position'};return {start:f,moves:[]};}
 const fh=t.match(/\[FEN\s+"([^"]+)"\]/);const start=fh?fh[1]:START;const c=new Chess();
 try{c.loadPgn(t);}catch(e){try{const k=new Chess(start);const body=t.replace(/\[[^\]]*\]/g,' ').replace(/\{[^}]*\}/g,' ').replace(/\([^)]*\)/g,' ').replace(/\$\d+/g,' ').replace(/\d+\.(\.\.)?/g,' ').replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/,' ');
   for(const s of body.split(/\s+/).filter(Boolean)){const m=k.move(s.replace(/[!?]+$/,''));if(!m)throw 0;}c.load(start);for(const m of k.history())c.move(m);}catch(e2){return {err:'Could not read that as a FEN or a PGN'};}}
 const h=c.history({verbose:true});return {start:h.length?h[0].before:c.fen(),moves:h.map(m=>m.lan)};}
export function toPgn(Chess,start,moves,tags={}){const c=new Chess(start);for(const u of moves)c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
 for(const [k,v] of Object.entries(tags))c.setHeader?c.setHeader(k,v):c.header(k,v);if(start!==START&&c.setHeader){c.setHeader('SetUp','1');c.setHeader('FEN',start);}return c.pgn();}
export function load(ls){try{const d=JSON.parse(ls.getItem(KEY)||'null');if(d&&typeof d.start==='string'&&Array.isArray(d.moves))return {start:d.start,moves:d.moves,idx:Math.min(d.idx??d.moves.length,d.moves.length),flip:!!d.flip,eng:d.eng!==false,nl:d.nl||3};}catch(e){}
 return {start:START,moves:[],idx:0,flip:false,eng:true,nl:3};}
export function save(ls,d){try{ls.setItem(KEY,JSON.stringify({start:d.start,moves:d.moves,idx:d.idx,flip:d.flip,eng:d.eng,nl:d.nl}));}catch(e){}}
// ---- 2.8 Board Editor: pure helpers. A grid is 8 rows (rank 8 first) of 8 cells; a cell is '' or a FEN piece letter.
export function fenGrid(fen){return String(fen).split(' ')[0].split('/').map(r=>{const o=[];for(const ch of r){if(/\d/.test(ch))for(let i=0;i<+ch;i++)o.push('');else o.push(ch);}return o;});}
export function gridBoard(g){return g.map(r=>{let s='',n=0;for(const c of r){if(!c)n++;else{if(n)s+=n;n=0;s+=c;}}if(n)s+=n;return s;}).join('/');}
export const emptyGrid=()=>Array.from({length:8},()=>Array(8).fill(''));
// castling rights that the pieces actually allow (king and rook still on their home squares)
export function castleAllowed(g){const r1=g[7],r8=g[0],o={K:false,Q:false,k:false,q:false};
 if(r1[4]==='K'){o.K=r1[7]==='R';o.Q=r1[0]==='R';}if(r8[4]==='k'){o.k=r8[7]==='r';o.q=r8[0]==='r';}return o;}
export function castleStr(g,want){const a=castleAllowed(g);const s=['K','Q','k','q'].filter(k=>a[k]&&want[k]).join('');return s||'-';}
export function gridFen(g,turn,want){return `${gridBoard(g)} ${turn==='b'?'b':'w'} ${castleStr(g,want||{K:true,Q:true,k:true,q:true})} - 0 1`;}
// Why a set-up cannot be played (null when it is fine). Messages are written for the player.
export function setupError(Chess,g,turn){const all=g.flat(),n=c=>all.filter(x=>x===c).length,side=u=>all.filter(x=>x&&(x===x.toUpperCase())===u).length;
 if(n('K')!==1)return n('K')?'White has more than one king':'White needs a king';if(n('k')!==1)return n('k')?'Black has more than one king':'Black needs a king';
 if(g[0].some(c=>c==='P'||c==='p')||g[7].some(c=>c==='P'||c==='p'))return 'Pawns cannot stand on the first or last rank';
 if(n('P')>8||n('p')>8)return (n('P')>8?'White':'Black')+' has more than eight pawns';if(side(true)>16||side(false)>16)return (side(true)>16?'White':'Black')+' has more than sixteen pieces';
 let kw,kb;g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='K')kw=[x,y];if(c==='k')kb=[x,y];}));if(Math.abs(kw[0]-kb[0])<=1&&Math.abs(kw[1]-kb[1])<=1)return 'The kings cannot stand next to each other';
 const f=gridFen(g,turn==='b'?'w':'b',{});try{if(new Chess(f).isCheck())return (turn==='b'?'White':'Black')+' is in check but it is '+(turn==='b'?'Black':'White')+'\'s move';}catch(e){return 'That is not a legal position';}
 try{new Chess(gridFen(g,turn,{}));}catch(e){return 'That is not a legal position';}return null;}
export function material(g){const v={p:1,n:3,b:3,r:5,q:9,k:0};let w=0,b=0;for(const c of g.flat()){if(!c)continue;const x=v[c.toLowerCase()];if(c===c.toUpperCase())w+=x;else b+=x;}return {w,b};}
