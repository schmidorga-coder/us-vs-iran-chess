// 10.41: pure (DOM-free) globe texture maths, shared by globe.js (fallback) and the globe worker.
// Moved verbatim out of globe.js; the pixel output is unchanged.
import {REGIONS,vec,WN,byId} from './world.mjs';
export const TW=1024,TH=512;const TC={plains:[96,128,62],desert:[196,168,112],mountain:[122,108,90],forest:[46,92,52],arctic:[226,232,238],islands:[86,140,84],urban:[118,118,104]};
function hash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function vnoise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,s=t=>t*t*(3-2*t),u=s(fx),v=s(fy),w=s(fz);let r=0;
 for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2&1;r+=hash(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r;}
const fbm=(x,y,z)=>{let s=0,a=.5,f=1;for(let o=0;o<5;o++){s+=a*vnoise(x*f,y*f,z*f);f*=2.03;a*=.5;}return s;};
let BASE=null;export const setBase=x=>{BASE=x;};// cached: land mask, nearest region, shade
export function bake(){if(BASE)return BASE;const P=REGIONS.map(r=>vec(r)),land=new Float32Array(TW*TH),near=new Uint8Array(TW*TH);
 for(let y=0;y<TH;y++){const la=(.5-y/TH)*Math.PI;for(let x=0;x<TW;x++){const lo=(x/TW-.5)*2*Math.PI,cx=Math.cos(la)*Math.cos(lo),cy=Math.sin(la),cz=-Math.cos(la)*Math.sin(lo);
  let best=0,bd=-2,v=0;for(let i=0;i<P.length;i++){const d=cx*P[i][0]+cy*P[i][1]+cz*P[i][2];if(d>bd){bd=d;best=i;}const t=REGIONS[i].terr==='islands'?.12:.26;const a=Math.acos(Math.min(1,d));v+=Math.exp(-(a*a)/(t*t));}
  const n=fbm(cx*3+9,cy*3+9,cz*3+9);const k=y*TW+x;land[k]=v*.9+(n-.5)*1.3+(Math.abs(cy)>.93?.6:0);near[k]=best;}}
 BASE={land,near};return BASE;}
// 10.3 hi-res paint: the 1024 region bake is upsampled to 2048x1024 and given fine terrain detail, beaches, shallows, snowcaps and hillshade
export const PW=2048,PH=1024;let DET=null;
export function detail(){if(DET)return DET;const {land}=bake();const h=new Float32Array(PW*PH),L=new Float32Array(PW*PH);
 for(let y=0;y<PH;y++){const la=(.5-y/PH)*Math.PI,cl=Math.cos(la),cy=Math.sin(la),by=Math.min(TH-1,y/2),y0=by|0,y1=Math.min(TH-1,y0+1),fy=by-y0;
  for(let x=0;x<PW;x++){const lo=(x/PW-.5)*2*Math.PI,cx=cl*Math.cos(lo),cz=-cl*Math.sin(lo),bx=x/2,x0=bx|0,x1=(x0+1)%TW,fx=bx-x0;
   const l=(land[y0*TW+x0]*(1-fx)+land[y0*TW+x1]*fx)*(1-fy)+(land[y1*TW+x0]*(1-fx)+land[y1*TW+x1]*fx)*fy;
   const n1=vnoise(cx*22+3,cy*22+3,cz*22+3),n2=vnoise(cx*55+7,cy*55+7,cz*55+7),r=1-Math.abs(vnoise(cx*12+1,cy*12+1,cz*12+1)*2-1);
   const k=y*PW+x;L[k]=l+(n1-.5)*.08;h[k]=n1*.55+n2*.25+r*r*.5;}}
 DET={h,L};return DET;}
