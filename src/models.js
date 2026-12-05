// Voxel character & vehicle models for all factions (US / IRAN / RUSSIA / CHINA).
// Front of every model faces +z. Feet stand on y=3 (base occupies y 0..2).
import * as THREE from 'three';
export const U=.032;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
let R=mulberry(11);
const K=(x,y,z)=>(x+128)|((y+128)<<8)|((z+128)<<16);
// face table: normal, 4 corners (CCW from outside)
const FACES=[[[1,0,0],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]]],[[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],
 [[0,1,0],[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]]],[[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]],
 [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]]];
const AOF=[.58,.74,.88,1];
export class Vox{constructor(){this.m=new Map();}
 set(x,y,z,c){if(c==null||c===false)return this;this.m.set(K(x,y,z),[x,y,z,c]);return this;}
 del(x,y,z){this.m.delete(K(x,y,z));return this;}
 has(x,y,z){return this.m.has(K(x,y,z));}
 get(x,y,z){const e=this.m.get(K(x,y,z));return e?e[3]:null;}
 box(x0,y0,z0,x1,y1,z1,f){for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let z=Math.min(z0,z1);z<=Math.max(z0,z1);z++)this.set(x,y,z,typeof f==='function'?f(x,y,z):f);return this;}
 sbox(x0,y0,z0,x1,y1,z1,f){this.box(x0,y0,z0,x1,y1,z1,f);return this.box(-x0,y0,z0,-x1,y1,z1,typeof f==='function'?(x,y,z)=>f(-x,y,z):f);}
 sym(x,y,z,c){return this.set(x,y,z,c).set(-x,y,z,c);}
 line(a,b,f,r=0){const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))*1.5));
  for(let i=0;i<=n;i++){const t=i/n,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=Math.round(a[2]+(b[2]-a[2])*t);
   if(r)this.box(x-r,y-r,z-r,x+r,y+r,z+r,typeof f==='function'?(X,Y,Z)=>f(X,Y,Z,t):f);else this.set(x,y,z,typeof f==='function'?f(x,y,z,t):f);}return this;}
 cyl(cx,cz,r,y0,y1,f){for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)for(let z=Math.floor(cz-r);z<=Math.ceil(cz+r);z++)if((x-cx)**2+(z-cz)**2<=r*r+.3)for(let y=y0;y<=y1;y++)this.set(x,y,z,typeof f==='function'?f(x,y,z):f);return this;}
 // cylinder lying along z (wheels along x use cylX)
 cylX(cy,cz,r,x0,x1,f){for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let z=Math.floor(cz-r);z<=Math.ceil(cz+r);z++)if((y-cy)**2+(z-cz)**2<=r*r+.3)for(let x=x0;x<=x1;x++)this.set(x,y,z,typeof f==='function'?f(x,y,z):f);return this;}
 cylZ(cx,cy,r,z0,z1,f){for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)if((x-cx)**2+(y-cy)**2<=r*r+.3)for(let z=z0;z<=z1;z++)this.set(x,y,z,typeof f==='function'?f(x,y,z):f);return this;}
 // only exposed faces, with per-vertex ambient occlusion baked into colour
 geo(u,jit=.1,oy=0,rng=R){const M=this.m,c=new THREE.Color();const pos=[],nor=[],col=[],idx=[];const pal=[];let vi=0;
  for(const [x,y,z,h] of M.values()){c.set(h);const j=1-jit/2+rng()*jit;const r0=c.r*j,g0=c.g*j,b0=c.b*j;if(y>=3&&rng()<.04)pal.push(c.getHex());
   for(const [n,cs] of FACES){if(M.has(K(x+n[0],y+n[1],z+n[2])))continue;
    for(const v of cs){// AO: neighbours on the outside layer
     const ox=x+n[0],oy2=y+n[1],oz=z+n[2];const t1=n[0]?[0,Math.sign(v[1]),0]:[Math.sign(v[0]),0,0];const t2=n[2]?[0,Math.sign(v[1]),0]:n[1]?[0,0,Math.sign(v[2])]:[0,0,Math.sign(v[2])];
     const A=t1,B=(n[0]?[0,0,Math.sign(v[2])]:t2);const s1=M.has(K(ox+A[0],oy2+A[1],oz+A[2]))?1:0,s2=M.has(K(ox+B[0],oy2+B[1],oz+B[2]))?1:0,cc=M.has(K(ox+A[0]+B[0],oy2+A[1]+B[1],oz+A[2]+B[2]))?1:0;
     const ao=AOF[s1&&s2?0:3-(s1+s2+cc)];const e1=M.has(K(x+A[0],y+A[1],z+A[2]))?0:1,e2=M.has(K(x+B[0],y+B[1],z+B[2]))?0:1;const bv=n[1]>0?1+.16*(e1+e2):n[1]<0?1-.1*(e1+e2):1+.08*(e1+e2);
     pos.push((v[0]+x)*u,(v[1]+y+.5-oy)*u,(v[2]+z)*u);nor.push(n[0],n[1],n[2]);col.push(Math.min(1,r0*ao*bv),Math.min(1,g0*ao*bv),Math.min(1,b0*ao*bv));}
    idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  g.computeBoundingSphere();g.palette=pal.length?pal:[0x333333];return g;}}

// ---------- palettes ----------
const SKINS={light:0xe8bc98,fair:0xf0c8a8,tan:0xc89670,olive:0xc49a72,brown:0x9a6a48,dark:0x6e4a32};
export const SIDES={
 us:{key:'us',camo:[0xb3a27c,0x8c7a56,0xcbbd98,0x6c6a4a,0x58462f],digital:false,boot:0x8a7152,gear:0x7b6a4b,gear2:0x958160,web:0x5d5038,glove:0x6e5c42,helm:0x9e8b62,
  skins:{p:'light',n:'brown',b:'tan',q:'fair',k:'light'},hair:0x4a321e,qhair:0x6a4224,trim:[0xb22234,0xf2f2f2,0x3c3b6e],rifle:'m4',
  dress:0x23304b,dress2:0x1a2438,braid:0xd4b048,capBand:0x1a2438,horse:[0x3b2416,0x2c1a0f],mane:0x141010,sock:0xe8e0d0,leather:0x4a3020,blanket:0x23304b,blanketTrim:0xb22234,vehicle:0xb8a47c,vehicle2:0x9a8862},
 ir:{key:'ir',camo:[0x56683c,0x3d4f2b,0x75804c,0x262619,0x5c4a2e],digital:false,boot:0x1e1d19,gear:0x3c4a2c,gear2:0x506040,web:0x2e3822,glove:null,helm:0x45552f,
  skins:{p:'olive',n:'tan',b:'olive',q:'olive',k:'tan'},hair:0x1c1814,qhair:0x1c1814,beard:true,trim:[0x239f40,0xf4f4f4,0xda0000],rifle:'g3',
  dress:0x4b5636,dress2:0x3a432a,braid:0xd4b048,capBand:0x2f3a22,horse:[0x8a4a22,0x6e3a1a],mane:0x2a160c,sock:null,leather:0x3a2414,blanket:0x2f5a2a,blanketTrim:0xda0000,vehicle:0x55683c,vehicle2:0x44552f},
 ru:{key:'ru',camo:[0x6a7350,0x4d5939,0x8c8b66,0x3c382a,0x5a4e3c],digital:true,boot:0x1b1b19,gear:0x56603f,gear2:0x6a7450,web:0x3f4630,glove:0x222220,helm:0x5e684a,
  skins:{p:'fair',n:'light',b:'light',q:'fair',k:'light'},hair:0x6e5034,qhair:0xc9a062,trim:[0xf4f4f4,0x1f4fbf,0xd52b1e],rifle:'ak12',
  dress:0x575e47,dress2:0x454b38,braid:0xd4b048,capBand:0xb3201c,horse:[0x9c9c98,0x7e7e7a],mane:0x3a3a38,sock:0xdedcd6,leather:0x1c1a18,blanket:0x1f3f8f,blanketTrim:0xd52b1e,vehicle:0x5b6641,vehicle2:0x4a5434},
 cn:{key:'cn',camo:[0x5d6a3b,0x78824e,0x3e4829,0x8d8659,0x2b301f],digital:true,boot:0x2a2620,gear:0x4b5731,gear2:0x606c40,web:0x39432a,glove:null,helm:0x55623a,
  skins:{p:'light',n:'tan',b:'light',q:'fair',k:'tan'},hair:0x141110,qhair:0x141110,trim:[0xde2910,0xffde00,0xde2910],rifle:'qbz',
  dress:0x3e4b2a,dress2:0x303a20,braid:0xd4b048,capBand:0xc8201c,horse:[0xe2dacb,0xcfc5b1],mane:0xb8ae98,sock:null,leather:0x5a1a14,blanket:0xc8201c,blanketTrim:0xffde00,vehicle:0x56643a,vehicle2:0x44502c}};
// M16 factions: derived from the base kits with their own palettes
SIDES.il={...SIDES.us,key:'il',camo:[0x7d7a5a,0x6a684a,0x8f8c68,0x55543c,0x9a9474],digital:false,boot:0x5a4630,gear:0x6c6a4c,gear2:0x807c5a,web:0x4e4c36,helm:0x707050,
 skins:{p:'tan',n:'light',b:'tan',q:'light',k:'tan'},hair:0x2a1e16,qhair:0x3a2618,trim:[0x0038b8,0xf4f4f4,0x0038b8],rifle:'m4',dress:0x6e6c4e,dress2:0x58563e,capBand:0x58563e,
 horse:[0x6a4a2a,0x54381e],mane:0x241810,blanket:0x0038b8,blanketTrim:0xf4f4f4,vehicle:0x7a7856,vehicle2:0x64623e};
SIDES.uk={...SIDES.us,key:'uk',camo:[0x7a7448,0x4f5530,0x9a8a60,0x3a2e1e,0x5e4a30],digital:false,boot:0x1c1a16,gear:0x5a5838,gear2:0x6e6c48,web:0x45432c,helm:0x5e5a3a,
 skins:{p:'fair',n:'light',b:'fair',q:'fair',k:'light'},hair:0x7a5a3a,qhair:0xb08040,trim:[0x012169,0xf4f4f4,0xc8102e],rifle:'m4',dress:0x2a2a30,dress2:0x1e1e24,capBand:0xc8102e,
 horse:[0x2a1a10,0x1e120a],mane:0x0e0a08,sock:0xe8e0d0,blanket:0x012169,blanketTrim:0xc8102e,vehicle:0x6a6844,vehicle2:0x565434};
SIDES.kp={...SIDES.ru,key:'kp',camo:[0x5e6a44,0x4a5636,0x707c52,0x343c26,0x58503a],digital:false,boot:0x1e1c18,gear:0x4e5a36,gear2:0x626e46,web:0x3a4428,helm:0x56623c,glove:null,
 skins:{p:'light',n:'tan',b:'light',q:'fair',k:'tan'},hair:0x121010,qhair:0x121010,trim:[0x024fa2,0xed1c27,0xf4f4f4],rifle:'ak12',dress:0x4a5438,dress2:0x3a4230,capBand:0xc8201c,
 horse:[0x8a8a86,0x6e6e6a],mane:0x2a2a28,blanket:0xed1c27,blanketTrim:0x024fa2,vehicle:0x56623c,vehicle2:0x444e2e};
// M31 factions
SIDES.fr={...SIDES.us,key:'fr',camo:[0x6e6e4a,0x55583a,0x8a8460,0x3e3a2a,0x7a6a48],digital:false,boot:0x1e1a16,gear:0x5e5e40,gear2:0x72704e,web:0x46442e,helm:0x606044,
 skins:{p:'light',n:'fair',b:'olive',q:'fair',k:'light'},hair:0x3a2a1e,qhair:0x2a1e14,trim:[0x0055a4,0xf4f4f4,0xef4135],rifle:'m4',dress:0x2a3048,dress2:0x1e2438,capBand:0xef4135,
 horse:[0x3a2a1a,0x2a1e12],mane:0x141008,blanket:0x0055a4,blanketTrim:0xef4135,vehicle:0x6a6a48,vehicle2:0x56563a};
SIDES.tr={...SIDES.us,key:'tr',camo:[0x6a6a46,0x50523a,0x86805c,0x3a3626,0x5e5236],digital:true,boot:0x2a2018,gear:0x5c5a3e,gear2:0x6e6c4c,web:0x44422e,helm:0x5a5a40,
 skins:{p:'olive',n:'tan',b:'olive',q:'light',k:'tan'},hair:0x1e1612,qhair:0x2a1c14,trim:[0xe30a17,0xf4f4f4,0xe30a17],rifle:'m4',dress:0x4a4e36,dress2:0x3a3e2a,capBand:0xe30a17,
 horse:[0x5a3a20,0x462c16],mane:0x1a120a,blanket:0xe30a17,blanketTrim:0xf4f4f4,vehicle:0x62603e,vehicle2:0x4e4c30};
SIDES.in={...SIDES.us,key:'in',camo:[0x7a7050,0x5c5a3a,0x96886a,0x46402c,0x6a5a3c],digital:false,boot:0x2a1e14,gear:0x6a6444,gear2:0x7e7656,web:0x504a32,helm:0x66603e,
 skins:{p:'brown',n:'tan',b:'brown',q:'tan',k:'brown'},hair:0x141010,qhair:0x141010,trim:[0xff9933,0xf4f4f4,0x138808],rifle:'m4',dress:0x5a5a3a,dress2:0x46462c,capBand:0xff9933,
 horse:[0x2a1a10,0x1e120a],mane:0x0e0a08,blanket:0x138808,blanketTrim:0xff9933,vehicle:0x6e6a46,vehicle2:0x5a5634};
SIDES.br={...SIDES.us,key:'br',camo:[0x4a6a3a,0x3a5630,0x5e7a46,0x2e4426,0x6a8a50],digital:false,boot:0x2a2018,gear:0x4a5a36,gear2:0x5a6a42,web:0x3a4a2a,helm:0x4a6038,
 skins:{p:'brown',n:'tan',b:'brown',q:'tan',k:'brown'},hair:0x1a120c,qhair:0x1a120c,trim:[0x009c3b,0xffdf00,0x002776],rifle:'m4',dress:0x4a6a3a,dress2:0x3a5630,capBand:0x009c3b,
 horse:[0x6a4a2a,0x4a321c],mane:0x1a120c,blanket:0x009c3b,blanketTrim:0xffdf00,vehicle:0x5a7040,vehicle2:0x44583a};
SIDES.sa={...SIDES.us,key:'sa',camo:[0xb8a47a,0x9a8a62,0xcab88e,0x7e6e4e,0xa89068],digital:true,boot:0x6a5236,gear:0x9a8a64,gear2:0xae9e76,web:0x7a6c4c,helm:0xa8966e,
 skins:{p:'tan',n:'olive',b:'tan',q:'olive',k:'tan'},hair:0x16120e,qhair:0x16120e,trim:[0x006c35,0xf4f4f4,0x006c35],rifle:'m4',dress:0x8a7a56,dress2:0x6e6044,capBand:0x006c35,
 horse:[0xd8c8a8,0xc0b090],mane:0x8a7a5e,blanket:0x006c35,blanketTrim:0xe0c040,vehicle:0xb0a078,vehicle2:0x9a8a62};
const GUN=0x1f2020,GUN2=0x333433,STEEL=0x6a6c6a,WOOD=0x6a4222,WOOD2=0x84542c,GOLD=0xd6b040,GOLD2=0xb8922c,WHITE=0xf2f0ea,RED=0xc8201c,BLACK=0x121212;
// camouflage generators: blobby (OCP/woodland) or digital (EMR/Type07 pixel clusters)
function camo(S,scale=1){const p=S.camo;if(S.digital){return(x,y,z)=>{const q=(a)=>Math.floor(a/2);const h=Math.sin(q(x)*12.9898+q(y)*78.233+q(z)*37.719)*43758.5453;const r=h-Math.floor(h);const n=Math.sin(x*.5+y*.31)+Math.sin(y*.41+z*.7+2)+Math.sin(z*.53-x*.37+4)+(r-.5)*2.2;
  return n>1.3?p[3]:n>.45?p[2]:n<-1.25?p[4]:n<-.5?p[1]:p[0];};}
 return(x,y,z)=>{const n=Math.sin(x*.55*scale+y*.23)+Math.sin(y*.4*scale+z*.7+2)+Math.sin(z*.5*scale-x*.36+4)+(R()-.5)*.7;return n>1.4?p[3]:n>.55?p[2]:n<-1.9?p[4]:n<-.55?p[1]:p[0];};}
// ---------- base with national trim ----------
function base(v,S,r=9){const tr=S.trim;
 for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=Math.sqrt(x*x+z*z);if(d>r+.45)continue;
  v.set(x,0,z,R()<.5?0x6f747b:0x62676e);
  if(d>r-1.05){const a=(Math.atan2(z,x)/Math.PI+1)*4.5;const seg=Math.floor(a)%3;v.set(x,1,z,tr[seg]);}// thin ring in national colours
  else{v.set(x,1,z,R()<.7?0x9ba1a8:0x8d939a);if(d<r-2.2&&R()<.22)v.set(x,2,z,0xb3b9bf);}}// 10.24: brushed steel instead of near-white so bases stop blooming under the lamp
 // 10.5 nation plaque on the front of the plinth: gunmetal plate, gold corners, tricolour decal
 v.box(-3,0,r,3,1,r,0x2b2f36);v.set(-3,1,r,0xd9b25a).set(3,1,r,0xd9b25a);v.set(-2,1,r,tr[0]).set(-1,1,r,tr[0]).set(0,1,r,tr[1]).set(1,1,r,tr[2]).set(2,1,r,tr[2]);
 v.box(-2,0,r,2,0,r,0x1c1f24);}
