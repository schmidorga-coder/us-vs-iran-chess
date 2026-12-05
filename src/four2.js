// 2v2 engine v2: two-team alpha-beta (seats S,W,N,E alternate teams, so negamax per seat is exact team-vs-team),
// pseudo-legal move gen on precomputed rays, Zobrist TT, PVS + LMR, killers/history, check-extension,
// quiescence over captures (SEE-pruned) and check evasions. Board format and rules come from four.js.
import {TEAM,VALID,seatOf,initial,LN,CS,isCastle,kingSq,inCheck,promoSq,make,unmake,legal,pseudo,T} from './four.js';
export {TEAM,VALID,seatOf,initial,LN,CS,isCastle,kingSq,inCheck,promoSq,make,unmake,legal,pseudo,T,typeOf};
const typeOf=p=>(p-1)%6;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],KNd=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const on=(x,y)=>x>=0&&y>=0&&x<14&&y<14&&VALID[y*14+x]===1;
const RAY=[],KNT=[],KGT=[],PDIR=[[0,1],[1,0],[0,-1],[-1,0]],PAWNF=[],PAWNC=[],PATT=[];// PATT[s][i]: squares from which a seat-s pawn attacks i
for(let i=0;i<196;i++){const x=i%14,y=(i/14)|0;RAY.push(DIRS.map(([dx,dy])=>{const r=[];let nx=x+dx,ny=y+dy;while(on(nx,ny)){r.push(ny*14+nx);nx+=dx;ny+=dy;}return r;}));
 KNT.push(KNd.filter(([dx,dy])=>on(x+dx,y+dy)).map(([dx,dy])=>(y+dy)*14+x+dx));KGT.push(DIRS.filter(([dx,dy])=>on(x+dx,y+dy)).map(([dx,dy])=>(y+dy)*14+x+dx));}
for(let s=0;s<4;s++){const [dx,dy]=PDIR[s];PAWNF.push([]);PAWNC.push([]);PATT.push([]);for(let i=0;i<196;i++){const x=i%14,y=(i/14)|0;
 PAWNF[s].push(on(x+dx,y+dy)?(y+dy)*14+x+dx:-1);const c=[];for(const sd of [-1,1]){const cx=x+dx+(dy?sd:0),cy=y+dy+(dx?sd:0);if(on(cx,cy))c.push(cy*14+cx);}PAWNC[s].push(c);
 const a=[];for(const sd of [-1,1]){const fx=x-dx+(dy?sd:0),fy=y-dy+(dx?sd:0);if(on(fx,fy))a.push(fy*14+fx);}PATT[s].push(a);}}
const homeP=(s,i)=>{const x=i%14,y=(i/14)|0;return s===0?y===1:s===1?x===1:s===2?y===12:x===12;};
// attacked by team tm (fast)
export function attacked(b,i,tm){for(const j of KNT[i]){const q=b[j];if(q&&(q-1)%6===1&&TEAM[((q-1)/6)|0]===tm)return true;}
 for(let d=0;d<8;d++){const r=RAY[i][d];for(let k=0;k<r.length;k++){const q=b[r[k]];if(q){if(TEAM[((q-1)/6)|0]===tm){const t=(q-1)%6;if(t===4||(d<4?t===3:t===2)||(k===0&&t===5))return true;}break;}}}
 for(const s of tm===0?[0,2]:[1,3]){const pw=s*6+1;for(const j of PATT[s][i])if(b[j]===pw)return true;}return false;}
// lowest attacker value of team tm on i (0 = none)
const V=[100,305,325,500,950,20000];
function lva(b,i,tm){let lo=0;const up=v=>{if(!lo||v<lo)lo=v;};for(const s of tm===0?[0,2]:[1,3]){const pw=s*6+1;for(const j of PATT[s][i])if(b[j]===pw)return 100;}
 for(const j of KNT[i]){const q=b[j];if(q&&(q-1)%6===1&&TEAM[((q-1)/6)|0]===tm)up(305);}
 for(let d=0;d<8;d++){const r=RAY[i][d];for(let k=0;k<r.length;k++){const q=b[r[k]];if(q){if(TEAM[((q-1)/6)|0]===tm){const t=(q-1)%6;if(t===4||(d<4?t===3:t===2)||(k===0&&t===5))up(V[t]);}break;}}}return lo;}
