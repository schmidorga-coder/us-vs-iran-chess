import {patchFinish, FINISH_KEY} from './finish.mjs';
export const METAL_CAP = 0.85;
// Russia: gunmetal plinth and helmet, bright steel trim (metalness, roughness)
// [metalness, roughness, albedo gain]: metals reflect their base colour, so the dark paint albedo is lifted to a steel F0
const GM = {finish: [0.82, 0.34, 2.2], helm: [0.7, 0.4, 1.8], gold: [0.9, 0.24, 1.15]};
export const gunmetal = n => { const m = /^ru_[pnbqkr]_(finish|helm|gold)$/.exec(n || ''); return m ? GM[m[1]] : null; };
// Blender 5.3 stylised-voxel pieces (meshopt GLB, offline). Falls back to procedural models.js.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {BLENDER_GLB_B64, BLENDER_NECK, BLENDER_BYTES} from './blender-pieces-data.mjs';
import {pieceGeo as proceduralGeo, disposeGeoCache as disposeProc, U, SIDES} from './models.js';

const CORE = new Set(['us', 'ir', 'ru', 'cn']);
const ALIAS = {il:'us', uk:'us', fr:'us', tr:'us', in:'us', br:'us', sa:'us', kp:'ru'};

const geoCache = Object.create(null);
const glbCache = Object.create(null);
const sharedMats = new Set();
let ready = false, readyP = null, loader = null;

function b64ToAb(b64) {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8.buffer;
}

function ensureLoader() {
  if (loader) return loader;
  loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader;
}

function parseGlb(key) {
  if (glbCache[key]) return Promise.resolve(glbCache[key]);
  const b64 = BLENDER_GLB_B64[key];
  if (!b64) return Promise.reject(new Error('missing glb ' + key));
  const ab = b64ToAb(b64);
  return new Promise((resolve, reject) => {
    ensureLoader().parse(ab, '', gltf => { glbCache[key] = gltf; resolve(gltf); }, reject);
  });
}

function paletteFromObject(root) {
  const set = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    const c = o.geometry.getAttribute('color');
    if (c) {
      for (let i = 0; i < Math.min(c.count, 48); i += 4) {
        set.add((Math.round(c.getX(i) * 255) << 16) | (Math.round(c.getY(i) * 255) << 8) | Math.round(c.getZ(i) * 255));
      }
    } else if (o.material?.color) set.add(o.material.color.getHex());
  });
  return [...set].slice(0, 12);
}

function normalizeColorAttr(geo) {
  const c = geo.getAttribute('color');
  if (!c) return;
  if (c.itemSize === 4) {
    const n = c.count, rgb = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { rgb[i * 3] = c.getX(i); rgb[i * 3 + 1] = c.getY(i); rgb[i * 3 + 2] = c.getZ(i); }
    geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
  }
}

/** Merge all meshes into one BufferGeometry + keep a representative material list via groups. */
function extractMerged(gltf) {
  const meshes = [];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
  if (!meshes.length) throw new Error('no mesh in glb');

  // Fit height to ~1.18 game units
  const bb0 = new THREE.Box3().setFromObject(gltf.scene);
  const h = bb0.max.y - bb0.min.y;
  const s = h > 0.01 ? 1.05 / h : 1;
  const yOff = -bb0.min.y * s;

  const geos = [], mats = [];
  for (const m of meshes) {
    const g = m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    if (s !== 1) g.scale(s, s, s);
    if (yOff) g.translate(0, yOff, 0);
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    normalizeColorAttr(g);
    // Prefer vertex colours when present
    const mat = (m.material.clone ? m.material.clone() : m.material);
    if (mat) {
      // Vertex colours already carry albedo*AO — keep material tint white so they are not darkened twice
      const hasVC = !!g.getAttribute('color');
      mat.vertexColors = hasVC;
      if (hasVC && mat.color) mat.color.setRGB(1, 1, 1);
      mat.flatShading = false;
      mat.roughness = mat.roughness ?? 0.6;
      // 11.0 polish: the cap was .35 (everything read as paint); metals now reach .85, and Russia's gunmetal kit is forced to real metal
      mat.metalness = Math.min(mat.metalness ?? 0.1, METAL_CAP);
      const gm = gunmetal(mat.name);
      if (gm) { mat.metalness = gm[0]; mat.roughness = gm[1]; if (mat.color) mat.color.multiplyScalar(gm[2]); }
      mat.envMapIntensity = 1.2;
      mat.needsUpdate = true;
      sharedMats.add(mat);
    }
    geos.push(g);
    mats.push(mat || new THREE.MeshStandardMaterial({color: 0x888888, roughness: 0.6}));
  }

  let body;
  if (geos.length === 1) {
    body = geos[0];
    body.userData.mat = mats[0];
  } else {
    // Merge with groups so multi-material works on one Mesh
    body = mergeGeometriesWithGroups(geos, mats);
    body.userData.mats = [pieceMatRM()];
    mats.forEach(m => { if (m !== PIECE_MAT) { sharedMats.delete(m); m.dispose(); } });
  }
  body.computeBoundingSphere();
  body.computeBoundingBox();
  body.palette = paletteFromObject(gltf.scene);
  // Dispose temp geos if merged
  if (geos.length > 1) geos.forEach(g => g.dispose());
  return body;
}

