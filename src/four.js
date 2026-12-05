// 4-player teams chess on a 14x14 cross board. Seats: 0 South(Red) 1 West(Blue) 2 North(Yellow) 3 East(Green). Teams: 0+2 vs 1+3. Turn order 0,1,2,3 (clockwise).
export const TEAM=[0,1,0,1],T='pnbrqk';
export const VALID=new Uint8Array(196);for(let i=0;i<196;i++){const x=i%14,y=(i/14)|0;VALID[i]=((x<3||x>10)&&(y<3||y>10))?0:1;}
const PD=[[0,1],[1,0],[0,-1],[-1,0]];
export const seatOf=p=>((p-1)/6)|0,typeOf=p=>(p-1)%6;
const on=(x,y)=>x>=0&&y>=0&&x<14&&y<14&&VALID[y*14+x]===1;
export function initial(){const b=new Int8Array(200),back='rnbqkbnr',backR='rnbkqbnr';
 for(let k=0;k<8;k++){const c=3+k;b[c]=1+T.indexOf(back[k]);b[14+c]=1;b[13*14+c]=13+T.indexOf(backR[k]);b[12*14+c]=13;
  b[c*14]=7+T.indexOf(backR[k]);b[c*14+1]=7;b[c*14+13]=19+T.indexOf(back[k]);b[c*14+12]=19;}
 b.fill(3,196);return b;}
// castling: b[196+s] rights bits (1=rook at line 3, 2=rook at line 10). King moves two squares toward the rook; rook lands on the square crossed.
export const LN=(s,k)=>s===0?k:s===1?k*14:s===2?182+k:k*14+13,KH=[7,6,6,7];
export const CS=[0,1,2,3].map(s=>[3,10].map(r=>{const k=KH[s],d=r>k?1:-1,emp=[];for(let i=k+d;i!==r;i+=d)emp.push(LN(s,i));return{k:LN(s,k),r:LN(s,r),kt:LN(s,k+2*d),rt:LN(s,k+d),emp,pass:[LN(s,k+d)]};}));
const HOME=new Map();for(let s=0;s<4;s++){HOME.set(CS[s][0].k,[s,3]);HOME.set(CS[s][0].r,[s,1]);HOME.set(CS[s][1].r,[s,2]);}
const KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],DI=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],KG=DI.concat(OR);
export function pseudo(b,s,out=[],capsOnly=false){const tm=TEAM[s];
 for(let i=0;i<196;i++){const p=b[i];if(!p||seatOf(p)!==s)continue;const t=typeOf(p),x=i%14,y=(i/14)|0;
  if(t===0){const [dx,dy]=PD[s],nx=x+dx,ny=y+dy;
   if(!capsOnly&&on(nx,ny)&&!b[ny*14+nx]){out.push(i*256+ny*14+nx);const home=s===0?y===1:s===1?x===1:s===2?y===12:x===12;if(home&&on(nx+dx,ny+dy)&&!b[(ny+dy)*14+nx+dx])out.push(i*256+(ny+dy)*14+nx+dx);}
   for(const sd of [-1,1]){const cx=nx+(dy?sd:0),cy=ny+(dx?sd:0);if(on(cx,cy)){const q=b[cy*14+cx];if(q&&TEAM[seatOf(q)]!==tm)out.push(i*256+cy*14+cx);}}}
  else{const dirs=t===1?KN:t===2?DI:t===3?OR:KG,slide=t>=2&&t<=4;
   for(const [dx,dy] of dirs){let nx=x+dx,ny=y+dy;while(on(nx,ny)){const q=b[ny*14+nx];if(q){if(TEAM[seatOf(q)]!==tm)out.push(i*256+ny*14+nx);break;}if(!capsOnly)out.push(i*256+ny*14+nx);if(!slide)break;nx+=dx;ny+=dy;}}}}
 if(!capsOnly&&b[196+s]){const tm2=1-tm;for(let j=0;j<2;j++){if(!(b[196+s]&(1<<j)))continue;const c=CS[s][j];if(b[c.k]!==s*6+6||b[c.r]!==s*6+4)continue;if(c.emp.some(i=>b[i]))continue;if(attacked(b,c.k,tm2)||c.pass.some(i=>attacked(b,i,tm2)))continue;out.push(c.k*256+c.kt);}}
 return out;}
export const isCastle=(b,m)=>{const f=m>>8,t=m&255,p=b[f];return typeOf(p)===5&&b.length>196&&CS[seatOf(p)].some(c=>c.k===f&&c.kt===t);};
export function attacked(b,i,tm){const x=i%14,y=(i/14)|0;
 for(const [dx,dy] of KN){const nx=x+dx,ny=y+dy;if(on(nx,ny)){const q=b[ny*14+nx];if(q&&typeOf(q)===1&&TEAM[seatOf(q)]===tm)return true;}}
 for(const [dx,dy] of KG){let nx=x+dx,ny=y+dy,d=1;const dg=dx&&dy;
  while(on(nx,ny)){const q=b[ny*14+nx];if(q){if(TEAM[seatOf(q)]===tm){const t=typeOf(q);if(t===4||(dg?t===2:t===3)||(d===1&&t===5))return true;
     if(d===1&&t===0&&dg){const [px,py]=PD[seatOf(q)];if(py?-dy===py:-dx===px)return true;}}break;}nx+=dx;ny+=dy;d++;}}
 return false;}
