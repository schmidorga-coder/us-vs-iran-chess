// World War globe: a stylised, procedurally painted planet (fictional continents grown around the game's regions).
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {REGIONS,ADJ,vec,WN,byId,sunVec} from './world.mjs';
const TW=1024,TH=512,TC={plains:[96,128,62],desert:[196,168,112],mountain:[122,108,90],forest:[46,92,52],arctic:[226,232,238],islands:[86,140,84],urban:[118,118,104]};
function hash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function vnoise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,s=t=>t*t*(3-2*t),u=s(fx),v=s(fy),w=s(fz);let r=0;
 for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2&1;r+=hash(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r;}
const fbm=(x,y,z)=>{let s=0,a=.5,f=1;for(let o=0;o<5;o++){s+=a*vnoise(x*f,y*f,z*f);f*=2.03;a*=.5;}return s;};
let BASE=null;// cached: land mask, nearest region, shade
function bake(){if(BASE)return BASE;const P=REGIONS.map(r=>vec(r)),land=new Float32Array(TW*TH),near=new Uint8Array(TW*TH);
 for(let y=0;y<TH;y++){const la=(.5-y/TH)*Math.PI;for(let x=0;x<TW;x++){const lo=(x/TW-.5)*2*Math.PI,cx=Math.cos(la)*Math.cos(lo),cy=Math.sin(la),cz=-Math.cos(la)*Math.sin(lo);
  let best=0,bd=-2,v=0;for(let i=0;i<P.length;i++){const d=cx*P[i][0]+cy*P[i][1]+cz*P[i][2];if(d>bd){bd=d;best=i;}const t=REGIONS[i].terr==='islands'?.12:.26;const a=Math.acos(Math.min(1,d));v+=Math.exp(-(a*a)/(t*t));}
  const n=fbm(cx*3+9,cy*3+9,cz*3+9);const k=y*TW+x;land[k]=v*.9+(n-.5)*1.3+(Math.abs(cy)>.93?.6:0);near[k]=best;}}
 BASE={land,near};return BASE;}
// 10.3 hi-res paint: the 1024 region bake is upsampled to 2048x1024 and given fine terrain detail, beaches, shallows, snowcaps and hillshade
const PW=2048,PH=1024;let DET=null;
function detail(){if(DET)return DET;const {land}=bake();const h=new Float32Array(PW*PH),L=new Float32Array(PW*PH);
 for(let y=0;y<PH;y++){const la=(.5-y/PH)*Math.PI,cl=Math.cos(la),cy=Math.sin(la),by=Math.min(TH-1,y/2),y0=by|0,y1=Math.min(TH-1,y0+1),fy=by-y0;
  for(let x=0;x<PW;x++){const lo=(x/PW-.5)*2*Math.PI,cx=cl*Math.cos(lo),cz=-cl*Math.sin(lo),bx=x/2,x0=bx|0,x1=(x0+1)%TW,fx=bx-x0;
   const l=(land[y0*TW+x0]*(1-fx)+land[y0*TW+x1]*fx)*(1-fy)+(land[y1*TW+x0]*(1-fx)+land[y1*TW+x1]*fx)*fy;
   const n1=vnoise(cx*22+3,cy*22+3,cz*22+3),n2=vnoise(cx*55+7,cy*55+7,cz*55+7),r=1-Math.abs(vnoise(cx*12+1,cy*12+1,cz*12+1)*2-1);
   const k=y*PW+x;L[k]=l+(n1-.5)*.08;h[k]=n1*.55+n2*.25+r*r*.5;}}
 DET={h,L};return DET;}
const SH=[10,38,72],SHL=[40,104,124];
const BL=[[0,0],[14,0],[-14,0],[0,14],[0,-14],[10,10],[-10,-10],[10,-10],[-10,10]];
export function paint(own,hi){const {near}=bake(),{h,L}=detail();const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d'),im=g.createImageData(PW,PH),d=im.data;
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
 g.putImageData(im,0,0);return c;}
