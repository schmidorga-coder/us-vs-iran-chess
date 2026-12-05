// 7.4 Four Fronts: 4-player rules on the 14x14 cross board, free-for-all or 2v2. Pure logic, no DOM.
// Seats 0 South, 1 West, 2 North, 3 East play clockwise. Board encoding matches four.js (piece = seat*6+type+1).
// No castling in Four Fronts. A seat is eliminated when checkmated, stalemated or its king is captured; its pieces leave the board.
// geometry and start position duplicated from four.js (that file is a browser script, not a Node module)
export const VALID=new Uint8Array(196);for(let i=0;i<196;i++){const x=i%14,y=(i/14)|0;VALID[i]=((x<3||x>10)&&(y<3||y>10))?0:1;}
export const seatOf=p=>((p-1)/6)|0,typeOf=p=>(p-1)%6;const T='pnbrqk';
function init4(){const b=new Int8Array(196),back='rnbqkbnr',backR='rnbkqbnr';
 for(let k=0;k<8;k++){const c=3+k;b[c]=1+T.indexOf(back[k]);b[14+c]=1;b[13*14+c]=13+T.indexOf(backR[k]);b[12*14+c]=13;
  b[c*14]=7+T.indexOf(backR[k]);b[c*14+1]=7;b[c*14+13]=19+T.indexOf(back[k]);b[c*14+12]=19;}return b;}
function promoSq(s,t){const x=t%14,y=(t/14)|0;return(s===0&&y===7)||(s===1&&x===7)||(s===2&&y===6)||(s===3&&x===6);}
export const MODES={ffa:[0,1,2,3],team:[0,1,0,1]},PTS=[1,3,3,5,9,0],MATE_PTS=20,PLY_CAP=200,SEATS=['South','West','North','East'];
const PD=[[0,1],[1,0],[0,-1],[-1,0]],KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],DI=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],KG=DI.concat(OR);
const on=(x,y)=>x>=0&&y>=0&&x<14&&y<14&&VALID[y*14+x]===1;
export function newMatch(mode='ffa'){if(!MODES[mode])throw new Error('mode');return {mode,team:MODES[mode].slice(),b:Array.from(init4().slice(0,196)),alive:[true,true,true,true],turn:0,ply:0,score:[0,0,0,0],over:false,winner:null,out:[],log:[]};}
const foe=(S,a,b)=>S.team[a]!==S.team[b];
function pseudo(S,b,s){const out=[];
 for(let i=0;i<196;i++){const p=b[i];if(!p||seatOf(p)!==s)continue;const t=typeOf(p),x=i%14,y=(i/14)|0;
  if(t===0){const [dx,dy]=PD[s],nx=x+dx,ny=y+dy;
   if(on(nx,ny)&&!b[ny*14+nx]){out.push([i,ny*14+nx]);const home=s===0?y===1:s===1?x===1:s===2?y===12:x===12;if(home&&on(nx+dx,ny+dy)&&!b[(ny+dy)*14+nx+dx])out.push([i,(ny+dy)*14+nx+dx]);}
   for(const sd of [-1,1]){const cx=nx+(dy?sd:0),cy=ny+(dx?sd:0);if(on(cx,cy)){const q=b[cy*14+cx];if(q&&foe(S,s,seatOf(q)))out.push([i,cy*14+cx]);}}}
  else{const dirs=t===1?KN:t===2?DI:t===3?OR:KG,slide=t>=2&&t<=4;
   for(const [dx,dy] of dirs){let nx=x+dx,ny=y+dy;while(on(nx,ny)){const q=b[ny*14+nx];if(q){if(foe(S,s,seatOf(q)))out.push([i,ny*14+nx]);break;}out.push([i,ny*14+nx]);if(!slide)break;nx+=dx;ny+=dy;}}}}
 return out;}
