// Blender 5.3 world kit: distant scenery (mountains, volcano, pyramids, skylines, vehicles, terrain cells) and world props.
// Models are authored in voxel units; worldGeo() scales them by the same `unit` as the procedural voxel twin.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {BLENDER_WORLD_GLB_B64,BLENDER_WORLD_BYTES} from './blender-world-data.mjs';

const BASE=new Map(),VARS={};let ready=false,readyP=null;
const ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
const DEF_TINT={mountain:0x6a6a7a,terrain_cell:0xffffff,rock:0x9a8a72,ruin:0xb8a078,column:0xb0aa90,spike:0x2a2024,crystal:0x9a6aff};
const TENT=[0x7a6a48,0xb8a070,0x4a5a34];const GLOW_TINT=new Set(['crystal']);
// variant choice: pine col===1 means snowy (variants 2-3)
const pickVar=(name,seed,col)=>name==='pine'?((seed|0)%2)+(col===1?2:0):(seed|0)%VARS[name];
export const worldReady=()=>ready;
export const worldBytes=()=>BLENDER_WORLD_BYTES;
export const worldKinds=()=>Object.keys(VARS);
function flat(g){for(const k of Object.keys(g.attributes)){const a=g.attributes[k];if(a.normalized||!(a.array instanceof Float32Array)){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize));}}return g;}
function prep(gltf){const L={m:[],tint:[],g:[]};gltf.scene.updateMatrixWorld(true);
 gltf.scene.traverse(o=>{if(!o.isMesh)return;const slot=(o.material?.name||'m').split('.')[0];let g=flat(o.geometry.clone()).applyMatrix4(o.matrixWorld);
  for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);
  if(g.attributes.color&&g.attributes.color.itemSize===4){const c=g.attributes.color,f=new Float32Array(c.count*3);for(let i=0;i<c.count;i++){f[i*3]=c.getX(i);f[i*3+1]=c.getY(i);f[i*3+2]=c.getZ(i);}g.setAttribute('color',new THREE.BufferAttribute(f,3));}
  if(!g.attributes.color){const f=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new THREE.BufferAttribute(f,3));}
  (L[slot]||L.m).push(g);});
 const mg=a=>a.length?mergeGeometries(a,false):null;return {m:mg(L.m),tint:mg(L.tint),g:mg(L.g)};}
// 10.40: lazy decoding. Boot only registers the kit; GLBs decode on demand (current theme first, the rest in idle time).
let LOADER=null;const PEND=new Map();const MISS=new Set();
for(const k of Object.keys(BLENDER_WORLD_GLB_B64)){const m=k.match(/^(.*)_v(\d+)$/);VARS[m[1]]=Math.max(VARS[m[1]]||0,+m[2]+1);}
export function preloadBlenderWorld(){if(readyP)return readyP;readyP=(async()=>{try{if(MeshoptDecoder.ready)await MeshoptDecoder.ready;LOADER=new GLTFLoader();LOADER.setMeshoptDecoder(MeshoptDecoder);ready=true;return true;}catch(e){console.warn('blender world',e);return false;}})();return readyP;}
function decodeKey(k){if(BASE.has(k))return Promise.resolve();if(PEND.has(k))return PEND.get(k);const b=BLENDER_WORLD_GLB_B64[k];if(!b||!LOADER)return Promise.resolve();
 const pr=new Promise(res=>LOADER.parse(ab(b),'',g=>{BASE.set(k,prep(g));res();},e=>{console.warn('world glb',k,e);res();})).finally(()=>PEND.delete(k));PEND.set(k,pr);return pr;}
/** Decode every variant of the given kinds (or of every kind missed since the last call). Resolves true when anything new was decoded. */
export async function ensureWorld(kinds){await preloadBlenderWorld();const want=[...(kinds||MISS)];MISS.clear();const keys=[];for(const n of want)for(let v=0;v<(VARS[n]||0);v++){const k=n+'_v'+v;if(!BASE.has(k))keys.push(k);}
 await Promise.all(keys.map(decodeKey));return keys.length>0;}
export const worldMissing=()=>[...MISS];
export const worldDecoded=()=>BASE.size;
/** Decode the remaining kit a few models at a time when the main thread is idle. */
export function prefetchWorld(){const rest=Object.keys(BLENDER_WORLD_GLB_B64).filter(k=>!BASE.has(k));const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>8}),60));
 const step=d=>{let n=0;while(rest.length&&(n++<1||d.timeRemaining()>6))decodeKey(rest.shift());if(rest.length)idle(step);};preloadBlenderWorld().then(()=>idle(step));}
const tmp=new THREE.Color();
/** {v,g} geometries for a world prop in game units, or null when this kind has no Blender model. */
export function worldGeo(name,seed=1,col=0,unit=1,{shift=.5}={}){if(!ready||!VARS[name])return null;const b=BASE.get(name+'_v'+pickVar(name,seed,col));if(!b){MISS.add(name);return null;}
 const tint=(typeof col==='number'&&col>255)?col:name==='tent'?TENT[(seed|0)%3]:(DEF_TINT[name]??0x8a8a8a);tmp.set(tint);
 const parts=[];if(b.m)parts.push(b.m.clone());if(b.tint){const t=b.tint.clone(),c=t.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*tmp.r,c.getY(i)*tmp.g,c.getZ(i)*tmp.b);parts.push(t);}
 const fin=g=>{if(!g)return null;g.translate(0,shift,0);g.scale(unit,unit,unit);g.computeBoundingSphere();g.palette=[tint];g.userData.blender=true;return g;};
 const v=parts.length>1?mergeGeometries(parts,false):parts[0]||null;if(parts.length>1)parts.forEach(p=>p.dispose());
 let gg=b.g?b.g.clone():null;if(gg&&GLOW_TINT.has(name)){const c=gg.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*tmp.r,c.getY(i)*tmp.g,c.getZ(i)*tmp.b);}
 return {v:fin(v),g:fin(gg),blender:true};}
