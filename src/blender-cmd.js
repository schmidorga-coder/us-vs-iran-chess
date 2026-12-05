// Blender 5.3 commanders (bound to the game's procedural 39-bone rig), chair, and rigged war-room officers (AnimationMixer clips idle/react).
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {BLENDER_CMD_GLB_B64,BLENDER_CMD_BYTES} from './blender-cmd-data.mjs';

const G={},geoC=new Map();let ready=false,readyP=null;
const ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
export function cmdArtReady(){return ready;}
export function cmdArtBytes(){return BLENDER_CMD_BYTES;}
export function preloadBlenderCmd(){if(readyP)return readyP;readyP=(async()=>{try{if(MeshoptDecoder.ready)await MeshoptDecoder.ready;const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 await Promise.all(Object.entries(BLENDER_CMD_GLB_B64).map(([k,b])=>new Promise((res,rej)=>L.parse(ab(b),'',g=>{G[k]=g;res();},rej))));ready=!!G.cmd_us;return ready;}catch(e){console.warn('blender cmd',e);return false;}})();return readyP;}

function flat(g){for(const k of Object.keys(g.attributes)){const a=g.attributes[k];if(a.normalized||!(a.array instanceof Float32Array)){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize));}}return g;}
const ALIAS={};// every nation has its own kit
/** Build {body,arm} skinned geometry for nation fac, coloured from F (outfit-aware). BI/bind/ARMB come from commanders.js. */
export function cmdGeoFor(fac,F,{BI,bindPos,ARMB}){if(!ready)return null;const gl=G['cmd_'+(ALIAS[fac]||fac)];if(!gl)return null;
 const key=fac+JSON.stringify(F,(k,v)=>k==='lines'||typeof v==='function'?undefined:v);if(geoC.has(key)){const c0=geoC.get(key);return {body:c0.body.clone(),arm:c0.arm.clone(),blender:true};}
 const col={jk:F.jk,jk2:F.jk2,tr:F.tr,skin:F.skin,hair:F.hair,brow:F.brow,hatC:F.hatC??F.jk,band:F.band??F.jk2,beard:F.beard??F.hair,mus:F.mus??F.hair,dark:0x1d1b19,gold:0xc9a640,white:0xece6dc,iris:F.iris||0x5a3a22,lip:0x8a4a40,lens:0x101214,rib0:F.rib?.[0]??0xc22a2a,rib1:F.rib?.[1]??0xf2f2f2,rib2:F.rib?.[2]??0x2a52b0};
 const L={body:[],arm:[]},c=new THREE.Color(),v=new THREE.Vector3();gl.scene.updateMatrixWorld(true);
 gl.scene.traverse(o=>{if(!o.isMesh)return;let n=o.name,p=o;while(p&&!/__/.test(n)){p=p.parent;n=p?.name||'';}const [bone,slot]=n.split('__');if(BI[bone]==null)return;
  let g=flat(o.geometry.clone()).applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();const N=g.attributes.position.count;c.set(col[slot]??0x888888).convertSRGBToLinear?.();c.set(col[slot]??0x888888);
  const ao=g.attributes.color,ca=new Float32Array(N*3),si=new Uint16Array(N*4),sw=new Float32Array(N*4),at=new Float32Array(N),o0=bindPos[bone],bn=bone.replace(/[LR]$/,'');
  for(let i=0;i<N;i++){const k=ao?ao.getX(i):1;ca[i*3]=c.r*k;ca[i*3+1]=c.g*k;ca[i*3+2]=c.b*k;si[i*4]=BI[bone];sw[i*4]=1;const y=-(v.fromBufferAttribute(g.attributes.position,i).y-o0.y);
   at[i]=bn==='clav'?0:bn==='upper'?.1+.3*Math.min(1,Math.max(0,y/.29)):bn==='fore'?.4+.45*Math.min(1,Math.max(0,y/.26)):1;}
  for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);
  g.setAttribute('color',new THREE.BufferAttribute(ca,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('aT',new THREE.BufferAttribute(at,1));
  (ARMB.has(bone)?L.arm:L.body).push(g);});
 const mg=a=>{const g=mergeGeometries(a,false);a.forEach(x=>x.dispose());g.computeBoundingSphere();g.boundingSphere.radius*=3;return g;};
 const out={body:mg(L.body),arm:mg(L.arm),blender:true};geoC.set(key,out);return {body:out.body.clone(),arm:out.arm.clone(),blender:true};}

/** Chair group at scale k tinted [seat,frame]. */
export function chairFor(k,[c1,c2]){if(!ready||!G.cmd_chair)return null;const g=G.cmd_chair.scene.clone(true);g.scale.setScalar(k);
 const m1=new THREE.MeshStandardMaterial({color:c1,roughness:.85,vertexColors:true}),m2=new THREE.MeshStandardMaterial({color:c2,roughness:.6,metalness:.2,vertexColors:true}),m3=new THREE.MeshStandardMaterial({color:0xd9b24a,metalness:.85,roughness:.3});
 g.traverse(o=>{if(!o.isMesh)return;o.geometry=flat(o.geometry.clone());const n=(o.material?.name||'');o.material=n.startsWith('stud')?m3:n.startsWith('frame')?m2:m1;o.castShadow=o.receiveShadow=true;});g.userData.blender=true;return g;}

/** Rigged officer with its own AnimationMixer; call .update(dt), .react(). */
export function officerFor(){if(!ready||!G.officer)return null;const root=SkeletonUtils.clone(G.officer.scene);root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.material){o.material=o.material.clone();o.material.vertexColors=!!o.geometry.getAttribute('color');}}});
 const mixer=new THREE.AnimationMixer(root),clip=n=>G.officer.animations.find(a=>a.name===n);const idle=mixer.clipAction(clip('idle')),re=mixer.clipAction(clip('react'));re.setLoop(THREE.LoopOnce,1);re.clampWhenFinished=false;
 idle.play();idle.time=Math.random()*idle.getClip().duration;
 mixer.addEventListener('finished',e=>{if(e.action===re){re.fadeOut(.3);idle.reset().fadeIn(.3).play();}});
 const api={root,mixer,update:dt=>mixer.update(dt),react(){if(re.isRunning())return;idle.fadeOut(.2);re.reset().fadeIn(.2).play();},clips:G.officer.animations.map(a=>a.name)};root.userData.officer=api;return api;}