// ---------- weapons ----------
function rifle(v,kind,a,b,S){// a = stock end, b = muzzle end (z constant); draws along the line
 const L=[b[0]-a[0],b[1]-a[1]],len=Math.hypot(L[0],L[1]),ux=L[0]/len,uy=L[1]/len,z=a[2];
 const P=t=>[Math.round(a[0]+ux*t),Math.round(a[1]+uy*t),z];const put=(t,c,dy=0,dz=0)=>{const p=P(t);v.set(p[0],p[1]+dy,p[2]+dz,c);};
 const n=Math.round(len);
 for(let t=0;t<=n;t++){let c=GUN2;
  if(kind==='m4'){c=t<4?0x2a2a28:t<n-5?GUN:STEEL;if(t<4)put(t,0x2a2a28,-1);if(t>=6&&t<=8)put(t,GUN,1);if(t==7){put(t,0x2a2c2e,2);put(t,0x3a6a8a,2,1);}if(t==9||t==10)put(t,GUN,-1),put(t,GUN,-2);if(t==5)put(t,GUN,-1);}
  else if(kind==='ak12'){c=t<4?0x262624:t<n-4?GUN:t<n-1?GUN:STEEL;if(t<4)put(t,0x262624,-1);if(t==9)put(t,GUN,-1),put(t,GUN,-2);if(t==10)put(t,GUN,-2),put(t,GUN,-3);if(t==5)put(t,GUN,-1);if(t>=7&&t<=11)put(t,0x2c2c2c,1);}
  else if(kind==='g3'||kind==='ak'){c=t<4?WOOD:t<6?GUN:t<n-5?WOOD2:t<n-1?GUN:STEEL;if(t<4)put(t,WOOD,-1);if(t==4)put(t,WOOD,-1);if(t==7)put(t,GUN,-1),put(t,GUN,-2);if(t==8)put(t,GUN,-2),put(t,GUN,-3);if(t==6)put(t,GUN,-1);}
  else if(kind==='qbz'){c=t<2?0x2a2c26:t<n-3?0x2e302a:STEEL;if(t<3)put(t,0x2a2c26,-1);if(t==2||t==3)put(t,GUN,-2),put(t,GUN,-3);if(t==5)put(t,0x2e302a,-1),put(t,0x2e302a,-2);if(t>=3&&t<=8)put(t,0x2e302a,2);if(t==3||t==8)put(t,0x2e302a,1);}
  put(t,c);}
 return P;}
// ---------- heads ----------
function head(vh,S,o,hy){const fem=o.fem,sk=SKINS[S.skins[o.role]]??0xe0b088,hair=fem?S.qhair:(o.grey?0x9a948a:S.hair);
 // skull
 vh.box(-3,hy,-3,3,hy+6,3,sk);vh.del(-3,hy,3).del(3,hy,3).del(-3,hy,-3).del(3,hy,-3);if(fem){vh.del(-3,hy,2).del(3,hy,2).del(-3,hy+1,3).del(3,hy+1,3);}
 vh.sym(4,hy+2,0,sk).sym(4,hy+3,0,sk);// ears
 // hair: back & sides
 vh.box(-3,hy+1,-3,3,hy+6,-3,hair);vh.sbox(3,hy+3,-2,3,hy+6,0,hair);vh.box(-3,hy+6,-2,3,hy+6,2,hair);
 // face (z=3 plane)
 const F=3;vh.set(0,hy+2,F+1,sk);vh.set(0,hy+3,F+1,sk);// nose
 vh.sym(2,hy+3,F,0xf4f2ee);vh.sym(1,hy+3,F,0x2a1c14);// eye white (outer) + pupil (inner)
 if(fem){vh.sym(2,hy+4,F,0x141010);vh.sym(1,hy+4,F,0x141010);vh.sym(3,hy+4,F,0x141010);// lashes / lined lids with outer flick
  vh.sym(2,hy+5,F,shade(hair,.9));vh.sym(1,hy+5,F,sk);// thin brow
  vh.box(-1,hy+1,F,1,hy+1,F,0xb4505a);vh.set(0,hy+1,F,0xc8606a);// lips
  vh.sym(2,hy+2,F,mix(sk,0xe08890,.35));// cheeks
  vh.box(-2,hy+6,F,2,hy+6,F,hair);vh.sym(3,hy+5,F,hair);vh.sym(3,hy+4,F,hair);vh.sbox(4,hy+1,-2,4,hy+5,1,hair);vh.sbox(3,hy,-3,3,hy+2,1,hair);// hairline & side locks framing the face
  const hs=o.hair||'pony';
  if(hs==='pony'){vh.box(-1,hy+4,-4,1,hy+6,-4,hair);vh.set(0,hy+5,-5,0x2a2a2a);for(let i=0;i<7;i++)vh.box(-1+(i>4?1:0),hy+4-i,-5-(i<3?0:1),1-(i>4?1:0),hy+4-i,-5-(i<3?0:1),shade(hair,1-(i%2)*.08));}
  else if(hs==='bun'){vh.box(-2,hy+3,-4,2,hy+6,-5,hair);vh.box(-1,hy+4,-6,1,hy+5,-6,hair);vh.box(-2,hy+4,-4,2,hy+4,-4,0x1e1e1e);}
  else if(hs==='braid'){vh.box(-1,hy+3,-4,1,hy+6,-4,hair);for(let i=0;i<10;i++){const zz=-5-(i>2?1:0),xx=(i%2?0:-1);vh.box(xx,hy+3-i,zz,xx+1,hy+3-i,zz,shade(hair,i%2?.86:1));}vh.box(-1,hy-7,-6,1,hy-7,-6,0xb02030);}
 }else{vh.sym(2,hy+4,F,shade(hair,.9));vh.sym(1,hy+4,F,shade(hair,.9));// brows
  vh.box(-1,hy+1,F,1,hy+1,F,mix(sk,0x6a3a30,.4));// mouth
  vh.box(-2,hy+5,F,2,hy+6,F,hair);vh.sym(3,hy+6,F,hair);
  if(o.beard){const bc=o.grey?0x8a8478:S.hair;vh.box(-3,hy,1,3,hy+2,3,bc);vh.box(-2,hy,F,2,hy,F,bc);vh.sym(3,hy+1,F,bc);vh.sym(2,hy+1,F,bc);vh.box(-1,hy+2,F,1,hy+2,F,bc);vh.set(0,hy+1,F,mix(sk,0x6a3a30,.5));vh.set(0,hy-1,2,bc);vh.box(-2,hy-1,1,2,hy-1,2,bc);}
  if(o.moustache){vh.box(-2,hy+2,F,2,hy+2,F,o.grey?0x9a948a:S.hair);}
  if(o.stubble)vh.box(-2,hy,F,2,hy,F,mix(sk,0x3a2a20,.3));}
 if(o.glasses){vh.sym(1,hy+3,F+1,0x1a1a1a);vh.sym(2,hy+3,F+1,0x1a1a1a);vh.set(0,hy+3,F+1,0x1a1a1a);vh.sym(1,hy+4,F+1,0x1a1a1a);vh.sym(2,hy+4,F+1,0x1a1a1a);}
 hat(vh,S,o,hy);}
