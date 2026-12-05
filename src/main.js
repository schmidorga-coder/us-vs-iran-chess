import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import GAME from '../moves2.json';

const MOVES=GAME.moves, KSQ=GAME.ksq, VAL={p:1,n:3,b:3,r:5,q:9,k:0};
const INTRO=6, DT=1.3, T0=INTRO+.6;
const LASTT=T0+(MOVES.length-1)*DT, STRIKE=LASTT+2.4, ENDCARD=STRIKE+6.5, LOOP=STRIKE+13;

function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=mulberry(7);

// ---------- renderer ----------
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a2a2c);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.05,200);
scene.add(new THREE.HemisphereLight(0xe4e8ee,0x40382c,1.9));
const sun=new THREE.DirectionalLight(0xfff3e0,1.7);sun.position.set(5,12,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:7.5,bottom:-7.5,near:1,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.shadow.radius=4;scene.add(sun);
const boom=new THREE.PointLight(0xffa860,0,7,1.6);scene.add(boom);

const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},sat:{value:.74},grain:{value:.035},bars:{value:.075},time:{value:0},aspect:{value:1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float sat,grain,bars,time;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,sat)*vec3(1.,.985,.95);
 c.rgb+=(h(vUv*vec2(1733.,977.)+fract(time*7.13))-.5)*grain*(0.6+l);
 if(vUv.y<bars||vUv.y>1.-bars)c.rgb=vec3(0.);gl_FragColor=c;}`});
composer.addPass(grade);composer.addPass(new OutputPass());

// ---------- voxel builder ----------
const BOXG=new THREE.BoxGeometry(1,1,1).toNonIndexed();const BP=BOXG.attributes.position.array,BN=BOXG.attributes.normal.array;
class Vox{constructor(){this.m=new Map();}
 set(x,y,z,c){this.m.set(x+','+y+','+z,[x,y,z,c]);}
 box(x0,y0,z0,x1,y1,z1,f){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)this.set(x,y,z,typeof f==='function'?f(x,y,z):f);return this;}
 geo(u,jit=.12,oy=0){const M=this.m,has=(x,y,z)=>M.has(x+','+y+','+z);
  const cubes=[...M.values()].filter(([x,y,z])=>!(has(x+1,y,z)&&has(x-1,y,z)&&has(x,y+1,z)&&has(x,y-1,z)&&has(x,y,z+1)&&has(x,y,z-1)));
  const n=cubes.length,pos=new Float32Array(n*108),nor=new Float32Array(n*108),col=new Float32Array(n*108),c=new THREE.Color();const pal=[];
  cubes.forEach(([x,y,z,h],i)=>{c.set(h).multiplyScalar(1-jit/2+rnd()*jit);if(y>=2&&rnd()<.25)pal.push(c.getHex());
   for(let k=0;k<36;k++){const o=i*108+k*3;pos[o]=(BP[k*3]+x)*u;pos[o+1]=(BP[k*3+1]+y+.5-oy)*u;pos[o+2]=(BP[k*3+2]+z)*u;nor[o]=BN[k*3];nor[o+1]=BN[k*3+1];nor[o+2]=BN[k*3+2];col[o]=c.r;col[o+1]=c.g;col[o+2]=c.b;}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.palette=pal.length?pal:[0x333333];return g;}}
const VMAT=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95});
const U=.048;
const SIDES={
 w:{camo:[0xc2a878,0x9f8558,0xd9c69c,0x7d6646],boot:0x4a3622,skin:0xe0b088,hair:0x5a3c22,horse:[0x1f1d1c,0x2c2927],gear:0x6e5a3a,gear2:0x8a7650,crate:0x9a7a4a,crate2:0x7a7448,dark:0x3d3428,beard:false},
 b:{camo:[0x4f6b3a,0x3a5229,0x6b8250,0x26331b],boot:0x222419,skin:0xc8916a,hair:0x1e1a16,horse:[0x6b4326,0x553419],gear:0x34442a,gear2:0x4a5a36,crate:0x3e5030,crate2:0x4d5a38,dark:0x23291b,beard:true}};
function camoF(p){return(x,y,z)=>{const n=Math.sin(x*.9+y*.35)+Math.sin(y*.62+z*1.1+2)+Math.sin(z*.8-x*.55+4)+(rnd()-.5)*1.1;return n>1.25?p[3]:n>.35?p[2]:n<-1.1?p[1]:p[0]}}
function base(v,r=6){for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=x*x+z*z;if(d<=r*r+2){v.set(x,0,z,rnd()<.5?0xdfe3e7:0xc9cfd5);if(d<=(r-1)*(r-1)+1)v.set(x,1,z,rnd()<.7?0xf4f6f8:0xdde2e6);if(d<=(r-3)*(r-3)&&rnd()<.25)v.set(x,2,z,0xffffff);}}}
const GUN=0x262626,GUN2=0x3a3a3a;
// body voxels -> v, head voxels -> vh ; returns neck height (voxel)
function soldier(v,vh,S,o={}){const cf=camoF(S.camo),y0=o.y0??2;
 if(!o.mounted){v.box(-2,y0,-1,-1,y0+1,1,S.boot).box(1,y0,-1,2,y0+1,1,S.boot);v.box(-2,y0,2,-1,y0,2,S.boot).box(1,y0,2,2,y0,2,S.boot);v.box(-2,y0+2,-1,-1,y0+5,0,cf).box(1,y0+2,-1,2,y0+5,0,cf);v.set(-2,y0+3,1,S.gear);v.set(2,y0+3,1,S.gear);}
 else{v.box(-3,y0+2,0,-3,y0+4,2,cf).box(3,y0+2,0,3,y0+4,2,cf).box(-3,y0+1,1,-3,y0+1,2,S.boot).box(3,y0+1,1,3,y0+1,2,S.boot);}
 const t=y0+6;v.box(-2,t,-1,2,t+4,1,cf);v.box(-2,t,-1,2,t,1,S.dark);v.set(0,t,2,0xb09040);
 v.box(-2,t+1,2,-1,t+2,2,S.gear).box(1,t+1,2,2,t+2,2,S.gear);v.box(-1,t+3,2,1,t+3,2,S.gear2);// vest pouches
 if(!o.noPack){v.box(-2,t+1,-3,2,t+4,-2,S.gear);v.box(-2,t+5,-3,2,t+5,-2,S.dark);v.box(-1,t+2,-4,1,t+3,-4,S.gear2);v.set(-3,t,-1,0x5a5a50);}
 v.box(-3,t+1,0,-3,t+4,0,cf).box(3,t+1,0,3,t+4,0,cf);v.set(-3,t+4,-1,cf(0,0,0));v.set(3,t+4,-1,cf(0,0,0));
 const h=t+5;
 vh.box(-2,h,-2,2,h+3,2,S.skin);vh.box(-2,h+3,-2,2,h+3,-2,S.hair);vh.set(-1,h+2,2,0x161616);vh.set(1,h+2,2,0x161616);vh.set(-1,h+3,2,S.hair);vh.set(1,h+3,2,S.hair);vh.set(0,h+1,3,S.skin);vh.box(-1,h,2,1,h,2,0x8a5a48);vh.set(-3,h+1,0,S.skin);vh.set(3,h+1,0,S.skin);
 if(S.beard)vh.box(-2,h,2,2,h,2,S.hair),vh.set(-2,h+1,2,S.hair),vh.set(2,h+1,2,S.hair);
 if(o.cap==='helmet'){const hc=S.camo[1];vh.box(-3,h+4,-3,3,h+5,3,hc);for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if((Math.abs(x)==3||Math.abs(z)==3)&&z<3)vh.set(x,h+3,z,hc);vh.box(-2,h+6,-2,2,h+6,2,hc);vh.set(-3,h+2,0,S.dark);vh.set(3,h+2,0,S.dark);
  if(!S.beard)vh.box(-2,h+5,3,2,h+5,3,0x5a6870),vh.set(-1,h+5,3,0x8fb0c0),vh.set(1,h+5,3,0x8fb0c0);else vh.box(-3,h+5,-3,3,h+5,-3,S.camo[3]);}
 if(o.cap==='beret'){vh.box(-3,h+4,-3,3,h+4,3,0x6a1a1a);vh.box(-3,h+5,-3,1,h+5,2,0x6a1a1a);vh.set(-1,h+4,3,0xd8b040);}
 if(o.cap==='officer'){vh.box(-3,h+4,-3,3,h+4,3,S.dark);vh.box(-2,h+5,-2,2,h+7,2,S.camo[0]);vh.box(-1,h+8,-1,1,h+9,1,S.camo[0]);vh.set(0,h+10,0,S.camo[3]);vh.box(-2,h+4,3,2,h+4,4,0x161616);vh.set(0,h+6,3,0xd8b040);
  v.box(-1,t+3,2,1,t+3,3,GUN);v.set(-1,t+3,4,0x5a7a90);v.set(1,t+3,4,0x5a7a90);// binoculars
  v.box(2,t+5,-3,2,t+14,-3,0x2a2a2a);v.set(2,t+15,-3,0xd03030);}// radio antenna
 if(o.cap==='general'){vh.box(-3,h+4,-3,3,h+4,3,0xb8952e);vh.box(-3,h+5,-3,3,h+6,3,S.dark);vh.box(-2,h+7,-2,2,h+7,2,S.dark);vh.box(-2,h+4,3,2,h+4,4,0x111111);vh.set(0,h+6,4,0xf0d050);vh.set(-1,h+6,4,0xf0d050);vh.set(1,h+6,4,0xf0d050);
  v.box(-4,t+4,-1,-3,t+4,1,0xd0aa3a).box(3,t+4,-1,4,t+4,1,0xd0aa3a);[0xc03030,0x3050c0,0xe0c040,0x30a050].forEach((c,i)=>v.set(-2+i%2,t+3-(i>>1),2,c));v.box(1,t+2,2,2,t+3,2,0xe8e0c8);
  v.box(-3,o.mounted?t:y0+1,-2,3,t+4,-2,0x5a1c1c);v.box(-3,y0+1,-3,3,y0+1,-3,0x5a1c1c);}
 if(o.rifle){for(let i=0;i<10;i++)v.set(-4+i,t+1+(i*.45|0),2+(i>5?1:0),i>6?GUN:GUN2);v.set(-4,t,2,0x5e4628);v.set(-5,t,2,0x5e4628);v.set(0,t+2,3,GUN);v.set(0,t+1,3,GUN);v.set(1,t+3,3,0x111111);v.set(2,t+4,3,0x111111);
  v.set(-2,t+1,2,S.skin);v.set(3,t+3,2,S.skin);v.set(6,t+4,3,0x777777);}
 if(o.pistol){v.box(3,t,1,3,t,3,GUN);v.set(3,t+1,1,S.skin);}
 if(o.pole){v.box(4,y0,1,4,y0+26,1,0x8a8a86);v.set(4,y0+27,1,0xd8c060);v.set(3,t+3,1,S.skin);v.set(3,t+1,1,S.skin);}
 return h;}
function horse(v,vh,S){const hc=()=>rnd()<.6?S.horse[0]:S.horse[1];
 for(const [x,z] of [[-2,-4],[2,-4],[-2,4],[2,4]]){v.box(x,2,z,x,6,z,hc);v.set(x,2,z,0x141414);}
 v.box(-2,7,-5,2,10,4,hc);v.box(-1,10,4,1,13,6,hc);v.box(-1,12,6,1,14,9,hc);v.set(-1,15,6,hc());v.set(1,15,6,hc());v.set(-2,13,7,0x0c0c0c);v.set(2,13,7,0x0c0c0c);v.box(-1,12,9,1,12,9,0x3a2a20);
 v.box(0,11,2,0,15,5,0x141210);v.box(0,6,-6,0,9,-6,0x141210);v.box(-2,10,-2,2,10,1,S.gear);v.box(-3,8,-1,-3,9,0,S.gear2).box(3,8,-1,3,9,0,S.gear2);v.box(-3,7,-4,-3,9,-3,S.gear).box(3,7,-4,3,9,-3,S.gear);}
function rookW(v,S){const wood=(x,y,z)=>(y==2||y==7||(Math.abs(x)==4&&Math.abs(z)==4)||((x+z)%4==0&&Math.abs(z)==4))?0x5e4628:S.crate;
 v.box(-4,2,-4,4,7,4,wood);v.box(-3,8,-3,3,12,3,(x,y,z)=>(y==8||y==12||Math.abs(x)==3&&Math.abs(z)==3)?0x4a4a2a:S.crate2);v.box(-1,10,4,1,10,4,0xe8e0c0);v.box(-2,9,4,-2,11,4,0xe8e0c0);
 for(let i=0;i<8;i++)v.box(-1,13+i,-1+(i*.6|0),0,14+i,(i*.6|0),0x3b3d38);v.box(-2,13,2,-2,15,3,GUN).box(1,13,2,1,15,3,GUN);v.box(-2,21,3,1,21,5,0x2a2a28);
 for(let a=0;a<14;a++){const x=Math.round(Math.cos(a/14*6.28)*5.4),z=Math.round(Math.sin(a/14*6.28)*5.4);if(z<2)v.box(x,2,z,x,3,z,0xb8a070);}}
function rookB(v,S){v.box(-4,2,-5,4,7,5,(x,y,z)=>(y==2||y==7||Math.abs(z)==5&&Math.abs(x)==4)?0x26331b:S.crate);v.box(-3,4,6,3,5,6,0xd8d4c0);
 for(const mx of [-3,1])for(let z=-5;z<=6;z++){const y=8+((z+5)*.45|0);v.box(mx,y,z,mx+1,y+1,z,z>=5?0xb03424:(z==0?0x30302c:0xc9ccc8));if(z==-5){v.set(mx-1,y,z,0x333);v.set(mx+2,y,z,0x333);v.set(mx,y+2,z,0x333);}}
 v.box(-4,8,-4,4,8,-3,0x2c2c2c);v.box(-5,2,-2,-5,4,2,0x555a48);}
function makeFlagTex(side){const cv=document.createElement('canvas');cv.width=38;cv.height=24;const g=cv.getContext('2d');
 if(side==='w'){for(let i=0;i<13;i++){g.fillStyle=i%2?'#f2f2f2':'#b22234';g.fillRect(0,Math.floor(i*24/13),38,2);}g.fillStyle='#3c3b6e';g.fillRect(0,0,17,13);g.fillStyle='#fff';for(let y=0;y<5;y++)for(let x=0;x<6;x++)if((x+y)%2==0)g.fillRect(1+x*2.7|0,1+y*2.4|0,1,1);}
 else{g.fillStyle='#239f40';g.fillRect(0,0,38,8);g.fillStyle='#f4f4f4';g.fillRect(0,8,38,8);g.fillStyle='#da0000';g.fillRect(0,16,38,8);g.fillRect(18,10,2,4);g.fillRect(16,10,1,4);g.fillRect(21,10,1,4);}
 const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t;}
const flagMats={w:null,b:null};
const geoCache={};
function pieceGeo(side,type){const k=side+type;if(geoCache[k])return geoCache[k];const S=SIDES[side],v=new Vox(),vh=new Vox();let neck=0;
 if(type==='n'){base(v,7);horse(v,vh,S);neck=soldier(v,vh,S,{y0:9,mounted:true,cap:'helmet',rifle:true,noPack:true});}
 else{base(v);if(type==='p')neck=soldier(v,vh,S,{cap:'helmet',rifle:true});if(type==='b')neck=soldier(v,vh,S,{cap:'officer',pistol:true});
  if(type==='q')neck=soldier(v,vh,S,{cap:'beret',pole:true});if(type==='k')neck=soldier(v,vh,S,{cap:'general',pistol:true,noPack:true});if(type==='r')(side==='w'?rookW:rookB)(v,S);}
 const body=v.geo(U),head=vh.m.size?vh.geo(U,.12,neck):null;body.palette=body.palette.concat(head?head.palette:[]);
 return geoCache[k]={body,head,neck};}

// ---------- board & props ----------
const sqPos=sq=>new THREE.Vector3(sq.charCodeAt(0)-97-3.5,0,3.5-(+sq[1]-1));
{const vs=.125,list=[];
 for(let f=0;f<8;f++)for(let r=0;r<8;r++){const light=(f+r)%2==1,xmark=light&&rnd()<.45;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=f-3.5+(i-3.5)*vs,z=3.5-r+(j-3.5)*vs;let c,h=0;
   if(light){c=rnd()<.25?0xbca478:0xcbb48a;if(xmark&&i>=2&&i<=5&&(i==j||i==7-j))c=0xab946c;if(rnd()<.035){c=0x6d8a40;h=1;}}
   else{c=rnd()<.62?(rnd()<.5?0x5d7a3a:0x4f6c30):(rnd()<.5?0x6b5233:0x5a4429);if(c==0x5d7a3a&&rnd()<.05)h=1;}
   list.push([x,-vs/2,z,c,1]);if(h)list.push([x,vs*.3,z,c==0x6d8a40?0x7a9848:0x6a8a42,.55]);}}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(vs,vs,vs),new THREE.MeshStandardMaterial({flatShading:true,roughness:1}),list.length);
 const m=new THREE.Matrix4(),c=new THREE.Color();list.forEach(([x,y,z,h,s],i)=>{m.makeScale(s,s,s).setPosition(x,y,z);im.setMatrixAt(i,m);im.setColorAt(i,c.set(h).multiplyScalar(.9+rnd()*.16));});
 im.receiveShadow=im.castShadow=true;scene.add(im);
 const slab=new THREE.Mesh(new THREE.BoxGeometry(8,.35,8),new THREE.MeshStandardMaterial({color:0x4a3826,roughness:1}));slab.position.y=-.3;scene.add(slab);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(11.6,.7,11.6),new THREE.MeshStandardMaterial({color:0x151515,roughness:.9}));frame.position.y=-.365;frame.receiveShadow=true;scene.add(frame);
 const label=(txt,x,z)=>{const cv=document.createElement('canvas');cv.width=cv.height=12;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.font='bold 11px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,6,6.5);
  const d=g.getImageData(0,0,12,12);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;g.putImageData(d,0,0);
  const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.46,.46),new THREE.MeshBasicMaterial({map:t,transparent:true,color:0xdddddd}));p.rotation.x=-Math.PI/2;p.position.set(x,.002,z);scene.add(p);};
 for(let i=0;i<8;i++){const L='ABCDEFGH'[i];label(L,i-3.5,4.42);label(L,i-3.5,-4.42);label(''+(i+1),-4.42,3.5-i);label(''+(i+1),4.42,3.5-i);}
 // ambient props on the outer frame band (|coord| 4.85..5.7), voxel unit .1
 const pv=new Vox(),P=.1;const at=(X,Z)=>[Math.round(X/P),Math.round(Z/P)];
 const sandbags=(X,Z,len,alongX)=>{const [cx,cz]=at(X,Z);for(let row=0;row<3;row++)for(let k=0;k<len-row;k++){const o=k*3+row*1.5|0;const x=alongX?cx+o-len*1.5:cx,z=alongX?cz:cz+o-len*1.5;const col=rnd()<.5?0xb9a273:0xa38c60;
  pv.box(alongX?x:x-1,row*2,alongX?z-1:z,alongX?x+2:x+1,row*2+1,alongX?z+1:z+2,col);}};
 const crate=(X,Z,s,c)=>{const [cx,cz]=at(X,Z);pv.box(cx-s,0,cz-s,cx+s,2*s,cz+s,(x,y,z)=>(y==0||y==2*s||Math.abs(x-cx)==s&&Math.abs(z-cz)==s)?0x4e3a22:c);};
 const barrel=(X,Z,c)=>{const [cx,cz]=at(X,Z);for(let y=0;y<9;y++)for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(x*x+z*z<=5)pv.set(cx+x,y,cz+z,(y==2||y==6)?0x2a2a2a:c);pv.set(cx+1,9,cz,0x222);};
 const E=5.25;
 sandbags(-2,E,6,true);sandbags(2.5,-E,5,true);sandbags(E,1.5,5,false);sandbags(-E,-2,6,false);
 crate(-E+.1,E-.1,3,0x8a6a3e);crate(-E+.5,E-.2,2,0x6b6a3a);barrel(E-.1,E-.2,0x5a6a3a);barrel(E-.5,E-.1,0x7a2a1e);barrel(E-.2,E-.6,0x5a6a3a);
 crate(E-.1,-E+.1,3,0x3e5030);crate(E-.6,-E+.1,2,0x4d5a38);barrel(-E+.1,-E+.2,0x3a4a2a);barrel(-E+.5,-E+.1,0x555555);
 barrel(0.6,E+.1,0x6a5a3a);crate(-E,1.2,2,0x8a6a3e);crate(E,-2.2,2,0x3e5030);barrel(-3.6,-E,0x3a4a2a);crate(3.5,E,2,0x6b6a3a);
 const pm=new THREE.Mesh(pv.geo(P,.14),VMAT);pm.position.y=-.015;pm.castShadow=pm.receiveShadow=true;scene.add(pm);}

// ---------- particle pools (instanced) ----------
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_c=new THREE.Color();
class Pool{constructor(n,mat,o){this.n=n;this.o=o;this.mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,n);this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.mesh.frustumCulled=false;this.mesh.castShadow=!!o.shadow;
  this.d=new Float32Array(n*12);this.i=0;for(let k=0;k<n;k++){this.mesh.setColorAt(k,_c.set(0xffffff));this.mesh.setMatrixAt(k,_m.makeScale(0,0,0));}scene.add(this.mesh);}
 emit(x,y,z,vx,vy,vz,size,color,life){const k=this.i;this.i=(this.i+1)%this.n;const d=this.d,o=k*12;d.set([x,y,z,vx,vy,vz,size,0,life,rnd()*6,rnd()*6,1],o);this.mesh.setColorAt(k,_c.set(color));this.mesh.instanceColor.needsUpdate=true;}
 clear(){this.d.fill(0);}
 update(dt){const d=this.d,O=this.o;for(let k=0;k<this.n;k++){const o=k*12;if(!d[o+11]){continue;}d[o+7]+=dt;const u=d[o+7]/d[o+8];
   if(u>=1){d[o+11]=0;this.mesh.setMatrixAt(k,_m.makeScale(0,0,0));continue;}
   d[o+4]-=O.g*dt;const dr=Math.exp(-O.drag*dt);d[o+3]*=dr;d[o+4]*=O.g?1:dr;d[o+5]*=dr;
   d[o]+=d[o+3]*dt;d[o+1]+=d[o+4]*dt;d[o+2]+=d[o+5]*dt;let sz=d[o+6];
   if(O.bounce&&d[o+1]<sz/2){d[o+1]=sz/2;d[o+4]*=-O.bounce;d[o+3]*=.6;d[o+5]*=.6;d[o+9]*=.5;d[o+10]*=.5;}
   const sc=O.fade==='smoke'?sz*(.5+1.6*u)*(u>.6?(1-u)/.4:1):O.fade==='spark'?sz*(1-u):sz*(u>.7?(1-u)/.3:1);
   const spin=d[o+7]*(O.bounce&&d[o+1]<=sz/2+.001?0:1);d[o+9]+=0;_e.set(d[o+9]+d[o+7]*d[o+9],d[o+10]+d[o+7]*d[o+10],0);_q.setFromEuler(_e);
   this.mesh.setMatrixAt(k,_m.compose(_p.set(d[o],d[o+1],d[o+2]),_q,_s.set(sc,O.fade==='spark'?sc*.4:sc,sc)));}
  this.mesh.instanceMatrix.needsUpdate=true;}}
const debris=new Pool(900,new THREE.MeshStandardMaterial({flatShading:true,roughness:.9}),{g:9.8,bounce:.35,drag:.3,shadow:true});
const smoke=new Pool(700,new THREE.MeshStandardMaterial({flatShading:true,roughness:1,transparent:true,opacity:.5,depthWrite:false}),{g:0,drag:1.6,fade:'smoke'});
const sparks=new Pool(400,new THREE.MeshBasicMaterial({toneMapped:false}),{g:6,drag:1.2,fade:'spark'});

// ---------- audio (procedural, after first click) ----------
let AC=null,master;const hint=document.getElementById('hint');
function startAudio(){if(AC)return;AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;const dg=AC.createGain();dg.gain.value=.11;lp.connect(dg);dg.connect(master);
 for(const f of [41,41.6,61.7]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start();}
 const lfo=AC.createOscillator();lfo.frequency.value=.07;const lg=AC.createGain();lg.gain.value=70;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();hint.style.opacity=0;}
addEventListener('pointerdown',startAudio);addEventListener('keydown',e=>{startAudio();if(e.key==='g'||e.key==='G')grade.uniforms.grain.value=grade.uniforms.grain.value?0:.035;if(e.key==='l'||e.key==='L')grade.uniforms.bars.value=grade.uniforms.bars.value?0:.075;});
function noise(dur){const b=AC.createBuffer(1,AC.sampleRate*dur|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;return s;}
function sfxShot(){if(!AC)return;const t=AC.currentTime,n=noise(.25),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=1800;f.Q.value=.7;g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);n.connect(f);f.connect(g);g.connect(master);n.start(t);}
function sfxBoom(big){if(!AC)return;const t=AC.currentTime,n=noise(1.6),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.setValueAtTime(1200,t);f.frequency.exponentialRampToValueAtTime(90,t+1.2);g.gain.setValueAtTime(big?1.4:.9,t);g.gain.exponentialRampToValueAtTime(.001,t+1.5);n.connect(f);f.connect(g);g.connect(master);n.start(t);
 const o=AC.createOscillator(),og=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(32,t+.5);og.gain.setValueAtTime(big?1.2:.8,t);og.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(og);og.connect(master);o.start(t);o.stop(t+.7);}
function sfxHop(){if(!AC)return;const t=AC.currentTime,n=noise(.12),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=500;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);n.connect(f);f.connect(g);g.connect(master);n.start(t);}

// ---------- pieces & choreography ----------
let pieces={},tasks=[],craters=[],now=0,PLIES=[];const dyn=new THREE.Group();scene.add(dyn);const flags=[],idle=[];
const PSTART={w:{p:'abcdefgh'.split('').map(f=>f+'2'),r:['a1','h1'],n:['b1','g1'],b:['c1','f1'],q:['d1'],k:['e1']},b:{p:'abcdefgh'.split('').map(f=>f+'7'),r:['a8','h8'],n:['b8','g8'],b:['c8','f8'],q:['d8'],k:['e8']}};
function makePiece(side,type,sq){const G=pieceGeo(side,type),g=new THREE.Group(),inner=new THREE.Group(),m=new THREE.Mesh(G.body,VMAT);m.castShadow=m.receiveShadow=true;inner.add(m);g.add(inner);let head=null;
 if(G.head){head=new THREE.Mesh(G.head,VMAT);head.position.y=G.neck*U;head.castShadow=true;inner.add(head);}
 if(type==='q'){const fg=new THREE.PlaneGeometry(.58,.37,18,8);fg.translate(.29,0,0);fg.userData.base=fg.attributes.position.array.slice();
  const f=new THREE.Mesh(fg,flagMats[side]||(flagMats[side]=new THREE.MeshStandardMaterial({map:makeFlagTex(side),side:THREE.DoubleSide,flatShading:true,roughness:.9})));f.castShadow=true;f.position.set(4*U+.01,28*U+.36-.19,U);inner.add(f);flags.push(f);}
 const sc=type==='k'?1.12:1;g.scale.setScalar(sc);g.position.copy(sqPos(sq));const face=side==='w'?Math.PI:0;g.rotation.y=face;
 g.userData={side,type,face,pal:G.body.palette,sc,inner,head,ph:rnd()*6.28};dyn.add(g);idle.push(g);return g;}
const at=(start,dur,update,end)=>tasks.push({start,dur,update,end});
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function turnTo(p,start,ang,dur=.25){let a0;at(start,dur,u=>{if(a0===undefined){a0=p.rotation.y;ang=a0+(((ang-a0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);}p.rotation.y=a0+(ang-a0)*ease(u);});}
function dust(x,z,n=14,c=0xcdbb98){for(let i=0;i<n;i++){const a=rnd()*6.28,s=.8+rnd()*1.4;smoke.emit(x+Math.cos(a)*.2,.05,z+Math.sin(a)*.2,Math.cos(a)*s,.25+rnd()*.4,Math.sin(a)*s,.07+rnd()*.06,c,.7+rnd()*.4);}}
function hop(p,start,to){let a;const b=sqPos(to);at(start,.6,u=>{if(!a)a=p.position.clone();const d=a.distanceTo(b);p.position.lerpVectors(a,b,ease(u));p.position.y=Math.sin(Math.PI*u)*(.55+d*.12);},
 ()=>{p.position.copy(b);dust(b.x,b.z);sfxHop();at(now,.2,u=>{const s=p.userData.sc,k=Math.sin(Math.PI*u);p.scale.set(s*(1+.12*k),s*(1-.22*k),s*(1+.12*k));},()=>p.scale.setScalar(p.userData.sc));});}
const flash=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));flash.visible=false;scene.add(flash);
const tracer=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.5),new THREE.MeshBasicMaterial({color:0xffd23a,toneMapped:false}));tracer.visible=false;scene.add(tracer);
const fball=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fball.visible=false;scene.add(fball);
function fire(p,start,target){let A,B;at(start,.2,u=>{if(!A){const dir=new THREE.Vector3().subVectors(target,p.position).setY(0).normalize();A=p.position.clone().addScaledVector(dir,.4).setY(p.position.y+.5);B=target.clone().setY(.45);
  flash.position.copy(A);flash.visible=tracer.visible=true;boom.position.copy(A);boom.intensity=Math.max(boom.intensity,3);sfxShot();for(let i=0;i<6;i++)sparks.emit(A.x,A.y,A.z,dir.x*3+(rnd()-.5)*2,rnd()*2,dir.z*3+(rnd()-.5)*2,.05,0xffd060,.25);}
  flash.scale.setScalar(.1+.14*Math.sin(Math.PI*Math.min(1,u*2)));flash.material.opacity=1-u;tracer.position.lerpVectors(A,B,Math.min(1,u*1.25));tracer.lookAt(B);},()=>{flash.visible=tracer.visible=false;});}
function explode(p){const pos=p.position.clone(),pal=p.userData.pal,s=p.userData.sc,big=VAL[p.userData.type]>=5||p.userData.type==='k';dyn.remove(p);idle.splice(idle.indexOf(p),1);
 const f=p.userData.inner.children.find(c=>flags.includes(c));if(f)flags.splice(flags.indexOf(f),1);
 const N=big?90:50;for(let i=0;i<N;i++){const a=rnd()*6.28,sp=1+rnd()*(big?3.4:2.4);debris.emit(pos.x+(rnd()-.5)*.4,.1+rnd()*.8*s,pos.z+(rnd()-.5)*.4,Math.cos(a)*sp,2+rnd()*3.5,Math.sin(a)*sp,(.05+rnd()*.07)*s,pal[i%pal.length],1.8+rnd()*.8);}
 for(let i=0;i<(big?40:22);i++){const a=rnd()*6.28,sp=2+rnd()*4;sparks.emit(pos.x,.4,pos.z,Math.cos(a)*sp,1+rnd()*4,Math.sin(a)*sp,.04+rnd()*.03,rnd()<.5?0xffe080:0xff8a30,.4+rnd()*.4);}
 for(let i=0;i<(big?34:20);i++)smoke.emit(pos.x+(rnd()-.5)*.5,.2+rnd()*.5,pos.z+(rnd()-.5)*.5,(rnd()-.5)*.8,.4+rnd()*.8,(rnd()-.5)*.8,.18+rnd()*.18,rnd()<.5?0x3a3734:0x55504a,1.6+rnd()*1.4);
 fball.position.copy(pos).setY(.45);fball.visible=true;at(now,.35,u=>{fball.scale.setScalar((.2+.6*u)*(big?1.15:.9));fball.material.opacity=.75*(1-u)*(1-u);},()=>fball.visible=false);
 boom.position.copy(pos).setY(.8);boom.intensity=big?22:13;sfxBoom(big);
 const v=new Vox();for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const d=i*i+j*j+rnd()*5;if(d<18)v.set(i,0,j,d<6?0x151413:d<12?0x26231f:0x3a342c);if(d>10&&d<16&&rnd()<.35)v.set(i,1,j,0x2e2a25);}
 const sc=new THREE.Mesh(v.geo(.1,.2),VMAT);sc.position.set(pos.x,-.035,pos.z);sc.receiveShadow=true;dyn.add(sc);craters.push({x:pos.x,z:pos.z,t:now});}

function reset(){for(const c of [...dyn.children]){dyn.remove(c);if(c.geometry&&!Object.values(geoCache).some(g=>g.body===c.geometry))c.geometry.dispose();}
 flags.length=0;idle.length=0;pieces={};tasks=[];craters=[];debris.clear();smoke.clear();sparks.clear();rnd=mulberry(99);
 for(const s of ['w','b'])for(const t in PSTART[s])for(const sq of PSTART[s][t])pieces[sq]=makePiece(s,t,sq);
 PLIES=[];MOVES.forEach((mv,i)=>{const T=T0+i*DT;PLIES.push({T,mv,capT:mv.cap?T+.42:null,big:mv.cap&&VAL[mv.cap]>=3});
  at(T,0,()=>{},()=>{const p=pieces[mv.from];delete pieces[mv.from];const victim=pieces[mv.to];pieces[mv.to]=p;PLIES[i].piece=p;
   setStatus(`${mv.color==='w'?'US':'IRAN'} > ${(i>>1)+1}${mv.color==='w'?'.':'...'} ${mv.san}`);
   if(victim){const tp=sqPos(mv.to),d=tp.clone().sub(p.position);turnTo(p,T,Math.atan2(d.x,d.z));fire(p,T+.27,tp);at(T+.42,0,()=>{},()=>explode(victim));hop(p,T+.5,mv.to);turnTo(p,T+1.12,p.userData.face,.16);}
   else{hop(p,T+.05,mv.to);if(p.userData.type==='n'){const d=sqPos(mv.to).sub(p.position);turnTo(p,T,Math.atan2(d.x,d.z),.15);turnTo(p,T+.7,p.userData.face,.25);}}
   if(mv.flags.includes('q')||mv.flags.includes('k')){const r=mv.color==='w'?'1':'8',[rf,rt]=mv.flags.includes('q')?['a'+r,'d'+r]:['h'+r,'f'+r];const rk=pieces[rf];delete pieces[rf];pieces[rt]=rk;hop(rk,T+.15,rt);}});});
 const last=MOVES[MOVES.length-1];
 at(STRIKE-1.2,0,()=>{},()=>{const r=pieces[last.to],k=pieces[KSQ],kp=sqPos(KSQ),d=kp.clone().sub(r.position);setStatus(`US > ${last.san}  CHECKMATE`);
  turnTo(r,STRIKE-1.2,Math.atan2(d.x,d.z),.5);fire(r,STRIKE-.3,kp);at(STRIKE,0,()=>{},()=>{explode(k);delete pieces[KSQ];});});
 at(STRIKE+.8,0,()=>{},()=>setStatus('US Wins the simulation'));}

// ---------- UI ----------
const stCv=document.getElementById('status'),stG=stCv.getContext('2d',{willReadFrequently:true});
function setStatus(txt){stCv.width=Math.max(8,txt.length*6+4);stCv.height=10;stG.clearRect(0,0,stCv.width,10);stG.fillStyle='#fff';stG.font='bold 8px monospace';stG.textBaseline='top';stG.fillText(txt,2,1);
 const d=stG.getImageData(0,0,stCv.width,10);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>100?255:0;stG.putImageData(d,0,0);stCv.style.width=(stCv.width*.26)+'vh';}
const span=LASTT-T0;
const CH=[[INTRO,'OPENING CONTACT'],[T0+span*.13,'THE STANDOFF'],[T0+span*.27,'THE COUNTERATTACK'],[T0+span*.42,'BREAKTHROUGH'],[T0+span*.57,"THE KING'S HUNT"],[T0+span*.72,'LAST STAND'],[T0+span*.87,'THE FINAL STRIKE'],[STRIKE,'CHECKMATE']];
const chEl=document.getElementById('chapter'),ui=document.getElementById('ui'),introEl=document.getElementById('intro'),endEl=document.getElementById('endcard');
let curCh=-2;function updUI(t){let c=-1;CH.forEach(([s],i)=>{if(t>=s)c=i});if(c!==curCh){curCh=c;chEl.style.opacity=0;if(c>=0)setTimeout(()=>{chEl.textContent=CH[curCh]?.[1]??'';chEl.style.opacity=1;},450);}
 introEl.style.opacity=t<INTRO-1?1:0;endEl.style.opacity=t>ENDCARD&&t<LOOP-.6?1:0;ui.style.opacity=t>INTRO-.5&&t<ENDCARD?1:0;}

// ---------- camera choreography ----------
const SHOTS=[[0,'crane',.6]];
{const cyc=['iso','track','orbit','dolly','track','crane','iso','track'];let t=INTRO,ci=0,used=new Set();
 while(t<STRIKE-2.2){const big=PLIES.length?null:null;let b=null;
  for(const p of MOVES.map((mv,i)=>({mv,capT:mv.cap?T0+i*DT+.42:null,v:mv.cap?VAL[mv.cap]:0})))if(p.capT&&p.v>=3&&p.capT>t+.9&&p.capT<t+4.5&&!used.has(p.capT)){b=p;break;}
  if(b){used.add(b.capT);SHOTS.push([Math.max(t,b.capT-1.5),'close',rnd()*6.28,sqPos(b.mv.to)]);t=b.capT+1.7;}
  else{SHOTS.push([t,cyc[ci++%cyc.length],rnd()*6.28]);t+=3.4+rnd()*1.2;}}
 SHOTS.push([STRIKE-2.2,'mate',.9,sqPos(KSQ)],[STRIKE+1.4,'final',.75]);}
// slow-motion windows (film time): big captures of rooks/queens and the final strike
const SLOW=MOVES.map((mv,i)=>mv.cap&&VAL[mv.cap]>=5?[T0+i*DT+.25,T0+i*DT+1.05,.32]:null).filter(Boolean).concat([[STRIKE-.45,STRIKE+1.3,.2]]);
const rate=t=>{for(const [a,b,r] of SLOW)if(t>a&&t<b)return r;return 1;};
function shotIdx(t){let s=0;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i][0])s=i;return s;}
function mover(t){let p=null;for(const x of PLIES)if(x.T<=t&&x.piece&&x.piece.parent)p=x.piece;return p?p.position.clone():new THREE.Vector3();}
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3(),dPos=new THREE.Vector3(),dLook=new THREE.Vector3();let lastShot=-1;
function desired(t){const i=shotIdx(t),[ts,type,a,f]=SHOTS[i],te=SHOTS[i+1]?.[0]??ts+4,l=t-ts,u=Math.min(1,l/Math.max(.1,te-ts));
 if(type==='iso'){const ang=a+l*.035,r=11.5-l*.3;dPos.set(Math.sin(ang)*r,8.6-l*.12,Math.cos(ang)*r);dLook.set(0,-.4,0);}
 else if(type==='orbit'){const ang=a+l*.16;dPos.set(Math.sin(ang)*10,5.4,Math.cos(ang)*10);dLook.set(0,0,0);}
 else if(type==='track'){const m=mover(t+.1);dLook.copy(m).setY(.45+m.y*.5);const ang=a+l*.05;dPos.set(m.x+Math.sin(ang)*4.3,1.8,m.z+Math.cos(ang)*4.3);}
 else if(type==='dolly'){const s=-7+14*ease(u),side=a>3.14?1:-1;dPos.set(Math.cos(a)*s+Math.sin(a)*7*side,2.3,-Math.sin(a)*s+Math.cos(a)*7*side);dLook.set(Math.cos(a)*s*.5,.2,-Math.sin(a)*s*.5);}
 else if(type==='crane'){const e=ease(u),ang=a+e*.5,r=7.5+3*e;dPos.set(Math.sin(ang)*r,.9+8*e,Math.cos(ang)*r);dLook.set(0,.3-.6*e,0);}
 else if(type==='close'||type==='mate'){const ang=a+l*.09,r=type==='mate'?4.6-l*.12:3.4;dLook.copy(f).setY(.45);dPos.set(f.x+Math.sin(ang)*r,1.5+l*.05,f.z+Math.cos(ang)*r);}
 else{const v=Math.min(1,l/8),e=1-Math.pow(1-v,3),ang=a+.3*e,r=5+11.5*e;dPos.set(Math.sin(ang)*r,3+9*e,Math.cos(ang)*r);dLook.set(0,0,0);}
 return i;}

// ---------- main loop ----------
let wall0=null,lastWall=0,ft=0;reset();
function frame(ms){requestAnimationFrame(frame);if(wall0===null){wall0=ms;lastWall=ms;}
 const wdt=Math.min(.25,(ms-lastWall)/1000);lastWall=ms;const r=rate(ft),dt=wdt*r;ft+=dt;
 if(ft>=LOOP){ft=0;reset();lastShot=-1;curCh=-2;setStatus('SIMULATION START');}
 const t=now=ft;
 for(let k=0;k<tasks.length;k++){const tk=tasks[k];if(t<tk.start)continue;const u=tk.dur?Math.min(1,(t-tk.start)/tk.dur):1;tk.update(u);if(u>=1){tasks.splice(k--,1);tk.end&&tk.end();}}
 // physics with substeps so slow machines don't tunnel
 const steps=Math.ceil(dt/.034);for(let s=0;s<steps;s++){const h=dt/steps;debris.update(h);smoke.update(h);sparks.update(h);}
 for(const c of craters){const age=t-c.t;if(age<9&&rnd()<dt*9*(1-age/9))smoke.emit(c.x+(rnd()-.5)*.3,.05,c.z+(rnd()-.5)*.3,(rnd()-.5)*.1,.35+rnd()*.25,(rnd()-.5)*.1,.1+rnd()*.08,0x4a4641,2.2);}
 boom.intensity*=Math.exp(-9*dt);
 for(const p of idle){const d=p.userData,ph=d.ph;d.inner.scale.y=1+.014*Math.sin(t*2.2+ph);d.inner.position.y=d.type==='n'?Math.abs(Math.sin(t*1.4+ph))*.015:0;if(d.head)d.head.rotation.y=Math.sin(t*.45+ph)*.45*Math.max(0,Math.sin(t*.21+ph*2));}
 for(const f of flags){const p=f.geometry.attributes.position,b=f.geometry.userData.base;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.array[i*3+2]=Math.sin(x*11-t*7+y*3)*.06*(x/.58)+Math.sin(x*23-t*11)*.012*(x/.58);}p.needsUpdate=true;}
 updUI(t);
 const si=desired(t);if(si!==lastShot){camPos.copy(dPos);camLook.copy(dLook);lastShot=si;}else{const k=1-Math.exp(-4*dt);camPos.lerp(dPos,k);camLook.lerp(dLook,k);}
 camera.position.copy(camPos);camera.lookAt(camLook);grade.uniforms.time.value=ms/1000;composer.render();
 window.__ft=ft;}
setStatus('SIMULATION START');requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});
setTimeout(()=>{if(!AC)hint.style.opacity=.0;},12000);
window.__ready=true;window.__len={LOOP,STRIKE,CH,SLOW};
