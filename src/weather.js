// Weather & time of day: particle rain/snow/sand/ash, fog banks, storms with lightning, and dawn/day/dusk/night lighting.
// Particle counts scale with the graphics preset so Low stays cheap.
import * as THREE from 'three';
export const WX=[['auto','Auto'],['clear','Clear'],['rain','Rain'],['storm','Storm'],['snow','Snow'],['sand','Sandstorm'],['fog','Fog'],['live','Live fronts'],['random','Random']];
export const TOD=[['theme','Theme'],['dawn','Dawn'],['day','Day'],['dusk','Dusk'],['night','Night'],['cycle','Cycle']];
// theme -> natural weather when the option is Auto
const AUTO={desert:'sand',arctic:'snow',snowglobe:'snow',jungle:'rain',urban:'fog',nightops:'storm',mars:'sand',volcano:'ash',sakura:'petal'};
export const KINDS={
 rain:{n:2600,col:0x9fb4cc,size:.05,fall:15,wind:1.2,streak:1,fog:.85},
 storm:{n:3400,col:0xa8b8cc,size:.055,fall:19,wind:3.2,streak:1,fog:.6,flash:1,dim:.6},
 snow:{n:2200,col:0xffffff,size:.09,fall:1.4,wind:.5,sway:1,fog:.75},
 sand:{n:2400,col:0xd9b27a,size:.07,fall:.4,wind:7,sway:.5,fog:.5,tint:0xd2a56c},
 ash:{n:1400,col:0x6b5d55,size:.06,fall:.8,wind:.8,sway:.7,fog:.8},
 petal:{n:700,col:0xffb7d0,size:.1,fall:.9,wind:1,sway:1.2,fog:1},
 fog:{n:0,fog:.3,tint:0xb9c0c6}};
// light multipliers per time of day: sun intensity, hemi, exposure, sky/fog colour blend target and amount, sun height
export const LIGHT={theme:null,
 dawn:{sun:.75,sunCol:0xffa070,hemi:.7,exp:.9,env:.8,sky:0xe6a27a,mix:.45,y:4},
 day:{sun:1.1,sunCol:0xfff6e8,hemi:1.05,exp:1.03,sky:0xbcd4ec,mix:.3,y:14},
 dusk:{sun:.6,sunCol:0xff7a3a,hemi:.6,exp:.85,env:.7,sky:0x9a5a5a,mix:.5,y:3.5},
 night:{sun:.2,sunCol:0x8aa6ff,hemi:.22,exp:.6,env:.35,sky:0x0c1424,mix:.8,stars:1,y:10}};
export const SCALE={low:.2,med:.45,high:.75,ultra:1,custom:.6};
export function count(kind,gfx){const k=KINDS[kind];return k?Math.round(k.n*(SCALE[gfx]??.6)):0;}
export function resolve(wx,tod,theme,rnd=Math.random){
 const pool=['clear','rain','storm','snow','sand','fog'];
 let w=wx==='auto'?(AUTO[theme]||'clear'):wx==='random'?pool[rnd()*pool.length|0]:wx;
 if(!(w in KINDS)&&w!=='clear')w='clear';
 return {wx:w,tod:tod==='cycle'||LIGHT[tod]!==undefined?tod:'theme'};}