const shade=(c,k)=>{const C=new THREE.Color(c).multiplyScalar(k);return C.getHex();};
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getHex();
function hat(vh,S,o,hy){const h=hy+6,cf=camo(S),k=S.key,T=o.hat;if(HATX[T]){HATX[T](vh,S,o,hy,h,cf);return;}
 if(T==='helmet'){// modern combat helmets per faction
  const shell=k==='ru'||k==='cn'?cf:k==='us'?(x,y,z)=>R()<.15?shade(S.helm,.9):S.helm:(x,y,z)=>((x+y+z)%3==0?0x222a18:S.helm);
  for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=x*x+z*z;if(d<=20)vh.set(x,h+1,z,shell(x,h+1,z));if(d<=17)vh.set(x,h+2,z,shell(x,h+2,z));if(d<=10)vh.set(x,h+3,z,shell(x,h+3,z));if(d<=4&&k!=='us')vh.set(x,h+4,z,shell(x,h+4,z));}
  // brim / sides down over ears & back
  for(let x=-4;x<=4;x++)for(let z=-4;z<=3;z++){const d=x*x+z*z;if(d>=13&&d<=21&&!(z>=3&&Math.abs(x)<3)){vh.set(x,h,z,shell(x,h,z));if(z<=1&&(k==='us'?Math.abs(x)>=3&&z>=-1:true))vh.set(x,h-1,z,shell(x,h-1,z));if(k==='cn'&&z<=-2)vh.set(x,h-2,z,shell(x,h-2,z));}}
  if(k==='us'){vh.box(-1,h+1,5,1,h+2,5,0x1c1c1c);vh.set(0,h+3,4,0x1c1c1c);vh.sbox(5,h,-1,5,h+1,2,0x3a3a36);vh.box(-2,h+1,-5,2,h+2,-5,S.gear);// NVG shroud, rails, counterweight
   vh.box(-1,h,5,1,h,6,0x2a2a2a);vh.sym(1,h-1,6,0x1e2a30);// flipped-up NVG
   vh.sym(4,h-1,2,0x2a2a2a);vh.box(-3,hy+0,3,-3,hy+1,3,null);}
  if(k==='ru'){vh.box(-3,h,4,3,h,4,0x2a2a2a);vh.sym(2,h+1,5,0x5a7a8c);vh.sym(1,h+1,5,0x5a7a8c);vh.box(-3,h+1,4,3,h+1,4,0x2a2a2a);vh.set(0,h+1,5,0x2a2a2a);// goggles on helmet front
   vh.sbox(5,h,-1,5,h,1,0x2a2a2a);}
  if(k==='cn'){vh.sbox(4,h-1,-2,4,h-1,1,0x2a2a2a);vh.set(0,h+2,5,0xd8201c);vh.box(-2,h+1,-5,2,h+1,-5,0x3a3a2a);}
  if(k==='ir'){vh.box(-4,h+1,-4,4,h+1,-4,0x2a3020);for(let x=-4;x<=4;x+=2)vh.set(x,h+2,4,0x1e2416);vh.sym(3,h,3,0x2a2a2a);vh.set(0,h+2,5,0x2a3a20);}
  vh.sym(3,hy+1,2,0x2a2a2a);// chin strap
 }
 else if(T==='beret'){const bc=o.beret||0x3a4a2a;for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if(x*x+z*z<=19){vh.set(x,h,z,bc);if(x*x+z*z<=15)vh.set(x,h+1,z,bc);if((x-1)*(x-1)+z*z<=8&&x<=2)vh.set(x+1,h+2,z,shade(bc,1.06));}vh.box(-4,h,3,4,h,4,shade(bc,.75));vh.set(-2,h+1,4,GOLD);vh.set(-2,h+2,4,GOLD2);}
 else if(T==='patrol'||T==='field'){// soft field caps
  const cc=cf;vh.box(-4,h,-4,4,h+2,3,cc);vh.box(-3,h+3,-3,3,h+3,2,cc);vh.box(-3,h,4,3,h,6,cc);vh.box(-3,h-1,4,3,h-1,4,null);
  if(k==='cn'||o.star)vh.set(0,h+1,4,0xd8201c),vh.set(0,h+2,4,0xf0c030);if(k==='us'){vh.box(-1,h+1,4,1,h+2,4,0x4a4636);}if(k==='ru')vh.box(-1,h+1,4,0,h+1,4,0xe0c040);
  if(o.hairThrough)vh.box(-1,h,-5,1,h+1,-5,S.qhair);}
 else if(T==='scarf'){// military headscarf (maghnaeh) framing the face, under a beret
  const sc=o.scarf||0x2a3122;for(let x=-4;x<=4;x++)for(let y=hy-1;y<=h+1;y++)for(let z=-4;z<=3;z++){const inside=Math.abs(x)<=3&&z>=-3&&z<=3&&y<=h;if(inside)continue;if(z==3&&Math.abs(x)<=3)continue;vh.set(x,y,z,y>=h+1&&(x*x+z*z>18)?null:sc);}
  vh.box(-4,hy-1,3,4,hy-1,4,sc);vh.sbox(3,hy,3,4,hy+5,3,sc);vh.box(-3,h,3,3,h+1,3,sc);vh.box(-4,h,4,4,h,4,shade(sc,.8));
  for(let x=-5;x<=5;x++)for(let z=-5;z<=4;z++)if(x*x+z*z<=26){vh.set(x,hy-2,z,sc);if(x*x+z*z<=22)vh.set(x,hy-3,z,sc);}// drape over the shoulders
  const bc=o.beret||0x2f3d22;for(let x=-4;x<=4;x++)for(let z=-4;z<=3;z++)if(x*x+z*z<=17){vh.set(x,h+2,z,bc);if((x-1)**2+z*z<=7)vh.set(x+1,h+3,z,bc);}vh.set(-2,h+2,4,GOLD);
 }
 else if(T==='stetson'){// cavalry hat: wide brim, pinched crown, gold cord
  const hc=0x1e1a16;for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const d=x*x+z*z;if(d<=50){const up=d>34&&Math.abs(x)>4?1:0;vh.set(x,h+up,z,hc);}}
  vh.box(-4,h+1,-4,4,h+1,4,hc);vh.box(-4,h+1,-4,4,h+1,4,GOLD);vh.box(-3,h+2,-3,3,h+4,3,hc);vh.box(-2,h+5,-2,2,h+5,2,hc);vh.box(0,h+5,-2,0,h+5,2,shade(hc,.6));
  vh.box(-4,h+1,4,-4,h,5,GOLD);vh.set(-4,h-1,5,GOLD2);vh.set(-5,h-2,5,GOLD);// acorns
 }
 else if(T==='papakha'){// tall astrakhan fur hat
  const fur=()=>R()<.35?0x9a988e:R()<.5?0x7e7c74:0x8c8a82;vh.box(-4,h,-4,4,h+5,4,fur);vh.del(-4,h+5,-4).del(4,h+5,-4).del(-4,h+5,4).del(4,h+5,4);vh.box(-3,h+6,-3,3,h+6,3,0x4c5a3e);vh.box(-1,h+6,-3,1,h+6,3,GOLD2);vh.box(-3,h+6,-1,3,h+6,1,GOLD2);vh.set(0,h+3,5,GOLD);vh.set(0,h+2,5,RED);
 }
 else if(T==='ushanka'){const fur=()=>R()<.3?0x5e4a38:0x4a3a2c;vh.box(-4,h,-4,4,h+3,4,fur);vh.box(-3,h+4,-3,3,h+4,3,S.dress);vh.sbox(4,hy+1,-2,4,h,1,fur);vh.box(-3,hy+2,-4,3,h,-4,fur);vh.box(-4,h+1,5,4,h+3,5,fur);vh.set(0,h+2,6,GOLD);vh.set(0,h+3,6,RED);}
 else if(T==='peaked'||T==='bigpeaked'){// officer / general peaked caps (bigpeaked = tall-front 'airfield' cap)
  const band=o.band??S.capBand,crown=o.crown??S.dress,big=T==='bigpeaked';
  vh.box(-4,h,-4,4,h+1,4,band);const R2=big?30:24;for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){const d=x*x+z*z;if(d<=R2){vh.set(x,h+2,z,crown);if(d<=R2-6)vh.set(x,h+3,z,crown);}}
  if(big){vh.box(-5,h+3,3,5,h+5,5,crown);vh.box(-4,h+6,4,4,h+6,5,crown);vh.box(-5,h+2,5,5,h+2,5,shade(crown,.8));}
  vh.box(-4,h,5,4,h,7,0x101010);vh.box(-3,h-1,6,3,h-1,7,null);// visor
  if(o.goldVisor)vh.box(-4,h,7,4,h,7,GOLD);
  vh.box(-4,h+1,5,4,h+1,5,GOLD2);// chin cord
  const e=o.emblem||'gold';const fz=big?6:5;
  if(e==='gold'){vh.set(0,h+2,fz,GOLD);vh.set(0,h+3,fz,GOLD);vh.sym(1,h+2,fz,GOLD2);}
  else if(e==='redstar'){vh.set(0,h+2,fz,0xe02020);vh.set(0,h+3,fz,0xe02020);vh.sym(1,h+2,fz,0xe02020);vh.set(0,h+1,fz,GOLD);vh.sym(1,h+1,fz,GOLD);}
  else if(e==='tricolor'){vh.set(0,h+3,fz,0x239f40);vh.set(0,h+2,fz,WHITE);vh.set(0,h+1,fz,0xda0000);vh.sym(1,h+2,fz,GOLD);}
  else if(e==='eagle'){vh.set(0,h+3,fz,GOLD);vh.sym(1,h+3,fz,GOLD);vh.sym(2,h+3,fz,GOLD2);vh.set(0,h+2,fz,GOLD);}
 }}
// ---------- human figure ----------
// o: role, fem, y0, uni (colour fn), coat, mounted, vest, pack, rifle (kind|'slung'), pose, hat...
function human(v,vh,S,o){const fem=!!o.fem,y0=o.y0??3,W=fem?3:4,cf=o.uni||camo(S),sk=SKINS[S.skins[o.role]]??0xe0b088,glove=o.gloves&&S.glove?S.glove:sk;
 const lx0=1,lx1=fem?2:3;
 if(!o.mounted){
  // boots
  for(const s of [-1,1]){v.box(s*lx0,y0,-1,s*lx1,y0+2,2,S.boot);v.box(s*lx0,y0+2,-1,s*lx1,y0+2,1,shade(S.boot,.8));if(o.dressShoes)v.box(s*lx0,y0,-1,s*lx1,y0+1,2,0x0e0e0e);}
  // trousers
  for(const s of [-1,1]){v.box(s*lx0,y0+3,-1,s*lx1,y0+10,1,cf);if(o.kneepads)v.box(s*lx0,y0+5,2,s*lx1,y0+6,2,S.gear);if(o.cargo)v.box(s*lx1+s,y0+7,0,s*lx1+s,y0+8,1,shade(cf(0,0,0),.85));if(o.stripe)v.box(s*lx1,y0+3,0,s*lx1,y0+10,0,o.stripe);}
 }else{// straddling legs
  for(const s of [-1,1]){v.box(s*(W+1),y0+9,0,s*(W+2),y0+11,3,cf);v.box(s*(W+1),y0+4,2,s*(W+2),y0+8,3,cf);v.box(s*(W+1),y0+2,1,s*(W+2),y0+3,4,S.boot);v.box(s*(W+1),y0+1,2,s*(W+2),y0+1,3,STEEL);}}
 if(o.coat&&!o.mounted){// long greatcoat / service coat skirt to the knee
  const cc=o.coat;for(let y=y0+5;y<=y0+11;y++){const fl=y<y0+8?1:0;v.box(-W-fl,y,-2-fl,W+fl,y,2+fl,cc);}v.box(0,y0+5,3,0,y0+10,3,shade(cc,.7));for(let y=y0+5;y<=y0+10;y+=3)v.set(0,y,4,GOLD);
  v.box(-W-1,y0+5,-3,W+1,y0+5,3,shade(cc,.82));}
 // belt
 v.box(-W,y0+11,-2,W,y0+11,2,o.belt??S.web);v.set(0,y0+11,3,o.buckle??0x8a8a7a);
 // torso
 const tc=o.coat||cf;
 for(let y=y0+12;y<=y0+19;y++){const w=fem&&y<=y0+13?W-1:W;v.box(-w,y,-2,w,y,2,tc);}
 if(fem)v.box(-W,y0+11,-2,W,y0+11,2,o.belt??S.web);
 v.box(-1,y0+19,3,1,y0+19,3,shade(typeof tc==='function'?tc(0,0,0):tc,.8));// collar
 if(o.coat){// lapels, buttons, shoulder boards, medals
  v.sbox(1,y0+15,3,2,y0+19,3,shade(o.coat,.85));v.box(0,y0+12,3,0,y0+18,3,o.shirt??0xd8d4c4);if(o.tie)v.box(0,y0+15,3,0,y0+18,3,o.tie);
  for(let y=y0+12;y<=y0+16;y+=2)v.sym(1,y,3,GOLD);
  v.sbox(W-1,y0+20,-1,W+2,y0+20,1,o.boards??GOLD);if(o.stars)for(const sx of [W,W+1])v.sym(sx,y0+21,0,o.stars);
  const med=o.medals||[0xc03030,0x3050c0,0xe0c040,0x30a050,0xe0e0e0,0x7a2a7a];med.forEach((c,i)=>v.set(-3+(i%3),y0+17-(i/3|0),3,c));
  if(o.aiguillette){v.line([-W,y0+19,2],[-1,y0+15,3],GOLD);v.line([-W,y0+18,2],[-2,y0+14,3],GOLD2);}
  if(o.ribbon)o.ribbon.forEach((c,i)=>v.set(-3+i,y0+18,3,c));
  if(o.sash)v.line([W,y0+19,3],[-W,y0+12,3],o.sash);}
 // vests / plate carriers
 if(o.vest){const g=S.gear,g2=S.gear2,k=S.key;
  v.box(-W+1,y0+12,3,W-1,y0+19,3,g);v.box(-W+1,y0+12,-3,W-1,y0+19,-3,g);v.sbox(W-1,y0+20,-2,W-1,y0+20,2,g);
  if(k==='us'){for(const px of [-2,0,2]){v.box(px,y0+12,4,px,y0+15,4,g2);v.set(px,y0+16,4,shade(g,.8));}v.box(-W+1,y0+16,3,W-1,y0+16,3,shade(g,.75));v.box(1,y0+17,4,2,y0+18,4,0x3a3a34);v.sym(W,y0+12,1,g2);v.sym(W,y0+13,1,g2);v.box(-1,y0+18,4,-1,y0+19,4,0x6e6040);v.set(-1,y0+17,4,0xb22234);}
  else if(k==='ru'){const cv=camo(S);v.box(-W+1,y0+12,3,W-1,y0+19,3,cv);v.box(-W+1,y0+12,-3,W-1,y0+19,-3,cv);for(const px of [-2,0,2])v.box(px,y0+12,4,px,y0+15,4,g);v.sym(W,y0+13,1,g2);v.box(-2,y0+17,4,-1,y0+18,4,g2);v.set(2,y0+18,4,0x2a2a2a);}
  else if(k==='cn'){for(const px of [-2,-1,1,2])v.box(px,y0+12,4,px,y0+14,4,g2);v.box(-W+1,y0+15,4,W-1,y0+15,4,shade(g,.8));v.box(1,y0+17,4,2,y0+18,4,g2);}
  else{// chest rig with AK mag pouches
   v.box(-W+1,y0+16,3,W-1,y0+19,3,cf);for(const px of [-2,-1,0,1,2])v.box(px,y0+12,4,px,y0+15,4,px%2?g:g2);v.line([-W,y0+19,3],[W,y0+12,3],S.web);}
 }
 if(o.pack){const g=S.gear;v.box(-3,y0+11,-4,3,y0+19,-5,g);v.box(-3,y0+20,-4,3,y0+20,-5,shade(g,.8));v.box(-2,y0+12,-6,2,y0+16,-6,S.gear2);v.box(-3,y0+9,-4,3,y0+10,-6,0x5a5a4a);}
 if(o.radio){v.box(-2,y0+12,-3,2,y0+18,-5,0x3a3e30);v.box(-2,y0+13,-6,1,y0+16,-6,0x2a2c24);v.set(1,y0+17,-6,0x40d040);v.box(2,y0+19,-5,2,y0+19+o.radio,-5,0x2a2a2a);v.set(2,y0+20+o.radio,-5,0xd03030);v.set(2,y0+21+o.radio,-5,0xd03030);}
 if(o.tape)v.sbox(W+1,y0+16,-1,W+2,y0+16,1,o.tape);
 if(o.armband)v.box(-W-2,y0+15,-1,-W-1,y0+16,1,o.armband);
 if(o.patch)o.patch.forEach((c,i)=>v.set(W+2,y0+18-(i/3|0),-1+(i%3),c));
 // neck
 v.box(-1,y0+20,-1,1,y0+20,1,sk);
 // arms
 const sl=typeof tc==='function'?tc:()=>tc,ax0=W+1,ax1=W+2,top=y0+19;
 const arm=(s,pose)=>{if(pose==='down'){v.box(s*ax0,y0+12,-1,s*ax1,top,1,sl);v.box(s*ax0,y0+10,-1,s*ax1,y0+11,1,glove);}
  else if(pose==='fwd'){// elbow bent, forearm forward
   v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.box(s*ax0,y0+14,0,s*ax1,y0+15,4,sl);v.box(s*ax0,y0+14,5,s*ax1,y0+15,5,glove);}
  else if(pose==='rifleR'){v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.line([s*ax0,y0+15,1],[s*(W-1),y0+13,3],sl,0);v.line([s*ax1,y0+15,1],[s*W,y0+13,3],sl,0);v.box(s*(W-1),y0+12,4,s*W,y0+13,4,glove);}
  else if(pose==='rifleL'){v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.line([s*ax0,y0+15,1],[s*(W-1),y0+17,3],sl,0);v.line([s*ax1,y0+15,1],[s*W,y0+17,3],sl,0);v.box(s*(W-2),y0+17,4,s*(W-1),y0+18,4,glove);}
  else if(pose==='pole'){v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.box(s*ax0,y0+14,0,s*ax1,y0+15,2,sl);v.box(s*ax0,y0+14,3,s*(ax1+1),y0+16,3,glove);}
  else if(pose==='reins'){v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.box(s*ax0,y0+13,0,s*ax1,y0+14,3,sl);v.box(s*(W),y0+13,4,s*(W+1),y0+14,4,glove);}
  else if(pose==='binoc'){v.box(s*ax0,y0+16,-1,s*ax1,top,1,sl);v.line([s*ax0,y0+16,1],[s*2,y0+22,4],sl,0);v.line([s*ax1,y0+16,1],[s*3,y0+22,4],sl,0);v.box(s*2,y0+23,4,s*3,y0+23,4,glove);}
  else if(pose==='hip'){v.box(s*ax0,y0+15,-1,s*ax1,top,1,sl);v.line([s*ax1,y0+15,0],[s*(W+1),y0+12,1],sl,0);v.box(s*W,y0+11,1,s*(W+1),y0+12,2,glove);}};
 const pr=o.armR||'down',pl=o.armL||'down';arm(1,pr);arm(-1,pl);
 // rifle across the chest (stock lower right of the model, muzzle up-left)
 if(o.rifle&&o.rifle!=='slung')rifle(v,o.rifle,[W+1,y0+11,5],[-W-5,y0+19,5],S);
 if(o.rifle==='slung'){v.line([W,y0+20,-3],[-W,y0+11,-3],GUN);v.line([W+1,y0+21,-3],[W+2,y0+23,-3],GUN);v.line([-W,y0+11,-4],[-W-1,y0+9,-4],S.rifle==='g3'?WOOD:GUN);v.line([W,y0+20,2],[-W,y0+11,2],S.web);}
 if(o.holster)v.box(W,y0+9,0,W,y0+11,1,0x2a1e14),v.set(W,y0+11,2,GUN);
 if(o.binocs)v.box(-1,y0+15,4,1,y0+16,4,GUN),v.sym(1,y0+15,5,0x5a7a90);
 if(o.mapcase)v.box(-W-1,y0+9,1,-W-1,y0+12,3,0x4a3420);
 if(o.notebook)v.box(-W-1,y0+11,3,-W,y0+14,4,0xa81c1c),v.box(-W,y0+12,3,-W,y0+13,3,0xf0e8d0);
 head(vh,S,o,y0+21);
 return y0+21;}