const SH=[10,38,72],SHL=[40,104,124];
const BL=[[0,0],[14,0],[-14,0],[0,14],[0,-14],[10,10],[-10,-10],[10,-10],[-10,10]];
export function paintRGBA(own,hi){const {near}=bake(),{h,L}=detail();const d=new Uint8ClampedArray(PW*PH*4);
 const oc={};for(const n in WN){const hx=WN[n].col;oc[n]=[parseInt(hx.slice(1,3),16),parseInt(hx.slice(3,5),16),parseInt(hx.slice(5,7),16)];}
 const ni=(x,y)=>near[Math.min(TH-1,y>>1)*TW+((x>>1)%TW)];
 for(let y=0;y<PH;y++){const lat=Math.abs(.5-y/PH)*2;for(let x=0;x<PW;x++){const k=y*PW+x,i=k*4,l=L[k],hh=h[k];
  if(l<.42){const deep=Math.max(0,Math.min(1,(.42-l)*2.4)),w=1-deep;let r=SH[0]+(SHL[0]-SH[0])*w*w,gg=SH[1]+(SHL[1]-SH[1])*w*w,b=SH[2]+(SHL[2]-SH[2])*w*w;const ripple=(hh-.6)*10;
   if(l>.395){const f=(l-.395)/.025;r+=50*f;gg+=70*f;b+=48*f;}if(lat>.86){const f=Math.min(1,(lat-.86)*8);r+=(210-r)*f;gg+=(222-gg)*f;b+=(232-b)*f;}d[i]=r+ripple;d[i+1]=gg+ripple;d[i+2]=b+ripple;}
  else{const id=ni(x,y),rg=REGIONS[id];let r=0,gg=0,b=0;for(const [ox,oy] of BL){const bc=TC[REGIONS[ni((x+ox+PW)%PW,Math.max(0,Math.min(PH-1,y+oy)))].terr];r+=bc[0];gg+=bc[1];b+=bc[2];}r/=BL.length;gg/=BL.length;b/=BL.length;const eq=1-lat;r+=(eq*14-6);gg+=(eq*6-2);b-=eq*8;const pn=Math.sin(x*.011+hh*3.1)*Math.cos(y*.013-hh*2.3)*.05;const v=.9+hh*.16+pn;
   if(rg.terr==='mountain'||hh>1.05){const m=Math.min(1,Math.max(0,(hh-.85)*2));r+=(150-r)*m;gg+=(138-gg)*m;b+=(122-b)*m;if(hh>1.15||lat>.6){const sn=Math.min(1,(hh-1.05)*4+(lat-.6)*3);if(sn>0){r+=(240-r)*sn;gg+=(244-gg)*sn;b+=(248-b)*sn;}}}
   if(rg.terr==='forest'){const f=hh*.5;r*=1-f*.3;gg*=1-f*.1;}
   if(rg.terr==='desert'){const dn=Math.sin(x*.09+hh*9)*.06;r*=1+dn;gg*=1+dn;}
   if(l<.452){const f=1-(l-.42)/.032;r+=(214-r)*f*.8;gg+=(196-gg)*f*.8;b+=(150-b)*f*.8;}
   if(lat>.82){const f=Math.min(1,(lat-.82)*7);r+=(236-r)*f;gg+=(240-gg)*f;b+=(246-b)*f;}
   const o=oc[own?.[rg.id]],a=own&&o?(hi&&hi.has(rg.id)?.42:.24):0;
   for(const [j,cv] of [[0,r],[1,gg],[2,b]]){const tint=o?o[j]:cv;d[i+j]=Math.min(255,(cv*(1-a)+tint*a)*v);}
   if(own){const nx=ni(x+2,y),ny=ni(x,y+2);if((nx!==id||ny!==id)){const ob=REGIONS[nx!==id?nx:ny];if(own[ob.id]!==own[rg.id]){d[i]=d[i+1]=d[i+2]=240;}else{d[i]*=.82;d[i+1]*=.82;d[i+2]*=.82;}}}}
  d[i+3]=255;}}
 return d;}
export function normalRGBA(){const {h,L}=detail();const d=new Uint8ClampedArray(PW*PH*4);
 const H=k=>L[k]<.42?0:h[k]*.6+(L[k]-.42)*.8;
 for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const k=y*PW+x,xl=y*PW+(x+PW-1)%PW,xr=y*PW+(x+1)%PW,yu=Math.max(0,y-1)*PW+x,yd=Math.min(PH-1,y+1)*PW+x;
  let nx=(H(xl)-H(xr))*6,ny=(H(yd)-H(yu))*6,nz=1;const m=Math.hypot(nx,ny,nz);const i=k*4;d[i]=(nx/m*.5+.5)*255;d[i+1]=(ny/m*.5+.5)*255;d[i+2]=(nz/m*.5+.5)*255;d[i+3]=255;}
 return d;}
export function roughRGBA(){const {land}=bake();const d=new Uint8ClampedArray(TW*TH*4);
 for(let k=0;k<TW*TH;k++){const v=land[k]<.42?125:land[k]<.48?170:235;d[k*4]=d[k*4+1]=d[k*4+2]=v;d[k*4+3]=255;}return d;}
export function landAt(id){const {land}=bake(),r=byId(id),x=Math.round((r.lon/360+.5)*TW)%TW,y=Math.round((.5-r.lat/180)*TH);return land[y*TW+x];}
export function cloudRGBA(){const d=new Uint8ClampedArray(512*256*4);for(let y=0;y<256;y++){const la=(.5-y/256)*Math.PI;for(let x=0;x<512;x++){const lo=(x/512-.5)*2*Math.PI,cx=Math.cos(la)*Math.cos(lo),cy=Math.sin(la),cz=-Math.cos(la)*Math.sin(lo);const v=Math.max(0,fbm(cx*2.5+40,cy*4+40,cz*2.5+40)-.48)*3.2,i=(y*512+x)*4;d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.min(255,v*255);}}return d;}
