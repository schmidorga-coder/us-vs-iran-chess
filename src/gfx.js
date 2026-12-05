// Next-gen graphics pipeline: image-based PBR lighting, shadow quality, GTAO ambient occlusion, bloom,
// tone-mapping operators, depth of field, and quality presets (Ultra is tuned for an RX 5700 XT-class GPU at 1080p-1440p).
import * as THREE from 'three';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

// Each preset is a full set of graphics options. Picking a preset writes all of them; changing one by hand makes the preset 'custom'.
export const PRESETS={
 low:   {res:.8,shadows:true,shq:0,ibl:false,ao:false,bloom:false,dof:'off',tm:'aces',slowcam:false,aa:false,lens:false},
 med:   {res:1, shadows:true,shq:1,ibl:true, ao:false,bloom:true, dof:'off',tm:'aces',slowcam:true,aa:true,lens:false},
 high:  {res:1, shadows:true,shq:2,ibl:true, ao:true, bloom:true, dof:'cine',tm:'aces',slowcam:true,aa:true,lens:false},
 ultra: {res:1, shadows:true,shq:3,ibl:true, ao:true, bloom:true, dof:'cine',tm:'agx',slowcam:true,aa:true,lens:false},
 // M35 Visuals 2.0: everything in Ultra plus SMAA and the lens package (chromatic fringe, vignette, halation)
 epic:  {res:1, shadows:true,shq:3,ibl:true, ao:true, bloom:true, dof:'cine',tm:'agx',slowcam:true,aa:true,lens:true}};
export const GKEYS=Object.keys(PRESETS.low);
export const presetOf=S=>Object.keys(PRESETS).find(k=>GKEYS.every(g=>PRESETS[k][g]===S[g]))||'custom';
const SHQ=[{size:1024,radius:2},{size:2048,radius:4},{size:2048,radius:6},{size:4096,radius:7}];
const TM={aces:[THREE.ACESFilmicToneMapping,1],agx:[THREE.AgXToneMapping,1.1],neutral:[THREE.NeutralToneMapping,.92],filmic:[THREE.CineonToneMapping,.9]};

export function makeGfx({renderer,scene,camera,composer,sun,hemi}){
 // composer order: scene -> AO -> DoF -> bloom -> (game's colour grade + output, added by the caller after these)
 const rp=new RenderPass(scene,camera);composer.addPass(rp);
 const W=()=>innerWidth,H=()=>innerHeight;
 const ao=new GTAOPass(scene,camera,W(),H());ao.output=GTAOPass.OUTPUT.Default;ao.blendIntensity=.85;
 ao.updateGtaoMaterial({radius:.35,distanceExponent:1.4,thickness:1.2,scale:1,samples:12});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
 ao.enabled=false;composer.addPass(ao);
 const dof=new BokehPass(scene,camera,{focus:10,aperture:.0016,maxblur:.008});dof.enabled=false;composer.addPass(dof);
 const bloom=new UnrealBloomPass(new THREE.Vector2(W()/2,H()/2),.32,.55,.92);bloom.enabled=false;composer.addPass(bloom);
 const pm=new THREE.PMREMGenerator(renderer);const envTex=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();
 const st={S:null,dofOn:false,focus:10,hemi0:hemi.intensity};
 const api={ao,dof,bloom,rp,
  apply(S,{cine=false}={}){st.S=S;
   renderer.shadowMap.enabled=!!S.shadows;const q=SHQ[S.shq|0];
   if(sun.shadow.mapSize.x!==q.size){sun.shadow.mapSize.set(q.size,q.size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
   sun.shadow.radius=q.radius;sun.shadow.blurSamples=q.radius*2;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.needsUpdate=true;
   scene.environment=S.ibl?envTex:null;scene.environmentIntensity=.32;hemi.intensity=st.hemi0*(S.ibl?.72:1);
   ao.enabled=!!S.ao;bloom.enabled=!!S.bloom;
   const t=TM[S.tm]||TM.aces;renderer.toneMapping=t[0];
   api.cine(cine);},
  expMul:()=>((TM[st.S&&st.S.tm]||TM.aces)[1]),
  setHemiBase(v){st.hemi0=v;hemi.intensity=v*(st.S&&st.S.ibl?.72:1);},
  // DoF runs always, only during cinematic / capture shots, or never
  cine(on){st.dofOn=!!st.S&&(st.S.dof==='always'||st.S.dof==='cine'&&on);dof.enabled=st.dofOn;},
  focusAt(dist,dt=1){st.focus+=(dist-st.focus)*Math.min(1,dt*8);dof.uniforms.focus.value=st.focus;dof.uniforms.aperture.value=st.S&&st.S.dof==='always'?.0007:.0018;},
  setSize(w,h){ao.setSize(w,h);bloom.setSize(w/2,h/2);},
  state:()=>({ao:ao.enabled,bloom:bloom.enabled,dof:dof.enabled,ibl:!!scene.environment,tm:renderer.toneMapping,shadow:sun.shadow.mapSize.x,radius:sun.shadow.radius,focus:st.focus,passes:composer.passes.map(p=>(p===rp?'render':p===ao?'ao':p===dof?'dof':p===bloom?'bloom':p.tag||'?')+(p.enabled?'':'(off)'))})};
 return api;}