// ---------- horses ----------
function horse(v,S){const hc=()=>R()<.6?S.horse[0]:S.horse[1],dap=S.key==='ru',mane=S.mane;const coat=(x,y,z)=>dap&&R()<.16?0xc2c2be:hc();
 // legs with forearm/knee (front) and gaskin/hock (rear), feathered fetlocks, dark hooves
 const hoof=0x141210,fet=S.sock||shade(S.horse[1],.8);
 for(const sx of [-3,2]){
  for(const z0 of [4]){v.box(sx,12,z0-1,sx+1,13,z0+1,coat);v.box(sx,9,z0,sx+1,11,z0+1,coat);v.box(sx,8,z0,sx+1,8,z0+1,shade(S.horse[0],.9));v.box(sx,5,z0,sx+1,7,z0,coat);v.box(sx,4,z0,sx+1,4,z0+1,fet);v.box(sx,3,z0,sx+1,3,z0+1,hoof);v.set(sx+(sx<0?0:1),3,z0+1,hoof);}
  // rear: thigh slopes back, hock behind, cannon vertical
  v.box(sx,12,-9,sx+1,14,-6,coat);v.box(sx,10,-9,sx+1,11,-7,coat);v.box(sx,8,-9,sx+1,9,-8,coat);v.set(sx,8,-10,shade(S.horse[0],.9));v.set(sx+1,8,-10,shade(S.horse[0],.9));
  v.box(sx,5,-8,sx+1,7,-8,coat);v.box(sx,4,-8,sx+1,4,-7,fet);v.box(sx,3,-8,sx+1,3,-7,hoof);}
 // barrel: elliptical cross-section, tapered chest and rounded croup
 for(let z=-10;z<=7;z++){const tz=z<-7?(-7-z)/3.2:z>4?(z-4)/3.6:0,k=Math.max(.35,1-tz*tz*.55);
  const top=18-(z<-8?1:0)+(z===-10?-1:0),bot=11+(z>3?1:0)+(z<-8?2:0)+(z>5?1:0),cy=(top+bot)/2,ry=(top-bot)/2+.5;
  for(let y=bot;y<=top;y++){const ny=(y-cy)/ry,w=Math.floor(Math.sqrt(Math.max(0,1-ny*ny))*3.9*k+.35);if(w<1)continue;for(let x=-w;x<=w;x++)v.set(x,y,z,coat(x,y,z));}}
 // haunch and shoulder muscle highlights, belly shadow, chestnut-dark muzzle zone handled below
 for(const sx of [-4,4]){v.box(sx,13,-9,sx,16,-6,shade(S.horse[0],1.06));v.box(sx,14,3,sx,16,5,shade(S.horse[0],1.05));}
 v.box(-2,10,-4,2,10,2,shade(S.horse[0],.72));
 // croup line and dock
 v.box(-1,19,-9,1,19,-6,coat);
 // neck & head
 for(let i=0;i<8;i++){const y=16+i,z=5+Math.round(i*.55);v.box(-2,y,z,2,y+1,z+2,coat);v.set(0,y+2,z,mane);v.set(0,y+2,z-1,mane);}
 v.box(-2,22,9,2,26,12,coat);v.box(-2,21,13,2,24,15,coat);v.box(-1,20,14,1,23,16,shade(S.horse[1],.85));v.sym(1,22,17,0x1a1210);v.set(0,21,16,0x2a1a14);
 v.sym(3,24,11,0x0c0a0a);v.sym(3,25,11,coat(0,0,0));v.box(-2,27,9,-1,28,10,coat);v.box(1,27,9,2,28,10,coat);v.box(-1,26,12,1,27,13,mane);// eyes, ears, forelock
 if(S.key==='us')v.box(-1,24,13,1,25,13,0xf0ece4);// blaze
 if(S.key==='cn')v.box(-1,23,15,1,24,15,0xf4f0e8);
 // tail
 {const mn=shade(mane,1.25);for(let i=0;i<12;i++){const y=18-i,z=-11-Math.round(Math.sin(i/11*1.9)*2.2),w=i<2?1:i<9?2:1;v.box(-w+1,y,z,w-1,y,z+(i<3?1:0),(x)=>(x+i)%3===0?mn:mane);}v.box(-1,6,-12,0,6,-13,mane);}
 // mane along the crest, falling to both sides, forelock
 for(let i=0;i<9;i++){const y=17+i,z=4+Math.round(i*.55);v.set(0,y+2,z-1,mane);if(i%2===0){v.set(-3,y,z,mane);v.set(-3,y+1,z,mane);}else{v.set(3,y,z,mane);v.set(3,y+1,z,mane);}}
 // tack: bridle, reins, breastplate, saddle, blanket, girth, saddlebags
 const L=S.leather;v.box(-3,21,13,3,21,13,L);v.sbox(3,22,13,3,25,13,L);v.box(-3,25,10,3,25,10,L);v.sym(3,22,16,STEEL);
 v.line([3,22,16],[5,22,4],L);v.line([-3,22,16],[-5,22,4],L);
 v.box(-3,15,7,3,16,7,L);v.set(0,15,8,S.key==='cn'?0xd8201c:GOLD);
 v.box(-4,15,-4,4,19,3,(x,y,z)=>(Math.abs(x)==4&&(y==15))||z==-4||z==3?S.blanketTrim:S.blanket);v.box(-3,19,-4,3,19,3,S.blanket);
 v.box(-3,20,-3,3,20,2,L);v.box(-2,21,-4,2,22,-4,L);v.box(-1,21,3,1,22,3,L);v.sbox(4,11,0,4,14,1,L);
 v.sbox(4,14,-8,5,17,-5,S.gear);v.sbox(5,16,-8,5,16,-5,shade(S.gear,.8));
 if(S.key==='cn'){v.sym(4,14,-1,0xd8201c);v.sym(4,13,-1,0xd8201c);v.set(0,26,11,0xd8201c);}
 if(S.key==='ir'){v.sbox(4,16,-3,4,16,2,WHITE);}
 if(S.key==='ru'){v.sbox(4,17,-3,4,17,2,WHITE);}
 if(S.key==='us'){v.sbox(4,17,-3,4,17,2,WHITE);v.sym(4,18,0,0xf0ece4);}}
// ---------- rooks: national vehicles ----------
function wheel(v,x0,x1,cy,cz,r){v.cylX(cy,cz,r,x0,x1,(x,y,z)=>((y-cy)**2+(z-cz)**2<=1.3?0x5a5a54:0x1a1a18));}
function antenna(v,x,y,z,h,flag){v.box(x,y,z,x,y+h,z,0x2a2a2a);if(flag)flag.forEach((c,i)=>v.box(x+1,y+h-i,z,x+3,y+h-i,z,c));}
function rookUS(v,S){// Humvee with turret
 const c=S.vehicle,c2=S.vehicle2,cam=(x,y,z)=>R()<.12?c2:c;
 for(const s of [-1,1])for(const z of [-6,5])wheel(v,s>0?5:-7,s>0?7:-5,6,z,3);
 v.box(-6,6,-9,6,11,9,cam);v.box(-7,9,-9,7,10,9,c2);// body & fenders
 v.box(-6,12,-8,6,12,0,cam);v.box(-5,12,1,5,15,1,0x7a98a8);v.box(0,12,1,0,15,1,c2);// cab sides, windshield
 v.box(-6,13,-8,-6,15,0,cam).box(6,13,-8,6,15,0,cam);v.sbox(6,13,-6,6,14,-2,0x6a8898);v.box(-6,16,-8,6,16,1,cam);// doors & roof
 v.box(-6,11,2,6,12,9,cam);v.box(-5,10,10,5,11,10,0x2a2a2a);for(let x=-4;x<=4;x+=2)v.box(x,9,10,x,10,10,0x3a3a3a);v.sym(5,10,10,0xf0e8b0);// hood, grille, lights
 v.cyl(0,-4,4,17,17,0x4a4a40);v.box(-4,18,-1,4,21,-1,c2);v.box(-4,22,-1,4,22,-1,0x6a6a60);v.box(-5,18,-2,-5,21,-1,c2).box(5,18,-2,5,21,-1,c2);// turret ring & gunner shield
 v.box(-1,19,0,1,20,0,0x7a98a8);v.box(0,19,-4,0,20,-1,GUN);v.box(0,19,0,0,19,8,GUN);v.box(-1,18,-5,1,20,-3,GUN);v.set(0,19,9,STEEL);// M2
 v.box(-1,17,-8,1,18,-6,0x5a4a32);antenna(v,-5,17,-8,14,[0xb22234,0xf2f2f2,0x3c3b6e]);antenna(v,5,17,-8,10);
 v.box(-6,6,-10,6,8,-10,0x2a2a2a);v.sbox(6,8,4,6,8,4,0xd02020);v.box(-6,13,-9,-3,14,-9,0x5a4a32);}
