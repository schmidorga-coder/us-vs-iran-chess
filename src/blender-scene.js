// Blender 5.3 board kit + theme props + war-room (meshopt GLB, offline). Procedural fallback via SET.sceneArt.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {BLENDER_SCENE_GLB_B64, BLENDER_SCENE_BYTES} from './blender-scene-data.mjs';

const glbCache = Object.create(null);
const geoCache = Object.create(null);
const propCache = Object.create(null); // fam -> {name: Object3D template}
let ready = false, readyP = null, loader = null;
const owned = new Set();

// Theme id → prop family
export const THEME_PROP_FAM = {
  desert:'desert', savanna:'desert', canyon:'desert', oasis:'desert',
  arctic:'arctic', glacier:'arctic', tundranight:'arctic', steppe:'arctic',
  jungle:'jungle', rainforest:'jungle', bayou:'jungle', autumn:'jungle', highlands:'jungle',
  urban:'urban', factory:'urban', harbor:'urban', dam:'urban', ashfields:'lava',
  carrier:'naval', strait:'naval', atoll:'naval',
  moon:'space', mars:'space', asteroid:'space',
  volcano:'lava',
  nightops:'night',
  sakura:'sakura', bazaar:'sakura',
  cyber:'cyber', neonrain:'cyber',
  classic:'classic', palace:'classic', ruins:'classic',
  snowglobe:'snow',
  stratos:'space', skyisland:'jungle',
};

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
  const b64 = BLENDER_SCENE_GLB_B64[key];
  if (!b64) return Promise.reject(new Error('missing scene glb ' + key));
  return new Promise((resolve, reject) => {
    ensureLoader().parse(b64ToAb(b64), '', g => { glbCache[key] = g; resolve(g); }, reject);
  });
}
function normalizeColorAttr(geo) {
  const c = geo.getAttribute('color');
  if (!c) return;
  if (c.itemSize === 4) {
    const n = c.count, rgb = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { rgb[i*3]=c.getX(i); rgb[i*3+1]=c.getY(i); rgb[i*3+2]=c.getZ(i); }
    geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
  }
}
function extractGeo(gltf) {
  // Merge every primitive with its node transform applied (dequantises KHR_mesh_quantization), feet at y=0.
  gltf.scene.updateMatrixWorld(true);
  const parts = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) {
      const a = g.attributes[k];
      if (a.normalized || !(a.array instanceof Float32Array)) {
        const f = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c);
        g.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize));
      }
    }
    normalizeColorAttr(g);
    if (!g.getAttribute('color')) {
      const c = new Float32Array(g.attributes.position.count * 3).fill(1);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    if (g.index) g = g.toNonIndexed();
    parts.push(g);
  });
  if (!parts.length) throw new Error('no mesh');
  const g = parts.length > 1 ? mergeGeometries(parts, false) : parts[0];
  parts.forEach(x => x !== g && x.dispose());
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox.min.y, 0);
  g.computeBoundingBox();
  return g;
}
function whiteVCMat(opts={}) {
  const m = new THREE.MeshStandardMaterial({
    color: 0xffffff, vertexColors: true, roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.08, flatShading: false,
    envMapIntensity: opts.envMapIntensity ?? 1.1,
  });
  owned.add(m);
  return m;
}

export function sceneBytes() { return BLENDER_SCENE_BYTES; }
export function sceneReady() { return ready; }

export async function preloadBlenderScene() {
  if (ready) return true;
  if (readyP) return readyP;
  readyP = (async () => {
    try {
      if (MeshoptDecoder.ready) await MeshoptDecoder.ready;
      const keys = Object.keys(BLENDER_SCENE_GLB_B64 || {});
      await Promise.all(keys.map(k => parseGlb(k).catch(e => console.warn('scene glb', k, e))));
      // board geos
      for (const k of ['board_tile','board_frame','board_slab','board_corner']) {
        if (!glbCache[k]) continue;
        geoCache[k] = extractGeo(glbCache[k]);
      }
      // prop families: clone templates by mesh name
      for (const k of keys) {
        if (!k.startsWith('props_') || !glbCache[k]) continue;
        const fam = k.slice(6);
        const map = {};
        gltfCollectProps(glbCache[k], map);
        propCache[fam] = map;
      }
      ready = !!geoCache.board_tile;
      return ready;
    } catch (e) {
      console.warn('preloadBlenderScene', e);
      ready = false;
      return false;
    }
  })();
  return readyP;
}