function gen(b,s,out,n,caps){const tm=TEAM[s],lo=s*6+1,hi=s*6+6;
 for(let i=0;i<196;i++){const p=b[i];if(p<lo||p>hi)continue;const t=p-lo;
  if(t===0){const f=PAWNF[s][i];if(!caps&&f>=0&&!b[f]){out[n++]=i*256+f;if(homeP(s,i)){const f2=PAWNF[s][f];if(f2>=0&&!b[f2])out[n++]=i*256+f2;}}else if(caps&&f>=0&&!b[f]&&promoSq(s,f))out[n++]=i*256+f;
   for(const c of PAWNC[s][i]){const q=b[c];if(q&&TEAM[((q-1)/6)|0]!==tm)out[n++]=i*256+c;}}
  else if(t===1||t===5){for(const j of t===1?KNT[i]:KGT[i]){const q=b[j];if(q){if(TEAM[((q-1)/6)|0]!==tm)out[n++]=i*256+j;}else if(!caps)out[n++]=i*256+j;}}
  else{const d0=t===2?4:0,d1=t===3?4:8;for(let d=d0;d<d1;d++){const r=RAY[i][d];for(let k=0;k<r.length;k++){const j=r[k],q=b[j];if(q){if(TEAM[((q-1)/6)|0]!==tm)out[n++]=i*256+j;break;}if(!caps)out[n++]=i*256+j;}}}}
 if(!caps&&b[196+s]){for(let j=0;j<2;j++){if(!(b[196+s]&(1<<j)))continue;const c=CS[s][j];if(b[c.k]!==s*6+6||b[c.r]!==s*6+4)continue;if(c.emp.some(i=>b[i]))continue;if(attacked(b,c.k,1-tm)||c.pass.some(i=>attacked(b,i,1-tm)))continue;out[n++]=c.k*256+c.kt;}}
 return n;}
// ---- Zobrist ----
let seed=0x9e3779b9;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0;};
const ZP=new Int32Array(25*196).map(rnd),ZP2=new Int32Array(25*196).map(rnd),ZS=new Int32Array(4).map(rnd),ZR=new Int32Array(256).map(rnd);
function hashOf(b){let h=0,h2=0;for(let i=0;i<196;i++){const p=b[i];if(p){h^=ZP[p*196+i];h2^=ZP2[p*196+i];}}return [h,h2];}
// ---- eval (from team tm's view) ----
const CEN=new Float32Array(196);for(let i=0;i<196;i++){const x=i%14,y=(i/14)|0;CEN[i]=7-Math.max(Math.abs(x-6.5),Math.abs(y-6.5));}
const adv=(s,i)=>{const x=i%14,y=(i/14)|0;return s===0?y-1:s===1?x-1:s===2?12-y:12-x;};
const KS=new Int16Array(4);
export const W={pawn:8,kn:6,bi:4,rq:2,shield:10,near:9,kingOpen:12,devl:10,hang:0.25,mob:0};
// 1.9 nation doctrines: per-seat style multipliers (aggression = pressure on enemy kings, defence = king shelter, pawn = pawn storms, centre = piece centralisation)
export const STYLES={us:{name:'Combined Arms',agg:1,def:1,pawn:1,cen:1.1},ir:{name:'Fortress',agg:.85,def:1.45,pawn:.9,cen:1},ru:{name:'Shock Assault',agg:1.55,def:.8,pawn:1.15,cen:.9},cn:{name:'Positional Squeeze',agg:.9,def:1.1,pawn:1.3,cen:1.35},
 il:{name:'Precision Strike',agg:1.35,def:1,pawn:.9,cen:1.15},uk:{name:'Steady Line',agg:1,def:1.2,pawn:1,cen:1.1},kp:{name:'Human Wave',agg:1.6,def:.7,pawn:1.35,cen:.85},fr:{name:'Manoeuvre',agg:1.05,def:1,pawn:.95,cen:1.3},
 tr:{name:'Bastion',agg:.95,def:1.35,pawn:1,cen:1},in:{name:'Pawn Phalanx',agg:.95,def:1.1,pawn:1.4,cen:1.05},sa:{name:'Desert Shield',agg:.9,def:1.4,pawn:.95,cen:1.05},br:{name:'Jogo Bonito',agg:1.35,def:.85,pawn:.9,cen:1.15}};