function rookIR(v,S){// TEL truck with a ballistic missile on an erector
 const c=S.vehicle,c2=S.vehicle2,cam=camo(S);
 for(const s of [-1,1])for(const z of [-7,-2,5])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.6);
 v.box(-6,6,-9,6,8,9,c2);v.box(-5,9,4,5,16,9,cam);v.box(-4,13,10,4,15,10,0x6a8898);v.sbox(5,12,5,5,14,8,0x6a8898);v.box(-5,17,4,5,17,8,c);// cab
 v.box(-5,8,10,5,10,10,0x2a2a2a);v.sym(4,9,10,0xf0e8b0);
 v.box(-6,9,-9,6,9,3,c);v.box(-6,10,-9,-6,11,3,c).box(6,10,-9,6,11,3,c);// bed
 // erector arm + missile raised ~30°
 for(let i=0;i<24;i++){const z=-8+i*.78,y=12+i*.48;const yi=Math.round(y),zi=Math.round(z);const col=i>20?0xb02424:i>17?0xe8e8e0:(i%6==0?0x3a3a3a:0xdcdcd4);v.box(-2,yi,zi,2,yi+2,zi,col);v.box(-1,yi+3,zi,1,yi+3,zi,col);v.box(-1,yi-1,zi,1,yi-1,zi,col);}
 v.box(-3,10,-9,3,12,-6,0x3a3a3a);v.box(-3,8,-11,3,9,-10,0x2a2a2a);for(const s of [-3,3])v.line([s,10,-5],[s,14,1],0x3a3a3a);
 v.sbox(6,7,-1,6,7,1,0x239f40);v.sbox(6,6,-1,6,6,1,0xda0000);antenna(v,-5,18,6,10,[0x239f40,0xf4f4f4,0xda0000]);}
function rookRU(v,S){// T-90-style main battle tank
 const cam=camo(S),c2=S.vehicle2;
 for(const s of [-1,1]){v.box(s*4,3,-10,s*7,7,10,(x,y,z)=>(y==3||y==7||(z+20)%2==0&&(y==4))?0x1c1c1a:0x2a2a26);for(const z of [-8,-5,-2,1,4,7])v.cylX(5,z,1.6,s>0?7:-7,s>0?7:-7,0x3a3a34);v.box(s*4,8,-10,s*7,8,10,cam);v.box(s*7,6,-9,s*7,8,9,cam);}
 v.box(-4,4,-10,4,9,10,cam);v.box(-6,9,6,6,9,10,cam);v.box(-5,9,-10,5,11,-6,c2);// hull, glacis, engine deck
 for(let x=-5;x<=5;x++)v.set(x,10,10-(Math.abs(x)>3?1:0),0x4a5232);// ERA lip
 // turret
 for(let y=10;y<=14;y++)for(let x=-5;x<=5;x++)for(let z=-6;z<=4;z++){if(x*x*.9+(z+1)**2>30-(y-10)*2)continue;v.set(x,y,z,cam(x,y,z));}
 for(const s of [-1,1])for(let i=0;i<4;i++)v.box(s*(1+i),11,4-i,s*(1+i),13,5-i,0x4c5636);// chevron ERA blocks
 v.cylZ(0,12,1,5,19,(x,y,z)=>z>=18?0x2a2a28:z==11?0x3a3a34:cam(x,y,z));v.cylZ(0,12,1.4,9,11,0x3a4230);// gun + fume extractor
 v.cyl(-2,-3,1.6,15,16,0x3a4230);v.box(-3,17,-3,-1,17,-2,0x2a2a2a);v.box(2,15,-3,4,17,-1,0x2a2c28);v.set(3,16,0,0xd03030);// cupola, sight
 v.sym(5,12,2,0x2a2a2a);v.sym(5,13,2,0x2a2a2a);v.sym(5,12,1,0x2a2a2a);// smoke dischargers
 antenna(v,-3,14,-6,14,[0xf4f4f4,0x1f4fbf,0xd52b1e]);antenna(v,3,14,-6,9);
 v.box(-4,9,-11,4,10,-11,0x3a3a30);v.cylX(9,-12,1.4,-4,4,0x4a4a3a);}// rear fuel drum
function rookCN(v,S){// PHL-style 8x8 rocket truck
 const cam=camo(S),c2=S.vehicle2;
 for(const s of [-1,1])for(const z of [-8,-4,3,7])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.4);
 v.box(-6,6,-10,6,8,10,c2);v.box(-6,9,4,6,15,10,cam);v.box(-5,12,11,5,14,11,0x6a8898);v.sbox(6,12,6,6,14,9,0x6a8898);v.box(-6,16,4,6,16,9,cam);v.box(-6,9,11,6,11,11,0x2a2a2a);v.sym(5,10,11,0xf0e8b0);
 for(const s of [-1,1]){v.set(s*6,10,7,0xd8201c);v.set(s*6,11,7,0xf0c030);v.set(s*6,9,7,0xd8201c);v.set(s*6,10,6,0xd8201c);v.set(s*6,10,8,0xd8201c);}
 // launcher pod (raised, tilted up toward the back) with 12 tubes visible at rear
 for(let z=-10;z<=2;z++){const lift=Math.round((2-z)*.25);v.box(-6,10+lift,z,6,17+lift,z,(x,y,zz)=>(y==10+lift||y==17+lift||Math.abs(x)==6)?c2:cam(x,y,zz));}
 const zr=-10,lr=3;for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=-4+c*3,y=11+lr+r*2;v.set(x,y,zr,0x121212);v.set(x+1,y,zr,0x121212);v.set(x,y,zr-1,0x3a3a34);}
 v.box(-2,9,-6,2,9,1,0x2a2a2a);v.line([0,9,-2],[0,12,-6],0x2a2a2a,1);
 antenna(v,-5,17,5,10,[0xde2910,0xffde00,0xde2910]);v.box(1,17,5,3,18,7,0x3a3a30);}
// ---------- national flags ----------
export function makeFlagTex(side){const cv=document.createElement('canvas');cv.width=57;cv.height=36;const g=cv.getContext('2d');const W=57,H=36;
 if(side==='ru'){g.fillStyle='#f4f4f4';g.fillRect(0,0,W,12);g.fillStyle='#1f4fbf';g.fillRect(0,12,W,12);g.fillStyle='#d52b1e';g.fillRect(0,24,W,12);}
 else if(side==='cn'){g.fillStyle='#de2910';g.fillRect(0,0,W,H);g.fillStyle='#ffde00';const st=(cx,cy,r,rot=0)=>{g.beginPath();for(let k=0;k<10;k++){const a=rot-Math.PI/2+k*Math.PI/5,rr=k%2?r*.4:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.fill();};
  st(9.5,9.5,6.6);st(19,3.6,2.2,.6);st(22.8,7.2,2.2,.3);st(22.8,12.4,2.2,0);st(19,15.8,2.2,.5);
  const d=g.getImageData(0,0,W,H);for(let k=0;k<d.data.length;k+=4){const y=d.data[k+1]>110;d.data[k]=y?255:222;d.data[k+1]=y?222:41;d.data[k+2]=y?0:16;d.data[k+3]=255;}g.putImageData(d,0,0);}
 else if(side==='il'){g.fillStyle='#f4f4f4';g.fillRect(0,0,W,H);g.fillStyle='#0038b8';g.fillRect(0,4,W,4);g.fillRect(0,28,W,4);g.strokeStyle='#0038b8';g.lineWidth=1.6;
  const tri=(u)=>{g.beginPath();for(let k=0;k<3;k++){const a=-Math.PI/2*u+k*2*Math.PI/3;g.lineTo(28.5+Math.cos(a)*7,18+Math.sin(a)*7);}g.closePath();g.stroke();};tri(1);tri(-1);}
 else if(side==='uk'){g.fillStyle='#012169';g.fillRect(0,0,W,H);g.lineCap='butt';const ln=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();};ln(7,'#f4f4f4');ln(2.4,'#c8102e');
  g.fillStyle='#f4f4f4';g.fillRect(0,12,W,12);g.fillRect(22,0,13,H);g.fillStyle='#c8102e';g.fillRect(0,14.5,W,7);g.fillRect(25,0,7,H);}
 else if(side==='kp'){g.fillStyle='#024fa2';g.fillRect(0,0,W,H);g.fillStyle='#f4f4f4';g.fillRect(0,6,W,24);g.fillStyle='#ed1c27';g.fillRect(0,8,W,20);g.fillStyle='#f4f4f4';g.beginPath();g.arc(19,18,8,0,Math.PI*2);g.fill();
  g.fillStyle='#ed1c27';g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?3:7.4;g.lineTo(19+Math.cos(a)*rr,18+Math.sin(a)*rr);}g.fill();}
 else if(side==='fr'){g.fillStyle='#0055a4';g.fillRect(0,0,W/3+1,H);g.fillStyle='#f4f4f4';g.fillRect(W/3,0,W/3+1,H);g.fillStyle='#ef4135';g.fillRect(2*W/3,0,W/3+1,H);}
 else if(side==='tr'){g.fillStyle='#e30a17';g.fillRect(0,0,W,H);g.fillStyle='#f4f4f4';g.beginPath();g.arc(15,18,8,0,Math.PI*2);g.fill();g.fillStyle='#e30a17';g.beginPath();g.arc(17,18,6.4,0,Math.PI*2);g.fill();
  g.fillStyle='#f4f4f4';g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5+.3,rr=k%2?1.4:3.4;g.lineTo(25.5+Math.cos(a)*rr,18+Math.sin(a)*rr);}g.fill();}
 else if(side==='in'){g.fillStyle='#ff9933';g.fillRect(0,0,W,12);g.fillStyle='#f4f4f4';g.fillRect(0,12,W,12);g.fillStyle='#138808';g.fillRect(0,24,W,12);
  g.strokeStyle='#000080';g.lineWidth=1;g.beginPath();g.arc(W/2,18,4.6,0,Math.PI*2);g.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;g.beginPath();g.moveTo(W/2,18);g.lineTo(W/2+Math.cos(a)*4.6,18+Math.sin(a)*4.6);g.stroke();}}
 else if(side==='br'){g.fillStyle='#009c3b';g.fillRect(0,0,W,H);g.fillStyle='#ffdf00';g.beginPath();g.moveTo(W/2,4);g.lineTo(W-6,H/2);g.lineTo(W/2,H-4);g.lineTo(6,H/2);g.closePath();g.fill();g.fillStyle='#002776';g.beginPath();g.arc(W/2,H/2,H*.24,0,7);g.fill();g.fillStyle='#fff';g.fillRect(W/2-H*.24,H/2-1,H*.48,1.5);}
 else if(side==='sa'){g.fillStyle='#006c35';g.fillRect(0,0,W,H);g.fillStyle='#f4f4f4';for(let x=10;x<W-8;x+=3)g.fillRect(x,10+((x*7)%5),2,4);g.fillRect(10,25,W-18,1.6);g.fillRect(W-9,23.5,2,4.6);}
 else if(side==='us'){for(let i=0;i<13;i++){g.fillStyle=i%2?'#f2f2f2':'#b22234';g.fillRect(0,Math.floor(i*H/13),W,Math.ceil(H/13)+1);}g.fillStyle='#3c3b6e';g.fillRect(0,0,25,19);g.fillStyle='#fff';for(let y=0;y<9;y++)for(let x=0;x<(y%2?5:6);x++)g.fillRect(2+x*4+(y%2?2:0),1+y*2,1,1);}
 else{g.fillStyle='#239f40';g.fillRect(0,0,W,12);g.fillStyle='#f4f4f4';g.fillRect(0,12,W,12);g.fillStyle='#da0000';g.fillRect(0,24,W,12);
  g.fillStyle='#f4f4f4';for(let x=0;x<W;x+=3){g.fillRect(x,11,2,1);g.fillRect(x,24,2,1);}g.fillStyle='#da0000';g.fillRect(27,14,3,8);g.fillRect(24,15,1,6);g.fillRect(32,15,1,6);g.fillRect(25,20,7,1);}
 const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t;}