export function kingSq(b,s){const k=s*6+6;for(let i=0;i<196;i++)if(b[i]===k)return i;return -1;}
export function inCheck(b,s){const k=kingSq(b,s);return k>=0&&attacked(b,k,1-TEAM[s]);}
export function promoSq(s,t){const x=t%14,y=(t/14)|0;return(s===0&&y===7)||(s===1&&x===7)||(s===2&&y===6)||(s===3&&x===6);}
export function make(b,m){const f=m>>8,t=m&255,p=b[f],c=b[t];let R=0,cs=0;if(b.length>196){R=b[196]|b[197]<<2|b[198]<<4|b[199]<<6;
  if(typeOf(p)===5){const st=seatOf(p);for(let j=0;j<2;j++){const q=CS[st][j];if(q.k===f&&q.kt===t&&b[q.r]===st*6+4){b[q.rt]=b[q.r];b[q.r]=0;cs=1;}}}
  for(const sq of [f,t]){const h=HOME.get(sq);if(h)b[196+h[0]]&=~h[1];}}
 b[t]=p;b[f]=0;if(typeOf(p)===0&&promoSq(seatOf(p),t))b[t]=seatOf(p)*6+5;return p|(c<<8)|(R<<16)|(cs<<24);}
export function unmake(b,m,u){const f=m>>8,t=m&255;b[f]=u&255;b[t]=(u>>8)&255;if(b.length>196){const R=(u>>16)&255;b[196]=R&3;b[197]=R>>2&3;b[198]=R>>4&3;b[199]=R>>6&3;
  if(u>>24&1){const p=u&255,st=seatOf(p);for(const q of CS[st])if(q.k===f&&q.kt===t){b[q.r]=b[q.rt];b[q.rt]=0;}}}}
export function legal(b,s){const out=[];for(const m of pseudo(b,s)){const u=make(b,m);if(!inCheck(b,s))out.push(m);unmake(b,m,u);}return out;}
// ---- search: two-team negamax (seats alternate teams), alpha-beta, MVV-LVA, iterative deepening, quiescence ----
const V=[100,300,330,500,950,20000];
function evalT(b,tm){let s=0;for(let i=0;i<196;i++){const p=b[i];if(!p)continue;const st=seatOf(p),t=typeOf(p),x=i%14,y=(i/14)|0;let v=V[t];
  if(t===0)v+=(st===0?y-1:st===1?x-1:st===2?12-y:12-x)*7;else if(t<5){v+=(7-Math.max(Math.abs(x-6.5),Math.abs(y-6.5)))*(t===1?5:3);}
  else{let sh=0,dang=0;for(const [dx,dy] of KG){const nx=x+dx,ny=y+dy;if(!on(nx,ny))continue;const q=b[ny*14+nx];if(q&&TEAM[seatOf(q)]===TEAM[st])sh++;if(attacked(b,ny*14+nx,1-TEAM[st]))dang++;}v=sh*9-dang*14;if(attacked(b,i,1-TEAM[st]))v-=45;}
  s+=TEAM[st]===tm?v:-v;}return s;}
const MATE=1e6;let nodes=0,deadline=0;class Stop{}
const score=(b,m)=>{const c=b[m&255];return c?V[typeOf(c)]*10-V[typeOf(b[m>>8])]/10:0;};
const KIL=[],HIS=new Int32Array(65536);let TT=new Map();
function hashB(b,s){let h=(2166136261^s^((b[196]|b[197]<<2|b[198]<<4|b[199]<<6)<<3))>>>0;for(let i=0;i<196;i++){const p=b[i];if(p)h=Math.imul(h^(p*197+i),16777619);}return h>>>0;}
function order(b,ms,first,ply=-1){const k=ply>=0?KIL[ply]:null;const sc=m=>m===first?1e9:(b[m&255]?score(b,m)+1e6:(k&&(m===k[0]||m===k[1])?5e5:HIS[m]));ms.sort((a,c)=>sc(c)-sc(a));return ms;}
function qs(b,s,a,be,d){const sp=evalT(b,TEAM[s]);if(sp>=be||d<=0)return sp;if(sp>a)a=sp;
 for(const m of order(b,pseudo(b,s,[],true))){const c=b[m&255];if(typeOf(c)===5)return MATE/2;const u=make(b,m);const v=-qs(b,(s+1)%4,-be,-a,d-1);unmake(b,m,u);if(v>a){a=v;if(a>=be)break;}}return a;}