// is square i attacked by any living seat hostile to seat s
export function attacked(S,b,i,s){for(let e=0;e<4;e++){if(e===s||!S.alive[e]||!foe(S,s,e))continue;for(const [,t] of pseudo(S,b,e))if(t===i)return true;}return false;}
// first hostile seat attacking seat s's king (gets the mate bonus)
export function checker(S,s){const k=kingSq(S.b,s);for(let e=0;e<4;e++)if(e!==s&&S.alive[e]&&foe(S,s,e)&&pseudo(S,S.b,e).some(m=>m[1]===k))return e;return null;}
export const kingSq=(b,s)=>b.indexOf(s*6+6);
export function inCheck(S,s,b=S.b){const k=kingSq(b,s);return k>=0&&attacked(S,b,k,s);}
function apply(b,[f,t]){const n=b.slice(),p=n[f];n[t]=p;n[f]=0;if(typeOf(p)===0&&promoSq(seatOf(p),t))n[t]=seatOf(p)*6+5;return n;}
export function legal(S,s){if(!S.alive[s])return [];return pseudo(S,S.b,s).filter(m=>{const n=apply(S.b,m),k=kingSq(n,s);return k>=0&&!attacked(S,n,k,s);});}
export function nextSeat(S,from=S.turn){for(let k=1;k<=4;k++){const s=(from+k)%4;if(S.alive[s])return s;}return -1;}
function eliminate(S,s,why,by){if(!S.alive[s])return;S.alive[s]=false;S.out.push({seat:s,why,by,ply:S.ply});for(let i=0;i<196;i++)if(S.b[i]&&seatOf(S.b[i])===s)S.b[i]=0;}
function checkOver(S){const al=[0,1,2,3].filter(s=>S.alive[s]);
 if(S.mode==='team'){const teams=[...new Set(al.map(s=>S.team[s]))];if(teams.length<=1){S.over=true;S.winner={team:teams[0]??null,seats:al,why:'team'};}}
 else if(al.length<=1){S.over=true;S.winner={seat:al[0]??null,seats:al,why:'last'};}
 if(!S.over&&S.ply>=PLY_CAP){S.over=true;if(S.mode==='team'){const ts=[0,1].map(t=>[0,1,2,3].filter(s=>S.team[s]===t).reduce((a,s)=>a+S.score[s],0));S.winner={team:ts[0]===ts[1]?null:ts[0]>ts[1]?0:1,why:'cap',ts};}
  else{const top=Math.max(...al.map(s=>S.score[s])),w=al.filter(s=>S.score[s]===top);S.winner={seat:w.length===1?w[0]:null,seats:w,why:'cap'};}}
 return S.over;}
// play one move for the seat on turn; then hand the turn on, eliminating stuck seats (mate or stalemate) as they come up
export function play(S,m){if(S.over)throw new Error('over');const s=S.turn,[f,t]=m;if(!legal(S,s).some(x=>x[0]===f&&x[1]===t))throw new Error('illegal');
 const cap=S.b[t];S.b=apply(S.b,m);S.ply++;const ev={seat:s,f,t,cap:cap||0};S.log.push(ev);
 if(cap){const cs=seatOf(cap);S.score[s]+=PTS[typeOf(cap)];if(typeOf(cap)===5){S.score[s]+=MATE_PTS;eliminate(S,cs,'king',s);}}
 if(checkOver(S))return ev;
 let n=nextSeat(S,s);
 while(n>=0&&!S.over){if(legal(S,n).length){S.turn=n;break;}
  const mate=inCheck(S,n),by=mate?checker(S,n):null;if(mate)S.score[by]+=MATE_PTS;eliminate(S,n,mate?'mate':'stalemate',by);ev[mate?'mate':'stale']=(ev[mate?'mate':'stale']||[]).concat(n);
  if(checkOver(S))break;n=nextSeat(S,n);}
 return ev;}
// quick greedy AI: material, checks, avoid hanging the mover; random tiebreak
export function aiMove(S,rnd=Math.random){const s=S.turn,ms=legal(S,s);let best=null,bv=-1e9;
 for(const m of ms){const p=S.b[m[0]],c=S.b[m[1]],n=apply(S.b,m);let v=c?PTS[typeOf(c)]*10+(typeOf(c)===5?500:0):0;
  if(attacked(S,n,m[1],s))v-=PTS[typeOf(n[m[1]])]*8;
  for(let e=0;e<4;e++)if(e!==s&&S.alive[e]&&foe(S,s,e)){const k=kingSq(n,e);if(k>=0&&pseudo(S,n,s).some(x=>x[1]===k))v+=4;}
  if(typeOf(p)===0)v+=1;v+=rnd()*3;if(v>bv){bv=v;best=m;}}
 return best;}