// ---------- per-faction role recipes ----------
const ROLE={
 us:{p:{hat:'helmet',vest:true,pack:true,rifle:'m4',armR:'rifleR',armL:'rifleL',kneepads:true,gloves:true,cargo:true},
     n:{hat:'helmet',vest:true,rifle:'slung',armR:'reins',armL:'reins',gloves:true},
     b:{hat:'stetson',radio:16,binocs:true,armR:'hip',armL:'binoc',holster:true,moustache:true,cargo:true},
     q:{fem:true,hat:'patrol',hair:'bun',armR:'pole',armL:'down',holster:true,vest:false,cargo:true,patch:[0xb22234,0xf2f2f2,0x3c3b6e]},
     k:{hat:'peaked',goldVisor:true,emblem:'eagle',coat:'dress',stars:0xf0f0f0,armR:'down',armL:'down',holster:false,tie:0x1a1a1a,shirt:0xe8e4d8,dressShoes:true,ribbon:[0xb22234,0xf2f2f2,0x3c3b6e,0xe0c040],aiguillette:true,grey:true}},
 ir:{p:{hat:'helmet',vest:true,pack:true,rifle:'g3',armR:'rifleR',armL:'rifleL',beard:true,cargo:true},
     n:{hat:'helmet',vest:true,rifle:'slung',armR:'reins',armL:'reins',beard:true},
     b:{hat:'beret',beret:0x2a3a22,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true,beard:true,mapcase:true},
     q:{fem:true,hat:'scarf',scarf:0x262c1e,beret:0x2a3a22,armR:'pole',armL:'down',holster:true,patch:[0x239f40,0xf4f4f4,0xda0000]},
     k:{hat:'peaked',emblem:'tricolor',band:0x2f3a22,crown:0x4b5636,coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',beard:true,grey:true,ribbon:[0x239f40,0xf4f4f4,0xda0000,0x239f40,0xf4f4f4,0xda0000],sash:0x239f40}},
 ru:{p:{hat:'helmet',vest:true,pack:true,rifle:'ak12',armR:'rifleR',armL:'rifleL',kneepads:true,gloves:true,tape:WHITE},
     n:{hat:'helmet',vest:true,rifle:'slung',armR:'reins',armL:'reins',tape:WHITE,gloves:true},
     b:{hat:'papakha',radio:16,binocs:true,armR:'hip',armL:'binoc',holster:true,moustache:true,tape:WHITE,coat:'field'},
     q:{fem:true,hat:'field',hair:'braid',armR:'pole',armL:'down',holster:true,tape:WHITE,patch:[0xf4f4f4,0x1f4fbf,0xd52b1e]},
     k:{hat:'bigpeaked',emblem:'gold',coat:'great',boards:GOLD,stars:GOLD,armR:'down',armL:'down',grey:true,stripe:0xb3201c,ribbon:[0xd52b1e,0x1f4fbf,0xf4f4f4,0xe0a020,0xd52b1e]}},
 cn:{p:{hat:'helmet',vest:true,pack:true,rifle:'qbz',armR:'rifleR',armL:'rifleL',kneepads:true,tape:RED},
     n:{hat:'helmet',vest:true,rifle:'slung',armR:'reins',armL:'reins',tape:RED},
     b:{hat:'peaked',band:0x3e4b2a,crown:0x3e4b2a,emblem:'redstar',coat:'dress',boards:0x4a5a30,radio:14,binocs:true,armR:'hip',armL:'binoc',glasses:true,notebook:true,armband:RED,medals:[0xc8201c,0xf0c030]},
     q:{fem:true,hat:'field',hair:'pony',hairThrough:true,armR:'pole',armL:'down',holster:true,tape:RED,patch:[0xde2910,0xffde00,0xde2910]},
     k:{hat:'peaked',band:0xc8201c,emblem:'redstar',goldVisor:true,coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',tie:0x2a3020,ribbon:[0xc8201c,0xf0c030,0xc8201c,0x3050c0,0xf0c030],grey:false}}};
ROLE.il={p:{...ROLE.us.p,gloves:false},n:{...ROLE.us.n},b:{hat:'beret',beret:0x5a3a6a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true,cargo:true},
 q:{fem:true,hat:'field',hair:'pony',hairThrough:true,armR:'pole',armL:'down',holster:true,patch:[0x0038b8,0xf4f4f4,0x0038b8]},
 k:{hat:'beret',beret:0x3a4a2a,coat:'dress',boards:0x5a5a40,armR:'down',armL:'down',grey:true,ribbon:[0x0038b8,0xf4f4f4,0x0038b8,0xe0c040]}};
ROLE.uk={p:{...ROLE.us.p},n:{...ROLE.us.n},b:{hat:'beret',beret:0x6a1a2a,radio:16,binocs:true,armR:'hip',armL:'binoc',holster:true,moustache:true,mapcase:true},
 q:{fem:true,hat:'patrol',hair:'bun',armR:'pole',armL:'down',holster:true,cargo:true,patch:[0x012169,0xf4f4f4,0xc8102e]},
 k:{hat:'peaked',band:0xc8102e,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',moustache:true,grey:true,tie:0x1a1a1a,shirt:0xe8e4d8,dressShoes:true,ribbon:[0xc8102e,0xf4f4f4,0x012169,0xe0c040],aiguillette:true}};
ROLE.kp={p:{...ROLE.ru.p,tape:null,gloves:false,kneepads:false},n:{...ROLE.ru.n,tape:null,gloves:false},b:{hat:'peaked',band:0xc8201c,crown:0x4a5438,emblem:'redstar',coat:'dress',boards:GOLD,radio:14,binocs:true,armR:'hip',armL:'binoc',notebook:true,medals:[0xc8201c,0xf0c030,0x024fa2]},
 q:{fem:true,hat:'field',hair:'bun',armR:'pole',armL:'down',holster:true,patch:[0x024fa2,0xed1c27,0x024fa2]},
 k:{hat:'bigpeaked',emblem:'redstar',coat:'great',boards:GOLD,stars:GOLD,armR:'down',armL:'down',grey:false,stripe:0xc8201c,medals:[0xf0c030,0xc8201c,0xf0c030,0xc8201c],ribbon:[0xed1c27,0x024fa2,0xf4f4f4,0xe0a020,0xed1c27,0x024fa2]}};
ROLE.fr={p:{...ROLE.us.p},n:{...ROLE.us.n},b:{hat:'beret',beret:0x1a3a6a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true,mapcase:true},
 q:{fem:true,hat:'patrol',hair:'bun',armR:'pole',armL:'down',holster:true,patch:[0x0055a4,0xf4f4f4,0xef4135]},
 k:{hat:'peaked',band:0xef4135,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',grey:true,moustache:true,tie:0x1a1a1a,ribbon:[0x0055a4,0xf4f4f4,0xef4135,0xe0c040]}};
ROLE.tr={p:{...ROLE.us.p},n:{...ROLE.us.n},b:{hat:'beret',beret:0x8a1a1a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true,moustache:true},
 q:{fem:true,hat:'field',hair:'pony',hairThrough:true,armR:'pole',armL:'down',holster:true,patch:[0xe30a17,0xf4f4f4,0xe30a17]},
 k:{hat:'peaked',band:0xe30a17,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',moustache:true,grey:false,ribbon:[0xe30a17,0xf4f4f4,0xe0c040]}};
ROLE.in={p:{...ROLE.us.p,gloves:false},n:{...ROLE.us.n},b:{hat:'beret',beret:0x2a3a6a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true,moustache:true,cargo:true},
 q:{fem:true,hat:'field',hair:'bun',armR:'pole',armL:'down',holster:true,patch:[0xff9933,0xf4f4f4,0x138808]},
 k:{hat:'peaked',band:0xc8201c,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',moustache:true,grey:true,ribbon:[0xff9933,0xf4f4f4,0x138808,0xe0c040]}};
ROLE.sa={p:{...ROLE.us.p},n:{...ROLE.us.n},b:{hat:'beret',beret:0x1a4a2a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true},
 q:{fem:true,hat:'patrol',hair:'bun',armR:'pole',armL:'down',holster:true,cargo:true,patch:[0x006c35,0xf4f4f4,0x006c35]},
 k:{hat:'peaked',band:0x006c35,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',moustache:true,grey:false,ribbon:[0x006c35,0xf4f4f4,0xe0c040]}};
ROLE.br={p:{...ROLE.us.p,gloves:false},n:{...ROLE.us.n},b:{hat:'beret',beret:0x0a3a8a,radio:15,binocs:true,armR:'hip',armL:'binoc',holster:true},
 q:{fem:true,hat:'patrol',hair:'bun',armR:'pole',armL:'down',holster:true,cargo:true,patch:[0x009c3b,0xffdf00,0x002776]},
 k:{hat:'peaked',band:0x009c3b,goldVisor:true,emblem:'gold',coat:'dress',boards:GOLD,stars:GOLD,armR:'down',armL:'down',moustache:true,grey:false,ribbon:[0x009c3b,0xffdf00,0x002776]}};
const geoCache={};

// ---------- 10.6 per-nation signature details (hand-placed voxels on top of the base sculpt) ----------
const HATX={},BODYX={},ROOKX={};
// 10.7: shoulder flags on both arms, 3x4 so they read from the default camera
function patchL(v,y0,tr){for(const s of [-1,1])for(let y=y0+15;y<=y0+18;y++)for(let i=0;i<3;i++)v.set(s*7,y,-1+i,tr[i]);}
function sabre(v,y0,hilt,blade=STEEL){v.line([-5,y0+11,2],[-6,y0+2,-2],blade);v.line([-6,y0+11,2],[-7,y0+3,-2],0x2a1e14);v.line([-5,y0+11,3],[-5,y0+12,3],hilt);v.set(-6,y0+12,2,hilt).set(-4,y0+12,2,hilt);v.set(-6,y0+3,-2,GOLD2);}
function star5(v,cx,y,cz,c,ax='y',k=2){const P=[[0,2],[-1,1],[0,1],[1,1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,-1],[1,-1],[-1,-2],[1,-2],[0,-1]];for(const [a0,b0] of P)for(let i=0;i<k;i++)for(let j=0;j<k;j++){const a=a0*k+i-(k>>1),b=b0*k+j-(k>>1);if(ax==='y')v.set(cx+a,y,cz-b,c);else if(ax==='z')v.set(cx+a,y+b,cz,c);else v.set(cx,y+b,cz+a,c);}}
const SIG={
 us:{p:(v,vh,y,h)=>{vh.box(-1,h,5,1,h+2,5,GUN);vh.box(-2,h-2,6,2,h-1,7,0x2a2d2a);vh.sym(1,h-2,8,0x3aa03a);vh.box(-1,h+1,-5,1,h+3,-5,0x3a3a34);patchL(v,y,[0xb22234,0xf2f2f2,0x3c3b6e]);},
     n:(v,vh,y)=>{patchL(v,y,[0xb22234,0xf2f2f2,0x3c3b6e]);v.box(6,y+12,4,6,y+30,4,0x5a4a32);v.box(6,y+26,5,6,y+30,9,(x,yy,z)=>yy>=y+28?0xb22234:0xf2f2f2);v.set(6,y+31,4,GOLD);},
     b:(v,vh,y)=>{patchL(v,y,[0xb22234,0xf2f2f2,0x3c3b6e]);v.box(-5,y+15,3,-5,y+16,3,GOLD);},
     q:(v,vh,y)=>{v.box(-2,y+19,3,2,y+19,3,0x2a2a2a);v.set(0,y+18,4,GOLD);},
     k:(v,vh,y,h)=>{sabre(v,y,GOLD);v.box(-4,y+16,4,-2,y+18,4,(x,yy)=>[0xb22234,0x3c3b6e,0xf0f0f0][(yy-y-16)%3]);v.box(2,y+18,4,3,y+18,4,GOLD);vh.box(-1,h+3,5,1,h+3,5,GOLD);},
     r:v=>{star5(v,0,13,6,0xf2f2f2);for(let z=-8;z<=0;z+=2)v.set(-7,11,z,0x5a4a32);v.box(-7,12,-8,-7,13,-6,0x3a3a30);}},
 ir:{p:(v,vh,y)=>{v.box(-5,y+19,-4,5,y+20,4,0x2b3022);v.box(-2,y+14,3,2,y+18,4,0x2b3022);v.box(-1,y+13,4,1,y+13,4,0x1e2218);patchL(v,y,[0x239f40,0xf4f4f4,0xda0000]);},
     n:(v,vh,y)=>{patchL(v,y,[0x239f40,0xf4f4f4,0xda0000]);v.box(6,y+12,4,6,y+30,4,0x3a2a1a);v.box(6,y+26,5,6,y+30,9,(x,yy)=>yy>=y+30?0x239f40:yy>=y+28?0xf4f4f4:0xda0000);},
     b:(v,vh,y,h)=>{vh.box(2,h+1,3,3,h+2,3,GOLD);patchL(v,y,[0x239f40,0xf4f4f4,0xda0000]);},
     q:(v,vh,y)=>{v.box(-3,y+12,4,3,y+12,4,0x239f40);},
     k:(v,vh,y,h)=>{sabre(v,y,GOLD2);v.box(-4,y+18,4,-2,y+18,4,0x239f40);v.box(-4,y+17,4,-2,y+17,4,0xda0000);vh.box(-1,h+2,5,1,h+3,5,GOLD);},
     r:v=>{for(let y=9;y<=15;y++)v.set(-6,y,7,y>13?0x239f40:y>11?0xf4f4f4:0xda0000);for(let z=-9;z<=3;z+=3)v.box(-7,10,z,-7,11,z,0x2a3020);v.box(-6,18,4,6,18,5,0x4a5232);}},
 ru:{p:(v,vh,y)=>{v.box(-3,y+12,-6,-2,y+17,-6,STEEL);v.box(-3,y+18,-6,-2,y+21,-6,WOOD);patchL(v,y,[0xf4f4f4,0x1f4fbf,0xd52b1e]);},
     n:(v,vh,y)=>{patchL(v,y,[0xf4f4f4,0x1f4fbf,0xd52b1e]);v.line([6,y+12,2],[6,y+28,6],STEEL);v.set(6,y+29,6,0xd52b1e);},
     b:(v,vh,y)=>{patchL(v,y,[0xf4f4f4,0x1f4fbf,0xd52b1e]);v.box(-4,y+17,4,-3,y+18,4,GOLD);},
     q:(v,vh,y)=>{v.box(-4,y+11,3,4,y+11,3,0x1a1a1a);},
     k:(v,vh,y,h)=>{sabre(v,y,GOLD);for(const s of [-1,1])for(let i=0;i<3;i++)v.set(s*(6+(i&1)),y+19-i,0,GOLD2);v.box(-4,y+15,4,-2,y+18,4,(x,yy)=>(x+yy)%2?0xd6b040:0xd52b1e);},
     r:v=>{star5(v,0,15,-2,0xd52b1e);v.box(-7,9,-4,-7,10,4,0x3a3a30);}},
 cn:{p:(v,vh,y,h)=>{vh.set(0,h+2,5,0xde2910).set(-1,h+1,5,0xde2910).set(1,h+1,5,0xde2910).set(0,h+1,5,0xffde00);patchL(v,y,[0xde2910,0xffde00,0xde2910]);},
     n:(v,vh,y)=>{patchL(v,y,[0xde2910,0xffde00,0xde2910]);v.box(6,y+12,4,6,y+30,4,0x5a3a1a);v.box(6,y+25,5,6,y+30,10,(x,yy,z)=>z===6&&yy===y+29?0xffde00:0xde2910);},
     b:(v,vh,y)=>{v.box(-4,y+17,4,-3,y+18,4,0xde2910);},
     q:(v,vh,y)=>{v.box(-3,y+12,4,3,y+12,4,0xde2910);},
     k:(v,vh,y,h)=>{sabre(v,y,GOLD);v.box(-4,y+16,4,-2,y+18,4,(x,yy)=>yy===y+17?0xffde00:0xde2910);},
     r:v=>{star5(v,-7,12,6,0xde2910,'x');v.set(-7,12,6,0xffde00);}}};
function signature(v,vh,side,type,neck,S){const y0=type==='r'?0:neck-21,o=type!=='r'&&ROLE[side][type];if(o&&o.body)for(const b of o.body)BODYX[b](v,vh,S,y0,o,type);const f=SIG[side]?.[type];if(f)f(v,vh,y0,neck+6);}
export function pieceGeo(side,type){const key=side+type;if(geoCache[key])return geoCache[key];R=mulberry([...key].reduce((a,c)=>a*31+c.charCodeAt(0),7));
 const S=SIDES[side],v=new Vox(),vh=new Vox();let neck=0,flag=null;
 if(type==='r'){base(v,S,10);(ROOKX[side]||{us:rookUS,ir:rookIR,ru:rookRU,cn:rookCN,il:rookUS,uk:rookUS,kp:rookRU,fr:rookUS,tr:rookIR,in:rookCN,sa:rookIR,br:rookUS}[side])(v,S);}
 else if(type==='n'){base(v,S,10);horse(v,S);const o={...ROLE[side].n,role:'n',y0:10,mounted:true};human(v,vh,S,o);neck=31;}
 else{base(v,S,9);const o={...ROLE[side][type],role:type};
  if(o.coat==='dress')o.coat=S.dress;else if(o.coat==='great')o.coat=S.dress;else if(o.coat==='field')o.coat=null;
  if(type==='b'&&side==='ru'){o.uni=camo(S);}
  neck=human(v,vh,S,o);
  if(type==='q'){const W=3,px=W+4;v.box(px,3,3,px,46,3,0x8a8a84);v.box(px,47,3,px,47,3,GOLD);v.set(px,46,3,GOLD2);flag={x:(px+.5)*U,y:46.5*U,z:3*U};}}
 signature(v,vh,side,type,neck,S);
 // re-root the head so it can bob/turn: head geometry offset by neck height
 const body=v.geo(U,.1,0),hd=vh.m.size?vh.geo(U,.1,neck):null;body.palette=body.palette.concat(hd?hd.palette:[]);
 return geoCache[key]={body,head:hd,neck,flag};}
export function disposeGeoCache(){for(const k in geoCache){geoCache[k].body.dispose();geoCache[k].head?.dispose();delete geoCache[k];}}
// ---------- 10.7 shared builders for the second wave of nations ----------
function tracks(v,cam,z0=-10,z1=10){for(const s of [-1,1]){v.box(s*4,3,z0,s*7,7,z1,(x,y,z)=>(y==3||y==7||(z+20)%2==0&&y==4)?0x1c1c1a:0x2a2a26);for(let z=z0+2;z<=z1-2;z+=3)v.cylX(5,z,1.6,s>0?7:-7,s>0?7:-7,0x3a3a34);}}
function dome(vh,h,c,r=20){for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){const d=x*x+z*z;if(d<=r)vh.set(x,h,z,c(x,h,z));if(d<=r-3)vh.set(x,h+1,z,c(x,h+1,z));if(d<=r-8)vh.set(x,h+2,z,c(x,h+2,z));if(d<=r-14)vh.set(x,h+3,z,c(x,h+3,z));}}
BODYX.cape=(v,vh,S,y,o)=>{const c=o.capeC,e=o.capeE??GOLD;for(let yy=y+3;yy<=y+20;yy++){const w=5+((y+20-yy)>>3);v.box(-w,yy,-4,w,yy,-4,c);if(yy<y+14)v.box(-w,yy,-5,w,yy,-5,shade(c,.85));v.sbox(w,yy,-3,w,yy,-2,c);}v.box(-6,y+3,-5,6,y+3,-4,e);v.sbox(5,y+20,-3,6,y+21,3,c);v.sym(4,y+19,3,e);};
BODYX.medalwall=(v,vh,S,y)=>{const M=[GOLD,0xc8201c,0xd8d8d8,GOLD2,0x024fa2];for(let yy=y+12;yy<=y+19;yy++)for(let x=-4;x<=4;x++)if(x!==0)v.set(x,yy,3,M[(x*7+yy*3+50)%5]);v.box(-4,y+12,4,-1,y+14,4,GOLD);v.box(1,y+12,4,4,y+14,4,GOLD);};
BODYX.epaul=(v,vh,S,y,o)=>{v.sbox(5,y+20,-1,7,y+20,1,o.epC??0x1e6a2a);v.sbox(7,y+18,-1,7,y+19,1,0xc8201c);};
BODYX.gorget=(v,vh,S,y)=>{v.sbox(1,y+17,3,3,y+19,4,0xc8201c);v.sym(2,y+18,5,GOLD);v.box(-5,y+16,-2,5,y+16,2,0xc8a860);};
BODYX.bisht=(v,vh,S,y,o)=>{const c=o.capeC,e=GOLD;for(let yy=y;yy<=y+20;yy++){const w=5+((y+20-yy)>>3);v.box(-w,yy,-4,w,yy,-3,c);v.sbox(w,yy,-3,w,yy,2,c);v.sbox(w-1,yy,3,w,yy,3,e);}v.sbox(5,y,-4,6,y,3,e);v.sbox(4,y+20,-3,6,y+21,3,c);};
BODYX.robe=(v,vh,S,y,o)=>{const c=o.robeC;for(let yy=y;yy<=y+11;yy++){const f=yy<y+6?1:0;v.box(-4-f,yy,-2-f,4+f,yy,2+f,c);}};
BODYX.sash2=(v,vh,S,y,o)=>{for(let i=0;i<=8;i++){const yy=y+19-i,x=4-i;v.box(x,yy,3,x+1,yy,3,o.sashA);v.box(x-1,yy,3,x-1,yy,3,o.sashB);v.set(x,yy,-3,o.sashA);}};
// ---------- Israel: mitznefet helmet covers, Merkava ----------
HATX.mitz=(vh,S,o,hy,h)=>{const C=(x,y,z)=>R()<.3?0x5e5e3e:R()<.5?0x74744e:0x6a6a46;
 for(let y=h-1;y<=h+4;y++){const r=y<=h+1?27:y<=h+3?21:12;for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){const d=x*x+z*z;if(d>r)continue;if(y<h&&z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,C());}}
 vh.set(0,h+5,0,C()).set(1,h+5,-1,C());// gathered top knot
 for(let x=-5;x<=5;x++)for(let z=-5;z<=2;z++){const d=x*x+z*z;if(d>=18&&d<=27)for(let y=h-2;y>=hy+(R()<.5?1:3);y--)vh.set(x,y,z,C());}};// ragged skirt over ears and neck
ROOKX.il=(v,S)=>{const cam=camo(S),c2=S.vehicle2;tracks(v,cam);for(const s of [-1,1])v.box(s*7,5,-10,s*7,8,10,cam);
 v.box(-6,8,-10,6,10,4,cam);for(let z=4;z<=11;z++)v.box(-6,8,z,6,Math.max(8,11-((z-4)>>1)),z,cam);// long front glacis (engine in front)
 for(let z=-9;z<=3;z++){const w=z>-1?5-((z+1)>>1):5;v.box(-w,11,z,w,z>0?13:14,z,cam);}for(let z=4;z<=8;z++){const w=Math.max(1,3-(z-4));v.box(-w,11,z,w,12,z,cam);}// wedge turret set to the rear
 v.cylZ(0,13,1,6,21,(x,y,z)=>z>=20?0x2a2a28:cam(x,y,z));v.cylZ(0,13,1.5,12,14,0x3a4230);
 for(let x=-5;x<=5;x++)for(let y=9;y<=11;y++)if((x+y)&1)v.set(x,y,-10,0x3a3a36);// ball-and-chain curtain
 v.box(-6,8,-11,6,8,-11,c2);v.box(-4,15,-6,-2,15,-4,0x2a2a2a);v.box(-3,16,-5,-3,16,-1,GUN);v.box(2,15,-7,4,16,-5,0x2a2c28);
 antenna(v,-4,15,-8,14,[0x0038b8,0xf4f4f4,0x0038b8]);antenna(v,4,15,-8,10);star5(v,0,14,-3,0x0038b8,'y',1);}
Object.assign(ROLE.il.p,{hat:'mitz'});Object.assign(ROLE.il.n,{hat:'mitz'});ROLE.il.q={...ROLE.il.q,hat:'mitz'};
// ---------- United Kingdom: scrim helmets, Guards bearskin, Challenger 2 ----------
HATX.scrim=(vh,S,o,hy,h)=>{const sh=()=>R()<.5?0x5a5e3c:0x6a6644;dome(vh,h,sh,21);
 for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){const d=x*x+z*z;if(d<=21&&R()<.42){const t=R()<.5?0x8a7a50:0x4e5a32;vh.set(x,h+(d<=7?4:d<=13?3:2),z,t);if(R()<.3)vh.set(x,h+(d<=7?5:3),z,t);}}
 vh.box(-4,h-1,-5,4,h,-5,0x4e5432);vh.sym(4,h-1,2,0x3a3a2a);};
HATX.bearskin=(vh,S,o,hy,h)=>{const fur=()=>R()<.35?0x1e1c1e:0x0c0c0e;for(let y=h-1;y<=h+11;y++){const r=y<h+8?24:24-(y-h-7)*5;for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){if(x*x+z*z>r)continue;if(y<h&&z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,fur());}}
 vh.box(-3,h-1,5,3,h-1,5,null);for(let y=hy;y<=h-1;y++)vh.sym(4,y,3,GOLD);vh.box(-3,hy,4,3,hy,4,GOLD);// chain chin strap
 vh.box(5,h+3,0,5,h+8,1,0xc8102e);vh.box(6,h+6,0,6,h+8,1,0xc8102e);};// Coldstream red plume
ROOKX.uk=(v,S)=>{const cam=camo(S),c2=S.vehicle2;tracks(v,cam);for(const s of [-1,1]){v.box(s*7,4,-10,s*8,9,10,(x,y,z)=>z%4==0?shade(cam(x,y,z),.8):cam(x,y,z));}
 v.box(-6,8,-10,6,10,10,cam);for(let z=8;z<=11;z++)v.box(-6,8,z,6,10-(z-8),z,cam);
 v.box(-6,11,-8,6,15,3,cam);v.box(-5,11,4,5,14,5,cam);v.box(-4,11,6,4,13,6,cam);v.box(-6,16,-7,6,16,2,shade(cam(0,0,0),.9));// slab-sided turret
 v.box(-6,11,-10,6,15,-9,0x4a4a38);v.cylZ(0,13,1,6,22,(x,y,z)=>z>=21?0x2a2a28:z>=12&&z<=16?0x5a5a42:cam(x,y,z));
 for(let x=-6;x<=6;x+=2)v.box(x,4,-12,x,10,-12,0x3a3a34);for(let y=4;y<=10;y+=3)v.box(-6,y,-12,6,y,-12,0x3a3a34);// slat armour at the rear
 v.box(3,17,-4,5,18,-2,0x2a2c28);v.set(4,18,-1,0x5a7a90);v.box(-4,17,-5,-2,17,-3,0x2a2a2a);
 antenna(v,-5,16,-7,14,[0x012169,0xf4f4f4,0xc8102e]);antenna(v,5,16,-7,10);}
Object.assign(ROLE.uk.p,{hat:'scrim'});Object.assign(ROLE.uk.n,{hat:'scrim'});
ROLE.uk.k={...ROLE.uk.k,hat:'bearskin',coat:0xb81c22,belt:0xf2f0ea,buckle:GOLD,uni:()=>0x141418,stripe:0xb81c22,aiguillette:true};
// ---------- France: Legion kepi blanc, general's kepi, CAESAR howitzer ----------
HATX.kepi=(vh,S,o,hy,h)=>{const [b,t,bd]=o.kepi;for(let y=h-1;y<=h+5;y++){const r=y<=h+1?17:15;for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){if(x*x+(z-(y>h+2?-1:0))**2>r)continue;if(y<h&&z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,y===h+5?t:y<=h?bd:b);}}
 vh.box(-3,h-1,5,3,h-1,7,0x101010);vh.box(-4,h,4,4,h,4,bd);if(o.kepiGold){for(let y=h+1;y<=h+4;y++)vh.box(-4,y,4,4,y,4,y%2?GOLD:b);vh.set(0,h+3,5,GOLD);}
 if(o.havelock)vh.box(-4,hy+1,-5,4,h-1,-5,WHITE);};
ROOKX.fr=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [6,0,-5])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.6);
 v.box(-6,6,-10,6,8,10,c2);v.box(-6,9,4,6,16,10,cam);v.box(-5,13,11,5,15,11,0x6a8898);v.sbox(6,13,5,6,15,9,0x6a8898);v.box(-6,9,11,6,11,11,0x2a2a2a);v.sym(5,10,11,0xf0e8b0);// cab
 v.box(-5,9,-6,5,11,2,cam);v.box(-3,12,-4,3,14,1,0x3a4230);// cradle
 for(let i=0;i<=22;i++){const z=-1-i*.9,y=13+i*.42;v.box(-1,Math.round(y),Math.round(z),1,Math.round(y)+1,Math.round(z),i>20?0x2a2a28:GUN2);}v.box(-2,22,-21,2,23,-20,0x2a2a28);// 155 mm barrel over the tail
 v.box(-6,3,-11,6,8,-11,0x3a3a36);for(const s of [-1,1])v.line([s*5,8,-10],[s*5,4,-12],0x3a3a36);// recoil spade
 antenna(v,-5,17,6,12,[0x0055a4,0xf4f4f4,0xef4135]);}
Object.assign(ROLE.fr.p,{hat:'kepi',kepi:[WHITE,WHITE,0x1a1a1a],havelock:false,body:['epaul']});Object.assign(ROLE.fr.n,{hat:'kepi',kepi:[WHITE,WHITE,0x1a1a1a]});
ROLE.fr.k={...ROLE.fr.k,hat:'kepi',kepi:[0x141a30,0xc8201c,0x141a30],kepiGold:true,coat:0x141a30,stripe:0xc8201c};
// ---------- North Korea: fur caps, marshal's cap and medal wall, Hwasong road-mobile TEL ----------
HATX.marshal=(vh,S,o,hy,h)=>{const cr=0x3a4a2e,bd=0xc8201c;vh.box(-4,h,-4,4,h+1,4,bd);for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const d=x*x+z*z;if(d<=44){vh.set(x,h+2,z,cr);if(d<=36)vh.set(x,h+3,z,cr);}}
 vh.box(-6,h+3,3,6,h+7,6,cr);vh.box(-5,h+8,4,5,h+8,6,cr);vh.box(-6,h+2,6,6,h+2,6,shade(cr,.8));vh.box(-5,h,5,5,h,8,0x101010);vh.box(-5,h,8,5,h,8,GOLD);vh.box(-5,h+1,5,5,h+1,5,GOLD);
 for(const [a,b] of [[0,3],[0,4],[0,5],[-1,4],[1,4],[-2,4],[2,4],[-1,3],[1,3]])vh.set(a,h+b,7,0xe02020);vh.box(-4,h+2,7,4,h+2,7,GOLD2);};
ROOKX.kp=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [-9,-5,-1,3,7])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.1);
 v.box(-6,6,-11,6,8,11,c2);v.box(-6,9,8,6,15,12,cam);v.box(-5,12,13,5,14,13,0x6a8898);v.box(-6,9,13,6,10,13,0x2a2a2a);v.box(-6,16,8,6,16,11,cam);
 v.box(-5,9,-11,5,10,6,cam);for(const z of [-8,0])v.box(-4,11,z,4,12,z+1,0x3a3a36);
 v.cylZ(0,14,3,-12,6,(x,y,z)=>(z+12)%7==0?0x2a2a2a:0xdcdcd4);for(let z=7;z<=11;z++)v.cylZ(0,14,Math.max(.6,3-(z-6)*.55),z,z,z>9?0x2a2a2a:0xdcdcd4);
 for(const s of [-1,1])v.box(s*4,12,-13,s*4,16,-12,0x9a2a1a);antenna(v,-5,17,9,12,[0x024fa2,0xed1c27,0x024fa2]);}
Object.assign(ROLE.kp.p,{hat:'ushanka'});Object.assign(ROLE.kp.n,{hat:'ushanka'});
ROLE.kp.k={...ROLE.kp.k,hat:'marshal',body:['medalwall']};
// ---------- Turkey: goggled helmets, kalpak, commander's cape, Kirpi MRAP ----------
HATX.trhelm=(vh,S,o,hy,h)=>{const sh=(x,y,z)=>R()<.2?shade(S.helm,.88):S.helm;dome(vh,h,sh,21);for(let y=h;y<=h+1;y++){vh.box(-5,y,-1,-5,y,1,sh);vh.box(5,y,-1,5,y,1,sh);}
 for(let x=-4;x<=4;x++)vh.set(x,h+1,4,0x1a1a1a);for(const s of [-1,1]){vh.box(s*1,h+1,5,s*3,h+2,5,0x1a1a1a);vh.box(s*1,h+1,6,s*3,h+2,6,0x7aa8c8);}vh.box(-4,h+1,-5,4,h+1,-5,0x1a1a1a);};
HATX.kalpak=(vh,S,o,hy,h)=>{const fur=()=>R()<.4?0x4a4a4c:0x5e5e60;for(let y=h-1;y<=h+8;y++){const r=Math.max(3,22-(y-h)*2);for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){if(x*x+z*z>r)continue;if(y<h&&z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,fur());}}vh.box(-1,h+2,5,1,h+4,5,0xe30a17);vh.set(0,h+3,6,WHITE);};
ROOKX.tr=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [-6,5])wheel(v,s>0?5:-7,s>0?7:-5,6,z,3.2);
 for(let y=5;y<=8;y++){const w=3+(y-5);v.box(-w,y,-9,w,y,9,c2);}// V-hull
 v.box(-6,9,-10,6,19,6,cam);v.box(-6,9,7,6,13,11,cam);v.box(-5,14,7,5,18,7,0x6a8898);v.box(0,14,7,0,18,7,cam);v.sbox(6,15,-6,6,17,-4,0x6a8898);v.sbox(6,15,0,6,17,2,0x6a8898);v.box(-6,20,-9,6,20,5,shade(cam(0,0,0),.85));
 v.box(-5,10,12,5,12,12,0x2a2a2a);v.sym(5,12,12,0xf0e8b0);v.box(-2,21,-4,2,23,-1,0x2a2c28);v.box(0,22,0,0,22,7,GUN);v.set(0,23,-2,0x5a7a90);v.box(-5,9,-11,5,18,-11,c2);
 star5(v,0,10,-12,WHITE,'z',1);for(let y=12;y<=16;y++)for(let x=-3;x<=1;x++)if((x+1)**2+(y-14)**2<=5&&(x+2)**2+(y-14)**2>2)v.set(x,y,-12,WHITE);
 antenna(v,-5,21,-8,12,[0xe30a17,0xe30a17,0xe30a17]);}