function gltfCollectProps(gltf, map) {
  // Each top-level glTF node is one prop (Blender object name); multi-material meshes arrive as child primitives.
  gltf.scene.updateMatrixWorld(true);
  for (const node of gltf.scene.children) {
    const n = (node.name || 'prop').replace(/\.\d+$/, '');
    const g = node.clone(true);
    g.position.set(0, 0, 0);
    g.updateMatrixWorld(true);
    g.traverse(c => {
      if (!c.isMesh) return;
      c.geometry = c.geometry.clone();
      normalizeColorAttr(c.geometry);
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      const out = mats.map(mm => {
        const nm = mm.clone();
        nm.vertexColors = !!c.geometry.getAttribute('color');
        if (nm.vertexColors) nm.color.set(0xffffff);
        owned.add(nm);
        return nm;
      });
      c.material = out.length === 1 ? out[0] : out;
    });
    const bb = new THREE.Box3().setFromObject(g);
    const wrap = new THREE.Group();
    wrap.name = n;
    g.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    // normalise prop height to ~0.9 board units so every family reads at the same scale
    const h = Math.max(0.01, bb.max.y - bb.min.y);
    wrap.add(g);
    wrap.userData.fit = Math.min(1.0, 0.55 / h);
    map[n] = wrap;
  }
}