const SA=new Float32Array(4).fill(1),SD=new Float32Array(4).fill(1),SPW=new Float32Array(4).fill(1),SCN=new Float32Array(4).fill(1);
export let STYLE_K=.5;export function setStyleK(k){STYLE_K=k;}
const sk=v=>1+((v??1)-1)*STYLE_K;
export function setStyle(st){for(let s=0;s<4;s++){const o=(st&&st[s])||{};SA[s]=sk(o.agg);SD[s]=sk(o.def);SPW[s]=sk(o.pawn);SCN[s]=sk(o.cen);}}
export const styleOf=s=>({agg:SA[s],def:SD[s],pawn:SPW[s],cen:SCN[s]});
function evalT(b,tm){let sc=0;for(let s=0;s<4;s++)KS[s]=-1;for(let i=0;i<196;i++){const p=b[i];if(p&&(p-1)%6===5)KS[((p-1)/6)|0]=i;}
 for(let i=0;i<196;i++){const p=b[i];if(!p)continue;const s=((p-1)/6)|0,t=(p-1)%6,mt=TEAM[s];let v=V[t];
  if(t===0){const a=adv(s,i);v+=(a*W.pawn+(a>=4?(a-3)*a*2:0))*SPW[s];}
  else if(t<5){v+=CEN[i]*(t===1?W.kn:t===2?W.bi:W.rq)*SCN[s];if((t===1||t===2)&&adv(s,i)===0)v-=W.devl;
   // pressure near enemy kings
   for(const s2 of mt===0?[1,3]:[0,2]){const k=KS[s2];if(k<0)continue;const dx=Math.abs(k%14-i%14),dy=Math.abs(((k/14)|0)-((i/14)|0));if(Math.max(dx,dy)<=2)v+=W.near*(t===4?2:1)*SA[s];}}
  else{let sh=0;for(const j of KGT[i]){const q=b[j];if(q&&TEAM[((q-1)/6)|0]===mt)sh++;}v=sh*W.shield*SD[s];
   // open lines toward the king: count empty diagonal/orthogonal first steps that are attacked
   let op=0;for(const j of KGT[i])if(!b[j]&&attacked(b,j,1-mt))op++;v-=op*W.kingOpen*SD[s];}
  sc+=mt===tm?v:-v;}return sc;}
// ---- search state ----
const MATE=1e6,MAXP=64;let nodes=0,deadline=0,stopped=false,H1=0,H2=0;
const TTN=1<<20,TK=new Int32Array(TTN),TK2=new Int32Array(TTN),TM=new Int32Array(TTN),TV=new Int32Array(TTN),TD=new Int8Array(TTN),TF=new Int8Array(TTN);
const MV=[],SC=[];for(let p=0;p<MAXP+8;p++){MV.push(new Int32Array(512));SC.push(new Int32Array(512));}
const KIL=new Int32Array(MAXP*2),HIS=new Int32Array(65536);
function mk(b,m){const f=m>>8,t=m&255,p=b[f],c=b[t];H1^=ZP[p*196+f];H2^=ZP2[p*196+f];if(c){H1^=ZP[c*196+t];H2^=ZP2[c*196+t];}
 let rk=-1,rt=-1;if((p-1)%6===5&&Math.abs(f-t)!==1&&Math.abs(f-t)!==14&&Math.abs(f-t)!==13&&Math.abs(f-t)!==15){const st=((p-1)/6)|0;for(const q of CS[st])if(q.k===f&&q.kt===t){rk=q.r;rt=q.rt;}}
 const rp=rk>=0?b[rk]:0;const u=make(b,m);const np=b[t];H1^=ZP[np*196+t];H2^=ZP2[np*196+t];if(rk>=0&&!b[rk]&&b[rt]===rp){H1^=ZP[rp*196+rk]^ZP[rp*196+rt];H2^=ZP2[rp*196+rk]^ZP2[rp*196+rt];}return u;}