function nm(b,s,d,a,be,ply){if((++nodes&511)===0&&Date.now()>deadline)throw new Stop();
 const ms=legal(b,s);if(!ms.length)return inCheck(b,s)?-MATE+ply:0;if(d<=0)return qs(b,s,a,be,3);
 const h=hashB(b,s),e=TT.get(h),a0=a;let ttm=0;if(e){ttm=e.m;if(e.d>=d&&Math.abs(e.v)<MATE-1000){if(e.f===0)return e.v;if(e.f===1&&e.v>=be)return e.v;if(e.f===2&&e.v<=a)return e.v;}}
 let bm=0,bv=-2*MATE;for(const m of order(b,ms,ttm,ply)){const u=make(b,m);const v=-nm(b,(s+1)%4,d-1,-be,-a,ply+1);unmake(b,m,u);if(v>bv){bv=v;bm=m;}if(v>a){a=v;if(a>=be){if(!b[m&255]){const k=KIL[ply]||(KIL[ply]=[0,0]);if(k[0]!==m){k[1]=k[0];k[0]=m;}HIS[m]+=d*d;}break;}}}
 if(TT.size>300000)TT=new Map();TT.set(h,{d,v:bv,f:bv>=be?1:bv<=a0?2:0,m:bm});return bv;}
// depth counts seats: d<4 never sees the second opponent's reply, so stronger levels search past a full round
export const LV=[{d:1,ms:250,rand:.4},{d:3,ms:600,rand:.1},{d:4,ms:1200},{d:6,ms:2000},{d:9,ms:3200}];
// lowest-value attacker of square i from one seat (0 if none)
function minAtt(b,i,seat){let lo=0;for(const m of pseudo(b,seat,[],true))if((m&255)===i){const v=V[typeOf(b[m>>8])];if(!lo||v<lo)lo=v;}return lo;}
// root-only sanity terms the shallow 4-seat search misses: pieces left en prise to the very next (enemy) seat,
// bad trades by static exchange, and check spam without progress
function rootPen(b,s,m,ctx){const tm=TEAM[s],nx=(s+1)%4,t=m&255,cap=b[t],mover=typeOf(b[m>>8]);let pen=0;const chkBefore=inCheck(b,nx);
 const u=make(b,m);

 const givesChk=[1,3].some(k=>inCheck(b,(s+k)%4)),mate=!legal(b,nx).length&&inCheck(b,nx);unmake(b,m,u);
 if(givesChk&&!cap&&!mate&&ctx.checks>=3)pen+=12*(ctx.checks-2);
 if(ctx.avoid&&(ctx.avoid.has?ctx.avoid.has(m):Array.prototype.includes.call(ctx.avoid,m)))pen+=40;
 if(mover===4&&ctx.ply!=null&&ctx.ply<6&&!cap)pen+=20;
 return pen;}
export function best(bIn,s,lvl,ctx={}){if(Array.isArray(ctx))ctx={avoid:ctx};if(ctx.avoid&&!Array.isArray(ctx.avoid)&&ctx.avoid.avoid)ctx={...ctx.avoid,...ctx,avoid:ctx.avoid.avoid};const b=Int8Array.from(bIn),L=LV[lvl],ms=legal(b,s);if(!ms.length)return null;
 if(L.rand&&Math.random()<L.rand){// a casual move, but not a free piece: skip moves that drop the mover to an undefended attack
  const tm=TEAM[s],safe=ms.filter(m=>{const u=make(b,m),t=m&255,ok=!attacked(b,t,1-tm)||attacked(b,t,tm)&&typeOf(b[t])<4;unmake(b,m,u);return ok;});const pool=safe.length?safe:ms;return pool[Math.random()*pool.length|0];}
 for(let i=ms.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ms[i],ms[j]]=[ms[j],ms[i]];}const PEN=new Map();if(lvl>=1)for(const m of ms)PEN.set(m,rootPen(b,s,m,ctx));deadline=Date.now()+L.ms;nodes=0;TT=new Map();KIL.length=0;HIS.fill(0);let bestM=ms[Math.random()*ms.length|0],depth=0;
 try{for(let d=1;d<=L.d;d++){let a=-2*MATE,bm=bestM;for(const m of order(b,ms.slice(),bestM)){const u=make(b,m);let v;try{v=-nm(b,(s+1)%4,d-1,-2*MATE,-a,1);if(Math.abs(v)<MATE-1000)v-=PEN.get(m)||0;}finally{unmake(b,m,u);}if(v>a){a=v;bm=m;}}bestM=bm;depth=d;if(a>MATE-500)break;}}catch(e){if(!(e instanceof Stop))throw e;}
 INFO.depth=depth;INFO.nodes=nodes;return bestM;}
export const INFO={depth:0,nodes:0};