/** Build Blender board into grp. Returns boardVox-compatible handle or null. */
export function buildBlenderBoard(grp, TH, cross, rnd, validMask=null) {
  if (!ready || !geoCache.board_tile) return null;
  const n = cross ? 14 : 8, hn = n / 2 - 0.5;
  const TT = TH.tiles, [l0, l1] = TT.L, [d0, d1] = TT.D, GL = TT.glow;
  const tileGeo = geoCache.board_tile;
  // Fit tile to 1×1 board square (geo is ~0.96..1.0)
  const bb = tileGeo.boundingBox || (tileGeo.computeBoundingBox(), tileGeo.boundingBox);
  const sx = 0.98 / Math.max(0.01, bb.max.x - bb.min.x);
  const sz = 0.98 / Math.max(0.01, bb.max.z - bb.min.z);
  const sy = 0.14 / Math.max(0.01, bb.max.y - bb.min.y);

  const list = [], glw = [];
  for (let f = 0; f < n; f++) for (let r = 0; r < n; r++) {
    if (validMask && !validMask[r * 14 + f]) continue;
    const light = (f + r) % 2 === 1;
    const x = f - hn, z = hn - r;
    let c = light ? (rnd() < 0.3 ? l1 : l0) : (rnd() < 0.35 ? d1 : d0);
    // light accent noise
    if (TT.acc === 'desert' && light && rnd() < 0.25) c = 0xbca478;
    if (TT.acc === 'ice' && light && rnd() < 0.08) c = 0xa8d4ee;
    if (TT.acc === 'moss' && rnd() < 0.15) c = light ? 0x7a8f4a : 0x3e5a2a;
    if (TT.acc === 'neon' && light && rnd() < 0.05) glw.push([x, 0.02, z, GL || 0x20f0ff]);
    if (TT.acc === 'lava' && !light && rnd() < 0.4) glw.push([x, 0.02, z, GL || 0xff5a14]);
    if (TT.acc === 'grid' && rnd() < 0.12) glw.push([x, 0.02, z, light ? 0x1a6a8a : 0x0e3a50]);
    list.push([x, -0.13, z, c, 1]);
  }
  const mat = whiteVCMat({
    roughness: TH.id === 'classic' || TH.id === 'arctic' ? 0.45 : 0.78,
    metalness: TH.id === 'carrier' ? 0.2 : (TH.id === 'moon' || TH.id === 'mars' ? 0.15 : 0.06),
  });
  // 11.0 Materials 2.0: varnished squares. Glossy varnish in the middle of each square with a little per-square variation,
  // worn satin and a darker groove toward the bevelled edge, so the board reads as finished wood/stone instead of flat colour.
  {const c = bb.getCenter(new THREE.Vector3()), h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
   mat.onBeforeCompile = sh => {
    sh.uniforms.tC = {value: c}; sh.uniforms.tHx = {value: h};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 tC,tHx;varying vec3 vTL;varying float vTid;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTL=(position-tC)/max(tHx,vec3(1e-4));\n#ifdef USE_INSTANCING\nvTid=float(gl_InstanceID);\n#else\nvTid=0.;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTL;varying float vTid;')
      .replace('#include <normal_fragment_begin>', `float te=max(abs(vTL.x),abs(vTL.z)),tedge=smoothstep(.8,.98,te);
       float tr=fract(sin(vTid*91.7+3.1)*43758.5453);vec2 twq=floor(vTL.xz*7.);float twn=fract(sin(dot(twq,vec2(12.9898,78.233))+vTid*1.7)*43758.5453);
       float tvar=roughnessFactor*.5+.08*tr+twn*.12*smoothstep(.35,.9,te);
       roughnessFactor=clamp(mix(tvar,min(1.,roughnessFactor+.15),tedge),.06,1.);diffuseColor.rgb*=1.-.2*tedge;
       #include <normal_fragment_begin>`);
   };
   mat.customProgramCacheKey = () => 'tileVarnish1';}
  // Tint via instance color (multiply with white VC albedo)
  const im = new THREE.InstancedMesh(tileGeo, mat, list.length);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(sx, sy, sz), P = new THREE.Vector3(), C = new THREE.Color();
  list.forEach(([x, y, z, col], i) => {
    P.set(x, y, z);
    M.compose(P, Q, S);
    im.setMatrixAt(i, M);
    im.setColorAt(i, C.set(col).multiplyScalar(0.92 + rnd() * 0.12));
  });
  im.receiveShadow = im.castShadow = true;
  im.name = 'blenderBoardTiles';
  grp.add(im);
  const boardVox = { im, list, vs: 0.14, orig: im.instanceMatrix.array.slice(), blender: true };

  if (glw.length) {
    const gGeo = new THREE.BoxGeometry(0.9, 0.04, 0.9);
    const gi = new THREE.InstancedMesh(gGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), glw.length);
    owned.add(gi.material); owned.add(gGeo);
    glw.forEach(([x, y, z, h], i) => { M.makeTranslation(x, y, z); gi.setMatrixAt(i, M); gi.setColorAt(i, C.set(h)); });
    grp.add(gi);
    // expose for pulse
    im.userData.glowTiles = gi;
  }

  // slab
  if (geoCache.board_slab) {
    const slabMat = new THREE.MeshStandardMaterial({ color: TH.slab, roughness: 1, vertexColors: false });
    owned.add(slabMat);
    for (const [w, d] of cross ? [[14, 8], [8, 14]] : [[8, 8]]) {
      const slab = new THREE.Mesh(geoCache.board_slab, slabMat);
      const sbb = geoCache.board_slab.boundingBox || (geoCache.board_slab.computeBoundingBox(), geoCache.board_slab.boundingBox);
      slab.scale.set(w / (sbb.max.x - sbb.min.x), 1, d / (sbb.max.z - sbb.min.z));
      slab.position.y = -0.36;
      slab.receiveShadow = true;
      grp.add(slab);
    }
  }

  // frame: 4 sides
  if (geoCache.board_frame) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: TH.frame[0], roughness: TH.id === 'classic' ? 0.55 : 0.9,
      metalness: TH.id === 'moon' || TH.id === 'mars' ? 0.3 : 0.05,
      envMapIntensity: 1.2,
    });
    owned.add(frameMat);
    const glowT = ['cyber', 'nightops', 'volcano'].includes(TH.id);
    const accentMat = glowT
      ? new THREE.MeshBasicMaterial({ color: TH.frame[1], toneMapped: false })
      : new THREE.MeshStandardMaterial({ color: TH.frame[1], roughness: 0.45, metalness: 0.45 });
    owned.add(accentMat);
    const half = n / 2 + 0.9;
    const placements = [
      [0, half, 0], [0, -half, Math.PI], [half, 0, -Math.PI / 2], [-half, 0, Math.PI / 2],
    ];
    const fbb = geoCache.board_frame.boundingBox || (geoCache.board_frame.computeBoundingBox(), geoCache.board_frame.boundingBox);
    const flen = fbb.max.x - fbb.min.x;
    const scaleX = (n + 3.6) / flen;
    placements.forEach(([x, z, rot]) => {
      const fr = new THREE.Mesh(geoCache.board_frame, frameMat);
      fr.scale.set(scaleX, 1, 1);
      fr.position.set(x, -0.72, z);
      fr.rotation.y = rot;
      fr.receiveShadow = true;
      grp.add(fr);
    });
    // accent rails as thin boxes (theme colour)
    const W = n + 3.6, o = W / 2 - 0.09;
    for (const [w, d, x, z] of [[W, 0.18, 0, o], [W, 0.18, 0, -o], [0.18, W, o, 0], [0.18, W, -o, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), accentMat);
      b.position.set(x, 0.03, z);
      grp.add(b);
    }
  }

  // edge props
  placeThemeProps(grp, TH, cross, rnd);

  return boardVox;
}