// cycle: 0..1 over 8 minutes -> blend between the four phases
export function cyclePhase(t){const p=((t/480)%1+1)%1*4,i=p|0,f=p-i,ord=['dawn','day','dusk','night'];return [ord[i],ord[(i+1)%4],f];}
export function makeWeather({scene,sun,hemi,renderer,getExp}){
 let pts=null,K=null,cur={wx:'clear',tod:'theme'},base=null,flashT=99,nextFlash=6,cyc=0,fmode='full';
 const R=13,H=12;
 function clearPts(){if(pts){scene.remove(pts);pts.geometry.dispose();pts.material.dispose();pts=null;}}
 function findSky(){let u=null;scene.traverse(o=>{if(!u&&o.material&&o.material.uniforms&&o.material.uniforms.st&&o.material.uniforms.c)u=o.material.uniforms;});return u;}
 function snap(){const su=findSky();return{sky:su,skyB:su&&['a','b','c'].map(k=>su[k].value.getHex()),st:su?su.st.value:0,sun:sun.intensity,sunCol:sun.color.getHex(),hemi:hemi.intensity,sunY:sun.position.y,sp:sun.position.clone(),fogC:scene.fog?scene.fog.color.getHex():0,near:scene.fog?scene.fog.near:0,far:scene.fog?scene.fog.far:0,exp:renderer.toneMappingExposure,env:scene.environmentIntensity??1};}
 function light(L,amt=1){if(!base)return;const b=base,mix=(a,c,f)=>new THREE.Color(a).lerp(new THREE.Color(c),f);
  sun.intensity=b.sun*(L?1+(L.sun-1)*amt:1)*(K&&K.dim||1);sun.color.copy(L?mix(b.sunCol,L.sunCol,.6*amt):new THREE.Color(b.sunCol));
  hemi.intensity=b.hemi*(L?1+(L.hemi-1)*amt:1)*(K&&K.dim?.8:1);
  if(L){const p=b.sp.clone();p.y=b.sunY+(L.y-b.sunY)*amt;sun.position.copy(p);}else sun.position.copy(b.sp);
  let fc=new THREE.Color(b.fogC);if(L)fc.lerp(new THREE.Color(L.sky),L.mix*amt);if(K&&K.tint)fc.lerp(new THREE.Color(K.tint),.5);if(K&&K.dim)fc.multiplyScalar(.6);
  if(scene.fog){scene.fog.color.copy(fc);const fm=K?K.fog:1;scene.fog.near=b.near*fm;scene.fog.far=Math.max(scene.fog.near+12,b.far*fm);}
  if(scene.background&&scene.background.isColor)scene.background.copy(fc);
  renderer.toneMappingExposure=b.exp*(L?1+(L.exp-1)*amt:1);scene.environmentIntensity=b.env*(L&&L.env?1+(L.env-1)*amt:1);
  if(b.sky){['a','b','c'].forEach((k,i)=>{const c=new THREE.Color(b.skyB[i]);if(L)c.lerp(new THREE.Color(L.sky),Math.min(1,L.mix*1.25*amt)*(i===0?1:.9));if(K&&K.dim)c.multiplyScalar(.55);if(K&&K.tint)c.lerp(new THREE.Color(K.tint),.45);b.sky[k].value.copy(c);});b.sky.st.value=Math.max(b.st,L&&L.stars?L.stars*amt:0);}}
 function curL(){return cur.tod==='theme'||cur.tod==='cycle'?null:LIGHT[cur.tod];}
 // graphics settings reset exposure/hemi/env to theme values: re-read those and re-light
 function relight(){if(!base)return;base.hemi=hemi.intensity;base.exp=renderer.toneMappingExposure;base.env=scene.environmentIntensity??1;light(curL());}
 function lightBlend(a,b2,f){const A=LIGHT[a],B=LIGHT[b2],o={};for(const k in A)o[k]=typeof A[k]==='number'&&k!=='sunCol'&&k!=='sky'?A[k]+(B[k]-A[k])*f:(f<.5?A[k]:B[k]);return o;}
 // call right after the theme has set its lights and fog
 function apply(wx,tod,theme,gfx,rnd){cur=resolve(wx,tod,theme,rnd);base=snap();K=KINDS[cur.wx]||null;clearPts();flashT=99;
  build(gfx);light(cur.tod==='theme'||cur.tod==='cycle'?null:LIGHT[cur.tod]);if(cur.tod==='cycle')update(0);return cur;}
 function build(gfx){const n=count(cur.wx,gfx);if(n>0){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),v=new Float32Array(n);
   for(let i=0;i<n;i++){a[i*3]=(Math.random()*2-1)*R;a[i*3+1]=Math.random()*H;a[i*3+2]=(Math.random()*2-1)*R;v[i]=.7+Math.random()*.6;}
   g.setAttribute('position',new THREE.BufferAttribute(a,3));g.userData.v=v;
   const m=new THREE.PointsMaterial({color:K.col,size:K.size*(K.streak?1:1),transparent:true,opacity:K.streak?.55:.85,depthWrite:false,fog:true});
   pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;pts.name='weather';scene.add(pts);}}
 // live fronts: change the kind but keep the theme's base lighting
 function swap(wx,gfx){if(!base)return cur;cur={...cur,wx};K=KINDS[wx]||null;clearPts();flashT=99;build(gfx);light(curL());return cur;}
 function level(f){if(pts)pts.material.opacity=(K&&K.streak?.55:.85)*Math.max(0,Math.min(1,f));}
 function update(dt){if(cur.tod==='cycle'&&base){cyc+=dt;const [a,b2,f]=cyclePhase(cyc);light(lightBlend(a,b2,f));}
  if(pts){const p=pts.geometry.attributes.position.array,v=pts.geometry.userData.v,t=performance.now()/1000;
   for(let i=0;i<v.length;i++){const j=i*3;p[j+1]-=K.fall*v[i]*dt;p[j]+=(K.wind+(K.sway?Math.sin(t*1.3+i)*K.sway:0))*dt*v[i];if(K.sway)p[j+2]+=Math.cos(t*1.1+i*.7)*K.sway*dt*.5;
    if(p[j+1]<0){p[j+1]+=H;p[j]=(Math.random()*2-1)*R;p[j+2]=(Math.random()*2-1)*R;}if(p[j]>R)p[j]-=2*R;else if(p[j]<-R)p[j]+=2*R;}
   pts.geometry.attributes.position.needsUpdate=true;}
  if(K&&K.flash&&base&&fmode!=='off'){nextFlash-=dt;if(nextFlash<0){flashT=0;nextFlash=5+Math.random()*9;}
   if(flashT<.5){flashT+=Math.min(dt,.06);const f=fmode==='soft'?Math.max(0,1-flashT/.5)*.25:(flashT<.08||(flashT>.16&&flashT<.24)?1:0);hemi.intensity=base.hemi*.5*(1+f*5);}else if(flashT<99){flashT=99;light(cur.tod==='theme'||cur.tod==='cycle'?null:LIGHT[cur.tod]);}}}
 return{apply,swap,level,update,relight,state:()=>({...cur,n:pts?pts.geometry.userData.v.length:0,flash:flashT<.5,cyc}),flash:()=>{nextFlash=-1;},flashMode:m=>{if(m)fmode=m;if(fmode==='off'&&flashT<99)flashT=.5;return fmode;},setCycle:t=>{cyc=t;}};}