Object.assign(ROLE.tr.p,{hat:'trhelm'});Object.assign(ROLE.tr.n,{hat:'trhelm'});ROLE.tr.b={...ROLE.tr.b,hat:'kalpak'};
ROLE.tr.k={...ROLE.tr.k,crown:0xf0f0ec,body:['cape'],capeC:0x9a1020,capeE:GOLD};
// ---------- India: pagri turbans, ceremonial turra, BrahMos launcher ----------
HATX.turban=(vh,S,o,hy,h)=>{const c=o.pagri??0x6a6a44,c2=shade(c,.82);for(let y=h-2;y<=h+4;y++){const r=y<=h+1?28:y<=h+3?22:12;for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){if(x*x+z*z>r)continue;if(y<h&&z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,((x+z+y*2)&3)===0?c2:c);}}
 for(let y=h;y<=h+3;y++)vh.set(y-h-1,y,6,c2);if(o.badge)vh.set(0,h+2,6,o.badge);
 if(o.turra)for(let y=h+4;y<=h+9;y++){const w=(y-h-3)>>1;vh.box(2-w,y,-1,2+w,y,0,y>h+7?o.turra:c);}};
BODYX.gorget2=(v,vh,S,y)=>{v.sbox(1,y+17,3,3,y+19,4,0xc8201c);v.sym(2,y+18,5,GOLD);};
ROOKX.in=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [7,1,-4,-8])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.3);
 v.box(-6,6,-11,6,8,11,c2);v.box(-6,9,6,6,15,11,cam);v.box(-5,12,12,5,14,12,0x6a8898);v.box(-6,9,12,6,10,12,0x2a2a2a);v.sym(5,10,12,0xf0e8b0);
 v.box(-5,9,-11,5,10,4,cam);for(const z of [-9,-2,3])v.box(-5,11,z,5,11,z,0x3a3a36);
 for(const [x,y] of [[-3,13],[3,13],[0,18]])v.cylZ(x,y+1,2.4,-12,6,(xx,yy,z)=>z===6?0xf2efe6:z===-12?0x2a2a2a:(z+12)%6==0?0x7c7f78:0xb9bbb2);
 antenna(v,-5,16,7,12,[0xff9933,0xf4f4f4,0x138808]);}