export function normalMap(){const {h,L}=detail();const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d'),im=g.createImageData(PW,PH),d=im.data;
 const H=k=>L[k]<.42?0:h[k]*.6+(L[k]-.42)*.8;
 for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const k=y*PW+x,xl=y*PW+(x+PW-1)%PW,xr=y*PW+(x+1)%PW,yu=Math.max(0,y-1)*PW+x,yd=Math.min(PH-1,y+1)*PW+x;
  let nx=(H(xl)-H(xr))*6,ny=(H(yd)-H(yu))*6,nz=1;const m=Math.hypot(nx,ny,nz);const i=k*4;d[i]=(nx/m*.5+.5)*255;d[i+1]=(ny/m*.5+.5)*255;d[i+2]=(nz/m*.5+.5)*255;d[i+3]=255;}
 g.putImageData(im,0,0);return c;}
export function roughMap(){const {land}=bake();const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d'),im=g.createImageData(TW,TH),d=im.data;
 for(let k=0;k<TW*TH;k++){const v=land[k]<.42?125:land[k]<.48?170:235;d[k*4]=d[k*4+1]=d[k*4+2]=v;d[k*4+3]=255;}g.putImageData(im,0,0);return c;}
export function landAt(id){const {land}=bake(),r=byId(id),x=Math.round((r.lon/360+.5)*TW)%TW,y=Math.round((.5-r.lat/180)*TH);return land[y*TW+x];}
export function makeGlobe(host,{onPick}={}){const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;
 host.appendChild(R.domElement);const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(36,1,.1,100);C.position.set(0,1.1,3.6);
 const ctl=new OrbitControls(C,R.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=1.9;ctl.maxDistance=6;ctl.rotateSpeed=.5;ctl.autoRotate=true;ctl.autoRotateSpeed=.35;
 const sun=new THREE.DirectionalLight(0xfff2e0,2.8);sun.position.set(4,2,3);const amb=new THREE.AmbientLight(0x6080a0,.3);S.add(sun,amb);
 const tex=new THREE.CanvasTexture(paint());tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const nmt=new THREE.CanvasTexture(normalMap());
 const earth=new THREE.Mesh(new THREE.SphereGeometry(1,160,112),new THREE.MeshStandardMaterial({map:tex,roughness:1,metalness:0,normalMap:nmt,normalScale:new THREE.Vector2(.8,.8),roughnessMap:new THREE.CanvasTexture(roughMap())}));S.add(earth);
 const ATU={sunW:{value:new THREE.Vector3(1,0,0)}};
 const atm=new THREE.Mesh(new THREE.SphereGeometry(1.075,96,64),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:ATU,
  vertexShader:'varying vec3 n;varying vec3 v;varying vec3 wn;void main(){n=normalize(normalMatrix*normal);wn=normalize((modelMatrix*vec4(normal,0.)).xyz);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 sunW;varying vec3 n;varying vec3 v;varying vec3 wn;void main(){float f=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);float day=.35+.65*smoothstep(-.35,.5,dot(wn,sunW));vec3 c=mix(vec3(.08,.12,.35),vec3(.35,.65,1.),day)+vec3(1.,.5,.25)*exp(-pow(dot(wn,sunW)*3.5,2.))*.5;gl_FragColor=vec4(c*f*1.1,f);}'}));S.add(atm);
 const rim=new THREE.Mesh(new THREE.SphereGeometry(1.004,128,96),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:ATU,
  vertexShader:'varying vec3 n;varying vec3 v;varying vec3 wn;void main(){n=normalize(normalMatrix*normal);wn=normalize((modelMatrix*vec4(normal,0.)).xyz);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 sunW;varying vec3 n;varying vec3 v;varying vec3 wn;void main(){float f=pow(1.-max(dot(n,v),0.),2.5);float day=smoothstep(-.2,.6,dot(wn,sunW));gl_FragColor=vec4(vec3(.4,.7,1.)*f*day*.9,f*day*.9);}'}));S.add(rim);
 const SUN=new THREE.Vector3(1,0,0);let sunGoal=SUN.clone();
 const night=new THREE.Mesh(new THREE.SphereGeometry(1.014,96,64),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sun:{value:SUN},lights:{value:null}},
  vertexShader:'varying vec3 n;varying vec2 u;void main(){n=normalize(position);u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 sun;uniform sampler2D lights;varying vec3 n;varying vec2 u;void main(){float d=dot(n,sun);float k=smoothstep(.28,-.32,d);vec3 L=texture2D(lights,u).rgb;float g=exp(-pow(d*4.,2.))*.14;gl_FragColor=vec4(vec3(.01,.02,.06)*(1.-L.r)+L*vec3(1.,.8,.5)*2.2*k+vec3(1.,.45,.2)*g,clamp(k*.78+L.r*k*.2+g*.4,0.,1.));}'}));
 night.renderOrder=3;earth.add(night);
 const lc=document.createElement('canvas');lc.width=2048;lc.height=1024;const ltex=new THREE.CanvasTexture(lc);ltex.anisotropy=8;night.material.uniforms.lights.value=ltex;
 function lights(own){const g=lc.getContext('2d'),X=r=>(r.lon/360+.5)*2048,Y=r=>(.5-r.lat/180)*1024;g.fillStyle='#000';g.fillRect(0,0,2048,1024);g.globalCompositeOperation='lighter';
  // highways between neighbouring regions held by anyone: faint amber threads
  g.lineWidth=1.2;for(const r of REGIONS)for(const a of ADJ[r.id]){const b=byId(a);if(!b||Math.abs(X(r)-X(b))>600)continue;const R=rng2(r.id+a);g.strokeStyle='rgba(255,170,90,.16)';g.beginPath();g.moveTo(X(r),Y(r));const mx=(X(r)+X(b))/2+(R()-.5)*40,my=(Y(r)+Y(b))/2+(R()-.5)*30;g.quadraticCurveTo(mx,my,X(b),Y(b));g.stroke();}
  for(const r of REGIONS){const R=rng2(r.id),x=X(r)+12,y=Y(r)+30,big=r.terr==='urban',n=big?700:own?.[r.id]?380:240,sp=big?44:30;
   const gr=g.createRadialGradient(x,y,0,x,y,sp*1.3);gr.addColorStop(0,big?'rgba(255,190,110,.38)':'rgba(255,180,100,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-sp*1.4,y-sp*1.4,sp*2.8,sp*2.8);
   for(let c=0;c<(big?5:3);c++){const cx=x+(R()-.5)*sp*1.2,cy=y+(R()-.5)*sp*.9;for(let i=0;i<n/(big?5:3);i++){const a=R()*6.283,d=Math.pow(R(),1.8)*sp*.55;g.fillStyle=`rgba(255,${180+R()*60|0},${100+R()*60|0},${.22+R()*.5})`;const z=R()<.15?2.2:1.3;g.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.85,z,z);}}}
  {const {land}=bake(),R=rng2('towns');for(let t=0;t<2600;t++){const u=R(),v=R();const lx=Math.floor(u*TW),ly=Math.floor((.12+v*.76)*TH);if(land[ly*TW+lx]<.45)continue;const x=u*2048,y=(.12+v*.76)*1024;g.fillStyle=`rgba(255,${170+R()*70|0},${90+R()*60|0},${.25+R()*.5})`;const z=R()<.1?2:1.2;g.fillRect(x,y,z,z);if(R()<.08){const gr=g.createRadialGradient(x,y,0,x,y,7);gr.addColorStop(0,'rgba(255,180,100,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-7,y-7,14,14);}}}
  g.globalCompositeOperation='source-over';ltex.needsUpdate=true;}
 function rng2(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return()=>{h^=h<<13;h>>>=0;h^=h>>17;h^=h<<5;h>>>=0;return h/4294967296;};}
 lights(null);
 const cc=document.createElement('canvas');cc.width=512;cc.height=256;{const g=cc.getContext('2d'),im=g.createImageData(512,256);for(let y=0;y<256;y++){const la=(.5-y/256)*Math.PI;for(let x=0;x<512;x++){const lo=(x/512-.5)*2*Math.PI,cx=Math.cos(la)*Math.cos(lo),cy=Math.sin(la),cz=-Math.cos(la)*Math.sin(lo);const v=Math.max(0,fbm(cx*2.5+40,cy*4+40,cz*2.5+40)-.48)*3.2,i=(y*512+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.min(255,v*255);}}g.putImageData(im,0,0);}
 const ctex=new THREE.CanvasTexture(cc);ctex.colorSpace=THREE.SRGBColorSpace;const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.012,72,48),new THREE.MeshStandardMaterial({map:ctex,transparent:true,depthWrite:false,roughness:1,opacity:.55}));earth.add(clouds);
 const wxg=new THREE.Group();earth.add(wxg);
 {const g=new THREE.BufferGeometry(),p=[];const r=Math.random;for(let i=0;i<2500;i++){const u=r()*2-1,t=r()*Math.PI*2,s=Math.sqrt(1-u*u),d=30+r()*20;p.push(s*Math.cos(t)*d,u*d,s*Math.sin(t)*d);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));S.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xcfd8ff,size:.09,sizeAttenuation:true})));}
 const grp=new THREE.Group();earth.add(grp);const pins={};const pg=new THREE.CylinderGeometry(.012,.004,.08,8);pg.translate(0,.04,0);const hg=new THREE.SphereGeometry(.022,16,12),rg=new THREE.RingGeometry(.03,.042,32);
 for(const r of REGIONS){const o=new THREE.Group(),p=new THREE.Vector3(...vec(r,1.002));o.position.copy(p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.clone().normalize());
  const m=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x000000,roughness:.4});const st=new THREE.Mesh(pg,m),hd=new THREE.Mesh(hg,m);hd.position.y=.085;
  const ring=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.003;
  o.add(st,hd,ring);grp.add(o);pins[r.id]={o,m,ring};}
 const arcs=new THREE.Group();earth.add(arcs);
 function arcLine(a,b,col,op){const p=new THREE.Vector3(...vec(a)),q=new THREE.Vector3(...vec(b)),pts=[];for(let i=0;i<=40;i++){const t=i/40,v=p.clone().lerp(q,t).normalize();v.multiplyScalar(1.004+Math.sin(t*Math.PI)*.1*p.distanceTo(q));pts.push(v);}
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op}));}
 let na=0,W=null,sel=null,tg=new Set(),raf=0,alive=true,last=performance.now();
 function set(w,targets){W=w;sunGoal=new THREE.Vector3(...sunVec(w));lights(w.own);tg=new Set(targets||[]);const c=paint(w.own,tg);tex.image=c;tex.needsUpdate=true;
  for(const r of REGIONS){const P=pins[r.id],n=w.own[r.id];P.m.color.set(WN[n]?.col||'#fff');P.m.emissive.set(n===w.player?'#3a3020':'#000');}
  arcs.clear();const mine=REGIONS.filter(r=>w.own[r.id]===w.player);for(const r of mine)for(const a of ADJ[r.id])if(tg.has(a))arcs.add(arcLine(r,byId(a),0xffd27a,.75));
  for(const r of REGIONS)for(const a of ADJ[r.id])if(+a.slice(1)>+r.id.slice(1)&&!(tg.has(a)&&w.own[r.id]===w.player)&&!(tg.has(r.id)&&w.own[a]===w.player))arcs.add(arcLine(r,byId(a),0x9fb8d0,.12));
  // 8.3 diplomacy on the globe: green arcs for alliances, cyan for trade, red for sanctions, between the two capitals
  na=0;const cap=n=>REGIONS.find(r=>r.home===n&&w.own[r.id]===n)||REGIONS.find(r=>w.own[r.id]===n);const D=w.dip;
  if(D){const pair=(k,sep,col,op,tag)=>{const [a,b]=k.split(sep),A=cap(a),B=cap(b);if(A&&B&&A!==B){const L=arcLine(A,B,col,op);L.userData[tag]=k;arcs.add(L);if(tag==='ally')na++;}};
   for(const k in D.ally)if(D.ally[k]>=w.turn)pair(k,'|',0x66ee88,1,'ally');for(const k in D.trade)if(D.trade[k]>=w.turn)pair(k,'|',0x55ccee,.6,'trade');for(const k in D.sanc)if(D.sanc[k]>=w.turn&&k.startsWith(w.player+'>'))pair(k,'>',0xee5544,.55,'sanc');}}
 function focus(id,day=1){sel=id;const r=byId(id);if(!r)return;ctl.autoRotate=false;const v=new THREE.Vector3(...vec(r)).applyMatrix4(earth.matrixWorld).normalize();if(day){const sw=sunGoal.clone().applyMatrix4(earth.matrixWorld).normalize(),d=v.dot(sw);if(d<.15)v.addScaledVector(sw,Math.min(.45,.15-d+.1)).normalize();}goal=v.multiplyScalar(C.position.length());}
 let goal=null;const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 R.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];ctl.autoRotate=false;goal=null;});
 R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const id=pickAt(e.clientX,e.clientY);if(id&&onPick)onPick(id);});
 function pickAt(cx,cy){const b=R.domElement.getBoundingClientRect();mv.set((cx-b.left)/b.width*2-1,-(cy-b.top)/b.height*2+1);ray.setFromCamera(mv,C);const h=ray.intersectObject(earth,false)[0];if(!h)return null;
  const p=earth.worldToLocal(h.point.clone()).normalize();let best=null,bd=.985;for(const r of REGIONS){const d=p.dot(new THREE.Vector3(...vec(r)));if(d>bd){bd=d;best=r.id;}}return best;}
 function screen(id){const p=new THREE.Vector3(...vec(byId(id),1.09)).applyMatrix4(earth.matrixWorld),n=p.clone().normalize(),fd=n.dot(C.position.clone().sub(p).normalize()),front=fd>.05;p.project(C);
  const b=R.domElement.getBoundingClientRect();return{x:(p.x+1)/2*b.width,y:(1-p.y)/2*b.height,front,fd};}
 function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';C.aspect=w/h;C.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();let onFrame=null;
 function loop(t){if(!alive)return;raf=requestAnimationFrame(loop);const raw=Math.min(1,Math.max(0,(t-last)/1000)),dt=Math.min(.1,raw);last=t;if(document.hidden)return;
  // camera settling runs on wall-clock time (raw dt) and the orbit damping is scaled per frame, so the globe comes to rest
  // just as fast on a slow PC as on a fast one instead of creeping for many seconds at low frame rates
  ctl.dampingFactor=Math.min(.6,1-Math.pow(.95,raw*60));
  if(goal){C.position.lerp(goal,1-Math.pow(.02,raw));if(C.position.distanceTo(goal)<.01)goal=null;}ctl.update();if(SUN.dot(sunGoal)<-.9)SUN.set(SUN.x-SUN.z*.4,SUN.y,SUN.z+SUN.x*.4+1e-3).normalize();SUN.lerp(sunGoal,1-Math.pow(.15,dt)).normalize();earth.updateMatrixWorld();sun.position.copy(SUN.clone().applyMatrix4(earth.matrixWorld).normalize().multiplyScalar(5));ATU.sunW.value.copy(sun.position).normalize();clouds.rotation.y+=dt*.006;
  const pulse=.5+.5*Math.sin(t/260);for(const r of REGIONS){const P=pins[r.id],on=tg.has(r.id)||sel===r.id;P.ring.material.opacity=on?(sel===r.id?.95:.35+.5*pulse):0;P.ring.scale.setScalar(sel===r.id?1.15:1+.25*pulse);P.o.scale.setScalar(sel===r.id?1.35:1);}
  R.render(S,C);onFrame&&onFrame(t);}
 raf=requestAnimationFrame(loop);
 return{get allies(){return na;},get dipArcs(){return arcs.children.filter(l=>l.userData.ally||l.userData.trade||l.userData.sanc).length;},set,focus,get sun(){return SUN.toArray();},screen,pickAt,get sel(){return sel;},set onFrame(f){onFrame=f;},renderer:R,scene:S,camera:C,earth,
  dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose();});tex.dispose();R.dispose();R.domElement.remove();}};}
