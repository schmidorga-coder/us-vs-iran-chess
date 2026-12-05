// World War globe: a stylised, procedurally painted planet (fictional continents grown around the game's regions).
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {REGIONS,ADJ,vec,WN,byId,sunVec} from './world.mjs';
import {TW,TH,PW,PH,bake,setBase,paintRGBA,normalRGBA,roughRGBA,cloudRGBA,landAt} from './globepaint.mjs';
import GLOBESRC from './globeworker.gen.txt';
export {landAt};
// 10.41: the expensive procedural textures (region bake, 2048x1024 detail, colour, normal and roughness maps) are
// computed in a worker. World War warms it up while the nation picker is open, so the main thread no longer stalls
// for seconds; the synchronous path below stays as a fallback when workers are unavailable.
const toCanvas=(d,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);return c;};
export function paint(own,hi){return toCanvas(paintRGBA(own,hi),PW,PH);}
let NMC=null,RMC=null,P0=null,CLC=null,paintSeq=0;
export function normalMap(){return NMC||(NMC=toCanvas(normalRGBA(),PW,PH));}
export function roughMap(){return RMC||(RMC=toCanvas(roughRGBA(),TW,TH));}
let GW=null,GWP=null,gwSeq=0;const gwCb={};
function gw(){if(GW!==null)return GW;try{GW=new Worker(URL.createObjectURL(new Blob([GLOBESRC],{type:'text/javascript'})));GW.onmessage=e=>{const m=e.data,f=gwCb[m.id];delete gwCb[m.id];f&&f(m);};GW.onerror=()=>{GW=false;for(const k in gwCb){const f=gwCb[k];delete gwCb[k];f(null);}};}catch(e){GW=false;}return GW;}
function ask(msg,tr){const w=gw();if(!w)return Promise.resolve(null);return new Promise(r=>{const id=++gwSeq;gwCb[id]=r;w.postMessage({...msg,id},tr||[]);});}
// warm-up: resolves once the base maps exist on the main thread (or immediately if the worker is unavailable)
export function prep(){if(GWP)return GWP;return GWP=ask({t:'init'}).then(m=>{if(!m)return false;setBase({land:m.land,near:m.near});NMC=toCanvas(m.n,PW,PH);RMC=toCanvas(m.r,TW,TH);P0=toCanvas(m.p,PW,PH);CLC=toCanvas(m.c,512,256);return true;});}
export const ready=()=>!!(NMC&&RMC);
function paintAsync(own,hi){return ask({t:'paint',own:own||null,hi:hi?[...hi]:null}).then(m=>m?toCanvas(m.p,PW,PH):paint(own,hi));}
const tiny=(r,g,b,a=255)=>toCanvas(new Uint8ClampedArray([r,g,b,a]),1,1);
export function makeGlobe(host,{onPick}={}){prep();const pend=!ready()&&GW!==false;// worker still painting: start with flat stand-ins, swap when it delivers
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.debug.checkShaderErrors=!!window.__glDebug;R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;
 host.appendChild(R.domElement);const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(36,1,.1,100);C.position.set(0,1.1,3.6);
 const ctl=new OrbitControls(C,R.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=1.9;ctl.maxDistance=6;ctl.rotateSpeed=.5;ctl.autoRotate=true;ctl.autoRotateSpeed=.35;
 const sun=new THREE.DirectionalLight(0xfff2e0,2.8);sun.position.set(4,2,3);const amb=new THREE.AmbientLight(0x6080a0,.3);S.add(sun,amb);
 const tex=new THREE.CanvasTexture(pend?tiny(22,58,96):(P0||paint()));tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const nmt=new THREE.CanvasTexture(pend?tiny(128,128,255):normalMap());
 const earth=new THREE.Mesh(new THREE.SphereGeometry(1,160,112),new THREE.MeshStandardMaterial({map:tex,roughness:1,metalness:0,normalMap:nmt,normalScale:new THREE.Vector2(.8,.8),roughnessMap:new THREE.CanvasTexture(pend?tiny(200,200,200):roughMap())}));S.add(earth);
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
  if(!pend||ready()){const {land}=bake(),R=rng2('towns');for(let t=0;t<2600;t++){const u=R(),v=R();const lx=Math.floor(u*TW),ly=Math.floor((.12+v*.76)*TH);if(land[ly*TW+lx]<.45)continue;const x=u*2048,y=(.12+v*.76)*1024;g.fillStyle=`rgba(255,${170+R()*70|0},${90+R()*60|0},${.25+R()*.5})`;const z=R()<.1?2:1.2;g.fillRect(x,y,z,z);if(R()<.08){const gr=g.createRadialGradient(x,y,0,x,y,7);gr.addColorStop(0,'rgba(255,180,100,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-7,y-7,14,14);}}}
  g.globalCompositeOperation='source-over';ltex.needsUpdate=true;}
 function rng2(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return()=>{h^=h<<13;h>>>=0;h^=h>>17;h^=h<<5;h>>>=0;return h/4294967296;};}
 lights(null);
 const cc=pend?tiny(255,255,255,0):CLC||(CLC=toCanvas(cloudRGBA(),512,256));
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
 let na=0,W=null,sel=null,tg=new Set(),raf=0,alive=true,paused=false,last=performance.now();
 if(pend)prep().then(ok=>{if(!alive)return;if(!ok){NMC=RMC=P0=CLC=null;}// worker failed: fall back to the synchronous path
  if(!paintSeq){tex.image=P0||paint();tex.needsUpdate=true;}else if(!GW){tex.image=paint(W?.own,tg);tex.needsUpdate=true;}
  nmt.image=normalMap();nmt.needsUpdate=true;const rm=earth.material.roughnessMap;rm.image=roughMap();rm.needsUpdate=true;ctex.image=CLC||(CLC=toCanvas(cloudRGBA(),512,256));ctex.needsUpdate=true;lights(W?W.own:null);});
 function set(w,targets){W=w;sunGoal=new THREE.Vector3(...sunVec(w));lights(w.own);tg=new Set(targets||[]);const pq=++paintSeq;if(GW){paintAsync(w.own,tg).then(c=>{if(pq===paintSeq&&alive){tex.image=c;tex.needsUpdate=true;}});}else{tex.image=paint(w.own,tg);tex.needsUpdate=true;}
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
 function loop(t){if(!alive||paused){raf=0;return;}raf=requestAnimationFrame(loop);const raw=Math.min(1,Math.max(0,(t-last)/1000)),dt=Math.min(.1,raw);last=t;if(document.hidden)return;
  // camera settling runs on wall-clock time (raw dt) and the orbit damping is scaled per frame, so the globe comes to rest
  // just as fast on a slow PC as on a fast one instead of creeping for many seconds at low frame rates
  ctl.dampingFactor=Math.min(.6,1-Math.pow(.95,raw*60));
  if(goal){C.position.lerp(goal,1-Math.pow(.02,raw));if(C.position.distanceTo(goal)<.01)goal=null;}ctl.update();if(SUN.dot(sunGoal)<-.9)SUN.set(SUN.x-SUN.z*.4,SUN.y,SUN.z+SUN.x*.4+1e-3).normalize();SUN.lerp(sunGoal,1-Math.pow(.15,dt)).normalize();earth.updateMatrixWorld();sun.position.copy(SUN.clone().applyMatrix4(earth.matrixWorld).normalize().multiplyScalar(5));ATU.sunW.value.copy(sun.position).normalize();clouds.rotation.y+=dt*.006;
  const pulse=.5+.5*Math.sin(t/260);for(const r of REGIONS){const P=pins[r.id],on=tg.has(r.id)||sel===r.id;P.ring.material.opacity=on?(sel===r.id?.95:.35+.5*pulse):0;P.ring.scale.setScalar(sel===r.id?1.15:1+.25*pulse);P.o.scale.setScalar(sel===r.id?1.35:1);}
  R.render(S,C);onFrame&&onFrame(t);}
 // 10.44: where the GPU compiles shaders in parallel (KHR_parallel_shader_compile), build the globe's programs off the main thread before the first frame
 if(R.extensions.has('KHR_parallel_shader_compile')&&R.compileAsync){R.compileAsync(S,C).catch(()=>{}).finally(()=>{if(alive&&!paused&&!raf){last=performance.now();raf=requestAnimationFrame(loop);}});}else raf=requestAnimationFrame(loop);
 return{get allies(){return na;},get dipArcs(){return arcs.children.filter(l=>l.userData.ally||l.userData.trade||l.userData.sanc).length;},set,focus,get sun(){return SUN.toArray();},
  // 10.41: World War keeps one globe for the session; closing pauses it so returning from a battle does not rebuild
  // the WebGL context, textures and shaders (that rebuild froze the game for many seconds on every return)
  pause(){paused=true;if(raf){cancelAnimationFrame(raf);raf=0;}},resume(){if(!paused)return;paused=false;last=performance.now();if(!raf)raf=requestAnimationFrame(loop);},get paused(){return paused;},screen,pickAt,get sel(){return sel;},set onFrame(f){onFrame=f;},renderer:R,scene:S,camera:C,earth,
  dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose();});tex.dispose();R.dispose();R.forceContextLoss?.();R.domElement.remove();}};}