function um(b,m,u,h1,h2){unmake(b,m,u);H1=h1;H2=h2;}
const key=(b,s)=>[H1^ZS[s]^ZR[b[196]|b[197]<<2|b[198]<<4|b[199]<<6],H2^ZS[s]];
function msc(b,m,ttm,ply){if(m===ttm)return 1<<30;const c=b[m&255];if(c)return (1<<26)+V[(c-1)%6]*16-V[(b[m>>8]-1)%6]/8|0;if(m===KIL[ply*2])return 1<<25;if(m===KIL[ply*2+1])return (1<<25)-1;return HIS[m&65535];}
function sortMv(b,ply,n,ttm){const M=MV[ply],S=SC[ply];for(let i=0;i<n;i++)S[i]=msc(b,M[i],ttm,ply);
 for(let i=1;i<n;i++){const m=M[i],v=S[i];let j=i-1;while(j>=0&&S[j]<v){M[j+1]=M[j];S[j+1]=S[j];j--;}M[j+1]=m;S[j+1]=v;}}
function qs(b,s,a,be,ply,qd){nodes++;if((nodes&1023)===0&&Date.now()>deadline){stopped=true;}if(stopped)return 0;
 const tm=TEAM[s],k=kingSq(b,s),chk=k>=0&&attacked(b,k,1-tm);
 if(ply>=MAXP)return evalT(b,tm);
 let bestv=-MATE+ply;if(!chk){const sp=evalT(b,tm);if(sp>=be)return sp;if(sp>a)a=sp;bestv=sp;if(qd<=0)return sp;}else if(qd<-3)return evalT(b,tm);
 const n=gen(b,s,MV[ply],0,!chk);sortMv(b,ply,n,0);const M=MV[ply];const h1=H1,h2=H2;let legalN=0;
 for(let i=0;i<n;i++){const m=M[i],t=m&255,c=b[t];if(c&&(c-1)%6===5)return MATE/2;
  if(!chk&&c){const av=V[(b[m>>8]-1)%6];if(av>V[(c-1)%6]&&lva(b,t,1-tm))continue;}// SEE-lite prune: losing capture into a defended square
  const u=mk(b,m);if(k>=0&&attacked(b,(m>>8)===k?t:k,1-tm)){um(b,m,u,h1,h2);continue;}legalN++;
  const v=-qs(b,(s+1)%4,-be,-a,ply+1,qd-1);um(b,m,u,h1,h2);if(stopped)return 0;if(v>bestv)bestv=v;if(v>a){a=v;if(a>=be)break;}}
 if(chk&&!legalN)return -MATE+ply;return bestv;}
function nm(b,s,d,a,be,ply,pv){if(stopped)return 0;if(d<=0)return qs(b,s,a,be,ply,4);nodes++;if((nodes&1023)===0&&Date.now()>deadline){stopped=true;return 0;}
 const tm=TEAM[s],k=kingSq(b,s),chk=k>=0&&attacked(b,k,1-tm);if(chk)d++;// check extension
 const [k1,k2]=key(b,s),ix=k1&(TTN-1);let ttm=0;
 if(TK[ix]===k1&&TK2[ix]===k2){ttm=TM[ix];if(!pv&&TD[ix]>=d){const v=TV[ix],f=TF[ix];if(f===0||(f===1&&v>=be)||(f===2&&v<=a))return v;}}
 const M=MV[ply],n=gen(b,s,M,0,false);
 for(let i=0;i<n;i++){const c=b[M[i]&255];if(c&&(c-1)%6===5)return MATE/2;}
 sortMv(b,ply,n,ttm);const h1=H1,h2=H2,a0=a;let bv=-2*MATE,bm=0,cnt=0;
 for(let i=0;i<n;i++){const m=M[i],t=m&255,cap=b[t];const u=mk(b,m);if(k>=0&&attacked(b,(m>>8)===k?t:k,1-tm)){um(b,m,u,h1,h2);continue;}cnt++;
  let v;if(cnt===1)v=-nm(b,(s+1)%4,d-1,-be,-a,ply+1,pv);
  else{let r=0;if(d>=3&&cnt>3&&!cap&&!chk&&m!==KIL[ply*2]&&m!==KIL[ply*2+1])r=cnt>10&&d>=5?2:1;
   v=-nm(b,(s+1)%4,d-1-r,-a-1,-a,ply+1,false);if(v>a&&r)v=-nm(b,(s+1)%4,d-1,-a-1,-a,ply+1,false);if(v>a&&v<be)v=-nm(b,(s+1)%4,d-1,-be,-a,ply+1,pv);}
  um(b,m,u,h1,h2);if(stopped)return 0;
  if(v>bv){bv=v;bm=m;}if(v>a){a=v;if(a>=be){if(!cap){if(KIL[ply*2]!==m){KIL[ply*2+1]=KIL[ply*2];KIL[ply*2]=m;}HIS[m&65535]+=d*d;}break;}}}
 if(!cnt)return chk?-MATE+ply:0;
 TK[ix]=k1;TK2[ix]=k2;TM[ix]=bm;TV[ix]=bv;TD[ix]=d;TF[ix]=bv>=be?1:bv<=a0?2:0;return bv;}