function placeThemeProps(grp, TH, cross, rnd) {
  const fam = THEME_PROP_FAM[TH.id] || 'desert';
  const props = propCache[fam];
  if (!props || !Object.keys(props).length) return;
  const names = Object.keys(props);
  const E = cross ? 8.0 : 5.25;
  const spots = [
    [-2, -E], [E, 1.5], [-E, -2], [-E + 0.1, E - 0.1], [E - 0.1, E - 0.2],
    [E - 0.1, -E + 0.1], [-E + 0.1, -E + 0.2], [2.8, -E], [-E + 0.15, -E + 0.6],
  ];
  spots.forEach(([x, z], i) => {
    const n = names[i % names.length];
    const tmpl = props[n];
    if (!tmpl) return;
    const o = tmpl.clone(true);
    o.position.set(x, 0, z);
    o.rotation.y = rnd() * Math.PI * 2;
    const sc = (0.85 + rnd() * 0.35) * (tmpl.userData.fit || 1);
    o.scale.setScalar(sc);
    o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    grp.add(o);
  });
}

/** Build war-room static shell into a Group. Caller adds live screens/holo. */
export function buildBlenderWarRoom() {
  if (!ready || !glbCache.warroom) return null;
  const root = new THREE.Group();
  root.name = 'warroom-blender';
  const scene = glbCache.warroom.scene.clone(true);
  scene.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    normalizeColorAttr(o.geometry);
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const out = mats.map(m => {
        const nm = m.clone();
        if (o.geometry.getAttribute('color')) {
          nm.vertexColors = true;
          nm.color.set(0xffffff);
        }
        owned.add(nm);
        return nm;
      });
      o.material = out.length === 1 ? out[0] : out;
    }
  });
  // Blender +Y (back wall) exports as glTF -Z; the bunker was authored with its back wall at Blender -Y, so turn it to face the menu camera.
  scene.rotation.y = Math.PI;
  root.add(scene);
  return root;
}

export function disposeBlenderScene() {
  for (const k of Object.keys(geoCache)) {
    geoCache[k]?.dispose?.();
    delete geoCache[k];
  }
  for (const m of owned) m.dispose?.();
  owned.clear();
  for (const k of Object.keys(propCache)) delete propCache[k];
  ready = false;
  readyP = null;
}

export function blenderSceneDebug() {
  return {
    ready,
    bytes: BLENDER_SCENE_BYTES,
    geos: Object.keys(geoCache),
    props: Object.fromEntries(Object.entries(propCache).map(([k, v]) => [k, Object.keys(v)])),
    warroom: !!glbCache.warroom,
  };
}