// 10.40: one shared material for every multi-part Blender piece. Per-part roughness/metalness ride in a vertex
// attribute (rm), so a piece is one draw call (main + shadow) instead of one per material group (~11 per piece before).
let PIECE_MAT = null;
function pieceMatRM() {
  if (PIECE_MAT) return PIECE_MAT;
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.2});
  m.name = 'pieceRM';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm;\nvarying vec2 vRM;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM = rm;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRM;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
    patchFinish(sh);
  };
  m.customProgramCacheKey = () => 'pieceRM1' + FINISH_KEY;
  sharedMats.add(m);
  PIECE_MAT = m;
  return m;
}

function mergeGeometriesWithGroups(geos, mats) {
  // Manual merge preserving groups / materials
  let pos = [], nor = [], col = [], idx = [], rm = [];
  let base = 0, hasCol = geos.every(g => g.getAttribute('color'));
  for (let mi = 0; mi < geos.length; mi++) {
    const g = geos[mi];
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const c = g.getAttribute('color');
    const ix = g.index ? g.index.array : null;
    const v0 = base;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      rm.push((gunmetal(mats[mi]?.name)?.[1] ?? Math.min(1, mats[mi]?.roughness ?? .6)), (gunmetal(mats[mi]?.name)?.[0] ?? Math.min(METAL_CAP, mats[mi]?.metalness ?? .1)));
      if (n) nor.push(n.getX(i), n.getY(i), n.getZ(i));
      else nor.push(0, 1, 0);
      if (hasCol) {
        if (c) { const k = gunmetal(mats[mi]?.name)?.[2] ?? 1; col.push(Math.min(1, c.getX(i) * k), Math.min(1, c.getY(i) * k), Math.min(1, c.getZ(i) * k)); }
        else col.push(1, 1, 1);
      }
    }
    if (ix) {
      for (let i = 0; i < ix.length; i++) idx.push(ix[i] + v0);
    } else {
      for (let i = 0; i < p.count; i++) idx.push(v0 + i);
    }
    base += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (hasCol) out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.setAttribute('rm', new THREE.Float32BufferAttribute(rm, 2));
  out.setIndex(idx);
  return out;
}

export function blenderBytes() { return BLENDER_BYTES; }

export async function preloadBlenderPieces() {
  if (ready) return true;
  if (readyP) return readyP;
  readyP = (async () => {
    if (MeshoptDecoder.ready) await MeshoptDecoder.ready;
    const keys = Object.keys(BLENDER_GLB_B64);
    await Promise.all(keys.map(async k => {
      const gltf = await parseGlb(k);
      const body = extractMerged(gltf);
      const [nation, type] = k.split('_');
      geoCache[k] = {
        body,
        head: null,
        neck: BLENDER_NECK[k] || 0,
        flag: type === 'q' ? {x: 0.28, y: 1.12, z: 0.10} : null,
        blender: true,
        mats: body.userData.mats || (body.userData.mat ? [body.userData.mat] : null),
      };
    }));
    ready = true;
    return true;
  })().catch(e => {
    console.warn('blender pieces preload failed', e);
    readyP = null;
    ready = false;
    return false;
  });
  return readyP;
}

export function blenderReady() { return ready; }

function coreKey(side, type) {
  const s = CORE.has(side) ? side : (ALIAS[side] || 'us');
  return s + '_' + type;
}

export function pieceGeoBlender(side, type) {
  if (!ready) return null;
  return geoCache[coreKey(side, type)] || null;
}

export function blenderMaterial(owner, G) {
  // Prefer the baked multi-materials from the GLB
  if (G?.mats?.length) return G.mats.length === 1 ? G.mats[0] : G.mats;
  if (G?.body?.userData?.mat) return G.body.userData.mat;
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: false,
    roughness: 0.62,
    metalness: 0.06,
    envMapIntensity: 1.15,
  });
  sharedMats.add(m);
  return m;
}

export function makePieceGeo(side, type, useBlender) {
  if (useBlender && ready) {
    const g = pieceGeoBlender(side, type);
    if (g) return g;
  }
  return proceduralGeo(side, type);
}

export function disposeBlenderGeoCache() {
  for (const k of Object.keys(geoCache)) {
    geoCache[k].body?.dispose();
    geoCache[k].head?.dispose();
    delete geoCache[k];
  }
  for (const m of sharedMats) m.dispose?.();
  sharedMats.clear();
  for (const k of Object.keys(glbCache)) {
    glbCache[k]?.scene?.traverse(o => {
      if (o.isMesh) {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(m => m?.dispose?.());
      }
    });
    delete glbCache[k];
  }
  ready = false;
  readyP = null;
}

export function disposeAllPieceGeo() {
  disposeBlenderGeoCache();
  disposeProc();
}

export function makeInstanceLineup(side, type, count, useBlender) {
  const G = makePieceGeo(side, type, useBlender);
  const mat = useBlender && G.blender ? blenderMaterial('w', G) : new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.74, metalness: 0.04, envMapIntensity: 1.25,
  });
  const im = new THREE.InstancedMesh(G.body, Array.isArray(mat) ? mat[0] : mat, count);
  im.castShadow = im.receiveShadow = true;
  im.userData = {geo: G};
  return im;
}

export {proceduralGeo, U, SIDES};