// levels: d = max seats searched (one round = 4 seats), ms = time budget
export const LV=[{d:2,ms:250,rand:.3},{d:4,ms:500,rand:.06},{d:6,ms:1000},{d:8,ms:2000},{d:14,ms:3500}];
export const INFO={depth:0,nodes:0,score:0};
export function best(bIn,s,lvl,ctx={}){if(Array.isArray(ctx))ctx={avoid:ctx};if(ctx.avoid&&!Array.isArray(ctx.avoid)&&ctx.avoid.avoid)ctx={...ctx.avoid,...ctx,avoid:ctx.avoid.avoid};const b=Int8Array.from(bIn),L=LV[lvl];setStyle(ctx.style||null);const ms=legal(b,s);if(!ms.length)return null;
 if(L.rand&&Math.random()<L.rand){const tm=TEAM[s],safe=ms.filter(m=>{const u=make(b,m),t=m&255,ok=!attacked(b,t,1-tm);unmake(b,m,u);return ok;});const pool=safe.length?safe:ms;return pool[Math.random()*pool.length|0];}
 const t0=Date.now();deadline=t0+L.ms;nodes=0;stopped=false;KIL.fill(0);HIS.fill(0);[H1,H2]=hashOf(b);
 const pen=new Map();for(const m of ms){let p=0;if(ctx.avoid&&(ctx.avoid.has?ctx.avoid.has(m):Array.prototype.includes.call(ctx.avoid,m)))p+=30;
  if(ctx.checks>=3&&!b[m&255]){const u=make(b,m);if([1,3].some(k=>inCheck(b,(s+k)%4)))p+=12*(ctx.checks-2);unmake(b,m,u);}if(p)pen.set(m,p);}
 const order=ms.slice();for(let i=order.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]];}
 let bestM=order[0],bestV=0,depth=0;const sc=new Map();
 for(let d=1;d<=L.d;d++){let a=-2*MATE,bm=bestM;const h1=H1,h2=H2;
  order.sort((x,y)=>(x===bestM?-1:y===bestM?1:(sc.get(y)??-3*MATE)-(sc.get(x)??-3*MATE)));
  let first=true;for(const m of order){const u=mk(b,m);let v;
   if(first)v=-nm(b,(s+1)%4,d-1,-2*MATE,2*MATE,1,true);else{v=-nm(b,(s+1)%4,d-1,-a-1,-a,1,false);if(v>a&&!stopped)v=-nm(b,(s+1)%4,d-1,-2*MATE,-a,1,true);}
   um(b,m,u,h1,h2);if(stopped)break;first=false;if(Math.abs(v)<MATE-1000)v-=pen.get(m)||0;sc.set(m,v);if(v>a){a=v;bm=m;}}
  if(stopped&&first)break;bestM=bm;bestV=a;depth=d;if(stopped)break;if(a>MATE-500)break;if(Date.now()-t0>L.ms*.45)break;}
 INFO.depth=depth;INFO.nodes=nodes;INFO.score=bestV;INFO.ms=Date.now()-t0;return bestM;}
// test hooks
export const _gen=(b,s)=>{const o=new Int32Array(512);return Array.from(o.subarray(0,gen(b,s,o,0,false)));};
export const _hashCheck=(b,m)=>{[H1,H2]=hashOf(b);const u=mk(b,m);const [a,c]=hashOf(b);const ok=a===H1&&c===H2;unmake(b,m,u);return ok;};