Object.assign(ROLE.in.p,{hat:'turban',pagri:0x6a6a44});Object.assign(ROLE.in.n,{hat:'turban',pagri:0x6a6a44});ROLE.in.b={...ROLE.in.b,hat:'turban',pagri:0xd08a2a};
ROLE.in.k={...ROLE.in.k,hat:'turban',pagri:0xc8b07a,turra:0xc8201c,badge:GOLD,body:['gorget2'],sash:0xc8201c};
// ---------- Saudi Arabia: shemagh and agal, bisht over thobe, Patriot launcher ----------
HATX.shemagh=(vh,S,o,hy,h)=>{const ck=(x,y,z)=>((x+y+z)&1)?0xc81e28:0xf2f0ea;for(let y=hy-3;y<=h+1;y++)for(let x=-5;x<=5;x++)for(let z=-5;z<=4;z++){const d=x*x+z*z;const lim=y<=hy?30:y>h?17:24;if(d>lim)continue;if(Math.abs(x)<=3&&z>=-3&&z<=3&&y<=h)continue;if(z>=3&&Math.abs(x)<=3)continue;vh.set(x,y,z,ck(x,y,z));}
 vh.box(-4,hy-6,-5,4,hy-4,-5,ck);vh.sbox(4,hy-6,0,5,hy-4,2,ck);
 for(const yy of [h+1,h+2])for(let x=-5;x<=5;x++)for(let z=-5;z<=4;z++){const d=x*x+z*z;if(d>=16&&d<=25)vh.set(x,yy,z,0x101010);}};
HATX.sahelm=(vh,S,o,hy,h)=>{const sh=(x,y,z)=>R()<.15?shade(S.helm,.9):S.helm;dome(vh,h,sh,21);for(let y=hy-3;y<=h-1;y++)for(let x=-5;x<=5;x++)for(let z=-5;z<=-3;z++)if(x*x+z*z>=12&&x*x+z*z<=30)vh.set(x,y,z,((x+y+z)&1)?0xc81e28:0xf2f0ea);};
ROOKX.sa=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [-9,-6,6])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.3);
 v.box(-6,6,-11,6,8,11,c2);v.box(-6,9,5,6,15,10,cam);v.box(-5,12,11,5,14,11,0x6a8898);v.box(-6,9,11,6,10,11,0x2a2a2a);
 for(let i=0;i<=17;i++){const z=Math.round(-10+i*.8),y=Math.round(10+i*.6);v.box(-5,y,z,5,y+5,z,(x,yy)=>x===0||yy===y+2||yy===y+3&&false?0x5a5240:i===17?0x3a3a30:0xc8b88a);}// 2x2 canister pack at 37 deg
 for(const s of [-1,1])v.line([s*4,9,-2],[s*4,15,4],0x3a3a36);antenna(v,-5,16,6,12,[0x006c35,0xf4f4f4,0x006c35]);}
Object.assign(ROLE.sa.p,{hat:'sahelm'});Object.assign(ROLE.sa.n,{hat:'sahelm'});ROLE.sa.b={...ROLE.sa.b,hat:'shemagh'};
ROLE.sa.k={...ROLE.sa.k,hat:'shemagh',coat:0xf0eee6,shirt:0xf0eee6,tie:null,boards:null,stars:null,ribbon:null,medals:[GOLD,GOLD2],uni:()=>0xf0eee6,body:['bisht','robe'],capeC:0x2a1e14,robeC:0xf0eee6};
// ---------- Brazil: jungle boonie hats, green-yellow sash, Guarani 6x6 ----------
HATX.boonie=(vh,S,o,hy,h,cf)=>{for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const d=x*x+z*z;if(d<=46){const droop=d>32&&z<-3?-1:0;vh.set(x,h+droop,z,cf(x,h,z));}}
 for(let y=h+1;y<=h+3;y++)for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if(x*x+z*z<=(y<h+3?17:10))vh.set(x,y,z,cf(x,y,z));vh.box(-4,h+1,-4,4,h+1,4,(x,y,z)=>x*x+z*z>=12?0x3a3a24:cf(x,y,z));vh.sym(4,hy+1,2,0x2a2a1a);};
ROOKX.br=(v,S)=>{const cam=camo(S),c2=S.vehicle2;for(const s of [-1,1])for(const z of [-7,-1,5])wheel(v,s>0?5:-7,s>0?7:-5,5,z,2.7);
 for(let y=6;y<=15;y++){const w=y<9?4+(y-6):y>13?6-(y-13):6;const zf=y<10?11-(10-y):y>12?8-(y-12):11;v.box(-w,y,-10,w,y,zf,cam);}
 v.box(-4,12,11,4,12,11,0x6a8898);v.box(-3,13,9,3,13,9,0x6a8898);v.box(-6,8,12,6,9,12,0x2a2a2a);v.sym(5,10,12,0xf0e8b0);
 v.box(-2,16,-3,2,18,0,0x2a2c28);v.box(0,17,1,0,17,8,GUN);v.set(-1,19,-2,0x5a7a90);v.cylZ(0,10,2.5,-11,-11,0x1a1a18);
 for(const s of [-1,1])v.box(s*5,16,-8,s*5,16,-6,0x3a3a36);antenna(v,-4,16,-8,13,[0x009b3a,0xfedf00,0x002776]);}
Object.assign(ROLE.br.p,{hat:'boonie'});Object.assign(ROLE.br.n,{hat:'boonie'});
ROLE.br.k={...ROLE.br.k,band:0x009b3a,body:['sash2'],sashA:0x009b3a,sashB:0xfedf00};
