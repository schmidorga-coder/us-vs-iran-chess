// Next-gen graphics pipeline: image-based PBR lighting, shadow quality, GTAO ambient occlusion, bloom,
// tone-mapping operators, depth of field, and quality presets (Ultra is tuned for an RX 5700 XT-class GPU at 1080p-1440p).
import * as THREE from 'three';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {Pass,FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

// Each preset is a full set of graphics options. Picking a preset writes all of them; changing one by hand makes the preset 'custom'.
export const PRESETS={
 low:   {res:.8,shadows:true,shq:0,ibl:false,ao:false,bloom:false,dof:'off',tm:'aces',slowcam:false,aa:false,lens:false},
 med:   {res:1, shadows:true,shq:1,ibl:true, ao:false,bloom:true, dof:'off',tm:'aces',slowcam:true,aa:true,lens:false},
 high:  {res:1, shadows:true,shq:2,ibl:true, ao:true, bloom:true, dof:'cine',tm:'aces',slowcam:true,aa:true,lens:false},
 ultra: {res:1, shadows:true,shq:3,ibl:true, ao:true, bloom:true, dof:'cine',tm:'agx',slowcam:true,aa:true,lens:false},
 // M35 Visuals 2.0: everything in Ultra plus SMAA and the lens package (chromatic fringe, vignette, halation)
 epic:  {res:1, shadows:true,shq:3,ibl:true, ao:true, bloom:true, dof:'cine',tm:'agx',slowcam:true,aa:true,lens:true},
 // 11.0 Settings 2.0: Epic with always-on depth of field and filmic tone mapping, made for watching and screenshots
 cine:  {res:1, shadows:true,shq:3,ibl:true, ao:true, bloom:true, dof:'always',tm:'filmic',slowcam:true,aa:true,lens:true}};
export const GKEYS=Object.keys(PRESETS.low);
export const presetOf=S=>Object.keys(PRESETS).find(k=>GKEYS.every(g=>PRESETS[k][g]===S[g]))||'custom';
const SHQ=[{size:1024,radius:2,bias:-.0007,nb:.04},{size:2048,radius:4,bias:-.0005,nb:.03},{size:2048,radius:6,bias:-.00045,nb:.026},{size:4096,radius:7,bias:-.0003,nb:.018}];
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
 // 11.0 Post 2.0 — sun rays (Epic): screen-space radial blur of the brightest HDR pixels toward the projected sun
 const rays=new ShaderPass({uniforms:{tDiffuse:{value:null},sun:{value:new THREE.Vector2(.5,.8)},amt:{value:0},dens:{value:.9},thr:{value:.72}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 sun;uniform float amt,dens,thr;varying vec2 vUv;
   void main(){vec4 c=texture2D(tDiffuse,vUv);if(amt<=0.){gl_FragColor=c;return;}vec2 d=(vUv-sun)*dens/24.;vec2 p=vUv;float il=1.;vec3 acc=vec3(0.);
    for(int i=0;i<24;i++){p-=d;vec3 s=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;float l=max(dot(s,vec3(.2126,.7152,.0722))-thr,0.);acc+=s*min(l*3.,4.)*il;il*=.95;}
    c.rgb+=acc*(amt/7.)*vec3(1.,.93,.8);gl_FragColor=c;}`});
 rays.enabled=false;rays.tag='rays';composer.addPass(rays);
 // 11.0 Post 2.0 — eye adaptation (High+): average scene luminance in a 1x1 target, eased over time, sets an exposure gain
 class AdaptPass extends Pass{constructor(){super();const o={type:THREE.HalfFloatType,depthBuffer:false};this.a=new THREE.WebGLRenderTarget(1,1,o);this.b=new THREE.WebGLRenderTarget(1,1,o);this.rate=0;this.first=true;
   this.lum=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},prev:{value:null},k:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse,prev;uniform float k;varying vec2 vUv;void main(){float s=0.;for(int y=0;y<6;y++)for(int x=0;x<8;x++){vec2 q=vec2((float(x)+.5)/8.,(float(y)+.5)/6.);
     float w=1.-.5*length(q-.5);s+=log(max(dot(texture2D(tDiffuse,q).rgb,vec3(.2126,.7152,.0722)),1e-3))*w;}float L=exp(s/(48.*.83));float P=texture2D(prev,vec2(.5)).r;gl_FragColor=vec4(mix(P,L,k),0.,0.,1.);}`});
   this.apply=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},lum:{value:null},key:{value:.2},lo:{value:.78},hi:{value:1.3}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse,lum;uniform float key,lo,hi;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float L=texture2D(lum,vec2(.5)).r;c.rgb*=clamp(key/max(L,1e-3),lo,hi);gl_FragColor=c;}`});
   this.q=new FullScreenQuad(this.lum);this.dt=1/60;this.gain=1;}
  render(r,wb,rb){this.lum.uniforms.tDiffuse.value=rb.texture;this.lum.uniforms.prev.value=this.a.texture;this.lum.uniforms.k.value=this.first?1:1-Math.exp(-this.dt*1.6);this.first=false;
   this.q.material=this.lum;r.setRenderTarget(this.b);this.q.render(r);const t=this.a;this.a=this.b;this.b=t;
   this.apply.uniforms.tDiffuse.value=rb.texture;this.apply.uniforms.lum.value=this.a.texture;this.q.material=this.apply;r.setRenderTarget(this.renderToScreen?null:wb);this.q.render(r);}
  dispose(){this.a.dispose();this.b.dispose();this.lum.dispose();this.apply.dispose();this.q.dispose();}}
 const adapt=new AdaptPass();adapt.enabled=false;adapt.tag='adapt';composer.addPass(adapt);
 const WARM=[[1,.97,.94],[1,.94,.88],[1,.9,.8],[1,.86,.74],[1,.82,.68]],_sv=new THREE.Vector3();
 const pm=new THREE.PMREMGenerator(renderer);const envTex=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();
 const st={S:null,dofOn:false,focus:10,hemi0:hemi.intensity,env:null,envId:'room',envI:.32,bloomT:null,key:.2};
 // 11.0 Lighting 2.0: bake an environment map from the theme's own sky (gradient, sun disc, ground bounce) so reflections and
 // ambient light carry each battlefield's colours instead of the same neutral studio. One PMREM bake per theme switch (~1 frame).
 const envScene=new THREE.Scene();
 const envSky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
  uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},g:{value:new THREE.Color()},k:{value:1}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 a,b,c,g;uniform float k;varying vec3 p;void main(){vec3 d=normalize(p);float y=d.y;
   vec3 col=y>0.?mix(b,a,pow(clamp(y*1.6,0.,1.),.7)):mix(c,g,clamp(-y*3.,0.,1.));col=mix(col,c,smoothstep(.15,0.,abs(y))*.5);
   col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.5);col=max(col*k,vec3(.16));gl_FragColor=vec4(col,1.);}`}));
 envScene.add(envSky);
 const envSun=new THREE.Mesh(new THREE.SphereGeometry(4,16,8),new THREE.MeshBasicMaterial({color:0xffffff}));envScene.add(envSun);
 const lin=h=>new THREE.Color(h);
 function themeEnv(T,sunPos){if(!T||!T.sky)return;
  const u=envSky.material.uniforms;u.a.value.copy(lin(T.sky[0]));u.b.value.copy(lin(T.sky[1]));u.c.value.copy(lin(T.sky[2]));
  u.g.value.copy(lin(T.hemi?T.hemi[1]:0x404040)).multiplyScalar(.8);
  // dark skies (night, space) still need some fill so pieces never go black; bright skies are toned down so they do not wash out
  const L=x=>.2126*x.r+.7152*x.g+.0722*x.b,avg=(L(u.a.value)+L(u.b.value)+L(u.c.value))/3;u.k.value=Math.min(1.25,Math.max(.75,.3/Math.max(avg,.02)));
  envSun.material.color.set(T.sun?T.sun[0]:0xffffff).multiplyScalar(6);envSun.position.copy(sunPos||new THREE.Vector3(5,10,5)).normalize().multiplyScalar(40);
  const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromScene(envScene,.02);pm.dispose();
  if(st.env)st.env.dispose();st.env=rt;st.envId='sky:'+(T.id||'?');st.envI=.42;
  if(st.S&&st.S.ibl){scene.environment=rt.texture;scene.environmentIntensity=st.envI;}
  // glow threshold per theme: bright daylight boards only bloom real highlights, dark boards (night, space, lava, neon) glow more
  const bl=T.bloom||[Math.min(.95,Math.max(.78,.76+avg*.5)),Math.min(.46,Math.max(.22,.44-avg*.45))];st.bloomT=bl;bloom.threshold=bl[0];bloom.strength=bl[1];
  st.key=Math.min(.24,Math.max(.14,.12+avg*.25));adapt.apply.uniforms.key.value=st.key;adapt.first=true;}
 const api={ao,dof,bloom,rp,rays,adapt,themeEnv,
  apply(S,{cine=false}={}){st.S=S;
   renderer.shadowMap.enabled=!!S.shadows;const q=SHQ[S.shq|0];
   if(sun.shadow.mapSize.x!==q.size){sun.shadow.mapSize.set(q.size,q.size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
   sun.shadow.radius=q.radius;sun.shadow.bias=q.bias;sun.shadow.normalBias=q.nb;sun.shadow.blurSamples=q.radius*2;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.needsUpdate=true;
   scene.environment=S.ibl?(st.env?st.env.texture:envTex):null;scene.environmentIntensity=st.env?st.envI:.32;hemi.intensity=st.hemi0*(S.ibl?.72:1);
   ao.enabled=!!S.ao;bloom.enabled=!!S.bloom;
   rays.enabled=!!S.lens;adapt.enabled=!!S.ao;if(adapt.enabled)adapt.first=true;
   {const tc=bloom.compositeMaterial&&bloom.compositeMaterial.uniforms.bloomTintColors;if(tc)tc.value.forEach((v,i)=>v.set(...(S.lens?WARM[i]:[1,1,1])));}
   const t=TM[S.tm]||TM.aces;renderer.toneMapping=t[0];
   api.cine(cine);},
  tick(dt){adapt.dt=Math.min(.25,Math.max(.001,dt||1/60));if(rays.enabled){_sv.copy(sun.position).normalize().multiplyScalar(170);_sv.y=Math.max(_sv.y*.35,14);_sv.project(camera);
    const off=Math.max(Math.abs(_sv.x),Math.abs(_sv.y)),front=_sv.z<1;rays.uniforms.sun.value.set(_sv.x*.5+.5,_sv.y*.5+.5);rays.uniforms.amt.value=front?.55*Math.max(0,Math.min(1,(1.8-off)/.9)):0;}},
  exposureGain:()=>adapt.enabled?adapt.gain:1,
  expMul:()=>((TM[st.S&&st.S.tm]||TM.aces)[1]),
  setHemiBase(v){st.hemi0=v;hemi.intensity=v*(st.S&&st.S.ibl?.72:1);},
  // DoF runs always, only during cinematic / capture shots, or never
  cine(on){st.dofOn=!!st.S&&(st.S.dof==='always'||st.S.dof==='cine'&&on);dof.enabled=st.dofOn;},
  focusAt(dist,dt=1){st.focus+=(dist-st.focus)*Math.min(1,dt*8);dof.uniforms.focus.value=st.focus;dof.uniforms.aperture.value=st.S&&st.S.dof==='always'?.0007:.0018;},
  setSize(w,h){ao.setSize(w,h);bloom.setSize(w/2,h/2);},
  state:()=>({ao:ao.enabled,bloom:bloom.enabled,dof:dof.enabled,ibl:!!scene.environment,env:scene.environment?(st.env&&scene.environment===st.env.texture?st.envId:'room'):'off',tm:renderer.toneMapping,shadow:sun.shadow.mapSize.x,radius:sun.shadow.radius,bias:sun.shadow.bias,nb:sun.shadow.normalBias,focus:st.focus,bloomT:bloom.threshold,bloomS:bloom.strength,rays:+rays.uniforms.amt.value.toFixed(3),key:st.key,passes:composer.passes.map(p=>(p===rp?'render':p===ao?'ao':p===dof?'dof':p===bloom?'bloom':p.tag||'?')+(p.enabled?'':'(off)'))})};
 return api;}
