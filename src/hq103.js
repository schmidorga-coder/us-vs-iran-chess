// 10.3 HQ art pass: bevelled props, procedural normal/roughness maps, war table with miniatures,
// bookshelves, cables, light shafts and baked-looking contact shadows. All geometry and textures are generated here (no external assets).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})];};
function rng(s){let h=s>>>0||1;return()=>{h^=h<<13;h>>>=0;h^=h>>17;h^=h<<5;h>>>=0;return h/4294967296;};}
// Sobel normal map from a canvas's luminance
export function normalFrom(src,str=2.5){const w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,[c,g]=cv(w,h),im=g.createImageData(w,h),o=im.data;
 const L=(x,y)=>{x=(x+w)%w;y=(y+h)%h;const i=(y*w+x)*4;return (d[i]+d[i+1]+d[i+2])/765;};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(L(x-1,y)-L(x+1,y))*str,ny=(L(x,y+1)-L(x,y-1))*str,m=Math.hypot(nx,ny,1),i=(y*w+x)*4;o[i]=(nx/m*.5+.5)*255;o[i+1]=(ny/m*.5+.5)*255;o[i+2]=255/m*.5+127;o[i+3]=255;}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
// roughness: darker (worn/polished) where luminance is high
export function roughFrom(src,lo=.55,hi=.95){const w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,[c,g]=cv(w,h),im=g.createImageData(w,h),o=im.data;
 for(let k=0;k<w*h;k++){const l=(d[k*4]+d[k*4+1]+d[k*4+2])/765,v=(hi-(hi-lo)*l)*255;o[k*4]=o[k*4+1]=o[k*4+2]=v;o[k*4+3]=255;}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function wood(seed,base=[92,62,36]){const [c,g]=cv(256,256),R=rng(seed);g.fillStyle=`rgb(${base})`;g.fillRect(0,0,256,256);
 for(let y=0;y<256;y++){const v=Math.sin(y*.18+Math.sin(y*.031)*4)*.5+.5;g.fillStyle=`rgba(30,16,6,${v*.22})`;g.fillRect(0,y,256,1);}
 for(let i=0;i<60;i++){g.fillStyle=`rgba(255,220,170,${R()*.06})`;g.fillRect(0,R()*256,256,1+R()*2);}
 for(let i=0;i<4;i++){const x=R()*256,y=R()*256;g.strokeStyle='rgba(40,20,8,.35)';for(let r=2;r<14;r+=3){g.beginPath();g.ellipse(x,y,r*2.2,r*.6,0,0,6.3);g.stroke();}}return c;}
function metal(seed,base=[70,74,72]){const [c,g]=cv(128,128),R=rng(seed);g.fillStyle=`rgb(${base})`;g.fillRect(0,0,128,128);
 for(let i=0;i<900;i++){const v=R()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${R()*.05})`;g.fillRect(R()*128,R()*128,1+R()*3,1);}
 for(let i=0;i<14;i++){g.fillStyle=`rgba(110,60,25,${R()*.18})`;g.beginPath();g.arc(R()*128,R()*128,2+R()*8,0,6.3);g.fill();}return c;}
function pbr(src,o={}){const t=new THREE.CanvasTexture(src);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
 return new THREE.MeshStandardMaterial({map:t,normalMap:normalFrom(src,o.ns||2),roughnessMap:roughFrom(src,o.lo??.5,o.hi??.95),roughness:1,metalness:o.metal||0,color:o.color??0xffffff});}
const box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2-1e-3,h/2-1e-3,d/2-1e-3));
function add(p,geo,mat,x,y,z,ry=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m;}
// soft contact shadow decal (baked AO look)
let AOT=null;function aoTex(){if(AOT)return AOT;const [c,g]=cv(128,128),gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.6,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return AOT=new THREE.CanvasTexture(c);}
function ao(p,x,z,w,d,o=1){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:aoTex(),transparent:true,depthWrite:false,opacity:o}));m.rotation.x=-Math.PI/2;m.position.set(x,.004,z);m.renderOrder=1;p.add(m);return m;}
// parchment campaign map for the war table
function warMap(){const [c,g]=cv(1024,704),R=rng(77);g.fillStyle='#cdb98a';g.fillRect(0,0,1024,704);
 for(let i=0;i<3000;i++){g.fillStyle=`rgba(${R()<.5?90:255},${R()<.5?60:230},30,${R()*.05})`;g.fillRect(R()*1024,R()*704,2+R()*6,2+R()*6);}
 g.fillStyle='#7d9aa0';g.fillRect(0,0,1024,704);g.globalAlpha=1;
 const blob=(cx,cy,r,col)=>{g.fillStyle=col;g.beginPath();for(let a=0;a<=64;a++){const t=a/64*6.283,rr=r*(1+.25*Math.sin(t*3+cx)+.12*Math.sin(t*7+cy));g.lineTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr*.8);}g.fill();};
 for(const [x,y,r] of [[260,300,220],[640,240,200],[820,480,160],[420,560,120],[120,560,90]])blob(x,y,r,'#d8c493');
 for(const [x,y,r] of [[300,260,120],[660,220,90],[820,470,70]])blob(x,y,r,'#b9ad74');
 for(let i=0;i<40;i++){const x=150+R()*740,y=120+R()*460;g.fillStyle='rgba(90,70,40,.5)';g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y-14);g.lineTo(x+16,y);g.fill();}
 g.strokeStyle='rgba(60,40,20,.35)';g.lineWidth=1;for(let x=0;x<1024;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,704);g.stroke();}for(let y=0;y<704;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();}
 g.setLineDash([10,8]);g.lineWidth=3;g.strokeStyle='rgba(140,30,20,.8)';g.beginPath();g.moveTo(300,300);g.bezierCurveTo(420,200,540,320,640,240);g.stroke();g.strokeStyle='rgba(30,60,140,.8)';g.beginPath();g.moveTo(820,480);g.bezierCurveTo(700,560,540,520,420,560);g.stroke();g.setLineDash([]);
 g.strokeStyle='rgba(60,40,20,.7)';g.lineWidth=2;g.beginPath();g.arc(940,90,46,0,6.3);g.stroke();g.font='bold 22px serif';g.fillStyle='rgba(60,40,20,.8)';g.fillText('N',932,60);
 const vg=g.createRadialGradient(512,352,200,512,352,640);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(60,35,10,.55)');g.fillStyle=vg;g.fillRect(0,0,1024,704);return c;}
function tank(col){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.45,metalness:.55});
 add(g,box(.16,.045,.1,.012),m,0,.03,0);add(g,box(.09,.04,.075,.012),m,-.01,.07,0);const b=add(g,new THREE.CylinderGeometry(.008,.008,.12,8),m,.07,.075,0);b.rotation.z=Math.PI/2;
 const tr=new THREE.MeshStandardMaterial({color:0x1a1a18,roughness:.8});add(g,box(.17,.03,.025,.01),tr,0,.016,.05);add(g,box(.17,.03,.025,.01),tr,0,.016,-.05);return g;}
function flagPin(col){const g=new THREE.Group();add(g,new THREE.CylinderGeometry(.004,.004,.22,6),new THREE.MeshStandardMaterial({color:0xd0c8b0,metalness:.8,roughness:.3}),0,.11,0);
 const f=add(g,new THREE.PlaneGeometry(.09,.055),new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.9}),.045,.19,0);add(g,new THREE.CylinderGeometry(.025,.03,.015,12),new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.6}),0,.008,0);return g;}
function ship(col){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.5,metalness:.4});const h=add(g,new THREE.CapsuleGeometry(.03,.16,4,8),m,0,.03,0);h.rotation.z=Math.PI/2;h.scale.set(1,1,.7);add(g,box(.06,.04,.04,.008),m,-.01,.07,0);return g;}
function plane(col){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.4,metalness:.6});const f=add(g,new THREE.CylinderGeometry(.012,.008,.14,8),m,0,0,0);f.rotation.z=Math.PI/2;add(g,box(.03,.004,.16,.002),m,0,0,0);add(g,box(.02,.004,.06,.002),m,-.06,0,0);
 add(g,new THREE.CylinderGeometry(.002,.002,.16,4),new THREE.MeshStandardMaterial({color:0x888888}),0,-.08,0);g.position.y=.17;return g;}
function cable(p,pts,r=.018,col=0x141414){const c=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a)));add(p,new THREE.TubeGeometry(c,64,r,6,false),new THREE.MeshStandardMaterial({color:col,roughness:.55}),0,0,0);}
function books(p,x0,y,z,len,seed,ry=0){const R=rng(seed),cols=[0x6a1e1a,0x1e3a5a,0x2a4a2a,0x5a4a1a,0x3a2a4a,0x7a6a4a,0x202020,0x4a2a1a];let x=0;
 const g=new THREE.Group();g.position.set(x0,y,z);g.rotation.y=ry;p.add(g);
 while(x<len){const w=.035+R()*.05,h=.2+R()*.12,d=.16+R()*.05;if(R()<.08){x+=.06;continue;}const m=new THREE.MeshStandardMaterial({color:cols[R()*cols.length|0],roughness:.7});const b=add(g,box(w,h,d,.006),m,x+w/2,h/2,0);if(R()<.12){b.rotation.z=.25;b.position.x+=.03;x+=.04;}
  add(g,box(w*1.02,.012,d*1.01,.002),new THREE.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.35}),x+w/2,h*.82,0);x+=w+.004;}
 return g;}
function rolledMaps(p,x,y,z,n,seed){const R=rng(seed),m=new THREE.MeshStandardMaterial({color:0xd8c79a,roughness:.85});for(let i=0;i<n;i++){const r=add(p,new THREE.CylinderGeometry(.03,.03,.5+R()*.2,12),m,x+(R()-.5)*.25,y+.03+i*.025,z+(R()-.5)*.1);r.rotation.z=Math.PI/2;r.rotation.y=(R()-.5)*.5;}}
function shaft(p,x,z,h=3,r=.9,o=.07){const g=new THREE.ConeGeometry(r,h,32,1,true);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{o:{value:o}},
 vertexShader:'varying float vy;varying vec3 vn;varying vec3 vv;void main(){vy=uv.y;vn=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vv=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform float o;varying float vy;varying vec3 vn;varying vec3 vv;void main(){float e=abs(dot(vn,vv));gl_FragColor=vec4(vec3(1.,.86,.62)*o*pow(vy,1.6)*e,1.);}'});
 const c=add(p,g,m,x,h/2,z);c.renderOrder=2;return c;}
export function hqDetail(sc,{W,D,S,map}){const P=new THREE.Group();P.name='hq103';sc.add(P);
 const oak=pbr(wood(3),{ns:1.5,lo:.45,hi:.8}),dark=pbr(wood(9,[52,34,20]),{ns:1.5,lo:.4,hi:.8}),steel=pbr(metal(5),{metal:.75,lo:.3,hi:.7,ns:1.2}),gun=pbr(metal(8,[44,48,44]),{metal:.6,lo:.35,hi:.75});
 const brass=new THREE.MeshStandardMaterial({color:0xc9a040,metalness:.9,roughness:.3});
 // war table: bevelled oak frame, brass rail, parchment campaign map and miniatures
 {const s=S.table,T=new THREE.Group();T.position.set(s.x,0,s.z);P.add(T);T.name='wartable';const w=s.hw*2+.1,d=s.hd*2+.1;
  add(T,box(w,.14,d,.05),oak,0,.82,0);add(T,box(w-.3,.66,d-.3,.04),dark,0,.42,0);
  for(const [ix,iz] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(T,box(.16,.8,.16,.03),oak,ix*(w/2-.12),.4,iz*(d/2-.12));
  const mt=new THREE.CanvasTexture(warMap());mt.colorSpace=THREE.SRGBColorSpace;mt.anisotropy=8;const mp=add(T,new THREE.PlaneGeometry(w-.24,d-.24),new THREE.MeshStandardMaterial({map:mt,roughness:.9,normalMap:normalFrom(mt.image,1.2)}),0,.895,0);mp.rotation.x=-Math.PI/2;
  for(const sz of [-1,1]){add(T,box(w-.08,.03,.04,.012),brass,0,.905,sz*(d/2-.04));add(T,box(.04,.03,d-.08,.012),brass,sz*(w/2-.04),.905,0);}
  const R=rng(11),mx=(u)=>(u/1024-.5)*(w-.24),mz=(v)=>(v/704-.5)*(d-.24);
  for(const [u,v,c] of [[300,300,0x6a7a4a],[340,330,0x6a7a4a],[270,340,0x6a7a4a],[640,240,0x7a3a2a],[610,270,0x7a3a2a],[820,480,0x3a4a6a],[790,450,0x3a4a6a]]){const t=tank(c);t.position.set(mx(u),.9,mz(v));t.rotation.y=R()*6.28;t.scale.setScalar(1.3);T.add(t);}
  for(const [u,v,c] of [[260,260,0x2a5ab0],[660,210,0xb02a2a],[830,500,0xd0a020],[420,560,0x2a5ab0]]){const f=flagPin(c);f.position.set(mx(u),.9,mz(v));f.scale.setScalar(1.3);T.add(f);}
  for(const [u,v] of [[540,420],[150,140]]){const sh=ship(0x5a6066);sh.position.set(mx(u),.9,mz(v));sh.rotation.y=R()*3;sh.scale.setScalar(1.3);T.add(sh);}
  {const pl=plane(0x8a8f96);pl.position.set(mx(500),.9+.17,mz(280));pl.rotation.y=.6;T.add(pl);}
  // brass compass, dividers and a coffee mug on the table rim
  add(T,new THREE.CylinderGeometry(.07,.07,.02,24),brass,w/2-.3,.915,d/2-.25);add(T,new THREE.CylinderGeometry(.045,.04,.1,16),new THREE.MeshStandardMaterial({color:0xe8e2d2,roughness:.4}),-w/2+.28,.95,d/2-.26);
  ao(P,s.x,s.z,w+1.2,d+1.1,.9);
  // pendant lamp low over the table, with cable to the ceiling
  add(T,new THREE.CylinderGeometry(.08,.5,.28,32,1,true),new THREE.MeshStandardMaterial({color:0x2c3a2c,metalness:.5,roughness:.4,side:THREE.DoubleSide}),0,2.25,0);
  const bl=add(T,new THREE.SphereGeometry(.07,16,12),new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffd890,emissiveIntensity:4}),0,2.13,0);
  const L=new THREE.SpotLight(0xffe0b0,5,5,.8,.6,1.6);L.position.set(0,2.1,0);L.target.position.set(0,.8,0);T.add(L,L.target);
  shaft(T,0,0,2.1,1.4,.05).position.y=1.05;}
 // trophy hall: bevelled oak display shelves with brass trim and a back panel
 {const s=S.trophy,G=new THREE.Group();G.position.set(s.x,0,s.z);P.add(G);add(G,box(s.hw*2+.1,2.1,.08,.02),dark,0,1.05,-s.hd+.04);
  for(const y of [.55,1.17,1.79]){add(G,box(s.hw*2,.08,s.hd*2,.025),oak,0,y,0);add(G,box(s.hw*2,.02,.03,.008),brass,0,y+.03,s.hd-.02);}
  for(const ex of [-1,1])add(G,box(.08,2.1,s.hd*2,.02),oak,ex*s.hw,1.05,0);}
 // paths terminal: bevelled console with a glowing angled screen, keyboard and status LEDs
 {const s=S.paths,G=new THREE.Group();G.position.set(s.x,0,s.z);P.add(G);add(G,box(s.hw*2,1.0,s.hd*2,.06),gun,0,.5,0);add(G,box(s.hw*2-.1,.08,s.hd*2-.1,.03),steel,0,1.04,0);
  const scr=new THREE.Group();scr.position.set(-.05,1.45,0);scr.rotation.y=-Math.PI/2;scr.rotation.x=-.2;G.add(scr);add(scr,box(1.1,.7,.08,.03),gun,0,0,0);
  const [c,g]=cv(256,160);g.fillStyle='#04202c';g.fillRect(0,0,256,160);g.strokeStyle='#5ad0ff';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.arc(128,80,14+i*14,-.6+i,1.2+i);g.stroke();}g.fillStyle='#5ad0ff';g.font='bold 16px sans-serif';g.fillText('COMMANDER PATHS',50,150);
  const st=new THREE.CanvasTexture(c);st.colorSpace=THREE.SRGBColorSpace;add(scr,new THREE.PlaneGeometry(1,.6),new THREE.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:1.3}),0,0,.045);
  const kb=add(G,box(.25,.03,.6,.01),new THREE.MeshStandardMaterial({color:0x1a1c1e,roughness:.6}),-.45,1.08,0);kb.rotation.z=.08;
  for(let i=0;i<4;i++)add(G,new THREE.SphereGeometry(.018,8,6),new THREE.MeshStandardMaterial({color:0,emissive:[0x5aff7a,0xffcf5a,0x5aff7a,0xff4a3a][i],emissiveIntensity:2}),-s.hw-.005,.8,-.25+i*.16);
  const gl=new THREE.PointLight(0x40c8ff,3,3,2);gl.position.set(-.6,1.4,0);G.add(gl);}
 // bookshelves on the back wall either side of the flag, with books, rolled maps and binders
 for(const sx of [-1,1]){const x=sx*2.4,z=-D/2+.3,B=new THREE.Group();B.position.set(x,0,z);P.add(B);
  add(B,box(1.6,2.4,.05,.01),dark,0,1.2,-.2);for(const ex of [-.8,.8])add(B,box(.06,2.4,.42,.015),oak,ex,1.2,0);
  for(let k=0;k<5;k++){add(B,box(1.66,.04,.44,.01),oak,0,.08+k*.52,0);if(k<4){if(k===2&&sx>0)rolledMaps(B,-.3,.1+k*.52,0,5,k+sx*7);else books(B,-.76,.1+k*.52,0,k===1?.9:1.5,k*13+(sx>0?50:0));if(k===1)rolledMaps(B,.45,.1+k*.52,.02,3,k);}}
  add(B,box(1.7,.08,.46,.02),oak,0,2.42,0);ao(P,x,z+.05,2.2,1,.8);}
 // filing cabinet and a field radio crate
 {const F=new THREE.Group();F.position.set(-7.3,0,.6);P.add(F);for(let k=0;k<3;k++){add(F,box(.62,.42,.5,.02),gun,0,.22+k*.44,0);add(F,box(.2,.03,.03,.01),brass,.0,.34+k*.44,.26);}ao(P,-7.3,.6,1.2,1.1);}
 // cables: from the paths terminal and radio along the floor, plus conduits under the ceiling
 cable(P,[[5.6,.05,2.0],[4.6,.03,1.6],[3.2,.03,1.9],[2.4,.03,.6],[1.2,.03,-.2],[.4,.8,-.6]],.022);
 cable(P,[[-6.8,.9,1.7],[-6.6,.03,1.2],[-5.2,.03,.4],[-3.4,.03,.2],[-1.8,.03,-.2],[-1.2,.5,-.8]],.018,0x22201c);
 cable(P,[[7.6,.03,3.6],[6.6,.03,4.4],[5.2,.03,4.8],[4.0,.03,5.6]],.026,0x1a1a14);
 for(const z of [-D/2+.4,-D/2+.55])cable(P,[[-W/2,2.85,z],[W/2,2.85,z]],.035,0x3a3a34);
 for(let x=-W/2+1;x<W/2;x+=2)add(P,box(.08,.12,.2,.01),steel,x,2.85,-D/2+.47);
 // light shafts from the high window slits on the back wall
 for(const x of [-5.2,5.2]){const c=shaft(P,x,-3.4,3,1,.06);c.rotation.x=.25;}
 // contact shadows under existing props
 for(const [x,z,w,d] of [[-5.2,-3.4,4.8,1.6],[5.2,-3.4,3.2,1.6],[5.6,2.6,1.8,1.8],[-6.8,1.8,2,1.2],[0,-D/2+.5,6,1]])ao(P,x,z,w,d,.85);
 return P;}
// 10.4 trophy models: a lathe-turned cup with handles, a ribboned medal on a stand, a wall plaque and a star on a plinth.
// lit=false renders a dark matte "not yet earned" silhouette so the shelves read as a collection to complete.
const CUPP=[[0,0],[.075,0],[.075,.02],[.03,.035],[.022,.09],[.03,.1],[.075,.13],[.085,.22],[.08,.23],[0,.23]].map(([x,y])=>new THREE.Vector2(x,y));
export function trophyModel(kind,col,lit=true,seed=1){const g=new THREE.Group();
 const m=lit?new THREE.MeshStandardMaterial({color:col,metalness:.85,roughness:.22,emissive:col,emissiveIntensity:.08}):new THREE.MeshStandardMaterial({color:0x4a5260,metalness:.55,roughness:.45,emissive:0x1c2636,emissiveIntensity:.6,transparent:true,opacity:.72});
 const base=new THREE.MeshStandardMaterial({color:lit?0x2a1a10:0x1e1a16,roughness:.6,metalness:.1});
 const plq=new THREE.MeshStandardMaterial({color:lit?0xc9a25a:0x5a5040,metalness:.8,roughness:.35});
 g.add(Object.assign(new THREE.Mesh(new RoundedBoxGeometry(.17,.05,.13,2,.01),base),{castShadow:true}));const pl=new THREE.Mesh(new THREE.BoxGeometry(.09,.022,.004),plq);pl.position.set(0,.025,.067);g.add(pl);
 if(kind===0){const c=new THREE.Mesh(new THREE.LatheGeometry(CUPP,24),m);c.position.y=.025;g.add(c);for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.04,.008,8,16,Math.PI),m);h.position.set(s*.085,.2,0);h.rotation.z=s>0?-Math.PI/2:Math.PI/2;g.add(h);}}
 else if(kind===1){const st=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.2,6),plq);st.position.y=.12;g.add(st);
  const rib=new THREE.Mesh(new THREE.PlaneGeometry(.05,.09),new THREE.MeshStandardMaterial({color:lit?[0xb02a2a,0x2a4ab0,0x2a8a4a][seed%3]:0x1c1c1f,roughness:.8,side:THREE.DoubleSide}));rib.position.set(0,.17,.01);g.add(rib);
  const md=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.01,28),m);md.rotation.x=Math.PI/2;md.position.set(0,.1,.015);g.add(md);const st2=new THREE.Mesh(new THREE.TorusGeometry(.036,.004,6,28),m);st2.position.set(0,.1,.022);g.add(st2);}
 else if(kind===2){const b=new THREE.Mesh(new RoundedBoxGeometry(.13,.17,.02,2,.008),new THREE.MeshStandardMaterial({color:lit?0x4a2a18:0x121315,roughness:.5}));b.position.set(0,.12,-.02);b.rotation.x=-.12;g.add(b);
  const f=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,.006),m);f.position.set(0,.125,-.006);f.rotation.x=-.12;g.add(f);}
 else{const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.03:.07,a=i/10*Math.PI*2+Math.PI/2;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
  const s=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:2}),m);s.position.set(0,.13,-.01);g.add(s);const p=new THREE.Mesh(new THREE.CylinderGeometry(.012,.02,.06,10),m);p.position.y=.055;g.add(p);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
