addEventListener('keydown',e=>{if(window.__foKey)window.__foKey(e);},true);addEventListener('keydown',e=>{if(window.__kbCap)window.__kbCap(e);},true); // 11.0 key rebinding capture runs before every other key handler // 10.27 face-off swallows its skip key before any game shortcut
import {patchFinish,FINISH_KEY} from './finish.mjs';
import * as THREE from 'three';
import * as RES from './resilience.mjs';RES.install();
import * as CS from './cutscenes.js';
import CUTV from './cut-voice.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';import {UnrealBloomPass as HQBloom} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {SMAAPass} from 'three/examples/jsm/postprocessing/SMAAPass.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {Chess} from 'chess.js';
import {OPS} from './campaign.js';
import CHANGELOG from './changelog.js';
import SFSRC from './sf.asm.txt';
import FOURSRC from './fourworker.gen.txt';
import * as F4 from './four2.js';
import * as RP from './replay.js';import * as WS from './wxsim.mjs';import * as CK from './clock.mjs';import * as OP from './openings.mjs';import * as DR from './director.mjs';import * as CP from './campath.mjs';
import {THEMES,themeById,buildWorld,WORLD_ART} from './themes.js';
import {preloadBlenderWorld,worldReady,worldGeo,worldBytes,worldKinds,ensureWorld,worldMissing,prefetchWorld,worldDecoded} from './blender-world.js';
import {Vox,U,pieceGeo,makeFlagTex} from './models.js';
import {preloadBlenderPieces,blenderReady,makePieceGeo,blenderMaterial,disposeAllPieceGeo,makeInstanceLineup,blenderBytes} from './blender-pieces.js';
import {preloadBlenderCmd,cmdArtReady,officerFor,cmdArtBytes} from './blender-cmd.js';
import {CMD_ART,bakeAll as bakePortraitsAll} from './commanders.js';
import {preloadBlenderScene,sceneReady,buildBlenderBoard,buildBlenderWarRoom,disposeBlenderScene,sceneBytes,blenderSceneDebug} from './blender-scene.js';
import {Commanders,portrait,portraitFrames,FACS,cmdGeo} from './commanders.js';
import {makeAudio} from './audio.js';
import {WarChess,bestSpecial} from './warchess.mjs';
import {initStory} from './storyui.js';import {initRanked} from './rankedui.js';import {initFronts} from './frontsui.js';import {initEditor} from './editorui.js';
import {initWar} from './warui.js';
import {initWorld} from './worldui.js';import {initTheatre} from './theatreui.js';
import {makeGfx,PRESETS,GKEYS,presetOf} from './gfx.js';
import {makeWeather,WX as WXO,TOD as TODO} from './weather.js';
import * as PG from './progress.js';import * as CPATH from './paths.mjs';import * as HQM from './hq.mjs';
import * as DY from './daily.js';
import PUZZLES from './puzzles.js';
import * as CO from './coach.js';
import COVOICE from './coach-voice.js';
import * as ACH from './achievements.mjs';
import * as PF from './platform.mjs';
import * as I18N from './i18n.mjs';
import * as UPD from './updater.mjs';
import {COOP_OPS,seatFor as coopSeat,progress as coopProg,record as coopRec} from './coop.mjs';
import {Chess as ChessBase} from 'chess.js';
import * as PER from './persona.mjs';import TPACK from './tactics-pack.mjs';import * as TP from './tacpack.mjs';import * as MDK from './mdeck.mjs';import * as VC from './vchess.mjs';import * as HUM from './human.mjs';import * as ADP from './adapt.mjs';import * as AB from './analysis.mjs';import * as MG from './classics.mjs';import * as VIS from './vision.mjs';import * as MEM from './memory.mjs';import * as ACAD from './academy.mjs';import * as OLB from './openlab.mjs';import * as ORD from './orders.mjs';import * as GA from './gauntlet.mjs';import * as VR from './variants.mjs';import * as RUSH from './rush.mjs';import * as TECH from './tech.mjs';import * as TAC from './tactics.mjs';
// first launch: pick a graphics preset from the GPU (software renderers -> Low, integrated -> Medium, RX 5700 XT class and up -> Ultra)
function gpuPreset(gl){try{const x=gl.getExtension('WEBGL_debug_renderer_info');const r=(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))+'';
 if(/swiftshader|llvmpipe|software|basic render/i.test(r))return['low',r];if(/intel|uhd|iris|mali|adreno|apple m1|vega \d+ graphics|radeon\(tm\) graphics/i.test(r))return['med',r];
 if(/rx ?(5[6-9]|6[0-9]|7[0-9]|9[0-9])\d\d|rtx ?[2-9]\d|radeon pro|arc a7/i.test(r))return['ultra',r];return['high',r];}catch(e){return['high','?'];}}
const flagMats={};
const SETDEF0={aiStyle:'auto',adaptAI:false,theme:'desert',q:'med',speed:1,coords:true,sound:true,cine:false,grain:true,bars:true,lvl:1,pk:null,cmd:true,carry:true,talk:true,self:'hands',vol:.8,music:.7,sfx:1,voice:.7,ui:1,shadows:true,res:1,fov:38,orbit:1,cineDef:false,wx:'auto',tod:'theme',rumble:true,padpr:'auto',deck:'auto',cuts:true,flash:'full',tc:'off',battle:false,abil:false,lang:(navigator.language||'en').toLowerCase().startsWith('de')?'de':'en',cloud:true,gfx:'high',pieceArt:'blender',sceneArt:'blender',cmdArt:'blender',worldArt:'blender',hqArt:'blender',...PRESETS.high};const SETUSR0=(()=>{try{return JSON.parse(localStorage.getItem('vcs.settings')||'{}')||{}}catch(e){return{}}})();const SET=Object.assign({},SETDEF0,SETUSR0);
let CMD=null,slamT=-9;
const saveSet=()=>{try{localStorage.setItem('vcs.settings',JSON.stringify(SET));}catch(e){}};
let coordMeshes=[];
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=mulberry(7);

// ---------- renderer ----------
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let dprMul=1;const DPR=()=>Math.max(document.body&&document.body.classList.contains('inmenu')?1:.3,Math.min(devicePixelRatio||1,1.75)*dprMul*(SET.res||1));renderer.setPixelRatio(DPR());renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
document.body.appendChild(renderer.domElement);
const GPU=gpuPreset(renderer.getContext());if(!SET.gfxAuto){SET.gfxAuto=GPU[0];Object.assign(SET,PRESETS[GPU[0]],{gfx:GPU[0]});try{localStorage.setItem('vcs.settings',JSON.stringify(SET));}catch(e){}}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a2a2c);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.05,420);camera.filmOffset=4.2;camera.zoom=.94;camera.updateProjectionMatrix();
const hemi=new THREE.HemisphereLight(0xe4e8ee,0x40382c,1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff3e0,1.7);sun.position.set(5,12,6);const rimL=new THREE.DirectionalLight(0x9fc4ff,1.35);rimL.position.set(-6,5,-9);scene.add(rimL);window.__rim=rimL;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:7.5,bottom:-7.5,near:1,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.shadow.radius=4;scene.add(sun);
const boom=new THREE.PointLight(0xffa860,0,7,1.6);scene.add(boom);

const composer=new EffectComposer(renderer);const GFX=makeGfx({renderer,scene,camera,composer,sun,hemi});window.__gfx=GFX;const WXR=makeWeather({scene,sun,hemi,renderer});WXR.flashMode(SET.flash);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},sat:{value:.74},grain:{value:.035},bars:{value:.055},time:{value:0},aspect:{value:1},nvg:{value:0},lens:{value:0},dram:{value:0},vred:{value:0},ab:{value:0},fl:{value:0},lb:{value:0},pool:{value:0},pc:{value:new THREE.Vector2(.5,.5)},pr:{value:new THREE.Vector2(.4,.4)},tS:{value:new THREE.Vector3()},tH:{value:new THREE.Vector3()},tk:{value:0},cl:{value:0},px:{value:new THREE.Vector2(1/innerWidth,1/innerHeight)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float sat,grain,bars,time,nvg,lens,aspect,dram,vred,ab,fl,lb,pool,tk,cl;uniform vec2 pc,pr,px;uniform vec3 tS,tH;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec4 c=texture2D(tDiffuse,vUv);if(ab>0.){vec2 q=vUv-.5;vec2 o=q*(.018*ab);c.r=texture2D(tDiffuse,vUv+o).r;c.b=texture2D(tDiffuse,vUv-o).b;}if(cl>0.){vec3 bl=(texture2D(tDiffuse,vUv+vec2(px.x,0.)*1.5).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)*1.5).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)*1.5).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)*1.5).rgb)*.25;c.rgb=max(c.rgb+(c.rgb-bl)*cl,0.);}c.rgb=.18*pow(max(c.rgb,vec3(0.))/.18,vec3(1.08+.5*dram));
 if(lens>0.){vec2 q=vUv-.5;float r2=dot(q,q);vec2 o=q*r2*.012*lens;c.r=texture2D(tDiffuse,vUv+o).r;c.b=texture2D(tDiffuse,vUv-o).b;
  vec3 hb=vec3(0.);for(int i=0;i<6;i++){float a=float(i)*1.047;hb+=max(texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*.004).rgb-.8,0.);}c.rgb+=hb*vec3(1.,.45,.25)*.12*lens;
  c.rgb*=mix(1.,smoothstep(.95,.18,r2*1.6),.55*lens);}
 float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,sat)*vec3(1.,.985,.95);
 if(nvg>0.){float L=dot(c.rgb,vec3(.3,.59,.11));L=pow(L,.7)*1.5;float sc=.85+.15*sin(vUv.y*900.);vec2 q=vUv-.5;float vg=1.-dot(q,q)*1.8;c.rgb=mix(c.rgb,vec3(.25,1.,.35)*L*sc*vg,nvg);}
 if(pool>0.){vec2 q=(vUv-pc)/pr;float d=length(q);float f=1.-smoothstep(.95,1.85,d);c.rgb*=mix(vec3(1.),mix(vec3(.34,.33,.32),vec3(1.),f),pool);c.rgb*=1.+.07*pool*(1.-smoothstep(0.,1.,d));}
 if(tk>0.){float L=clamp(dot(c.rgb,vec3(.2126,.7152,.0722)),0.,1.);c.rgb=max(c.rgb*(1.+(tS*(1.-L)*(1.-L)+tH*L*L)*tk*3.),0.);}
 if(cl>0.){c.rgb=max(c.rgb-.018*cl,0.)*(1.+.03*cl);}c.rgb+=(h(vUv*vec2(1733.,977.)+fract(time*7.13))-.5)*grain*(0.6+l)*(1.-.75*cl);
 if(dram>0.){float L=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(c.rgb,vec3(L)*vec3(1.06,.98,.9),.55*dram);}
 if(vred>0.){vec2 q=vUv-.5;q.x*=1.25;float v=smoothstep(.06,.36,dot(q,q));c.rgb=mix(c.rgb,c.rgb*vec3(.5,.1,.08)+vec3(.16,0.,0.),v*vred);}
 c.rgb+=vec3(1.,.93,.82)*fl;float B=max(bars,lb);if(vUv.y<B||vUv.y>1.-B)c.rgb=vec3(0.);gl_FragColor=c;}`});
grade.tag='grade';composer.addPass(grade);{const o=new OutputPass();o.tag='output';composer.addPass(o);}
const smaa=new SMAAPass();smaa.tag='smaa';smaa.enabled=false;composer.addPass(smaa);

// ---------- voxel builder ----------
const VMAT=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74,metalness:.04,envMapIntensity:1.25});VMAT.onBeforeCompile=sh=>patchFinish(sh);VMAT.customProgramCacheKey=()=>'vmat'+FINISH_KEY;

// ---------- board & props ----------
const sqPos=sq=>new THREE.Vector3(sq.charCodeAt(0)-97-3.5,0,3.5-(+sq[1]-1));
let boardGrp=null,glowTiles=null,world=null,TH=themeById(SET.theme==='random'?THEMES[Math.random()*THEMES.length|0].id:SET.theme);
function applyTheme(id,save=true){if(id==='random'){const pool=THEMES.filter(t=>t.id!==TH.id&&!PG.themeLocked(t.id));id=pool[Math.random()*pool.length|0].id;}TH=themeById(id);
 if(world)world.dispose();world=buildWorld(TH,MODE==='team',SET.q);scene.add(world.grp);if(worldMissing().length){const id=TH.id;ensureWorld().then(n=>{if(n&&TH.id===id&&WORLD_ART.on)try{applyTheme(id,false);}catch(e){console.warn(e);}});}
 hemi.color.set(TH.hemi[0]);hemi.groundColor.set(TH.hemi[1]);GFX.setHemiBase(TH.hemi[2]);sun.color.set(TH.sun[0]);sun.intensity=TH.sun[1];
 const sp=new THREE.Vector3(...TH.sun[2]).normalize().multiplyScalar(15);sp.y=Math.max(sp.y,8);sun.position.copy(sp);try{GFX.themeEnv(TH,sp);}catch(e){console.warn(e);}rimL.color.set(TH.sky[1]).lerp(new THREE.Color(0xffffff),.55);rimL.intensity=1.15;
 scene.fog=new THREE.Fog(TH.fog[0],Math.max(27,TH.fog[1]),Math.max(TH.fog[2],70));scene.background=new THREE.Color(TH.fog[0]);
 renderer.toneMappingExposure=1.0*TH.exp*GFX.expMul();grade.uniforms.sat.value=.92*TH.sat;if(TH.id!=='nightops')grade.uniforms.nvg.value=0;debris.o.g=9.8*(TH.grav||1);WXR.apply(liveWx(WCUR&&WOV?WOV.wx:SET.wx),WCUR&&WOV?WOV.tod:SET.tod,TH.id,SET.gfx);if(typeof cmdSetup==='function')cmdSetup();
 buildBoard(MODE==='team');if(save){SET.theme=id;try{localStorage.setItem('vcs.settings',JSON.stringify(SET));}catch(e){}}
 document.querySelectorAll('[data-th]').forEach(b=>b.classList.toggle('on',b.dataset.th===id));const bt=document.getElementById('bthm');if(bt)bt.textContent='THEME · '+TH.name.toUpperCase();
 window.__theme=TH.id;}
function themeFx(pos,big){const F=TH.fx,g=TH.grav||1;for(let i=0;i<(big?26:14);i++){const a=rnd()*6.28,sp=.8+rnd()*2.2;debris.emit(pos.x,.2+rnd()*.5,pos.z,Math.cos(a)*sp,(2+rnd()*3)*Math.sqrt(g),Math.sin(a)*sp,.04+rnd()*.05,F.deb,1.6+rnd());}
 for(let i=0;i<10;i++)smoke.emit(pos.x+(rnd()-.5),.2,pos.z+(rnd()-.5),(rnd()-.5)*1.2,.3+rnd()*.5*(1/g**.3),(rnd()-.5)*1.2,.2+rnd()*.2,F.smoke,1.8+rnd());
 if(TH.tiles.glow||TH.id==='nightops')for(let i=0;i<20;i++){const a=rnd()*6.28,sp=2+rnd()*4;sparks.emit(pos.x,.4,pos.z,Math.cos(a)*sp,1+rnd()*3,Math.sin(a)*sp,.05,TH.tiles.glow||0x9ad8ff,.6+rnd()*.4);}
 sfxTheme(F.sfx);}
function sfxTheme(k){if(!AC||!k)return;const t=AC.currentTime,g=AC.createGain();g.connect(sfxBus);
 if(k==='ice'||k==='chime'){[1,1.5,2.01].forEach((m,i)=>{const o=AC.createOscillator(),gg=AC.createGain();o.type='sine';o.frequency.value=(k==='ice'?1650:880)*m;gg.gain.setValueAtTime(.08/(i+1),t+i*.03);gg.gain.exponentialRampToValueAtTime(.0005,t+.9);o.connect(gg);gg.connect(g);o.start(t+i*.03);o.stop(t+1);});}
 else if(k==='zap'){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(1800,t);o.frequency.exponentialRampToValueAtTime(90,t+.35);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);o.start(t);o.stop(t+.42);}
 else if(k==='hiss'){const n=noise(1.2),f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=3000;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+1.1);n.connect(f);f.connect(g);n.start(t);}
 else if(k==='crunch'||k==='clack'){const n=noise(.3),f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=k==='clack'?2400:700;f.Q.value=2;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);n.connect(f);f.connect(g);n.start(t);}
 else g.disconnect();}
let _pbrT=null;function pbrTex(){if(_pbrT)return _pbrT;const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const gr=Math.sin(y*.21+Math.sin(x*.035)*3.2)*.5+.5,v=150+gr*55+(r()-.5)*60,i=(y*N+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=Math.max(0,Math.min(255,v));im.data[i+3]=255;}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return _pbrT=t;}
function buildBoard(cross){if(boardGrp){scene.remove(boardGrp);boardGrp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}});}coordMeshes=[];const grp=boardGrp=new THREE.Group();scene.add(grp);
 const sh=cross?10.5:7.5;Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh});sun.shadow.camera.updateProjectionMatrix();
 // 10.35: Blender board kit (bevelled tiles + frame + theme props); procedural fallback
 if(useBlenderScene()){const bv=buildBlenderBoard(grp,TH,!!cross,rnd,cross&&typeof F4!=='undefined'?F4.VALID:null);if(bv){boardVox=bv;glowTiles=bv.im.userData.glowTiles||null;
  // coord labels + return early after labels/props already in blender path — still add labels
  const n=cross?14:8;const label=(txt,x,z)=>{const cv=document.createElement('canvas');cv.width=cv.height=24;const g=cv.getContext('2d',{willReadFrequently:true});g.font='bold 19px monospace';g.textAlign='center';g.textBaseline='middle';
   g.lineWidth=5;g.strokeStyle='#000';g.lineJoin='round';g.strokeText(txt,12,13);g.fillStyle='#fff';g.fillText(txt,12,13);
   const d=g.getImageData(0,0,24,24);for(let i=0;i<d.data.length;i+=4){const al=d.data[i+3];d.data[i+3]=al>90?255:0;if(d.data[i]<120){d.data[i]=d.data[i+1]=d.data[i+2]=10;d.data[i+3]=al>90?210:0;}}g.putImageData(d,0,0);
   const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
   const p=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:t,transparent:true,color:TH.lab,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(x,.12,z);p.renderOrder=4;p.visible=SET.coords;p.userData.lab=txt;coordMeshes.push(p);grp.add(p);};
  if(!cross)for(let i=0;i<8;i++){const L='ABCDEFGH'[i];label(L,i-3.5,4.42);label(L,i-3.5,-4.42);label(''+(i+1),-4.42,3.5-i);label(''+(i+1),4.42,3.5-i);}return;}}
{const vs=.125,list=[],glw=[];const n=cross?14:8,hn=n/2-.5;const TT=TH.tiles,acc=TT.acc,[l0,l1]=TT.L,[d0,d1]=TT.D,GL=TT.glow;
 for(let f=0;f<n;f++)for(let r=0;r<n;r++){if(cross&&!F4.VALID[r*14+f])continue;const light=(f+r)%2==1,xmark=light&&rnd()<.45;
  const ck=rnd()*8|0,cdir=rnd()<.5,crat=rnd()<.22,cx0=1+rnd()*5,cz0=1+rnd()*5,lava=!light&&rnd()<.55;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=f-hn+(i-3.5)*vs,z=hn-r+(j-3.5)*vs;let c,h=0,hc=0,g=0;
   const edge=i===0||j===0||i===7||j===7,gx=f*8+i,gz=r*8+j;
   if(acc==='desert'){if(light){c=rnd()<.25?0xbca478:0xcbb48a;if(xmark&&i>=2&&i<=5&&(i==j||i==7-j))c=0xab946c;if(rnd()<.035){c=0x6d8a40;h=1;hc=0x7a9848;}}
    else{c=rnd()<.62?(rnd()<.5?0x5d7a3a:0x4f6c30):(rnd()<.5?0x6b5233:0x5a4429);if(c==0x5d7a3a&&rnd()<.05){h=1;hc=0x6a8a42;}}}
   else{c=light?(rnd()<.3?l1:l0):(rnd()<.35?d1:d0);
    switch(acc){
    case 'ice':if(light&&(cdir?i:j)===ck)c=0xa8d4ee;if(light&&rnd()<.04){h=1;hc=0xffffff;}if(!light&&rnd()<.06)c=0x7aa6cc;break;
    case 'moss':if(rnd()<.2*(.6+Math.sin(gx*.4)*Math.cos(gz*.3)))c=light?0x7a8f4a:0x3e5a2a;if(rnd()<.025){h=1;hc=0x4a8a32;}if(edge&&light)c=0x8f8a72;break;
    case 'urban':if(light&&(cdir?i:j)===ck&&rnd()<.8)c=0x6d6d6a;if(!light&&rnd()<.03)c=0xc8a830;if(rnd()<.015){h=1;hc=0x8a8076;}break;
    case 'deck':if(edge)c=light?0x666c72:0x45494e;if((i===2||i===5)&&(j===2||j===5))c=0x2a2d30;break;
    case 'crater':if(crat){const d=Math.hypot(i-cx0,j-cz0);if(d<1.3)c=light?0x8f8c86:0x4a4846;else if(d<2.1){h=1;hc=light?0xcfccc4:0x7a7874;}}if(rnd()<.03)c=light?0xa09d96:0x55534f;break;
    case 'lava':if(lava){const w=Math.abs(Math.sin((gx+ck)*.55)*3.2+3.5-j);if(w<.7){g=GL;}}if(light&&rnd()<.08)c=0x4a3e3a;break;
    case 'grid':if(edge&&rnd()<.6)g=light?0x1a6a8a:0x0e3a50;break;
    case 'petal':if(light&&rnd()<.045){h=1;hc=rnd()<.5?0xffb0c8:0xff90b0;}if(!light&&rnd()<.04)c=0xd88aa0;break;
    case 'neon':if(edge)g=light?GL:0x8a1a7a;else if(light&&rnd()<.02)g=0x60a0ff;break;
    case 'marble':if(light){const vn=Math.sin(gx*.35+Math.sin(gz*.22)*3)+Math.sin(gz*.17);if(Math.abs(vn)<.18)c=0xb8afa0;}else{if(j%3===0)c=d1;if(rnd()<.05)c=0x7a4a2a;}break;
    case 'snow':if(!light&&rnd()<.14)c=0xf2f6fa;if(rnd()<.025){h=1;hc=0xffffff;}break;
    case 'flower':if(light&&rnd()<.03){h=1;hc=[0xffffff,0xffe040,0xff5a5a,0xc890ff][rnd()*4|0];}if(!light&&rnd()<.05){h=1;hc=0x6aa83e;}break;}}
   if(g)glw.push([x,-vs/2+.004,z,g]);else list.push([x,-vs/2-(edge?vs*.05:0),z,c,1,edge]);if(h)list.push([x,vs*.3,z,hc,.55]);}}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(vs,vs,vs),new THREE.MeshStandardMaterial({flatShading:true,roughness:TH.id==='classic'||TH.id==='arctic'?.5:.86,roughnessMap:pbrTex(),bumpMap:pbrTex(),bumpScale:.6,metalness:TH.id==='carrier'?.2:0,envMapIntensity:1.1}),list.length);
 const m=new THREE.Matrix4(),c=new THREE.Color();list.forEach(([x,y,z,h,s,e],i)=>{m.makeScale(s,s,s).setPosition(x,y,z);im.setMatrixAt(i,m);im.setColorAt(i,c.set(h).multiplyScalar((.9+rnd()*.16)*(e?.9:1)));});
 im.receiveShadow=im.castShadow=true;grp.add(im);boardVox={im,list,vs,orig:im.instanceMatrix.array.slice()};
 if(glw.length){const gi=new THREE.InstancedMesh(new THREE.BoxGeometry(vs,vs,vs),new THREE.MeshBasicMaterial({toneMapped:false}),glw.length);glw.forEach(([x,y,z,h],i)=>{m.makeTranslation(x,y,z);gi.setMatrixAt(i,m);gi.setColorAt(i,c.set(h));});grp.add(gi);glowTiles=gi;}else glowTiles=null;
 const slabM=new THREE.MeshStandardMaterial({color:TH.slab,roughness:1});for(const [w,d] of cross?[[14,8],[8,14]]:[[8,8]]){const slab=new THREE.Mesh(new THREE.BoxGeometry(w,.35,d),slabM);slab.position.y=-.3;grp.add(slab);}
 const frame=new THREE.Mesh(new THREE.BoxGeometry(n+3.6,.7,n+3.6),new THREE.MeshStandardMaterial({color:TH.frame[0],roughnessMap:pbrTex(),bumpMap:pbrTex(),bumpScale:1.4,roughness:TH.id==='classic'?.6:.95,metalness:TH.id==='moon'||TH.id==='mars'?.3:0,envMapIntensity:1.2}));frame.position.y=-.365;frame.receiveShadow=true;grp.add(frame);{const bm=new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.92,roughness:.28,envMapIntensity:1.6}),h=n/2+.11;for(const [w,d,x,z] of [[n+.3,.08,0,h],[n+.3,.08,0,-h],[.08,n+.3,h,0],[.08,n+.3,-h,0]]){if(cross)break;const b=new THREE.Mesh(new THREE.BoxGeometry(w,.05,d),bm);b.position.set(x,-.005,z);b.receiveShadow=true;grp.add(b);}}
 {const glowT=['cyber','nightops','volcano'].includes(TH.id),tm=glowT?new THREE.MeshBasicMaterial({color:TH.frame[1],toneMapped:false}):new THREE.MeshStandardMaterial({color:TH.frame[1],roughness:.5,metalness:.4});const W=n+3.6,o=W/2-.09,iw=n/2+.05;
  for(const [w,d,x,z] of [[W,.18,0,o],[W,.18,0,-o],[.18,W,o,0],[.18,W,-o,0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),tm);b.position.set(x,.03,z);grp.add(b);}
  if(!cross)for(const [w,d,x,z] of [[n+.2,.08,0,iw],[n+.2,.08,0,-iw],[.08,n+.2,iw,0],[.08,n+.2,-iw,0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.03,d),tm);b.position.set(x,-.005,z);grp.add(b);}}
 // 10.19: crisp 24px pixel glyphs with a dark outline, lifted just above the rim so they read on any wood or theme
 const label=(txt,x,z)=>{const cv=document.createElement('canvas');cv.width=cv.height=24;const g=cv.getContext('2d',{willReadFrequently:true});g.font='bold 19px monospace';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=5;g.strokeStyle='#000';g.lineJoin='round';g.strokeText(txt,12,13);g.fillStyle='#fff';g.fillText(txt,12,13);
  const d=g.getImageData(0,0,24,24);for(let i=0;i<d.data.length;i+=4){const al=d.data[i+3];d.data[i+3]=al>90?255:0;if(d.data[i]<120){d.data[i]=d.data[i+1]=d.data[i+2]=10;d.data[i+3]=al>90?210:0;}}g.putImageData(d,0,0);
  const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:t,transparent:true,color:TH.lab,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(x,.1,z);p.renderOrder=4;p.visible=SET.coords;p.userData.lab=txt;coordMeshes.push(p);grp.add(p);};
 if(!cross)for(let i=0;i<8;i++){const L='ABCDEFGH'[i];label(L,i-3.5,4.42);label(L,i-3.5,-4.42);label(''+(i+1),-4.42,3.5-i);label(''+(i+1),4.42,3.5-i);}
 // ambient props on the outer frame band (|coord| 4.85..5.7), voxel unit .1
 const pv=new Vox(),P=.1;const shade3=c=>((c>>16&255)*.7<<16)|((c>>8&255)*.7<<8)|((c&255)*.7|0);const at=(X,Z)=>[Math.round(X/P),Math.round(Z/P)];
 const sandbags=(X,Z,len,alongX)=>{const [cx,cz]=at(X,Z);for(let row=0;row<3;row++)for(let k=0;k<len-row;k++){const o=k*3+row*1.5|0;const x=alongX?cx+o-len*1.5:cx,z=alongX?cz:cz+o-len*1.5;const col=rnd()<.5?0xb9a273:0xa38c60;
  pv.box(alongX?x:x-1,row*2,alongX?z-1:z,alongX?x+2:x+1,row*2+1,alongX?z+1:z+2,col);}};
 const crate=(X,Z,s,c)=>{const [cx,cz]=at(X,Z);pv.box(cx-s,0,cz-s,cx+s,2*s,cz+s,(x,y,z)=>(y==0||y==2*s||Math.abs(x-cx)==s&&Math.abs(z-cz)==s)?0x4e3a22:c);};
 const barrel=(X,Z,c)=>{const [cx,cz]=at(X,Z);for(let y=0;y<9;y++)for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(x*x+z*z<=5)pv.set(cx+x,y,cz+z,(y==2||y==6)?0x2a2a2a:c);pv.set(cx+1,9,cz,0x222);};
 // 10.7: themed prop sets for every non-desert board (same frame band, voxel unit .1)
 const rock=(X,Z,c,r=3)=>{const [cx,cz]=at(X,Z);for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)for(let y=0;y<=r;y++)if(x*x+z*z+y*y*1.6<=r*r+rnd()*3)pv.set(cx+x,y,cz+z,rnd()<.5?c:shade3(c));};
 const block=(X,Z,w,h,d,c,top)=>{const [cx,cz]=at(X,Z);pv.box(cx-w,0,cz-d,cx+w,h,cz+d,(x,y)=>top&&y===h?top:c);};
 const lamp=(X,Z,c)=>{const [cx,cz]=at(X,Z);pv.box(cx,0,cz,cx,14,cz,0x2a2a2a);pv.box(cx-1,15,cz-1,cx+1,16,cz+1,c);pv.box(cx-2,0,cz-2,cx+2,1,cz+2,0x3a3a3a);};
 const cone=(X,Z)=>{const [cx,cz]=at(X,Z);for(let y=0;y<7;y++){const r=y<1?2:y<4?1:0;pv.box(cx-r,y,cz-r,cx+r,y,cz+r,y===3||y===5?0xf0f0f0:0xe8601c);}};
 const barrier=(X,Z,alongX)=>{const [cx,cz]=at(X,Z);for(let y=0;y<6;y++){const w=y<2?2:1;alongX?pv.box(cx-6,y,cz-w,cx+6,y,cz+w,0x9a9890):pv.box(cx-w,y,cz-6,cx+w,y,cz+6,0x9a9890);}};
 const tree=(X,Z,trunk,leaf)=>{const [cx,cz]=at(X,Z);pv.box(cx,0,cz,cx,10,cz,trunk);for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)for(let y=9;y<=14;y++)if(x*x+z*z+(y-11)**2*2<=18&&rnd()<.85)pv.set(cx+x,y,cz+z,rnd()<.5?leaf:shade3(leaf));};
 const dish=(X,Z,c)=>{const [cx,cz]=at(X,Z);pv.box(cx,0,cz,cx,6,cz,0x5a5a5a);for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)if(x*x+y*y<=16)pv.set(cx+x,10+y,cz+((x*x+y*y)>>3),c);pv.set(cx,10,cz-2,0xd03030);};
 const T={arctic:{b:0xe8eef2,c:0x6a7a6a,top:0xf4f8fa,k:0x4a5a6a,x:E=>{rock(-E+.2,2.6,0xdfe8ee,4);rock(E-.2,-1.4,0xd0dce6,3);block(2.8,-E,4,3,3,0x9ab8d0,0xeef6fa);dish(-E+.15,-E+.6,0xe0e6ea);}},
  snowglobe:{b:0xeef2f6,c:0x8a3a2a,top:0xffffff,k:0x2a5a3a,x:E=>{tree(-E+.2,2.4,0x5a3a22,0x2a6a3a);tree(E-.2,-2.2,0x5a3a22,0x2a6a3a);rock(2.8,-E,0xf4f8fa,3);}},
  jungle:{b:0x7a6a3e,c:0x4a5a2a,k:0x3a4a22,x:E=>{tree(-E+.2,2.4,0x5a3a1e,0x2e7a2a);tree(E-.2,-2.2,0x5a3a1e,0x3a8a32);tree(E-.25,3.4,0x5a3a1e,0x2a6a26);rock(2.8,-E,0x5a6a4a,3);}},
  urban:{b:0x8a8478,c:0x5a5a52,k:0x3a3a3a,x:E=>{barrier(2.6,-E,true);barrier(E,-2.4,false);cone(-E+.15,2.2);cone(-E+.3,2.5);cone(1.2,-E);lamp(-E+.15,-E+.6,0xf0d890);}},
  carrier:{b:0x6a6a6a,c:0xe8c020,k:0x3a3e44,x:E=>{block(2.6,-E,4,3,2,0xe8c020,0x2a2a2a);block(E,-2.4,2,2,4,0x5a5e62);cone(-E+.15,2.2);lamp(-E+.15,-E+.6,0x40e040);}},
  moon:{b:0x9a9a96,c:0xd0d0cc,k:0x5a5a58,x:E=>{rock(-E+.2,2.4,0x8a8a86,4);rock(E-.2,-2.2,0x7a7a76,3);dish(2.8,-E,0xe8e8e4);}},
  mars:{b:0xa8583a,c:0xd0d0cc,k:0x6a3a2a,x:E=>{rock(-E+.2,2.4,0xa04a2a,4);rock(E-.2,-2.2,0x8a3a22,3);dish(2.8,-E,0xe8e8e4);}},
  volcano:{b:0x3a3030,c:0x4a3a32,k:0x2a2222,x:E=>{rock(-E+.2,2.4,0x2a2424,4);rock(E-.2,-2.2,0x3a2a24,3);lamp(2.8,-E,0xff6a1a);lamp(-E+.15,-E+.6,0xff6a1a);}},
  nightops:{b:0x2a3024,c:0x2a3a22,k:0x1a2016,x:E=>{lamp(-E+.15,-E+.6,0x40ff60);lamp(E-.15,-E+1.4,0x40ff60);block(2.8,-E,4,2,2,0x1e2418,0x2e3a24);}},
  sakura:{b:0xb8a890,c:0x8a5a3a,k:0x5a4a3a,x:E=>{tree(-E+.2,2.4,0x4a2a1a,0xf0a8c0);tree(E-.2,-2.2,0x4a2a1a,0xf6c0d2);lamp(2.8,-E,0xf8e0a0);}},
  cyber:{b:0x2a2a3a,c:0x1a1a2a,k:0x202030,x:E=>{lamp(-E+.15,-E+.6,0x20e8ff);lamp(E-.15,-E+1.4,0xff30d0);lamp(2.8,-E,0x20e8ff);block(E,-2.4,2,4,2,0x1a1a2a,0xff30d0);}},
  strait:{b:0x8a8070,c:0x6a5a3a,k:0x3a4a5a,x:E=>{block(2.8,-E,2,4,2,0xe03020,0xf0f0f0);rock(-E+.2,2.4,0x6a6a62,3);lamp(-E+.15,-E+.6,0xf0d890);}},
  classic:{b:0x8a6a4a,c:0x6a4a2a,k:0x3a2a1a,x:E=>{lamp(-E+.15,-E+.6,0xf8e0a0);lamp(E-.15,-E+1.4,0xf8e0a0);}},
  stratos:{b:0x9aa0a8,c:0x6a7078,k:0x3a4048,x:E=>{dish(2.8,-E,0xe8e8ec);lamp(-E+.15,-E+.6,0xd03030);}},
  skyisland:{b:0x8a7a5a,c:0x6a5a3a,k:0x3a5a2a,x:E=>{tree(-E+.2,2.4,0x5a3a22,0x4a9a3a);tree(E-.2,-2.2,0x5a3a22,0x3a8a32);rock(2.8,-E,0x7a7a6a,3);}}}[TH.id];
 if(TH.id!=='desert'){if(T){const E=cross?8.0:5.25,bag=(X,Z,n,ax)=>{const [cx,cz]=at(X,Z);for(let row=0;row<3;row++)for(let k=0;k<n-row;k++){const o=k*3+row*1.5|0;const x=ax?cx+o-n*1.5:cx,z=ax?cz:cz+o-n*1.5;pv.box(ax?x:x-1,row*2,ax?z-1:z,ax?x+2:x+1,row*2+1,ax?z+1:z+2,rnd()<.5?T.b:shade3(T.b));}};
  bag(-2,-E,5,true);bag(E,1.5,4,false);crate(-E+.1,E-.1,3,T.c);crate(-E+.5,E-.2,2,T.c);if(T.top){const [cx,cz]=at(-E+.1,E-.1);pv.box(cx-3,7,cz-3,cx+3,7,cz+3,T.top);}
  barrel(E-.1,E-.2,T.k);barrel(E-.45,E-.1,T.k);crate(E-.1,-E+.1,3,T.c);barrel(-E+.1,-E+.2,T.k);T.x(E);}}else if(!cross){
 const E=5.25;
 sandbags(-2,E,6,true);sandbags(2.5,-E,5,true);sandbags(E,1.5,5,false);sandbags(-E,-2,6,false);
 crate(-E+.1,E-.1,3,0x8a6a3e);crate(-E+.5,E-.2,2,0x6b6a3a);barrel(E-.1,E-.2,0x5a6a3a);barrel(E-.5,E-.1,0x7a2a1e);barrel(E-.2,E-.6,0x5a6a3a);
 crate(E-.1,-E+.1,3,0x3e5030);crate(E-.6,-E+.1,2,0x4d5a38);barrel(-E+.1,-E+.2,0x3a4a2a);barrel(-E+.5,-E+.1,0x555555);
 barrel(0.6,E+.1,0x6a5a3a);crate(-E,1.2,2,0x8a6a3e);crate(E,-2.2,2,0x3e5030);barrel(-3.6,-E,0x3a4a2a);crate(3.5,E,2,0x6b6a3a);
 // 10.6 scenery: jerrycans, tyre stacks, ammo cans, a field-radio mast and a camo-net frame
 const jerry=(X,Z,c)=>{const [cx,cz]=at(X,Z);pv.box(cx-1,0,cz-2,cx+1,5,cz+2,c);pv.box(cx-1,6,cz-1,cx+1,6,cz,0x2a2a2a);pv.set(cx,6,cz+1,0x3a3a3a);pv.box(cx-1,2,cz,cx+1,3,cz,shade3(c));};
 const tyres=(X,Z,n)=>{const [cx,cz]=at(X,Z);for(let t=0;t<n;t++)for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const d=x*x+z*z;if(d<=11&&d>=3)pv.box(cx+x,t*2,cz+z,cx+x,t*2+1,cz+z,(x+z+t)%3?0x1e1e1e:0x2c2c2a);}};
 const ammo=(X,Z)=>{const [cx,cz]=at(X,Z);pv.box(cx-2,0,cz-1,cx+2,3,cz+1,0x4a5230);pv.box(cx-1,4,cz,cx+1,4,cz,0x2a2a2a);pv.box(cx-2,2,cz+2,cx+2,2,cz+2,0xd6b040);};
 const mast=(X,Z)=>{const [cx,cz]=at(X,Z);pv.box(cx,0,cz,cx,26,cz,0x3a3a36);for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]])pv.line([cx,22,cz],[cx+dx,0,cz+dz],0x5a5a50);pv.box(cx-1,27,cz,cx+1,27,cz,0xd03030);pv.box(cx-2,0,cz-2,cx+2,3,cz+2,0x3a3e30);pv.set(cx+2,2,cz+3,0x40d040);};
 const net=(X,Z)=>{const [cx,cz]=at(X,Z);for(const [dx,dz] of [[-4,-3],[4,-3],[-4,3],[4,3]])pv.box(cx+dx,0,cz+dz,cx+dx,8,cz+dz,0x5a4a32);for(let x=-5;x<=5;x++)for(let z=-4;z<=4;z++)if(rnd()<.78)pv.set(cx+x,9-((Math.abs(x)+Math.abs(z))>6?1:0),cz+z,rnd()<.5?0x5a6236:0x8a7a4e);};
 jerry(-E+.15,-1.0,0x4a5a2c);jerry(-E+.35,-.85,0x4a5a2c);jerry(E-.15,.6,0x7a2a1e);tyres(E-.2,3.0,3);tyres(-E+.2,3.4,2);
 ammo(1.4,-E);ammo(1.75,-E+.05);ammo(-1.2,E);mast(-E+.15,-E+.6);net(E-.25,-3.6);
 }else{const E=8.0;
  sandbags(-3,E,6,true);sandbags(3.5,-E,5,true);sandbags(E,2.5,5,false);sandbags(-E,-3,6,false);
  for(const [sx,sz] of [[-1,1],[1,1],[1,-1],[-1,-1]]){const X=sx*6,Z=sz*6;crate(X,Z,3,sz>0?0x8a6a3e:0x3e5030);crate(X+sx*.8,Z-sz*.2,2,0x6b6a3a);barrel(X-sx*.6,Z+sz*.7,0x5a6a3a);barrel(X+sx*.3,Z+sz*.9,0x7a2a1e);sandbags(X+sx*.4,Z-sz*.9,3,true);}
  barrel(-E,E,0x5a6a3a);barrel(E,-E,0x555555);crate(E-.2,E-.2,2,0x6b6a3a);crate(-E+.2,-E+.2,2,0x4d5a38);}
 const pm=new THREE.Mesh(pv.geo(P,.14),VMAT);pm.position.y=-.015;pm.castShadow=pm.receiveShadow=true;grp.add(pm);}}
const VAL_ON=i=>i>=3&&i<=10;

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
let AC=null,master,sfxBus,musBus;const hint=document.getElementById('hint');
let voiceBus,uiBus,ambOut,AUD=null,AUD2=null;const aud=f=>{if(AUD&&AC.state!=='closed')try{f(AUD);}catch(e){console.warn(e);}};
function startAudio(){if(AC)return;AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.5;
 // 11.0 Audio 2.0 master chain: glue compressor -> make-up gain -> brick-wall limiter (no clipping when everything fires at once)
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=8;comp.ratio.value=2.5;comp.attack.value=.012;comp.release.value=.22;
 const mk=AC.createGain();mk.gain.value=1.22;const lim=AC.createDynamicsCompressor();lim.threshold.value=-1.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.09;
 master.connect(comp);comp.connect(mk);mk.connect(lim);lim.connect(AC.destination);
 // music ducks under voices: the voice bus is measured and the music bus dips while anyone speaks
 const duckMus=AC.createGain();duckMus.connect(master);
 sfxBus=AC.createGain();sfxBus.connect(master);musBus=AC.createGain();musBus.connect(duckMus);voiceBus=AC.createGain();voiceBus.connect(master);uiBus=AC.createGain();uiBus.connect(master);ambOut=AC.createGain();ambOut.connect(master);
 {const an=AC.createAnalyser();an.fftSize=1024;voiceBus.connect(an);const buf=new Float32Array(an.fftSize);let hold=0;
  AUD2={comp,lim,duckMus,an,duck:0};setInterval(()=>{if(AC.state!=='running')return;an.getFloatTimeDomainData(buf);let e=0;for(let i=0;i<buf.length;i+=4)e+=buf[i]*buf[i];const rms=Math.sqrt(e/(buf.length/4));
   if(rms>.012)hold=6;else if(hold>0)hold--;const on=hold>0&&SET.vduck!==false;if(on!==!!AUD2.duck){AUD2.duck=on?1:0;const t=AC.currentTime;duckMus.gain.cancelScheduledValues(t);duckMus.gain.setTargetAtTime(on?.38:1,t,on?.05:.4);}},40);}
 AUD=makeAudio(AC,{sfx:sfxBus,mus:musBus,voice:voiceBus,ui:uiBus,amb:ambOut});hint.style.opacity=0;applyVol();if(typeof syncMusic==='function')syncMusic();}
addEventListener('pointerdown',startAudio);addEventListener('keydown',e=>{startAudio();if(e.key==='g'||e.key==='G')grade.uniforms.grain.value=grade.uniforms.grain.value?0:.035;if(e.key==='l'||e.key==='L')grade.uniforms.bars.value=grade.uniforms.bars.value?0:.055;});
function noise(dur){const b=AC.createBuffer(1,AC.sampleRate*dur|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;return s;}
function sfxShot(){if(!AC)return;const t=AC.currentTime,n=noise(.25),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=1800;f.Q.value=.7;g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);n.connect(f);f.connect(g);g.connect(sfxBus);n.start(t);}
function sfxBoom(big){if(!AC)return;const t=AC.currentTime,n=noise(1.6),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.setValueAtTime(1200,t);f.frequency.exponentialRampToValueAtTime(90,t+1.2);g.gain.setValueAtTime(big?1.4:.9,t);g.gain.exponentialRampToValueAtTime(.001,t+1.5);n.connect(f);f.connect(g);g.connect(sfxBus);n.start(t);
 const o=AC.createOscillator(),og=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(32,t+.5);og.gain.setValueAtTime(big?1.2:.8,t);og.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(og);og.connect(sfxBus);o.start(t);o.stop(t+.7);}
function sfxHop(){if(!AC)return;const t=AC.currentTime,n=noise(.12),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=500;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);n.connect(f);f.connect(g);g.connect(sfxBus);n.start(t);}

// ---------- pieces & choreography ----------
let pieces={},tasks=[],craters=[],now=0,PLIES=[];const dyn=new THREE.Group();scene.add(dyn);const flags=[],idle=[];
// 11.0 Shadows 2.0: soft contact shadow under every piece (one instanced draw). It widens and lightens as a piece lifts off the board.
const CSH=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false,toneMapped:false});
 const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),m,128);im.frustumCulled=false;im.count=0;im.renderOrder=1;im.name='contactShadows';scene.add(im);return im;})();
const _csM=new THREE.Matrix4(),_csP=new THREE.Vector3(),_csQ=new THREE.Quaternion(),_csS=new THREE.Vector3();
function cShadow(){if(!CSH.visible)return;if(CSH.userData.th!==TH.id){CSH.userData.th=TH.id;{const tl=new THREE.Color(TH.tiles&&TH.tiles.L?TH.tiles.L[0]:0xcccccc),Lb=.2126*tl.r+.7152*tl.g+.0722*tl.b;CSH.material.opacity=Math.min(.6,Math.max(.28,.25+.4*Lb));}}let n=0;for(const p of idle){if(n>=128)break;if(!p.visible||!p.parent)continue;const lift=Math.max(0,p.position.y),k=Math.min(1,lift/1.5),w=.8*(p.userData.sc||1)*(1+k*.8)*(1-k*.35);
 if(lift>3)continue;_csP.set(p.position.x,.012,p.position.z);_csS.set(w,1,w);_csM.compose(_csP,_csQ,_csS);CSH.setMatrixAt(n++,_csM);}
 CSH.count=n;CSH.instanceMatrix.needsUpdate=true;}
// 11.0 Materials 2.0: warm edge glow on the selected piece: an inverted hull (back faces of a 10% larger copy, additive) that only shows around the silhouette
const GLW={p:null,m:null,mat:new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(0xffc870)},t:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,side:THREE.BackSide,
 vertexShader:'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 col;uniform float t;varying vec3 vN,vV;void main(){float r=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.4);gl_FragColor=vec4(col*(1.1+.9*r)*(.85+.25*sin(t*5.)),1.);}'})};
function selGlow(t){const p=(sel!=null&&pieces[sel])||null;if(p!==GLW.p){if(GLW.m){GLW.m.parent&&GLW.m.parent.remove(GLW.m);GLW.m=null;}GLW.p=p;
  if(p){let body=null;p.traverse(o=>{if(!body&&o.isMesh&&o.geometry&&o.geometry.attributes.normal)body=o;});if(body){GLW.m=new THREE.Mesh(body.geometry,GLW.mat);GLW.m.scale.setScalar(1.1);GLW.m.renderOrder=3;GLW.m.raycast=()=>{};body.add(GLW.m);}}}
 GLW.mat.uniforms.t.value=t;}
window.__glow=()=>({on:!!GLW.m,sel:sel==null?null:String(sel)});
window.__csh=()=>({on:CSH.visible,n:CSH.count,op:+CSH.material.opacity.toFixed(3),y:[...new Set(idle.filter(p=>p.parent).map(p=>+p.position.y.toFixed(2)))].slice(0,4)});
const PSTART={w:{p:'abcdefgh'.split('').map(f=>f+'2'),r:['a1','h1'],n:['b1','g1'],b:['c1','f1'],q:['d1'],k:['e1']},b:{p:'abcdefgh'.split('').map(f=>f+'7'),r:['a8','h8'],n:['b8','g8'],b:['c8','f8'],q:['d8'],k:['e8']}};
function useBlenderArt(){return SET.pieceArt!=='voxel'&&blenderReady();}
// 10.36: rigged Blender officer with AnimationMixer idle/react; returns true when placed
function wrRigOff(x,z,i,G){if(SET.cmdArt==='voxel'||!cmdArtReady())return false;const of=officerFor();if(!of)return false;const o=of.root;o.position.set(x,0,z);o.lookAt(0,0,0);o.userData.ph=i*1.7;o.userData.mix=of;of.nextReact=2+i*1.3+Math.random()*3;G.add(o);(WR.off=WR.off||[]).push(o);return true;}
function useBlenderScene(){return SET.sceneArt!=='voxel'&&sceneReady();}
function pieceMat(owner,G){if(G&&G.blender)return blenderMaterial(owner,G);return pgMat(owner);}
function makePiece(side,type,pos,face,owner){if(type==='r'&&owner==='b'&&typeof face==='number')face+=Math.PI;const G=makePieceGeo(side,type,useBlenderArt()),g=new THREE.Group(),inner=new THREE.Group(),bodyMat=pieceMat(owner,G),m=new THREE.Mesh(G.body,bodyMat);m.castShadow=m.receiveShadow=true;inner.add(m);g.add(inner);let head=null;
 if(G.head){head=new THREE.Mesh(G.head,G.blender?bodyMat:VMAT);head.position.y=G.blender?G.neck:G.neck*U;head.castShadow=true;inner.add(head);}
 if(type==='q'){const fg=new THREE.PlaneGeometry(.58,.37,18,8);fg.translate(.29,0,0);fg.userData.base=fg.attributes.position.array.slice();
  const f=new THREE.Mesh(fg,flagMats[side]||(flagMats[side]=new THREE.MeshStandardMaterial({map:makeFlagTex(side),side:THREE.DoubleSide,flatShading:true,roughness:.9})));f.castShadow=true;f.position.set(G.flag.x+.012,G.flag.y-.19,G.flag.z);inner.add(f);flags.push(f);}
 // 10.19: dark inverted-hull outline so every piece separates cleanly from the squares under it
 // 10.34: Blender bevelled meshes swallow a full inverted hull — use a thinner outline (or skip on Ultra-thin silhouettes)
 {const olScale=G.blender?1.02:1.055;const ol=new THREE.Mesh(G.body,OUTM);ol.scale.setScalar(olScale);ol.userData.outline=1;inner.add(ol);if(head){const oh=new THREE.Mesh(G.head,OUTM);oh.position.copy(head.position);oh.scale.setScalar(G.blender?1.025:1.06);oh.userData.outline=1;inner.add(oh);}}

 const sc=(type==='k'?1.12:1)*1.13;g.scale.setScalar(sc);g.position.copy(pos);g.rotation.y=face;
 if(owner&&owner[0]==='s'){const st=+owner[1],r=new THREE.Mesh(TRING,TRMAT[st]);r.rotation.x=-Math.PI/2;r.position.y=.015;r.renderOrder=1;g.add(r);}// 2v2 team ring: blue = your team, red = enemy; ally a lighter shade
 g.userData={side:owner,fac:side,type,face,pal:G.body.palette,sc,inner,head,ph:rnd()*6.28};dyn.add(g);idle.push(g);return g;}
const OUTM=new THREE.MeshBasicMaterial({color:0x07080a,side:THREE.BackSide});
const TRING=new THREE.RingGeometry(.36,.44,28),TRMAT=[0x2f7bff,0xff3b30,0x8cc0ff,0xff8a7a].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false})),TRGREY=new THREE.MeshBasicMaterial({color:0x555555,transparent:true,opacity:.5,depthWrite:false});
const at=(start,dur,update,end,pre)=>tasks.push({start,dur,update,end,pre});
const runTasks=(t,pre)=>{for(let k=0;k<tasks.length;k++){const tk=tasks[k];if(t<tk.start||!tk.pre!==!pre)continue;const u=tk.dur?Math.min(1,(t-tk.start)/tk.dur):1;tk.update(u);if(u>=1){tasks.splice(k--,1);tk.end&&tk.end();}}};
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function turnTo(p,start,ang,dur=.25){let a0;at(start,dur,u=>{if(a0===undefined){a0=p.rotation.y;ang=a0+(((ang-a0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);}p.rotation.y=a0+(ang-a0)*ease(u);});}
function dust(x,z,n=14,c=0xcdbb98){for(let i=0;i<n;i++){const a=rnd()*6.28,s=.8+rnd()*1.4;smoke.emit(x+Math.cos(a)*.2,.05,z+Math.sin(a)*.2,Math.cos(a)*s,.25+rnd()*.4,Math.sin(a)*s,.07+rnd()*.06,c,.7+rnd()*.4);}}
// 11.0: piece material per nation finish (US brass, Iran enamel, Russia gunmetal, China lacquer, others wood)
const PMAT={us:'brass',ir:'enamel',ru:'gunmetal',cn:'lacquer'};const sndMat=p=>PMAT[p&&p.userData&&p.userData.fac]||'wood';
function hop(p,start,to){let a;const b=to.isVector3?to.clone():sqPos(to);at(start,0,()=>{},()=>aud(A=>A.S.lift2?A.S.lift2(b.x/7,sndMat(p)):A.S.lift(b.x/7)));at(start,.6,u=>{if(!a)a=p.position.clone();const d=a.distanceTo(b),s=p.userData.sc,I=p.userData.inner;p.position.lerpVectors(a,b,ease(u));p.position.y=Math.sin(Math.PI*u)*(.55+d*.12);if(u<.14){const k=Math.sin(Math.PI*u/.14);p.scale.set(s*(1+.1*k),s*(1-.16*k),s*(1+.1*k));}else p.scale.set(s*.96,s*1.06,s*.96);if(I)I.rotation.x=Math.sin(Math.PI*u)*.22*Math.min(1,d/2);},
 ()=>{p.position.copy(b);if(p.userData.inner)p.userData.inner.rotation.x=0;p.scale.setScalar(p.userData.sc);dust(b.x,b.z,VAL[p.userData.type]>=5?22:14);if(VAL[p.userData.type]>=5&&window.__ju)__ju.shake=Math.min(1.2,__ju.shake+.18);aud(A=>A.S.land?A.S.land(b.x/7,VAL[p.userData.type]>=5?1:0,sndMat(p)):A.S.place(b.x/7,VAL[p.userData.type]>=5));at(now,.2,u=>{const s=p.userData.sc,k=Math.sin(Math.PI*u);p.scale.set(s*(1+.12*k),s*(1-.22*k),s*(1+.12*k));},()=>p.scale.setScalar(p.userData.sc));});}
const flash=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));flash.visible=false;scene.add(flash);
const tracer=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.5),new THREE.MeshBasicMaterial({color:0xffd23a,toneMapped:false}));tracer.visible=false;scene.add(tracer);
const fball=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fball.visible=false;scene.add(fball);
function fire(p,start,target){let A,B;at(start,.2,u=>{if(!A){const dir=new THREE.Vector3().subVectors(target,p.position).setY(0).normalize();A=p.position.clone().addScaledVector(dir,.4).setY(p.position.y+.5);B=target.clone().setY(.45);
  flash.position.copy(A);flash.visible=tracer.visible=true;boom.position.copy(A);boom.intensity=Math.max(boom.intensity,3);sfxShot();for(let i=0;i<6;i++)sparks.emit(A.x,A.y,A.z,dir.x*3+(rnd()-.5)*2,rnd()*2,dir.z*3+(rnd()-.5)*2,.05,0xffd060,.25);}
  flash.scale.setScalar(.1+.14*Math.sin(Math.PI*Math.min(1,u*2)));flash.material.opacity=1-u;tracer.position.lerpVectors(A,B,Math.min(1,u*1.25));tracer.lookAt(B);},()=>{flash.visible=tracer.visible=false;});}
function explode(p){const pos=p.position.clone(),pal=p.userData.pal,s=p.userData.sc,big=VAL[p.userData.type]>=5||p.userData.type==='k';shatter(pos,big);dyn.remove(p);idle.splice(idle.indexOf(p),1);
 const f=p.userData.inner.children.find(c=>flags.includes(c));if(f)flags.splice(flags.indexOf(f),1);
 const N=big?90:50;for(let i=0;i<N;i++){const a=rnd()*6.28,sp=1+rnd()*(big?3.4:2.4);debris.emit(pos.x+(rnd()-.5)*.4,.1+rnd()*.8*s,pos.z+(rnd()-.5)*.4,Math.cos(a)*sp,2+rnd()*3.5,Math.sin(a)*sp,(.05+rnd()*.07)*s,pal[i%pal.length],1.8+rnd()*.8);}
 for(let i=0;i<(big?40:22);i++){const a=rnd()*6.28,sp=2+rnd()*4;sparks.emit(pos.x,.4,pos.z,Math.cos(a)*sp,1+rnd()*4,Math.sin(a)*sp,.04+rnd()*.03,rnd()<.5?0xffe080:0xff8a30,.4+rnd()*.4);}
 for(let i=0;i<(big?34:20);i++)smoke.emit(pos.x+(rnd()-.5)*.5,.2+rnd()*.5,pos.z+(rnd()-.5)*.5,(rnd()-.5)*.8,.4+rnd()*.8,(rnd()-.5)*.8,.18+rnd()*.18,rnd()<.5?0x3a3734:0x55504a,1.6+rnd()*1.4);
 themeFx(pos,big);fball.position.copy(pos).setY(.45);fball.visible=true;at(now,.35,u=>{fball.scale.setScalar((.2+.6*u)*(big?1.15:.9));fball.material.opacity=.75*(1-u)*(1-u);},()=>fball.visible=false);
 boom.position.copy(pos).setY(.8);boom.intensity=big?22:13;sfxBoom(big);aud(A=>A.S.capture(pos.x/7,big?1:0));
 const v=new Vox();for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const d=i*i+j*j+rnd()*5;if(d<18)v.set(i,0,j,d<6?0x151413:d<12?0x26231f:0x3a342c);if(d>10&&d<16&&rnd()<.35)v.set(i,1,j,0x2e2a25);}
 const sc=new THREE.Mesh(v.geo(.1,.2),VMAT);sc.position.set(pos.x,-.035,pos.z);sc.receiveShadow=true;dyn.add(sc);craters.push({x:pos.x,z:pos.z,t:now});}
function knockOff(p,from){if(!p)return;const pos=p.position.clone();shatter(pos,VAL[p.userData.type]>=5);const ii=idle.indexOf(p);if(ii>=0)idle.splice(ii,1);
 const d=pos.clone().sub(from||new THREE.Vector3());d.y=0;if(d.lengthSq()<1e-4)d.set(rnd()-.5,0,rnd()-.5);d.normalize();const out=pos.clone().setY(0);if(out.lengthSq()>1e-4)d.lerp(out.normalize(),.35).normalize();
 const v=d.multiplyScalar(2.6+rnd()*.8).setY(2.4+rnd()*.6),ax=new THREE.Vector3(v.z,0,-v.x).normalize(),spin=9+rnd()*5,q0=p.quaternion.clone(),q=new THREE.Quaternion(),s0=p.scale.clone();
 for(let i=0;i<8;i++)smoke.emit(pos.x+(rnd()-.5)*.3,.12,pos.z+(rnd()-.5)*.3,(rnd()-.5)*.6,.3+rnd()*.4,(rnd()-.5)*.6,.1+rnd()*.08,0x8a8070,.8+rnd()*.5);
 for(let i=0;i<8;i++)sparks.emit(pos.x,.35,pos.z,(rnd()-.5)*3,1+rnd()*2,(rnd()-.5)*3,.025,0xffe0a0,.25);
 aud(A=>A.S.capture(pos.x/7,0));
 const D=1.5;at(now,D,u=>{const t=u*D;p.position.set(pos.x+v.x*t,Math.max(-2.2,pos.y+v.y*t-4.9*t*t),pos.z+v.z*t);q.setFromAxisAngle(ax,spin*t);p.quaternion.copy(q0).premultiply(q);if(u>.75)p.scale.copy(s0).multiplyScalar(Math.max(.01,1-(u-.75)/.25));},()=>{dyn.remove(p);const f=p.userData.inner&&p.userData.inner.children.find(c=>flags.includes(c));if(f)flags.splice(flags.indexOf(f),1);});}
// ======================= PLAYABLE GAME =======================
const $=id=>document.getElementById(id);
const FK=['us','ir','ru','cn','il','uk','kp','fr','tr','in','sa','br'],FN={us:'US',ir:'IRAN',ru:'RUSSIA',cn:'CHINA',il:'ISRAEL',uk:'UK',kp:'N. KOREA',fr:'FRANCE',tr:'TURKEY',in:'INDIA',sa:'SAUDI ARABIA',br:'BRAZIL'},FCOL={us:'#e8c890',ir:'#a8d080',ru:'#b8c8e8',cn:'#ff8a7a',il:'#9cc4ff',uk:'#e0a0b8',kp:'#ff9a6a',fr:'#a8b8ff',tr:'#ff8080',in:'#ffc070',sa:'#80d0a0',br:'#f0e060'};
let fac={w:'us',b:'ir'};const SN=new Proxy({},{get:(_,c)=>FN[fac[c]]});
const LEVELS=[
 {name:'RECRUIT',skill:0,depth:1,ms:50,rand:.4},
 {name:'SOLDIER',skill:3,depth:2,ms:120,rand:.1},
 {name:'VETERAN',skill:8,depth:5,ms:350},
 {name:'COMMANDER',skill:14,depth:10,ms:900},
 {name:'GENERAL',skill:20,depth:30,ms:2500}];
const CHN=['OPENING CONTACT','THE STANDOFF','THE COUNTERATTACK','BREAKTHROUGH',"THE KING'S HUNT",'LAST STAND','THE FINAL STRIKE'];
let COOP=null,coopNext=null,coopFx={},COOPSP=null,COOPH=null;let SEG=[];let STB=false,storyNext=false,STORY=null,WARB=false,warNext=false,WARG=null,WAR=null,NET=null,campOp=null,MODE='duel',G=new Chess(),you='w',lvl=1,busy=false,over=false,started=false,sel=null,req=0,cine=false,soundOn=true,chap=-1,mateNear=false,view='w',endT=null;
let SLOW=[];const rate=t=>{for(const [a,b,r] of SLOW)if(t>a&&t<b)return r;return 1;};

// ---------- 1v1 engine: Stockfish 10 (asm.js) in a blob worker, JS alpha-beta fallback ----------
let eng=null,engCb=null,inflight=0,skip=0,engMate=null,engPV=null;window.__engine='js';
try{const u=URL.createObjectURL(new Blob([SFSRC],{type:'text/javascript'}));eng=new Worker(u);
 eng.onmessage=e=>{const l=String(e.data);if(l==='uciok')window.__engine='stockfish';
  if(engPV){const pi=PER.parseInfo(l);if(pi&&(!engPV[pi.k]||pi.depth>=engPV[pi.k].depth))engPV[pi.k]=pi;}if(/ multipv [2-9]/.test(l))return;const m=l.match(/score mate (-?\d+)/);if(m)engMate=+m[1];else if(/ score cp /.test(l))engMate=null;
  if(l.startsWith('bestmove')){inflight--;if(skip>0){skip--;return;}const cb=engCb;engCb=null;cb&&cb(l.split(' ')[1]);}};
 eng.onerror=e=>{e.preventDefault&&e.preventDefault();eng=null;window.__engine='js';const cb=engCb;engCb=null;cb&&cb(jsBest(LEVELS[lvl]));};
 eng.postMessage('uci');eng.postMessage('setoption name Hash value 32');eng.postMessage('isready');}catch(e){eng=null;}
function cancelEngine(){req++;if(eng&&inflight>0){eng.postMessage('stop');skip=inflight;}engCb=null;cancel4();}
function jsBest(L){const D=Math.max(1,Math.min(3,L.depth));const ev=()=>{let s=0;for(const r of G.board())for(const c of r)if(c)s+=(c.color==='w'?1:-1)*VAL[c.type]*100;return(G.turn()==='w'?s:-s)+Math.random()*8;};
 const nm=(d,a,b)=>{if(G.isCheckmate())return -1e5-d;if(G.isDraw())return 0;if(!d)return ev();for(const m of G.moves()){G.move(m);const v=-nm(d-1,-b,-a);G.undo();if(v>a){a=v;if(a>=b)break;}}return a;};
 let best=null,bv=-1e9;for(const m of G.moves({verbose:true}).sort(()=>Math.random()-.5)){G.move(m.san);const v=-nm(D-1,-1e9,1e9);G.undo();if(v>bv){bv=v;best=m;}}return best.from+best.to+(best.promotion||'');}
function askAI(){const id=++req,L=LEVELS[lvl],t0=performance.now();if(cmdOn())CMD.think(cmdSeat(G.turn()),true);
 const done=uci=>{if(id!==req||over||!uci||uci==='(none)')return;if(uci[0]!=='*'&&G instanceof WarChess&&!G.moves({verbose:true}).some(m=>m.from===uci.slice(0,2)&&m.to===uci.slice(2,4)&&!m.special)){if(!uci.startsWith('*'))uci=jsBest(L);}const go=()=>{if(id!==req||over)return;if(busy||performance.now()-t0<450)return setTimeout(go,50);
   if(engMate!==null&&Math.abs(engMate)<=3)mateNear=true;if(uci[0]==='*')uci=uci.slice(1);applyMove({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]},false);};go();};
 if(G instanceof WarChess){const b=bestSpecial(G);if(b&&b.gain>=2)return done('*'+b.m.from+b.m.to);}
 if(L.rand&&!(G instanceof WarChess)&&Math.random()<HUM.errorRate(L.rand,G)){const h=HUM.humanMistake(G,Math.random,{sloppy:Math.min(.9,L.rand*1.6)});if(h){window.__persona={style:aiStyle(),engine:null,picked:h.uci,why:'human',kind:h.kind};window.__humErr=(window.__humErr||0)+1;return done(h.uci);}}
 if(eng){engMate=null;const sty=aiStyle(),mpv=sty==='balanced'?1:4;window.__persona={style:sty,why:'pending'};
  const fen0=G.fen(),cbx=u=>{let x=u;const pv=engPV;engPV=null;if(pv&&u&&u!=='(none)'&&G.fen()===fen0){try{const r=PER.pick(G,sty,Object.values(pv),u,lvl);x=r.uci||u;window.__persona={style:sty,engine:u,picked:x,why:r.why,cands:Object.values(pv).map(c=>c.uci+':'+c.cp).join(' ')};}catch(e){console.warn('persona',e);}}else window.__persona={style:sty,engine:u,picked:u,why:'engine'};done(x);};
  engCb=cbx;inflight++;eng.postMessage('setoption name Skill Level value '+L.skill);eng.postMessage('setoption name MultiPV value '+mpv);engPV=mpv>1?{}:null;eng.postMessage('position fen '+G.fen());eng.postMessage(`go depth ${L.depth} movetime ${L.ms}`);
  setTimeout(()=>{if(engCb===cbx){engCb=null;engPV=null;done(jsBest(L));}},L.ms+15000);}
 else setTimeout(()=>done(jsBest(L)),30);}

// 12.0 Commander Personalities: which play style the 1v1 AI uses right now (Balanced = plain engine move)
function aiStyle(){try{if(MODE!=='duel'||NET||G instanceof WarChess)return 'balanced';if(typeof VAR!=='undefined'&&VAR&&VAR.id!=='std')return 'balanced';
 const foe=fac[you==='w'?'b':'w'];if(typeof GT!=='undefined'&&GT&&GT.r)return PER.NATION[GT.r.f]||'balanced';return PER.resolve(SET.aiStyle||'auto',foe);}catch(e){return 'balanced';}}
// 12.0 Match my level: an adaptive duel AI whose engine settings follow your own rating (src/adapt.mjs)
let ADQ=false,ADG=null;const lvName=()=>ADG?'ADAPTIVE '+ADG.elo:LEVELS[lvl].name;
// ---------- 2v2 engine: team-aware alpha-beta (src/four.js) in its own blob worker ----------
let w4=null,w4id=0,w4cb=null,w4busy=false;
function makeW4(){try{if(w4)w4.terminate();w4=new Worker(URL.createObjectURL(new Blob([FOURSRC],{type:'text/javascript'})));w4busy=false;
 w4.onmessage=e=>{w4busy=false;if(e.data.hint){if(e.data.hint===hintKey&&hum4(turn4)&&!busy&&e.data.m!=null)showHint(e.data.m>>8,e.data.m&255);return;}if(e.data.id===w4id&&w4cb){const c=w4cb;w4cb=null;c(e.data.m);}};w4.onerror=e=>{e.preventDefault&&e.preventDefault();w4=null;window.__engine4='main';const c=w4cb;w4cb=null;c&&c(F4.best(B4,turn4,lvl));};window.__engine4='worker';}catch(e){w4=null;window.__engine4='main';}}
function cancel4(){w4id++;w4cb=null;if(w4&&w4busy)makeW4();}

// ---------- board visuals ----------
function dropPiece(p){dyn.remove(p);const i=idle.indexOf(p);if(i>=0)idle.splice(i,1);const f=p.userData.inner.children.find(c=>flags.includes(c));if(f){flags.splice(flags.indexOf(f),1);f.geometry.dispose();}}
const face8=c=>c==='w'?Math.PI:0;
function warTags(){terrFx();for(const sq in pieces){const p=pieces[sq];const old=p.children.filter(c=>c.userData.wtag);for(const o of old)p.remove(o);}
 if(!(G instanceof WarChess))return;for(const sq in G.sp){const p=pieces[sq];if(!p)continue;const t=G.sp[sq];if(t.vet){const v=new THREE.Sprite(new THREE.SpriteMaterial({map:vetTex(t.vet),depthTest:false,transparent:true}));v.userData.wtag=1;v.userData.vet=t.vet;const bb=new THREE.Box3().setFromObject(p),sc=p.scale.y||1;v.position.set(t.k==='vet'?0:.2/sc,(bb.max.y-p.position.y+(t.k==='vet'?.16:.36))/sc,0);v.scale.set(.3/sc,.2/sc,1);v.renderOrder=21;p.add(v);}if(t.k==='vet')continue;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(t),depthTest:false,transparent:true}));m.userData.wtag=1;
  const bb=new THREE.Box3().setFromObject(p),sc=p.scale.y||1;const kit=classKit(t.k);if(kit){m.position.set(.3/sc,(bb.max.y-p.position.y-.12)/sc,0);m.scale.setScalar(.24/sc);m.userData.side=1;}else{m.position.set(0,(bb.max.y-p.position.y+.16)/sc,0);m.scale.setScalar(.34/sc);}m.renderOrder=20;p.add(m);if(kit){kit.userData.wtag=1;kit.userData.kit=t.k;kit.scale.setScalar(1.8/sc);kit.position.set(0,(bb.max.y-p.position.y+.01)/sc,0);p.add(kit);}}}
// 6.0 New Classes: small voxel kits on tagged pieces (rotor for drones, gun barrel, shovel, beret, hull).
// 6.1 Terrain & Weather: board features for a WarChess '@t' entry.
let TERRG=null,TERRK='';function terrFx(){const T=G instanceof WarChess?G.terr():null,k=T?JSON.stringify(T):'';if(k===TERRK)return;TERRK=k;if(TERRG){scene.remove(TERRG);TERRG=null;}if(!T)return;TERRG=new THREE.Group();TERRG.userData.terrain=T;
 const M=c=>KITM['t'+c]||(KITM['t'+c]=new THREE.MeshStandardMaterial({color:c,roughness:.9,transparent:true,opacity:.85}));const B=(sqr,c,w,h,d,dx=0,dz=0,y=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));const p=sqPos(sqr);m.position.set(p.x+dx,y+h/2+.005,p.z+dz);TERRG.add(m);};
 for(const q of T.river||[])B(q,'#2f7fd0',.98,.02,.98);for(const q of T.mud||[])B(q,'#4a3420',.98,.02,.98);
 for(const q of T.hills||[]){B(q,'#7a6a4a',.9,.04,.9);B(q,'#8a7a5a',.5,.05,.5,0,0,.04);}
 for(const q of T.forest||[])for(const [dx,dz] of [[-.32,-.32],[.32,.32],[.32,-.32],[-.32,.32]]){B(q,'#5a3a1a',.05,.12,.05,dx,dz);B(q,'#2f6a2a',.16,.14,.16,dx,dz,.12);}
 scene.add(TERRG);}
const KITM={};function classKit(k){const V={drone:[['#38d6ff',[[-.12,0,0,.24,.02,.03],[0,0,-.12,.03,.02,.24],[0,-.02,0,.05,.04,.05]]]],artillery:[['#5a5f48',[[0,0,.04,.04,.04,.2],[0,-.02,-.04,.1,.04,.08]]]],eng:[['#8a6a3a',[[.07,0,0,.02,.16,.02]]],['#c0c4c8',[[.07,-.08,0,.06,.05,.02]]]],sf:[['#3a5a2a',[[0,0,0,.14,.04,.14]]]],carrier:[['#6a7a88',[[0,0,0,.2,.03,.08],[0,.03,-.02,.05,.04,.04]]]]}[k];if(!V)return null;const g=new THREE.Group();
 for(const [col,bx] of V){const mt=KITM[col]||(KITM[col]=new THREE.MeshStandardMaterial({color:col,roughness:.8}));for(const [x,y,z,w,h,d] of bx){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);m.position.set(x,y+.02,z);g.add(m);}}return g;}
const VETC={};function vetTex(r){if(VETC[r])return VETC[r];const c=document.createElement('canvas');c.width=192;c.height=128;const x=c.getContext('2d'),col=['#c8d0d8','#e0b050','#ffd27a','#ff9a3a'][Math.min(3,r)];
 x.fillStyle='rgba(8,10,12,.82)';x.beginPath();x.roundRect(8,8,176,112,22);x.fill();x.lineWidth=6;x.strokeStyle=col;x.stroke();x.strokeStyle=col;x.lineWidth=12;x.lineJoin='miter';x.lineCap='square';
 for(let i=0;i<Math.min(3,r);i++){const y=44+i*24-(Math.min(3,r)-1)*12;x.beginPath();x.moveTo(52,y);x.lineTo(96,y+20);x.lineTo(140,y);x.stroke();}if(r>=4){x.fillStyle=col;x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?12:28;x.lineTo(96+Math.cos(a)*rr,64+Math.sin(a)*rr);}x.fill();}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return VETC[r]=tx;}
const TAGC={};function tagTex(t){const k=t.k+(t.k==='sniper'||t.k==='fighter'||t.k==='artillery'?t.n:t.k==='fort'?t.ttl:t.k==='boss'?t.hp:'');if(TAGC[k])return TAGC[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),col=({drone:'#38d6ff',sniper:'#ff4a3a',fort:'#ffc63a',fighter:'#b07cff',carrier:'#3ad17a',boss:'#ff7a1a',artillery:'#ffa94d',sf:'#a6e35a',eng:'#e0c080'}[t.k]||'#ffffff');
 x.fillStyle='rgba(8,10,12,.82)';x.beginPath();x.arc(64,64,52,0,7);x.fill();x.lineWidth=8;x.strokeStyle=col;x.stroke();x.fillStyle=col;x.font='bold 54px Oswald,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText({drone:'D',sniper:'S',fort:'F',fighter:'A',carrier:'C',boss:String(t.hp??3),artillery:'T',sf:'K',eng:'E'}[t.k]||'V',64,60);
 if(t.k==='sniper'||t.k==='fighter'||t.k==='artillery'||t.k==='fort'){x.font='bold 30px Arial';x.fillStyle='#fff';x.fillText(t.k==='fort'?String(t.ttl):'×'+t.n,98,100);}const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return TAGC[k]=tx;}
function buildFromBoard(){for(const sq in pieces)dropPiece(pieces[sq]);pieces={};for(const row of G.board())for(const c of row)if(c)pieces[c.square]=makePiece(fac[c.color],c.type,sqPos(c.square),face8(c.color),c.color);warTags();}
// ---------- destructible board: impacts chip out tile voxels, send a shockwave and rock nearby pieces ----------
let boardVox=null,ringFx=null,chipN=0;
function shatter(pos,big){const B=boardVox;if(B){const R=big?.62:.42,M=new THREE.Matrix4(),c=new THREE.Color();let n=0;
  for(let i=0;i<B.list.length&&n<(big?46:26);i++){const [x,y,z,h,sc]=B.list[i];if(sc!==1)continue;const dx=x-pos.x,dz=z-pos.z,d2=dx*dx+dz*dz;if(d2>R*R||rnd()>.75-Math.sqrt(d2)/R*.5)continue;
   const dep=.25+rnd()*.5;M.makeScale(1,1-dep,1).setPosition(x,y-B.vs*dep*.5,z);B.im.setMatrixAt(i,M);B.im.getColorAt(i,c);n++;
   if(n%2)debris.emit(x,.05,z,dx*3+(rnd()-.5),1.6+rnd()*2.4,dz*3+(rnd()-.5),B.vs*(.4+rnd()*.3),c.getHex(),1.4+rnd());}
  // 10.40: the board is one voxel per square, so the random pass could leave a capture with no mark; always dent the cell underneath.
  if(!n){let bi=-1,bd=R*R;for(let i=0;i<B.list.length;i++){const e=B.list[i];if(e[4]!==1)continue;const d2=(e[0]-pos.x)**2+(e[2]-pos.z)**2;if(d2<bd){bd=d2;bi=i;}}
   if(bi>=0){const [x,y,z]=B.list[bi],dep=.25+rnd()*.5;M.makeScale(1,1-dep,1).setPosition(x,y-B.vs*dep*.5,z);B.im.setMatrixAt(bi,M);B.im.getColorAt(bi,c);n=1;debris.emit(x,.05,z,rnd()-.5,1.6+rnd()*2.4,rnd()-.5,B.vs*.5,c.getHex(),1.6);}}
  B.im.instanceMatrix.needsUpdate=true;chipN+=n;}
 if(!ringFx){ringFx=new THREE.Mesh(new THREE.RingGeometry(.82,1,48),new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ringFx.rotation.x=-Math.PI/2;scene.add(ringFx);}
 const rg=ringFx,S=big?2.3:1.5;rg.position.set(pos.x,.04,pos.z);at(now,.5,u=>{rg.visible=true;rg.scale.setScalar(.1+S*Math.sqrt(u));rg.material.opacity=(1-u)*(big?.8:.5);},()=>{rg.visible=false;});VFX.objs.push([tasks[tasks.length-1],()=>{rg.visible=false;}]);
 for(const q of idle){if(!q.parent)continue;const dx=q.position.x-pos.x,dz=q.position.z-pos.z,d=Math.hypot(dx,dz);if(d<.05||d>(big?2:1.4))continue;
  const amp=(big?.16:.1)/(1+d*1.5),ax=dz/d,az=-dx/d,t0=now+d*.12;at(t0,.7,u=>{const w=Math.sin(u*Math.PI*3)*(1-u)*amp;q.rotation.x=ax*w;q.rotation.z=az*w;},()=>{q.rotation.x=q.rotation.z=0;});}}
function clearField(){if(boardVox){boardVox.im.instanceMatrix.array.set(boardVox.orig);boardVox.im.instanceMatrix.needsUpdate=true;}if(ringFx)ringFx.visible=false;for(const c of [...dyn.children])if(!c.userData.side){dyn.remove(c);c.geometry.dispose();}craters=[];for(const P of [debris,smoke,sparks]){P.clear();for(let k=0;k<P.n;k++)P.mesh.setMatrixAt(k,_m.makeScale(0,0,0));P.mesh.instanceMatrix.needsUpdate=true;}tasks=[];SLOW=[];boom.intensity=0;flash.visible=tracer.visible=fball.visible=false;}
const HL=new THREE.Group();scene.add(HL);const hlGeo=new THREE.PlaneGeometry(1,1);hlGeo.rotateX(-Math.PI/2);
const hm=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.42,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2});
const HM={sel:hm(0xffe27a),dot:hm(0xf4f1e6),cap:hm(0xff4a30),last:hm(0xe8b048),chk:hm(0xff1a10),hov:hm(0xffffff)};HM.last.opacity=.3;HM.dot.opacity=.6;HM.chk.opacity=.6;HM.hov.opacity=.18;
function mark(sq,mat,s=.96){const m=new THREE.Mesh(hlGeo,mat);m.scale.setScalar(s);m.position.copy(A.pos(sq)).setY(.013+HL.children.length*.0004);HL.add(m);}
let lastMv=null,hover=null,gpCur=null;HM.cur=hm(0x5ad8ff);HM.cur.opacity=.5;
const frGeo=(()=>{const o=.5,i=.38,sh=new THREE.Shape([new THREE.Vector2(-o,-o),new THREE.Vector2(o,-o),new THREE.Vector2(o,o),new THREE.Vector2(-o,o)]);sh.holes.push(new THREE.Path([new THREE.Vector2(-i,-i),new THREE.Vector2(-i,i),new THREE.Vector2(i,i),new THREE.Vector2(i,-i)]));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);return g;})();
HM.lastF=hm(0xfff0b8);HM.lastF.opacity=.95;HM.lastF0=hm(0xffd27a);HM.lastF0.opacity=.45;HM.selF=hm(0xfff1b0);HM.selF.opacity=1;HM.chkF=hm(0xff3020);HM.chkF.opacity=1;HM.capF=hm(0xff5a3a);HM.capF.opacity=.95;HM.hovF=hm(0xffffff);HM.hovF.opacity=.55;HM.last.opacity=.34;
function sqFrame(sq,mat){const m=new THREE.Mesh(frGeo,mat);m.position.copy(A.pos(sq)).setY(.075+HL.children.length*.0004);HL.add(m);}
// 10.25 visual upgrade: animated check threat lanes (2-player boards)
const thrTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,40,20,0)');g.addColorStop(.5,'rgba(235,30,20,.92)');g.addColorStop(1,'rgba(255,40,20,0)');x.fillStyle=g;x.fillRect(0,0,64,128);x.strokeStyle='rgba(255,230,200,.95)';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(12,84);x.lineTo(32,52);x.lineTo(52,84);x.stroke();const t=new THREE.CanvasTexture(c);t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;})();
const thrMat=new THREE.MeshBasicMaterial({map:thrTex,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3});
function checkers(){try{if(MODE==='team'||!G.inCheck())return[];const b=G.board(),me=G.turn(),op=me==='w'?'b':'w',F='abcdefgh';let K=null;const at=(f,r)=>f>=0&&f<8&&r>=0&&r<8?b[7-r][f]:null;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const q=at(f,r);if(q&&q.type==='k'&&q.color===me)K=[f,r];}if(!K)return[];const out=[],sq=(f,r)=>F[f]+(r+1),[kf,kr]=K;
 for(const [df,dr] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){const q=at(kf+df,kr+dr);if(q&&q.color===op&&q.type==='n')out.push([sq(kf+df,kr+dr),sq(kf,kr)]);}
 const pd=op==='w'?-1:1;for(const df of [-1,1]){const q=at(kf+df,kr+pd);if(q&&q.color===op&&q.type==='p')out.push([sq(kf+df,kr+pd),sq(kf,kr)]);}
 for(const [df,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let f=kf+df,r=kr+dr;while(f>=0&&f<8&&r>=0&&r<8){const q=at(f,r);if(q){if(q.color===op&&(q.type==='q'||(q.type==='r'&&(!df||!dr))||(q.type==='b'&&df&&dr)))out.push([sq(f,r),sq(kf,kr)]);break;}f+=df;r+=dr;}}
 return out;}catch(e){return[];}}
function threatLane(a,k){const p=A.pos(a),q=A.pos(k),d=q.clone().sub(p),L=Math.hypot(d.x,d.z);if(L<.01)return;const g=new THREE.PlaneGeometry(.46,L);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,thrMat);m.position.copy(p).add(q).multiplyScalar(.5).setY(.09);m.rotation.y=Math.atan2(d.x,d.z)+Math.PI;thrTex.repeat.set(1,1);m.userData.L=L;m.onBeforeRender=()=>{const t=performance.now()/1000;thrTex.offset.y=-t*1.6;thrMat.opacity=.85+.15*Math.sin(t*6);thrTex.repeat.y=Math.max(1,Math.round(L/.42));};m.renderOrder=5;HL.add(m);}
// 10.26 visual upgrade: last-move trail, a gold comet ribbon with an arrowhead from the origin to the destination square
const trTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,64,256);for(let i=0;i<64;i++){const e=Math.min(1,Math.min(i,63-i)/16);const g=x.createLinearGradient(0,256,0,0);g.addColorStop(0,'#000');g.addColorStop(.5,`rgb(${150*e|0},${150*e|0},${150*e|0})`);g.addColorStop(1,`rgb(${255*e|0},${255*e|0},${255*e|0})`);x.fillStyle=g;x.fillRect(i,0,1,256);}return new THREE.CanvasTexture(c);})();
const trMat=new THREE.MeshBasicMaterial({color:0xffc24a,alphaMap:trTex,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3});
const trHeadMat=new THREE.MeshBasicMaterial({color:0xffe6a6,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3});
const trHeadGeo=(()=>{const s=new THREE.Shape([new THREE.Vector2(-.2,0),new THREE.Vector2(.2,0),new THREE.Vector2(0,.26)]);const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g;})();
let trK='',trT0=0;
function moveTrail(a,b){const p=A.pos(a),q=A.pos(b),d=q.clone().sub(p),L=Math.hypot(d.x,d.z);if(L<.5)return;const u=d.clone().setY(0).normalize(),s=p.clone().addScaledVector(u,.05),e=q.clone().addScaledVector(u,-.34),l=Math.hypot(e.x-s.x,e.z-s.z);if(l<.05)return;
 const g=new THREE.PlaneGeometry(.28,l);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,trMat);m.position.copy(s).add(e).multiplyScalar(.5).setY(.088);const ang=Math.atan2(d.x,d.z)+Math.PI;m.rotation.y=ang;m.renderOrder=4;
 const h=new THREE.Mesh(trHeadGeo,trHeadMat);h.position.copy(e).setY(.089);h.rotation.y=Math.atan2(d.x,d.z)+Math.PI;h.renderOrder=4;h.scale.set(1,1,-1);
 const kk=a+b;if(trK!==kk){trK=kk;trT0=performance.now();}const t0=trT0;m.onBeforeRender=()=>{const k=Math.min(1,(performance.now()-t0)/450),f=k*k*(3-2*k);trMat.opacity=.95*f;trHeadMat.opacity=.95*f;m.scale.z=Math.max(.001,f);};HL.add(m,h);}
function drawHL(){HL.clear();try{const h=$('help');if(h)h.classList.toggle('quiet',!!lastMv&&(MODE==='team'?moves4.length>=4:G.history().length>=4));}catch(e){}if(lastMv){mark(lastMv.from,HM.last);mark(lastMv.to,HM.last);sqFrame(lastMv.from,HM.lastF0);sqFrame(lastMv.to,HM.lastF);const fm=HL.children[HL.children.length-1];if(HL.__lk!==lastMv.from+lastMv.to){HL.__lk=lastMv.from+lastMv.to;HL.__t0=performance.now();}fm.userData.pop=1;}
 if(!over&&started)for(const k of A.checks())sqFrame(k,HM.chkF);
 if(lastMv&&SET.gfx!=='low'&&SET.trail!==false)moveTrail(lastMv.from,lastMv.to);
 if(!over&&started&&SET.gfx!=='low')for(const [a,k] of checkers())threatLane(a,k);
 if(sel!=null)sqFrame(sel,HM.selF);
 if(!over&&started)for(const k of A.checks())mark(k,HM.chk);
 if(sel!=null){mark(sel,HM.sel);for(const m of A.targets(sel))m.cap?(mark(m.to,HM.cap),sqFrame(m.to,HM.capF)):mark(m.to,HM.dot,.3);}
 if(hover!=null&&hover!==sel){mark(hover,HM.hov);sqFrame(hover,HM.hovF);}
 if(gpCur!=null&&started)mark(gpCur,HM.cur,.99);window.__gpCur=gpCur;window.__sel=sel;}

// ---------- 2v2 state ----------
const SEATN=['SOUTH','WEST','NORTH','EAST'],ROLE=['YOU','ENEMY','ALLY','ENEMY'],FACE4=[Math.PI,Math.PI/2,0,-Math.PI/2];
let B4=F4.initial(),turn4=0,half4=0,hist4=[],moves4=[],fac4=['us','ir','ru','cn'],view4=1,legal4=[];
const pos4=i=>new THREE.Vector3(i%14-6.5,0,6.5-((i/14)|0));
const toSq14=v=>{const x=Math.floor(v.x+7),y=Math.floor(7-v.z);return x>=0&&x<14&&y>=0&&y<14&&F4.VALID[y*14+x]?y*14+x:null;};
const toSq8=v=>{const f=Math.floor(v.x+4),r=Math.floor(4-v.z);return f>=0&&f<8&&r>=0&&r<8?'abcdefgh'[f]+(r+1):null;};
const name4=i=>'abcdefghijklmn'[i%14]+((i/14|0)+1);
function build4(){for(const k in pieces)dropPiece(pieces[k]);pieces={};for(let i=0;i<196;i++){const p=B4[i];if(p){const s=F4.seatOf(p);pieces[i]=makePiece(fac4[s],F4.T[F4.typeOf(p)],pos4(i),FACE4[s],'s'+s);}}}
const GREY=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,color:0x5a5a5a});
function grey(seat){for(const k in pieces){const p=pieces[k];if(p.userData.side==='s'+seat)p.traverse(o=>{if(o.isMesh&&o.material===VMAT)o.material=GREY;else if(o.isMesh&&TRMAT.includes(o.material))o.material=TRGREY;});}}

// mode adapter used by input + highlights
const A={pos:sq=>MODE==='duel'?sqPos(sq):pos4(+sq),toSq:v=>MODE==='duel'?toSq8(v):toSq14(v),norm:sq=>MODE==='duel'||sq==null?sq:+sq,
 own:sq=>{if(sq==null)return false;if(MODE==='duel')return G.get(sq)?.color===you;const p=B4[sq];return !!p&&F4.seatOf(p)===0;},
 targets:sq=>MODE==='duel'?G.moves({square:sq,verbose:true}).map(m=>({to:m.to,cap:!!m.captured})):legal4.filter(m=>(m>>8)===sq).map(m=>({to:m&255,cap:!!B4[m&255]})),
 checks:()=>{if(MODE==='duel'){if(!G.inCheck())return[];for(const r of G.board())for(const c of r)if(c&&c.type==='k'&&c.color===G.turn())return[c.square];return[];}
  const o=[];for(let s=0;s<4;s++)if(F4.inCheck(B4,s))o.push(F4.kingSq(B4,s));return o;},
 myTurn:()=>started&&!over&&!busy&&(MODE==='duel'?G.turn()===you:hum4(turn4)),
 move:(f,t)=>MODE==='duel'?tryMove(f,t):tryMove4(f,t)};

// ---------- move animation (same choreography as the film) ----------
function promoFx(np,b){dust(b.x,b.z,26,0xf0e2b0);for(let i=0;i<24;i++){const a=rnd()*6.28;sparks.emit(b.x,.3,b.z,Math.cos(a)*2,1+rnd()*3,Math.sin(a)*2,.04,0xffe080,.5);}boom.position.copy(b).setY(.8);boom.intensity=6;sfxHop();
 at(now,.3,u=>{const s=np.userData.sc*(.4+.6*ease(u));np.scale.setScalar(s);});}
function strike(p,victim,tp,T,dest=tp){const d=tp.clone().sub(p.position);turnTo(p,T,Math.atan2(d.x,d.z));fire(p,T+.27,tp);at(T+.42,0,()=>{},()=>explode(victim));hop(p,T+.5,dest);turnTo(p,T+1.12,p.userData.face,.16);
 if(VAL[victim.userData.type]>=5)SLOW.push([T+.3,T+.85,.4]);return T+1.3;}
function walk(p,tp,T){hop(p,T+.05,tp);if(p.userData.type==='n'){const d=tp.clone().sub(p.position);turnTo(p,T,Math.atan2(d.x,d.z),.15);turnTo(p,T+.7,p.userData.face,.25);}return T+.75;}
function animMove(mv){try{coopTick(mv);}catch(e){console.warn(e);}if(mv.hit){const p=pieces[mv.from],v=pieces[mv.to],T=now+.15;if(p&&v){fire(p,T,v.position.clone());at(T+.22,0,()=>{},()=>{v.position.y+=.0;});}if(SET.talk&&CMD)CMD.radio(cmdSeat(mv.color==='w'?'b':'w'),'hit');return T+.9;}if(mv.special&&typeof CMD!=='undefined'&&CMD){const R={air:'air',sniper:'sniper',drone:'drone',art:'air'}[mv.special];if(R){try{CMD.radio(cmdSeat(mv.color),R);if(R==='air')setTimeout(()=>{try{CMD.radio(cmdSeat(mv.color==='w'?'b':'w'),'hit');}catch(e){}},2600);}catch(e){}}}if(mv.special==='sniper'||mv.special==='air'||mv.special==='art'){const p=pieces[mv.from],v=pieces[mv.to],T=now+.15;delete pieces[mv.to];if(p&&v){fire(p,T,v.position.clone());at(T+.22,0,()=>{},()=>explode(v));}return T+.9;}const p=pieces[mv.from],T=now+cmdLead(cmdFar(cmdSeat(mv.color),p&&p.position,sqPos(mv.to)));delete pieces[mv.from];const vsq=mv.flags.includes('e')?mv.to[0]+mv.from[1]:mv.to;
 const victim=mv.captured?pieces[vsq]:null;if(victim)delete pieces[vsq];pieces[mv.to]=p;const cs0=cmdSeat(mv.color),cy=canCarry(cs0),src0=p.position.clone();let end=cy?cmdCarry(cs0,p,sqPos(mv.to),victim?()=>{knockOff(victim,src0);CMD.get(cs0)?.flick?.();}:null):victim?strike(p,victim,sqPos(vsq),T,sqPos(mv.to)):walk(p,sqPos(mv.to),T);
 if(mv.flags.includes('q')||mv.flags.includes('k')){const r=mv.color==='w'?'1':'8',[rf,rt]=mv.flags.includes('q')?['a'+r,'d'+r]:['h'+r,'f'+r];const rk=pieces[rf];delete pieces[rf];pieces[rt]=rk;if(cy)end=cmdCarryLater(cs0,rk,sqPos(rt),end+.05);else hop(rk,T+.15,rt);}
 if(!cy)cmdGrab(cmdSeat(mv.color),p,T,end);if(victim)cmdCap(cmdSeat(mv.color),cmdSeat(mv.color==='w'?'b':'w'),mv.captured==='q',cy?end-.3:T);
 if(mv.promotion){at(end-.05,0,()=>{},()=>{const old=pieces[mv.to];if(old)dropPiece(old);const np=makePiece(fac[mv.color],mv.promotion,sqPos(mv.to),face8(mv.color),mv.color);pieces[mv.to]=np;promoFx(np,sqPos(mv.to));});end+=.3;}
 return end;}
function anim4(f,t,cap,promo,s,cs){const p=pieces[f],T=now+cmdLead(cmdFar(s,p&&p.position,pos4(t)));delete pieces[f];const victim=cap?pieces[t]:null;if(victim)delete pieces[t];pieces[t]=p;const tp=pos4(t);
 const cy=canCarry(s),src0=p.position.clone();let end=cy?cmdCarry(s,p,tp,victim?()=>{knockOff(victim,src0);CMD.get(s)?.flick?.();}:null):victim?strike(p,victim,tp,T):walk(p,tp,T);
 if(cs){const rk=pieces[cs.r];if(rk){delete pieces[cs.r];pieces[cs.rt]=rk;if(cy)end=cmdCarryLater(s,rk,pos4(cs.rt),end+.05);else hop(rk,T+.15,pos4(cs.rt));}}
 if(!cy)cmdGrab(s,p,T,end);if(victim)cmdCap(s,F4.seatOf(cap),F4.T[F4.typeOf(cap)]==='q',cy?end-.3:T);
 if(promo){at(end-.05,0,()=>{},()=>{const old=pieces[t];if(old)dropPiece(old);const np=makePiece(fac4[s],'q',tp,FACE4[s],'s'+s);pieces[t]=np;promoFx(np,tp);});end+=.3;}
 return end;}
function mateStrike(r,k,kp,S,seat){const d=kp.clone().sub(r.position);turnTo(r,now+.2,Math.atan2(d.x,d.z),.5);{const y0=r.position.y,p0=r.position.clone(),dd=d.clone().setY(0).normalize();at(S-.32,.42,u=>{const e=Math.sin(Math.PI*u);r.position.copy(p0).addScaledVector(dd,.28*e);r.position.y=y0+.22*e;},()=>{r.position.copy(p0);});}SLOW.push([S-.45,S+1.3,.2]);
 if(cine)cineShot={type:'mate',f:kp,a:Math.atan2(camera.position.x-kp.x,camera.position.z-kp.z)+.6,t0:now,until:S+3.2};
 at(S,0,()=>{},()=>{knockOff(k,r.position.clone());if(seat!=null)CMD.get(seat)?.flick?.();setChapter('CHECKMATE');});}
function finale(mv){const W=mv.color,L=W==='w'?'b':'w';let ksq=null;for(const r of G.board())for(const c of r)if(c&&c.type==='k'&&c.color===L)ksq=c.square;
 const r=pieces[mv.to],k=pieces[ksq],S=now+1.5;setStatus(`${SN[W]} > ${mv.san}  CHECKMATE`);setChapter('THE FINAL STRIKE');mateStrike(r,k,sqPos(ksq),S,cmdSeat(W));delete pieces[ksq];
 at(S,0,()=>{},()=>{aud(A=>{A.S.sting(MODE==='duel'&&W===you?'win':'loss');A.music.set(null);});if(cmdOn()){CMD.react(cmdSeat(L),'mated');CMD.react(cmdSeat(W),'win');}});
 at(S+.8,0,()=>{},()=>setStatus(`${SN[W]} Wins the simulation`));
 const cw=campWin(W===you);at(S+3.6,0,()=>{},()=>showEnd(`${cw?cw+' · ':''}${SN.w} ${W==='w'?'1 – 0':'0 – 1'} ${SN.b} · ${G.moveNumber()-(G.turn()==='w'?1:0)} MOVE${G.moveNumber()-(G.turn()==='w'?1:0)===1?'':'S'} · CHECKMATE`,W===you?(cw?'OPERATION COMPLETE':'VICTORY'):'DEFEAT'));}
// 10.40: winner/reason for a finished position reached outside the normal move path (battle repel, abilities):
// checkmate used to be reported as a draw and threefold/fifty-move as "insufficient material".
function overWhy(){if(G.isCheckmate())return [G.turn()==='w'?'b':'w','CHECKMATE'];return [null,G.isStalemate()?'STALEMATE':G.isThreefoldRepetition()?'THREEFOLD REPETITION':G.isInsufficientMaterial()?'INSUFFICIENT MATERIAL':'FIFTY-MOVE RULE'];}
function endGame(W,reason){over=true;cancelEngine();busy=false;const n=G.history().length?Math.max(1,Math.ceil(G.history().length/2)):0;
 if(W&&cmdOn())CMD.react(cmdSeat(W==='w'?'b':'w'),'elim');
 if(W){const L=W==='w'?'b':'w';for(const sq in pieces){const p=pieces[sq];if(p.userData.type==='k'&&p.userData.side===L){explode(p);delete pieces[sq];}}setChapter('SURRENDER');setStatus(`${SN[W]} Wins the simulation`);
  const cw=campWin(W===you);setTimeout(()=>showEnd(`${cw?cw+' · ':''}${SN.w} ${W==='w'?'1 – 0':'0 – 1'} ${SN.b} · ${n} MOVE${n===1?'':'S'} · ${reason}`,W===you?(cw?'OPERATION COMPLETE':'VICTORY'):'DEFEAT'),2200);}
 else{setChapter(reason==='STALEMATE'?'STALEMATE':'CEASEFIRE');setStatus('DRAW · '+reason);setTimeout(()=>showEnd(`${SN.w} ½ – ½ ${SN.b} · ${n} MOVE${n===1?'':'S'} · ${reason}`,'DRAW'),2200);}
 drawHL();updHUD();}
const teamName=t=>`${FN[fac4[t]]} & ${FN[fac4[t+2]]}`;
const rounds=()=>Math.max(1,Math.ceil(moves4.length/4));
function teamLine(w){return `${teamName(0)} ${w===0?'1 – 0':w===1?'0 – 1':'½ – ½'} ${teamName(1)}`;}
function finale4(ws,ls,to){const ksq=F4.kingSq(B4,ls),r=pieces[to],k=pieces[ksq],S=now+1.5,win=F4.TEAM[ws];
 setStatus(`${FN[fac4[ws]]} CHECKMATES ${FN[fac4[ls]]}`);setChapter('THE FINAL STRIKE');grey(ls);mateStrike(r,k,pos4(ksq),S,ws);delete pieces[ksq];
 at(S,0,()=>{},()=>{aud(A=>{A.S.sting(win===0?'win':'loss');A.music.set(null);});if(cmdOn()){CMD.react(ls,'mated');CMD.react(ls,'elim',false);CMD.react((ls+2)%4,'slam');CMD.react(ws,'win');CMD.react((ws+2)%4,'win',false);}});
 at(S+.8,0,()=>{},()=>setStatus(`${teamName(win)} win the simulation`));
 let shown=0;const fin=()=>{if(over&&!shown++)showEnd(`${teamLine(win)} · ${rounds()} ROUNDS · ${FN[fac4[ls]]} (${SEATN[ls]}) CHECKMATED`,win===0?'TEAM VICTORY':'TEAM DEFEAT');};
 at(S+3.6,0,()=>{},fin);setTimeout(fin,6500);}// wall-clock fallback: slow frames stretch sim time
function end4(win,reason,loser){over=true;cancelEngine();busy=false;
 if(win!=null){if(loser!=null){const k=F4.kingSq(B4,loser);if(pieces[k]){explode(pieces[k]);delete pieces[k];}grey(loser);if(cmdOn())CMD.react(loser,'elim');}setChapter('SURRENDER');setStatus(`${teamName(win)} win the simulation`);
  setTimeout(()=>showEnd(`${teamLine(win)} · ${rounds()} ROUNDS · ${reason}`,win===0?'TEAM VICTORY':'TEAM DEFEAT'),2200);}
 else{setChapter(reason==='STALEMATE'?'STALEMATE':'CEASEFIRE');setStatus('DRAW · '+reason);setTimeout(()=>showEnd(`${teamLine(null)} · ${rounds()} ROUNDS · ${reason}`,'TEAM DRAW'),2200);}
 drawHL();updHUD();}
function showEnd(line,sub){{const ec=document.getElementById('endcard');if(ec)ec.dataset.res=/VICTORY|COMPLETE|WIN/i.test(sub||'')?'win':/DRAW|STALEMATE|REPETITION|AGREED/i.test(sub||'')?'draw':'loss';}if(RPL){if(!RPL.reel)rpEndCard(line,sub);return;}pgOp=!!lastOp;recordReplay(line,sub);$('coopcards')?.remove();if(!COOP&&!NET&&!PZ&&sub==='VICTORY')TECH.earn(localStorage,1);if(COOP){const won=/VICTORY|COMPLETE/.test(sub),i=COOP_OPS.indexOf(COOP);if(won){coopRec(localStorage,COOP.id);TECH.earn(localStorage,COOP.boss?3:2);if(CMD)CMD.radio(0,'gg');}setTimeout(()=>{$('endh').textContent='CO-OP · '+COOP.name.toUpperCase();const nx=$('endnext');nx.style.display=won&&!COOP_OPS[i+1]?'none':'';nx.textContent=won?'NEXT CO-OP OP':'RETRY CO-OP OP';nx.dataset.coop=won?i+1:i;},0);}delete $('endnext').dataset.rpl;delete $('endnext').dataset.pz;{const i=lastOp?OPS.indexOf(lastOp):-1,nx=$('endnext');{const ec=$('endcard'),R=/VICTORY|COMPLETE|WIN/i.test(sub||'')?'VICTORY':/DRAW|STALEMATE|REPETITION|AGREED/i.test(sub||'')?'DRAW':'DEFEAT';$('endh').textContent=i<0?R:lastOp.title.toUpperCase();ec.dataset.gen=i<0?'1':'';ec.dataset.res=R==='VICTORY'?'win':R==='DRAW'?'draw':'loss';}if(i>=0&&!lastWon)sub='OPERATION FAILED';nx.style.display=i<0||(lastWon&&!OPS[i+1])?'none':'';nx.textContent=lastWon?'NEXT OPERATION':'RETRY OPERATION';nx.dataset.op=lastWon?i+1:i;lastOp=null;}if(NET==='spec'&&SPEC){$('endh').textContent=SPEC.tour?'TOURNAMENT · '+SPEC.tour.toUpperCase():'SPECTATOR REPORT';if(/VICTORY|DEFEAT/.test(sub)){const w=sub==='VICTORY'?you:(you==='w'?'b':'w');sub=SPEC.names[w].toUpperCase()+' WINS';}}
 let rkR=null;if(NET==='hot'&&RKG&&RK&&RK.pending()){RKG=false;rkR=RK.result(sub==='VICTORY'?you:sub==='DEFEAT'?(you==='w'?'b':'w'):'d');if(rkR){line+='  ·  '+rkR.line;setTimeout(()=>{const nx=$('endnext');$('endh').textContent=rkR.tour?'TOURNAMENT · RANKED':'RANKED · LOCAL';nx.style.display='';nx.textContent=rkR.tour?'BACK TO BRACKET':'BACK TO LADDER';nx.dataset.rk=rkR.tour?'tours':'ladder';},0);}}if(NET==='hot'&&/VICTORY|DEFEAT/.test(sub)){const w=sub==='VICTORY'?you:(you==='w'?'b':'w');sub=SN[w]+' WINS';}if(NET==='hot4')sub=sub.replace('TEAM VICTORY','SOUTH & NORTH WIN').replace('TEAM DEFEAT','WEST & EAST WIN');{const nx=$('endnext');delete nx.dataset.war;if(WARB&&(WCUR||WAR)&&(WCUR||WAR).result(sub,allSegs())){{const ow=WCUR||WAR,wr=ow===WORLD;$('endh').textContent=ow.label?ow.label+' · BATTLE REPORT':wr?'WORLD WAR · BATTLE REPORT':'WAR ROOM · BATTLE REPORT';nx.style.display='';nx.textContent=ow.label?'RETURN TO '+ow.label:wr?'RETURN TO WORLD WAR':'RETURN TO WAR ROOM';}nx.dataset.war=1;}delete nx.dataset.story;if(STB&&STORY&&STORY.result(sub)){$('endh').textContent=STORY.title().toUpperCase();nx.style.display='';nx.textContent='CONTINUE STORY';nx.dataset.story=1;}}$('endnew').style.display=WARB||STB?'none':'';{const L=SRV.last;if(dc&&dc.srv&&L&&L.ranked&&Date.now()-L.at<20000){$('endh').textContent='RANKED MATCH';line+=`  ·  ELO ${L.elo} (${L.delta>0?'+':''}${L.delta})`;}}if(PZ)({line,sub}=pzEnd(line,sub));$('endsub').textContent=line;$('endres').textContent=sub;$('endcoach').style.display=MODE==='duel'&&!PZ&&!RPL&&G.history().length>=2?'':'none';if(PZ)pzXP();else if(NET==='spec'){const e=$('endxp');if(e)e.innerHTML='';}else pgAward(sub);if(SRV.tour&&dc&&dc.srv&&NET==='p2p')tourEndNote();endEl.style.opacity=1;endEl.classList.add('live');}
function hideEnd(){endEl.style.opacity=0;endEl.classList.remove('live');}

// ---------- commanders: seated faction generals who play each army's moves ----------
function cmdRebuildArt(){CMD_ART.mode=SET.cmdArt;if(CMD){try{CMD.dispose?.();}catch(e){}CMD=null;}if(started)cmdSetup();if(WR&&WR.g){scene.remove(WR.g);WR.g=null;WR.off=[];WR.builtBlender=false;}}
function cmdSetup(){if(!scene)return;if(!CMD)CMD=new Commanders(scene,camera,{look:(f)=>f===pgFac()?PG.look(FACS_LINES(f)):null,onSlam:()=>{slamT=now;boom.intensity=Math.max(boom.intensity,.6);},
  smoke:(w,p)=>smoke.emit(w.x,w.y,w.z,(rnd()-.5)*.06,.22+(p?.25:0),(rnd()-.5)*.06,.05+rnd()*.05,0xd8d2c8,1.6+rnd()),talk:()=>SET.talk,lip:f=>AUD?AUD.voice.level(f):null,voice:(f,txt,c)=>{if(typeof subSay==='function')subSay(f,txt);if(SET.talk&&SET.voice>0)aud(A=>A.voice.say(f,txt,cmdPan(c)));},sfx:(n,c,k)=>aud(A=>A.S[n]&&A.S[n](cmdPan(c),k))});
 const team=MODE==='team',seats=team?fac4.map((f,i)=>({fac:f,ang:[0,-Math.PI/2,Math.PI,Math.PI/2][i]})):[{fac:fac.w,ang:0},{fac:fac.b,ang:Math.PI}];
 CMD.selfMode=SET.self;CMD.setup(seats,{half:team?8.8:5.8,cross:team,chair:[TH.frame[0],TH.frame[1]],self:team?0:(you==='w'?0:1)});CMD.setVisible(SET.cmd);}
const cmdOn=()=>CMD&&SET.cmd;
const cmdFar=(seat,a,b)=>{const c=cmdOn()&&CMD.get(seat);if(!c||!a)return 0;const r=new THREE.Vector3();c.root.getWorldPosition(r);const d=v=>v?Math.hypot(v.x-r.x,v.z-r.z)/c.k:0;return Math.max(0,Math.min(1,(Math.max(d(a),d(b))-.75)/.5));};
const cmdLead=(f=0)=>cmdOn()&&SET.carry&&animMul()<5?(botAnim?.8:.6)+.9*f:0;
const pieceH=p=>{const b=new THREE.Box3().setFromObject(p);return Math.max(.3,b.max.y-p.position.y)*.92;};
const carryDur=d=>.75+Math.min(.6,d*.06)+.55+d*.07+.6+.05;
function cmdCarryLater(seat,p,dst,T,arrive){const d=p.position.distanceTo(dst);at(T,0,()=>{},()=>cmdCarry(seat,p,dst,arrive));return T+carryDur(d);}
function cmdCarry(seat,p,dst,arrive){const c=CMD.get(seat);const src=p.position.clone(),h=pieceH(p),d=src.distanceTo(dst);const px=new THREE.Object3D();scene.add(px);px.position.copy(src).y+=h;
 c.grabStart(p,h);Object.assign(c.grab,{proxy:px,src:px.position.clone(),dst:dst.clone().setY(dst.y+h)});CMD.watch=p;
 const R=.75+Math.min(.6,d*.06),C=.55+d*.07,S=.6,T1=now+R,T2=T1+C,lift=.45+d*.04;let off=null;const tw=new THREE.Vector3(),hang=new THREE.Vector3(0,-h,0);
 at(T1,C,u=>{const e=ease(u);px.position.lerpVectors(src,dst,e);px.position.y=src.y+h+(dst.y-src.y)*e+Math.sin(Math.PI*u)*lift;},()=>{},1);
 at(T1,C,u=>{if(!off)off=p.position.clone().sub(c.tip(tw));const k=ease(Math.min(1,u/.55));p.position.copy(c.tip(tw)).add(off.clone().lerp(hang,k));},()=>{px.position.copy(dst).y+=h;});
 if(arrive)at(T2+.02,0,()=>{},arrive);let a0=null;at(T2,S,u=>{if(!off)off=new THREE.Vector3();if(!a0)a0=c.tip(new THREE.Vector3()).add(hang);const a=a0;p.position.lerpVectors(a,dst,u*u*u*(u*(u*6-15)+10));},()=>{p.position.copy(dst);c.grabEnd();if(CMD.watch===p)CMD.watch=null;scene.remove(px);});
 return T2+S+.05;}
const canCarry=seat=>cmdOn()&&SET.carry&&animMul()<5&&CMD.get(seat);
function cmdPan(c){const o=c&&(c.root||c.g||c.body);if(!o||!o.getWorldPosition)return 0;const v=o.getWorldPosition(new THREE.Vector3()).project(camera);return Math.max(-1,Math.min(1,v.x||0));}
function cmdGrab(seat,p,T,end){if(!cmdOn()||!p)return;const c=CMD.get(seat);if(!c)return;c.grabStart(p,pieceH(p));if(!SET.carry)c.grab.point=true;CMD.watch=p;
 at(end-.02,0,()=>{},()=>{c.grabEnd();if(CMD.watch===p)CMD.watch=null;});}
function cmdCap(mover,victim,q,T){if(!cmdOn())return;at(T+.45,0,()=>{},()=>{CMD.react(mover,'cap');if(victim!=null)CMD.react(victim,q?'slam':'wince');});}
const cmdSeat=c=>c==='w'?0:1;

var VARW=null;
function applyMove(o,byPlayer){const n=G.moveNumber();let mv;try{mv=G.move(o);}catch(e){return false;}if(NET==='p2p'&&byPlayer)netSend({t:'mv',o:{from:mv.from,to:mv.to,promotion:mv.promotion}});
 sel=null;busy=true;botAnim=!byPlayer;lastMv=mv;setStatus(`${SN[mv.color]} > ${n}${mv.color==='w'?'.':'...'} ${typeof fogOn==='function'&&fogOn()&&mv.color!==you?'??':mv.san}`);
 const end=animMove(mv);if(cine&&(!byPlayer||mv.captured)&&!G.isCheckmate())startCine(mv,end);else if(mv.captured&&!G.isCheckmate())bulletCam(mv.to,VAL[mv.captured],end);
 const mate=G.isCheckmate(),vw=!mate&&VARW?VARW(G,mv):null,go=G.isGameOver()||!!vw;if(!go){if(NET==='hot')you=G.turn();else if(NET!=='p2p'&&NET!=='spec'&&G.turn()!==you)(PZ?pzReply(mv):askAI());}
 at(end,0,()=>{},()=>{busy=false;warTags();aud(A=>{const c=G.inCheck()&&!mate;if(c)A.S.check();A.music.tension(c?.8:Math.min(.5,G.history().length/120));});if(cmdOn()){CMD.panic(G.inCheck()&&!mate?[cmdSeat(G.turn())]:[]);if(G.inCheck()&&!mate&&Math.random()<.6)CMD.react(cmdSeat(mv.color),'chk');}if(mate){over=true;finale(mv);}else if(vw)endGame(vw.w,vw.reason);else if(go)endGame(null,G.isStalemate()?'STALEMATE':G.isThreefoldRepetition()?'THREEFOLD REPETITION':G.isInsufficientMaterial()?'INSUFFICIENT MATERIAL':'FIFTY-MOVE RULE');else updChapter();drawHL();});
 drawHL();updHUD();sfxRadio();return true;}
function avoid4(s){const own=moves4.filter(x=>x.s===s).slice(-4),avoid=[];let checks=0;
 for(let i=own.length-1;i>=0;i--){const x=own[i];if(x.san.includes('+')&&!x.cap)checks++;else break;}
 for(const x of own.slice(-2))if(!x.cap)avoid.push(x.t*256+x.f);return {avoid,checks,ply:moves4.length>>2};}
const hum4=t=>NET==='hot4'||t===0;
function ask4(){const id=++w4id,s=turn4,t0=performance.now();if(cmdOn())CMD.think(s,true);
 const done=m=>{if(id!==w4id||over||m==null)return;const go=()=>{if(id!==w4id||over)return;if(busy||performance.now()-t0<500)return setTimeout(go,50);apply4(m,false);};go();};
 if(w4){w4cb=done;w4busy=true;w4.postMessage({id,b:Array.from(B4),s,lvl,avoid:avoid4(s),style:sty4()});}else setTimeout(()=>done(F4.best(B4,s,lvl,{avoid:avoid4(s),style:sty4()})),30);}
function apply4(m,byPlayer){if(over||!F4.legal(B4,turn4).includes(m))return false;const f=m>>8,t=m&255,s=turn4,p=B4[f],cap=B4[t],cs=F4.isCastle(B4,m)?F4.CS[s].find(c=>c.k===f&&c.kt===t):null;
 hist4.push({b:Int8Array.from(B4),turn:s,half:half4,last:lastMv,n:moves4.length});
 F4.make(B4,m);const promo=F4.typeOf(p)===0&&F4.promoSq(s,t);half4=(cap||F4.typeOf(p)===0)?0:half4+1;
 const chk=[1,3].some(k=>F4.inCheck(B4,(s+k)%4));turn4=(s+1)%4;legal4=F4.legal(B4,turn4);
 const mate=!legal4.length&&F4.inCheck(B4,turn4),stale=!legal4.length&&!mate,draw=stale||half4>=200;
 const san=cs?(cs.emp.length===3?'O-O-O':'O-O')+(mate?'#':chk?'+':''):(F4.typeOf(p)?F4.T[F4.typeOf(p)].toUpperCase():'')+name4(f)+(cap?'x':'-')+name4(t)+(promo?'=Q':'')+(mate?'#':chk?'+':'');
 moves4.push({s,san,cap:cap?F4.T[F4.typeOf(cap)]:null,f,t});if(mate||chk&&legal4.length<=3)mateNear=mateNear||mate;
 sel=null;busy=true;botAnim=!byPlayer;lastMv={from:f,to:t};setStatus(`${FN[fac4[s]]} (${SEATN[s]}) > ${san}`);
 const end=anim4(f,t,cap,promo,s,cs);if(cine&&(!byPlayer||cap)&&!mate)startCine({to:t,captured:cap},end);else if(cap&&!mate)bulletCam(t,3,end);
 if(!mate&&!draw&&!hum4(turn4))ask4();
 at(end,0,()=>{},()=>{busy=false;aud(A=>{const c=[0,1,2,3].some(k=>F4.inCheck(B4,k))&&!mate;if(c)A.S.check();A.music.tension(c?.8:.3);});if(cmdOn()){const ch=[0,1,2,3].filter(k=>F4.inCheck(B4,k)&&!(mate&&k===turn4));CMD.panic(ch);if(ch.length&&!mate&&Math.random()<.6)CMD.react(s,'chk');}if(mate){over=true;finale4(s,turn4,t);}else if(draw)end4(null,stale?'STALEMATE':'FIFTY-MOVE RULE');else updChapter();drawHL();updHUD();});
 drawHL();updHUD();sfxRadio();return true;}
function tryMove4(f,t){if(REVIEW||RPL)return false;const m=f*256+t;return legal4.includes(m)?apply4(m,true):false;}
function sfxRadio(){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.setValueAtTime(1400,t);o.frequency.setValueAtTime(1050,t+.05);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+.14);}
function phaseIdx(){let full,caps,mat=0;
 if(MODE==='duel'){const h=G.history({verbose:true});full=h.length/2;caps=h.filter(m=>m.captured).length;for(const r of G.board())for(const c of r)if(c&&c.type!=='p')mat+=VAL[c.type];}
 else{full=moves4.length/4*1.5;caps=moves4.filter(m=>m.cap).length/1.6;for(let i=0;i<196;i++){const p=B4[i];if(p&&F4.typeOf(p)>0&&F4.typeOf(p)<5)mat+=VAL[F4.T[F4.typeOf(p)]];}mat/=2;}
 let i=0;if(full>=5||caps>=1)i=1;if(full>=10||caps>=4)i=2;if(full>=16||caps>=8)i=3;if(full>=24||mat<=40)i=4;if(full>=34||mat<=22)i=5;if(mateNear)i=6;return i;}
function updChapter(force){const i=phaseIdx();if(force||i>chap){chap=force?i:Math.max(chap,i);setChapter(CHN[chap]);}}
const chEl=$('chapter'),ui=$('ui'),endEl=$('endcard'),startEl=$('start');
let chT=0;function setChapter(t){if(chEl.textContent===t&&chEl.style.opacity==='1')return;chEl.style.opacity=0;clearTimeout(chT);chT=setTimeout(()=>{chEl.textContent=t;chEl.style.opacity=1;},450);}
const stCv=$('status'),stG=stCv.getContext('2d',{willReadFrequently:true});
function setStatus(txt){let s=$('stxt');if(!s){s=document.createElement('div');s.id='stxt';stCv.after(s);stCv.style.display='none';}s.textContent=txt;}

// ---------- HUD ----------
const GL={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};const ord='qrbnp';const glyphs=a=>a.sort((x,y)=>ord.indexOf(x)-ord.indexOf(y)).map(t=>GL[t]).join('');
const capRow=(name,a,adv,col)=>{const c={};for(const t of a)c[t]=(c[t]||0)+1;const g=[...ord].filter(t=>c[t]).map(t=>`<em class="cg"${col?` style="color:${col}"`:''}>${GL[t]}${c[t]>1?`<sub>${c[t]}</sub>`:''}</em>`).join('');return `<b class="cn">${name}</b><span>${g}</span>${adv>0?`<i class="adv">+${adv}</i>`:''}`;};
function updHUD(){$('bsound').classList.toggle('on',soundOn);$('bcine').classList.toggle('on',cine);const ml=$('moves');
 if(MODE==='duel'){$('seats').innerHTML='';ml.innerHTML=movesHTML(false);ml.scrollTop=1e6;
  const cap={w:[],b:[]};for(const m of fullHv())if(m.captured)cap[m.color].push(m.captured);
  const sc=a=>a.reduce((s,t)=>s+VAL[t],0),dw=sc(cap.w)-sc(cap.b);
  $('capw').innerHTML=capRow(SN.w,cap.w,dw,FCOL[fac.b]);$('capb').innerHTML=capRow(SN.b,cap.b,-dw,FCOL[fac.w]);
  $('turn').textContent=over?'GAME OVER':(G.turn()===you?'YOUR MOVE':(()=>{const st=aiStyle();return st==='balanced'?`${lvName()} IS THINKING…`:`${lvName()} (${PER.STYLES[st].name.toUpperCase()}) IS THINKING…`;})())+' · '+SN[you]+' vs '+SN[you==='w'?'b':'w'];return;}
 $('seats').innerHTML=[0,2,1,3].map(s=>`<div class="seat${!over&&turn4===s?' on':''}" style="border-color:${FCOL[fac4[s]]}"><b style="color:${FCOL[fac4[s]]}">${FN[fac4[s]]}</b> · ${ROLE[s]} · ${SEATN[s]}${F4.inCheck(B4,s)?' · CHECK':''}</div>`).join('');
 let s='';for(let i=0;i<moves4.length;i+=4){s+=`<div><i>${i/4+1}.</i>`+moves4.slice(i,i+4).map((m,j)=>`<span class="mv" data-i="${i+j}" style="color:${FCOL[fac4[m.s]]}">${m.san}</span>`).join(' ')+'</div>';}ml.innerHTML=s||'<div><i>—</i></div>';ml.scrollTop=1e6;
 const cap=[[],[]];for(const m of moves4)if(m.cap)cap[F4.TEAM[m.s]].push(m.cap);const sc=a=>a.reduce((s,t)=>s+VAL[t],0),d=sc(cap[0])-sc(cap[1]);
 $('capw').innerHTML=capRow(teamName(0),cap[0],d,null);$('capb').innerHTML=capRow(teamName(1),cap[1],-d,null);
 $('turn').textContent=over?'GAME OVER':(hum4(turn4)?'YOUR MOVE':`${FN[fac4[turn4]]} (${ROLE[turn4]}) IS THINKING…`)+' · '+LEVELS[lvl].name;}
function bind(id,f){$(id).addEventListener('click',e=>{e.stopPropagation();startAudio();f();});}
bind('bundo',()=>{if(!started||busy&&!over)return;if(PZ){setStatus('NO UNDO IN THE DAILY PUZZLE');return;}if(NET==='spec'){setStatus('SPECTATING · NO UNDO');return;}if(CMD){CMD.reset();setTimeout(()=>CMD&&CMD.react(MODE==='team'?0:cmdSeat(you),'oops'),60);}
 if(MODE==='team'){let k=-1;for(let i=hist4.length-1;i>=0;i--)if(NET==='hot4'||hist4[i].turn===0){k=i;break;}if(k<0)return;cancelEngine();tasks=[];SLOW=[];cineShot=null;const h=hist4[k];hist4.length=k;B4=Int8Array.from(h.b);turn4=NET==='hot4'?h.turn:0;half4=h.half;moves4.length=h.n;lastMv=h.last;legal4=F4.legal(B4,turn4);
  over=false;busy=false;hideEnd();mateNear=false;clearField();build4();sel=null;updChapter(true);setStatus('ORDERS REVISED');drawHL();updHUD();return;}
 const h=G.history().length;if(!h)return;cancelEngine();tasks=[];SLOW=[];cineShot=null;
 if(NET==='p2p'){setStatus('UNDO IS OFF IN ONLINE MATCHES');return;}let k=NET==='hot'?1:G.turn()===you?2:1;k=Math.min(k,h);for(let i=0;i<k;i++)G.undo();
 over=false;busy=false;hideEnd();mateNear=false;buildFromBoard();const hv=G.history({verbose:true});lastMv=hv[hv.length-1]||null;sel=null;updChapter(true);setStatus('ORDERS REVISED');if(NET==='hot')you=G.turn();drawHL();updHUD();if(!NET&&G.turn()!==you)askAI();});
bind('bresign',()=>{if(!started||over)return;if(NET==='spec'){specLeave();return;}if(MODE==='team')end4(1,`${FN[fac4[0]]} RESIGNED`,0);else{if(NET==='p2p')netSend({t:'resign'});endGame(you==='w'?'b':'w','RESIGNATION');}});
bind('bnew',()=>{showStart();});bind('endnew',()=>showStart());bind('endclose',()=>hideEnd());
bind('bflip',()=>{if(MODE==='duel')view=view==='w'?'b':'w';else view4=-view4;const o=camera.position.clone().sub(controls.target);o.x=-o.x;o.z=-o.z;camera.position.copy(controls.target).add(o);cineShot=null;});
bind('bsound',()=>{soundOn=!soundOn;applyVol();updHUD();});
bind('bcine',()=>{cine=!cine;if(!cine)endCine();updHUD();});

// ---------- start screen ----------
const PK={mode:'duel',odds:'none',dy:'us',de:'ir',dc:'w',t0:'us',t1:'ir',t2:'ru',t3:'cn'};
const rndF=(not)=>{const o=FK.filter(f=>f!==not);return o[Math.random()*o.length|0];};
function syncStart(){setTimeout(()=>{try{cmdPortraits();}catch(e){}},0);document.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('on',PK[b.dataset.g]===b.dataset.v));
 $('pduel').style.display=PK.mode==='duel'?'':'none';$('pteam').style.display=PK.mode==='team'?'':'none';
 $('ttl').textContent=PK.mode==='duel'?`${PK.dy==='rnd'?'???':FN[PK.dy]} vs ${PK.de==='rnd'?'???':FN[PK.de]}`:'2v2 TEAM WAR';
 $('tsub').textContent=PK.mode==='duel'?'A VOXEL CHESS SIMULATION':`${FN[PK.t0]} & ${FN[PK.t2]}  vs  ${FN[PK.t1]} & ${FN[PK.t3]}`;}
document.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>{startAudio();const g=b.dataset.g;let v=b.dataset.v;
 if(g[0]==='t'&&v==='rnd')v=FK[Math.random()*FK.length|0];PK[g]=v;
 if(g==='dy'&&v===PK.de&&v!=='rnd')PK.de=rndF(v);if(g==='de'&&v===PK.dy&&v!=='rnd')PK.dy=rndF(v);syncStart();}));
$('trand').addEventListener('click',()=>{startAudio();const s=[...FK].sort(()=>Math.random()-.5);for(let i=0;i<4;i++)PK['t'+i]=s[i];syncStart();});
function showStart(){cancelEngine();started=false;over=true;hideEnd();startEl.classList.add('live');startEl.style.opacity=1;$('hud').style.opacity=0;ui.style.opacity=0;controls.autoRotate=true;sel=null;drawHL();syncStart();}
document.querySelectorAll('[data-lvl]').forEach(b=>b.addEventListener('click',()=>{startAudio();lvl=+b.dataset.lvl;document.querySelectorAll('[data-lvl]').forEach(x=>x.classList.toggle('on',x===b));}));
$('begin').addEventListener('click',()=>{startAudio();campOp=null;NET=null;netClose();
 if(PK.mode==='team')return newTeam([PK.t0,PK.t1,PK.t2,PK.t3]);
 let y=PK.dy==='rnd'?rndF(PK.de==='rnd'?null:PK.de):PK.dy,e=PK.de==='rnd'?rndF(y):PK.de;if(e===y)e=rndF(y);
 const c=PK.dc==='r'?(Math.random()<.5?'w':'b'):PK.dc;ADQ=true;newGame(c,oddsFen(c),y,e);});
function enterMode(m){if(MODE!==m||!boardGrp){MODE=m;applyTheme(TH.id,false);}controls.maxDistance=m==='team'?44:32;}
function begin(){startEl.classList.remove('live');startEl.style.opacity=0;hideEnd();$('hud').style.opacity=1;ui.style.opacity=1;controls.autoRotate=false;homeCam();chEl.textContent='';updChapter(true);}
function prewarm(){if(!renderer||!scene||started)return;const rt=new THREE.WebGLRenderTarget(64,36,{depthBuffer:true});const jobs=[];
jobs.push(()=>{Promise.all([preloadBlenderPieces(),preloadBlenderScene()]).then(([ok,sok])=>{if(window.__dbg){if(ok)__dbg.blender={ready:true,bytes:blenderBytes()};__dbg.blenderSceneInfo=blenderSceneDebug();}});});
const draw=(extra)=>{if(started)return;const tmp=new THREE.Group();for(const o of extra||[]){o.frustumCulled=false;tmp.add(o);}scene.add(tmp);const hid=[];scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});const sm=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(rt);try{renderer.render(scene,camera);}finally{renderer.setRenderTarget(null);for(const o of hid)o.visible=false;scene.remove(tmp);renderer.shadowMap.needsUpdate=sm;}};
for(const f of new Set([fac.w,fac.b]))jobs.push(()=>{const l=[];for(const t of 'pnbrqk'){const G=makePieceGeo(f,t,useBlenderArt());for(const k in G)if(G[k]&&G[k].isBufferGeometry){const m=new THREE.Mesh(G[k],k==='body'?pieceMat(you,G):(G.blender?pieceMat(you,G):VMAT));m.castShadow=m.receiveShadow=true;l.push(m);}}draw(l);});
jobs.push(()=>{if(started)return;const had=!!CMD;try{cmdSetup();draw();}catch(e){console.warn(e);}if(!had&&CMD&&!started)CMD.setVisible(false);});
jobs.push(()=>rt.dispose());const step=()=>{const j=jobs.shift();if(!j)return;j();setTimeout(step,60);};setTimeout(step,400);}
let RK=null,RKG=false,FF=null,ES=null;
function newGame(side,fen,yf,ef){try{if(SHOWC)scStop();}catch(e){}RKG=false;SEG=[];rpDrop();if(SPEC&&NET!=='spec'){srvTx({t:'unwatch'});SPEC=null;}if(!pzNext){pzClear();}pzNext=false;cancelEngine();enterMode('duel');if(yf){fac[side]=yf;fac[side==='w'?'b':'w']=ef;}you=side;view=side;STB=storyNext;storyNext=false;COOP=coopNext;coopNext=null;WARB=warNext;warNext=false;G=(WARB||STB||COOP)&&WARG?WARG:fen?new Chess(fen):new Chess();WARG=null;clearField();buildFromBoard();cmdSetup();over=false;busy=false;started=true;sel=null;lastMv=null;mateNear=false;chap=-1;cineShot=null;
 begin();setStatus(`SIMULATION START · ${SN[you]} vs ${SN[you==='w'?'b':'w']} · ${LEVELS[lvl].name}`);drawHL();updHUD();if(!NET&&G.turn()!==you)askAI();}
function newTeam(f4,setup,turn=0){rpDrop();pzClear();cancelEngine();WARB=warNext;warNext=false;enterMode('team');if(!w4)makeW4();fac4=f4.slice();B4=F4.initial();if(setup){B4.fill(0);for(const [i,p] of setup)B4[i]=p;}turn4=turn;R4START={setup:setup?setup.map(x=>x.slice()):null,turn};half4=0;hist4=[];moves4=[];legal4=F4.legal(B4,turn4);view4=1;
 clearField();build4();cmdSetup();over=false;busy=false;started=true;sel=null;lastMv=null;mateNear=false;chap=-1;cineShot=null;
 begin();setStatus(`TEAM SIMULATION · ${teamName(0)} vs ${teamName(1)} · ${LEVELS[lvl].name}`);drawHL();updHUD();if(!hum4(turn4))ask4();}
function homeCam(){const c=cmdOn();if(MODE==='team'){const s=view4;if(c){camera.position.set(0,18.2,20.6*s);controls.target.set(0,2.2,-1.1*s);}else{camera.position.set(0,15.6,15.4*s);controls.target.set(0,-.8,1.9*s);}}
 else{const s=view==='w'?1:-1;if(c){camera.position.set(0,10.9,12.7*s);controls.target.set(0,.55,-.55*s);}else{camera.position.set(0,7.9,10.3*s);controls.target.set(0,-.35,-.1*s);}}controls.update();}

// ---------- camera: orbit + optional cinematic cuts ----------
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=3.5;controls.maxDistance=24;controls.maxPolarAngle=1.42;controls.autoRotateSpeed=.6;controls.screenSpacePanning=true;
camera.position.set(0,8.4,10.2);controls.target.set(0,-.3,.4);controls.update();
let cineShot=null,saved=null;
function startCine(mv,end){if(!saved)saved={p:camera.position.clone(),t:controls.target.clone()};const f=A.pos(mv.to);
 cineShot={type:mv.captured?'close':'track',f,piece:pieces[mv.to],a:Math.atan2(camera.position.x-f.x,camera.position.z-f.z)+(rnd()-.5)*1.4,t0:now,until:end+.35,cut:true};}
// slow-motion capture camera: a low orbit around the impact while game time runs at ~30%
function bulletCam(sq,val,end){if(!(SET.slowcam||RPL&&RPL.reel)||cineShot||SET.speed===3||NET&&NET!=='hot4'&&!RPL||val<(RPL&&RPL.reel?1:3)||window.__noBullet)return false;
 if(!saved)saved={p:camera.position.clone(),t:controls.target.clone()};const f=A.pos(sq),T=Math.max(now,end-1.3);
 cineShot={type:'bullet',f,a:Math.atan2(camera.position.x-f.x,camera.position.z-f.z)+(rnd()<.5?-1:1)*.7,t0:now,until:end+.2,cut:true};
 SLOW.push([T+.32,T+1.05,val>=5?.22:.32]);bulletN++;return true;}
let bulletN=0;
function endCine(){cineShot=null;if(saved){camera.position.copy(saved.p);controls.target.copy(saved.t);saved=null;}controls.update();}
const dPos=new THREE.Vector3(),dLook=new THREE.Vector3(),cLook=new THREE.Vector3();
function cineCam(dt){const s=cineShot,l=now-s.t0;
 if(s.type==='track'){const m=s.piece.position;dLook.copy(m).setY(.45+m.y*.5);const ang=s.a+l*.05;dPos.set(m.x+Math.sin(ang)*4.3,1.8,m.z+Math.cos(ang)*4.3);}
 else if(s.type==='bullet'){const ang=s.a+l*.55,r=Math.max(1.55,2.6-l*.5);dLook.copy(s.f).setY(.38);dPos.set(s.f.x+Math.sin(ang)*r,.55+l*.08,s.f.z+Math.cos(ang)*r);}
 else{const ang=s.a+l*.09,r=s.type==='mate'?(s.hi?Math.max(1.9,2.4-l*.1):Math.max(2.4,3.4-l*.12)):2.3;dLook.copy(s.f).setY(s.hi?.18:.4);dPos.set(s.f.x+Math.sin(ang)*r,s.hi?Math.max(4.6,5.2-l*.15):1.1+l*.04,s.f.z+Math.cos(ang)*r);if(s.hi){dLook.x+=Math.sin(ang)*.75;dLook.z+=Math.cos(ang)*.75;}}
 if(s.cut||s.type==='mate'&&!s.started){camera.position.copy(dPos);cLook.copy(dLook);s.cut=false;s.started=true;}else{const k=1-Math.exp(-4*dt);camera.position.lerp(dPos,k);cLook.lerp(dLook,k);}camera.lookAt(cLook);}

// ---------- input: click or drag ----------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),ground=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
function pick(e,groundOnly){ndc.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ndc,camera);
 const gnd=ray.ray.intersectPlane(ground,hitP)?A.toSq(hitP):null;
 if(!groundOnly){const objs=Object.values(pieces).filter(p=>p!==drag?.p);const hits=ray.intersectObjects(objs,true);
  // 10.34: Blender pieces are taller — prefer the piece that actually sits on the ground square under the cursor
  const seen=[];for(const h of hits){let o=h.object;while(o.parent&&!o.userData.side)o=o.parent;let sq=null;for(const k in pieces)if(pieces[k]===o){sq=A.norm(k);break;}if(sq!=null&&!seen.includes(sq))seen.push(sq);}
  if(gnd!=null&&seen.includes(gnd))return gnd;
  const own=seen.find(sq=>A.own(sq));if(own!=null)return own;
  if(seen.length)return seen[0];}
 return gnd;}
const myTurn=()=>!REVIEW&&NET!=='spec'&&A.myTurn();
let drag=null,down=null;
const cvs=renderer.domElement;
const isTarget=x=>x!=null&&sel!=null&&A.targets(sel).some(m=>m.to===x);
cvs.addEventListener('pointerdown',e=>{if(e.button!==0)return;down={x:e.clientX,y:e.clientY};if(busy&&tasks.length&&started&&!(PSEL!=null||A.own(pick(e)))){skipAnim=true;}if(!myTurn())return;const sq=pick(e);if(sel!=null){const g=pick(e,true);if(g!=null&&sq!==g&&isTarget(g))return;}
 if(A.own(sq)){controls.enabled=false;sel=sq;drag={p:pieces[sq],sq,moved:false};drawHL();cvs.setPointerCapture(e.pointerId);}},true);
cvs.addEventListener('pointermove',e=>{if(drag){if(!drag.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)drag.moved=true;
  if(drag.moved){ndc.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ndc,camera);if(ray.ray.intersectPlane(ground,hitP)){drag.p.position.set(hitP.x,.42,hitP.z);const h=A.toSq(hitP);if(h!==hover){hover=h;drawHL();}}}}
 else if(myTurn()&&sel!=null){const h=pick(e,true);if(h!==hover){hover=h;drawHL();}}});
addEventListener('pointerup',e=>{controls.enabled=true;if(e.button!==0)return;
 if(drag){const d=drag;drag=null;hover=null;if(d.moved){const to=pick(e,true);d.p.position.copy(A.pos(d.sq));if(!(to!=null&&to!==d.sq&&A.move(d.sq,to)))drawHL();}return;}
 if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6||e.target!==cvs)return;if(!myTurn()){return;}
 let sq=pick(e);if(sel!=null){const g=pick(e,true);if(!isTarget(sq)&&isTarget(g))sq=g;if(sq!=null&&sq!==sel&&A.move(sel,sq))return;}sel=A.own(sq)?sq:null;drawHL();});
function tryMove(from,to){if(NET==='spec'){setStatus('SPECTATING · YOU CANNOT MOVE IN THIS MATCH');return false;}if(REVIEW||RPL||NET==='p2p'&&(G.turn()!==you||!netLinked))return false;const ms=G.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!ms.length)return false;
 if(ms.length>1&&ms[0].promotion){askPromo(from,to);return true;}return applyMove({from,to,promotion:ms[0].promotion},true);}
function askPromo(from,to){const el=$('promo');el.classList.add('live');el.style.opacity=1;el.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();el.classList.remove('live');el.style.opacity=0;if(b.dataset.p!=='x')applyMove({from,to,promotion:b.dataset.p},true);else{sel=null;drawHL();}});}
addEventListener('keydown',e=>{if(e.key==='Escape'){sel=null;drawHL();}if((e.key==='c'||e.key==='C')&&started){$('bcine').click();}if((e.key==='f'||e.key==='F')&&started)$('bflip').click();});

// ---------- main loop (THREE.Timer, connected to document for tab visibility) ----------
const timer=new THREE.Timer();timer.connect(document);let ft=0,fcount=0;
let fAvg=16,fAcc=0,lowFx=0;function autoRes(raw){if(window.__noAutoRes)return;fAvg+=(Math.min(raw,400)-fAvg)*.08;fAcc+=raw;if(fAcc<1200)return;fAcc=0;const o=dprMul;if(fAvg>45&&dprMul>(menuLive()?.75:.5))dprMul=Math.max(menuLive()?.75:.5,dprMul*.75);else if(fAvg>45&&!lowFx){lowFx=1;sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;}else if(fAvg<20&&lowFx){lowFx=0;sun.shadow.mapSize.set(2048,2048);sun.shadow.map?.dispose();sun.shadow.map=null;}else if(fAvg<20&&dprMul<1)dprMul=Math.min(1,dprMul/.85);if(o!==dprMul){renderer.setPixelRatio(DPR());composer.setPixelRatio?.(DPR());composer.setSize(innerWidth,innerHeight);}}
function frame(ms){requestAnimationFrame(frame);timer.update(ms);if(HL.__t0){const u=(performance.now()-HL.__t0)/520;if(u<1){const k=1+.32*(1-u)*(1-u);for(const c of HL.children)if(c.userData.pop)c.scale.set(k,1,k);}else if(u<1.2)for(const c of HL.children)if(c.userData.pop)c.scale.set(1,1,1);}if(window.__hqOn)return;const raw=Math.min(600,Math.max(0,timer.getDelta()*1000));autoRes(raw);const wdt=Math.min(.6,raw/1000)*(window.__ts||1)*(window.__hs?window.__hs(ms):1);const dt=wdt*rate(ft)*animMul();window.__sdt=dt;window.__gdt=dt;ft+=dt;const t=now=ft;
 const steps=Math.ceil(dt/.034);for(let s=0;s<steps;s++){const h=dt/steps;debris.update(h);smoke.update(h);sparks.update(h);}
 for(const c of craters){const age=t-c.t;if(age<9&&rnd()<dt*9*(1-age/9))smoke.emit(c.x+(rnd()-.5)*.3,.05,c.z+(rnd()-.5)*.3,(rnd()-.5)*.1,.35+rnd()*.25,(rnd()-.5)*.1,.1+rnd()*.08,0x4a4641,2.2);}
 if(SLOW.length>8)SLOW=SLOW.filter(s=>s[1]>t);
 boom.intensity*=Math.exp(-9*dt);
 cShadow();try{selGlow(t);GFX.tick(dt);vfxSweep();}catch(e){}
 for(const p of idle){const d=p.userData,ph=d.ph;d.inner.scale.y=1+.014*Math.sin(t*2.2+ph);d.inner.position.y=(d.type==='n'?Math.abs(Math.sin(t*1.4+ph))*.015:0)+(t-slamT<.45?Math.sin(Math.PI*(t-slamT)/.45)*.11*(.55+.45*Math.sin(ph*7.3)):0);if(d.head)d.head.rotation.y=Math.sin(t*.45+ph)*.45*Math.max(0,Math.sin(t*.21+ph*2));}
 for(const f of flags){const p=f.geometry.attributes.position,b=f.geometry.userData.base;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.array[i*3+2]=Math.sin(x*11-t*7+y*3)*.06*(x/.58)+Math.sin(x*23-t*11)*.012*(x/.58);}p.needsUpdate=true;}
 if(cineShot){if(now<cineShot.until)cineCam(dt);else endCine();}else if(CAPP)capCam(wdt);else if(SHOWC)showCam(wdt);else if(DIRC&&RPL&&RPL.dir)dirCam(wdt);else if(!(window.__menuCam&&window.__menuCam(wdt)))controls.update(wdt);
 GFX.cine(!!cineShot&&!menuLive());if(GFX.dof.enabled)GFX.focusAt(camera.position.distanceTo(cineShot?cLook:controls.target),dt);
 if(world)world.update(ms/1000,wdt);WXR.update(wdt);liveTick(wdt);clkTick(ms);opnTick();runTasks(t,true);const cdt=wdt*Math.max(.25,Math.min(2.5,rate(ft)*animMul()));if(CMD)CMD.update(cdt);window.__cdt=cdt;
 // timeline tasks run after the commanders so carried pieces follow this frame's hand, not last frame's
 runTasks(t,false);
 if(window.__rec)window.__rec();if(glowTiles)glowTiles.material.color.setScalar(.75+.25*Math.sin(ms/700));grade.uniforms.time.value=ms/1000;if(!document.hidden&&!window.__skipR&&!coverSkip(ms))composer.render();if((++fcount&7)===0)thinkUI();}
setStatus('SIMULATION START');requestAnimationFrame(frame);
addEventListener('resize',()=>{grade.uniforms.px.value.set(1/innerWidth,1/innerHeight);renderer.setPixelRatio(DPR());composer.setPixelRatio?.(DPR());camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);GFX.setSize(innerWidth,innerHeight);});
enterMode('duel');buildFromBoard();showStart();updHUD();
window.__dbg={R:renderer,scene,camera,controls,P:{debris,smoke,sparks,fball,boom},G:()=>G,F4,state:()=>({mode:MODE,fen:G.fen(),busy,over,you,lvl,turn:G.turn(),engine:window.__engine,engine4:window.__engine4,hist:G.history(),chapter:chEl.textContent,end:endEl.style.opacity,endres:$('endres').textContent,endsub:$('endsub').textContent,fac:{...fac},
  turn4,moves4:moves4.map(m=>m.s+':'+m.san),fac4:fac4.slice(),checks:MODE==='team'?[0,1,2,3].filter(s=>F4.inCheck(B4,s)):[]}),
 newGame:(side,fen,l,yf,ef)=>{if(l!=null)lvl=l;newGame(side,fen,yf,ef);},
 war:()=>WAR,warb:()=>WARB,wsp:()=>G instanceof WarChess?{sp:G.specials(),fen:G.fen(),moves:G.moves()}:null,wtags:()=>Object.values(pieces).filter(p=>p.children.some(c=>c.userData.wtag)).length,end:(l,u)=>{over=true;cancelEngine();showEnd(l,u);},
 lg:()=>legal4.slice(),newTeam:(f4,setup,l,turn)=>{if(l!=null)lvl=l;newTeam(f4,setup,turn);},
 pick:(x,y,g)=>pick({clientX:x,clientY:y},g),scr:sq=>{const P=y=>{const v=A.pos(sq).setY(y).project(camera);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};};const pc=pieces[sq];if(!pc)return P(.02);const bb=new THREE.Box3().setFromObject(pc);for(let f=.2;f<=.95;f+=.05){const c=P(bb.min.y+(bb.max.y-bb.min.y)*f);if(pick({clientX:c.x,clientY:c.y})===A.norm(sq))return c;}return P(.3);},
 cam:(p,t)=>{camera.position.set(...p);controls.target.set(...t);controls.update();},
 spawn:(f,list)=>{clearField();for(const k in pieces)dropPiece(pieces[k]);pieces={};list.forEach((t,i)=>{pieces['x'+i]=makePiece(f,t,new THREE.Vector3((i-(list.length-1)/2)*1.1,0,0),0,'show');});},
 top:()=>{const s=MODE==='team'?view4:view==='w'?1:-1;camera.position.set(0,MODE==='team'?22:14,.01*s);controls.target.set(0,0,0);controls.update();}};
window.__ready=true;CMD_ART.mode=SET.cmdArt;WORLD_ART.get=worldGeo;WORLD_ART.on=SET.worldArt!=='voxel';preloadBlenderWorld().then(ok=>{if(ok&&SET.worldArt!=='voxel'){try{applyTheme(TH.id,false);}catch(e){console.warn(e);}}ensureWorld(HQ_KINDS).then(()=>prefetchWorld());});preloadBlenderCmd().then(ok=>{if(window.__dbg)__dbg.cmdArt={ready:!!ok,bytes:cmdArtBytes()};if(ok&&SET.cmdArt!=='voxel'){try{cmdRebuildArt();}catch(e){console.warn(e);}}});Promise.all([preloadBlenderPieces(),preloadBlenderScene()]).then(([ok,sok])=>{if(ok){try{if(started){if(typeof FF3!=='undefined'&&FF3)ff3Sync(true);else if(MODE==='team')build4();else if(G)buildFromBoard();}}catch(e){}}try{if(sok)applyTheme(TH.id,false);}catch(e){}if(window.__dbg){__dbg.blender={ready:!!ok,bytes:blenderBytes()};__dbg.blenderSceneInfo=blenderSceneDebug();}}).catch(()=>{});prewarm();

// ---------- quality of life: settings, save/resume, speed/skip, hint, tooltip, review, PGN, help ----------
let REVIEW=null,skipAnim=false;const SPEEDS=[1,0,2.2,30],SPN=['1x','AI FAST','FAST','INSTANT'];let botAnim=false;
function animMul(){if(skipAnim&&!busy)skipAnim=false;if(skipAnim)return 30;const v=SPEEDS[SET.speed];return v===0?(botAnim&&busy?1.35:1):v||1;}
function thinkUI(){const t=$('turn');t.classList.toggle('think',/THINKING/.test(t.textContent));t.classList.toggle('mine',/^YOUR MOVE/.test(t.textContent));}
function deckApply(){const deck=SET.deck==='auto'?(/steam deck|steamos/i.test(navigator.userAgent)||(innerWidth<=1280&&innerHeight<=820&&matchMedia('(pointer:coarse)').matches)):!!SET.deck;document.documentElement.classList.toggle('deck',deck);window.__deck=deck;}
addEventListener('resize',deckApply);
function applySet(){deckApply();try{if(I18N.getLang()!==SET.lang||!applySet._l){applySet._l=1;I18N.setLang(SET.lang);}}catch(e){}try{promptMode='';setPrompts(gpId?'gp':'kb');}catch(e){}soundOn=SET.sound;applyVol();applyGfx();cine=SET.cine;grade.uniforms.grain.value=SET.grain?.035:0;
 if(!SET.bars)grade.uniforms.bars.value=0;lvl=SET.lvl;document.querySelectorAll('[data-lvl]').forEach(x=>x.classList.toggle('on',+x.dataset.lvl===lvl));
 if(SET.pk)Object.assign(PK,SET.pk);coordMeshes.forEach(m=>m.visible=SET.coords);$('bspeed').textContent='ANIM '+SPN[SET.speed];$('bcoord').classList.toggle('on',SET.coords);
 $('bcmd').classList.toggle('on',SET.cmd);$('bcarry').textContent=SET.carry?'HAND-CARRY':'HOP';$('btalk').classList.toggle('on',SET.talk);$('bself').textContent='YOU: '+(SET.self==='hands'?'HANDS':'FULL');
 if(CMD){CMD.selfMode=SET.self;CMD.setVisible(SET.cmd);}updHUD();}
function captureSet(){SET.sound=soundOn;SET.cine=cine;SET.grain=grade.uniforms.grain.value>0;SET.bars=grade.uniforms.bars.value>0;SET.lvl=lvl;SET.pk={...PK};saveSet();}
addEventListener('click',()=>setTimeout(captureSet,0));addEventListener('keyup',()=>setTimeout(captureSet,0));
// save / resume
function saveGame(){try{if(NET||WARB||STB)return;if(!started||over||REVIEW){if(over&&started)localStorage.removeItem('vcs.save');return;}
 const d=MODE==='duel'?{mode:'duel',pgn:G.pgn(),seg:SEG,fac:{...fac},you,lvl}:{mode:'team',b:Array.from(B4),turn4,half4,moves4,fac4,lvl,hist:hist4.slice(-40).map(h=>({...h,b:Array.from(h.b)}))};
 localStorage.setItem('vcs.save',JSON.stringify(d));}catch(e){}}
function loadSave(){try{return JSON.parse(localStorage.getItem('vcs.save')||'null');}catch(e){return null;}}
function resumeGame(){const d=loadSave();if(!d)return;lvl=d.lvl??lvl;
 if(d.mode==='duel'){const g=new Chess();g.loadPgn(d.pgn);newGame(d.you,null,d.fac[d.you],d.fac[d.you==='w'?'b':'w']);G=g;SEG=Array.isArray(d.seg)?d.seg:[];cancelEngine();fac={...d.fac};clearField();buildFromBoard();const hv=G.history({verbose:true});lastMv=hv[hv.length-1]||null;updChapter(true);drawHL();updHUD();setStatus('SIMULATION RESUMED');if(G.turn()!==you&&!G.isGameOver())askAI();}
 else{newTeam(d.fac4,null,0);cancelEngine();B4=Int8Array.from(d.b);turn4=d.turn4;half4=d.half4;moves4=d.moves4;hist4=(d.hist||[]).map(h=>({...h,b:Int8Array.from(h.b)}));legal4=F4.legal(B4,turn4);clearField();build4();
  const l=moves4[moves4.length-1];lastMv=null;updChapter(true);drawHL();updHUD();setStatus('TEAM SIMULATION RESUMED');if(!hum4(turn4))ask4();}}
const _updHUD=updHUD;updHUD=function(){_updHUD();saveGame();if(MODE==='duel'&&!REVIEW)decorateMoves();$('bhint').style.opacity=started&&!over&&myTurn()?1:.45;$('bpgn').style.display=MODE==='duel'?'':'none';};
const _showStart=showStart;showStart=function(){_showStart();pvKey='';$('resume').style.display=loadSave()?'inline-block':'none';previewStart();};
bind('resume',()=>resumeGame());
// start-screen preview: show the board for the chosen mode (fixes 8x8 board showing behind the 2v2 setup)
let pvKey='';function previewStart(){if(started)return;const k=PK.mode==='team'?'t'+[PK.t0,PK.t1,PK.t2,PK.t3].join():'d'+PK.dy+PK.de;if(k===pvKey)return;pvKey=k;clearField();
 if(PK.mode==='team'){enterMode('team');fac4=[PK.t0,PK.t1,PK.t2,PK.t3];B4=F4.initial();lastMv=null;build4();cmdSetup();}
 else{enterMode('duel');G=new Chess();SEG=[];lastMv=null;const y=PK.dy==='rnd'?'us':PK.dy,e=PK.de==='rnd'?(y==='ir'?'us':'ir'):PK.de;fac.w=y;fac.b=e;buildFromBoard();cmdSetup();}drawHL();}
const _syncStart=syncStart;syncStart=function(){_syncStart();previewStart();};
// speed / coords / help / pgn
bind('bspeed',()=>{SET.speed=(SET.speed+1)%4;saveSet();applySet();});
bind('bcoord',()=>{SET.coords=!SET.coords;saveSet();applySet();});
bind('bcmd',()=>{SET.cmd=!SET.cmd;saveSet();applySet();if(started&&!cineShot)homeCam();});bind('bcarry',()=>{SET.carry=!SET.carry;saveSet();applySet();});
bind('btalk',()=>{SET.talk=!SET.talk;saveSet();applySet();});bind('bself',()=>{SET.self=SET.self==='hands'?'full':'hands';saveSet();applySet();});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='k'||e.key==='K')$('bcmd').click();if(e.key==='b'||e.key==='B')$('btalk').click();});
function cmdPortraits(){const el=$('cmdp');if(!el)return;const rnd2=f=>f==='rnd'?null:f;const list=PK.mode==='team'?[[PK.t0,'YOU · SOUTH'],[PK.t1,'WEST'],[PK.t2,'ALLY · NORTH'],[PK.t3,'EAST']]:[[rnd2(PK.dy),'YOU'],[rnd2(PK.de),'AI']];
 el.innerHTML=list.map(([f,l])=>`<div class="cport">${f?`<img src="${portrait(f)}" alt="">`:'<div class="cq">?</div>'}<b>${f?FACS[f].name:'???'}</b><span>${l}</span></div>`).join('');}
bind('bkeys',()=>$('keys').classList.toggle('live'));bind('kclose',()=>$('keys').classList.remove('live'));
bind('knew',()=>{$('keys').classList.remove('live');showStart();});bind('kall',()=>{$('keys').classList.remove('live');keysSheet(true);});
{const kinfo=()=>{const el=$('kinfo');if(!el)return;let mv=0;try{mv=Math.ceil(G.history().length/2);}catch(e){}const t=I18N.t;const lvn=(typeof LEVELS!=='undefined'&&LEVELS[lvl])?LEVELS[lvl].name:'';
 el.innerHTML=`<div><small>${escH(t('Match'))}</small><b>${escH(MODE==='team'?t('2v2 team'):MODE==='duel'?t('1v1 duel'):String(MODE).toUpperCase())}</b></div><div><small>${escH(t('Sides'))}</small><b>${escH((SN&&SN.w||'')+' vs '+(SN&&SN.b||''))}</b></div><div><small>${escH(t('Move'))}</small><b>${mv||escH(t('Opening'))}</b></div>${lvn?`<div><small>${escH(t('Opponent'))}</small><b>${escH(lvn)}</b></div>`:''}`;};
 new MutationObserver(()=>{if($('keys').classList.contains('live')){kinfo();setTimeout(()=>$('kclose')?.focus(),30);}}).observe($('keys'),{attributes:true,attributeFilter:['class']});window.__kinfo=kinfo;}bind('kresign',()=>{$('keys').classList.remove('live');$('bresign').click();});
bind('bpgn',()=>{if(MODE!=='duel')return;G.setHeader?.('Event','Voxel Chess Simulation');G.setHeader?.('White',SN.w+(you==='w'?' (You)':' (AI '+LEVELS[lvl].name+')'));G.setHeader?.('Black',SN.b+(you==='b'?' (You)':' (AI '+LEVELS[lvl].name+')'));
 const t=fullPGN();window.__pgn=t;const ok=()=>setStatus('PGN COPIED TO CLIPBOARD');const fb=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/x-chess-pgn'}));a.download='voxel-chess.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);setStatus('PGN DOWNLOADED');};
 try{navigator.clipboard.writeText(t).then(ok,fb);}catch(e){fb();}});
// hint: Stockfish (1v1) or the team engine (2v2)
let hintMv=null,hintKey=0;function showHint(from,to){hintMv={from,to};sel=from;drawHL();setStatus(`HINT · ${String(from).toUpperCase()} → ${String(to).toUpperCase()}`);}
bind('bhint',()=>{if(!started||over||!myTurn()||busy)return;if(PZ&&PZ.tw.nohint){setStatus('RADIO SILENCE · HINTS ARE JAMMED');return;}if(PZ)PZ.hinted=true;setStatus('INTEL ANALYSING…');
 if(MODE==='duel'){const fen=G.fen(),cb=u=>{if(G.fen()!==fen||!u||u==='(none)')return;const sq=u.slice(0,2);showHint(sq,u.slice(2,4));};
  if(eng&&!engCb){engCb=cb;inflight++;engPV=null;eng.postMessage('setoption name Skill Level value 20');eng.postMessage('setoption name MultiPV value 1');eng.postMessage('position fen '+fen);eng.postMessage('go depth 12 movetime 900');}else cb(jsBest({depth:3}));}
 else if(w4&&!w4busy){hintKey++;w4.postMessage({id:-1,hint:hintKey,b:Array.from(B4),s:0,lvl:3,avoid:avoid4(0)});}
 else{const snap=Int8Array.from(B4);setTimeout(()=>{const m=F4.best(snap,0,3);if(m!=null&&hum4(turn4))showHint(m>>8,m&255);},20);}});
const _drawHL=drawHL;drawHL=function(){_drawHL();if(PSEL!=null){mark(PSEL,HM.pre);for(const q of preTargets(PSEL))mark(q,HM.pre,.3);}if(PRE){mark(PRE.from,HM.pre);mark(PRE.to,HM.pre);}if(hintMv&&sel!==hintMv.from)hintMv=null;if(hintMv)mark(hintMv.to,HM.last);};
// hover tooltip: role + faction
const RN={p:'PAWN · INFANTRY',n:'KNIGHT · CAVALRY',b:'BISHOP · OFFICER',r:'ROOK · ARMOUR',q:'QUEEN · STANDARD BEARER',k:'KING · GENERAL'};const tipEl=$('tip');let tipT=0;
cvs.addEventListener('pointermove',e=>{if(drag||!started&&!REVIEW){tipEl.style.opacity=0;return;}const n=performance.now();if(n-tipT<60)return;tipT=n;
 ndc.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObjects(Object.values(pieces),true)[0];
 if(!h){tipEl.style.opacity=0;return;}let o=h.object;while(o.parent&&!o.userData.side)o=o.parent;const u=o.userData;if(!u.type){tipEl.style.opacity=0;return;}
 const own=MODE==='team'?(u.side==='s0'?' · YOU':u.side==='s2'?' · ALLY':' · ENEMY'):(u.side===you?' · YOU':' · AI');
 tipEl.innerHTML=`<b style="color:${FCOL[u.fac]||'#fff'}">${FN[u.fac]}</b> ${RN[u.type]}${own}`;tipEl.style.left=(e.clientX+14)+'px';tipEl.style.top=(e.clientY+12)+'px';tipEl.style.opacity=1;});
cvs.addEventListener('pointerleave',()=>tipEl.style.opacity=0);
// move-list review (1v1, read-only)
function decorateMoves(){const ml=$('moves');ml.innerHTML=movesHTML(true);ml.scrollTop=1e6;}
$('moves').addEventListener('click',e=>{const t=e.target.closest('.mv');if(!t)return;e.stopPropagation();reviewAt(+t.dataset.i);});
function reviewAt(i){if(MODE==='team')return reviewAt4(i);if((busy&&!over)||(!over&&G.turn()!==you))return;const hv=G.history({verbose:true});if(i>=(SEG.length?TL().length:hv.length)-1){return liveView();}i=Math.max(-1,i);
 if(SEG.length&&!(G instanceof WarChess)){const T=TL(),g=new Chess(i<0?tlStart():T[i].fen);REVIEW={g:G,i};tasks=[];const keep=G;G=g;clearField();buildFromBoard();lastMv=i>=0&&T[i].m||null;G=keep;sel=null;drawHL();
  $('review').style.display='block';document.querySelectorAll('#moves .mv').forEach(x=>x.classList.toggle('cur',+x.dataset.i===i));setStatus(`REVIEW · ${i>=0&&T[i].ev?T[i].san.toUpperCase():'MOVE '+(i+1)} · ${i+1} OF ${T.length}`);return;}
 const live=REVIEW?REVIEW.g:G;const all=live.history({verbose:true});const g=live instanceof WarChess?new WarChess(live.stk[0]?.fen,live.stk[0]?.sp):new Chess(all[0]?.before);for(let k=0;k<=i;k++)g.move(all[k].san);
 REVIEW={g:live,i};tasks=[];const keep=G;G=g;clearField();buildFromBoard();lastMv=all[i]||null;G=keep;sel=null;drawHL();
 $('review').style.display='block';document.querySelectorAll('#moves .mv').forEach(x=>x.classList.toggle('cur',+x.dataset.i===i));setStatus(`REVIEW · MOVE ${i+1} OF ${all.length}`);}
function reviewAt4(i){if((busy&&!over)||(!over&&!hum4(turn4)))return;const n=moves4.length;if(i>=n-1)return liveView();i=Math.max(-1,i);
 const h=hist4.find(x=>x.n===i+1);if(!h){setStatus('REVIEW · OLDER MOVES NOT IN SAVE');return;}
 REVIEW={i,team:true};tasks=[];const keep=B4;B4=h.b;clearField();build4();B4=keep;const mv=moves4[i];lastMv=mv&&mv.f!=null?{from:mv.f,to:mv.t}:null;sel=null;drawHL();
 $('review').style.display='block';document.querySelectorAll('#moves .mv').forEach(x=>x.classList.toggle('cur',+x.dataset.i===i));setStatus(`REVIEW · MOVE ${i+1} OF ${n}`);}
function liveView(){if(!REVIEW)return;REVIEW=null;$('review').style.display='none';clearField();if(MODE==='team'){build4();const mv=moves4[moves4.length-1];lastMv=mv&&mv.f!=null?{from:mv.f,to:mv.t}:null;}else{buildFromBoard();const hv=G.history({verbose:true});lastMv=hv[hv.length-1]||null;}sel=null;drawHL();updHUD();setStatus('BACK TO LIVE');}
$('rvlive').addEventListener('click',e=>{e.stopPropagation();liveView();});
// keys
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if($('promo')?.classList.contains('live'))return;if(typeof oneKey==='function'&&oneKey(e))return;const k=e.key;
 if(k==='Escape'&&(PRE||PSEL!=null)){clearPre('PREMOVE CANCELLED');e.stopImmediatePropagation();return;}
 if(k==='Escape'){if($('keys').classList.contains('live'))$('keys').classList.remove('live');else if(sel==null&&started)$('keys').classList.add('live');}
 if(k==='/')$('keys').classList.toggle('live');
 if(k==='t'||k==='T'){const i=THEMES.findIndex(t=>t.id===TH.id);applyTheme(THEMES[(i+(e.shiftKey?-1:1)+THEMES.length)%THEMES.length].id);flashTheme();}
 if(k==='n'||k==='N'){grade.uniforms.nvg.value=grade.uniforms.nvg.value?0:1;}
 if(!started)return;if(k==='h'||k==='H')$('bhint').click();if(k==='x'||k==='X')$('bcoord').click();if(k==='s'||k==='S')$('bspeed').click();if(k==='m'||k==='M')$('bsound').click();
 if(k==='ArrowLeft'||k==='ArrowRight'){const n=MODE==='duel'?G.history().length:moves4.length,cur=REVIEW?REVIEW.i:n-1;reviewAt(cur+(k==='ArrowLeft'?-1:1));}},true);
// tab visibility handled by THREE.Timer.connect(document)
// leak guard: dispose per-board flag textures / pools are reused; expose counters for tests
window.__mem=()=>({geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,dyn:dyn.children.length,idle:idle.length,flags:flags.length});
applySet();showStart();
Object.assign(window.__dbg,{coop:i=>coopStart(i),coopH:()=>COOPH&&JSON.parse(JSON.stringify(COOPH)),card:i=>coopPlay(i),tech:()=>TECH.load(localStorage),techUnlock:id=>TECH.unlock(localStorage,id),techMenu:()=>techMenu(),coopSt:()=>COOP?{id:COOP.id,seat:coopSeat(G.history().length),fx:{...coopFx},sp:G.specials?G.specials():null}:null,coopMenu:()=>coopMenu(),radio:(i,e)=>CMD?CMD.radio(i,e):null,lip:i=>{const c=CMD&&CMD.get(i);return c?{talk:c.talk,lip:c.lipL||null,jaw:c.state&&0}:null},cmd:()=>CMD,cmdState:()=>CMD?CMD.list.map(c=>({fac:c.fac,grab:!!c.grab,far:!!c.grab?.far,think:!!c.state.think,panic:!!c.state.panic,mated:!!c.state.mated,elim:!!c.state.elim,react:c.react?.k||null,bub:c.el.style.opacity==='1'?c.el.textContent:''})):[],tryMove:(f,t)=>tryMove(f,t),vox:sq=>{const B=boardVox;if(!B)return null;const p=sqPos(sq);return {n:B.list.length,s1:B.list.filter(e=>e[4]===1).length,near:B.list.filter(e=>e[4]===1&&Math.hypot(e[0]-p.x,e[2]-p.z)<.42).length,p:[p.x,p.z],e0:B.list[0]};},pcs:()=>Object.fromEntries(Object.entries(pieces).map(([k,p])=>[k,p.userData.side+p.userData.type])),set:()=>({...SET}),review:i=>reviewAt(i),live:()=>liveView(),resume:()=>resumeGame(),save:()=>loadSave(),hint:()=>hintMv,anim:()=>animMul()});

// ---------- premove (queue one move while the AI thinks or animates) ----------
let PRE=null,PSEL=null;HM.pre=hm(0xd23c3c);HM.pre.opacity=.55;
const preOK=()=>started&&!over&&!REVIEW&&!myTurn()&&(MODE==='duel'?true:true);
function preTargets(sq){const out=[];let x,y,t,ok,nm,pd;
 if(MODE==='duel'){const c=G.get(sq);if(!c)return out;x='abcdefgh'.indexOf(sq[0]);y=+sq[1]-1;t=c.type;ok=(a,b)=>a>=0&&b>=0&&a<8&&b<8;nm=(a,b)=>'abcdefgh'[a]+(b+1);pd=[0,you==='w'?1:-1];}
 else{const p=B4[sq];if(!p)return out;x=sq%14;y=sq/14|0;t=F4.T[F4.typeOf(p)];ok=(a,b)=>a>=0&&b>=0&&a<14&&b<14&&F4.VALID[b*14+a]===1;nm=(a,b)=>b*14+a;pd=[0,1];}
 const add=(a,b)=>{if(ok(a,b))out.push(nm(a,b));};
 if(t==='p'){add(x,y+pd[1]);const home=MODE==='duel'?(you==='w'?y===1:y===6):y===1;if(home)add(x,y+2*pd[1]);add(x-1,y+pd[1]);add(x+1,y+pd[1]);return out;}
 const N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],D=[[1,1],[1,-1],[-1,1],[-1,-1]],O=[[1,0],[-1,0],[0,1],[0,-1]];
 const dirs=t==='n'?N:t==='b'?D:t==='r'?O:D.concat(O),slide='brq'.includes(t);
 for(const [dx,dy] of dirs){let a=x+dx,b=y+dy;while(ok(a,b)){add(a,b);if(!slide)break;a+=dx;b+=dy;}}
 if(t==='k'){if(MODE==='duel'){if(x===4&&y===(you==='w'?0:7)){add(6,y);add(2,y);}}else for(const c of F4.CS[0])if(c.k===sq)out.push(c.kt);}
 return out;}
function clearPre(msg){const had=PRE||PSEL!=null;PRE=null;PSEL=null;drawHL();if(had&&msg)setStatus(msg);}
const preName=q=>MODE==='duel'?q.toUpperCase():name4(q).toUpperCase();
addEventListener('pointerup',e=>{if(e.button!==0||!preOK()||drag||e.target!==cvs||!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)return;
 const g=pick(e,true),p=pick(e);
 if(PSEL!=null){const tg=preTargets(PSEL),to=tg.includes(p)?p:tg.includes(g)?g:null;if(to!=null){PRE={from:PSEL,to};PSEL=null;drawHL();setStatus(`PREMOVE · ${preName(PRE.from)} → ${preName(to)} · RIGHT-CLICK/ESC CANCELS`);return;}}
 const sq=A.own(p)?p:A.own(g)?g:null;if(sq!=null){PSEL=sq===PSEL?null:sq;PRE=null;}else{PSEL=null;}drawHL();});
cvs.addEventListener('contextmenu',e=>{if(PRE||PSEL!=null){e.preventDefault();clearPre('PREMOVE CANCELLED');}});
cvs.addEventListener('pointerdown',e=>{if(e.button===2&&(PRE||PSEL!=null))clearPre('PREMOVE CANCELLED');});
function runPre(){if(!started||over){if(PRE||PSEL!=null){PRE=null;PSEL=null;}return;}
 if(!PRE||!myTurn())return;const {from,to}=PRE;PRE=null;PSEL=null;let ok=false;
 if(MODE==='duel'){const ms=G.moves({square:from,verbose:true}).filter(m=>m.to===to);if(ms.length)ok=applyMove({from,to,promotion:ms.find(m=>m.promotion==='q')?'q':undefined},true);}
 else ok=tryMove4(from,to);
 if(!ok){drawHL();setStatus('PREMOVE DISCARDED · NO LONGER LEGAL');}}
setInterval(runPre,30);
Object.assign(window.__dbg,{b4:()=>Array.from(B4),move4:(f,t)=>tryMove4(f,t),pre:()=>PRE&&{...PRE},psel:()=>PSEL,setPre:(f,t)=>{PRE={from:f,to:t};drawHL();},preT:sq=>preTargets(sq),clearPre:()=>clearPre(''),castleRights:()=>Array.from(B4.slice(196))});

// ---------- theme picker (start screen swatches, HUD menu, quality) ----------
function swatch(T){const h=c=>'#'+c.toString(16).padStart(6,'0');return `linear-gradient(180deg,${h(T.sky[0])} 0%,${h(T.sky[1])} 38%,${h(T.sky[2])} 52%,transparent 52%),repeating-conic-gradient(${h(T.tiles.L[0])} 0 25%,${h(T.tiles.D[0])} 0 50%) 0 0/50% 30%`;}
function themeButtons(el,cls){el.innerHTML='';for(const T of [...THEMES,{id:'random',name:'Random',desc:'Surprise me'}]){const b=document.createElement('button');b.className='b '+cls;b.dataset.th=T.id;b.title=T.name+' — '+T.desc;
  b.innerHTML=T.sky?`<i style="background:${swatch(T)}"></i><span>${T.name}</span>`:`<i style="background:conic-gradient(#e33,#fd3,#3d6,#39f,#c3f,#e33)"></i><span>RANDOM</span>`;
  if(PG.themeLocked(T.id)){b.classList.add('lock');b.title=T.name+' — unlocks at Commander Level '+PG.themeLevel(T.id);b.querySelector('span').textContent='🔒 LV '+PG.themeLevel(T.id);}
  b.addEventListener('click',e=>{e.stopPropagation();startAudio();if(PG.themeLocked(T.id)){UIS&&UIS('click');const el=$('thname');if(el){el.innerHTML=`<b>${T.name.toUpperCase()} · LOCKED</b><br>Reach Commander Level ${PG.themeLevel(T.id)} to unlock`;el.style.opacity=1;clearTimeout(thTO);thTO=setTimeout(()=>el.style.opacity=0,2200);}return;}applyTheme(T.id);flashTheme();});el.appendChild(b);}
 el.querySelectorAll('[data-th]').forEach(b=>b.classList.toggle('on',b.dataset.th===TH.id));}
let thTO;function flashTheme(){const el=$('thname');if(!el)return;el.innerHTML=`<b>${TH.name.toUpperCase()}</b><br>${TH.desc}`;el.style.opacity=1;clearTimeout(thTO);thTO=setTimeout(()=>el.style.opacity=0,2200);}
if($('thgrid'))themeButtons($('thgrid'),'th');if($('thgrid'))$('thgrid').querySelectorAll('.th').forEach(b=>{if(!b.title)b.title=b.textContent.trim();});if($('thmenu'))themeButtons($('thmenu'),'th');
document.querySelectorAll('[data-q]').forEach(b=>{b.classList.toggle('on',b.dataset.q===SET.q);b.addEventListener('click',()=>{SET.q=b.dataset.q;document.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x.dataset.q===SET.q));applyTheme(TH.id);});});
if($('bthm')){$('bthm').addEventListener('click',()=>$('thpanel').classList.toggle('live'));$('bthm').textContent='THEME · '+TH.name.toUpperCase();}
if($('thclose'))$('thclose').addEventListener('click',()=>$('thpanel').classList.remove('live'));
if($('bnvg'))$('bnvg').addEventListener('click',()=>{grade.uniforms.nvg.value=grade.uniforms.nvg.value?0:1;});
Object.assign(window.__dbg,{bakePortraits:async()=>{await preloadBlenderCmd();return bakePortraitsAll();},worldArtInfo:()=>{const decoded=worldDecoded();let bl=0,vx=0;world?.grp.traverse(o=>{if(o.isMesh){if(o.geometry?.userData?.blender)bl++;else vx++;}});return {decoded,ready:worldReady(),on:WORLD_ART.on,bytes:worldBytes(),kinds:worldKinds(),blenderMeshes:bl,otherMeshes:vx,theme:TH.id};},cmdArtInfo:()=>({ready:cmdArtReady(),mode:CMD_ART.mode,bytes:cmdArtBytes(),cmds:CMD?CMD.list.map(c=>({fac:c.fac,blender:!!c.geo?.blender,chair:!!c.chair?.userData?.blender})):[],pos:CMD?CMD.list.map(c=>{const v=new THREE.Vector3();(c.body||c.chair).getWorldPosition(v);return [v.x,v.y,v.z];}):[],offRig:(WR.off||[]).filter(o=>o.userData.mix).length,clips:(WR.off||[]).find(o=>o.userData.mix)?.userData.mix.clips||[]}),blenderScene:()=>blenderSceneDebug(),sceneBytes:()=>sceneBytes(),theme:id=>applyTheme(id),themes:()=>THEMES.map(t=>t.id),cur:()=>TH.id,cam:(x,y,z,tx,ty,tz)=>{if(Array.isArray(x)){[tx,ty,tz]=y;[x,y,z]=x;}camera.position.set(x,y,z);controls.target.set(tx,ty,tz);controls.update();},nvg:v=>grade.uniforms.nvg.value=v,V3:THREE.Vector3,home:()=>homeCam()});

// ================= MILESTONE 1: main menu · settings · save slots =================
function applyVol(){if(!AC)return;master.gain.value=soundOn?.62*SET.vol:0;sfxBus.gain.value=SET.sfx;musBus.gain.value=.55*SET.music;voiceBus.gain.value=SET.talk?1.4*SET.voice:0;uiBus.gain.value=.8*SET.ui;if(ambOut)ambOut.gain.value=SET.ambv??1;}
function syncMusic(){if(musOwn())return;const m=$('menu').classList.contains('live')||!started;if(window.__jbox)return;aud(A=>A.music.set(m?'menu':over?null:(SET.bscore==='battle'?'battle':'game')));}
function applyGfx(){GFX.apply(SET,{cine:!!cineShot});grade.uniforms.cl.value=SET.ao?.6:0;CSH.visible=!!SET.shadows&&(SET.shq|0)>=1;smaa.enabled=!!SET.aa;grade.uniforms.lens.value=SET.lens?1:0;renderer.toneMappingExposure=1.0*TH.exp*GFX.expMul();WXR.relight();scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined&&o.castShadow!==undefined){}});
 if(camera.fov!==SET.fov){camera.fov=SET.fov;camera.updateProjectionMatrix();}controls.rotateSpeed=SET.orbit;controls.zoomSpeed=SET.orbit;
 renderer.setPixelRatio(DPR());composer.setPixelRatio?.(DPR());composer.setSize(innerWidth,innerHeight);}
const SLOTS=3,slotKey=i=>'vcs.slot.'+i;
function slotData(){if(!started||REVIEW)return null;return MODE==='duel'?{mode:'duel',pgn:G.pgn(),seg:SEG,fac:{...fac},you,lvl,over}:{mode:'team',b:Array.from(B4),turn4,half4,moves4,fac4,lvl,hist:hist4.slice(-40).map(h=>({...h,b:Array.from(h.b)}))};}
function slotInfo(i){try{return JSON.parse(localStorage.getItem(slotKey(i))||'null');}catch(e){return null;}}
function saveSlot(i){const d=slotData();if(!d)return false;
 d.meta={t:Date.now(),label:d.mode==='duel'?`1v1 ${FN[d.fac.w]} vs ${FN[d.fac.b]} · ${G.history().length} moves`:`2v2 ${d.fac4.map(f=>FN[f]).join('/')} · ${d.moves4.length} plies`,theme:TH.id};
 try{localStorage.setItem(slotKey(i),JSON.stringify(d));return true;}catch(e){return false;}}
function loadSlot(i){const d=slotInfo(i);if(!d)return false;const keep=localStorage.getItem('vcs.save');localStorage.setItem('vcs.save',JSON.stringify(d));hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 $('hud').style.opacity=1;ui.style.opacity=1;controls.autoRotate=false;resumeGame();homeCam();setStatus('LOADED SLOT '+(i+1));return true;}
function fmtT(t){const d=new Date(t);return d.toLocaleDateString(undefined,{day:'2-digit',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});}
// ================= MENU UI (AAA pass): panes, tabs, sliders, confirm, loading, keyboard/gamepad nav, cinematic backdrop =================
const UIS=k=>aud(A=>A.UI[k]&&A.UI[k]());
const FNAME=FN;
function snapThumb(){try{composer.render();const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d');const s=renderer.domElement,ar=s.width/s.height;let sw=s.width,sh=s.height;if(ar>16/9)sw=sh*16/9;else sh=sw*9/16;g.drawImage(s,(s.width-sw)/2,(s.height-sh)/2,sw,sh,0,0,320,180);return c.toDataURL('image/jpeg',.62);}catch(e){return null;}}
const _saveSlot=saveSlot;saveSlot=function(i){const ok=_saveSlot(i);if(ok){try{const d=slotInfo(i);d.meta.thumb=snapThumb();localStorage.setItem(slotKey(i),JSON.stringify(d));}catch(e){}}return ok;};
// --- loading / fade screen ---
const TIPS=[['Engine counsel','Press <b>H</b> in game and the engine marks its best move for you.'],['Morale','Commanders react to every capture. Lose a queen and the whole table will hear about it.'],['Tempo','Click during any animation to skip it, or set animations to fast in Gameplay settings.'],['2v2 doctrine','Turns run clockwise: South, West, North, East. The first checkmate wins it for the team.'],['Camera','Press <b>C</b> for the cinematic camera and <b>T</b> to cycle through the 14 battlefields.'],['Logistics','Every move is autosaved. Continue always picks up exactly where you stopped.'],['Premoves','Queue your next move while the opponent thinks; it fires the instant your turn begins.'],['Promotion','A pawn reaching the last rank can become any piece. Press Q, R, B or N to choose instantly.'],['Intelligence','Open Review after a game to replay every move and see where the battle turned.'],['Records','Use Copy PGN to take the full game record to any chess analysis tool.'],['Hands-on','Turn on hand-carry and your commander physically moves your pieces across the board.'],['Field reports','New features and fixes are listed under Updates in the main menu.']];let tipI=Math.random()*TIPS.length|0;
function loading(stage,fn,hold=900){const L=$('loadscr');$('lsstage').textContent=stage;tipI=(tipI+1)%TIPS.length;const tp=TIPS[tipI];$('lstip').innerHTML=`<b>FIELD NOTE ${String(tipI+1).padStart(2,'0')} / ${TIPS.length} · ${tp[0]}</b>${tp[1]}`;const th=snapThumb();if(th)$('lsart').style.backgroundImage=`url(${th})`;L.classList.remove('on');void L.offsetWidth;L.classList.add('on');UIS('whoosh');
 setTimeout(()=>{try{fn&&fn();}finally{setTimeout(()=>L.classList.remove('on'),hold);}},260);}
// --- confirm modal ---
let confCb=null;function confirmBox(kick,title,text,yes,cb,warn=true){$('mconfk').textContent=kick;$('mconft').textContent=title;$('mconfp').textContent=text;$('mconfyes').textContent=yes;$('mconfyes').classList.toggle('warn',warn);$('mconfyes').classList.toggle('pri',!warn);
 confCb=cb;$('mconf').classList.add('on');UIS('deny');setTimeout(()=>navFocus($('mconfno')),30);}
function confClose(ok){$('mconf').classList.remove('on');const cb=confCb;confCb=null;if(ok&&cb){UIS('confirm');cb();}else UIS('back');navRefocus();}
$('mconfyes').addEventListener('click',e=>{e.stopPropagation();confClose(true);});$('mconfno').addEventListener('click',e=>{e.stopPropagation();confClose(false);});
// --- save slots ---
function renderSlots(){const el=$('slotlist');el.innerHTML='';const can=!!slotData();$('slothead').textContent=can?'Save / load':'Load game';$('slotcrumb').textContent=can?'Save / load':'Load game';
 for(let i=0;i<SLOTS;i++){const d=slotInfo(i),r=document.createElement('div');r.className='slot';r.dataset.slot=i;r.dataset.navrow='';
  const th=d&&d.meta.thumb?`style="background-image:url(${d.meta.thumb})"`:'';
  r.innerHTML=`<div class="th" ${th}>${d?'':'EMPTY'}</div><div class="sl"><div class="sn">Slot ${i+1}</div>${d?d.meta.label+'<br><small>'+fmtT(d.meta.t).toUpperCase()+(d.meta.theme?' · '+(themeById(d.meta.theme)?.name||d.meta.theme).toUpperCase():'')+'</small>':'<i>NO DATA</i>'}</div><div class="acts"></div>`;
  const acts=r.querySelector('.acts');
  const mk=(t,f,on,cls='')=>{const b=document.createElement('button');b.className='b '+cls;b.textContent=t;b.dataset.act=t.toLowerCase();if(!on)b.disabled=true;b.addEventListener('click',e=>{e.stopPropagation();f();});acts.appendChild(b);};
  mk('Save',()=>{const go=()=>{saveSlot(i);UIS('confirm');renderSlots();navFocus(el.querySelector(`[data-slot="${i}"] [data-act="save"]`));};if(d)confirmBox('Overwrite','Overwrite slot '+(i+1)+'?',`"${d.meta.label}" will be replaced by the current game.`,'Overwrite',go);else go();},can);
  mk('Load',()=>{UIS('select');doLoadSlot(i);},!!d,'pri');
  mk('Delete',()=>confirmBox('Delete save','Delete slot '+(i+1)+'?',`"${d.meta.label}" will be permanently removed. This cannot be undone.`,'Delete',()=>{localStorage.removeItem(slotKey(i));renderSlots();navRefocus();}),!!d,'warn');
  el.appendChild(r);}}
function doLoadSlot(i){NET=null;netClose();campOp=null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading('LOADING SLOT '+(i+1),()=>{loadSlot(i);});}
// --- settings ---
const OPT=[
 ['GRAPHICS','gfx','Graphics preset',[['low','Low'],['med','Medium'],['high','High'],['ultra','Ultra'],['epic','Epic'],['cine','Cinematic'],['custom','Custom']],'Sets every option below at once. Epic adds SMAA and the lens package on top of Ultra. Cinematic is Epic with always-on depth of field and filmic tone mapping, plus film grain, letterbox bars and the capture cam on every capture: made for watching and screenshots. Ultra is tuned for an RX 5700 XT-class card: 4096 soft shadows, ambient occlusion, bloom, AgX tone mapping and cinematic depth of field. Changing any single option switches to Custom.'],
 ['GRAPHICS','shq','Shadow quality',[[0,'Low'],[1,'Medium'],[2,'High'],[3,'Ultra']],'Shadow map resolution and softness. Ultra uses a 4096 map with wide soft penumbras.'],
 ['GRAPHICS','ibl','PBR lighting',[[true,'On'],[false,'Off']],'Image-based environment lighting, so metal, glass and polished stone pick up reflections and soft fill light.'],
 ['GRAPHICS','ao','Ambient occlusion',[[true,'On'],[false,'Off']],'GTAO contact shadows where pieces meet the board and in voxel creases. The most expensive effect.'],
 ['GRAPHICS','aa','Anti-aliasing',[[true,'SMAA'],[false,'Off']],'Subpixel morphological anti-aliasing: clean edges on voxels, pieces and HUD lines for a small cost.'],
 ['GRAPHICS','lens','Lens package',[[true,'On'],[false,'Off']],'Cinematic lens: subtle chromatic fringe at the edges, vignette and warm halation around highlights.'],
 ['GRAPHICS','bloom','Bloom',[[true,'On'],[false,'Off']],'Glow around fireballs, muzzle flashes, neon tiles and other bright light.'],
 ['GRAPHICS','dof','Depth of field',[['off','Off'],['cine','Cinematic'],['always','Always']],'Camera focus blur. Cinematic applies it only during cinematic and slow-motion capture shots.'],
 ['GRAPHICS','tm','Tone mapping',[['aces','ACES'],['agx','AgX'],['neutral','Neutral'],['filmic','Filmic']],'How bright light is compressed for the screen. AgX keeps colour in highlights; ACES is punchier.'],
 ['GRAPHICS','slowcam','Slow-mo captures',[[true,'On'],[false,'Off']],'On a big capture the camera swings around the impact in slow motion. Skipped at Instant speed and in online games.'],
 ['GRAPHICS','wx','Weather',WXO,'Rain, storms with lightning, snow, sandstorms or fog over the battlefield. Auto picks the weather that suits each theme; Live fronts lets the weather change on its own during a match. Particle density follows the graphics preset.'],
 ['GRAPHICS','tod','Time of day',TODO,'Lighting for dawn, midday, dusk or night. Theme keeps each theme\'s own lighting; Cycle moves slowly through the whole day.'],
 ['GRAPHICS','pieceArt','Piece models',[['blender','Blender'],['voxel','Classic voxel']],'Blender: bevelled PBR pieces with baked AO from Blender 5.3 (US, Iran, Russia, China). Classic voxel: the original procedural pieces. Other nations reuse the closest Blender kit.'],
 ['GRAPHICS','hqArt','Headquarters',[['blender','Blender'],['voxel','Classic voxel']],'Blender: Blender 5.3 Command Base with bevelled floor plates, ribbed pilasters, wardrobe, radio desk, crates, sandbags and blast door. Classic voxel: the original HQ set.'],
 ['GRAPHICS','worldArt','Distant scenery',[['blender','Blender'],['voxel','Classic voxel']],'Blender: Blender 5.3 mountains, volcano, pyramids, city skylines, vehicles, bevelled terrain blocks and all theme world props. Classic voxel: the original procedural landscape.'],
 ['GRAPHICS','cmdArt','Commanders & officers',[['blender','Blender'],['voxel','Classic voxel']],'Blender: Blender 5.3 commander figures and chairs on the live rig, plus rigged war-room officers with idle/reaction clips. Classic voxel: the original procedural figures.'],
 ['GRAPHICS','sceneArt','Board & war room',[['blender','Blender'],['voxel','Classic voxel']],'Blender: bevelled board tiles, theme props and war-room set from Blender 5.3. Classic voxel: the original procedural boards and bunker.'],
 ['GRAPHICS','q','World detail',[['low','Low'],['med','Medium'],['high','High']],'Density of the battlefield scenery around the table.'],
 ['GRAPHICS','res','Render scale',[[.6,'60%'],[.8,'80%'],[1,'100%']],'Internal resolution. Lower it on slower machines.'],
 ['GRAPHICS','flash','Lightning flashes',[['full','Full'],['soft','Soft'],['off','Off']],'Storm lightning brightness. Soft fades gently with no flicker; Off removes flashes entirely. Recommended for photosensitive players.'],
 ['GRAPHICS','shadows','Shadows',[[true,'On'],[false,'Off']],'Real-time shadows from the table lamp and sun.'],
 ['GRAPHICS','grain','Film grain',[[true,'On'],[false,'Off']],'Subtle photographic grain over the image.'],
 ['GRAPHICS','bars','Letterbox',[[true,'On'],[false,'Off']],'Cinematic black bars at the top and bottom of the screen.'],
 ['AUDIO','sound','Sound',[[true,'On'],[false,'Off']],'Master switch for all audio. M toggles it in game.'],
 ['AUDIO','vol','Master volume',[[0,'0'],[.25,'25'],[.5,'50'],[.8,'80'],[1,'100']],'Overall loudness.'],
 ['AUDIO','music','Music',[[0,'0'],[.35,'35'],[.7,'70'],[1,'100']],'Menu theme and the in-game score. Both are composed live.'],
 ['AUDIO','sfx','Effects',[[0,'0'],[.5,'50'],[1,'100']],'Pieces, captures, the baton, chairs and the checkmate sting.'],
 ['AUDIO','voice','Voices',[[0,'0'],[.35,'35'],[.7,'70'],[1,'100']],'Commander voice lines, spoken in each nation\'s own language.'],
 ['AUDIO','ui','Interface',[[0,'0'],[.5,'50'],[1,'100']],'Menu navigation sounds.'],
 ['AUDIO','talk','Commander speech',[[true,'On'],[false,'Off']],'Speech bubbles and voices from the commanders.'],
 ['GAMEPLAY','lvl','AI level',[[0,'Recruit'],[1,'Soldier'],[2,'Veteran'],[3,'Commander'],[4,'General']],'Strength of the engine opponents, from beginner to master.'],
 ['GAMEPLAY','speed','Animation',[[0,'Auto'],[1,'1x'],[2,'2x'],[3,'Instant']],'How fast moves, firefights and carries play out.'],
 ['GAMEPLAY','lang','Language',I18N.LANGS,'Menu and interface language. Commander voices keep their own languages.'],
 ['GAMEPLAY','cloud','Cloud saves',[[true,'On'],[false,'Off']],'Mirror World War and career saves to platform cloud storage (Steam Remote Storage when available, a local store otherwise). The newer copy wins.'],
 ['GAMEPLAY','tc','Chess clock',CK.TCS,'Time control for games against the AI or a friend on this device: minutes per side plus seconds added after each move. Run out of time and you lose. Starts with the first move.'],
 ['GAMEPLAY','cmd','Commanders',[[true,'On'],[false,'Off']],'Seated commanders who move the pieces and react.'],
 ['GAMEPLAY','self','Your commander',[['hands','Hands'],['full','Full body']],'How much of your own commander you see from the first-person seat.'],
 ['CAMERA','fov','Field of view',[[32,'Narrow'],[38,'Normal'],[46,'Wide']],'Lens angle of the main camera.'],
 ['CAMERA','orbit','Orbit speed',[[.5,'Slow'],[1,'Normal'],[1.6,'Fast']],'Mouse rotate and zoom sensitivity.'],
 ['CAMERA','cineDef','Start in cinematic',[[true,'On'],[false,'Off']],'Begin every game with the automatic cinematic camera.'],
 ['CONTROLS','rumble','Vibration',[[true,'On'],[false,'Off']],'Controller rumble on captures, checks and the end of a game, on pads that support it.'],
 ['CONTROLS','padpr','Button prompts',[['auto','Auto'],['x','Xbox / Steam Deck'],['ps','PlayStation']],'Which button names to show. Auto reads them from the connected controller.'],
 ['CONTROLS','deck','Handheld layout',[['auto','Auto'],[true,'On'],[false,'Off']],'Larger text and buttons for small 1280×800 screens such as the Steam Deck. Auto turns it on for Steam Deck and other small screens.']];
const TABS=['GRAPHICS','AUDIO','GAMEPLAY','CAMERA','CONTROLS'];let setTab='GRAPHICS';
const isSlider=vals=>vals.every(v=>typeof v[0]==='number')&&vals.length>=3&&vals[vals.length-1][0]===1&&vals[0][0]===0;
function renderSettings(keep){const el=$('setlist'),tb=$('settabs');captureSet();const fk=keep&&document.activeElement&&document.activeElement.dataset?.set;
 tb.innerHTML='<span class="kc gL" data-pr="tl">Q</span>';for(const t of TABS){const b=document.createElement('button');b.className='tab'+(t===setTab?' on':'');b.textContent=t;b.dataset.tab=t;b.dataset.navrow='tabs';
  b.addEventListener('click',e=>{e.stopPropagation();if(setTab!==t){setTab=t;UIS('tab');renderSettings();navFocus(tb.querySelector(`[data-tab="${t}"]`));}});tb.appendChild(b);}tb.insertAdjacentHTML('beforeend','<span class="kc gL" data-pr="tr">E</span>');
 el.innerHTML='';for(const t of TABS){const p=document.createElement('div');p.className='tabp'+(t===setTab?' on':'');p.dataset.tabp=t;el.appendChild(p);}
 for(const [g,k,lab,vals,help] of OPT){const p=el.querySelector(`[data-tabp="${g}"]`);const r=document.createElement('div');r.className='srow';r.dataset.navrow='opt';r.dataset.help=help;r.dataset.key=k;r.innerHTML=`<span class="slab">${lab}</span>`;
  const sl=isSlider(vals);const box=document.createElement('div');box.className=sl?'sld':'seg';let trk=box;
  if(sl){trk=document.createElement('div');trk.className='trk';const f=document.createElement('i');f.className='fill';f.style.width=(SET[k]*100)+'%';trk.appendChild(f);box.appendChild(trk);const v=document.createElement('span');v.className='sval';v.textContent=Math.round(SET[k]*100);box.appendChild(v);}
  for(const [v,t] of vals){const b=document.createElement('button');b.className='b'+(sl?' stop'+(v<=SET[k]?' lit':''):'')+(SET[k]===v?' on':'');b.textContent=t;b.dataset.set=k;b.dataset.val=JSON.stringify(v);if(sl){b.style.left=(v*100)+'%';b.title=t;}
   b.addEventListener('click',e=>{e.stopPropagation();startAudio();if(SET[k]!==v){setOpt(k,v);UIS(sl?'tick':'tab');}renderSettings(true);navFocus($('setlist').querySelector(`[data-set="${k}"][data-val='${JSON.stringify(v)}']`));});trk.appendChild(b);}
  if(sl)trk.insertBefore(trk.querySelector('.fill'),trk.firstChild);
  r.appendChild(box);r.addEventListener('mouseenter',()=>{$('sethelp').textContent=help;});p.appendChild(r);}}
$('setreset').addEventListener('click',e=>{e.stopPropagation();confirmBox('Reset','Restore default settings?','Graphics, audio, gameplay and camera options return to their defaults. Saves are not affected.','Reset',()=>{
 for(const [k,v] of Object.entries({q:'med',res:1,shadows:true,grain:true,bars:true,sound:true,vol:.8,music:.7,sfx:1,voice:.7,ui:1,talk:true,lvl:1,speed:1,cmd:true,self:'hands',fov:38,orbit:1,cineDef:false,wx:'auto',tod:'theme',gfx:'high'}))setOpt(k,v);renderSettings();});});
function setOpt(k,v){SET[k]=v;if(k==='flash')WXR.flashMode(v);if(k==='gfx'&&PRESETS[v]){Object.assign(SET,PRESETS[v]);}else if(GKEYS.includes(k))SET.gfx=presetOf(SET);if(k==='q'){saveSet();applyTheme(TH.id);document.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x.dataset.q===SET.q));}
 if(k==='pieceArt'){const go=()=>{try{if(typeof FF3!=='undefined'&&FF3)ff3Sync(true);else if(MODE==='team')build4();else if(started||Object.keys(pieces||{}).length)buildFromBoard();}catch(e){console.warn(e);}};if(v!=='voxel'&&!blenderReady())preloadBlenderPieces().then(go);else go();}
 if(k==='hqArt'){try{hqReset();}catch(e){console.warn(e);}}
 if(k==='worldArt'){const go=()=>{try{WORLD_ART.on=v!=='voxel';applyTheme(TH.id,false);}catch(e){console.warn(e);}};if(v!=='voxel'&&!worldReady())preloadBlenderWorld().then(go);else go();}
 if(k==='cmdArt'){const go=()=>{try{cmdRebuildArt();}catch(e){console.warn(e);}};if(v!=='voxel'&&!cmdArtReady())preloadBlenderCmd().then(go);else go();}
 if(k==='sceneArt'){const go=()=>{try{applyTheme(TH.id,false);if(WR&&WR.g){scene.remove(WR.g);WR.g=null;WR.off=[];WR.builtBlender=false;}}catch(e){console.warn(e);}};if(v!=='voxel'&&!sceneReady())preloadBlenderScene().then(go);else go();}
 if(k==='wx'||k==='tod'||k==='gfx'){applyTheme(TH.id,false);}
 if(k==='lvl'){lvl=v;document.querySelectorAll('[data-lvl]').forEach(x=>x.classList.toggle('on',+x.dataset.lvl===v));}
 if(k==='grain')grade.uniforms.grain.value=v?.035:0;if(k==='bars')grade.uniforms.bars.value=v?.055:0;if(k==='sound')soundOn=v;
 saveSet();applySet();if(k==='cmd'&&started&&!cineShot)homeCam();}
// --- panes / menu state ---
const PANES=['mmain','mset','mslots','mabout','mupd','mcampp2','mmpp2','mrep','mprog','mdaily'];let pane='mmain',lastMain=null;
const menuLive=()=>$('menu').classList.contains('live');
function menuPaused(){return started&&!over;}
function showMenu(){try{if(SHOWC)scStop();}catch(e){}try{if(document.body.classList.contains('inworld')&&typeof WORLD!=='undefined'&&WORLD)WORLD.close();}catch(e){}try{if(typeof HQ!=='undefined'&&HQ.on)hqClose();}catch(e){}const m=$('menu');m.classList.add('live');document.body.classList.add('inmenu');if(!started||over){startEl.classList.remove('live');startEl.style.opacity=0;}
 m.classList.toggle('paused',menuPaused());document.querySelectorAll('#mmain .pz').forEach(x=>x.style.display=menuPaused()?'':'none');
 $('mcont').style.display=(loadSave()||menuPaused())?'':'none';$('mcont').querySelector('span').textContent=menuPaused()?'RETURN TO GAME':'CONTINUE';
 $('mcont').dataset.desc=menuPaused()?'Close the menu and return to the board.':'Pick up exactly where the last operation stopped. Your game autosaves after every move.';
 let n=1;for(const b of document.querySelectorAll('#mmain .mi'))if(b.style.display!=='none')b.querySelector('em').textContent=String(n++).padStart(2,'0');
 {const n=RP.list().length,e=$('mrepn');e.textContent=n||'';e.style.display=n?'':'none';}{const e=$('mpgn');if(e)e.textContent='LV '+PG.levelOf(PG.load().xp).lvl;}{const e=$('mdyn'),d=DY.load(),st=DY.current(d);if(e)e.textContent=d.solved[DY.dayKey()]?'✓ '+st:'NEW';}showPane('mmain',true);syncMusic();menuCamStart();menuDeck();}
function hideMenu(){$('menu').classList.remove('live');document.body.classList.remove('inmenu');$('mconf').classList.remove('on');menuCamStop();setTimeout(syncMusic,0);}
function showPane(id,quiet){const prev=pane;pane=id;for(const x of PANES)$(x).classList.toggle('on',x===id);$('menu').classList.toggle('sub',id!=='mmain');
 if(id==='mset')renderSettings();if(id==='mslots')renderSlots();if(id==='mupd')renderUpdates();if(id==='mcampp2')renderCamp();if(id==='mmpp2')renderMP();if(id==='mrep')renderReplays();if(id==='mprog')renderProg();if(id==='mdaily')renderDaily();
 setTimeout(()=>{if(id==='mmain')navFocus(lastMain&&lastMain.offsetParent?lastMain:[...$('mmain').querySelectorAll('.mi')].find(b=>!b.disabled&&b.style.display!=='none'),quiet);else navFocus(navItems()[0],true);},20);}
function menuPlay(){const go=()=>{hideMenu();showStart();homeCam();controls.autoRotate=true;};if(menuPaused())confirmBox('New game','Abandon this game?','Starting a new game replaces the autosave of the game in progress. Save it to a slot first if you want to keep it.','Abandon',go);else go();}
bind('mplay',menuPlay);
bind('mcont',()=>{if(menuPaused()){hideMenu();return;}NET=null;netClose();campOp=null;if(!loadSave())return;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading('RESUMING OPERATION',()=>{$('hud').style.opacity=1;ui.style.opacity=1;controls.autoRotate=false;resumeGame();homeCam();});});
bind('mbload',()=>showPane('mslots'));bind('mbset',()=>showPane('mset'));bind('mbabout',()=>showPane('mabout'));bind('mbupd',()=>showPane('mupd'));
// --- updates / changelog ---
const UPDK='usir.updSeen',esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function updBadge(){$('mupdnew').style.display=localStorage.getItem(UPDK)===CHANGELOG[0].v?'none':'';}
function fmtD(d){const [y,m,dd]=d.split('-');return +dd+' '+'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[m-1]+' '+y;}
function updFilter(k){const L=$('updlist'),I=$('updidx');if(!L||!I)return;I.querySelectorAll('.uf').forEach(b=>b.classList.toggle('on',b.dataset.f===k));L.dataset.f=k;
 CHANGELOG.forEach((e,i)=>{const has=k==='all'||(e[k]||[]).length>0,a=$('upe'+i),x=I.querySelector(`.ux[data-i="${i}"]`);if(a)a.style.display=has?'':'none';if(x)x.style.display=has?'':'none';});
 L.querySelectorAll('.ug').forEach(g=>g.style.display=k==='all'||g.classList.contains(k)?'':'none');L.scrollTop=0;window.__updF=k;}
function renderUpdates(){const L=$('updlist'),I=$('updidx'),seen=localStorage.getItem(UPDK);I.innerHTML='';
 {const c=document.createElement('div');c.className='updchk';c.innerHTML=`<button class="ux" id="updcheck" data-navrow><b>Check for updates</b></button><small id="updres"></small>`;I.appendChild(c);}
 {const f=document.createElement('div');f.className='updflt';f.innerHTML=[['all','All'],['new','New'],['improved','Improved'],['fixed','Fixed']].map(([k,t])=>`<button class="uf${k==='all'?' on':''}" data-f="${k}">${t}<i>${k==='all'?'':CHANGELOG.reduce((n,e)=>n+((e[k]||[]).length),0)}</i></button>`).join('');I.appendChild(f);
  f.querySelectorAll('.uf').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();UIS('select');updFilter(b.dataset.f);}));}
 $('updcheck').onclick=async()=>{const r=$('updres');r.textContent='…';const o=await UPD.check(CHANGELOG[0].v);window.__upd=o;r.textContent=o.status==='available'?I18N.t('Update available')+' · v'+o.latest.v:o.status==='current'?I18N.t('You are up to date')+' · v'+o.current:I18N.t('Update feed unavailable (offline build)');};
 L.innerHTML=CHANGELOG.map((e,i)=>{const sec=(k,t)=>e[k]&&e[k].length?`<div class="ug ${k}"><h5>${t}<i>${e[k].length}</i></h5><ul>${e[k].map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>`:'';
  return `<article class="upe" id="upe${i}"><header><span class="uv">v${e.v}</span>${i===0?'<b class="ulat">LATEST</b>':''}<span class="ud">${fmtD(e.date)}</span></header><h3>${esc(e.title)}</h3>${(()=>{try{const L2=I18N.getLang();return L2!=='en'&&['new','improved','fixed'].some(k=>(e[k]||[]).some(x=>I18N.t(x,L2)===x))?'<p class="uen" style="margin:.2em 0 .6em;font-size:.85em;color:#a99c7a;font-style:italic">Older update notes are available in English only.</p>':'';}catch(_){return '';}})()}${sec('new','New')}${sec('improved','Improved')}${sec('fixed','Fixed')}</article>`;}).join('');
 CHANGELOG.forEach((e,i)=>{const b=document.createElement('button');b.className='ux'+(i===0?' uv0':'');b.dataset.navrow='';b.dataset.i=i;b.innerHTML=`<b>v${e.v}</b><span>${esc(e.title)}</span>`;
  const go=()=>{L.querySelectorAll('.upe').forEach(a=>a.classList.toggle('cur',a.id==='upe'+i));I.querySelectorAll('.ux').forEach(x=>x.classList.toggle('cur',x===b));const a=$('upe'+i);L.scrollTo({top:a.offsetTop-L.offsetTop,behavior:'smooth'});};
  b.addEventListener('click',()=>{UIS('select');go();});b.addEventListener('focus',go);I.appendChild(b);});
 I.querySelector('.ux.uv0')?.classList.add('cur');L.firstChild.classList.add('cur');
 const n=CHANGELOG.reduce((s,e)=>s+(e.new||[]).length+(e.improved||[]).length+(e.fixed||[]).length,0);$('updnote').textContent=`${CHANGELOG.length} versions · ${n} changes · ↑↓ browse · wheel scrolls`;
 localStorage.setItem(UPDK,CHANGELOG[0].v);updBadge();}
updBadge();{const v=document.querySelector('#menu .ver');if(v)v.textContent='BUILD '+CHANGELOG[0].v+' · OFFLINE';const a=[...document.querySelectorAll('#mabout dt')].find(x=>x.textContent==='Version');if(a)a.nextElementSibling.textContent=CHANGELOG[0].v+' · offline build';}
bind('mquit',()=>confirmBox('Quit','Quit to the title screen?','The game in progress stays in the autosave, so Continue can pick it up later.','Quit to title',()=>{saveGame();cancelEngine();showStart();startEl.classList.remove('live');startEl.style.opacity=0;started=false;showMenu();}));
document.querySelectorAll('.mback').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();UIS('back');showPane('mmain');}));
document.querySelectorAll('.crx').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();UIS('back');showPane('mmain');}));
bind('bmenu',()=>showMenu());bind('smenu',()=>{startEl.classList.remove('live');showMenu();});
// BEGIN gets a deploy fade
$('begin').addEventListener('click',()=>{if(!$('loadscr').classList.contains('on')){const L=$('loadscr');$('lsstage').textContent='DEPLOYING';tipI=(tipI+1)%TIPS.length;const tp=TIPS[tipI];$('lstip').innerHTML=`<b>FIELD NOTE ${String(tipI+1).padStart(2,'0')} / ${TIPS.length} · ${tp[0]}</b>${tp[1]}`;const th=snapThumb();if(th)$('lsart').style.backgroundImage=`url(${th})`;L.classList.remove('on');void L.offsetWidth;L.classList.add('on');setTimeout(()=>L.classList.remove('on'),700);}},true);
// --- info card ---
function setInfo(b){const inf=$('minfo');if(!b||!b.dataset.desc){inf.classList.add('off');return;}inf.classList.remove('off');$('minfoh').textContent=b.querySelector('span')?.textContent||'';$('minfop').textContent=b.dataset.desc;}
// --- focus navigation (keyboard + gamepad) ---
let kfEl=null;
function layer(){return $('mconf').classList.contains('on')?$('mconf'):$(pane);}
function navItems(){const L=layer();return [...L.querySelectorAll('.mi,.tab,.b')].filter(b=>!b.disabled&&b.offsetParent!==null&&b.style.display!=='none'&&!b.closest('.tabp:not(.on)'));}
function navFocus(b,quiet){if(!b)return;if(kfEl)kfEl.classList.remove('kf');document.querySelectorAll('#menu .rowf').forEach(x=>x.classList.remove('rowf'));kfEl=b;b.classList.add('kf');try{b.focus({preventScroll:true});}catch(e){}
 const row=b.closest('.srow,.slot');if(row){row.classList.add('rowf');if(row.dataset.help)$('sethelp').textContent=row.dataset.help;}
 if(b.classList.contains('mi')){setInfo(b);lastMain=b;}if(!quiet)UIS('hover');}
function navRefocus(){const it=navItems();navFocus(it.includes(kfEl)?kfEl:it[0],true);}
function rowsOf(items){const rows=[];let cur=null,key=null;for(const b of items){const g=b.closest('.pfoot,.crow,#settabs');const k=g||b.closest('[data-navrow]')||b;if(k!==key){cur=[];rows.push(cur);key=k;}cur.push(b);}return rows;}
function navMove(dx,dy){const it=navItems();if(!it.length)return;if(!it.includes(kfEl)){navFocus(it[0]);return;}
 const rows=rowsOf(it);let ri=rows.findIndex(r=>r.includes(kfEl)),ci=rows[ri].indexOf(kfEl);
 if(dy){ri=(ri+dy+rows.length)%rows.length;const r=rows[ri];const on=r.findIndex(b=>b.classList.contains('on'));navFocus(r[on>=0&&r[0].dataset.set?on:Math.min(ci,r.length-1)]);return;}
 if(dx){const r=rows[ri];const ni=ci+dx;if(ni<0||ni>=r.length){UIS('deny');return;}const b=r[ni];if(b.dataset.set||b.classList.contains('tab'))b.click();else navFocus(b);}}
function navBack(){if($('mconf').classList.contains('on')){confClose(false);return;}if(pane!=='mmain'){UIS('back');showPane('mmain');return;}if(menuPaused()){UIS('back');hideMenu();}}
function tabStep(d){if(pane!=='mset')return;const i=(TABS.indexOf(setTab)+d+TABS.length)%TABS.length;setTab=TABS[i];UIS('tab');renderSettings();navFocus($('settabs').querySelector(`[data-tab="${setTab}"]`),true);}
document.addEventListener('mouseover',e=>{if(!menuLive())return;const b=e.target.closest&&e.target.closest('#menu .mi,#menu .tab,#menu .b');if(b&&b!==kfEl&&!b.disabled)navFocus(b);else if(b&&b.disabled&&b.classList.contains('mi'))setInfo(b);});
addEventListener('keydown',e=>{if(window.__m4TitleKey&&window.__m4TitleKey(e))return;if(e.key==='Escape'&&!menuLive()&&startEl.classList.contains('live')&&!$('mconf').classList.contains('on')){e.preventDefault();$('smenu').click();return;}
 if(e.key==='Escape'&&!menuLive()&&started&&!over&&!$('keys').classList.contains('live')&&!$('promo').classList.contains('live')&&!cineShot){}
 if(!menuLive())return;if($('keysov')&&$('keysov').classList.contains('on'))return;const k=e.key;{const tg=e.target;if(tg&&(tg.tagName==='TEXTAREA'||tg.tagName==='INPUT'&&!/^(range|checkbox|radio|button)$/.test(tg.type))&&k!=='Escape')return;}if((k==='e'||k==='E')&&pane==='manal')return;if(window.__pedKey&&window.__pedKey(e))return;if(window.__visKey&&window.__visKey(e))return;if(window.__memKey&&window.__memKey(e))return;if(pane==='mcls'&&(k==='s'||k==='S')&&!e.ctrlKey&&!e.metaKey&&!e.altKey)return;setPrompts('kb');
 if(k==='Escape'||k==='Backspace'){navBack();}else if(k==='ArrowUp'||k==='w'||k==='W')navMove(0,-1);else if(k==='ArrowDown'||k==='s'||k==='S')navMove(0,1);
 else if(k==='ArrowLeft'||k==='a'||k==='A')navMove(-1,0);else if(k==='ArrowRight'||k==='d'||k==='D')navMove(1,0);else if(k==='q'||k==='Q')tabStep(-1);else if(k==='e'||k==='E')tabStep(1);
 else if(k==='Enter'||k===' '){if(kfEl&&navItems().includes(kfEl)){kfEl.click();if(kfEl.classList.contains('mi'))UIS('select');}}else if(k==='Tab'){navMove(0,e.shiftKey?-1:1);}else return;
 e.preventDefault();e.stopImmediatePropagation();},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#menu .mi');if(b&&!b.disabled&&e.isTrusted)UIS('select');},true);
// gamepad (M17): menus, overlays (setup, end card, promotion, coach), and full in-game play with a board cursor.
const PADK={x:{A:'A',B:'B',X:'X',Y:'Y',LB:'LB',RB:'RB',LT:'LT',RT:'RT',ST:'☰',SE:'⧉'},ps:{A:'✕',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',ST:'OPT',SE:'SHR'}};
let gpPrev={},gpRep=0,gpId='',gpHist=-1,gpOv=null;
const padStyle=()=>SET.padpr==='ps'||(SET.padpr==='auto'&&/054c|playstation|dualsense|dualshock|wireless controller/i.test(gpId))?'ps':'x';
function rumble(ms,weak,strong){if(!SET.rumble)return;const g=navigator.getGamepads?.()?.find(Boolean);const a=g?.vibrationActuator;window.__rumbles=(window.__rumbles||0)+1;window.__lastRumble={ms,weak,strong};
 try{a?.playEffect?.('dual-rumble',{duration:ms,weakMagnitude:weak,strongMagnitude:strong});}catch(e){}}
// visible overlay that owns the pad when the menu is closed
function padLayer(){for(const id of ['mconf','promo','coach','keys'])if($(id)?.classList.contains('live')||$(id)?.classList.contains('on'))return $(id);
 if(endEl.classList.contains('live'))return endEl;if(!started&&startEl.classList.contains('live'))return startEl;return null;}
function padBtns(L){return [...L.querySelectorAll('button,.b,[data-lvl],[data-th],.cokey li')].filter(b=>!b.disabled&&b.offsetParent!==null&&getComputedStyle(b).visibility!=='hidden'&&b.style.display!=='none');}
function padFocus(b){document.querySelectorAll('.kf').forEach(x=>{if(x!==b)x.classList.remove('kf');});if(!b)return;gpOv=b;b.classList.add('kf');b.scrollIntoView?.({block:'nearest'});}
function padSpatial(dx,dy,L){const it=padBtns(L);if(!it.length)return;if(!it.includes(gpOv)){padFocus(it.find(b=>b.classList.contains('on'))||it[0]);return;}
 const r0=gpOv.getBoundingClientRect(),c0={x:r0.left+r0.width/2,y:r0.top+r0.height/2};let best=null,bs=1e9;
 for(const b of it){if(b===gpOv)continue;const r=b.getBoundingClientRect(),c={x:r.left+r.width/2,y:r.top+r.height/2},vx=c.x-c0.x,vy=c.y-c0.y;const along=vx*dx+vy*dy;if(along<4)continue;const across=Math.abs(vx*dy-vy*dx);const s=along+across*2.5;if(s<bs){bs=s;best=b;}}
 if(best){UIS('hover');padFocus(best);}}
// board cursor: steps one square in the camera-relative direction
function curStep(dx,dy){if(gpCur==null){gpCur=sel??(MODE==='duel'?(you==='w'?'e2':'e7'):A.toSq(new THREE.Vector3(0,0,0)));if(gpCur==null)gpCur=MODE==='duel'?'e4':null;drawHL();return;}
 const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();const r=new THREE.Vector3(-f.z,0,f.x);
 const snap=v=>Math.abs(v.x)>Math.abs(v.z)?new THREE.Vector3(Math.sign(v.x),0,0):new THREE.Vector3(0,0,Math.sign(v.z));
 const dir=dx?snap(r).multiplyScalar(dx):snap(f).multiplyScalar(-dy);const p0=A.pos(gpCur).clone();
 for(let k=1;k<=60;k++){const q=p0.clone().addScaledVector(dir,k*.05);const s=A.toSq(q);if(s!=null&&s!==gpCur&&A.pos(s).distanceTo(q)<A.pos(gpCur).distanceTo(q)){gpCur=s;hover=sel!=null?s:hover;UIS('hover');drawHL();return;}}}
function curPress(){if(gpCur==null){curStep(0,0);return;}if(!myTurn()){if(busy&&tasks.length)skipAnim=true;return;}
 if(sel!=null&&gpCur!==sel&&isTarget(gpCur)){const f=sel;sel=null;hover=null;if(A.move(f,gpCur))return;}
 sel=A.own(gpCur)&&gpCur!==sel?gpCur:null;drawHL();}
function camOrbit(ax,ay,dt){if(Math.abs(ax)<.18&&Math.abs(ay)<.18)return;const off=camera.position.clone().sub(controls.target);const sp=new THREE.Spherical().setFromVector3(off);
 sp.theta-=ax*dt*2.2*SET.orbit;sp.phi=Math.min(controls.maxPolarAngle||1.5,Math.max(.25,sp.phi-ay*dt*1.6*SET.orbit));off.setFromSpherical(sp);camera.position.copy(controls.target).add(off);camera.lookAt(controls.target);window.__gpOrbit=(window.__gpOrbit||0)+1;}
function camZoom(z,dt){if(Math.abs(z)<.05)return;const off=camera.position.clone().sub(controls.target);const d=Math.min(controls.maxDistance,Math.max(controls.minDistance,off.length()*(1+z*dt*1.4)));camera.position.copy(controls.target).add(off.setLength(d));}
let gpT=0;
function gpPoll(){requestAnimationFrame(gpPoll);const pads=(window.__padFake?[window.__padFake]:navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[]);if(!pads.length)return;const g=pads[0];const t=performance.now(),dt=Math.min(.05,(t-(gpT||t))/1000);gpT=t;
 if(g.id!==gpId){gpId=g.id||'';promptMode='';setPrompts('gp');}
 const B=i=>!!(g.buttons[i]&&g.buttons[i].pressed),V=i=>g.buttons[i]?.value||0,ax=i=>{const v=g.axes[i]||0;return Math.abs(v)<(SET.pdz??.2)?0:v;};
 const st={u:B(12)||ax(1)<-.55,d:B(13)||ax(1)>.55,l:B(14)||ax(0)<-.55,r:B(15)||ax(0)>.55,a:B(SET.pswap?1:0),b:B(SET.pswap?0:1),x:B(2),y:B(3),lb:B(4),rb:B(5),se:B(8),st:B(9),r3:B(11)};
 const edge=k=>st[k]&&!gpPrev[k],rep=k=>st[k]&&(!gpPrev[k]||t>gpRep);if(Object.values(st).some(Boolean))setPrompts('gp');
 const dirs=()=>{let mv=null;if(rep('u'))mv=[0,-1];else if(rep('d'))mv=[0,1];else if(rep('l'))mv=[-1,0];else if(rep('r'))mv=[1,0];if(mv)gpRep=t+(['u','d','l','r'].some(k=>gpPrev[k])?110:340);return mv;};
 if(edge('st')){if(menuLive()){if(menuPaused())hideMenu();}else if(started)showMenu();}
 if(menuLive()){const mv=dirs();if(mv)navMove(mv[0],mv[1]);if(edge('a')&&kfEl){kfEl.click();}if(edge('b'))navBack();if(edge('lb'))tabStep(-1);if(edge('rb'))tabStep(1);}
 else{const L=padLayer();
  if(L){const mv=dirs();if(mv)padSpatial(mv[0],mv[1],L);if(edge('a')){if(!padBtns(L).includes(gpOv))padSpatial(0,1,L);else{UIS('select');gpOv.click();}}
   if(edge('b')){if(L.id==='keys')L.classList.remove('live');else if(L.id==='coach')$('coclose').click();else if(L.id==='promo')L.querySelector('[data-p="q"]')?.click();else if(L===startEl)$('smenu').click();}
   if(edge('se')&&L.id==='keys')L.classList.remove('live');}
  else if(started){const mv=dirs();if(mv)curStep(mv[0],mv[1]);if(edge('a'))curPress();
   if(edge('b')){if(REVIEW)liveView();else if(PRE||PSEL!=null)clearPre('PREMOVE CANCELLED');else{sel=null;hover=null;drawHL();}}
   if(edge('x'))padAct(SET.padx||'hint');if(edge('y'))padAct(SET.pady||'cine');if(edge('se'))$('keys').classList.toggle('live');if(edge('r3'))padAct(SET.padr3||'flip');
   if(edge('lb')||edge('rb')){const n=MODE==='duel'?G.history().length:moves4.length,cur=REVIEW?REVIEW.i:n-1;reviewAt(cur+(edge('lb')?-1:1));}
   camOrbit(ax(2)*(SET.psens??1),ax(3)*(SET.pinv?-1:1)*(SET.psens??1),dt);camZoom(V(7)-V(6),dt);}}
 const hud=started&&!menuLive()&&!padLayer()&&promptMode==='gp'&&!RPL;$('gphud').style.display=hud?'flex':'none';
 // haptics: light buzz on captures, stronger on check, long on game end
 if(started){const n=MODE==='duel'?G.history().length:moves4.length;if(gpHist>=0&&n>gpHist){const last=MODE==='duel'?G.history({verbose:true}).at(-1):null;
   if(over||(MODE==='duel'&&G.isGameOver()))rumble(600,.6,1);else if(last&&last.san.includes('+'))rumble(220,.4,.8);else if(last&&last.captured)rumble(120,.5,.2);}gpHist=n;}else gpHist=-1;
 gpPrev=st;}
requestAnimationFrame(gpPoll);addEventListener('gamepadconnected',e=>{gpId=e.gamepad?.id||'';promptMode='';setPrompts('gp');});
addEventListener('pointermove',()=>{if(gpCur!=null&&promptMode==='gp'){gpCur=null;drawHL();}},{passive:true});
let promptMode='';function setPrompts(m){if(m===promptMode)return;promptMode=m;const P=$('mprompts');const K=PADK[padStyle()];document.documentElement.classList.toggle('padui',m==='gp');
 P.innerHTML=m==='gp'?`<span><b class="kc gp">✥</b>NAVIGATE</span><span><b class="kc gp gA">${K.A}</b>SELECT</span><span><b class="kc gp gB">${K.B}</b>BACK</span><span><b class="kc gL">${K.LB}</b><b class="kc gL">${K.RB}</b>TABS</span>`

  :'<span><b class="kc">↑</b><b class="kc">↓</b>NAVIGATE</span><span><b class="kc">ENTER</b>SELECT</span><span><b class="kc">ESC</b>BACK</span><span><b class="kc">Q</b><b class="kc">E</b>TABS</span>';
 document.querySelectorAll('[data-pr="tl"]').forEach(x=>x.textContent=m==='gp'?K.LB:'Q');document.querySelectorAll('[data-pr="tr"]').forEach(x=>x.textContent=m==='gp'?K.RB:'E');$('gphud').innerHTML=m==='gp'?`<span><b>✥</b>CURSOR</span><span><b>${K.A}</b>SELECT · MOVE</span><span><b>${K.B}</b>CANCEL</span><span><b>${K.X}</b>HINT</span><span><b>${K.Y}</b>CINEMATIC</span><span><b>${K.LB}</b><b>${K.RB}</b>REVIEW</span><span><b>R</b>CAMERA</span><span><b>${K.LT}</b><b>${K.RT}</b>ZOOM</span><span><b>${K.ST}</b>MENU</span>`:'';}
setPrompts('kb');
// --- cinematic title backdrop ---
let MC=null;const mcP=new THREE.Vector3(),mcL=new THREE.Vector3(),_v=new THREE.Vector3();
function menuCamStart(){if(menuPaused()){MC=null;return;}if(!MC){MC={t:0,shot:0,fade:0,fov0:camera.fov,fog0:scene.fog?[scene.fog.near,scene.fog.far]:null};camera.fov=30;camera.updateProjectionMatrix();controls.autoRotate=false;if(CMD)CMD.setSelf('full');if(scene.fog){scene.fog.near*=1.8;scene.fog.far*=1.6;}}}
function menuCamStop(){if(!MC)return;if(CMD)CMD.setSelf(SET.self);camera.fov=SET.fov;camera.updateProjectionMatrix();if(MC.fog0&&scene.fog){scene.fog.near=MC.fog0[0];scene.fog.far=MC.fog0[1];}controls.target.copy(mcL);controls.update();$('mfade').style.opacity=0;MC=null;}
const SHOTS=[{d:15},{d:11},{d:13},{d:11}];
function shotPose(i,u){const L=CMD&&CMD.list&&CMD.list.length?CMD.list:null;const k=i%4;
 if(k===0){const a=-.55+u*.42;return [[Math.sin(a)*13.5,3.1+u*.5,Math.cos(a)*13.5],[0,1.2,0]];}
 if((k===1||k===3)&&L){const c=L[(Math.floor(i/2))%L.length],h=c.B&&c.B.head?c.B.head.getWorldPosition(_v).clone():(c.root?c.root.getWorldPosition(_v).clone().setY(3):new THREE.Vector3(0,3,-6));
  const d=new THREE.Vector3(h.x,0,h.z).normalize(),side=new THREE.Vector3(-d.z,0,d.x),s=1;
  const p=h.clone().addScaledVector(d,-11.5+u*1.4).addScaledVector(side,s*(4.2-u*.8)).setY(h.y+.9+u*.4);const l=h.clone().addScaledVector(d,-2.2).addScaledVector(side,-s*2.6).setY(h.y-.9);return [[p.x,p.y,p.z],[l.x,l.y,l.z]];}
 const a=1.2+u*.5;return [[Math.sin(a)*8,13.5-u*1.2,Math.cos(a)*8],[0,0,0]];}
window.__menuCam=function(dt){if(!MC||!menuLive())return false;MC.t+=dt;const S=SHOTS[MC.shot%SHOTS.length];if(MC.t>S.d){MC.t=0;MC.shot++;}
 const u=MC.t/SHOTS[MC.shot%SHOTS.length].d;const fd=$('mfade');fd.style.opacity=u<.04||u>.96?1:0;
 const [p,l]=shotPose(MC.shot,u);mcP.set(...p);mcL.set(...l);camera.position.copy(mcP);camera.lookAt(mcL);return true;};
// game start honours "start in cinematic"
const _ng=newGame;newGame=function(...a){const r=_ng.apply(this,a);syncMusic();if(SET.cineDef&&!cine)$('bcine').click();return r;};
applyGfx();setInterval(syncMusic,700);
// boot: main menu first (automation keeps the legacy setup screen unless #menu is in the URL)
if(!navigator.webdriver||/menu/.test(location.hash))showMenu();
Object.assign(window.__dbg,{aud:()=>AUD?{stats:{...AUD.stats},music:AUD.music.cur,voice:voiceBus.gain.value,ui:uiBus.gain.value,ctx:AC.state}:null,audStart:()=>startAudio(),
 voiceTest:async()=>{startAudio();const r=[];for(const f of FK){const L=AUD.voice.lines(f);for(let w=0;w<40&&AUD.voice.busy&&AUD.voice.busy(f);w++)await new Promise(z=>setTimeout(z,150));r.push({f,n:L.length,ok:L.length>=15&&await AUD.voice.say(f,L[L.length-1])});}return r;},
 sfxTest:()=>{for(const k of ['capture','chair','baton','check','place','lift'])AUD.S[k](0);AUD.S.sting('win');AUD.S.sting('loss');},
 menu:()=>showMenu(),pane:id=>showPane(id),tab:t=>{setTab=t;renderSettings();},menuCam:()=>!!MC,mcPose:()=>({p:camera.position.toArray().map(v=>+v.toFixed(2)),shot:MC&&MC.shot,t:MC&&+MC.t.toFixed(2),live:menuLive()}),mcShot:(n,t)=>{if(MC){MC.shot=n;MC.t=t;}return MC&&MC.shot;},cmdPos:()=>CMD&&CMD.list.map(c=>{const h=c.B.head.getWorldPosition(new THREE.Vector3()),r=c.root.getWorldPosition(new THREE.Vector3());return [h.toArray().map(x=>+x.toFixed(2)),r.toArray().map(x=>+x.toFixed(2))];}),focus:()=>kfEl?(kfEl.id||kfEl.dataset.set+'='+kfEl.dataset.val||kfEl.textContent):null,
 lang:()=>I18N.getLang(),tr:(s,l)=>I18N.t(s,l||"de"),upd:UPD,fx:()=>({...GFX.state(),smaa:smaa.enabled,lens:grade.uniforms.lens.value,gpu:GPU,preset:SET.gfx,intact:!!boardVox&&boardVox.im.instanceMatrix.array.every((v,i)=>v===boardVox.orig[i]),cine:cineShot&&cineShot.type,bulletN,chips:chipN}),saveSlot:i=>saveSlot(i),loadSlot:i=>loadSlot(i),slot:i=>slotInfo(i),setOpt:(k,v)=>setOpt(k,v),gfx:()=>({shadows:renderer.shadowMap.enabled,fov:camera.fov,dpr:renderer.getPixelRatio(),vol:master?master.gain.value:null,mus:musBus?musBus.gain.value:null,sfx:sfxBus?sfxBus.gain.value:null})});
bind('kmenu',()=>{$('keys').classList.remove('live');showMenu();showPane('mslots');});
// --- HUD regroup: primary actions + grouped icon tools with tooltips ---
(function hudGroups(){const g=$('hgrid');if(!g||g.dataset.grp)return;g.dataset.grp=1;
 const G=[['pri','',['bundo','bhint','bmenu']],['ico','View',['bflip','bcine','bcoord','bcmd','bself','bthm']],['ico','Options',['bsound','btalk','bcarry','bspeed']],['ico','Game',['bnew','bresign','bpgn','bkeys']]];
 const T={bundo:'Undo',bhint:'Hint',bmenu:'Menu',bflip:'Flip board',bcine:'Cinematic camera',bcoord:'Coordinates',bcmd:'Commanders',bself:'Your view',bthm:'Battlefield',bsound:'Sound',btalk:'Speech',bcarry:'Hand-carry pieces',bspeed:'Animation speed',bnew:'New game',bresign:'Resign',bpgn:'Copy PGN',bkeys:'Controls & help'};
 const K={bundo:'U',bhint:'H',bmenu:'Esc',bkeys:'?',bthm:'T'};
 for(const [cls,lab,ids] of G){const w=document.createElement('div');w.className='hg '+cls;if(lab)w.dataset.lab=lab;
  for(const id of ids){const b=$(id);if(!b)continue;w.appendChild(b);const sync=()=>{const t=b.textContent.trim();b.dataset.tip=T[id]+(t&&cls==='ico'&&!['FLIP','CINEMATIC','COORDS','CMDRS','SOUND','TALK','HAND-CARRY','NEW','RESIGN','COPY PGN','? HELP'].some(w=>w===t||(typeof I18N!=='undefined'&&I18N.t(w)===t))?' · '+t.replace(/^.*?·\s*|^YOU:\s*/,''):'')+(K[id]?'  ['+K[id]+']':'');b.setAttribute('aria-label',T[id]);};
   sync();new MutationObserver(sync).observe(b,{childList:true,characterData:true,subtree:true});}
  g.appendChild(w);}})();
// promotion hotkeys: Q R B N choose, Esc cancels
addEventListener('keydown',e=>{const el=$('promo');if(!el.classList.contains('live'))return;const k=e.key.toLowerCase(),m={q:'q',r:'r',b:'b',n:'n',escape:'x',d:'q',t:'r',l:'b',s:'n','1':'q','2':'r','3':'b','4':'n'}[k];if(!m)return;const b=el.querySelector(`[data-p="${m}"]`);if(b){e.preventDefault();e.stopImmediatePropagation();b.click();}},true);
window.__dbg&&(__dbg.loading=loading);
window.__dbg&&(__dbg.loadDemo=()=>loading('RESUMING OPERATION',()=>0,8000));

// ---------- campaign ----------
const CPK='usir.camp';let cpSel=0;
const cpDone=()=>{try{return JSON.parse(localStorage.getItem(CPK))||[]}catch{return[]}};
const cpOpen=i=>i===0||cpDone().includes(OPS[i-1].id);
let lastOp=null,lastWon=false;function campWin(won){const op=campOp;campOp=null;lastOp=op;lastWon=won;if(!op||!won)return'';const d=cpDone();if(!d.includes(op.id)){d.push(op.id);localStorage.setItem(CPK,JSON.stringify(d));}campPill();const i=OPS.indexOf(op);return OPS[i+1]?`${OPS[i+1].code} UNLOCKED`:'CAMPAIGN COMPLETE';}
function campPill(){const n=cpDone().length;$('mcampp').textContent=n?`${n} / ${OPS.length}`:'NEW';}
const FLG={us:'#3b6fd6',ir:'#2fa860',ru:'#d94848',cn:'#e2b13c',il:'#5a8ee8',uk:'#c0405a',kp:'#e8703c',fr:'#3a62c8',tr:'#d8303a',in:'#e8902c',sa:'#1a8a4a',br:'#2aa83a'};
function renderCamp(){const L=$('cplist'),d=cpDone();L.innerHTML='';
 OPS.forEach((o,i)=>{const b=document.createElement('button'),ok=cpOpen(i),dn=d.includes(o.id);b.className='cpo b'+(ok?'':' lock')+(dn?' done':'')+(i===cpSel?' cur':'');b.dataset.op=i;
  b.innerHTML=`<em>${String(i+1).padStart(2,"0")}</em><span><small>${o.code}</small>${o.title}</span><i class="cpm"><s style="--c:${FLG[o.you]}"></s><s style="--c:${FLG[o.foe]}"></s></i><b class="cps">${dn?'✓ DONE':ok?LEVELS[o.lvl].name:'LOCKED'}</b>`;
  b.onclick=e=>{e.stopPropagation();cpSel=i;renderCamp();};L.appendChild(b);});
 const o=OPS[cpSel],ok=cpOpen(cpSel);
 $('cpbrief').innerHTML=`<div class="cpk">BRIEFING · ${String(cpSel+1).padStart(2,'0')} / ${OPS.length}</div><h3>${o.title}</h3><div class="cpvs"><b style="--c:${FLG[o.you]}">${FN[o.you]}</b><i>VS</i><b style="--c:${FLG[o.foe]}">${FN[o.foe]}</b></div><p>${o.brief}</p>
 <dl><dt>Objective</dt><dd>${o.goal}</dd><dt>You play</dt><dd>${o.side==='w'?'White, moving first':'Black, moving second'}</dd><dt>Enemy</dt><dd>${LEVELS[o.lvl].name} <span class="pips">${'●'.repeat(o.lvl+1)}${'○'.repeat(4-o.lvl)}</span></dd></dl>
 <button class="b cpgo" id="cpgo" ${ok?'':'disabled'}>${ok?'Deploy':'Complete the previous operation'}</button>`;
 $('cpnote').textContent=`${d.length} of ${OPS.length} operations complete`;
 const g=$('cpgo');g.onclick=e=>{e.stopPropagation();startAudio();if(!cpOpen(cpSel))return;const op=OPS[cpSel];hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
  loading(op.code,()=>{NET=null;netClose();lvl=op.lvl;newGame(op.side,op.fen||null,op.you,op.foe);campOp=op;setStatus(`${op.code} · ${OPS.indexOf(op)+1} / ${OPS.length} · ${LEVELS[lvl].name}`);setChapter(op.title.toUpperCase());cutIntro(op);});};}
bind('mcamp',()=>{const d=cpDone();cpSel=Math.max(0,OPS.findIndex((o,i)=>cpOpen(i)&&!d.includes(o.id)));renderCamp();showPane('mcampp2');});
campPill();
window.__dbg&&Object.assign(__dbg,{camp:()=>({op:campOp&&campOp.id,done:cpDone()}),campReset:()=>localStorage.removeItem(CPK)});

// ---------- multiplayer: hot-seat + WebRTC peer-to-peer (no server) ----------
let MPM='hot',MPF={w:'us',b:'ir'},MP4=['us','ru','cn','ir'],pc=null,dc=null,netRole='host',netLinked=false;
const NATS=FK;
function netClose(){netLinked=false;srvClose();try{dc&&dc.close();}catch{}try{pc&&pc.close();}catch{}dc=pc=null;}
function netSend(m){if(dc&&dc.readyState==='open')dc.send(JSON.stringify(m));}
const enc=d=>'USIR1.'+btoa(unescape(encodeURIComponent(JSON.stringify({t:d.type,s:d.sdp})))),
 dec=c=>{c=(c||'').trim();if(!c.startsWith('USIR1.'))throw new Error('That is not a US vs IRAN link code.');const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(6)))));return{type:o.t,sdp:o.s};};
function mpSt(t,cls){const e=$('mpst');if(e){e.textContent=t;e.className='mpst '+(cls||'');}}
function newPC(){netClose();const stun=$('mpstun')&&$('mpstun').checked;pc=new RTCPeerConnection({iceServers:stun?[{urls:'stun:stun.l.google.com:19302'}]:[]});
 pc.onconnectionstatechange=()=>{const s=pc&&pc.connectionState;if(s==='failed'||s==='disconnected'){mpSt('LINK LOST: the connection dropped.','bad');if(NET==='p2p'&&started&&!over)setStatus('LINK LOST · OPPONENT DISCONNECTED');netLinked=false;}};return pc;}
const gather=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();const t=setTimeout(r,5000);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);r();}});});
function wireDC(ch){dc=ch;ch.onopen=()=>{netLinked=true;mpSt(netRole==='host'?'LINKED: choose nations and start the match.':'LINKED: waiting for the host to start…','ok');renderMPDet();};
 ch.onclose=()=>{if(netLinked){mpSt('LINK CLOSED','bad');if(NET==='p2p'&&started&&!over)setStatus('LINK LOST · OPPONENT LEFT');}netLinked=false;};
 ch.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}netMsg(m);};}
function netMsg(m){
  if(m.t==='start'){if(SPEC){SPEC=null;NET=null;}MPF={w:m.w,b:m.b};SRV.ranked=!!m.ranked;SRV.tourGame=m.tour||null;if(m.opp)SRV.opp=m.opp;startNet(m.side||'b');}
  else if(m.t==='mv'&&NET==='p2p'&&G.turn()!==you){if(!applyMove(m.o,false))setStatus('DESYNC · ILLEGAL MOVE RECEIVED');}
  else if(m.t==='resign'&&NET==='p2p'&&!over)endGame(you,'OPPONENT RESIGNED');
  else srvMsg(m);}
// ---------- ranked online: matchmaking server (server/server.mjs). Same game path as P2P, the socket stands in for the data channel ----------
const SRK='usir.srv',SRV=Object.assign({url:'ws://localhost:8787',name:'',token:''},JSON.parse(localStorage.getItem(SRK)||'{}'),{ws:null,me:null,st:'off',code:'',opp:null,ranked:false,rows:null,last:null,role:''});
const srvSave=()=>localStorage.setItem(SRK,JSON.stringify({url:SRV.url,name:SRV.name,token:SRV.token}));
function srvClose(){const w=SRV.ws;SRV.ws=null;SRV.st='off';SRV.code='';if(w){w.onclose=null;try{w.close();}catch{}}if(dc&&dc.srv)dc=null;}
const escH=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function srvSt(t,cls){SRV.msg=[t,cls];const e=$('srst');if(e){e.textContent=t;e.className='mpst '+(cls||'');}}
function srvConnect(then){if(SRV.ws&&SRV.ws.readyState===1&&SRV.me){then&&then();return;}srvClose();let w;
 try{w=new WebSocket(SRV.url.replace(/\/+$/,'')+'/ws');}catch(e){srvSt('Bad server address: '+e.message,'bad');return;}SRV.ws=w;srvSt('CONNECTING TO '+SRV.url+'…');
 w.onopen=()=>{w.send(JSON.stringify({t:'hello',name:SRV.name||'Commander',token:SRV.token}));SRV.then=then;};
 w.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}netMsg(m);};
 w.onerror=()=>{};w.onclose=()=>{const was=SRV.me;SRV.ws=null;SRV.me=null;SRV.st='off';netLinked=false;
  if(NET==='p2p'&&dc&&dc.srv&&started&&!over){setStatus('SERVER LINK LOST · RECONNECTING…');setTimeout(()=>srvConnect(),2000);}
  else srvSt(was?'DISCONNECTED FROM SERVER':'Could not reach the server. Is it running? Direct link (P2P) still works without one.','bad');if(MPM==='srv')renderMPDet();};}
const srvTx=o=>SRV.ws&&SRV.ws.readyState===1&&SRV.ws.send(JSON.stringify(o));
function srvLink(){dc={srv:1,readyState:'open',send:t=>SRV.ws&&SRV.ws.readyState===1&&SRV.ws.send(t),close:()=>{}};netLinked=true;}
function srvMsg(m){
 if(m.t==='welcome'){SRV.me=m;SRV.token=m.token;SRV.name=m.name;srvSave();SRV.st='on';srvSt(`CONNECTED AS ${m.name} · ELO ${m.elo}`,'ok');srvLink();const f=SRV.then;SRV.then=null;f&&f();if(MPM==='srv')renderMPDet();}
 else if(m.t==='room'){SRV.st='room';SRV.code=m.code;SRV.role='host';srvSt('ROOM OPEN: send the code to your opponent.','ok');renderMPDet();}
 else if(m.t==='paired'){SRV.st='paired';SRV.code=m.code;SRV.role=m.role;SRV.opp=m.opp;srvLink();srvSt(m.role==='host'?`${m.opp.name} (${m.opp.elo}) JOINED: choose nations and start.`:`JOINED ROOM ${m.code}: waiting for the host to start…`,'ok');renderMPDet();}
 else if(m.t==='queued'){SRV.st='queue';srvSt('SEARCHING FOR AN OPPONENT NEAR YOUR RATING…');renderMPDet();}
 else if(m.t==='cancelled'||m.t==='left'){SRV.st='on';SRV.code='';if(m.t==='left'&&!(SRV.last&&Date.now()-SRV.last.at<10000))srvSt('YOUR OPPONENT LEFT THE ROOM','bad');renderMPDet();}
 else if(m.t==='over'){SRV.st='on';if(SRV.me&&m.ranked)SRV.me.elo=m.elo;m.at=Date.now();SRV.last=m;SRV.code='';srvSt(`CONNECTED AS ${SRV.me?SRV.me.name:''} · ELO ${SRV.me?SRV.me.elo:''}`,'ok');SRV.rows=null;if(m.ranked){const d=(m.delta>0?'+':'')+m.delta;setStatus(`RANKED RESULT · ELO ${m.elo} (${d})`);const e=$('endsub');if(endEl.classList.contains('live')&&e&&!/ELO/.test(e.textContent)){e.textContent+=`  ·  ELO ${m.elo} (${d})`;$('endh').textContent='RANKED MATCH';}}}
 else if(m.t==='away'){if(started&&!over)setStatus(`OPPONENT DISCONNECTED · THEY HAVE ${Math.round(m.grace/1000)}s TO RETURN`);}
 else if(m.t==='back'){if(started&&!over)setStatus('OPPONENT RECONNECTED');}
 else if(m.t==='resume'){srvLink();MPF={w:m.w,b:m.b};SRV.ranked=m.ranked;if(NET==='p2p'&&started&&!over&&G.fen()===m.fen)setStatus('RECONNECTED · MATCH RESUMED');else{NET='p2p';campOp=null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading('REJOINING MATCH',()=>{NET='p2p';srvLink();newGame(m.side,m.fen,MPF[m.side],MPF[m.side==='w'?'b':'w']);setStatus('RECONNECTED · MATCH RESUMED');});}}
 else if(m.t==='live'){SRV.live=m.rows;renderMPDet();}
 else if(m.t==='watching')specStart(m);
 else if(m.t==='smv'){if(NET==='spec'&&SPEC&&SPEC.code===m.code0)0;if(NET==='spec'&&SPEC){SPEC.q.push(m);specPump();}}
 else if(m.t==='sover'){if(NET==='spec'&&SPEC){SPEC.done=m;specPump();}}
 else if(m.t==='spec'){SRV.specN=m.n;if(NET==='spec'&&SPEC){SPEC.n=m.n;specHud();}else if(NET==='p2p'&&started&&!over&&m.n)setStatus(`${m.n} SPECTATOR${m.n>1?'S':''} WATCHING THIS MATCH`);}
 else if(m.t==='unwatched'){}
 else if(m.t==='tour'){const was=SRV.tour;SRV.tour=m.T;if(m.m)srvSt(m.m,'bad');if(m.T&&was&&m.T.state==='done'&&was.state!=='done'&&started&&NET==='p2p')setStatus(`TOURNAMENT OVER · CHAMPION ${m.T.champ.toUpperCase()}`);if(MPM==='srv')renderMPDet();if(endEl.classList.contains('live'))tourEndNote();}
 else if(m.t==='lb'){SRV.rows=m.rows;if(SRV.me)Object.assign(SRV.me,m.me);renderMPDet();}
 else if(m.t==='err'){srvSt(m.m,'bad');if(started&&!over&&NET==='p2p')setStatus('SERVER: '+m.m.toUpperCase());}}
async function hostOffer(){try{netRole='host';const p=newPC();wireDC(p.createDataChannel('usir',{ordered:true}));await p.setLocalDescription(await p.createOffer());mpSt('GATHERING ROUTES…');await gather(p);$('mpoff').value=enc(p.localDescription);mpSt('INVITE READY: send it to your opponent, then paste their reply code below.');}catch(e){mpSt('Could not create invite: '+e.message,'bad');}}
async function hostAnswer(){try{await pc.setRemoteDescription(dec($('mpans').value));mpSt('CONNECTING…');}catch(e){mpSt(e.message,'bad');}}
async function joinOffer(){try{netRole='join';const p=newPC();p.ondatachannel=e=>wireDC(e.channel);await p.setRemoteDescription(dec($('mpin').value));await p.setLocalDescription(await p.createAnswer());mpSt('GATHERING ROUTES…');await gather(p);$('mpout').value=enc(p.localDescription);mpSt('REPLY READY: send it back to the host. The link opens once they paste it.');}catch(e){mpSt(e.message,'bad');}}
function startNet(side){NET='p2p';campOp=null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading('ESTABLISHING LINK',()=>{NET='p2p';newGame(side,null,MPF[side],MPF[side==='w'?'b':'w']);setStatus(`${dc&&dc.srv?(SRV.tourGame?'TOURNAMENT · '+SRV.tourGame.toUpperCase()+' ·':SRV.ranked?'RANKED':'ROOM')+' MATCH'+(SRV.opp?' VS '+SRV.opp.name.toUpperCase()+' ('+SRV.opp.elo+')':''):'ONLINE MATCH'} · YOU COMMAND ${FN[MPF[side]]} (${side==='w'?'WHITE':'BLACK'})`);});}
function startHot(){campOp=null;netClose();hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 if(MPM==='hot4')loading('HOT-SEAT · 2 v 2',()=>{NET='hot4';newTeam(MP4.slice());setStatus('HOT-SEAT TEAM MATCH · PASS THE MOUSE EACH TURN');});
 else loading('HOT-SEAT · 1 v 1',()=>{NET='hot';newGame('w',null,MPF.w,MPF.b);setStatus(`HOT-SEAT · ${FN[MPF.w]} (WHITE) MOVES FIRST`);});}
const chips=(k,cur)=>NATS.map(n=>`<button class="nch b${n===cur?' on':''}" data-k="${k}" data-n="${n}" style="--c:${FLG[n]}">${FN[n]}</button>`).join('');
function renderMP(){document.querySelectorAll('.mpc[data-m]').forEach(c=>{c.classList.toggle('cur',c.dataset.m===MPM);c.onclick=e=>{e.stopPropagation();MPM=c.dataset.m;renderMP();};});renderMPDet();}
function renderMPDet(){const D=$('mpdet');
 if(MPM==='hot')D.innerHTML=`<div class="cpk">HOT-SEAT DUEL</div><h3>Two commanders, one table</h3><p>Players alternate at the same screen. Undo takes back one move, Hint works for whoever is to move, and the engine never plays.</p><div class="mprow"><span>White</span>${chips('w',MPF.w)}</div><div class="mprow"><span>Black</span>${chips('b',MPF.b)}</div><button class="b cpgo" id="mpgo">Start match</button>`;
 else if(MPM==='hot4')D.innerHTML=`<div class="cpk">HOT-SEAT TEAM · 2 v 2</div><h3>Four seats, one screen</h3><p>South and North play against West and East, taking turns clockwise. Every seat is human, so pass the mouse each turn. The first checkmate wins it for the team.</p><div class="mp4al">${[[0,2,'Alliance A','South + North'],[1,3,'Alliance B','West + East']].map(([x,y,t,w],k)=>`${k?'<div class="mp4vs">VS</div>':''}<div class="mp4t"><h4><span>${t}</span><small>${w}</small></h4>${[x,y].map(i=>`<label class="mp4s" style="--c:${FLG[MP4[i]]}"><s></s><small>${['South','West','North','East'][i]}</small><select data-k="t${i}">${NATS.map(n=>`<option value="${n}"${n===MP4[i]?' selected':''}>${FN[n]}</option>`).join('')}</select></label>`).join('')}</div>`).join('')}</div>${new Set(MP4).size<4?'<p class="mp4w"><span>Two seats share a nation. Pick four different ones.</span></p>':''}<p class="mp4n"><span>Turn order: South, West, North, East. Allies sit opposite each other.</span></p><button class="b cpgo" id="mpgo">Start match</button>`;
 else if(MPM==='srv'){const on=!!SRV.me,st=SRV.st;D.innerHTML=`<div class="cpk">RANKED ONLINE · MATCHMAKING SERVER</div><h3>${on?escH(SRV.me.name)+' · <span class="srelo">'+SRV.me.elo+'</span> Elo':'Climb the leaderboard'}</h3>
  ${on?`<div class="srsv">Server <b>${escH(SRV.url)}</b> <button class="b" id="srdis">Disconnect</button></div>`:`<div class="mprow srf"><span>Server</span><input id="srurl" value="${escH(SRV.url)}" spellcheck="false"></div><div class="mprow srf"><span>Name</span><input id="srname" maxlength="18" value="${escH(SRV.name)}" placeholder="Commander"></div>`}
  ${!on?`<button class="b cpgo" id="srcon">Connect</button>`:
   st==='queue'?`<div class="srq"><i></i>Searching…</div><button class="b" id="srcan">Cancel search</button>`:
   st==='room'?`<div class="srcode" id="srcode">${SRV.code}</div><p>Room code: your opponent enters it under Join room. Room games are casual and do not change Elo.</p><button class="b" id="srcan">Close room</button>`:
   st==='paired'?(SRV.role==='host'?`<div class="mprow"><span>You (White)</span>${chips('w',MPF.w)}</div><div class="mprow"><span>Them (Black)</span>${chips('b',MPF.b)}</div><button class="b cpgo" id="srgo">Start match</button>`:`<div class="srq"><i></i>Waiting for the host…</div>`)+`<button class="b" id="srcan">Leave room</button>`:
   `<div class="mprow"><span>Your side</span>${chips('w',MPF.w)}</div><div class="srbtns"><button class="b cpgo" id="srq">Find ranked match</button><button class="b" id="srmk">Create room</button><span class="srjn"><input id="srjc" maxlength="5" placeholder="CODE"><button class="b" id="srjb">Join room</button></span></div>`}
  <div class="mpst ${SRV.msg?SRV.msg[1]||'':''}" id="srst">${SRV.msg?escH(SRV.msg[0]):'NOT CONNECTED'}</div>
  ${on&&(st==='on'||st==='tour')?srvExtras():''}
  ${on?`<div class="srlb"><div class="srlh"><b>Leaderboard</b><button class="b" id="srlr">Refresh</button></div>${SRV.rows?SRV.rows.length?`<ol>${SRV.rows.map(r=>`<li class="${r.name===SRV.me.name?'me':''}"><em>${r.rank}</em><span>${escH(r.name)}</span><small>${r.w}-${r.d}-${r.l}</small><b>${r.elo}</b></li>`).join('')}</ol>`:'<p>No rated games yet.</p>':'<p>Loading…</p>'}</div>`:''}
  <details class="mplim"><summary>About ranked play</summary><p>You need a running matchmaking server. Run <code>node server/server.mjs</code> for a local one, or enter a hosted address (<code>wss://…</code>). The server checks every move, so results cannot be faked. Ratings start at 1200 and only ranked-queue games count. If you drop, you have 30 seconds to reconnect before the game is forfeited. With no server you can still use Direct link.</p></details>`;
  if(on&&!SRV.rows)srvTx({t:'lb'});}
 else{const h=netRole==='host';D.innerHTML=`<div class="cpk">ONLINE DUEL · DIRECT PEER-TO-PEER</div><div class="mptabs"><button class="b${h?' on':''}" data-r="host">Host</button><button class="b${h?'':' on'}" data-r="join">Join</button></div>`+
  (h?`<ol class="mpsteps"><li><button class="b" id="mpmk">Create invite</button><textarea id="mpoff" readonly placeholder="Your invite code appears here"></textarea><button class="b mpcp" data-c="mpoff">Copy</button></li><li><textarea id="mpans" placeholder="Paste your opponent's reply code"></textarea><button class="b" id="mpcon">Connect</button></li></ol>`
     :`<ol class="mpsteps"><li><textarea id="mpin" placeholder="Paste the host's invite code"></textarea><button class="b" id="mpjn">Create reply</button></li><li><textarea id="mpout" readonly placeholder="Your reply code appears here"></textarea><button class="b mpcp" data-c="mpout">Copy</button></li></ol>`)+
  (netLinked&&h?`<div class="mprow"><span>You (White)</span>${chips('w',MPF.w)}</div><div class="mprow"><span>Them (Black)</span>${chips('b',MPF.b)}</div><button class="b cpgo" id="mpgo">Start match</button>`:'')+
  `<label class="mpchk"><input type="checkbox" id="mpstun"> Use a public STUN server for play across the internet</label><div class="mpst" id="mpst">${netLinked?'LINKED':'NOT CONNECTED'}</div>
  <details class="mplim"><summary>How it works and its limits</summary><p>Two players swap an invite code and a reply code by any means, such as chat or email. The game then connects directly between the two browsers over WebRTC, with no game server. On the same network, or the same PC, no internet access is needed. Across the internet, tick STUN: one address lookup goes to Google's public STUN server, and moves still travel directly. Strict corporate firewalls, carrier-grade or symmetric NAT can block a direct link, and with no relay server there is no fallback. For room codes and ratings, use Ranked online with a matchmaking server. Online matches are 1 v 1, have no undo, and are not autosaved.</p></details>`;}
 D.querySelectorAll('select[data-k]').forEach(x=>{x.onclick=e=>e.stopPropagation();x.onchange=e=>{e.stopPropagation();MP4[+x.dataset.k[1]]=x.value;renderMPDet();};});D.querySelectorAll('.nch').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.k;if(k[0]==='t')MP4[+k[1]]=b.dataset.n;else MPF[k]=b.dataset.n;renderMPDet();});
 D.querySelectorAll('[data-r]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(netRole!==b.dataset.r){netRole=b.dataset.r;netClose();}renderMPDet();});
 D.querySelectorAll('.mpcp').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=$(b.dataset.c);t.select();navigator.clipboard?.writeText(t.value).catch(()=>{});b.textContent='Copied';});
 const on=(id,f)=>{const x=$(id);if(x)x.onclick=e=>{e.stopPropagation();startAudio();f();};};
 const keep=()=>{const u=$('srurl'),n=$('srname');if(u)SRV.url=u.value.trim()||'ws://localhost:8787';if(n)SRV.name=n.value.trim();srvSave();};
 on('srcon',()=>{keep();srvConnect();});on('srdis',()=>{srvClose();SRV.me=null;srvSt('DISCONNECTED FROM SERVER');renderMPDet();});on('srq',()=>srvTx({t:'queue',nat:MPF.w}));on('srmk',()=>srvTx({t:'create'}));on('srcan',()=>srvTx({t:'cancel'})); on('srlr',()=>{SRV.rows=null;srvTx({t:'lb'});});
 on('srlv',()=>srvTx({t:'live'}));D.querySelectorAll('[data-watch]').forEach(b=>b.onclick=e=>{e.stopPropagation();startAudio();srvTx({t:'watch',code:b.dataset.watch});});
 on('trmk',()=>{const n=$('trnm');srvTx({t:'tcreate',name:n&&n.value.trim(),size:SRV.tsize||4});});on('trjb',()=>{const c=$('trjc');srvTx({t:'tjoin',code:c&&c.value});});
 on('trgo',()=>srvTx({t:'tstart'}));on('trlv',()=>srvTx({t:'tleave'}));D.querySelectorAll('[data-tsz]').forEach(b=>b.onclick=e=>{e.stopPropagation();SRV.tsize=+b.dataset.tsz;renderMPDet();});
 on('srjb',()=>{const c=($('srjc').value||'').trim().toUpperCase();if(!/^[A-Z2-9]{5}$/.test(c)){srvSt('Room codes are five letters or digits.','bad');return;}srvTx({t:'join',code:c});});
 on('srgo',()=>{srvTx({t:'start',w:MPF.w,b:MPF.b});startNet('w');});
 D.querySelectorAll('input').forEach(t=>t.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&t.id==='srjc')$('srjb').click();}));
 on('mpmk',hostOffer);on('mpcon',hostAnswer);on('mpjn',joinOffer);
 on('mpgo',()=>{if(MPM==='p2p'){if(!netLinked)return;netSend({t:'start',w:MPF.w,b:MPF.b});startNet('w');}else startHot();});
 D.querySelectorAll('textarea').forEach(t=>t.addEventListener('keydown',e=>e.stopPropagation()));}
STORY=initStory({portrait:n=>portrait(n),sfx:k=>UIS(k==='click'?'select':k),hideMenu,menu:()=>{showMenu();showPane('mmain',true);},voiceOn:()=>SET.talk&&SET.voice>0&&soundOn,vol:()=>Math.min(1,SET.vol*SET.voice*1.3),
 duel:o=>{startEl.classList.remove('live');startEl.style.opacity=0;loading(o.title.toUpperCase(),()=>{NET=null;netClose();campOp=null;lvl=o.lvl;WARG=o.specials?new WarChess(o.fen||undefined,o.specials):null;storyNext=true;newGame(o.side,o.fen,o.me||'us',o.foe);setChapter(o.title.toUpperCase());});}});
bind('mstory',()=>{startAudio();STORY.start();});bind('mnstory',()=>{startAudio();STORY.pick();});
window.__dbg&&Object.assign(__dbg,{story:()=>STORY,stb:()=>STB});
window.__dbg&&Object.assign(__dbg,{srv:()=>({st:SRV.st,me:SRV.me&&{...SRV.me},code:SRV.code,ranked:SRV.ranked,last:SRV.last,rows:SRV.rows,linked:netLinked,srvdc:!!(dc&&dc.srv)})});
let WCUR=null,WORLD=null,WOV=null;const WHOST=({srv:()=>SRV.url,cloud:()=>SET.cloud!==false,pf:()=>PFX,who:()=>SRV.name||'Commander',portrait:n=>portrait(n),voiceOn:()=>SET.talk&&SET.voice>0&&soundOn,vol:()=>Math.min(1,SET.vol*SET.voice*1.3),cmdName:n=>FACS[n]?.name||n,sfx:k=>UIS(k==='click'?'select':k),hideMenu,menu:()=>{showMenu();showPane('mmain',true);},
 duel:o=>{WCUR=o.owner||WAR;WOV=o.wx?{wx:o.wx,tod:o.tod}:null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading(o.title.toUpperCase(),()=>{NET=null;netClose();campOp=null;lvl=o.lvl;WARG=new WarChess(o.fen,o.specials);warNext=true;newGame(o.side,o.fen,o.yf,o.ef);setChapter(o.title.toUpperCase());setStatus(`${FACS[o.foe].name.toUpperCase()}: “${o.quip}”`);});},
 team:o=>{WCUR=o.owner||WAR;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;loading(o.title.toUpperCase(),()=>{NET=null;netClose();campOp=null;lvl=o.lvl;warNext=true;newTeam(o.f4);setChapter(o.title.toUpperCase());setStatus(`${FACS[o.foe].name.toUpperCase()}: “${o.quip}”`);});}});
RK=initRanked({FN,back:()=>showMenu(),play:(A,B,p)=>{campOp=null;netClose();hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;const fb=A.fac===B.fac?(Object.keys(FN).find(f=>f!==A.fac)):B.fac;
 loading(p.tour?'TOURNAMENT · RANKED':'RANKED · HOT-SEAT',()=>{NET='hot';newGame('w',null,A.fac,fb);RKG=true;setStatus(`RANKED · ${A.name.toUpperCase()} (WHITE) VS ${B.name.toUpperCase()} (BLACK)`);});}});
ES=initEditor({FN,who:()=>SRV.name||'Commander',back:()=>showMenu(),duel:o=>WHOST.duel(o),download:(n,t)=>{const u=URL.createObjectURL(new Blob([t],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=n;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}});bind('medsuite',()=>{startAudio();hideMenu();ES.open();});window.__es=ES;
// ---------- 10.1 Four Fronts on the 3D Four Powers board: fronts.mjs keeps the rules, this draws and animates them ----------
let FF3=null;const FF3NAMES=['Red · South','Blue · West','Yellow · North','Green · East'];
function ff3Start(S,seats,api){hideMenu();newTeam(['us','ir','ru','cn'],null,0);FF3={S,seats,api,t:0};document.body.classList.add('ff3');ff3Sync(true);legal4=[];ff3Bar();ff3Next();}
function ff3Sync(all){const S=FF3.S;B4=new Int8Array(200);for(let i=0;i<196;i++)B4[i]=S.b[i];
 for(let i=0;i<196;i++){const w=S.b[i],h=pieces[i];if(!w){if(h){all?dropPiece(h):explode(h);delete pieces[i];}continue;}const sd='s'+F4.seatOf(w),ty=F4.T[F4.typeOf(w)];
  if(!h||h.userData.side!==sd||h.userData.type!==ty){if(h)dropPiece(h);pieces[i]=makePiece(fac4[F4.seatOf(w)],ty,pos4(i),FACE4[F4.seatOf(w)],sd);}}
 for(let s=0;s<4;s++)if(!S.alive[s])grey(s);drawHL();}
function ff3Human(){return FF3&&!FF3.S.over&&FF3.seats[FF3.S.turn]==='human';}
function ff3Move(f,t){if(!FF3||busy||FF3.S.over)return false;const S=FF3.S,s=S.turn,p=S.b[f],cap=S.b[t];if(!FF3.api.F.legal(S,s).some(m=>m[0]===f&&m[1]===t))return false;
 FF3.api.play([f,t]);sel=null;busy=true;const promo=F4.typeOf(p)===0&&F4.typeOf(S.b[t])===4,me=FF3;let end=now+.8;try{end=anim4(f,t,cap,promo,s,null);}catch(e){console.warn(e);}
 lastMv={from:f,to:t};at(end,0,()=>{},()=>{busy=false;if(FF3!==me)return;ff3Sync(false);ff3Bar();ff3Next();});drawHL();return true;}
function ff3Next(){const F=FF3;if(!F)return;if(F.S.over){setChapter('CEASEFIRE');setStatus('FOUR FRONTS · '+F.api.win().toUpperCase());ff3Bar();return;}
 const s=F.S.turn;setStatus(`FOUR FRONTS · ${FF3NAMES[s].toUpperCase()} · ${F.seats[s]==='ai'?'AI IS THINKING':'YOUR MOVE'}`);
 if(F.seats[s]==='ai'){clearTimeout(F.t);F.t=setTimeout(()=>{if(FF3!==F||busy||F.S.over)return;const m=F.api.ai();if(m)ff3Move(m[0],m[1]);},450);}}
function ff3Bar(){let b=$('ff3d');if(!b){b=document.createElement('div');b.id='ff3d';document.body.appendChild(b);b.addEventListener('click',e=>{if(e.target.closest('[data-x]'))ff3Exit();});}
 const S=FF3.S;b.className='on';b.innerHTML=`<b>Four Fronts</b> ${[0,1,2,3].map(s=>`<span class="ff3s${S.alive[s]?'':' out'}${S.turn===s&&!S.over?' on':''}" style="--c:${['#e0473a','#3b7be0','#e8c23a','#3bbf6a'][s]}">${FF3NAMES[s]} <em>${S.score[s]}</em></span>`).join('')}${S.over?`<strong id="ff3win">${FF3.api.win()}</strong>`:''}<button class="lvb" data-x="1">2D board</button>`;}
function ff3Exit(){if(!FF3)return;const F=FF3;clearTimeout(F.t);FF3=null;document.body.classList.remove('ff3');over=true;started=false;busy=false;tasks=[];const b=$('ff3d');if(b)b.className='';F.api.back();}
{const o={...A};A.own=sq=>FF3?(sq!=null&&ff3Human()&&!!FF3.S.b[sq]&&F4.seatOf(FF3.S.b[sq])===FF3.S.turn):o.own(sq);
 A.targets=sq=>FF3?(ff3Human()?FF3.api.F.legal(FF3.S,FF3.S.turn).filter(m=>m[0]===+sq).map(m=>({to:m[1],cap:!!FF3.S.b[m[1]]})):[]):o.targets(sq);
 A.checks=()=>FF3?[0,1,2,3].filter(s=>FF3.S.alive[s]&&FF3.api.F.inCheck(FF3.S,s)).map(s=>FF3.api.F.kingSq(FF3.S.b,s)):o.checks();
 A.myTurn=()=>FF3?(started&&!busy&&ff3Human()):o.myTurn();A.move=(f,t)=>FF3?ff3Move(+f,+t):o.move(f,t);}
window.__ff3px=sq=>{camera.updateMatrixWorld();const v=pos4(+sq).setY(.15).project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};};
window.__ff3=()=>FF3&&{S:FF3.S,seats:FF3.seats.slice(),busy,pieces:Object.keys(pieces).length,mode:MODE};
FF=initFronts({back:()=>showMenu(),board3d:(S,seats,api)=>ff3Start(S,seats,api)});bind('mfronts',()=>{startAudio();hideMenu();FF.open();});window.__ff=FF;
bind('mranked',()=>{startAudio();hideMenu();RK.open('ladder');});window.__rk=RK;
WAR=initWar(WHOST);WORLD=initWorld(WHOST);bind('mworld',()=>{startAudio();WORLD.start();});
bind('mcoop',()=>{startAudio();coopMenu();});
bind('mwar',()=>{startAudio();WAR.start();});
const THEA=initTheatre(WHOST);window.__thea=THEA;bind('mtheatre',()=>{startAudio();THEA.start();});
bind('mmp',()=>{renderMP();showPane('mmpp2');});
window.__dbg&&Object.assign(__dbg,{wov:()=>WCUR&&WOV,world:()=>WORLD,segs:()=>allSegs(),vetTags:()=>Object.values(pieces).flatMap(p=>p.children.filter(c=>c.userData.vet).map(c=>c.userData.vet)),net:()=>({NET,you,linked:netLinked,role:netRole,fen:G.fen(),turn4,over})});
window.__dbg&&(__dbg.mateSetup=()=>{const c=campOp;newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');campOp=c;});
bind('endnext',()=>{if($('endnext').dataset.coop!=null){const i=+$('endnext').dataset.coop;delete $('endnext').dataset.coop;hideEnd();coopStart(i);return;}if($('endnext').dataset.pz){hideEnd();pzStart(true);return;}if($('endnext').dataset.rpl&&RPL){hideEnd();RPL.pend=0;RPL.play=true;RPL.t=performance.now()+800;rpBar();return;}delete $('endnext').dataset.rpl;if($('endnext').dataset.story){hideEnd();STB=false;started=false;over=true;STORY.back();return;}if($('endnext').dataset.war){hideEnd();WARB=false;started=false;over=true;(WCUR||WAR).back();return;}const i=+$('endnext').dataset.op;if(!OPS[i]||!cpOpen(i))return;hideEnd();cpSel=i;renderCamp();$('cpgo').click();});
// ---- Replays & highlight reels (0.17.0) ----
let R4START=null,RPL=null,rpSel=null,rpRec=null;
const rpN=()=>RPL?RP.plies(RPL.r):0;
function rpKind(){return NET==='spec'?'SPECTATED':NET==='hot'||NET==='hot4'?'HOT-SEAT':NET==='p2p'?(dc&&dc.srv?(SRV.ranked?'RANKED':'ONLINE ROOM'):'ONLINE · DIRECT'):WARB?'WAR ROOM':STB?'STORY':campOp||lastOp?'CAMPAIGN':'VS COMPUTER';}
function recordReplay(line,sub){if(RPL||!started)return;try{let r;
 if(MODE==='duel'){const hv=G.history({verbose:true});if(TL().length<2)return;const c=new Chess();c.loadPgn(G.pgn());while(c.undo());
  const T=TL();r={mode:'duel',fac:{...fac},fen:SEG.length?tlStart():c.fen(),moves:T.map(e=>e.ev?{set:e.fen,san:e.san,ev:e.ev}:e.san),meta:T.map(e=>e.ev?{v:e.ev==='repel'?3:1,cap:null,by:null,chk:false,mate:false,promo:false,ev:e.ev}:RP.metaDuel([e.m])[0]),you,title:`${FN[fac.w]} vs ${FN[fac.b]}`};}
 else{if(moves4.length<4||!R4START)return;r={mode:'team',fac4:fac4.slice(),setup:R4START.setup,turn0:R4START.turn,m4:moves4.map(m=>({s:m.s,san:m.san,cap:m.cap,f:m.f,t:m.t})),meta:RP.metaTeam(moves4),title:teamName(0)+' vs '+teamName(1)};}
 const op=lastOp||campOp;Object.assign(r,{kind:rpKind(),op:op?op.title:null,result:sub,line,theme:TH.id});RP.add(r);}catch(e){console.warn('replay',e);}}
function rpUI(){if($('rpbar'))return;const d=document.createElement('div');d.id='rpbar';
 d.innerHTML=`<div class="rpt"><b id="rptitle">REPLAY</b><span id="rpsub"></span><span class="rpk" id="rpmv">MOVE 0 / 0</span></div><div id="rpscrub"><div id="rpfill"></div><div id="rpknob"></div></div>
 <div class="rpc"><button id="rp0" title="Start (Home)">|◀</button><button id="rpb" title="Step back (←)">◀</button><button id="rpp" title="Play / pause (Space)">▶</button><button id="rpf" title="Step forward (→)">▶|</button><button id="rpe" title="End (End)">▶▶|</button>
 <button id="rpsp" title="Playback speed">1×</button><span class="sp"></span><button id="rphl" title="Highlight reel (H)">HIGHLIGHTS</button><button id="rpcam" title="Camera (C)">FREE CAM</button><button id="rpdir" title="Replay director (V)">DIRECTOR</button><button id="rpx" title="Exit (Esc)">EXIT</button></div>`;
 document.body.appendChild(d);const c=document.createElement('div');c.id='rpcap';document.body.appendChild(c);const rc=document.createElement('div');rc.id='rprec';rc.textContent='● REC · EXPORTING REEL';document.body.appendChild(rc);
 const B=(id,f)=>$(id).addEventListener('click',e=>{e.stopPropagation();UIS('click');f();});
 B('rp0',()=>rpGo(0));B('rpb',()=>rpGo(RPL.i-1));B('rpf',()=>rpGo(RPL.i+1));B('rpe',()=>rpGo(rpN()));B('rpp',rpToggle);
 B('rpsp',()=>{RPL.speed=RPL.speed>=4?1:RPL.speed*2;rpBar();});B('rpcam',()=>{cine=!cine;if(cine&&RPL.dir)rpDir();rpBar();});B('rpdir',rpDir);B('rphl',()=>{if(RPL.reel)rpReelStop();else rpReel(false);});B('rpx',rpExit);
 const S=$('rpscrub');S.addEventListener('pointerdown',e=>{e.stopPropagation();const q=ev=>{const b=S.getBoundingClientRect();rpGo(Math.round(Math.max(0,Math.min(1,(ev.clientX-b.left)/b.width))*rpN()));};q(e);
  const mv=ev=>q(ev),up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);};addEventListener('pointermove',mv);addEventListener('pointerup',up);});
 for(const e of ['pointerdown','click','wheel'])d.addEventListener(e,ev=>ev.stopPropagation());}
function rpBar(){if(!RPL)return;{const b=$('rpdir');if(b)b.classList.toggle('on',!!RPL.dir);}const n=rpN(),i=RPL.pend!=null?RPL.pend:RPL.i,r=RPL.r;
 $('rptitle').textContent=RPL.reel?'HIGHLIGHT REEL':'REPLAY';$('rpsub').textContent=`${r.title} · ${r.kind||''}${r.op?' · '+r.op:''}`;
 $('rpmv').textContent=r.mode==='team'?`PLY ${i} / ${n}`:`MOVE ${Math.ceil(i/2)} / ${Math.ceil(n/2)}`;
 const pc=n?i/n*100:0;$('rpfill').style.width=pc+'%';$('rpknob').style.left=pc+'%';
 const S=$('rpscrub');S.querySelectorAll('i').forEach(x=>x.remove());for(const h of RP.highlights(r,5)){const t=document.createElement('i');t.style.left=((h+1)/n*100)+'%';S.appendChild(t);}
 $('rpp').textContent=RPL.play?'❚❚':'▶';$('rpp').classList.toggle('on',RPL.play);$('rpsp').textContent=RPL.speed+'×';$('rpcam').textContent=cine?'CINEMATIC':'FREE CAM';$('rpcam').classList.toggle('on',cine);$('rphl').classList.toggle('on',!!RPL.reel);}
function rpStart(id,mode){const r=RP.get(id);if(!r)return false;startAudio();rpUI();const go=()=>{hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;hideEnd();
 loading(mode==='watch'?'REPLAY · '+r.title.toUpperCase():'HIGHLIGHT REEL',()=>{campOp=null;netClose();lastOp=null;storyNext=warNext=false;
  const cine0=RPL?RPL.cine0:cine;RPL=null;
  if(r.theme&&r.theme!==TH.id&&themeById(r.theme).id===r.theme)applyTheme(r.theme,false);
  if(r.mode==='duel'){NET='hot';const rf=r.fac||{w:'us',b:'ir'};newGame('w',r.fen,rf.w,rf.b);}else{NET='hot4';newTeam(r.fac4,r.setup,r.turn0||0);}
  RPL={r,id,i:0,play:mode==='watch',speed:1,reel:null,t:performance.now()+1500,cine0};cine=false;controls.enabled=true;
  document.body.classList.add('rpl');setStatus(`REPLAY · ${r.title.toUpperCase()}`);rpBar();if(mode!=='watch')rpReel(mode==='export');});};
 if(menuPaused()&&!RPL)confirmBox('Replays','Leave this game?','Watching a replay leaves the game in progress. It stays in the autosave, so Continue resumes it.','Watch',go);else go();return true;}
function rpStep(){const r=RPL.r,i=RPL.i;if(i>=rpN()||busy)return false;let ok;
 if(r.mode==='duel'){const x=r.moves[i];if(x&&typeof x==='object'){segCut(x.ev,x.san,x.set);G.load(x.set);clearField();buildFromBoard();lastMv=null;setStatus(x.san.toUpperCase());drawHL();updHUD();ok=true;}else ok=applyMove(x,false);}else{const m=r.m4[i];if(turn4!==m.s)turn4=m.s,legal4=F4.legal(B4,turn4);ok=apply4(m.f*256+m.t,false);}
 if(!ok){RPL.play=false;rpBar();return false;}RPL.i++;if(RPL.dir)dirShot(i);rpBar();return true;}
function rpGo(k){if(!RPL)return;RPL.pend=Math.max(0,Math.min(rpN(),k|0));if(RPL.reel)rpReelStop();rpBar();}
function rpSeek(k){const r=RPL.r;tasks=[];if(cineShot)endCine();hideEnd();
 if(r.mode==='duel'){G=new Chess(r.fen);SEG=[];for(let j=0;j<k;j++){const x=r.moves[j];if(x&&typeof x==='object'){segCut(x.ev,x.san,x.set);G.load(x.set);}else G.move(x);}you=G.turn();clearField();buildFromBoard();const hv=G.history({verbose:true});lastMv=hv[hv.length-1]||null;}
 else{B4=F4.initial();if(r.setup){B4.fill(0);for(const [i,p] of r.setup)B4[i]=p;}moves4=[];hist4=[];for(let j=0;j<k;j++){const m=r.m4[j];hist4.push({b:Int8Array.from(B4),turn:m.s,half:0,last:null,n:j});F4.make(B4,m.f*256+m.t);moves4.push({...m});}
  turn4=k<r.m4.length?r.m4[k].s:((r.m4[k-1]||{s:3}).s+1)%4;legal4=F4.legal(B4,turn4);clearField();build4();const m=r.m4[k-1];lastMv=m?{from:m.f,to:m.t}:null;}
 RPL.i=k;over=false;busy=false;sel=null;drawHL();updHUD();rpBar();}
function rpToggle(){if(!RPL)return;if(RPL.reel)rpReelStop();if(!RPL.play&&RPL.i>=rpN())RPL.pend=0;RPL.play=!RPL.play;RPL.t=0;rpBar();}
function rpCap(on,h){const c=$('rpcap');if(!on){c.classList.remove('on');return;}const k=RP.caption(RPL.r,h),R=RPL.reel;
 c.innerHTML=`<small>HIGHLIGHT ${R.ri+1} / ${R.list.length} · ${k.no}</small><b>${k.what}</b><span>${k.san}</span>`;c.classList.add('on');}
function rpReel(rec){const list=RP.highlights(RPL.r,5);if(!list.length){setStatus('NO HIGHLIGHTS IN THIS MATCH · CAPTURES MAKE THE REEL');return false;}
 RPL.play=false;RPL.reel={list,ri:-1,st:'next',t:0,rec};if(rec)rpRecStart();rpBar();return true;}
function rpReelStop(done){const R=RPL&&RPL.reel;if(!R)return;RPL.reel=null;rpCap(false);if(R.rec)rpRecStop(done);rpBar();}
function rpReelTick(){const R=RPL.reel,now=performance.now();if(busy||cineShot&&R.st!=='play')return;
 if(R.st==='next'){R.ri++;if(R.ri>=R.list.length){rpReelStop(true);setStatus('HIGHLIGHT REEL COMPLETE');return;}const h=R.list[R.ri];rpSeek(Math.max(0,h-1));if(h>=1){RPL.i=h-1;}rpCap(true,h);R.st='pre';R.t=now+1500;rpBar();}
 else if(R.st==='pre'&&now>R.t){if(RPL.i<R.list[R.ri])rpStep();R.st='play';R.t=now+400;}
 else if(R.st==='play'&&now>R.t&&!busy&&!cineShot){R.st='hold';R.t=now+1100;}
 else if(R.st==='hold'&&now>R.t){rpCap(false);R.st='next';}}
// Seek one ply before the highlight, then play it: the bullet-time camera follows the capture.
function rpRecStart(){try{const st=renderer.domElement.captureStream(30);if(AC&&master&&AC.createMediaStreamDestination){const d=AC.createMediaStreamDestination();master.connect(d);for(const t of d.stream.getAudioTracks())st.addTrack(t);rpRec={dest:d};}else rpRec={};
 const mt=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));const mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:undefined);
 const RR=rpRec;RR.mr=mr;RR.chunks=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)RR.chunks.push(e.data);};mr.start(500);document.body.classList.add('rprec');}catch(e){console.warn('rec',e);rpRec=null;setStatus('VIDEO EXPORT IS NOT SUPPORTED HERE');}}
function rpRecStop(save){const R=rpRec;rpRec=null;document.body.classList.remove('rprec');if(!R||!R.mr)return;const r=RPL&&RPL.r;
 R.mr.onstop=()=>{try{if(R.dest)master.disconnect(R.dest);}catch{}if(!save)return;const blob=new Blob(R.chunks,{type:'video/webm'});window.__rpBlob=blob;
  const a=document.createElement('a'),nm=(r?r.title:'match').replace(/[^a-z0-9]+/gi,'-').toLowerCase();a.href=URL.createObjectURL(blob);a.download=`${rpClipName||'highlights'}-${nm}-${new Date().toISOString().slice(0,10)}.webm`;window.__rpName=a.download;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);
  setStatus(`${rpClipName?'CLIP':'HIGHLIGHT REEL'} EXPORTED · ${(blob.size/1048576).toFixed(1)} MB WEBM`);};R.mr.stop();}
function rpDrop(){if(!RPL)return;rpReelStop(false);cine=RPL.cine0;RPL=null;document.body.classList.remove('rpl');}
function rpExit(){if(!RPL)return;DIRC=null;rpReelStop(false);const id=RPL.id;cine=RPL.cine0;RPL=null;document.body.classList.remove('rpl');$('rpcap').classList.remove('on');
 tasks=[];if(cineShot)endCine();hideEnd();NET=null;started=false;over=true;busy=false;rpSel=id;showMenu();showPane('mrep');}
function rpEndCard(line,sub){$('endh').textContent='REPLAY COMPLETE';$('endres').textContent=RPL.r.result||sub;$('endsub').textContent=RPL.r.line||line;const nx=$('endnext');for(const k of ['war','story','op'])delete nx.dataset[k];
 nx.style.display='';nx.textContent='WATCH AGAIN';nx.dataset.rpl=1;$('endnew').style.display='none';RPL.play=false;rpBar();endEl.style.opacity=1;endEl.classList.add('live');}
setInterval(()=>{if(!RPL)return;if(RPL.pend!=null&&!busy){const k=RPL.pend;RPL.pend=null;rpSeek(k);RPL.t=performance.now()+600;}
 if(RPL.reel){rpReelTick();return;}if(!RPL.play||over)return;if(busy||cineShot){RPL.t=performance.now()+[0,900,450,0,160][RPL.speed];return;}
 if(performance.now()<RPL.t)return;if(RPL.i>=rpN()){RPL.play=false;rpBar();return;}rpStep();},80);
addEventListener('keydown',e=>{if(!RPL||menuLive())return;const k=e.key;let h=true;
 if(k==='Escape')rpExit();else if(k===' ')rpToggle();else if(k==='ArrowLeft')rpGo(RPL.i-1);else if(k==='ArrowRight')rpGo(RPL.i+1);else if(k==='Home')rpGo(0);else if(k==='End')rpGo(rpN());
 else if(k==='h'||k==='H'){if(RPL.reel)rpReelStop();else rpReel(false);}else if(k==='c'||k==='C'){cine=!cine;rpBar();}else if(k==='v'||k==='V')rpDir();else h=false;
 if(h){e.preventDefault();e.stopImmediatePropagation();}},true);
// Replays pane
function renderReplays(){const L=$('rplist'),all=RP.list();L.innerHTML='';if(!all.find(x=>x.id===rpSel))rpSel=all[0]&&all[0].id;
 if(!all.length){L.innerHTML='<div class="rpempty">NO RECORDINGS YET.<br>Finish any match (campaign, skirmish, hot-seat, online, story or War Room) and it appears here automatically.</div>';$('rpbrief').innerHTML='<div class="cpk">ARCHIVE</div><h3>Match archive</h3><p>The last '+RP.MAX+' finished matches are kept on this computer. Watch them back with a free camera, or let the director cut a highlight reel of the biggest captures and export it as a WebM video.</p>';$('rpnote').textContent='0 recordings';return;}
 all.forEach((r,i)=>{const b=document.createElement('button');b.className='cpo rpo b'+(r.id===rpSel?' cur':'');b.dataset.id=r.id;
  const sw=r.mode==='team'?r.fac4.map(f=>`<s style="--c:${FLG[f]}"></s>`).join(''):`<s style="--c:${FLG[r.fac.w]}"></s><s style="--c:${FLG[r.fac.b]}"></s>`;
  b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small>${RP.fmtWhen(r.at)} · ${r.kind||(r.mode==='team'?'2 V 2':'1 V 1')}</small>${r.op||r.title}</span><i class="cpm">${sw}</i><b class="cps">${r.result||''}</b>`;
  b.onclick=e=>{e.stopPropagation();rpSel=r.id;renderReplays();};L.appendChild(b);});
 const r=RP.get(rpSel),n=RP.plies(r),hl=RP.highlights(r,5),caps=r.meta.filter(m=>m.v>0).length;
 $('rpbrief').innerHTML=`<div class="cpk">RECORDING · ${RP.fmtWhen(r.at)}</div><h3>${r.op||r.title}</h3><div class="cpvs">${r.mode==='team'?`<b style="--c:${FLG[r.fac4[0]]}">${FN[r.fac4[0]]} & ${FN[r.fac4[2]]}</b><i>VS</i><b style="--c:${FLG[r.fac4[1]]}">${FN[r.fac4[1]]} & ${FN[r.fac4[3]]}</b>`:`<b style="--c:${FLG[r.fac.w]}">${FN[r.fac.w]}</b><i>VS</i><b style="--c:${FLG[r.fac.b]}">${FN[r.fac.b]}</b>`}</div>
 <dl><dt>Result</dt><dd>${r.result||'-'}</dd><dt>Length</dt><dd>${r.mode==='team'?n+' plies':Math.ceil(n/2)+' moves'} · ${caps} capture${caps===1?"":"s"}</dd><dt>Mode</dt><dd>${r.kind||''}</dd></dl>
 <div class="cpk">HIGHLIGHTS · ${hl.length}</div><div class="rphl">${hl.map(h=>{const c=RP.caption(r,h);return `<span>${c.no} · ${c.san}</span>`;}).join('')||'<span>No captures</span>'}</div>
 <div class="rpacts"><button class="b cpgo" id="rpwatch">Watch</button><button class="b" id="rphls" ${hl.length?'':'disabled'}>Highlights</button><button class="b" id="rpexp" ${hl.length&&window.MediaRecorder?'':'disabled'}>Export reel</button><button class="b rpdel" id="rpdel">Delete</button></div>`;
 $('rpnote').textContent=`${all.length} of ${RP.MAX} recordings · oldest are replaced automatically`;
 const on=(id,f)=>$(id).onclick=e=>{e.stopPropagation();UIS('click');f();};on('rpwatch',()=>rpStart(r.id,'watch'));on('rphls',()=>rpStart(r.id,'reel'));on('rpexp',()=>rpStart(r.id,'export'));
 on('rpdel',()=>confirmBox('Replays','Delete recording?',`${r.op||r.title} · ${RP.fmtWhen(r.at)}. This cannot be undone.`,'Delete',()=>{RP.del(r.id);rpSel=null;renderReplays();showPane('mrep',true);}));}
bind('mbrep',()=>showPane('mrep'));
Object.assign(window.__dbg,{rp:{list:RP.list,get:RP.get,start:rpStart,exit:rpExit,go:rpGo,state:()=>RPL&&{i:RPL.i,n:rpN(),play:RPL.play,reel:RPL.reel&&{ri:RPL.reel.ri,st:RPL.reel.st,n:RPL.reel.list.length},pend:RPL.pend},blob:()=>window.__rpBlob||null,team:()=>({b:Array.from(B4),turn:turn4,legal:legal4.slice(),n:moves4.length,last:moves4.length?moves4[moves4.length-1].san:null}),move4:m=>apply4(m,true),record:(l,s)=>recordReplay(l,s),toggle:rpToggle}});

// ---- Commander progression (0.18.0) ----
const PGMATS={};
function pgFac(){try{return MODE==='team'?fac4[0]:fac[NET==='hot'?'w':you];}catch(e){return null;}}
function FACS_LINES(f){return FACS[f]||{lines:{}};}
function pgMat(owner){const sk=PG.load().eq.skin,S=PG.SKINS[sk];const mine=owner!=null&&(owner===(NET==='hot'?'w':you)||owner==='s0');if(!S||!mine)return VMAT;
 return PGMATS[sk]||(PGMATS[sk]=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:S.roughness??.9,metalness:S.metalness||0,color:S.color,emissive:S.emissive||0,emissiveIntensity:S.emissive?.6:0}));}
function pgDiff(){try{return 1+Math.round(lvl*4/Math.max(1,LEVELS.length-1));}catch(e){return 2;}}
let pgLast=null,pgOp=false;
function pgAward(sub){let el=$('endxp');if(!el){el=document.createElement('div');el.id='endxp';$('endsub').after(el);}el.innerHTML='';pgLast=null;
 if(RPL||!started)return;const S=String(sub||'');let result=/DRAW|STALEMATE/.test(S)?'draw':/DEFEAT|FAILED|WEST & EAST WIN/.test(S)?'loss':/VICTORY|WIN|COMPLETE/.test(S)?'win':'draw';
 let caps=0,moves=0;try{if(MODE==='team'){moves=moves4.length/4|0;caps=moves4.filter(m=>m.cap&&m.s%2===0).length;}else{const h=G.history({verbose:true});moves=h.length/2|0;caps=h.filter(m=>m.captured&&m.color===you).length;}}catch(e){}
 const mode=NET==='hot'||NET==='hot4'?'hot':NET==='p2p'?'net':pgOp?'campaign':'ai';
 const r=PG.award({result,caps,moves,diff:pgDiff(),mode,bonus:CPATH.bonus(result)});pgLast=r;const pc=Math.round(r.lv.next?r.lv.into/r.lv.next*100:100);
 el.innerHTML=`<div class="xpl"><b>LV ${r.after}</b><span>+${r.gain} XP</span><i>${r.lv.next?r.lv.into+' / '+r.lv.next:'MAX'}</i></div><div class="xpb"><s style="width:${pc}%"></s></div>`+
  (r.after>r.before?`<div class="xpup">PROMOTED TO COMMANDER LEVEL ${r.after}</div>`:'')+(r.fresh.length?`<div class="xpun">${r.fresh.map(u=>`<span><small>${PG_KIND[u.kind]}</small>${u.name}</span>`).join('')}</div>`:'');
 if(r.fresh.length){try{UIS('click');}catch(e){}}}
const PG_KIND={theme:'BOARD THEME',skin:'PIECE SKIN',outfit:'OUTFIT',voice:'VOICE LINES'};
let pgSel=null;
function renderProg(){const p=PG.load(),lv=PG.levelOf(p.xp),L=$('pglist');L.innerHTML='';
 const base=[{lvl:1,kind:'outfit',id:'field',name:'Field Uniform',desc:'Standard issue kit'},{lvl:1,kind:'skin',id:'std',name:'Standard Pieces',desc:'Classic voxel finish'}];
 const all=[...base,...PG.UNLOCKS.filter(u=>!(u.kind==='theme'&&PG.STARTER_THEMES.includes(u.id)))];if(!pgSel||!all.find(u=>u.kind+u.id===pgSel))pgSel=all[0].kind+all[0].id;
 const isEq=u=>u.kind==='voice'?p.eq.voice.includes(u.id):u.kind==='theme'?TH.id===u.id:p.eq[u.kind]===u.id;
 all.forEach(u=>{const ok=u.lvl<=lv.lvl,b=document.createElement('button');b.className='cpo pgo b'+(u.kind+u.id===pgSel?' cur':'')+(ok?'':' lock')+(isEq(u)?' done':'');
  b.innerHTML=`<em>${String(u.lvl).padStart(2,'0')}</em><span><small>${PG_KIND[u.kind]}</small>${u.name}</span><i class="cpm"></i><b class="cps">${!ok?'LEVEL '+u.lvl:isEq(u)?'EQUIPPED':'UNLOCKED'}</b>`;
  b.onclick=e=>{e.stopPropagation();pgSel=u.kind+u.id;renderProg();};L.appendChild(b);});
 const u=all.find(u=>u.kind+u.id===pgSel),ok=u.lvl<=lv.lvl,pc=Math.round(lv.next?lv.into/lv.next*100:100);
 $('pgbrief').innerHTML=`<div class="cpk">COMMANDER RECORD</div><div class="pglv"><b>${lv.lvl}</b><span>COMMANDER LEVEL<br><i>${p.xp} XP total · ${lv.next?lv.next-lv.into+' XP to level '+(lv.lvl+1):'max level'}</i></span></div><div class="xpb"><s style="width:${pc}%"></s></div>
 <dl><dt>Matches</dt><dd>${p.games}</dd><dt>Wins</dt><dd>${p.wins}</dd><dt>Unlocked</dt><dd>${all.filter(u=>u.lvl<=lv.lvl).length} / ${all.length}</dd></dl>
 <div class="cpk">${PG_KIND[u.kind]}</div><h3>${u.name}</h3><p>${u.desc}.${ok?'':' Reach Commander Level '+u.lvl+' to unlock.'}</p>
 <div class="rpacts"><button class="b cpgo" id="pgeq" ${ok?'':'disabled'}>${u.kind==='voice'?(isEq(u)?'Turn off':'Turn on'):isEq(u)?'Equipped':'Equip'}</button></div>`;
 $('pgnote').textContent='Earn XP from every finished match · skins, outfits and voice lines apply from your next match';
 $('pgeq').onclick=e=>{e.stopPropagation();UIS('click');if(u.kind==='theme'){applyTheme(u.id);flashTheme();}else{PG.equip(u.kind,u.id);}renderProg();};}
bind('mbprog',()=>showPane('mprog'));
Object.assign(window.__dbg,{pg:{load:PG.load,award:r=>PG.award(r),equip:PG.equip,reset:PG.reset,last:()=>pgLast,mat:o=>pgMat(o)!==VMAT,locked:PG.themeLocked,look:f=>CMD&&CMD.list.map(c=>({fac:c.fac,jk:c.F.jk}))}});

// ---- Daily puzzle (0.19.0) ----
let PZ=null,pzNext=false,pzRes=null,pzTO=null;
function pzClear(){if(PZ&&PZ.prevTheme&&TH.id!==PZ.prevTheme)applyTheme(PZ.prevTheme,false);PZ=null;clearInterval(pzTO);pzTO=null;const t=$('pzhud');if(t)t.remove();}
function pzToday(){return DY.forDay(PUZZLES,window.__pzDay||DY.dayKey());}
function mate1(c){for(const m of c.moves()){c.move(m);const k=c.isCheckmate();c.undo();if(k)return m;}return null;}
function pzForced(c,n){if(c.isCheckmate())return true;if(n<=0||c.isGameOver())return false;// defender to move: every reply must allow forced mate in n
 for(const r of c.moves()){c.move(r);let ok=false;for(const m of c.moves()){c.move(m);ok=pzForced(c,n-1);c.undo();if(ok)break;}c.undo();if(!ok)return false;}return true;}
function pzStart(retry){const P=pzToday(),keep=retry&&PZ&&PZ.day===P.day?PZ:null;const prev=keep?keep.prevTheme:TH.id;pzClear();
 NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();pzNext=true;
 PZ={...P,tw:P.twist,lives:keep?keep.lives:P.twist.lives,left:P.n,prevTheme:prev,t0:performance.now(),hinted:false};
 if(PZ.tw.theme&&TH.id!==PZ.tw.theme)applyTheme(PZ.tw.theme,false);
 newGame(P.side,P.fen);PZ.left=P.n;setChapter('DAILY PUZZLE');setStatus(`${P.code} · MATE IN ${P.n} · ${PZ.tw.name.toUpperCase()}`);pzHud();
 if(PZ.tw.time){PZ.dl=performance.now()+PZ.tw.time*1000;pzTO=setInterval(()=>{if(!PZ||over){clearInterval(pzTO);return;}pzHud();if(performance.now()>PZ.dl&&!busy){clearInterval(pzTO);pzFail('TIME UP · REINFORCEMENTS ARRIVED',true);}},250);}}
function pzHud(){if(!PZ)return;let el=$('pzhud');if(!el){el=document.createElement('div');el.id='pzhud';document.body.appendChild(el);}
 const tl=PZ.dl?Math.max(0,Math.ceil((PZ.dl-performance.now())/1000)):null;
 el.innerHTML=`<small>DAILY PUZZLE · ${PZ.day}</small><b>${PZ.code}</b><span>Mate in ${PZ.n} · ${PZ.tw.name}</span><i>${'◆'.repeat(PZ.lives)}${'◇'.repeat(Math.max(0,PZ.tw.lives-PZ.lives))}${tl!=null?` · ${tl}s`:''}</i>`;}
function pzReply(mv){// called after the solver's move when it is the defender's turn
 const c=new Chess(G.fen());PZ.left--;
 if(!pzForced(c,PZ.left)){busy=true;setTimeout(()=>pzFail(`${mv.san} lets the enemy king escape`),900);return;}
 const rs=c.moves({verbose:true});rs.sort((a,b)=>(b.captured?1:0)-(a.captured?1:0)||(b.san.includes('+')?1:0)-(a.san.includes('+')?1:0));const r=rs[0];
 setTimeout(()=>{if(!PZ||over)return;const go=()=>{if(busy)return setTimeout(go,60);applyMove({from:r.from,to:r.to,promotion:r.promotion},false);setStatus(`ENEMY REPLIES ${r.san} · MATE IN ${PZ.left}`);};go();},700);}
function pzFail(why,final){if(!PZ||over)return;PZ.lives=final?0:PZ.lives-1;DY.fail(PZ.day);pzHud();
 if(PZ.lives>0){setStatus(`WRONG · ${why.toUpperCase()} · ${PZ.lives} ATTEMPT${PZ.lives>1?'S':''} LEFT`);setTimeout(()=>{if(PZ)pzStart(true);},1600);return;}
 over=true;busy=false;cancelEngine();showEnd(`${PZ.code} · ${why}`,'PUZZLE FAILED');}
function pzEnd(line,sub){const win=sub!=='PUZZLE FAILED';const $n=$('endnext');$('endh').textContent='DAILY PUZZLE';$n.style.display='';$n.dataset.pz=1;$n.textContent=win?'PLAY AGAIN':'RETRY PUZZLE';
 if(win){const t=((performance.now()-PZ.t0)/1000).toFixed(1);pzRes=DY.solve(PZ.day);line=`${PZ.code} · SOLVED IN ${t}s${PZ.hinted?' · HINT USED':''} · STREAK ${pzRes.streak} (BEST ${pzRes.best})`;sub=pzRes.milestone?`${pzRes.streak}-DAY STREAK!`:'SOLVED';}
 else pzRes=null;return {line,sub};}
function pzXP(){let el=$('endxp');if(!el){el=document.createElement('div');el.id='endxp';$('endsub').after(el);}el.innerHTML='';pgLast=null;if(!pzRes||pzRes.already){if(pzRes)el.innerHTML='<div class="xpup">ALREADY SOLVED TODAY · COME BACK TOMORROW</div>';return;}
 const xp=PZ.hinted?Math.round(pzRes.xp/2):pzRes.xp,p=PG.load(),before=PG.levelOf(p.xp).lvl;p.xp+=xp;PG.save(p);const lv=PG.levelOf(p.xp),fresh=PG.UNLOCKS.filter(u=>u.lvl>before&&u.lvl<=lv.lvl&&!PG.STARTER_THEMES.includes(u.id));
 pgLast={gain:xp,before,after:lv.lvl,fresh,lv,daily:pzRes};const pc=Math.round(lv.next?lv.into/lv.next*100:100);
 el.innerHTML=`<div class="xpl"><b>LV ${lv.lvl}</b><span>+${xp} XP</span><i>🔥 ${pzRes.streak}-day streak</i></div><div class="xpb"><s style="width:${pc}%"></s></div>`+(pzRes.milestone?`<div class="xpup">STREAK MILESTONE · +200 BONUS XP</div>`:'')+(lv.lvl>before?`<div class="xpup">PROMOTED TO COMMANDER LEVEL ${lv.lvl}</div>`:'')+(fresh.length?`<div class="xpun">${fresh.map(u=>`<span><small>${PG_KIND[u.kind]}</small>${u.name}</span>`).join('')}</div>`:'');}
function renderDaily(){const P=pzToday(),d=DY.load(),st=DY.current(d,P.day),done=!!d.solved[P.day],L=$('dylist');L.innerHTML='';
 const [y,m,dd]=P.day.split('-').map(Number);for(let i=6;i>=0;i--){const k=DY.dayKey(new Date(y,m-1,dd-i)),b=document.createElement('div');b.className='dyd'+(d.solved[k]?' ok':d.failed[k]?' no':'')+(i===0?' cur':'');
  b.innerHTML=`<small>${new Date(y,m-1,dd-i).toLocaleDateString('en-GB',{weekday:'short'}).toUpperCase()}</small><b>${d.solved[k]?'✓':d.failed[k]?'✗':'·'}</b><i>${k.slice(5)}</i>`;L.appendChild(b);}
 const nx=DY.MILESTONES.find(x=>x>st)||st+1;
 $('dybrief').innerHTML=`<div class="cpk">DAILY PUZZLE · ${P.day}</div><h3>${P.code}</h3><p>${P.brief}</p><dl><dt>Twist</dt><dd>${P.twist.name}</dd><dt>Orders</dt><dd>${P.twist.desc}</dd><dt>Side</dt><dd>${SN[P.side]}</dd><dt>Reward</dt><dd>${done?'Claimed today':'+'+DY.rewardFor(st+(d.last===P.day?0:1))+' XP'}</dd></dl>
 <div class="rpacts"><button class="b cpgo" id="dygo">${done?'Play again':'Start puzzle'}</button></div>`;
 $('dystreak').innerHTML=`<b>${st}</b><span>DAY STREAK<br><i>Best ${d.best} · next milestone ${nx} days</i></span>`;
 $('dynote').textContent='A new puzzle every day at midnight · solving on consecutive days builds your streak';
 $('dygo').onclick=e=>{e.stopPropagation();UIS('click');const go=()=>pzStart(false);if(menuPaused())confirmBox('Daily puzzle','Abandon this game?','Starting the puzzle replaces the game in progress.','Abandon',go);else go();};}
bind('mbdaily',()=>showPane('mdaily'));
Object.assign(window.__dbg,{pz:{today:pzToday,start:()=>pzStart(false),state:()=>PZ&&{day:PZ.day,left:PZ.left,lives:PZ.lives,tw:PZ.tw.id,sol:PZ.sol,n:PZ.n},load:DY.load,setDay:d=>window.__pzDay=d,res:()=>pzRes,list:()=>PUZZLES}});

Object.assign(window.__dbg,{wx:{state:()=>WXR.state(),flash:()=>WXR.flash(),fm:()=>WXR.flashMode(),cycle:t=>WXR.setCycle(t),fog:()=>scene.fog&&{near:scene.fog.near,far:scene.fog.far,col:scene.fog.color.getHex()},sun:()=>sun.intensity}});

// ---------- spectator mode + tournaments (server/server.mjs) ----------
let SPEC=null;
function srvExtras(){const T=SRV.tour,me=SRV.me&&SRV.me.name;
 const live=`<div class="srlive"><div class="srlh"><b>Live matches</b><button class="b" id="srlv">Refresh</button></div>${SRV.live?SRV.live.length?`<ul>${SRV.live.map(r=>`<li><span><i style="--c:${FLG[r.w.nat]}"></i>${escH(r.w.name||'?')} <small>${r.w.elo||''}</small> vs <i style="--c:${FLG[r.b.nat]}"></i>${escH(r.b.name||'?')} <small>${r.b.elo||''}</small></span><em>${r.tour?escH(r.tour):r.ranked?'Ranked':'Room'} · ${r.moves} ply${r.spec?' · '+r.spec+' watching':''}</em><button class="b" data-watch="${r.code}">Watch</button></li>`).join('')}</ul>`:'<p>No matches in progress.</p>':'<p>Press Refresh to see who is playing.</p>'}</div>`;
 let tr;if(!T)tr=`<div class="srtour"><div class="srlh"><b>Tournament</b></div><div class="mprow"><span>Name</span><input id="trnm" maxlength="24" placeholder="${escH((me||'Commander')+' Cup')}"></div><div class="mprow"><span>Size</span>${[4,8].map(n=>`<button class="b nch${(SRV.tsize||4)===n?' on':''}" data-tsz="${n}">${n} commanders</button>`).join('')}</div><div class="srbtns"><button class="b" id="trmk">Create tournament</button><span class="srjn"><input id="trjc" maxlength="5" placeholder="CODE"><button class="b" id="trjb">Join</button></span></div></div>`;
 else{const host=T.host===me;tr=`<div class="srtour on"><div class="srlh"><b>${escH(T.name)}</b><span class="srcode sm" id="trcode">${T.code}</span></div>
  <p>${T.state==='lobby'?`Lobby · ${T.players.length} of ${T.size} commanders. Share the code. ${host?'Start when ready; empty seats become byes.':'Waiting for the host to start…'}`:T.state==='done'?`Champion: <b>${escH(T.champ)}</b>`:`Round ${T.rounds.length} of ${Math.log2(T.size)} in progress. Your match starts automatically.`}</p>
  ${T.state==='lobby'?`<ol class="trpl">${T.players.map(p=>`<li class="${p.name===me?'me':''}">${escH(p.name)} <small>${p.elo}</small></li>`).join('')}</ol>`:tourBracket(T)}
  <div class="srbtns">${host&&T.state==='lobby'?'<button class="b cpgo" id="trgo">Start tournament</button>':''}<button class="b" id="trlv">${T.state==='lobby'?'Leave':'Close'}</button></div></div>`;}
 return live+tr;}
function tourBracket(T){const n=Math.log2(T.size),me=SRV.me&&SRV.me.name;let h='<div class="trbr">';
 for(let i=0;i<n;i++){const rd=T.rounds[i]||[];const cnt=T.size>>(i+1);h+=`<div class="trrd"><em>${i===n-1?'Final':i===n-2?'Semi-finals':'Quarter-finals'}</em>`;
  for(let j=0;j<cnt;j++){const g=rd[j]||{};const nm=x=>x?`<span class="${g.win===x?'w':g.win?'l':''}${x===me?' me':''}">${escH(x)}</span>`:`<span class="nb">${rd[j]?'bye':'—'}</span>`;
   h+=`<div class="trg">${nm(g.a)}${nm(g.b)}${g.code&&!g.win?`<button class="b" data-watch="${g.code}">Watch</button>`:''}</div>`;}h+='</div>';}
 return h+`<div class="trrd champ"><em>Champion</em><div class="trg"><span class="${T.champ?'w':'nb'}">${T.champ?'★ '+escH(T.champ):'?'}</span></div></div></div>`;}
function tourEndNote(){const T=SRV.tour;if(!T||!SRV.me)return;const me=SRV.me.name;let el=$('endtour');if(!el){el=document.createElement('div');el.id='endtour';$('endsub').after(el);}
 const lastR=T.rounds[T.rounds.length-1]||[],out=T.rounds.some(rd=>rd.some(g=>g.win&&(g.a===me||g.b===me)&&g.win!==me));
 el.textContent=T.state==='done'?(T.champ===me?'★ TOURNAMENT CHAMPION ★':'TOURNAMENT OVER · CHAMPION '+T.champ.toUpperCase()):out?`ELIMINATED FROM ${T.name.toUpperCase()}`:lastR.some(g=>(g.a===me||g.b===me)&&!g.win)?`ROUND ${T.rounds.length} · NEXT MATCH STARTING`:`YOU ADVANCE IN ${T.name.toUpperCase()}`;}
function specStart(m){SPEC={code:m.code,names:m.names,elo:m.elo,tour:m.tour,ranked:m.ranked,n:1,q:[],done:null};MPF={w:m.w,b:m.b};campOp=null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('JOINING AS SPECTATOR',()=>{NET='spec';newGame('w',m.fen,m.w,m.b);NET='spec';view='w';specHud();});}
function specHud(){if(!SPEC)return;setStatus(`SPECTATING${SPEC.tour?' · '+SPEC.tour.toUpperCase():''} · ${SPEC.names.w} (${SPEC.elo.w}) vs ${SPEC.names.b} (${SPEC.elo.b}) · ${SPEC.n} WATCHING`);}
function specPump(){if(NET!=='spec'||!SPEC)return;if(busy||!started)return setTimeout(specPump,120);
 const m=SPEC.q.shift();if(m){if(!over&&!applyMove(m.o,false))setStatus('SPECTATOR DESYNC · RELOADING');if(SPEC.q.length||SPEC.done)setTimeout(specPump,120);return;}
 const d=SPEC.done;if(d&&!over){SPEC.done=null;if(d.why!=='checkmate')endGame(d.res===1?'w':d.res===0?'b':null,d.why.toUpperCase());}}
function specLeave(){srvTx({t:'unwatch'});SPEC=null;NET=null;showMenu();showPane('mmp');MPM='srv';renderMP();}
Object.assign(window.__dbg,{spec:()=>SPEC&&{code:SPEC.code,names:SPEC.names,n:SPEC.n,q:SPEC.q.length},tour:()=>SRV.tour,liveList:()=>SRV.live,srvTx:o=>srvTx(o)});

// ---------- Coach mode (M15): post-game Stockfish review with a voiced commander debrief ----------
let ceng=null,cebusy=null,COR=null,coRun=0;const coEl=$('coach');
function coEngine(){if(ceng)return ceng;try{ceng=new Worker(URL.createObjectURL(new Blob([SFSRC],{type:'text/javascript'})));ceng.postMessage('uci');ceng.postMessage('setoption name Hash value 16');ceng.postMessage('setoption name Contempt value 0');ceng.postMessage('setoption name Analysis Contempt value Off');ceng.postMessage('ucinewgame');
 let cur=null;ceng.onmessage=e=>{const l=String(e.data);if(!cebusy)return;const m=l.match(/score (cp|mate) (-?\d+)/);if(m&&/ depth /.test(l)&&!/bound/.test(l)&&!/ multipv [2-9]/.test(l)){cur=m[1]==='cp'?{cp:+m[2]}:{mate:+m[2]};}
  if(l.startsWith('bestmove')){const cb=cebusy;cebusy=null;cb({...(cur||{cp:0}),best:l.split(' ')[1]});cur=null;}};ceng.onerror=e=>{e.preventDefault&&e.preventDefault();ceng=null;};}catch(e){ceng=null;}return ceng;}
const CODEPTH={low:11,med:12,high:13,ultra:14};
function coAnalyse(fen){const c=new Chess(fen);if(c.isCheckmate())return Promise.resolve({terminal:'mate'});if(c.isDraw()||c.isStalemate())return Promise.resolve({terminal:'draw'});
 const san=u=>{try{const k=new Chess(fen);return k.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san;}catch{return u;}};
 const E=coEngine();if(!E){const cp=(()=>{let s=0;for(const r of c.board())for(const x of r)if(x)s+=(x.color==='w'?1:-1)*VAL[x.type]*100;return c.turn()==='w'?s:-s;})();return Promise.resolve({cp});}
 return new Promise(res=>{cebusy=r=>{r.bestSan=r.best&&r.best!=='(none)'?san(r.best):null;res(r);};E.postMessage('position fen '+fen);E.postMessage(`go depth ${window.__coDepth||CODEPTH[SET.gfx]||12} movetime ${window.__coMs||1500}`);});}
function coVoice(line){if(!(SET.talk&&SET.voice>0&&soundOn&&AC))return;const b=COVOICE[line];if(!b)return;try{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;AC.decodeAudioData(u,buf=>{const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=Math.min(1,SET.voice/100*1.2);s.buffer=buf;s.connect(g);g.connect(master);s.start();});}catch(e){}}
function coSay(t){$('cosay').textContent='“'+t.text+'”';coVoice(t.say);}
async function coachOpen(){startAudio();hideEnd();coEl.classList.add('live');const run=++coRun;const me=NET==='hot'||NET==='spec'?'w':you;$('coimg').src=portrait(fac[me]);
 const H=G.history({verbose:true});$('coh').textContent='ANALYSING THE BATTLE…';$('cobody').innerHTML='';$('cobar').style.width='0%';coSay({say:CO.LINES.intro[0],text:CO.LINES.intro[0]});
 const R=COR&&COR.key===H.map(m=>m.lan).join()?COR.R:await CO.review(H.map(m=>({from:m.from,to:m.to,promotion:m.promotion,san:m.san,color:m.color,fenBefore:m.before,fenAfter:m.after})),coAnalyse,(i,n)=>{if(run===coRun)$('cobar').style.width=(i/n*100).toFixed(0)+'%';});
 if(run!==coRun)return;COR={key:H.map(m=>m.lan).join(),R};window.__coach=R;coRender(R,me);}
function coGraph(ev){const N=ev.length,W=600,Hh=90,y=v=>Hh/2-Math.max(-1,Math.min(1,v/800))*Hh/2;
 const wp=ev.map((v,i)=>v==null?(i%2?800:-800):(i%2?-v:v));const d=wp.map((v,i)=>(i?'L':'M')+(i/(N-1||1)*W).toFixed(1)+','+y(v).toFixed(1)).join('');
 return `<svg class="cogr" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><rect width="${W}" height="${Hh/2}" fill="rgba(255,255,255,.06)"/><path d="${d}" fill="none" stroke="#ffcf5a" stroke-width="2"/><line x1="0" x2="${W}" y1="${Hh/2}" y2="${Hh/2}" stroke="rgba(255,255,255,.25)"/></svg>`;}
function coRender(R,me){const a=R.acc[me];$('coh').textContent=`${FN[fac[me]]} ACCURACY ${a}% · ${CO.verdict(a)}`;const sl=CO.summaryLine(a);
 const side=c=>`<div class="coside"><b>${FN[fac[c]]}</b><em>${R.acc[c]}%</em>${CO.KINDS.map(k=>`<span class="k-${k}">${CO.LABEL[k]} <i>${R.count[c][k]}</i></span>`).join('')}</div>`;
 $('cobody').innerHTML=`<div class="coacc">${side('w')}${side('b')}</div>${coGraph(R.evals)}<div class="cpk">KEY MOMENTS</div>${R.key.length?`<ol class="cokey">${R.key.map((k,i)=>`<li data-i="${i}" class="k-${k.missedMate?'blunder':k.kind}"><b>${Math.floor(k.ply/2)+1}${k.color==='w'?'.':'…'} ${escH(k.san)}</b><span>${CO.LABEL[k.kind]}${k.missedMate?' · missed mate':''} · ${k.loss>=5000?'allows mate':'−'+(k.loss/100).toFixed(1)}</span><em>${escH(CO.coachLine(k).text)}</em></li>`).join('')}</ol>`:'<p class="cono">No mistakes or blunders. Clean operation, commander.</p>'}`;
 coSay({say:sl,text:sl});$('cobody').querySelectorAll('.cokey li').forEach(li=>li.onclick=()=>{UIS('click');const k=R.key[+li.dataset.i];coSay(CO.coachLine(k));$('cobody').querySelectorAll('.cokey li').forEach(x=>x.classList.toggle('on',x===li));});}
function coachClose(){coRun++;if(cebusy&&ceng){ceng.postMessage('stop');}coEl.classList.remove('live');endEl.style.opacity=1;endEl.classList.add('live');}
window.__coA=coAnalyse;bind('endcoach',()=>coachOpen());bind('coclose',()=>coachClose());

// ---------- M18 · cinematic campaign cutscenes: in-engine briefing and debrief scenes with the seated commanders ----------
OPT.push(['GAMEPLAY','cuts','Campaign cutscenes',[[true,'On'],[false,'Off']],'Animated in-engine scenes before and after each campaign operation. The commanders brief you, then react to how you actually played.']);
const CSK='usir.cuts';const csMem=()=>{try{return JSON.parse(localStorage.getItem(CSK))||{fails:{},last:null}}catch{return{fails:{},last:null}}};const csSave=m=>{try{localStorage.setItem(CSK,JSON.stringify(m));}catch{}};
{const st=document.createElement('style');st.textContent=`#cut{position:fixed;inset:0;z-index:60;display:none;cursor:pointer;font-family:inherit}#cut.on{display:block}
#cut .cbar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .6s cubic-bezier(.2,.8,.2,1)}#cut .cbar.t{top:0}#cut .cbar.b{bottom:0}
#cut .cutk{position:absolute;top:3.6vh;left:4vw;color:#d9c79a;letter-spacing:.32em;font-size:12px;font-weight:700;display:flex;align-items:center;gap:10px}#cut .cutk i{width:8px;height:8px;border-radius:50%;background:#e0402a;animation:cutp 1.2s infinite}
@keyframes cutp{50%{opacity:.2}}#cut .cutsub{position:absolute;left:50%;bottom:13.5vh;transform:translateX(-50%);width:min(860px,86vw);text-align:center;text-shadow:0 2px 6px #000,0 0 18px #000}
#cut .cutsub b{display:inline-block;padding-bottom:3px;font-size:13px;letter-spacing:.28em;text-transform:uppercase;margin-bottom:6px;color:#f3d27a}#cut .cutsub p{margin:0;color:#fff;font-size:calc(22px*var(--subs,1));line-height:1.35;font-weight:600}
#cut.nar .cutsub p{font-style:italic;color:#e6e0d0;letter-spacing:.04em}#cut .cutsub p.in{animation:cutin .5s ease-out}@keyframes cutin{from{opacity:0;transform:translateY(8px);filter:blur(3px)}}
#cut .cutdots{display:flex;gap:6px;justify-content:center;margin-top:12px}#cut .cutdots i{width:18px;height:3px;background:#fff3}#cut .cutdots i.on{background:#f3d27a}
#cut .cutctl{position:absolute;right:3vw;bottom:3.4vh;display:flex;gap:10px}#cut .cutctl .b{padding:6px 14px;font-size:12px}
body.incut #chapter,body.incut #ui,body.incut #hud,body.incut .hud,body.incut #side,body.incut #chat{opacity:0!important;pointer-events:none}`;document.head.appendChild(st);}
let CUT=null;const cutEl=document.createElement('div');cutEl.id='cut';
cutEl.innerHTML='<div class="cbar t"></div><div class="cbar b"></div><div class="cutk"><i></i><span id="cutk"></span></div><div class="cutsub"><b id="cutn"></b><p id="cutt"></p><div class="cutdots" id="cutd"></div></div><div class="cutctl"><button class="b" id="cutnext">NEXT ▸</button><button class="b" id="cutskip">SKIP SCENE</button></div>';
document.body.appendChild(cutEl);
const csName=(op,who)=>who==='nar'?'':((FACS[who==='you'?op.you:op.foe]||{}).name||CS.speaker(op,who));
function cutPlay(op,beats,kind,done){if(!SET.cuts||NET||RPL||window.__noCuts){done&&done();return false;}
 if(CUT)cutEnd(true);startAudio();CUT={op,beats,kind,i:-1,t:0,done,pend:null,dur:0,shot:'wide',seed:Math.random()*6.28,cp:camera.position.clone(),ct:controls.target.clone(),p:new THREE.Vector3(),l:new THREE.Vector3(),snap:true};
 controls.autoRotate=false;cutEl.classList.add('on');document.body.classList.add('incut');$('cutk').textContent=(kind==='intro'?'BRIEFING · ':'DEBRIEF · ')+op.code;
 $('cutd').innerHTML=beats.map(()=>'<i></i>').join('');cutNext();return true;}
function cutNext(){if(!CUT)return;CUT.i++;if(CUT.i>=CUT.beats.length)return cutEnd();const b=CUT.beats[CUT.i],op=CUT.op;
 CUT.t=0;CUT.dur=Math.max(2.8,b.text.length*.058)+.7;if(b.shot!==CUT.shot){CUT.shot=b.shot;CUT.snap=true;}
 $('cutn').textContent=csName(op,b.who);$('cutn').style.borderBottom=b.who==='nar'?'':'2px solid '+(FLG[b.who==='you'?op.you:op.foe]||'#f3d27a');$('cutt').textContent=b.text;cutEl.classList.toggle('nar',b.who==='nar');
 const st=$('cutt');st.classList.remove('in');void st.offsetWidth;st.classList.add('in');
 [...$('cutd').children].forEach((d,i)=>d.classList.toggle('on',i<=CUT.i));
 if(b.who!=='nar'&&cmdOn()){const seat=cutSeat(b.who);if(b.react)CMD.react(seat,b.react,false);else{const c=CMD.get(seat);c&&c.say&&c.say('');}UIS('hover');}
 window.__cutLine&&window.__cutLine(b);}
function cutSeat(who){const op=CUT.op;const me=cmdSeat(op.side);return who==='you'?me:1-me;}
function cutEnd(silent){if(!CUT)return;const C=CUT;CUT=null;cutEl.classList.remove('on','nar');document.body.classList.remove('incut');camera.position.copy(C.cp);controls.target.copy(C.ct);controls.update();
 if(!silent){if(C.pend)C.pend();if(C.done)C.done();}}
function cutHead(who){const s=cutSeat(who),c=cmdOn()&&CMD.get(s),v=new THREE.Vector3();if(c&&c.B&&c.B.head){c.B.head.getWorldPosition(v);return v;}
 const z=(s===0?1:-1)*(MODE==='duel'?6:9);return v.set(0,1.6,z);}
function cutCam(dt){const C=CUT;C.t+=dt;const l=C.t,k=C.snap?1:1-Math.exp(-2.2*dt);C.snap=false;const P=new THREE.Vector3(),L=new THREE.Vector3();
 if(C.shot==='you'||C.shot==='foe'){const h=cutHead(C.shot==='you'?'you':'foe'),o=cutHead(C.shot==='you'?'foe':'you');const d=o.clone().sub(h).setY(0).normalize(),side=new THREE.Vector3(-d.z,0,d.x);
  if(C.shot==='you'&&SET.self==='hands'){P.copy(h).addScaledVector(d,-1.1-l*.04).addScaledVector(side,.6).setY(h.y+.55);L.copy(o).setY(o.y-.3);}
  else{P.copy(h).addScaledVector(d,2.3+l*.05).addScaledVector(side,.75+.08*Math.sin(l*.4)).setY(h.y+.15);L.copy(h).setY(h.y-.05);}}
 else if(C.shot==='board'){const a=C.seed+l*.08;P.set(Math.sin(a)*5.4,7.5-l*.12,Math.cos(a)*5.4);L.set(0,0,0);}
 else{const a=C.seed+l*.06,r=12.5-l*.15;P.set(Math.sin(a)*r,5.2+Math.sin(l*.3)*.3,Math.cos(a)*r);L.set(0,.8,0);}
 if(k>=1){C.p.copy(P);C.l.copy(L);}else{C.p.lerp(P,k);C.l.lerp(L,k);}camera.position.copy(C.p);camera.lookAt(C.l);
 if(!window.__cutHold&&C.t>C.dur)cutNext();return true;}
{const _mc=window.__menuCam;window.__menuCam=function(dt){if(CUT)return cutCam(dt);return _mc?_mc(dt):false;};}
const _askAI=askAI;askAI=function(...a){if(CUT&&CUT.kind==='intro'){CUT.pend=()=>_askAI(...a);return;}return _askAI(...a);};
function cutIntro(op){const m=csMem(),i=OPS.indexOf(op),prev=i>0&&m.last&&m.last.op===OPS[i-1].id?m.last.st:null;
 cutPlay(op,CS.intro(op,{fails:m.fails[op.id]||0,prevWon:prev,idx:i}),'intro');}
const _showEndCS=showEnd;showEnd=function(line,sub){const op=lastOp;if(op&&!RPL&&SET.cuts&&!NET&&!CUT&&MODE==='duel'){const won=lastWon,draw=sub==='DRAW',st=CS.analyse(fullHv(),op.side,won,draw),m=csMem();
  if(won)m.last={op:op.id,st};else m.fails[op.id]=(m.fails[op.id]||0)+1;csSave(m);const i=OPS.indexOf(op);
  if(cutPlay(op,CS.debrief(op,st,{next:won?OPS[i+1]:null,idx:i}),'debrief',()=>_showEndCS(line,sub)))return;}
 return _showEndCS(line,sub);};
bind('cutnext',()=>{UIS('click');cutNext();});bind('cutskip',()=>{UIS('back');cutEnd();});
cutEl.addEventListener('click',e=>{if(!e.target.closest('button'))cutNext();});
addEventListener('keydown',e=>{if(!CUT)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cutEnd();}else if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();cutNext();}},true);
Object.assign(window.__dbg,{cut:()=>CUT&&{kind:CUT.kind,i:CUT.i,n:CUT.beats.length,shot:CUT.shot,text:CUT.beats[CUT.i]?.text,beats:CUT.beats.map(b=>b.text)},cutNext:()=>cutNext(),cutEnd:()=>cutEnd(),cutMem:()=>csMem()});

// ---------- M19 · Battle mode: a capture becomes a short real-time duel; good timing lets the weaker piece win ----------
OPT.push(['GAMEPLAY','battle','Battle mode',[[false,'Off'],[true,'On']],'Captures trigger a short real-time duel between the two pieces. Strike in the gold zone; perfect timing lets a pawn fell a queen. If the defender wins, the attacker falls instead. Kings never duel.']);
const BVAL={p:1,n:3,b:3,r:5,q:9},BNM={p:'PAWN',n:'KNIGHT',b:'BISHOP',r:'ROOK',q:'QUEEN'},GLY={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'};
const batPow=(v,a)=>(1+v*.25)*(.15+a*a*2);
let BAT=null;const batEl=document.createElement('div');batEl.id='bat';
batEl.innerHTML='<div class="bk"><div class="bh">⚔ BATTLE <span id="batrd"></span></div><div class="bf"><div class="bs l"><div class="bg" id="batgl"></div><b id="batnl"></b><div class="hp"><i id="bathl"></i></div></div><div class="vs">VS</div><div class="bs r"><div class="bg" id="batgr"></div><b id="batnr"></b><div class="hp"><i id="bathr"></i></div></div></div><div class="meter"><i class="z" id="batz"></i><i class="pz" id="batpz"></i><i class="nd" id="batnd"></i></div><div class="bt" id="batmsg">STRIKE IN THE GOLD ZONE · SPACE / CLICK / Ⓐ</div></div>';
document.body.appendChild(batEl);
{const st=document.createElement('style');st.textContent=`#bat{position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:radial-gradient(#0000 30%,#000c);user-select:none}#bat.on{display:flex}
#bat .bk{width:min(720px,92vw);padding:22px 26px;background:linear-gradient(#1c1810ee,#0d0b07f2);border:1px solid #f3d27a66;box-shadow:0 20px 80px #000;text-align:center;color:#eee;animation:batin .35s cubic-bezier(.2,1.4,.4,1)}@keyframes batin{from{transform:scale(.7);opacity:0}}
#bat .bh{letter-spacing:.4em;color:#f3d27a;font-weight:800;font-size:14px}#bat .bh span{color:#aaa;letter-spacing:.2em;margin-left:8px}
#bat .bf{display:flex;align-items:center;justify-content:space-between;margin:16px 0}#bat .bs{width:40%}#bat .vs{font-size:28px;font-weight:900;color:#e0402a}
#bat .bg{font-size:84px;line-height:1;transition:transform .12s;text-shadow:0 6px 14px #000}#bat .bs.hit .bg{animation:bshk .3s}#bat .bs.atk .bg{transform:scale(1.25) translateX(var(--dx))}#bat .bs.l{--dx:30px}#bat .bs.r{--dx:-30px}
@keyframes bshk{25%{transform:translateX(-8px) rotate(-6deg);filter:brightness(3) saturate(0)}75%{transform:translateX(8px) rotate(6deg)}}
#bat .bs b{display:block;letter-spacing:.2em;font-size:12px;margin:6px 0}#bat .hp{height:10px;background:#0008;border:1px solid #fff3}#bat .hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#5fd35f,#d3c05f);transition:width .35s}
#bat .meter{position:relative;height:26px;background:#000a;border:1px solid #fff4;margin:8px 0 10px}#bat .meter i{position:absolute;top:0;bottom:0}#bat .z{background:#f3d27a55}#bat .pz{background:#f3d27a}#bat .nd{width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 10px #fff}
#bat .bt{font-size:13px;letter-spacing:.18em;color:#ccc;min-height:18px}#bat .bt.big{font-size:22px;color:#f3d27a;font-weight:800}`;document.head.appendChild(st);}
function batCan(mv){return SET.battle&&MODE==='duel'&&!NET&&!RPL&&!PZ&&!WARB&&mv&&mv.captured&&mv.captured!=='k'&&mv.piece!=='k';}
function batHuman(att){if(NET==='hot')return att;return you;}
function batStart(o,byPlayer){const t=new Chess(G.fen());let mv;try{mv=t.move(o);}catch(e){return false;}if(!batCan(mv))return null;
 const hum=batHuman(mv.color),ai=lvl!=null?lvl:1,base=.38+.06*Math.min(5,ai);
 BAT={o,byPlayer,mv,hum,round:0,N:5,me:0,them:0,hpA:100,hpD:100,t:0,phase:'swing',speed:1.15,aiAcc:()=>Math.max(0,Math.min(1,base+(Math.random()-.5)*.36)),zone:0,log:[]};
 const aV=BVAL[mv.piece],dV=BVAL[mv.captured];BAT.aV=aV;BAT.dV=dV;
 const L=mv.color===hum?'a':'d';BAT.L=L;// left = human-controlled piece
 const nm=(side,ty)=>`${(FACS[fac[side]]||{}).short||SN[side]} ${BNM[ty]}`;const def=mv.color==='w'?'b':'w';
 const left=L==='a'?[mv.color,mv.piece]:[def,mv.captured],right=L==='a'?[def,mv.captured]:[mv.color,mv.piece];
 $('batgl').textContent=GLY[left[1]];$('batgr').textContent=GLY[right[1]];$('batgl').style.color=FLG[fac[left[0]]]||'#fff';$('batgr').style.color=FLG[fac[right[0]]]||'#fff';
 $('batnl').textContent=nm(...left)+(L==='a'?' · ATTACK':' · DEFEND');$('batnr').textContent=nm(...right);
 busy=true;batEl.classList.add('on');aud(A=>A.music.tension(.9));UIS('whoosh');batRound();return true;}
function batRound(){const B=BAT;B.round++;B.t=Math.random()*.6;B.phase='swing';B.speed=1.1+B.round*.18;
 const myV=B.L==='a'?B.aV:B.dV;B.zone=.12+.02*Math.max(0,3-myV);B.zc=.25+Math.random()*.5;// weaker pieces get a slightly wider window
 $('batz').style.left=(B.zc-B.zone)*100+'%';$('batz').style.width=B.zone*200+'%';$('batpz').style.left=(B.zc-B.zone*.25)*100+'%';$('batpz').style.width=B.zone*50+'%';
 $('batrd').textContent=`ROUND ${B.round} / ${B.N}`;$('batmsg').className='bt';$('batmsg').textContent='STRIKE IN THE GOLD ZONE · SPACE / CLICK / Ⓐ';}
function batPos(){const B=BAT,x=(B.t*B.speed)%2;return x<1?x:2-x;}
function batStrike(){const B=BAT;if(!B||B.phase!=='swing')return;const x=window.__batAcc!=null?B.zc:batPos(),d=Math.abs(x-B.zc)/B.zone;
 let a=window.__batAcc!=null?window.__batAcc:Math.max(0,1-d*.5);if(d>1)a=Math.max(0,.3-(d-1)*.3);const q=d<=.25?'PERFECT':d<=1?'GOOD':'MISS';
 const ao=B.aiAcc(),myV=B.L==='a'?B.aV:B.dV,thV=B.L==='a'?B.dV:B.aV,me=batPow(myV,a),th=batPow(thV,ao);B.me+=me;B.them+=th;B.log.push({a,ao,q});
 B.phase='hit';const tot=(B.me+B.them)||1,f=B.round/B.N,mh=100*(1-B.them/tot*f),th2=100*(1-B.me/tot*f);$('bathl').style.width=mh+'%';$('bathr').style.width=th2+'%';const sl=batEl.querySelector('.bs.l'),sr=batEl.querySelector('.bs.r');
 sl.classList.add('atk');setTimeout(()=>{sl.classList.remove('atk');sr.classList.add('hit');UIS(q==='MISS'?'deny':'confirm');aud(A=>A.S.capture&&A.S.capture(q==='PERFECT'?6:2));},120);
 setTimeout(()=>{sr.classList.remove('hit');sr.classList.add('atk');},450);setTimeout(()=>{sr.classList.remove('atk');sl.classList.add('hit');},570);setTimeout(()=>sl.classList.remove('hit'),900);
 $('batmsg').className='bt big';$('batmsg').textContent=q+(q==='PERFECT'?'!':'');
 setTimeout(()=>{if(!BAT)return;if(B.round>=B.N)batFinish();else batRound();},window.__batFast?60:1100);}
function batFinish(){const B=BAT;const humWon=B.me>=B.them,attWon=window.__batForce?window.__batForce==='a':(B.L==='a'?humWon:!humWon);B.phase='done';
 $(humWon?'bathr':'bathl').style.width='0%';
 $('batmsg').className='bt big';$('batmsg').textContent=attWon?`${BNM[B.mv.piece]} TAKES ${BNM[B.mv.captured]}`:`${BNM[B.mv.captured]} HOLDS! ${BNM[B.mv.piece]} FALLS`;
 window.__batLast={attWon,humWon,me:B.me,them:B.them,log:B.log,upset:attWon?B.aV<B.dV:B.dV<B.aV};
 setTimeout(()=>{batEl.classList.remove('on');BAT=null;busy=false;if(attWon)_applyMoveB(B.o,B.byPlayer);else batRepel(B.mv);},window.__batFast?50:1500);}
function batRepel(mv){// defender wins: attacker is destroyed on its own square and the turn passes
 const parts=G.fen().split(' ');G.remove(mv.from);const tmp=new Chess();let rows=G.fen().split(' ')[0];let cr=parts[2];
 const pc=(sq)=>G.get(sq);const keep=(f,sq,ty,col)=>{const x=pc(sq);return x&&x.type===ty&&x.color===col;};
 cr=cr.split('').filter(c=>c==='K'?keep(0,'e1','k','w')&&keep(0,'h1','r','w'):c==='Q'?keep(0,'e1','k','w')&&keep(0,'a1','r','w'):c==='k'?keep(0,'e8','k','b')&&keep(0,'h8','r','b'):c==='q'?keep(0,'e8','k','b')&&keep(0,'a8','r','b'):false).join('')||'-';
 const turn=mv.color==='w'?'b':'w';const nf=[rows,turn,cr,'-',parts[4],turn==='w'?+parts[5]+1:parts[5]].join(' ');
 segCut('repel',`${mv.san}?`,nf);G.load(nf);
 const p=pieces[mv.from];if(p){delete pieces[mv.from];explode(p);}setStatus(`${SN[mv.color]} ${BNM[mv.piece]} REPELLED ON ${mv.from.toUpperCase()}`);
 if(cmdOn()){CMD.react(cmdSeat(mv.color),'wince');CMD.react(cmdSeat(turn),'slam');}
 drawHL();updHUD();if(G.isGameOver())endGame(...overWhy());else if(NET==='hot')you=G.turn();else if(G.turn()!==you)askAI();}

const _applyMoveB=applyMove;applyMove=function(o,byPlayer){if(BAT)return false;if(SET.battle&&!window.__batSkip){const r=batStart(o,byPlayer);if(r)return true;}return _applyMoveB(o,byPlayer);};
batEl.addEventListener('pointerdown',e=>{e.preventDefault();batStrike();});
addEventListener('keydown',e=>{if(!BAT)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();batStrike();}},true);
{let padA=false;const tick=(t0)=>{requestAnimationFrame(tick);if(!BAT)return;const now=performance.now(),dt=Math.min(.05,(now-(BAT._lt||now))/1000);BAT._lt=now;
  if(BAT.phase==='swing'){BAT.t+=dt;$('batnd').style.left=batPos()*100+'%';}
  const gp=(window.__padFake?[window.__padFake]:[...(navigator.getGamepads?navigator.getGamepads():[])]).find(Boolean);const a=!!(gp&&gp.buttons[0]&&gp.buttons[0].pressed);if(a&&!padA)batStrike();padA=a;};requestAnimationFrame(tick);}
Object.assign(window.__dbg,{bat:()=>BAT&&{round:BAT.round,phase:BAT.phase,me:BAT.me,them:BAT.them,L:BAT.L},batStrike:()=>batStrike(),batLast:()=>window.__batLast,batPow,menuHide:()=>hideMenu(),batWhy:()=>({b:SET.battle,MODE,NET,RPL:!!RPL,PZ:!!PZ,STORY:!!STORY,WAR:!!WAR})});

// ---------- M20 · Special abilities: one signature power per nation per match (optional mode, AI uses its own) ----------
OPT.push(['GAMEPLAY','adaptAI','Match my level',[[false,'Off'],[true,'On']],'Off uses the AI level you pick. On gives New Game duels against the AI an adaptive opponent whose strength follows your own rating (starting at 900, from about 400 to 2400): win and it gets stronger, lose and it eases off, so most games stay close. Rules variants, handicaps, campaign, gauntlet and online games are not rated.']);
OPT.push(['GAMEPLAY','aiStyle','AI personality',[['auto','Auto (nation)'],['balanced','Balanced'],['aggressive','Aggressive'],['fortress','Fortress'],['positional','Positional'],['gambler','Gambler'],['trickster','Trickster']],'How the 1v1 AI chooses between good moves. Auto gives every nation the style of its commander: Russia and Turkey are Aggressive, Israel and North Korea play Fortress, China, India and the UK are Positional, Brazil and Saudi Arabia are Gamblers, France is a Trickster, and the US and Iran stay Balanced. Aggressive goes for your king with checks and pawn storms, Fortress castles early and trades, Positional takes space and develops, Gambler sacrifices for the initiative, Trickster sets forks and pins. In the Rival Gauntlet each rival plays the style in their briefing. The style never costs the AI more than a small, level-based margin and never skips a forced mate. Balanced plays the plain engine move.']);
OPT.push(['GAMEPLAY','abil','Special abilities',[[false,'Off'],[true,'On']],'Each nation gets one signature power per match (Airstrike, Minefield, Reinforcements...). Using it costs your turn. The AI gets its power too.']);
const POWERS={strike:{ico:'✈',d:'Destroy one enemy pawn, knight or bishop.'},mines:{ico:'✸',d:'Lay 2 hidden mines on empty squares in the enemy half. The first enemy piece (not the king) to stop on one is destroyed.'},reinforce:{ico:'⛨',d:'Drop a fresh knight onto an empty square of your back two ranks.'},promote:{ico:'★',d:'Field-promote one of your pawns to a knight.'}};
const NPOW={us:['strike','AIRSTRIKE'],ir:['mines','MINEFIELD'],ru:['reinforce','REINFORCEMENTS'],cn:['promote','FIELD PROMOTION'],il:['strike','PRECISION STRIKE'],uk:['reinforce','COMMANDO DROP'],kp:['mines','TUNNEL MINES'],fr:['strike','MIRAGE STRIKE'],tr:['reinforce','JANISSARY MARCH'],in:['promote','GRANDMASTER\'S GIFT'],sa:['mines','DESERT TRAPS'],br:['reinforce','JUNGLE COLUMN']};
const powOf=c=>{const n=NPOW[fac[c]]||['strike','STRIKE'];return {k:n[0],name:n[1],...POWERS[n[0]]};};
let PWR={used:{w:false,b:false},mines:[],aim:null,need:0,picked:[]};
const abilOn=()=>SET.abil&&MODE==='duel'&&!PZ&&!WARB&&NET!=='p2p'&&NET!=='spec'&&NET!=='srv';
const FILES='abcdefgh';const allSq=()=>{const r=[];for(let y=1;y<=8;y++)for(const f of FILES)r.push(f+y);return r;};
function powTargets(c,k){const opp=c==='w'?'b':'w',S=allSq(),g=sq=>G.get(sq);const rk=sq=>+sq[1],home=c==='w'?[1,2]:[7,8],far=c==='w'?[5,6,7,8]:[1,2,3,4];
 if(k==='strike')return S.filter(sq=>{const x=g(sq);return x&&x.color===opp&&'pnb'.includes(x.type);});
 if(k==='mines')return S.filter(sq=>!g(sq)&&far.includes(rk(sq))&&!PWR.mines.some(m=>m.sq===sq));
 if(k==='reinforce')return S.filter(sq=>!g(sq)&&home.includes(rk(sq)));
 if(k==='promote')return S.filter(sq=>{const x=g(sq);return x&&x.color===c&&x.type==='p';});return [];}
function fixCR(cr){const g=sq=>G.get(sq),keep=(sq,ty,col)=>{const x=g(sq);return x&&x.type===ty&&x.color===col;};
 return cr.split('').filter(c=>c==='K'?keep('e1','k','w')&&keep('h1','r','w'):c==='Q'?keep('e1','k','w')&&keep('a1','r','w'):c==='k'?keep('e8','k','b')&&keep('h8','r','b'):c==='q'?keep('e8','k','b')&&keep('a8','r','b'):false).join('')||'-';}
function passTurn(keepTurn,lbl){const parts=G.fen().split(' '),turn=keepTurn?parts[1]:(parts[1]==='w'?'b':'w');const nf=[parts[0],turn,fixCR(parts[2]),'-',parts[4],(turn==='w'&&!keepTurn)?+parts[5]+1:parts[5]].join(' ');segCut(lbl?lbl.ev:'power',lbl?lbl.san:'—',nf);G.load(nf);}
function powApply(c,sqs){const P=powOf(c);if(PWR.used[c]||G.turn()!==c||G.inCheck())return false;const T=powTargets(c,P.k);if(!sqs.length||!sqs.every(q=>T.includes(q)))return false;
 PWR.used[c]=true;PWR.aim=null;PWR.picked=[];const opp=c==='w'?'b':'w';
 if(P.k==='strike'){const q=sqs[0];G.remove(q);const pc=pieces[q];if(pc){delete pieces[q];explode(pc);}cmdOn()&&CMD.react(cmdSeat(c),'cap');}
 if(P.k==='mines')sqs.forEach(q=>PWR.mines.push({sq:q,c}));
 if(P.k==='reinforce')G.put({type:'n',color:c},sqs[0]);
 if(P.k==='promote'){G.remove(sqs[0]);G.put({type:'n',color:c},sqs[0]);}
passTurn(false,{ev:'power',san:P.name+(P.k==='mines'?'':' '+sqs.join(' '))});if(P.k==='reinforce'||P.k==='promote')buildFromBoard();
 aud(A=>A.S.capture&&A.S.capture(6));UIS('confirm');setStatus(`${SN[c]} USES ${P.name}${P.k==='mines'?'':' · '+sqs.map(q=>q.toUpperCase()).join(' ')}`);
 window.__powLog=(window.__powLog||[]).concat([{c,k:P.k,sqs}]);lastMv=null;powHud();drawHL();updHUD();
 if(G.isGameOver())endGame(...overWhy());else if(NET==='hot')you=G.turn();else if(G.turn()!==you)askAI();return true;}
function powMineCheck(){if(!PWR.mines.length)return;const last=G.history({verbose:true}).slice(-1)[0];if(!last)return;const i=PWR.mines.findIndex(m=>m.sq===last.to&&m.c!==last.color);if(i<0)return;
 const x=G.get(last.to);if(!x||x.type==='k'){PWR.mines.splice(i,1);return;}
 // a mine only fires if it leaves a legal position (the mover's king must not be left in check)
 const t=new Chess(G.fen());t.remove(last.to);const f=t.fen().split(' ');f[1]=last.color;f[3]='-';try{const u=new Chess(f.join(' '));if(u.inCheck()){PWR.mines.splice(i,1);return;}}catch(e){PWR.mines.splice(i,1);return;}
 PWR.mines.splice(i,1);G.remove(last.to);passTurn(true,{ev:'mine',san:'MINE '+last.to});const pc=pieces[last.to];if(pc){delete pieces[last.to];explode(pc);}
 setStatus(`MINE! ${SN[last.color]} ${BNM[x.type]||'PIECE'} DESTROYED ON ${last.to.toUpperCase()}`);aud(A=>A.S.capture&&A.S.capture(9));cmdOn()&&CMD.react(cmdSeat(last.color),'wince');window.__mineHit=last.to;drawHL();updHUD();}
const _applyMoveP=applyMove;applyMove=function(o,byPlayer){if(PWR.aim)return false;const r=_applyMoveP(o,byPlayer);if(r&&!BAT&&abilOn())powMineCheck();return r;};
const _newGameP=newGame;newGame=function(...a){PWR={used:{w:false,b:false},mines:[],aim:null,need:0,picked:[]};window.__powLog=[];const r=_newGameP(...a);powHud();return r;};
const _drawHLP=drawHL;drawHL=function(){_drawHLP();if(!abilOn())return;if(PWR.aim){for(const q of powTargets(PWR.aim,powOf(PWR.aim).k))mark(q,PWR.picked.includes(q)?HM.sel:powOf(PWR.aim).k==='strike'?HM.cap:HM.dot,.8);}
 for(const m of PWR.mines)if(NET==='hot'||m.c===you)mark(m.sq,HM.chk,.42);};
const powBtn=document.createElement('button');powBtn.id='bpow';document.body.appendChild(powBtn);
{const st=document.createElement('style');st.textContent=`#bpow{position:fixed;left:50%;top:13vh;transform:translateX(-50%);z-index:30;display:none;padding:9px 18px;font:inherit;font-size:13px;cursor:pointer;letter-spacing:.2em;font-weight:800;border:1px solid #f3d27a;background:#1b160cdd;color:#f3d27a}
#bpow.on{display:block}#bpow.aim{background:#f3d27a;color:#111;animation:powg 1s infinite}@keyframes powg{50%{box-shadow:0 0 26px #f3d27a}}#bpow.used{opacity:.4;border-color:#666;color:#999}#bpow small{display:block;font-size:10px;letter-spacing:.08em;font-weight:500;opacity:.8;margin-top:2px}body.incut #bpow,#bat.on~#bpow{display:none}`;document.head.appendChild(st);}
function powHud(){const on=abilOn()&&started&&!over,c=NET==='hot'?G.turn():you;powBtn.classList.toggle('on',!!on);if(!on)return;const P=powOf(c);
 powBtn.classList.toggle('used',PWR.used[c]);powBtn.classList.toggle('aim',!!PWR.aim);
 powBtn.innerHTML=PWR.aim?`${P.ico} SELECT ${P.k==='mines'?(2-PWR.picked.length)+' SQUARE'+(PWR.picked.length?'':'S'):'TARGET'} · ESC CANCELS<small>${P.d}</small>`:PWR.used[c]?`${P.ico} ${P.name} · USED`:`${P.ico} ${P.name} [P]<small>${P.d}</small>`;}
function powArm(){const c=NET==='hot'?G.turn():you;if(!abilOn()||!started||over||busy||G.turn()!==c||PWR.used[c])return false;
 if(G.inCheck()){setStatus('CANNOT USE A POWER WHILE IN CHECK');UIS('deny');return false;}if(PWR.aim){PWR.aim=null;PWR.picked=[];}else{if(!powTargets(c,powOf(c).k).length){setStatus('NO VALID TARGETS');UIS('deny');return false;}PWR.aim=c;PWR.picked=[];sel=null;UIS('select');}powHud();drawHL();return true;}
function powPick(sq){if(!PWR.aim)return false;const c=PWR.aim,P=powOf(c);if(!powTargets(c,P.k).includes(sq)){UIS('deny');return false;}
 if(P.k==='mines'){if(!PWR.picked.includes(sq))PWR.picked.push(sq);UIS('click');if(PWR.picked.length<2){powHud();drawHL();return true;}return powApply(c,PWR.picked.slice());}return powApply(c,[sq]);}
powBtn.addEventListener('click',e=>{e.stopPropagation();powArm();});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if((e.key==='p'||e.key==='P')&&abilOn()&&!CUT&&!BAT){powArm();}else if(e.key==='Escape'&&PWR.aim){e.stopImmediatePropagation();PWR.aim=null;PWR.picked=[];powHud();drawHL();}},true);
cvs.addEventListener('pointerup',e=>{if(!PWR.aim||e.button!==0)return;e.stopImmediatePropagation();const q=pick(e,true);if(q)powPick(q);},true);
cvs.addEventListener('pointerdown',e=>{if(PWR.aim)e.stopImmediatePropagation();},true);
// AI: spends its power at a sensible moment (once per match)
function powAI(){const c=G.turn();if(!abilOn()||PWR.used[c]||G.inCheck()||c===you)return false;const P=powOf(c),T=powTargets(c,P.k),ply=window.__powForce?99:TL().length;if(!T.length)return false;
 const L=typeof lvl==='number'?lvl:1;if(Math.random()>.25+.08*L&&!window.__powForce)return false;let pick=null;
 if(P.k==='strike'&&ply>=12){const v=q=>({p:1,n:3,b:3}[G.get(q).type]);pick=[T.sort((a,b)=>v(b)-v(a))[0]];if(v(pick[0])<3&&!window.__powForce)pick=null;}
 else if(P.k==='mines'&&ply>=8){const opp=c==='w'?'b':'w',hot=new Set();try{const t=new Chess(G.fen().replace(/ [wb] /,` ${opp} `).replace(/ [a-h][36] /,' - '));t.moves({verbose:true}).forEach(m=>{if(!m.captured&&T.includes(m.to))hot.add(m.to);});}catch(e){}
  const H=[...hot].sort(()=>Math.random()-.5);pick=(H.length>=2?H:T.sort(()=>Math.random()-.5)).slice(0,2);if(pick.length<2)pick=null;}
 else if(P.k==='reinforce'&&ply>=16){const cen=q=>-Math.abs(FILES.indexOf(q[0])-3.5);pick=[T.sort((a,b)=>cen(b)-cen(a))[0]];}
 else if(P.k==='promote'&&ply>=14){const adv=q=>c==='w'?+q[1]:9-q[1];pick=[T.sort((a,b)=>adv(b)-adv(a))[0]];}
 if(!pick)return false;return powApply(c,pick);}
const _askAIP=askAI;askAI=function(...a){if(!over&&abilOn()&&!CUT&&!BAT){const c=G.turn();if(c!==you&&!PWR.used[c]){const go=()=>{if(over||G.turn()!==c)return;if(busy||BAT)return setTimeout(go,80);if(powAI())return;_askAIP(...a);};setTimeout(go,window.__powForce?50:250);return;}}return _askAIP(...a);};
setInterval(powHud,500);
Object.assign(window.__dbg,{pow:()=>({used:{...PWR.used},mines:PWR.mines.map(m=>({...m})),aim:PWR.aim,picked:[...PWR.picked],me:powOf(you),log:window.__powLog||[],mineHit:window.__mineHit||null}),powArm:()=>powArm(),powPick:q=>powPick(q),powT:(c,k)=>powTargets(c,k||powOf(c).k),powApply:(c,s)=>powApply(c,s)});

// ===================== M21: EXTRAS HUB + CLANS & SEASONS =====================
const XCSS=`#menu .xp{bottom:9vh;width:min(120vh,88vw)}#menu .xp .cpw{display:block;height:auto;flex:1;overflow:auto;min-height:0}
.xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(34vh,1fr));gap:1.4vh}
.xcols{display:grid;grid-template-columns:1.25fr 1fr;gap:2.4vh;align-items:start}
.xbox{background:rgba(10,12,14,.78);border:1px solid var(--line);padding:1.6vh 1.8vh;margin-bottom:1.6vh}
.xbox h3{margin:0 0 1vh;font:600 1.5vh/1 inherit;letter-spacing:.25em;color:var(--acc,#e8c26a);text-transform:uppercase}
.xt{width:100%;border-collapse:collapse;font-size:1.55vh}.xt td,.xt th{padding:.55vh .8vh;text-align:left;border-bottom:1px solid rgba(255,255,255,.07)}.xt th{opacity:.55;font-weight:500;font-size:1.25vh;letter-spacing:.15em}
.xt tr.me td{background:rgba(232,194,106,.14)}.xin{background:rgba(0,0,0,.45);border:1px solid var(--line);color:#fff;padding:.8vh 1vh;font:inherit;font-size:1.6vh;width:100%;box-sizing:border-box}
.xbtn{background:rgba(232,194,106,.12);border:1px solid rgba(232,194,106,.55);color:#f3e2b5;padding:.8vh 1.6vh;font:inherit;font-size:1.45vh;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}.xbtn:hover,.xbtn:focus{background:rgba(232,194,106,.3);outline:none}
.xrow{display:flex;gap:1vh;align-items:center;margin:.8vh 0}.xbig{font-size:3.4vh;font-weight:700;letter-spacing:.06em}.xdim{opacity:.6;font-size:1.35vh}
.tier{display:inline-block;padding:.2vh .8vh;border:1px solid currentColor;font-size:1.15vh;letter-spacing:.18em}.t-BRONZE{color:#c98a52}.t-SILVER{color:#cfd6dc}.t-GOLD{color:#f0c64a}.t-PLATINUM{color:#9fe3e0}.t-COMMANDER{color:#ff8a5c}
.xbar{height:.8vh;background:rgba(255,255,255,.1);margin-top:.6vh}.xbar i{display:block;height:100%;background:linear-gradient(90deg,#e8c26a,#ff8a5c)}`;
{const st=document.createElement('style');st.textContent=XCSS;document.head.appendChild(st);}
const XP_PANES={};
function mkPane(id,title,html,parent){const s=document.createElement('section');s.id=id;s.className='mpane mpanel xp';s.dataset.nav='grid';
 const path=parent?`<span class="crx">Main menu</span><i>/</i><span class="crx2" style="cursor:pointer">Extras</span><i>/</i><b>${title}</b>`:`<span class="crx">Main menu</span><i>/</i><b>${title}</b>`;
 s.innerHTML=`<div class="crumb">${path}</div><h2>${title}</h2><div class="cpw" id="${id}b">${html}</div><div class="pfoot"><span class="pnote" id="${id}n"></span><button class="b mback2">Back</button></div>`;
 $('mprog').parentNode.appendChild(s);PANES.push(id);XP_PANES[id]={parent};
 const back=e=>{e.stopPropagation();UIS('back');showPane(parent||'mmain');};
 s.querySelector('.mback2').addEventListener('click',back);s.querySelector('.crx').addEventListener('click',e=>{e.stopPropagation();UIS('back');showPane('mmain');});const c2=s.querySelector('.crx2');c2&&c2.addEventListener('click',back);return s;}
const XRENDER={};
{const _sp=showPane;showPane=function(id,q){_sp(id,q);XRENDER[id]&&XRENDER[id]();};}
const EXTRAS=[];// {id,kicker,title,desc}
mkPane('mext','Extras','<div class="xgrid" id="xgrid"></div>');
function addExtra(e){EXTRAS.push(e);const b=document.createElement('button');b.className='mpc b';b.dataset.x=e.id;b.innerHTML=`<em>${String(EXTRAS.length).padStart(2,'0')}</em><span><small>${e.kicker}</small>${e.title}</span><i>${e.desc}</i>`;
 b.addEventListener('click',ev=>{ev.stopPropagation();UIS('ok');showPane(e.id);});$('xgrid').appendChild(b);}
{const b=document.createElement('button');b.className='mi';b.id='mbext';b.dataset.desc='Clans and seasons, the map editor and mods, achievements and stats, photo mode and more.';b.innerHTML='<em>00</em><span>Extras</span>';
 $('mbprog').after(b);b.addEventListener('click',e=>{e.stopPropagation();UIS('ok');showPane('mext');});}

// ---- clans & seasons client ----
const CLS={season:null,clan:null,err:'',busy:false};
mkPane('mclan','Clans &amp; Seasons','<div id="csb"></div>','mext');
addExtra({id:'mclan',kicker:'ONLINE · LOCAL SERVER',title:'Clans &amp; Seasons',desc:'Found or join a clan, climb the seasonal ranked ladder and earn end-of-season tiers, titles and board trims.'});
const fmtLeft=ms=>{ms=Math.max(0,ms);const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d?`${d}d ${h}h`:`${h}h ${Math.floor(ms%36e5/6e4)}m`;};
const tierB=t=>t?`<span class="tier t-${t}">${t}</span>`:'<span class="xdim">UNRANKED</span>';
function csPull(){srvTx({t:'season'});srvTx({t:'cget'});}
function renderClans(){const B=$('csb');if(!B)return;const on=SRV.ws&&SRV.ws.readyState===1&&SRV.me;
 if(!on){B.innerHTML=`<div class="xbox"><h3>Connect to a game server</h3><p class="xdim">Clans and seasons run on your own <b>server/server.mjs</b>. No account is needed: the server gives you an anonymous token.</p>
  <div class="xrow"><input class="xin" id="csurl" value="${escH(SRV.url)}"><input class="xin" id="csname" style="max-width:24vh" placeholder="Callsign" value="${escH(SRV.name||'')}"><button class="xbtn" id="csgo">Connect</button></div><p class="pnote" id="srst">${escH(SRV.msg?SRV.msg[0]:'')}</p></div>`;
  $('csgo').onclick=e=>{e.stopPropagation();SRV.url=$('csurl').value.trim()||SRV.url;SRV.name=$('csname').value.trim().slice(0,16);srvSave();srvConnect(()=>{csPull();renderClans();});};return;}
 const S=CLS.season,C=CLS.clan,me=S&&S.me;if(!S){B.innerHTML='<div class="xbox">Loading season…</div>';csPull();return;}
 const nxt=S.tiers.slice().reverse().find(([,m])=>m>me.pts),prev=S.tiers.slice().reverse().filter(([,m])=>m<=me.pts).pop();
 const pct=nxt?Math.round(100*(me.pts-(prev?prev[1]:0))/(nxt[1]-(prev?prev[1]:0))):100;
 const lad=S.rows.map(r=>`<tr class="${r.name===SRV.name?'me':''}"><td>${r.rank}</td><td>${escH(r.name)}${r.clan?` <span class="xdim">[${escH(r.clan)}]</span>`:''}</td><td>${tierB(r.tier)}</td><td>${r.w}-${r.d}-${r.l}</td><td><b>${r.pts}</b></td></tr>`).join('')||'<tr><td colspan=5 class="xdim">No ranked games this season yet. Play a ranked match to get on the ladder.</td></tr>';
 const cl=S.clans.map(c=>`<tr class="${C&&c.tag===C.tag?'me':''}"><td>${c.rank}</td><td><b>[${escH(c.tag)}]</b> ${escH(c.name)}</td><td>${c.members}</td><td>${'🏆'.repeat(Math.min(3,c.trophies))}</td><td><b>${c.pts}</b></td></tr>`).join('')||'<tr><td colspan=5 class="xdim">No clans yet. Found the first one.</td></tr>';
 const rw=(me.rewards||[]).slice(-4).reverse().map(r=>`<div class="xrow"><span class="xdim">S${r.season}</span>${tierB(r.tier)}${r.title?`<b>${r.title}</b>`:''}${r.skin?`<span class="xdim">${r.skin} unlocked</span>`:''}</div>`).join('')||'<p class="xdim">Finish a season in a tier to earn rewards.</p>';
 const clanBox=C?`<div class="xbox"><h3>Your clan</h3><div class="xbig">[${escH(C.tag)}] ${escH(C.name)}</div><p class="xdim">Led by ${escH(C.owner||'?')} · ${C.members.length}/30 members · ${C.trophies.length} season trophies</p>
   <table class="xt"><tr><th>MEMBER</th><th>ELO</th><th>SEASON PTS</th></tr>${C.members.map(m=>`<tr class="${m.name===SRV.name?'me':''}"><td>${m.owner?'★ ':''}${escH(m.name)}</td><td>${m.elo}</td><td>${m.pts}</td></tr>`).join('')}</table><div class="xrow"><button class="xbtn" id="csleave">Leave clan</button></div></div>`
  :`<div class="xbox"><h3>Found a clan</h3><div class="xrow"><input class="xin" id="cstag" maxlength=5 placeholder="TAG" style="max-width:11vh;text-transform:uppercase"><input class="xin" id="csnm" maxlength=24 placeholder="Clan name"><button class="xbtn" id="csmk">Found</button></div>
   <h3 style="margin-top:2vh">Join a clan</h3><div class="xrow"><input class="xin" id="csjt" maxlength=5 placeholder="TAG" style="text-transform:uppercase"><button class="xbtn" id="csjoin">Join</button></div></div>`;
 B.innerHTML=`<div class="xcols"><div><div class="xbox"><h3>Season ${S.n} · ends in ${fmtLeft(S.end-Date.now())}</h3><div class="xrow" style="justify-content:space-between"><div><div class="xbig">${me.pts} PTS</div><div class="xdim">${me.rank?'#'+me.rank+' on the ladder':'Not ranked yet'} · ${me.w}W ${me.d}D ${me.l}L${me.streak>1?` · ${me.streak} win streak`:''}</div></div>${tierB(me.tier)}</div>
  <div class="xbar"><i style="width:${pct}%"></i></div><div class="xdim" style="margin-top:.5vh">${nxt?`${nxt[1]-me.pts} pts to ${nxt[0]}`:'Top tier reached'}</div></div>
  <div class="xbox"><h3>Season ladder</h3><table class="xt"><tr><th>#</th><th>COMMANDER</th><th>TIER</th><th>W-D-L</th><th>PTS</th></tr>${lad}</table></div>
  <div class="xbox"><h3>Clan ladder</h3><table class="xt"><tr><th>#</th><th>CLAN</th><th>MEMBERS</th><th>TROPHIES</th><th>PTS</th></tr>${cl}</table></div></div>
  <div>${clanBox}<div class="xbox"><h3>Season rewards</h3>${rw}<p class="xdim">Tiers: ${S.tiers.map(([t,m])=>`${t} ${m}+`).join(' · ')}. Top 3 earn titles; the leading clan takes the season trophy.</p></div>
  ${CLS.err?`<div class="xbox" style="border-color:#c55"><b>${escH(CLS.err)}</b></div>`:''}</div></div>`;
 const v=id=>$(id).value.trim();const tx=o=>{CLS.err='';srvTx(o);};
 if(C)$('csleave').onclick=e=>{e.stopPropagation();confirmBox('Clan','Leave clan?','Your season points stay with you but stop counting for the clan.','Leave',()=>{tx({t:'cleave'});setTimeout(()=>showPane('mclan'),50);});};
 else{$('csmk').onclick=e=>{e.stopPropagation();tx({t:'ccreate',tag:v('cstag'),name:v('csnm')});};$('csjoin').onclick=e=>{e.stopPropagation();tx({t:'cjoin',tag:v('csjt')});};}}
XRENDER.mclan=()=>{CLS.err='';if(SRV.me)csPull();renderClans();};
{const _m=srvMsg;srvMsg=function(m){if(m.t==='season'){CLS.season=m;CLS.clan=m.myclan;if(pane==='mclan')renderClans();return;}if(m.t==='clan'){CLS.clan=m.clan;srvTx({t:'season'});if(pane==='mclan')renderClans();return;}
 if(m.t==='clanerr'){CLS.err=m.e;if(pane==='mclan')renderClans();return;}if(m.t==='rolled'){srvTx({t:'season'});return;}
 _m(m);if(m.t==='welcome'&&pane==='mclan'){csPull();}if(m.t==='over'&&SRV.me)srvTx({t:'season'});};}
__dbg.cs=()=>CLS;__dbg.srvTx=o=>srvTx(o);

// ===================== M22: MAP EDITOR + MODS =====================
const MAPK='usir.maps',MODK='usir.mods',EGLY={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const MCSS=`.edw{display:grid;grid-template-columns:auto 1fr;gap:2.4vh;align-items:start}
.edb{display:grid;grid-template-columns:repeat(8,6.2vh);grid-template-rows:repeat(8,6.2vh);border:2px solid rgba(232,194,106,.6);box-shadow:0 0 0 1px #000,0 1vh 3vh rgba(0,0,0,.6);position:relative}
.edb i{display:flex;align-items:center;justify-content:center;font-size:4.6vh;font-style:normal;cursor:pointer;user-select:none;line-height:1;position:relative}
.edb i.l{background:#d8c49a}.edb i.d{background:#8a6a44}.edb i:hover{box-shadow:inset 0 0 0 .35vh #ffcf5a}.edb i.w{color:#fff;text-shadow:0 0 .3vh #000,0 0 .1vh #000}.edb i.k{color:#111;text-shadow:0 0 .25vh rgba(255,255,255,.5)}
.edb i small{position:absolute;left:.3vh;bottom:.1vh;font-size:1vh;opacity:.55;color:#000}
.edpal{display:grid;grid-template-columns:repeat(7,5.2vh);gap:.5vh;margin:1vh 0}.edpal button{height:5.2vh;font-size:3.6vh;background:rgba(0,0,0,.45);border:1px solid var(--line);color:#fff;cursor:pointer;padding:0;line-height:1}
.lvcard .edpal{grid-template-columns:repeat(auto-fill,minmax(9.5vh,1fr))}.lvcard .edpal button.lvb{height:auto;min-height:5.2vh;font-size:1.1vh;line-height:1.15;white-space:normal;overflow-wrap:anywhere;hyphens:auto;padding:.5vh .3vh}/*10.25: German tag names are longer*/.edpal button.on{border-color:#ffcf5a;background:rgba(255,207,90,.22)}.edpal button.bk{color:#111;background:rgba(216,196,154,.85)}.edpal button.bk.on{background:#ffe7a0}
.xsel{background:rgba(0,0,0,.45);border:1px solid var(--line);color:#fff;padding:.7vh;font:inherit;font-size:1.45vh}
.edst{font-size:1.4vh;margin-top:.8vh;min-height:2vh}.edst.ok{color:#9fe39f}.edst.bad{color:#ff8a7a}
.mlib{display:grid;grid-template-columns:repeat(auto-fill,minmax(26vh,1fr));gap:1.2vh}.mcard{background:rgba(10,12,14,.78);border:1px solid var(--line);padding:1.2vh;display:flex;gap:1.2vh;align-items:flex-start}
.mini{display:grid;grid-template-columns:repeat(8,1.25vh);grid-template-rows:repeat(8,1.25vh);flex:none;border:1px solid #000}.mini b{font-size:1.05vh;line-height:1.25vh;text-align:center;font-weight:400}
.mcard h4{margin:0 0 .3vh;font-size:1.6vh}.mcard .xrow{flex-wrap:wrap;gap:.6vh}.mcard .xbtn{padding:.5vh .9vh;font-size:1.15vh}`;
{const st=document.createElement('style');st.textContent=MCSS;document.head.appendChild(st);}
const BUILTIN=[
 {id:'b-tank',name:'Tank Rush',author:'US-Iran Chess',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'.replace('8/8/8/8','8/8/8/8'),theme:'desert',side:'w',nat:{w:'us',b:'ir'},desc:'The classic line-up on the desert outpost.'},
 {id:'b-knights',name:'Knight Raid',author:'US-Iran Chess',fen:'nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/NNNNKNNN w - - 0 1',theme:'nightops',side:'w',nat:{w:'uk',b:'ru'},desc:'Cavalry only. Fourteen knights and two kings under night-vision.'},
 {id:'b-last',name:'Last Stand',author:'US-Iran Chess',fen:'3qk3/8/8/8/8/8/PPPPPPPP/RNB1KBNR w KQ - 0 1',theme:'arctic',side:'w',nat:{w:'il',b:'kp'},desc:'A lone enemy queen and king against a full army. Can you trap them?'},
 {id:'b-fort',name:'Fortress',author:'US-Iran Chess',fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R1BQKB1R w KQkq - 0 1',theme:'volcano',side:'w',nat:{w:'cn',b:'us'},desc:'You have the bishops and queen; the enemy keeps rooks behind a pawn wall.'}];
const clip=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
function fenFix(board,side){// board: 64 array a8..h1 -> full FEN with auto castling rights
 let rows=[];for(let r=0;r<8;r++){let s='',e=0;for(let f=0;f<8;f++){const p=board[r*8+f];if(!p)e++;else{if(e)s+=e;e=0;s+=p;}}if(e)s+=e;rows.push(s);}
 const at=(sq)=>board['abcdefgh'.indexOf(sq[0])+(8-+sq[1])*8];let cr='';if(at('e1')==='K'){if(at('h1')==='R')cr+='K';if(at('a1')==='R')cr+='Q';}if(at('e8')==='k'){if(at('h8')==='r')cr+='k';if(at('a8')==='r')cr+='q';}
 return `${rows.join('/')} ${side} ${cr||'-'} - 0 1`;}
function fenBoard(fen){const b=Array(64).fill(null);let i=0;for(const ch of fen.split(' ')[0]){if(ch==='/')continue;if(/\d/.test(ch))i+=+ch;else b[i++]=ch;}return b;}
function mapCheck(fen){let g,b;try{b=fenBoard(fen);}catch{return 'Invalid position.';}const cnt=c=>b.filter(x=>x===c).length;if(b.length!==64||cnt('K')!==1||cnt('k')!==1)return 'Each side needs exactly one king.';
 if(b.slice(0,8).some(x=>x&&/p/i.test(x))||b.slice(56).some(x=>x&&/p/i.test(x)))return 'Pawns cannot stand on the first or last rank.';
 try{g=new Chess(fen);}catch(e){return 'Invalid position: '+String(e.message||e).replace(/^Invalid FEN: /,'');}

 if(b.filter(x=>x&&x===x.toUpperCase()).length>16||b.filter(x=>x&&x===x.toLowerCase()).length>16)return 'At most 16 pieces per side.';
 const t=fen.split(' ')[1],o=t==='w'?'b':'w';const g2=new Chess(fen.replace(' '+t+' ',' '+o+' ').replace(/ [KQkq-]+ - /,' - - '));if(g2.inCheck())return 'The side not to move is in check.';
 if(g.isCheckmate())return 'That position is already checkmate.';if(g.isStalemate())return 'That position is already stalemate.';if(g.isInsufficientMaterial())return 'Not enough material for either side to win.';return '';}
function normMap(m,src){if(!m||typeof m!=='object')return null;const fen=clip(m.fen,100);if(mapCheck(fen))return null;
 const th=THEMES.some(t=>t.id===m.theme)?m.theme:'desert',nat=m.nat||{},ok=n=>FN[n]?n:null;const w=ok(nat.w)||'us',b=ok(nat.b)&&nat.b!==w?nat.b:(w==='ir'?'us':'ir');
 return {id:clip(m.id,40)||('m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),name:clip(m.name,32)||'Untitled map',author:clip(m.author,24)||'Unknown',desc:clip(m.desc,160),fen,theme:th,side:m.side==='b'?'b':'w',nat:{w,b},lvl:Math.max(1,Math.min(5,+m.lvl||3)),src:src||m.src||'mine'};}
const mapsLoad=()=>{try{return (JSON.parse(localStorage.getItem(MAPK)||'[]')).map(m=>normMap(m)).filter(Boolean);}catch{return [];}};
const mapsSave=l=>localStorage.setItem(MAPK,JSON.stringify(l));
const modsLoad=()=>{try{return JSON.parse(localStorage.getItem(MODK)||'[]');}catch{return [];}},modsSave=l=>localStorage.setItem(MODK,JSON.stringify(l));
function allMaps(){const out=BUILTIN.map(m=>({...normMap(m,'built-in')}));for(const md of modsLoad())if(md.on)for(const m of md.maps){const n=normMap(m,md.name);n&&out.push({...n,mod:md.id});}return out.concat(mapsLoad());}
const ED={board:fenBoard(BUILTIN[0].fen),side:'w',brush:'P',name:'',theme:'desert',nat:{w:'us',b:'ir'},you:'w',lvl:3,id:null,desc:'',author:''};
function download(name,obj){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
const slug=s=>(s||'map').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'map';
function miniBoard(fen){const b=fenBoard(fen);return `<div class="mini">${b.map((p,i)=>`<b style="background:${((i>>3)+(i&7))%2?'#8a6a44':'#d8c49a'};color:${p&&p===p.toUpperCase()?'#fff':'#111'}">${p?EGLY[p]:''}</b>`).join('')}</div>`;}
mkPane('medit','Map Editor','<div id="edb"></div>','mext');mkPane('mmods','Maps &amp; Mods','<div id="mdb"></div>','mext');
addExtra({id:'medit',kicker:'CREATE',title:'Map Editor',desc:'Set up any starting position, pick the battlefield, nations and side, then play it or export it to share.'});
addExtra({id:'mmods',kicker:'LIBRARY · IMPORT / EXPORT',title:'Maps &amp; Mods',desc:'Your maps, built-in scenarios and imported mod packs. Import .json files, export single maps or a whole pack.'});
function edFen(){return fenFix(ED.board,ED.side);}
function renderEditor(){const B=$('edb');const fen=edFen(),err=mapCheck(fen);
 const sel=(id,opts,v)=>`<select class="xsel" id="${id}">${opts.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${n}</option>`).join('')}</select>`;const nats=Object.entries(FN);
 B.innerHTML=`<div class="edw"><div><div class="edb" id="edgrid">${ED.board.map((p,i)=>`<i data-i="${i}" class="${((i>>3)+(i&7))%2?'d':'l'} ${p?(p===p.toUpperCase()?'w':'k'):''}">${p?EGLY[p]:''}${(i&7)===0?`<small>${8-(i>>3)}</small>`:''}${i>>3===7?`<small class="fl">${'abcdefgh'[i&7]}</small>`:''}</i>`).join('')}</div>
  <div class="edpal" id="edpal">${'KQRBNP'.split('').map(c=>`<button data-p="${c}" class="${ED.brush===c?'on':''}" title="White ${c}">${EGLY[c]}</button>`).join('')}<button data-p="x" class="${ED.brush==='x'?'on':''}" title="Eraser">✕</button>
  ${'kqrbnp'.split('').map(c=>`<button data-p="${c}" class="bk ${ED.brush===c?'on':''}" title="Black ${c}">${EGLY[c]}</button>`).join('')}</div>
  <div class="xrow"><button class="xbtn" id="edstd">Standard</button><button class="xbtn" id="edclr">Clear</button><button class="xbtn" id="edflip">Mirror</button></div></div>
  <div><div class="xbox"><h3>Map</h3><div class="xrow"><input class="xin" id="edname" maxlength=32 placeholder="Map name" value="${escH(ED.name)}"><input class="xin" id="edauth" maxlength=24 placeholder="Author" style="max-width:18vh" value="${escH(ED.author)}"></div>
   <div class="xrow"><input class="xin" id="eddesc" maxlength=160 placeholder="Briefing (optional)" value="${escH(ED.desc)}"></div>
   <div class="xrow"><span class="xdim" style="width:12vh">Battlefield</span>${sel('edth',THEMES.map(t=>[t.id,t.name]),ED.theme)}</div>
   <div class="xrow"><span class="xdim" style="width:12vh">White</span>${sel('ednw',nats,ED.nat.w)}<span class="xdim">Black</span>${sel('ednb',nats,ED.nat.b)}</div>
   <div class="xrow"><span class="xdim" style="width:12vh">To move</span>${sel('edside',[['w','White'],['b','Black']],ED.side)}<span class="xdim">You play</span>${sel('edyou',[['w','White'],['b','Black']],ED.you)}<span class="xdim">AI</span>${sel('edlvl',[1,2,3,4,5].map(n=>[String(n),'Level '+n]),String(ED.lvl))}</div>
   <div class="xrow"><input class="xin" id="edfen" value="${escH(fen)}" spellcheck=false style="font-family:monospace;font-size:1.3vh"></div>
   <div class="edst ${err?'bad':'ok'}" id="edst">${err?escH(err):'✓ Valid position. Ready to play.'}</div>${(()=>{const V={p:1,n:3,b:3,r:5,q:9,k:0},c=f=>ED.board.filter(p=>p&&(p===p.toUpperCase())===f),m=f=>c(f).reduce((a,p)=>a+V[p.toLowerCase()],0),mw=m(true),mb=m(false),t=mw+mb||1,d=mw-mb;return `<div class="edforce" id="edforce"><div class="efh"><span>Force readout</span><b>${d===0?'<span>Even</span>':(d>0?'<span>White</span> +'+d:'<span>Black</span> +'+(-d))}</b></div><div class="efbar"><i style="width:${(mw/t*100).toFixed(1)}%;--c:${FLG[ED.nat.w]}"></i><i style="width:${(mb/t*100).toFixed(1)}%;--c:${FLG[ED.nat.b]}"></i></div><div class="efr"><span>${escH(FN[ED.nat.w])} · ${c(true).length} <span>pieces</span> · ${mw}</span><span>${mb} · ${c(false).length} <span>pieces</span> · ${escH(FN[ED.nat.b])}</span></div></div>`;})()}</div>
   <div class="xrow"><button class="xbtn edgo" id="edplay"${err?' disabled style="opacity:.4"':''}>▶ Play</button><button class="xbtn" id="edsave"${err?' disabled style="opacity:.4"':''}>Save to library</button><button class="xbtn" id="edexp"${err?' disabled style="opacity:.4"':''}>Export</button></div></div></div>`;
 const stop=f=>e=>{e.stopPropagation();f(e);};const grab=()=>{ED.name=$('edname').value;ED.author=$('edauth').value;ED.desc=$('eddesc').value;ED.theme=$('edth').value;ED.nat={w:$('ednw').value,b:$('ednb').value};ED.side=$('edside').value;ED.you=$('edyou').value;ED.lvl=+$('edlvl').value;};
 $('edgrid').onclick=stop(e=>{const t=e.target.closest('i');if(!t)return;grab();const i=+t.dataset.i,p=ED.brush==='x'?null:ED.brush;if(p&&/k/i.test(p))ED.board=ED.board.map(x=>x===p?null:x);ED.board[i]=ED.board[i]===p?null:p;UIS('click');renderEditor();});
 $('edgrid').oncontextmenu=e=>{e.preventDefault();const t=e.target.closest('i');if(!t)return;grab();ED.board[+t.dataset.i]=null;renderEditor();};
 $('edpal').onclick=stop(e=>{const t=e.target.closest('button');if(!t)return;grab();ED.brush=t.dataset.p;renderEditor();});
 $('edstd').onclick=stop(()=>{grab();ED.board=fenBoard(BUILTIN[0].fen);ED.side='w';renderEditor();});$('edclr').onclick=stop(()=>{grab();ED.board=Array(64).fill(null);renderEditor();});
 $('edflip').onclick=stop(()=>{grab();const n=Array(64).fill(null);ED.board.forEach((p,i)=>{if(p)n[(7-(i>>3))*8+(i&7)]=p===p.toUpperCase()?p.toLowerCase():p.toUpperCase();});ED.board=n;renderEditor();});
 for(const id of ['edth','ednw','ednb','edside','edyou','edlvl'])$(id).onchange=()=>{grab();if(ED.nat.w===ED.nat.b){ED.nat.b=ED.nat.w==='ir'?'us':'ir';}renderEditor();};
 for(const id of ['edname','edauth','eddesc'])$(id).onkeydown=e=>e.stopPropagation();
 $('edfen').onkeydown=e=>e.stopPropagation();$('edfen').onchange=()=>{grab();const v=$('edfen').value.trim();try{ED.board=fenBoard(v);ED.side=v.split(' ')[1]==='b'?'b':'w';}catch{}renderEditor();};
 const cur=()=>{grab();return normMap({id:ED.id,name:ED.name,author:ED.author,desc:ED.desc,fen:edFen(),theme:ED.theme,side:ED.you,nat:ED.nat,lvl:ED.lvl});};
 if(!err){$('edplay').onclick=stop(()=>playMap(cur()));$('edexp').onclick=stop(()=>{const m=cur();download(slug(m.name)+'.usirmap.json',{format:'usir-map',v:1,map:m});$('meditn').textContent='Exported '+slug(m.name)+'.usirmap.json';});
  $('edsave').onclick=stop(()=>{const m=cur();ED.id=m.id;const l=mapsLoad().filter(x=>x.id!==m.id);l.push(m);mapsSave(l);UIS('ok');$('meditn').textContent=`Saved “${m.name}” to your library.`;});}}
function editMap(m){ED.board=fenBoard(m.fen);ED.side=m.fen.split(' ')[1];ED.name=m.src==='mine'?m.name:m.name+' (copy)';ED.author=m.author;ED.desc=m.desc;ED.theme=m.theme;ED.nat={...m.nat};ED.you=m.side;ED.lvl=m.lvl;ED.id=m.src==='mine'?m.id:null;showPane('medit');}
let MAPGAME=null;
function playMap(m){NET=null;try{netClose();}catch{}campOp=null;MAPGAME=m;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('DEPLOYING: '+m.name.toUpperCase(),()=>{applyTheme(m.theme,false);$('hud').style.opacity=1;ui.style.opacity=1;controls.autoRotate=false;lvl=m.lvl;const o=m.side==='w'?'b':'w';newGame(m.side,m.fen,m.nat[m.side],m.nat[o]);homeCam();setChapter(m.name.toUpperCase());});}
function importText(txt){let d;if(txt.length>524288)throw new Error('File is too large (max 512 KB).');try{d=JSON.parse(txt);}catch{throw new Error('Not a valid JSON file.');}
 if(d&&d.format==='usir-map'){const m=normMap({...d.map,id:null});if(!m)throw new Error('The map in this file is not a legal position.');const l=mapsLoad();l.push(m);mapsSave(l);return `Imported map “${m.name}”.`;}
 if(d&&d.format==='usir-mod'){const raw=Array.isArray(d.maps)?d.maps.slice(0,100):[];const maps=raw.map(x=>normMap(x)).filter(Boolean);if(!maps.length)throw new Error('This mod pack has no valid maps.');
  const id=clip(d.id,40)||slug(d.name)+'-'+Date.now().toString(36);const l=modsLoad().filter(x=>x.id!==id);l.push({id,name:clip(d.name,32)||'Unnamed mod',author:clip(d.author,24)||'Unknown',version:clip(d.version,12)||'1.0',desc:clip(d.desc,200),maps,on:true});modsSave(l);
  return `Installed mod “${clip(d.name,32)}” with ${maps.length} map${maps.length>1?'s':''}${raw.length>maps.length?` (${raw.length-maps.length} invalid skipped)`:''}.`;}
 throw new Error('Unknown file. Expected a .usirmap.json or .usirmod.json file.');}
function renderMods(){const B=$('mdb'),maps=allMaps(),mods=modsLoad();
 const card=m=>`<div class="mcard">${miniBoard(m.fen)}<div style="min-width:0"><h4>${escH(m.name)}</h4><div class="xdim">${escH(m.author)} · ${escH(THEMES.find(t=>t.id===m.theme)?.name||m.theme)} · ${FN[m.nat.w]} v ${FN[m.nat.b]}${m.src!=='mine'?' · '+escH(m.src):''}</div>${m.desc?`<div class="xdim" style="margin-top:.4vh">${escH(m.desc)}</div>`:''}
  <div class="xrow"><button class="xbtn" data-a="play" data-id="${m.id}">▶ Play</button><button class="xbtn" data-a="edit" data-id="${m.id}">Edit</button><button class="xbtn" data-a="exp" data-id="${m.id}">Export</button>${m.src==='mine'?`<button class="xbtn" data-a="del" data-id="${m.id}">Delete</button>`:''}</div></div></div>`;
 B.innerHTML=`<div class="xbox"><h3>Import &amp; export</h3><div class="xrow"><label class="xbtn" for="mdfile" style="display:inline-block">Import file…</label><input type="file" id="mdfile" accept=".json,application/json" style="display:none"><button class="xbtn" id="mdpack">Export my maps as a mod pack</button><span class="xdim" id="mdmsg"></span></div>
  <p class="xdim">Files are plain JSON: <b>usir-map</b> for one map, <b>usir-mod</b> for a pack. Every position is checked before it is installed.</p></div>
  ${mods.length?`<div class="xbox"><h3>Installed mods</h3><table class="xt"><tr><th>MOD</th><th>AUTHOR</th><th>VERSION</th><th>MAPS</th><th></th></tr>${mods.map(d=>`<tr><td><b>${escH(d.name)}</b>${d.desc?`<div class="xdim">${escH(d.desc)}</div>`:''}</td><td>${escH(d.author)}</td><td>${escH(d.version)}</td><td>${d.maps.length}</td><td><button class="xbtn" data-a="tog" data-id="${escH(d.id)}">${d.on?'Enabled':'Disabled'}</button> <button class="xbtn" data-a="rm" data-id="${escH(d.id)}">Remove</button></td></tr>`).join('')}</table></div>`:''}
  <div class="xbox"><h3>Map library · ${maps.length}</h3><div class="mlib">${maps.map(card).join('')}</div></div>`;
 const msg=(t,bad)=>{const e=$('mdmsg');e.textContent=t;e.style.color=bad?'#ff8a7a':'#9fe39f';};
 $('mdfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const t=importText(await f.text());renderMods();msg(t);}catch(er){msg(er.message,true);}};
 $('mdpack').onclick=e=>{e.stopPropagation();const mine=mapsLoad();if(!mine.length){msg('Save a map in the editor first.',true);return;}download('my-maps.usirmod.json',{format:'usir-mod',v:1,id:'pack-'+Date.now().toString(36),name:(SRV.name||'Commander')+'\'s maps',author:SRV.name||'Commander',version:'1.0',maps:mine});msg(`Exported ${mine.length} map${mine.length>1?'s':''}.`);};
 B.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.id,a=b.dataset.a,m=maps.find(x=>x.id===id);
  if(a==='play')playMap(m);else if(a==='edit')editMap(m);else if(a==='exp')download(slug(m.name)+'.usirmap.json',{format:'usir-map',v:1,map:m});
  else if(a==='del')confirmBox('Map library','Delete map?',`“${m.name}” will be removed from your library.`,'Delete',()=>{mapsSave(mapsLoad().filter(x=>x.id!==id));showPane('mmods');});
  else if(a==='tog'){const l=modsLoad();const d=l.find(x=>x.id===id);d.on=!d.on;modsSave(l);renderMods();}
  else if(a==='rm')confirmBox('Mods','Remove mod?','Its maps leave your library.','Remove',()=>{modsSave(modsLoad().filter(x=>x.id!==id));showPane('mmods');});});}
XRENDER.medit=renderEditor;XRENDER.mmods=renderMods;
__dbg.ed=()=>({...ED,fen:edFen(),err:mapCheck(edFen())});__dbg.mapCheck=mapCheck;__dbg.importText=importText;__dbg.allMaps=allMaps;__dbg.mapGame=()=>MAPGAME;

// ===================== M23: PHOTO MODE =====================
const PCSS=`body.photo>*:not(canvas):not(#photo):not(#phflash):not(#phframe){visibility:hidden!important}body.photo canvas{cursor:crosshair}
#photo{position:fixed;right:2vh;top:2vh;bottom:2vh;width:34vh;z-index:9000;background:rgba(8,10,12,.84);border:1px solid rgba(232,194,106,.35);backdrop-filter:blur(6px);display:none;flex-direction:column;font-size:1.4vh;color:#e8e2d0;overflow:auto;padding:1.6vh}
body.photo #photo{display:flex}#photo.min{display:none!important}
#photo h2{margin:0 0 .4vh;font-size:2.2vh;letter-spacing:.3em}#photo h3{margin:1.4vh 0 .6vh;font-size:1.15vh;letter-spacing:.25em;opacity:.6;font-weight:500}
#photo .pr{display:grid;grid-template-columns:10vh 1fr 4vh;align-items:center;gap:.8vh;margin:.35vh 0}#photo input[type=range]{width:100%;accent-color:#e8c26a}
#photo .chips{display:flex;flex-wrap:wrap;gap:.5vh}#photo .chips button{background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.18);color:#ddd;padding:.5vh .8vh;font:inherit;font-size:1.15vh;letter-spacing:.1em;cursor:pointer}#photo .chips button.on{border-color:#e8c26a;color:#ffe7a8;background:rgba(232,194,106,.18)}
#photo .keys{opacity:.55;font-size:1.1vh;line-height:1.6;margin-top:1vh}#photo .go{margin-top:1.2vh;display:flex;gap:.8vh}
#phflash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:9500;transition:opacity .35s}
#phframe{position:fixed;inset:0;pointer-events:none;z-index:8900;display:none}body.photo #phframe{display:block}#phframe i{position:absolute;background:rgba(0,0,0,.92)}
#phframe .g{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.18) 1px,transparent 1px);background-size:33.333% 33.333%;display:none}#phframe.grid .g{display:block}
#phhint{position:fixed;left:50%;bottom:3vh;transform:translateX(-50%);z-index:9001;color:#fff;font-size:1.3vh;letter-spacing:.2em;background:rgba(0,0,0,.6);padding:.8vh 1.6vh;display:none}body.photo #phhint{display:block}`;
{const st=document.createElement('style');st.textContent=PCSS;document.head.appendChild(st);}
const PH_FILTERS=[['none','Natural'],['noir','Noir'],['sepia','Sepia'],['warm','Golden hour'],['cold','Arctic'],['vintage','Vintage'],['teal','Blockbuster'],['nvg','Night vision'],['bleach','Bleach bypass'],['toy','Toy soldier']];
const PH_FRAMES=[['full','Full'],['239','2.39:1'],['169','16:9'],['1','1:1'],['45','4:5']];
const phPass=new ShaderPass({uniforms:{tDiffuse:{value:null},mode:{value:0},expo:{value:0},con:{value:1},sat:{value:1},vig:{value:.25},grain:{value:0},ca:{value:0},time:{value:0},res:{value:new THREE.Vector2(1,1)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float mode,expo,con,sat,vig,grain,ca,time;uniform vec2 res;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 q=vUv-.5;vec2 o=q*ca*.012;vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
 c*=exp2(expo);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;l=dot(c,vec3(.2126,.7152,.0722));int m=int(mode+.5);
 if(m==1){c=vec3(smoothstep(.04,.96,l));}
 else if(m==2){c=vec3(dot(c,vec3(.393,.769,.189)),dot(c,vec3(.349,.686,.168)),dot(c,vec3(.272,.534,.131)));}
 else if(m==3){c*=vec3(1.12,1.,.8);c=mix(c,c*c*(3.-2.*c),.35);}
 else if(m==4){c=mix(c,vec3(l)*vec3(.78,.92,1.15),.45);}
 else if(m==5){c=mix(c,vec3(l),.35)*vec3(1.08,1.,.82)+vec3(.06,.04,.02);c=(c-.5)*.85+.5;}
 else if(m==6){vec3 sh=vec3(.0,.33,.42),hi=vec3(1.,.62,.3);c=mix(c,mix(sh,hi,smoothstep(.1,.85,l))*l*1.9,.38);}
 else if(m==7){float L=pow(l,.7)*1.6;float sc=.88+.12*sin(vUv.y*res.y*1.4);c=vec3(.25,1.,.35)*L*sc;}
 else if(m==8){c=mix(c,vec3(l),.55);c=(c-.5)*1.35+.5;}
 else if(m==9){c=mix(c,c*1.25,.6);c=floor(c*7.)/7.;}
 c*=1.-dot(q,q)*vig*2.2;c+=(h(vUv*res+fract(time*7.13))-.5)*grain*(.5+l);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`});
phPass.tag='photo';phPass.enabled=false;
let phBokeh=null;
const PH={on:false,pos:new THREE.Vector3(),yaw:0,pitch:0,roll:0,fov:50,keys:{},saved:null,filter:'none',frame:'full',dof:true,focus:10,aperture:2.5,blur:1,expo:0,con:1,sat:1,vig:.25,grain:0,ca:0,scale:1,mark:true,grid:false,speed:1,shots:0,last:null,drag:null};
['photo','phflash','phframe','phhint'].forEach(id=>{const d=document.createElement('div');d.id=id;document.body.appendChild(d);});
$('phframe').innerHTML='<i></i><i></i><i></i><i></i><div class="g"></div>';$('phhint').textContent='H  HIDE PANEL  ·  ENTER  CAPTURE  ·  ESC  EXIT';
function phEnsure(){if(phBokeh)return;phBokeh=new BokehPass(scene,camera,{focus:10,aperture:.0025,maxblur:.01});phBokeh.tag='bokeh';phBokeh.enabled=false;
 const P=composer.passes,gi=P.indexOf(grade);composer.insertPass(phBokeh,gi<0?P.length-1:gi);const oi=P.findIndex(p=>p.tag==='output');composer.insertPass(phPass,oi<0?P.length:oi);}
function phSync(){const U=phPass.uniforms;U.mode.value=PH_FILTERS.findIndex(f=>f[0]===PH.filter);U.expo.value=PH.expo;U.con.value=PH.con;U.sat.value=PH.sat;U.vig.value=PH.vig;U.grain.value=PH.grain;U.ca.value=PH.ca;
 const s=renderer.getDrawingBufferSize(new THREE.Vector2());U.res.value.copy(s);
 if(phBokeh){phBokeh.enabled=PH.on&&PH.dof;const u=phBokeh.uniforms;u.focus.value=PH.focus;u.aperture.value=PH.aperture*.001;u.maxblur.value=PH.blur*.01;}
 const F=$('phframe');F.classList.toggle('grid',PH.grid);const [t,b,l,r]=F.querySelectorAll('i'),R=phRect(innerWidth,innerHeight);
 Object.assign(t.style,{left:0,right:0,top:0,height:R.y+'px'});Object.assign(b.style,{left:0,right:0,bottom:0,height:(innerHeight-R.y-R.h)+'px'});Object.assign(l.style,{left:0,top:0,bottom:0,width:R.x+'px'});Object.assign(r.style,{right:0,top:0,bottom:0,width:(innerWidth-R.x-R.w)+'px'});
 const g=F.querySelector('.g');Object.assign(g.style,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px',right:'auto',bottom:'auto'});}
function phRect(W,H){const ar={full:W/H,'239':2.39,'169':16/9,'1':1,'45':.8}[PH.frame];let w=W,h=W/ar;if(h>H){h=H;w=H*ar;}return {x:Math.round((W-w)/2),y:Math.round((H-h)/2),w:Math.round(w),h:Math.round(h)};}
function phApplyCam(){const e=new THREE.Euler(PH.pitch,PH.yaw,PH.roll,'YXZ');camera.position.copy(PH.pos);camera.quaternion.setFromEuler(e);if(camera.fov!==PH.fov){camera.fov=PH.fov;camera.updateProjectionMatrix();}camera.updateMatrixWorld();}
{const _r=composer.render.bind(composer);composer.render=function(d){if(PH.on){phStep();phApplyCam();phPass.uniforms.time.value=performance.now()/1000;}_r(d);};}
let phT=performance.now();
function phStep(){const n=performance.now(),dt=Math.min(.25,(n-phT)/1000);phT=n;const k=PH.keys,sp=(k.shift?14:4.5)*PH.speed*dt;if(!sp)return;
 const f=new THREE.Vector3(-Math.sin(PH.yaw)*Math.cos(PH.pitch),Math.sin(PH.pitch),-Math.cos(PH.yaw)*Math.cos(PH.pitch)),r=new THREE.Vector3(Math.cos(PH.yaw),0,-Math.sin(PH.yaw));
 if(k.w)PH.pos.addScaledVector(f,sp);if(k.s)PH.pos.addScaledVector(f,-sp);if(k.d)PH.pos.addScaledVector(r,sp);if(k.a)PH.pos.addScaledVector(r,-sp);if(k.e)PH.pos.y+=sp;if(k.q)PH.pos.y-=sp;
 PH.pos.clampLength(0,80);PH.pos.y=Math.max(-2,PH.pos.y);if(k.z)PH.roll+=dt*.6;if(k.x)PH.roll-=dt*.6;}
function photoEnter(){if(PH.on)return;phEnsure();if(menuLive())hideMenu();PH.on=true;phT=performance.now();
 PH.saved={pos:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov,ctl:controls.enabled,ar:controls.autoRotate,tgt:controls.target.clone(),bars:grade.uniforms.bars.value,grain:grade.uniforms.grain.value};
 controls.enabled=false;controls.autoRotate=false;grade.uniforms.bars.value=0;grade.uniforms.grain.value=0;
 PH.pos.copy(camera.position);const e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');PH.pitch=e.x;PH.yaw=e.y;PH.roll=0;PH.fov=camera.fov;PH.focus=camera.position.distanceTo(controls.target);
 phPass.enabled=true;document.body.classList.add('photo');$('photo').classList.remove('min');renderPhoto();phSync();UIS&&UIS('ok');}
function photoExit(){if(!PH.on)return;PH.on=false;PH.keys={};const s=PH.saved;camera.position.copy(s.pos);camera.quaternion.copy(s.q);camera.fov=s.fov;camera.updateProjectionMatrix();controls.target.copy(s.tgt);controls.enabled=s.ctl;controls.autoRotate=s.ar;controls.update();
 grade.uniforms.bars.value=s.bars;grade.uniforms.grain.value=s.grain;phPass.enabled=false;if(phBokeh)phBokeh.enabled=false;document.body.classList.remove('photo');if(!started)showMenu();}
function renderPhoto(){const P=$('photo');const sl=(k,lab,min,max,st)=>`<div class="pr"><span>${lab}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${st}" value="${PH[k]}"><b data-v="${k}">${(+PH[k]).toFixed(st<1?2:0)}</b></div>`;
 const chips=(k,list)=>`<div class="chips" data-c="${k}">${list.map(([v,n])=>`<button data-v="${v}" class="${String(PH[k])===v?'on':''}">${n}</button>`).join('')}</div>`;
 P.innerHTML=`<h2>PHOTO MODE</h2><div class="xdim">Free camera · the match waits while you shoot</div>
 <h3>FILTER</h3>${chips('filter',PH_FILTERS)}
 <h3>LOOK</h3>${sl('expo','Exposure',-2,2,.05)}${sl('con','Contrast',.5,1.6,.01)}${sl('sat','Saturation',0,2,.01)}${sl('vig','Vignette',0,1,.01)}${sl('grain','Film grain',0,.2,.005)}${sl('ca','Lens fringe',0,1,.01)}
 <h3>DEPTH OF FIELD <label style="float:right;letter-spacing:0;opacity:1"><input type="checkbox" id="phdof"${PH.dof?' checked':''}> on</label></h3>${sl('focus','Focus dist.',1,60,.1)}${sl('aperture','Aperture',.2,12,.1)}${sl('blur','Max blur',.1,3,.05)}
 <div class="xdim">Click anything in the scene to focus on it.</div>
 <h3>CAMERA</h3>${sl('fov','Field of view',12,100,1)}${sl('roll','Roll',-0.6,0.6,.01)}${sl('speed','Fly speed',.2,3,.1)}
 <h3>FRAME</h3>${chips('frame',PH_FRAMES)}<div class="pr" style="grid-template-columns:1fr 1fr"><label><input type="checkbox" id="phgrid"${PH.grid?' checked':''}> Thirds grid</label><label><input type="checkbox" id="phmark"${PH.mark?' checked':''}> Watermark</label></div>
 <h3>EXPORT</h3>${chips('scale',[['1','1×'],['2','2× super-res']])}
 <div class="go"><button class="xbtn" id="phshot">◉ Capture</button><button class="xbtn" id="phreset">Reset</button><button class="xbtn" id="phexit">Exit</button></div><div class="xdim" id="phmsg" style="margin-top:.8vh">${PH.last?escH(PH.last):''}</div>
 <div class="keys">Drag: look around · WASD: fly · Q/E: down/up · Shift: fast · Z/X: roll · Wheel: zoom (FOV)<br>H: hide panel · Enter: capture · Esc: exit</div>`;
 P.querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>{PH[r.dataset.k]=+r.value;P.querySelector(`[data-v="${r.dataset.k}"]`).textContent=(+r.value).toFixed(+r.step<1?2:0);phSync();});
 P.querySelectorAll('.chips').forEach(c=>c.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const k=c.dataset.c;PH[k]=k==='scale'?+b.dataset.v:b.dataset.v;c.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));phSync();});
 $('phdof').onchange=e=>{PH.dof=e.target.checked;phSync();};$('phgrid').onchange=e=>{PH.grid=e.target.checked;phSync();};$('phmark').onchange=e=>{PH.mark=e.target.checked;};
 $('phshot').onclick=e=>{e.stopPropagation();photoShot();};$('phexit').onclick=e=>{e.stopPropagation();photoExit();};
 $('phreset').onclick=e=>{e.stopPropagation();Object.assign(PH,{filter:'none',frame:'full',dof:true,aperture:2.5,blur:1,expo:0,con:1,sat:1,vig:.25,grain:0,ca:0,roll:0,fov:PH.saved.fov,scale:1,grid:false,speed:1});renderPhoto();phSync();};
 P.onmousedown=P.onclick=P.onwheel=P.onkeydown=e=>e.stopPropagation();}
const pad2=n=>String(n).padStart(2,'0');
function photoShot(){if(!PH.on)return null;const sc=PH.scale||1,W=innerWidth,H=innerHeight;
 const pr=Math.max(1,devicePixelRatio||1)*sc,re=Math.abs(pr-DPR())>.01;if(re){renderer.setPixelRatio(pr);composer.setPixelRatio?.(pr);composer.setSize(W,H);GFX.setSize&&GFX.setSize(W,H);}
 phSync();composer.render();const src=renderer.domElement,k=src.width/W,R=phRect(W,H);const c=document.createElement('canvas');c.width=Math.round(R.w*k);c.height=Math.round(R.h*k);const g=c.getContext('2d');
 g.drawImage(src,R.x*k,R.y*k,R.w*k,R.h*k,0,0,c.width,c.height);
 if(PH.mark){const s=Math.max(12,c.height*.022);g.font=`700 ${s}px sans-serif`;g.textAlign='right';g.fillStyle='rgba(0,0,0,.45)';g.fillText('US vs IRAN · VOXEL CHESS',c.width-s*1.1+1,c.height-s*1.1+1);g.fillStyle='rgba(255,236,190,.85)';g.fillText('US vs IRAN · VOXEL CHESS',c.width-s*1.1,c.height-s*1.1);}
 if(re){renderer.setPixelRatio(DPR());composer.setPixelRatio?.(DPR());composer.setSize(W,H);GFX.setSize&&GFX.setSize(W,H);}
 const d=new Date(),name=`usir-photo-${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}.png`;const cc=phDeco(c),url=cc.toDataURL('image/png');
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 const f=$('phflash');f.style.transition='none';f.style.opacity=.85;requestAnimationFrame(()=>{f.style.transition='opacity .4s';f.style.opacity=0;});aud&&aud(A=>A.click&&A.click());
 PH.shots++;PH.last=`Saved ${name} (${cc.width}×${cc.height})`;const m=$('phmsg');if(m)m.textContent=PH.last;window.__phLast={name,w:cc.width,h:cc.height,len:url.length,cap:PH.capStyle||'none'};return window.__phLast;}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range'&&e.target.type!=='checkbox')return;
 if(!PH.on){if((e.key==='o'||e.key==='O')&&!menuLive()&&started){e.preventDefault();photoEnter();}return;}
 e.stopImmediatePropagation();e.preventDefault();const k=e.key.toLowerCase();
 if(k==='escape')photoExit();else if(k==='enter')photoShot();else if(k==='h')$('photo').classList.toggle('min');else{PH.keys[k]=true;if(e.shiftKey)PH.keys.shift=true;}},true);
addEventListener('keyup',e=>{if(!PH.on)return;e.stopImmediatePropagation();PH.keys[e.key.toLowerCase()]=false;if(!e.shiftKey)PH.keys.shift=false;},true);
{const cv=renderer.domElement;
 cv.addEventListener('pointerdown',e=>{if(!PH.on)return;e.stopImmediatePropagation();PH.drag={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture?.(e.pointerId);},true);
 cv.addEventListener('pointermove',e=>{if(!PH.on||!PH.drag)return;e.stopImmediatePropagation();const dx=e.clientX-PH.drag.x,dy=e.clientY-PH.drag.y;PH.drag.x=e.clientX;PH.drag.y=e.clientY;PH.drag.m+=Math.abs(dx)+Math.abs(dy);
  const s=.0035*PH.fov/50;PH.yaw-=dx*s;PH.pitch=Math.max(-1.5,Math.min(1.5,PH.pitch-dy*s));},true);
 cv.addEventListener('pointerup',e=>{if(!PH.on||!PH.drag)return;e.stopImmediatePropagation();const m=PH.drag.m;PH.drag=null;if(m<4)phFocusAt(e.clientX,e.clientY);},true);
 for(const t of ['click','mousedown','mouseup','dblclick'])cv.addEventListener(t,e=>{if(PH.on)e.stopImmediatePropagation();},true);
 cv.addEventListener('wheel',e=>{if(!PH.on)return;e.stopImmediatePropagation();e.preventDefault();PH.fov=Math.max(12,Math.min(100,PH.fov*(e.deltaY>0?1.06:1/1.06)));const r=$('photo').querySelector('[data-k=fov]');if(r){r.value=PH.fov;$('photo').querySelector('[data-v=fov]').textContent=Math.round(PH.fov);}},{capture:true,passive:false});}
const phRay=new THREE.Raycaster();
function phFocusAt(x,y){phApplyCam();phRay.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),camera);const hit=phRay.intersectObjects(scene.children,true).find(h=>h.object.visible&&!h.object.isPoints&&!h.object.isSprite);
 if(!hit)return null;PH.focus=+hit.distance.toFixed(2);const r=$('photo').querySelector('[data-k=focus]');if(r){r.value=PH.focus;$('photo').querySelector('[data-v=focus]').textContent=PH.focus.toFixed(2);}phSync();return PH.focus;}
addEventListener('resize',()=>PH.on&&phSync());
addExtra({id:'__photo',kicker:'CAPTURE',title:'Photo Mode',desc:'Freeze the battlefield and fly a free camera. Filters, depth of field, framing and high-resolution screenshot export. Press O in a match.'});
{const b=document.querySelector('#xgrid [data-x="__photo"]');const nb=b.cloneNode(true);b.replaceWith(nb);nb.addEventListener('click',e=>{e.stopPropagation();UIS('ok');photoEnter();});}
__dbg.photo={enter:photoEnter,exit:photoExit,shot:photoShot,st:()=>({on:PH.on,filter:PH.filter,focus:PH.focus,fov:PH.fov,pos:PH.pos.toArray(),dof:!!(phBokeh&&phBokeh.enabled),pass:phPass.enabled,shots:PH.shots}),set:o=>{Object.assign(PH,o);renderPhoto();phSync();},focusAt:phFocusAt};

// ---------- M24 · dynamic adaptive soundtrack: a live music director that layers the score from the state of the match ----------
OPT.push(['AUDIO','adapt','Adaptive music',[[true,'On'],[false,'Off']],'The score follows the match: layers build with tension, harmony darkens when you are losing, drums join duels, and the music softens in photo mode. Off plays a steady score.']);
if(SET.adapt===undefined)SET.adapt=true;
const MD={capT:-1e9,lastMood:0,aud:null,lastSet:null,log:[]};
const MVAL={p:1,n:3,b:3,r:5,q:9,k:0};
function mdState(){// pure read of the match -> {theme,I,mood,phase,duck}
 const cut=!!document.getElementById('cut')?.classList.contains('on'),bat=batEl.classList.contains('on'),duck=!!(typeof PH!=='undefined'&&PH.on);
 if(MODE!=='duel'){return{theme:cut?'brief':'game',I:Math.min(1,.3+(G4chk()?.5:0)),mood:0,phase:'team',duck};}
 let w=0,b=0,n=0;for(const row of G.board())for(const p of row)if(p){n++;if(p.type!=='k'){if(p.color==='w')w+=MVAL[p.type];else b+=MVAL[p.type];}}
 const me=NET==='hot'?G.turn():you,diff=(me==='w'?w-b:b-w),mv=G.history().length;
 const phase=n<=12?'endgame':mv<16?'opening':'middlegame';
 const since=(performance.now()-MD.capT)/1000,capB=since<12?.35*(1-since/12):0;
 let I=.15+Math.min(.25,mv/160)+Math.min(.25,Math.abs(diff)/24)+capB+(phase==='endgame'?.12:0);
 if(G.inCheck())I=Math.max(I,.86);if(bat)I=1;if(cut)I=.18;
 return{theme:cut?'brief':bat?'battle':phase==='endgame'?'endgame':'game',I:Math.min(1,I),mood:Math.max(-1,Math.min(1,diff/8)),phase,duck};}
function musOwn(){if(typeof MD==='undefined'||!MD)return false;return !!(MD.aud||(started&&!over&&!$('menu').classList.contains('live')&&SET.adapt!==false&&AUD));}
function G4chk(){try{return [0,1,2,3].some(k=>F4.inCheck(B4,k));}catch{return false;}}
function mdTick(){if(!AUD||MD.aud)return;const A=AUD.music;A.adapt({adaptive:SET.adapt!==false});
 const live=$('menu').classList.contains('live');if(started&&over&&!live){const v=/VICTORY|COMPLETE/i.test(window.__endSub||'')?'win':'lose';SCO.step(MSM,{over:v});window.__mstate=MSM.st;}
 if(!over&&(MSM.st==='victory'||MSM.st==='defeat'))Object.assign(MSM,SCO.create());
 if(live||!started||over){A.adapt({duck:false});return;}
 const s=mdState();if(SET.adapt===false){A.adapt({duck:s.duck});if(A.cur!=='game')A.set('game');return;}
 {const ck=(()=>{try{return MODE==='duel'?G.inCheck():G4chk();}catch(e){return false;}})();const o=SCO.step(MSM,{...s,check:ck});window.__mstate=o.state;
  if(s.theme!=='brief'&&s.theme!=='battle'&&o.theme)s.theme=o.theme;s.I=o.I;if(o.sting&&!s.duck&&SET.adapt!==false)A.stinger(o.sting);}
 if(A.cur!==s.theme){A.set(s.theme);MD.log.push(s.theme);}
 {const dm=Math.abs(s.mood-(MD.lastMood||0));MD.mom=(MD.mom||0)*.93+dm;s.I=Math.min(1,s.I+Math.min(.3,MD.mom*.9));window.__mmom=+MD.mom.toFixed(3);}// 11.0: the score swells after a big material swing, then settles
 A.adapt({I:s.I,mood:s.mood,phase:s.phase,duck:s.duck});
 if(Math.sign(Math.round(s.mood*2))!==Math.sign(Math.round(MD.lastMood*2))&&s.mood>.45&&!s.duck)A.stinger('swing');MD.lastMood=s.mood;}
const MSM=SCO.create();setInterval(mdTick,400);
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am(o,byPlayer);if(r!==false&&lastMv&&lastMv.captured){MD.capT=performance.now();if(AUD&&SET.adapt!==false&&SET.speed!==3)AUD.music.stinger('capture');}return r;};}
// Soundtrack screen: live readout of the director plus an audition desk for every state
const SND_PRE=[['calm','Calm','game',.12,0],['tense','Tense','game',.55,0],['crisis','Crisis · check','game',.92,-.2],['losing','Losing','game',.5,-.8],['winning','Winning','game',.5,.8],['endgame','Endgame','endgame',.6,0],['battle','Battle duel','battle',1,0],['brief','Briefing','brief',.2,0],['menu','Main menu','menu',.3,0]];
mkPane('msnd','Soundtrack','<div id="sndb"></div>','mext');
{const st=document.createElement('style');st.textContent=`#sndb .stems{display:grid;grid-template-columns:repeat(7,1fr);gap:1.2vh;height:14vh;align-items:end;margin:1vh 0}
#sndb .stem{display:flex;flex-direction:column;align-items:center;gap:.6vh;height:100%;justify-content:flex-end}#sndb .stem b{display:block;width:70%;background:linear-gradient(#e8c66a,#8a6a2a);border-radius:2px;transition:height .35s;min-height:2px}
#sndb .stem small{font-size:1.3vh;letter-spacing:.15em;opacity:.8}#sndb .meter{height:1vh;background:#ffffff18;border-radius:1vh;overflow:hidden}#sndb .meter i{display:block;height:100%;background:#e8c66a;transition:width .35s}
#sndb .mood i{background:linear-gradient(90deg,#7a2a2a,#888 50%,#2a6a7a)}#sndb .xrow{flex-wrap:wrap;gap:.8vh}#sndb .xbtn.on{background:#e8c66a;color:#111}`;document.head.appendChild(st);}
function renderSnd(){const el=$('sndb');if(!el)return;const A=AUD&&AUD.music,inf=A?A.info():null;
 if(!el.dataset.built){el.dataset.built=1;el.innerHTML=`<div class="xbox"><div class="xt">Now playing</div><div id="sndnow" style="font-size:2.4vh;margin:.6vh 0"></div>
  <div class="xrow" style="justify-content:space-between"><small>INTENSITY</small><small id="sndI"></small></div><div class="meter"><i id="sndIm"></i></div>
  <div class="xrow" style="justify-content:space-between;margin-top:1vh"><small>MOOD · LOSING ← → WINNING</small><small id="sndM"></small></div><div class="meter mood"><i id="sndMm"></i></div>
  <div class="stems" id="sndst">${['pad','bass','pulse','perc','lead','war','choir'].map(s=>`<div class="stem"><b data-s="${s}"></b><small>${s.toUpperCase()}</small></div>`).join('')}</div></div>
  <div class="xbox"><div class="xt">Audition</div><div class="xrow">${SND_PRE.map(p=>`<button class="b xbtn" data-sp="${p[0]}">${p[1]}</button>`).join('')}<button class="b xbtn" data-sp="off">Stop</button></div>
  <p style="opacity:.75;font-size:1.5vh;margin-top:1vh">Every note is synthesized live from original seeded patterns: no samples, no licensed music. In a match the director reads material balance, checks, captures, the game phase, duels and cutscenes, and moves between these states on the bar line.</p></div>`;
  el.querySelectorAll('[data-sp]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();startAudio();sndAudition(b.dataset.sp);}));}
 const st=inf||{cur:null,I:0,mood:0,bpm:0,stems:{}};$('sndnow').textContent=st.cur?`${({menu:'Main theme',game:'War table',endgame:'Last pieces',battle:'Duel',brief:'Briefing'})[st.cur]||st.cur} · ${st.bpm} BPM · bar ${st.bar}`:'Silence';
 $('sndI').textContent=Math.round(st.I*100)+'%';$('sndIm').style.width=st.I*100+'%';$('sndM').textContent=(st.mood>0?'+':'')+st.mood.toFixed(2);$('sndMm').style.width=(st.mood+1)*50+'%';
 el.querySelectorAll('[data-s]').forEach(b=>b.style.height=Math.max(2,(st.stems[b.dataset.s]||0)*100)+'%');
 el.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('on',MD.aud===b.dataset.sp));}
function sndAudition(k){if(!AUD)return;const A=AUD.music;if(k==='off'){MD.aud='off';A.set(null);renderSnd();return;}const p=SND_PRE.find(x=>x[0]===k);if(!p)return;MD.aud=k;A.adapt({adaptive:true,I:p[3],mood:p[4]});A.set(p[2]);renderSnd();}
XRENDER.msnd=()=>{renderSnd();clearInterval(MD.ui);MD.ui=setInterval(()=>{if($('msnd').classList.contains('on')||pane==='msnd')renderSnd();else{clearInterval(MD.ui);}},300);};
{const _sp2=showPane;showPane=function(id,q){_sp2(id,q);if(id!=='msnd'&&MD.aud){MD.aud=null;if(AUD)AUD.music.adapt({I:0,mood:0});syncMusic();}};}
addExtra({id:'msnd',kicker:'LISTEN',title:'Soundtrack',desc:'The adaptive score. Watch the layers react in a match, or audition every state from calm to crisis.'});
__dbg.mus={rms:()=>{if(!AUD)return -1;if(!MD.an){MD.an=AC.createAnalyser();MD.an.fftSize=2048;musBus.connect(MD.an);}const d=new Float32Array(2048);MD.an.getFloatTimeDomainData(d);let q=0;for(const x of d)q+=x*x;return Math.sqrt(q/d.length);},st:mdState,tick:mdTick,info:()=>AUD&&AUD.music.info(),aud:sndAudition,md:MD};

// ---------- M25 · accessibility: colour-blind palettes + correction filter, subtitles and sound captions, one-handed controls, high-contrast board ----------
OPT.push(['ACCESS','cb','Colour-blind mode',[['off','Off'],['protan','Protanopia'],['deutan','Deuteranopia'],['tritan','Tritanopia'],['mono','Monochrome']],'Swaps the board highlight colours for a palette you can tell apart and marks captures and checks with shapes as well as colour.']);
OPT.push(['ACCESS','cbf','Colour correction',[[0,'0'],[.5,'50'],[1,'100']],'A screen filter that shifts confusable colours into ones you can see (daltonization). Works with the colour-blind mode you picked.']);
OPT.push(['ACCESS','subs','Subtitles',[[true,'On'],[false,'Off']],'Shows commander speech as subtitles at the bottom of the screen, with the speaker\'s name.']);
OPT.push(['ACCESS','caps','Sound captions',[[true,'On'],[false,'Off']],'Describes important sounds in the subtitles, such as [EXPLOSION], [GUNFIRE] or [CHECK ALARM].']);
OPT.push(['ACCESS','subsz','Subtitle size',[['s','Small'],['m','Medium'],['l','Large'],['xl','Extra large']],'Text size for subtitles and captions.']);
OPT.push(['ACCESS','oneh','One-handed controls',[['off','Off'],['left','Left hand'],['right','Right hand']],'Play the whole match from one side of the keyboard. Left: WASD moves the cursor, Space or F selects, Q/E turns the camera, R cancels. Right: arrows or numpad move, Enter or Num 5 selects, [ / ] or Num 7/9 turn, Backspace cancels.']);
OPT.push(['ACCESS','hc','High-contrast board',[[false,'Off'],[true,'On']],'Pure light and dark squares, bolder highlights and stronger interface text.']);
TABS.push('ACCESS');
for(const [k,v] of Object.entries({cb:'off',cbf:0,subs:true,caps:true,subsz:'m',oneh:'off',hc:false}))if(SET[k]===undefined)SET[k]=v;
// palettes (Okabe-Ito based)
const HL_BASE={sel:0xffe27a,dot:0xf4f1e6,cap:0xff4a30,last:0xe8b048,chk:0xff1a10,hov:0xffffff,cur:0x5ad8ff,pre:0xd23c3c};
const HL_CB={mono:{sel:0xffffff,dot:0xe6e6e6,cap:0xffffff,last:0x8c8c8c,chk:0xffffff,hov:0xffffff,cur:0xcfcfcf,pre:0x5e5e5e},protan:{sel:0xf0e442,cap:0x0072b2,last:0xe69f00,chk:0xcc79a7,cur:0x56b4e9,pre:0x0072b2},deutan:{sel:0xf0e442,cap:0x0072b2,last:0xe69f00,chk:0xcc79a7,cur:0x56b4e9,pre:0x0072b2},
 tritan:{sel:0xffffff,cap:0xd55e00,last:0x009e73,chk:0xcc79a7,cur:0xe69f00,pre:0xd55e00}};
const ringGeo=new THREE.RingGeometry(.3,.4,4,1,Math.PI/4);ringGeo.rotateX(-Math.PI/2);const xGeo=(()=>{const g=new THREE.PlaneGeometry(.78,.1);g.rotateX(-Math.PI/2);return g;})();
function a11yHL(){const pal=Object.assign({},HL_BASE,HL_CB[SET.cb]||{});for(const k in HL_BASE)HM[k]&&HM[k].color.setHex(pal[k]);
 const hcb=SET.hc?1.6:1;HM.last.opacity=.3*hcb;HM.sel.opacity=Math.min(.9,.42*hcb);HM.cap.opacity=Math.min(.9,.42*hcb);HM.chk.opacity=Math.min(.95,.6*hcb);HM.dot.opacity=Math.min(.95,.6*hcb);}
{const _dh=drawHL;drawHL=function(...a){const r=_dh.apply(this,a);if(SET.cb!=='off'||SET.hc){const add=[];for(const m of HL.children){if(m.material===HM.cap){add.push([m.position,'x',HM.cap]);}else if(m.material===HM.chk)add.push([m.position,'ring',HM.chk]);}
 for(const [p,k,mat] of add){if(k==='ring'){const q=new THREE.Mesh(ringGeo,mat);q.position.copy(p).setY(p.y+.002);q.userData.a11y=1;HL.add(q);}else for(const rot of [Math.PI/4,-Math.PI/4]){const q=new THREE.Mesh(xGeo,mat);q.rotation.y=rot;q.position.copy(p).setY(p.y+.002);q.userData.a11y=1;HL.add(q);}}}return r;};}
// daltonize pass (simulate deficiency in LMS, redistribute the lost error into visible channels)
const cbPass=new ShaderPass({uniforms:{tDiffuse:{value:null},mode:{value:0},amt:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform int mode;uniform float amt;varying vec2 vUv;
 void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 rgb=c.rgb;
  mat3 toLMS=mat3(17.8824,3.45565,0.0299566,43.5161,27.1554,0.184309,4.11935,3.86714,1.46709);mat3 toRGB=mat3(0.0809444479,-0.0102485335,-0.000365296938,-0.130504409,0.0540193266,-0.00412161469,0.116721066,-0.113614708,0.693511405);
  vec3 L=toLMS*rgb;vec3 S=L;
  if(mode==1)S=vec3(2.02344*L.y-2.52581*L.z,L.y,L.z);else if(mode==2)S=vec3(L.x,0.494207*L.x+1.24827*L.z,L.z);else if(mode==3)S=vec3(L.x,L.y,-0.395913*L.x+0.801109*L.y);
  vec3 sim=toRGB*S;vec3 err=rgb-sim;vec3 sh=vec3(0.,err.r*.7+err.g,err.r*.7+err.b);
  gl_FragColor=vec4(mix(rgb,clamp(rgb+sh,0.,1.),amt),c.a);}`});
cbPass.tag='a11y';cbPass.enabled=false;{const P=composer.passes,oi=P.findIndex(p=>p.tag==='output');composer.insertPass(cbPass,oi<0?P.length:oi);}
// high-contrast board recolour (keeps the voxel relief, swaps the palette)
{const _bb=buildBoard;buildBoard=function(cross){const r=_bb(cross);if(SET.hc&&boardVox){const im=boardVox.im,n=cross?14:8,hn=n/2-.5,c=new THREE.Color();
 boardVox.list.forEach(([x,y,z],i)=>{const f=Math.round(x+hn),rr=Math.round(hn-z),light=(f+rr)%2==1;c.setHex(light?0xf2efe6:0x15171c).multiplyScalar(.96+((i*2654435761>>>0)%100)/2500);im.setColorAt(i,c);});
 im.instanceColor.needsUpdate=true;if(glowTiles)glowTiles.visible=false;}return r;};}
function a11yApply(){a11yHL();cbPass.enabled=SET.cb!=='off'&&SET.cbf>0;cbPass.uniforms.mode.value={protan:1,deutan:2,tritan:3}[SET.cb]||0;cbPass.uniforms.amt.value=SET.cbf;
 document.body.classList.toggle('hc',!!SET.hc);document.body.dataset.subsz=SET.subsz;subEl.style.display=SET.subs||SET.caps?'':'none';drawHL();}
{const _so=setOpt;setOpt=function(k,v){_so(k,v);if(['cb','cbf','subs','caps','subsz','hc','oneh'].includes(k)){if(k==='hc')applyTheme(TH.id,false);a11yApply();}};}
// subtitles + captions
const subEl=document.createElement('div');subEl.id='subs';document.body.appendChild(subEl);
{const st=document.createElement('style');st.textContent=`#subs{position:fixed;left:50%;bottom:12vh;transform:translateX(-50%);z-index:58;display:flex;flex-direction:column;align-items:center;gap:.6vh;pointer-events:none;max-width:70vw}
#subs .sl{background:rgba(0,0,0,.78);color:#fff;padding:.5vh 1.2vh;border-radius:.4vh;font-size:2.2vh;line-height:1.35;text-align:center;letter-spacing:.02em;text-transform:none;transition:opacity .4s;font-family:inherit}
#subs .sl b{margin-right:.7vh;letter-spacing:.08em}#subs .sl.cap{font-style:italic;color:#ddd}#subs .sl.out{opacity:0}
body[data-subsz=s] #subs .sl{font-size:1.7vh}body[data-subsz=l] #subs .sl{font-size:3vh}body[data-subsz=xl] #subs .sl{font-size:3.8vh}
body.hc .mpanel,body.hc .srow,body.hc #hud{color:#fff!important}body.hc .slab,body.hc .pnote,body.hc #sethelp{color:#fff!important;opacity:1!important}body.hc .b{border-color:#fff!important}
body.hc #subs .sl{background:#000;border:1px solid #fff}`;document.head.appendChild(st);}
const SUB={log:[],max:3};
function subPush(html,cls,ms){const d=document.createElement('div');d.className='sl'+(cls?' '+cls:'');d.innerHTML=html;subEl.appendChild(d);while(subEl.children.length>SUB.max)subEl.firstChild.remove();
 setTimeout(()=>d.classList.add('out'),ms);setTimeout(()=>d.remove(),ms+450);}
function subSay(f,txt){if(!SET.subs||!txt)return;SUB.log.push({f,txt});if(SUB.log.length>200)SUB.log.shift();subPush(`<b style="color:${FCOL[f]||'#e8c66a'}">${escH(FN[f]||f)}:</b>${escH(txt)}`,'',Math.min(7000,2200+txt.length*60));}
const CAPN={boom:'EXPLOSION',shot:'GUNFIRE',capture:'IMPACT',check:'CHECK ALARM',baton:'BATON STRIKE',chair:'CHAIR SCRAPES',win:'VICTORY FANFARE',loss:'SOMBRE HORN'};
let capLast={};function subCap(k){if(!SET.caps||!CAPN[k]||!started)return;const t=performance.now();if(t-(capLast[k]||0)<2400)return;capLast[k]=t;SUB.log.push({cap:k});subPush('['+CAPN[k]+']','cap',2200);}
{const _sb=sfxBoom;sfxBoom=function(b){subCap('boom');return _sb(b);};const _ss=sfxShot;sfxShot=function(){subCap('shot');return _ss();};}
function a11yWrapS(){if(!AUD||AUD.S.__a11y)return;AUD.S.__a11y=1;for(const k of ['capture','check','baton','chair'])if(AUD.S[k]){const o=AUD.S[k];AUD.S[k]=function(...a){subCap(k);return o.apply(this,a);};}
 const st=AUD.S.sting;if(st)AUD.S.sting=function(k,...a){subCap(k==='win'?'win':'loss');return st.call(this,k,...a);};}
setInterval(a11yWrapS,500);
// one-handed controls
const ONE={left:{up:['w'],down:['s'],left:['a'],right:['d'],sel:[' ','f'],cl:['q'],cr:['e'],cancel:['r']},right:{up:['ArrowUp','Numpad8'],down:['ArrowDown','Numpad2'],left:['ArrowLeft','Numpad4'],right:['ArrowRight','Numpad6'],sel:['Enter','Numpad5','Numpad0'],cl:['[','Numpad7'],cr:[']','Numpad9'],cancel:['Backspace','NumpadDecimal']}};
function oneKey(e){const m=ONE[SET.oneh];if(!m||!started||menuLive()||(typeof PH!=='undefined'&&PH.on)||CUT||BAT)return false;const k=e.key.length===1?e.key.toLowerCase():e.key,c=e.code;const is=a=>a.includes(k)||a.includes(c);
 let act=null;for(const a in m)if(is(m[a])){act=a;break;}if(!act)return false;e.preventDefault();e.stopImmediatePropagation();
 if(act==='up')curStep(0,-1);else if(act==='down')curStep(0,1);else if(act==='left')curStep(-1,0);else if(act==='right')curStep(1,0);else if(act==='sel')curPress();
 else if(act==='cl'||act==='cr')camOrbit(act==='cl'?-1:1,0,.12);else if(act==='cancel'){sel=null;hover=null;drawHL();}ONE.last=act;return true;}
a11yApply();
__dbg.a11y={apply:a11yApply,hl:()=>Object.fromEntries(Object.keys(HL_BASE).map(k=>[k,HM[k]?.color.getHex()])),marks:()=>HL.children.filter(m=>m.userData.a11y).length,cb:()=>({on:cbPass.enabled,mode:cbPass.uniforms.mode.value,amt:cbPass.uniforms.amt.value}),
 subs:()=>SUB.log.slice(),subEls:()=>[...subEl.children].map(d=>d.textContent),say:subSay,cap:subCap,cur:()=>gpCur,sel:()=>sel,one:()=>ONE.last,
 board:()=>{if(!boardVox)return null;const c=new THREE.Color(),o=[];for(let i=0;i<boardVox.list.length;i+=Math.max(1,boardVox.list.length/40|0)){boardVox.im.getColorAt(i,c);o.push(c.getHex());}return o;}};

// ---------- M26 · achievements (59) + career stats page ----------
const AS=ACH.load();let achT0=0;const achSave=()=>ACH.save(AS);
const ACH_ICO={career:'M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5',combat:'M5 19 19 5M14 5h5v5M5 14l5 5M3 21l3-3',mastery:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',modes:'M4 6h16v12H4zM9 6v12M15 6v12',battle:'M12 3 4 7v5c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7z',explore:'M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',create:'M4 8h4l2-3h4l2 3h4v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',secret:'M12 17h.01M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14'};
const achSvg=c=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ACH_ICO[c]}"/></svg>`;
const achTo=document.createElement('div');achTo.id='achto';document.body.appendChild(achTo);
let achQ=[];function achToast(a){achQ.push(a);if(achQ.length===1)achNext();}
function achNext(){const a=achQ[0];if(!a)return;const e=document.createElement('div');e.className='acht c-'+a.cat;e.innerHTML=`<i>${achSvg(a.cat)}</i><span><small>ACHIEVEMENT UNLOCKED · ${a.pts} PTS</small><b>${a.name}</b><em>${a.desc}</em></span>`;achTo.appendChild(e);
 try{UIS('confirm');}catch(x){}requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{e.remove();achQ.shift();achNext();},450);},window.__achFast?300:3600);}
function achFresh(fr){if(!fr||!fr.length)return fr;achSave();fr.forEach(achToast);const x=$('endxp');if(x&&!x.querySelector('.achun')&&over){const d=document.createElement('div');d.className='achun';d.innerHTML=fr.map(a=>`<span><small>ACHIEVEMENT</small>${a.name}</span>`).join('');x.appendChild(d);}
 if(pane==='mach')renderAch();return fr;}
function achEv(k,v=1,set){if(RPL&&k!=='replays')return;if(set)ACH.put(AS,set,v);else ACH.add(AS,k,v);achSave();return achFresh(ACH.check(AS));}
window.__achEv=achEv;
// match start + per-move events
{const _ng=newGame;newGame=function(...a){achT0=Date.now();return _ng.apply(this,a);};const _nt=newTeam;newTeam=function(...a){achT0=Date.now();return _nt.apply(this,a);};}
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am(o,byPlayer);try{if(r!==false&&lastMv&&!RPL&&!pzOn()&&lastMv.color===you&&(byPlayer||NET==='hot')){if(!achT0)achT0=Date.now();const m=lastMv,f=m.flags||'';
 ACH.add(AS,'moves');if(m.captured)ACH.add(AS,'caps');if(m.san&&/[+#]/.test(m.san))ACH.add(AS,'checks');if(m.promotion){ACH.add(AS,'promos');if(m.promotion!=='q')ACH.add(AS,'under');}
 if(/[kq]/.test(f))ACH.add(AS,'castles');if(f.includes('e'))ACH.add(AS,'ep');
 if(G.board().flat().filter(p=>p&&p.type==='q'&&p.color===you).length>=2)AS.c.twoQ=1;achSave();achFresh(ACH.check(AS));}}catch(e){}return r;};}
function pzOn(){try{return typeof PZ!=='undefined'&&!!PZ;}catch(e){return false;}}
// end of match: feed the career record
{const _pa=pgAward;pgAward=function(sub){_pa(sub);try{if(RPL||!started)return;const S=String(sub||'');const result=/DRAW|STALEMATE/.test(S)?'draw':/DEFEAT|FAILED|WEST & EAST WIN/.test(S)?'loss':/VICTORY|WIN/.test(S)?'win':'draw';
 const team=MODE==='team',mode=NET==='hot'||NET==='hot4'?'hot':NET==='p2p'||NET==='srv'||NET==='spec'?'net':pgOp?'campaign':MAPGAME?'map':'ai';let moves=0,caps=0,lost=0,lostQ=false,mate=false;
 if(team){moves=moves4.length/4|0;caps=moves4.filter(m=>m.cap&&m.s%2===0).length;lost=moves4.filter(m=>m.cap&&m.s%2===1).length;}
 else{const h=G.history({verbose:true});moves=Math.ceil(h.filter(m=>m.color===you).length);caps=h.filter(m=>m.captured&&m.color===you).length;lost=h.filter(m=>m.captured&&m.color!==you).length;lostQ=h.some(m=>m.captured==='q'&&m.color!==you);mate=G.isCheckmate();}
 if(NET==='hot'&&result!=='draw'){}
 const lv=PG.levelOf(PG.load().xp).lvl;AS.c.level=Math.max(ACH.n(AS,'level'),lv);AS.c.ops=Math.max(ACH.n(AS,'ops'),cpDone().length);if(MAPGAME)ACH.add(AS,'maps');
 const fr=ACH.game(AS,{result,mode,team,diff:pgDiff(),moves,caps,lost,lostQ,mate,theme:TH.id,fac:team?fac4&&fac4[0]:fac[you],hour:new Date().getHours(),ms:achT0?Date.now()-achT0:0});achT0=0;achSave();achFresh(fr);}catch(e){console.warn('ach',e);}};}
// everything else
{const _bf=batFinish;batFinish=function(){_bf();const b=window.__batLast;if(b){ACH.add(AS,'battles');if(b.humWon)ACH.add(AS,'batWins');if(b.humWon&&b.upset)ACH.add(AS,'upsets');achEv('_',0);}};}
{const _pw=powApply;powApply=function(c,sqs){const r=_pw(c,sqs);if(r&&c===you){ACH.add(AS,'powers');ACH.put(AS,'pows',powOf(c).k);achEv('_',0);}return r;};}
{const _ph=photoShot;photoShot=function(...a){const r=_ph.apply(this,a);if(r)achEv('photos');return r;};}
{const _cp=cutPlay;cutPlay=function(op,beats,kind,done){const r=_cp(op,beats,kind,done);if(r!==false)achEv('cuts');return r;};}
{const _pz=pzEnd;pzEnd=function(line,sub){if(sub!=='PUZZLE FAILED')achEv('puzzles');return _pz(line,sub);};}
{const _it=importText;importText=function(t){const r=_it(t);achEv('imports');return r;};}
{const _rs=rpStart;rpStart=function(id,m){const r=_rs(id,m);if(r!==false)achEv('replays');return r;};}
{const _sa=sndAudition;sndAudition=function(...a){achEv('audition');return _sa.apply(this,a);};}
{const _so=setOpt;setOpt=function(k,v){_so(k,v);if(['cb','cbf','subsz','oneh','hc'].includes(k)&&v&&v!=='off'&&v!=='m'||((k==='subs'||k==='caps')&&v===false))achEv(k,k,'a11y');};}
{const _sm=srvMsg;srvMsg=function(m){_sm(m);if(m&&m.t==='clan'&&m.clan)achEv('clan',1);};}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#edsave'))setTimeout(()=>achEv('mapsSaved'),0);},true);
// ---- panes
mkPane('mach','Achievements','<div id="achb"></div>','mext');mkPane('mstat','Service Record','<div id="stb"></div>','mext');
let achCat='all';
function renderAch(){const B=$('achb');if(!B)return;const s=ACH.summary(AS),pct=Math.round(s.unlocked/s.total*100);
 const cats=[['all','All'],...ACH.CATS];
 let h=`<div class="achhd"><div class="achring" style="--p:${pct}"><b>${pct}%</b></div><div class="achsum"><b>${s.unlocked} / ${s.total}</b><small>ACHIEVEMENTS UNLOCKED</small><div class="achbar"><i style="width:${pct}%"></i></div><span>${s.pts} / ${s.totalPts} PTS</span></div><div class="achrec">`+
  ACH.ACH.filter(a=>AS.u[a.id]).sort((a,b)=>AS.u[b.id]-AS.u[a.id]).slice(0,3).map(a=>`<span class="c-${a.cat}"><i>${achSvg(a.cat)}</i>${a.name}</span>`).join('')+`</div></div><div class="achcats">`+
  cats.map(([k,l])=>{const L=ACH.ACH.filter(a=>k==='all'||a.cat===k);return `<button class="b achc${achCat===k?' cur':''}" data-ac="${k}">${l}<em>${L.filter(a=>AS.u[a.id]).length}/${L.length}</em></button>`;}).join('')+`</div><div class="achgrid">`;
 for(const a of ACH.ACH.filter(a=>achCat==='all'||a.cat===achCat)){const p=ACH.prog(AS,a),hid=a.hidden&&!p.done;
  h+=`<div class="ach c-${a.cat}${p.done?' done':''}${hid?' hid':''}" data-id="${a.id}"><i>${achSvg(hid?'secret':a.cat)}</i><div><b>${hid?'Classified':a.name}</b><small>${hid?'A secret achievement. Keep playing to reveal it.':a.desc}</small>`+
   (p.done?`<em>UNLOCKED ${new Date(AS.u[a.id]).toLocaleDateString()}</em>`:hid?'':`<div class="achp"><s style="width:${p.pct}%"></s></div><em>${a.goal>1?p.v.toLocaleString()+' / '+a.goal.toLocaleString():'LOCKED'}</em>`)+`</div><u>${a.pts}</u></div>`;}
 B.innerHTML=h+'</div>';B.querySelectorAll('[data-ac]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();achCat=b.dataset.ac;UIS('tab');renderAch();navFocus&&navFocus(B.querySelector(`[data-ac="${achCat}"]`));}));
 $('machn').textContent='Progress is saved on this device. Hidden achievements reveal themselves when unlocked.';}
const fmtDur=ms=>{const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min';};
function renderStats(){const B=$('stb');if(!B)return;const s=ACH.summary(AS),n=k=>ACH.n(AS,k),g=Math.max(1,s.games);
 const tile=(v,l)=>`<div class="stt"><b>${v}</b><small>${l}</small></div>`;
 const MODES=[['ai','Vs AI'],['campaign','Campaign'],['hot','Hot seat'],['net','Network'],['map','Custom maps']];
 const th={};AS.hist.forEach(x=>th[x.t]=(th[x.t]||0)+1);const fav=Object.entries(th).sort((a,b)=>b[1]-a[1])[0];
 let h=`<div class="stgrid">${tile(s.games,'Matches')}${tile(s.rate+'%','Win rate')}${tile(n('caps').toLocaleString(),'Captures')}${tile(n('checks'),'Checks given')}${tile(n('mates'),'Checkmates')}${tile(n('bestStreak'),'Best win streak')}</div>`+
  `<div class="stcols"><div><h4>Results</h4><div class="stwdl"><i class="w" style="flex:${s.wins||0}"></i><i class="d" style="flex:${s.draws||0}"></i><i class="l" style="flex:${s.losses||0}"></i></div><p class="stlg"><span class="w">${s.wins} W</span><span class="d">${s.draws} D</span><span class="l">${s.losses} L</span></p>`+
  `<h4>Recent form</h4><div class="stform">${AS.hist.slice(-20).map(x=>`<i class="${x.r}" title="${x.m} · ${x.mv} moves">${x.r.toUpperCase()}</i>`).join('')||'<small>No matches yet</small>'}</div>`+
  `<h4>By mode</h4><table class="sttab">${MODES.map(([k,l])=>`<tr><td>${l}</td><td>${n('gm_'+k)}</td><td>${n('gw_'+k)} won</td></tr>`).join('')}<tr><td>2v2 team</td><td>${AS.sets.modes.includes('team')?'✓':'0'}</td><td>${n('teamWins')} won</td></tr></table><div class="strow"><button class="b" id="stach">View achievements · ${s.unlocked}/${s.total}</button><button class="b warn" id="streset">Reset stats</button></div></div>`+
  `<div><h4>Vs AI by difficulty</h4>${[1,2,3,4,5].map(d=>{const w=n('dw_'+d),l=n('dl_'+d),dd=n('dd_'+d),t=Math.max(1,w+l+dd);return `<div class="stdf"><span>LV ${d}</span><div class="stwdl sm"><i class="w" style="flex:${w}"></i><i class="d" style="flex:${dd}"></i><i class="l" style="flex:${l}"></i>${w+l+dd?'':'<i class="e" style="flex:1"></i>'}</div><em>${w}–${dd}–${l}</em></div>`;}).join('')}`+
  `<h4>Records</h4><table class="sttab">${[['Fastest win',AS.best.fast?AS.best.fast+(AS.best.fast===1?' move':' moves'):'—'],['Longest match',AS.best.long?AS.best.long+(AS.best.long===1?' move':' moves'):'—'],['Moves played',n('moves').toLocaleString()],['Promotions',n('promos')],['Battles won',n('batWins')+' / '+n('battles')],['Abilities used',n('powers')],['Photos taken',n('photos')],['Battlefields',AS.sets.themes.length],['Favourite battlefield',fav?(themeById(fav[0])||{name:fav[0]}).name:'—'],['Time in command',fmtDur(n('playMs'))]].map(r=>`<tr><td>${r[0]}</td><td colspan=2>${r[1]}</td></tr>`).join('')}</table></div></div>`;
 B.innerHTML=h;$('stach').onclick=e=>{e.stopPropagation();UIS('ok');showPane('mach');};
 $('streset').onclick=e=>{e.stopPropagation();confirmBox('Service record','Reset all stats and achievements?','Every counter, record and unlocked achievement on this device will be wiped. Commander XP and unlocks are kept.','Reset',()=>{Object.assign(AS,ACH.blank());achSave();showPane('mstat');});};
 $('mstatn').textContent=`Tracking since ${new Date(AS.since).toLocaleDateString()}.`;}
XRENDER.mach=renderAch;XRENDER.mstat=renderStats;
addExtra({id:'mach',kicker:'59 TO EARN',title:'Achievements',desc:'Career, combat, mastery, modes, battles, exploration and creator medals, plus a few classified ones.'});
addExtra({id:'mstat',kicker:'CAREER',title:'Service Record',desc:'Your stats: results, form, difficulty breakdown, records and time in command.'});
{const st=document.createElement('style');st.textContent=`
body:has(#endcard.live) #achto{top:auto;bottom:3vh}#achto{position:fixed;top:12.2vh;left:50%;transform:translateX(-50%);z-index:9000;pointer-events:none;display:flex;flex-direction:column;gap:1vh}
.acht{display:flex;gap:1.6vh;align-items:center;min-width:44vh;padding:1.4vh 2.4vh 1.4vh 1.4vh;background:linear-gradient(90deg,#1b1710f2,#0d0c0af2);border:1px solid #e8c66a66;border-left:3px solid #e8c66a;box-shadow:0 1vh 4vh #000a,0 0 3vh #e8c66a22;opacity:0;transform:translateY(-2vh) scale(.96);transition:opacity .4s,transform .45s cubic-bezier(.2,1.4,.4,1)}
.acht.on{opacity:1;transform:none}.acht i,.ach>i,.achrec i{flex:none;width:5.6vh;height:5.6vh;display:grid;place-items:center;color:#14110b;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e8c66a 45%,#8a6a2a);clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)}
.acht i svg,.ach>i svg,.achrec i svg{width:55%;height:55%}.acht span{display:flex;flex-direction:column;gap:.3vh}.acht small{font-size:1.15vh;letter-spacing:.25em;color:#e8c66a}.acht b{color:#f6ead2;font-size:2.2vh;letter-spacing:.06em;text-transform:uppercase}.acht em{color:#e9dcc2;font-style:normal;font-size:1.35vh;opacity:.7}
.achun{display:flex;flex-wrap:wrap;gap:.8vh;justify-content:center;margin-top:1vh}.achun span{padding:.5vh 1.2vh;border:1px solid #e8c66a88;color:#e8c66a;font-size:1.4vh;letter-spacing:.1em;text-transform:uppercase}.achun small{display:block;font-size:.95vh;opacity:.7;letter-spacing:.25em}
#mach,#mstat{width:min(124vh,92vw)}
#achb .achhd{display:flex;gap:2.6vh;align-items:center;margin-bottom:1.6vh}.achring{--p:0;width:10vh;height:10vh;border-radius:50%;background:conic-gradient(#e8c66a calc(var(--p)*1%),#ffffff14 0);display:grid;place-items:center;position:relative}
.achring::before{content:'';position:absolute;inset:.9vh;border-radius:50%;background:#100e0b}.achring b{position:relative;font-size:2.4vh}
.achsum{display:flex;flex-direction:column;gap:.5vh;min-width:24vh}.achsum b{font-size:3vh}.achsum small{font-size:1.1vh;letter-spacing:.25em;opacity:.7}.achsum span{font-size:1.3vh;color:#e8c66a;letter-spacing:.15em}
.achbar,.achp{height:.7vh;background:#ffffff14;border-radius:1vh;overflow:hidden}.achbar i,.achp s{display:block;height:100%;background:linear-gradient(90deg,#8a6a2a,#e8c66a)}
.achrec{margin-left:auto;display:flex;flex-direction:column;gap:.7vh}.achrec span{display:flex;align-items:center;gap:1vh;font-size:1.4vh;text-transform:uppercase;letter-spacing:.08em}.achrec i{width:3vh;height:3vh}
.achcats{display:flex;gap:.6vh;flex-wrap:wrap;margin-bottom:1.4vh}.achc{padding:.7vh 1.3vh!important;font-size:1.25vh!important;letter-spacing:.14em}.achc em{font-style:normal;margin-left:.8vh;opacity:.6}.achc.cur{background:#e8c66a!important;color:#14110b!important}
.achgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:1vh;max-height:44vh;overflow:auto;padding-right:.6vh}
.ach{display:flex;gap:1.3vh;align-items:center;padding:1.1vh 1.2vh;background:#ffffff08;border:1px solid #ffffff12;position:relative}.ach>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:.4vh}
.ach b{font-size:1.6vh;letter-spacing:.06em;text-transform:uppercase}.ach small{font-size:1.2vh;opacity:.65;line-height:1.35}.ach em{font-style:normal;font-size:1vh;letter-spacing:.2em;opacity:.6}.ach u{text-decoration:none;font-size:1.2vh;color:#e8c66a;align-self:flex-start}
.ach:not(.done)>i{background:#2a2620;color:#8a8070;filter:none}.ach.done{border-color:#e8c66a55;background:linear-gradient(90deg,#e8c66a14,#ffffff05)}.ach.done em{color:#e8c66a;opacity:1}.ach.hid b{opacity:.5}
#stb .stgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:1vh;margin-bottom:1vh}.stt{padding:1.4vh;background:#ffffff08;border:1px solid #ffffff12;display:flex;flex-direction:column;gap:.4vh}.stt b{font-size:3.2vh;color:#e8c66a}.stt small{font-size:1.1vh;letter-spacing:.2em;text-transform:uppercase;opacity:.7}
.stcols{display:grid;grid-template-columns:1fr 1fr;gap:3vh;max-height:40vh;overflow:auto;padding-right:.6vh}.stcols h4{margin:1.2vh 0 .7vh;font-size:1.2vh;letter-spacing:.25em;text-transform:uppercase;opacity:.7;font-weight:600}
.stwdl{display:flex;height:2.2vh;border-radius:.4vh;overflow:hidden;background:#ffffff10}.stwdl.sm{height:1.3vh;flex:1}.stwdl i.w{background:#6fae5a}.stwdl i.d{background:#9a917e}.stwdl i.l{background:#b8503c}.stwdl i.e{background:transparent}
.stlg{display:flex;gap:2vh;font-size:1.3vh;margin:.6vh 0}.stlg .w{color:#8fce78}.stlg .l{color:#e07a62}.stform{display:flex;gap:.4vh;flex-wrap:wrap}.stform i{width:2.4vh;height:2.4vh;display:grid;place-items:center;font-style:normal;font-size:1.1vh;font-weight:700;color:#111}
.stform i.w{background:#6fae5a}.stform i.d{background:#9a917e}.stform i.l{background:#b8503c}.stdf{display:flex;align-items:center;gap:1.2vh;margin:.55vh 0;font-size:1.25vh}.stdf span{width:4vh;opacity:.7}.stdf em{font-style:normal;width:7vh;text-align:right;opacity:.8}
.sttab{width:100%;border-collapse:collapse;font-size:1.35vh}.sttab td{padding:.3vh 0;border-bottom:1px solid #ffffff0d}.sttab td:not(:first-child){text-align:right;opacity:.85}.strow{display:flex;gap:1vh;margin-top:1.6vh}
body.hc .ach{border-color:#fff6}`;document.head.appendChild(st);}
window.__dbg&&(__dbg.ach={S:AS,ev:achEv,list:ACH.ACH,sum:()=>ACH.summary(AS),reset:()=>{Object.assign(AS,ACH.blank());achSave();},render:renderAch,stats:renderStats,game:g=>achFresh(ACH.game(AS,g))});

// ---------- M27 · platform hooks (Steamworks abstraction; offline stub unless a desktop shell provides a client) ----------
const PFX=PF.init();
{const _f=achFresh;achFresh=function(fr){const r=_f(fr);try{if(fr&&fr.length)PF.syncAchievements(Object.keys(AS.u));}catch(e){}return r;};}
{const _pa=pgAward;pgAward=function(sub){_pa(sub);try{PF.pushStats(AS);PFX.cloud.write('career.json',JSON.stringify(AS));}catch(e){}};}
function pfPresence(){try{const st=!started?'#Menu':over?'#PostMatch':RPL?'#Replay':MODE==='team'?'#Team':NET==='hot'?'#HotSeat':NET?'#Online':'#VsAI';
 if(PFX.presence.get().steam_display!==st){PFX.presence.set('steam_display',st);PFX.presence.set('theme',TH.id);}}catch(e){}}
setInterval(pfPresence,2000);PF.syncAchievements(Object.keys(AS.u));
window.__dbg&&(__dbg.platform={P:PFX,api:PF,presence:pfPresence});
// ===== 0.35 · voiced cutscenes (Kokoro-82M clips, Apache-2.0; captions keep exact numbers, voice reads vo) =====
let cutAud=null;const cutVoStop=()=>{if(cutAud){cutAud.onended=null;cutAud.pause();cutAud=null;}};
const cutVoOn=()=>SET.talk!==false&&SET.voice>0&&soundOn;
{const _cn=cutNext;cutNext=function(...a){cutVoStop();const r=_cn.apply(this,a);const C=CUT;if(!C)return r;const b=C.beats[C.i];if(!b)return r;
 const k=CS.voiceKey(C.op,b),clip=CUTV[k];C.vo={k,has:!!clip,played:false};
 if(clip&&cutVoOn()){const au=new Audio('data:audio/ogg;base64,'+clip);au.volume=Math.min(1,SET.vol*SET.voice*1.3);cutAud=au;
  au.onloadedmetadata=()=>{if(CUT===C&&isFinite(au.duration))C.dur=Math.max(C.dur,au.duration+.8);};
  au.play().then(()=>{C.vo.played=true;}).catch(()=>{});}
 return r;};}
{const _ce=cutEnd;cutEnd=function(...a){cutVoStop();return _ce.apply(this,a);};}
__dbg.cutVo=()=>CUT&&CUT.vo?{...CUT.vo,playing:!!cutAud&&!cutAud.paused}:null;__dbg.cutVoN=()=>Object.keys(CUTV).length;
// ===== 0.35 · full timeline across battle repels / powers / mines (G.load segments) =====
function segCut(ev,san,nf){const hv=G.history({verbose:true});SEG.push({start:hv[0]?.before||G.fen(),hv:hv.map(m=>({san:m.san,from:m.from,to:m.to,before:m.before,after:m.after,color:m.color,piece:m.piece,captured:m.captured,promotion:m.promotion,flags:m.flags})),cut:{ev,san,set:nf}});}
function tlStart(){if(SEG.length)return SEG[0].start;const hv=G.history({verbose:true});return hv[0]?.before||G.fen();}
function TL(){const o=[];for(const s of SEG){for(const m of s.hv)o.push({san:m.san,fen:m.after,m});o.push({san:s.cut.san,fen:s.cut.set,ev:s.cut.ev,m:null});}for(const m of G.history({verbose:true}))o.push({san:m.san,fen:m.after,m});return o;}
function fullHv(){return TL().filter(e=>e.m).map(e=>e.m);}
const EVI={repel:'⚔',power:'✦',mine:'✸'};
function movesHTML(click){const T=TL();if(!T.length)return '<div><i>—</i></div>';let s='',n=1,row=[];
 // 11.0 polish: fixed three-column rows (number | white | black); captures and checks are tagged for styling
 const tag=e=>(/#/.test(e.san)?' mmate':/\+/.test(e.san)?' mchk':'')+(/x/.test(e.san)?' mcap':'');
 const cell=(e,i)=>`<span class="mc${tag(e)}">`+(e.ev?`<span class="mv ev ev-${e.ev}"${click?` data-i="${i}"`:''} title="${e.ev}">${EVI[e.ev]||'•'} ${e.san}</span>`:click?`<span class="mv" data-i="${i}">${e.san}</span>`:e.san)+'</span>';
 const flush=()=>{while(row.length<2)row.push('<span class="mc"></span>');s+=`<div class="mr"><i>${n++}.</i>${row.join('')}</div>`;row=[];};
 let prev=tlStart();T.forEach((e,i)=>{const side=prev.split(' ')[1];if(side==='w'&&row.length)flush();if(side==='b'&&!row.length)row.push('<span class="mc">…</span>');if(row.length>=2)flush();row.push(cell(e,i));prev=e.fen;});
 if(row.length){while(row.length<2)row.push('<span class="mc nx"></span>');s+=`<div class="mr"><i>${n}.</i>${row.join('')}</div>`;}return s;}
function allSegs(){return[...SEG.map(s=>({start:s.start,hv:s.hv})),{start:G.history({verbose:true})[0]?.before||G.fen(),hv:G.history({verbose:true}).map(m=>({from:m.from,to:m.to,color:m.color,piece:m.piece,captured:m.captured,flags:m.flags,promotion:m.promotion}))}];}
function fullPGN(){if(!SEG.length)return G.pgn();const parts=[...SEG.map(s=>({start:s.start,sans:s.hv.map(m=>m.san),cut:s.cut})),{start:G.history({verbose:true})[0]?.before||G.fen(),sans:G.history(),cut:null}];
 const hd=G.getHeaders?G.getHeaders():{};const H=['Event','White','Black'].map(k=>[k,hd[k]]).filter(x=>x[1]);const STD='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 return parts.map((p,k)=>{const g=new Chess(p.start);for(const [a,b] of H)g.setHeader(a,b+(a==='Event'?` (part ${k+1} of ${parts.length})`:''));if(!hd.Event)g.setHeader('Event',`Voxel Chess Simulation (part ${k+1} of ${parts.length})`);g.setHeader('Round',String(k+1));if(p.start!==STD){g.setHeader('SetUp','1');g.setHeader('FEN',p.start);}
  for(const m of p.sans)g.move(m);if(p.cut)g.setComment(`Battle event: ${p.cut.ev==='repel'?p.cut.san.replace('?','')+' was repelled':p.cut.san}. Play continues in part ${k+2}.`);return g.pgn();}).join('\n\n');}
__dbg.tl=()=>TL().map(e=>({san:e.san,ev:e.ev||null,fen:e.fen}));__dbg.fullPGN=()=>fullPGN();
__dbg.batEnd=()=>{if(!BAT)return false;batFinish();return true;};

// ---- 1.3 Co-op Ops ----
function coopStart(i){const op=COOP_OPS[i];if(!op)return;$('coopov')?.remove();hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('CO-OP · '+op.name.toUpperCase(),()=>{NET=null;netClose();campOp=null;lvl=op.lvl;{const T=TECH.load(localStorage),b=new ChessBase(op.fen);COOPSP=TECH.apply(op.sp,T.own,s=>b.get(s));const d=TAC.deal(Date.now()&0xffff,T.own.includes('logistics')?4:3);COOPH={hands:d.hands,deck:d.deck,used:[]};}WARG=new WarChess(op.fen,COOPSP);coopNext=op;coopFx={};newGame('w',op.fen,'us','ir');setChapter('CO-OP · '+op.name.toUpperCase());setStatus('PLAYER 1 · YOUR MOVE — '+op.brief);coopCards();
  const R=(t,i,e)=>setTimeout(()=>{if(COOP===op&&CMD&&SET.talk){CMD.radio(i,e);coopFx[e]=(coopFx[e]||0)+1;}},t);R(900,0,'coop');if(op.boss)R(3400,1,'boss');if(Object.values(op.sp).some(t=>t.k==='carrier'))R(op.boss?6200:3600,Object.entries(op.sp).some(([s,t])=>t.k==='carrier'&&G.get(s)?.color==='w')?0:1,'carrier');});}
function coopTick(mv){if(!COOP||!(G instanceof WarChess))return;const n=G.history().length;
 if(mv.color==='b'){const blk=ChessBase.prototype.moves.call(G,{verbose:true}).filter(m=>G.blockaded(m)).length;if(blk&&!coopFx.blk){coopFx.blk=1;coopFx.blockade=(coopFx.blockade||0)+1;setTimeout(()=>{if(CMD&&SET.talk)CMD.radio(1,'carrier');},1400);}setTimeout(()=>{if(COOP&&!over){setStatus(`PLAYER ${coopSeat(n)+1} · YOUR MOVE`);coopCards();}},900);}
 if(mv.hit){const t=G.tag(mv.to);coopFx.hits=(coopFx.hits||0)+1;setTimeout(()=>setStatus(`ARMOR HIT · ${t?t.hp:0} PLATE${t&&t.hp===1?'':'S'} LEFT`),300);}
 if(mv.captured&&!mv.hit&&COOP.boss&&!Object.values(G.sp).some(t=>t.k==='boss')&&!coopFx.down){coopFx.down=1;setTimeout(()=>{if(CMD&&SET.talk)CMD.radio(0,'boss');setStatus('BOSS DOWN');},500);}
 if(mv.color==='w'){const own=Object.entries(G.sp).some(([s,t])=>t.k==='carrier'&&G.get(s)?.color==='w'),blk=ChessBase.prototype.moves.call(G,{verbose:true}).filter(m=>G.blockaded(m)).length;if(own&&blk&&!coopFx.wblk){coopFx.wblk=1;coopFx.blockade=(coopFx.blockade||0)+1;setTimeout(()=>{if(CMD&&SET.talk)CMD.radio(0,'carrier');},1400);}}}
function coopMenu(){$('coopov')?.remove();const done=coopProg(localStorage),d=document.createElement('div');d.id='coopov';
 d.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(5,8,12,.88);display:flex;align-items:center;justify-content:center;font-family:Oswald,Arial;color:#e8eef5';
 d.innerHTML=`<div style="width:min(760px,92vw)"><h2 style="letter-spacing:.2em;margin:0 0 6px">CO-OP OPS</h2><div style="opacity:.75;margin-bottom:14px">Two players, one side, hot-seat: Player 1 and Player 2 take turns moving White against the AI. Boss ops field an armored piece that takes several hits.</div>${COOP_OPS.map((o,i)=>{const lock=i>0&&!done.includes(COOP_OPS[i-1].id)&&!done.includes(o.id);return `<button class="coopop" data-i="${i}" ${o.boss?"data-boss":""} ${lock?'disabled':''} style="display:block;width:100%;text-align:left;margin:6px 0;padding:10px 14px;background:${o.boss?'#3a1616':'#16222e'};color:inherit;border:1px solid ${done.includes(o.id)?'#3ad17a':'#40556a'};border-radius:6px;font:inherit;cursor:pointer;opacity:${lock?.45:1}"><b>${i+1}. ${o.name}</b>${done.includes(o.id)?' ✓':''}${lock?' 🔒':''}<br><span style="opacity:.75;font-size:.9em">${o.brief}</span></button>`;}).join('')}<button id="cooptech" style="margin:10px 8px 0 0;padding:8px 18px;background:#2a2410;color:#ffd36a;border:1px solid #806a2a;border-radius:6px;font:inherit;cursor:pointer">Tech tree · ${TECH.load(localStorage).tp} TP</button><button id="coopx" style="margin-top:10px;padding:8px 18px;background:#222;color:#ccc;border:1px solid #555;border-radius:6px;font:inherit;cursor:pointer">Back</button></div>`;
 document.body.appendChild(d);d.querySelectorAll('.coopop').forEach(b=>b.onclick=()=>{UIS('select');coopStart(+b.dataset.i);});$('coopx').onclick=()=>{d.remove();};$('cooptech').onclick=()=>techMenu();}

// ---- 1.4 Arsenal: tactics cards + tech tree ----
function coopCards(){$('coopcards')?.remove();if(!COOP||!COOPH||over)return;const seat=coopSeat(G.history().length),h=COOPH.hands[seat],d=document.createElement('div');d.id='coopcards';
 d.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;display:flex;gap:8px;font-family:Oswald,Arial';
 d.innerHTML=`<div style="align-self:center;color:#ffd36a;font-size:13px;letter-spacing:.12em;margin-right:4px">P${seat+1} CARDS</div>`+h.map((c,i)=>`<button class="tcard" data-i="${i}" title="${TAC.CARDS[c].desc}" style="width:112px;padding:8px;background:#13202c;color:#e8eef5;border:1px solid #4a7ea8;border-radius:8px;font:inherit;font-size:13px;cursor:pointer;text-align:left"><b>${TAC.CARDS[c].name}</b><br><span style="opacity:.7;font-size:11px">${TAC.CARDS[c].desc}</span></button>`).join('');
 document.body.appendChild(d);d.querySelectorAll('.tcard').forEach(b=>b.onclick=()=>coopPlay(+b.dataset.i));}
function coopHint(){const ms=G.moves({verbose:true});let best=null,bv=-1;const V={p:1,n:3,b:3,r:5,q:9,k:0};for(const m of ms){const v=(m.captured&&!m.hit?V[m.captured]:0)+(m.san.includes('#')?100:m.san.includes('+')?.5:0);if(v>bv){bv=v;best=m;}}return best&&best.san;}
function coopPlay(i){if(!COOP||!COOPH||over||busy||G.turn()!=='w')return {ok:false,msg:'not now'};const seat=coopSeat(G.history().length),h=COOPH.hands[seat],c=h[i];if(!c)return {ok:false,msg:'no card'};
 const r=TAC.play(G,c,coopHint);setStatus((r.ok?'':'✕ ')+TAC.CARDS[c].name.toUpperCase()+' · '+r.msg);if(r.ok){h.splice(i,1);COOPH.used.push(c);if(COOPH.deck.length)h.push(COOPH.deck.shift());warTags();UIS('select');}coopCards();return r;}
function techMenu(){$('techov')?.remove();const s=TECH.load(localStorage),d=document.createElement('div');d.id='techov';
 d.style.cssText='position:fixed;inset:0;z-index:61;background:rgba(5,8,12,.92);display:flex;align-items:center;justify-content:center;font-family:Oswald,Arial;color:#e8eef5';
 d.innerHTML=`<div style="width:min(820px,94vw)"><h2 style="letter-spacing:.2em;margin:0 0 4px">TECH TREE</h2><div style="opacity:.75;margin-bottom:12px">${s.tp} tech points. Win co-op ops (+2, bosses +3) or games against the computer (+1) to earn more.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${TECH.TECH.map(t=>{const own=s.own.includes(t.id),can=TECH.can(s,t.id);return `<button class="tnode" data-id="${t.id}" ${can?'':'disabled'} style="text-align:left;padding:10px 12px;background:${own?'#163a22':'#16222e'};color:inherit;border:1px solid ${own?'#3ad17a':can?'#ffd36a':'#40556a'};border-radius:6px;font:inherit;cursor:${can?'pointer':'default'};opacity:${own||can?1:.55}"><b>${t.name}</b> <span style="color:#ffd36a">${own?'✓ OWNED':t.cost+' TP'}</span><br><span style="opacity:.75;font-size:.9em">${t.desc}${t.req.length?' · needs '+t.req.map(r=>TECH.TECH.find(x=>x.id===r).name).join(' + '):''}</span></button>`;}).join('')}</div><button id="techx" style="margin-top:12px;padding:8px 18px;background:#222;color:#ccc;border:1px solid #555;border-radius:6px;font:inherit;cursor:pointer">Back</button></div>`;
 document.body.appendChild(d);d.querySelectorAll('.tnode').forEach(b=>b.onclick=()=>{if(TECH.unlock(localStorage,b.dataset.id)){UIS('select');techMenu();if($('coopov'))coopMenu();}});$('techx').onclick=()=>d.remove();}

// ---- 1.5 Spectacle: live weather fronts, replay director, cinematic capture cam ----
var LIVE=null,DIRC=null,CAPK=[],CAPP=null,capRec=null;
function wxToast(t){let e=$('wxtoast');if(!e){e=document.createElement('div');e.id='wxtoast';document.body.appendChild(e);}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3200);}
const WXN={clear:'SKIES CLEARING',rain:'RAIN MOVING IN',storm:'STORM FRONT · LIGHTNING',snow:'SNOW SQUALL',sand:'SANDSTORM ROLLING IN',fog:'FOG BANK'};
function liveWx(w){if(w!=='live'){LIVE=null;return w;}if(!LIVE||LIVE.theme!==TH.id)LIVE=WS.make('clear',(Date.now()/1000)|0,TH.id);return LIVE.kind;}
let CLK=null,clkLast=0,clkG=null,clkTc=null;
const clkN=()=>G.moveNumber()*2+(G.turn()==='b'?1:0);
const clkOn=()=>MODE==='duel'&&!NET&&!RPL&&!PZ&&!WARB&&!COOP&&!STB&&SET.tc&&SET.tc!=='off';
function clkReset(){CLK=clkOn()?CK.make(SET.tc,G.turn(),clkN()):null;clkLast=0;clkUI();}
function clkTick(ms){if(clkG!==G||clkTc!==SET.tc||(!!CLK)!==!!clkOn()){clkG=G;clkTc=SET.tc;clkReset();}if(!CLK){clkUI();return;}const now=ms;const dt=clkLast?Math.min(250,now-clkLast):0;clkLast=now;
 if(!started||over){clkUI();return;}CK.sync(CLK,G.turn(),clkN());
 if(!menuLive()&&!document.hidden&&!$('mconf')?.classList.contains('on')){const f=CK.tick(CLK,dt);if(f){clkUI();endGame(f==='w'?'b':'w','OUT OF TIME');return;}}clkUI();}
function clkUI(){let e=$('clk');if(!CLK||!started){if(e)e.style.display='none';return;}
 if(!e){e=document.createElement('div');e.id='clk';document.body.appendChild(e);const st=document.createElement('style');st.textContent='#clk{position:fixed;left:50%;top:7vh;transform:translateX(-50%);z-index:40;display:flex;gap:1vh;pointer-events:none;font-variant-numeric:tabular-nums}#clk div{min-width:11vh;text-align:center;background:rgba(8,10,12,.62);border:1px solid rgba(232,226,208,.18);color:rgba(232,226,208,.65);padding:.6vh 1.2vh;font-size:2vh;letter-spacing:.08em}#clk small{display:block;font-size:1vh;letter-spacing:.25em;opacity:.7}#clk div.on{color:#fff;border-color:#e8c26a;box-shadow:0 0 1.5vh rgba(232,194,106,.25)}#clk div.low{color:#ff6a55;border-color:#ff6a55}body.capcam #clk,body.photo #clk,body.inmenu #clk{display:none!important}';document.head.appendChild(st);}
 e.style.display='flex';const one=s=>`<div class="${CLK.turn===s&&CLK.n>CLK.n0&&!over?'on':''}${CLK[s]<20000?' low':''}"><small>${(fac[s]||s).toUpperCase()}</small>${CK.fmt(CLK[s])}</div>`;const h=one('w')+one('b');if(e._h!==h){e.innerHTML=h;e._h=h;}}
let OPN=null,opnK=null;
function opnTick(){if(!G||MODE!=='duel'||PZ||WARB||STB){OPN=null;return;}const k=clkN()+'|'+G.fen().slice(0,20);if(k===opnK)return;opnK=k;const h=G.history();if(h.length>24)return;
 const n=h.length?OP.name(h):null;if(n&&n!==OPN&&started&&!RPL){opnToast(n);}OPN=n;}
function opnToast(n){let e=$('opn');if(!e){e=document.createElement('div');e.id='opn';document.body.appendChild(e);const st=document.createElement('style');st.textContent='#opn{position:fixed;left:50%;bottom:17vh;transform:translateX(-50%);z-index:41;pointer-events:none;color:#e8e2d0;font-size:1.5vh;letter-spacing:.3em;text-transform:uppercase;background:rgba(8,10,12,.55);border-left:2px solid #e8c26a;padding:.7vh 1.6vh;opacity:0;transition:opacity .5s}#opn.on{opacity:1}#opn i{font-style:normal;opacity:.55;margin-right:1vh}body.capcam #opn,body.photo #opn,body.inmenu #opn{display:none}';document.head.appendChild(st);}
 e.innerHTML='<i>OPENING</i>'+n;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3800);}
function liveTick(dt){fcastUI();if(!LIVE)return;const c=WS.step(LIVE,Math.min(dt,.25));if(c){WXR.swap(c,SET.gfx);wxToast('WEATHER · '+(WXN[c]||c.toUpperCase()));LIVE._fc=null;}WXR.level(LIVE.level);}
const WXI={clear:'☀',rain:'☂',storm:'⚡',snow:'❄',sand:'≋',fog:'☁'};
function fcastUI(){let e=$('wxfc');if(!LIVE||!started||menuLive()){if(e)e.style.display='none';return;}
 if(!e){e=document.createElement('div');e.id='wxfc';e.title='Live weather forecast';document.body.appendChild(e);const st=document.createElement('style');st.textContent='#wxfc{position:fixed;left:2vh;bottom:2vh;z-index:40;background:rgba(8,10,12,.6);border:1px solid rgba(232,194,106,.3);color:#e8e2d0;padding:.5vh 1vh;font-size:1.2vh;letter-spacing:.15em;pointer-events:none}#wxfc b{color:#e8c26a;font-weight:600}#wxfc i{opacity:.6;font-style:normal}body.capcam #wxfc,body.photo #wxfc{display:none!important}';document.head.appendChild(st);}
 if(!LIVE._fc)LIVE._fc=WS.forecast(LIVE,2);const nm=k=>(WXI[k]||'')+' '+k.toUpperCase();e.style.display='';const h=`<b>${nm(LIVE.kind)}</b> <i>→ ${LIVE._fc.map(nm).join(' → ')}</i>`;if(e._h!==h){e.innerHTML=h;e._h=h;}}
function rpDir(){if(!RPL)return;RPL.dir=!RPL.dir;if(RPL.dir){cine=false;RPL.plan=DR.plan(RPL.r.meta);dirShot(Math.max(0,RPL.i-1));}else{DIRC=null;homeCam();}rpBar();wxToast(RPL.dir?'DIRECTOR · AUTO CAMERA':'DIRECTOR OFF');}
function dirShot(i){const sh=(RPL.plan||[])[i]||{s:'wide',hold:1.6};const at=lastMv&&lastMv.to!=null?A.pos(A.norm(lastMv.to)):new THREE.Vector3();DIRC={s:sh.s,at:{x:at.x,z:at.z},t0:performance.now()/1000,i};}
function dirSide(){return MODE==='team'?view4:view==='w'?1:-1;}
function dirCam(dt){const f=DR.frame(DIRC.s,DIRC.at,performance.now()/1000-DIRC.t0,dirSide(),MODE==='team'?[0,20,17]:[0,12,11]);const k=1-Math.exp(-3*dt);
 camera.position.lerp(new THREE.Vector3(...f.p),k);controls.target.lerp(new THREE.Vector3(...f.t),k);camera.lookAt(controls.target);}
function capKey(){CAPK.push({p:camera.position.toArray(),t:controls.target.toArray()});wxToast(`CAPTURE CAM · KEYFRAME ${CAPK.length}`);}
function capPlay(rec){if(CAPP){capStop();return false;}if(CAPK.length<2){wxToast('CAPTURE CAM · ADD 2+ KEYFRAMES (J)');return false;}
 CAPP={t:0,dur:CP.duration(CAPK)};document.body.classList.add('capcam');if(rec)capRecStart();return true;}
function capStop(){if(!CAPP)return;CAPP=null;document.body.classList.remove('capcam');if(capRec)capRecStop();controls.update();}
function capCam(dt){CAPP.t+=dt;const f=CP.at(CAPK,CAPP.t);camera.position.set(...f.p);controls.target.set(...f.t);camera.lookAt(controls.target);if(CAPP.t>=CAPP.dur)capStop();}
function capRecStart(){try{const st=renderer.domElement.captureStream(30);const mr=new MediaRecorder(st,{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm'});const ch=[];mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
 mr.onstop=()=>{const b=new Blob(ch,{type:'video/webm'});window.__capBlob=b.size;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='usir-cinematic-'+Date.now()+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);wxToast('CAPTURE SAVED');};mr.start(250);capRec=mr;}catch(e){capRec=null;wxToast('RECORDING UNAVAILABLE');}}
function capRecStop(){const r=capRec;capRec=null;try{r.stop();}catch(e){}}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||!started)return;const k=e.key;
 if(k==='j'||k==='J')capKey();else if(k==='u'||k==='U')capPlay(e.shiftKey);else if((k==='y'||k==='Y')&&!CAPP){CAPK=[];wxToast('CAPTURE CAM · CLEARED');}});
{const st=document.createElement('style');st.textContent=`#wxtoast{position:fixed;left:50%;top:9vh;transform:translateX(-50%);padding:.7vh 1.8vh;background:rgba(8,10,12,.72);border:1px solid rgba(232,194,106,.4);color:#e8c26a;font:600 1.4vh/1.2 inherit;letter-spacing:.3em;opacity:0;transition:opacity .4s;pointer-events:none;z-index:9500}#wxtoast.on{opacity:1}
body.capcam #hud,body.capcam #ui,body.capcam #rpbar{opacity:0!important;pointer-events:none}body.capcam::before,body.capcam::after{content:'';position:fixed;left:0;right:0;height:11vh;background:#000;z-index:9400;pointer-events:none}body.capcam::before{top:0}body.capcam::after{bottom:0}#rpdir.on{color:#e8c26a;border-color:#e8c26a}body.capcam #wxtoast{display:none}`;document.head.appendChild(st);}
Object.assign(window.__dbg,{fronts:{get:()=>LIVE&&{...LIVE},force:k=>{if(!LIVE)return false;LIVE.kind=k;LIVE.level=1;WXR.swap(k,SET.gfx);return true;},step:s=>{let c=null;for(let i=0;i<s;i++)c=WS.step(LIVE,1)||c;if(c)WXR.swap(LIVE.kind,SET.gfx);return LIVE.kind;}},
 dir:{toggle:()=>rpDir(),st:()=>({on:!!(RPL&&RPL.dir),shot:DIRC&&DIRC.s,i:DIRC&&DIRC.i})},
 opt:(k,v)=>setOpt(k,v),opening:()=>OPN,clk:{get:()=>CLK&&{...CLK},set:(w,b)=>{if(CLK){CLK.w=w;CLK.b=b;}}},cap:{key:capKey,play:r=>capPlay(r),stop:capStop,st:()=>({keys:CAPK.length,on:!!CAPP,t:CAPP&&CAPP.t,rec:!!capRec,blob:window.__capBlob||0}),clear:()=>{CAPK=[];}}});

// ---- 1.6 Polish: keyboard shortcut sheet (? or F1) ----
const KEYS_HELP=[['Match',[['H','Hint (best move)'],['F','Flip board'],['C','Cinematic camera'],['K','Commanders'],['B','Commander speech'],['X','Coordinates'],['S','Animation speed'],['T / Shift+T','Next / previous battlefield'],['N','Night vision'],['L','Letterbox'],['G','Film grain'],['M','Sound'],['O','Photo mode'],['Z','Showcase camera'],['Esc','Deselect / field manual']]],
 ['Capture cam',[['J','Add keyframe at the current view'],['U','Fly the keyframe path'],['Shift+U','Fly and record a .webm'],['Y','Clear keyframes']]],
 ['Replay',[['Space','Play / pause'],['← →','Step'],['Home / End','Start / end'],['H','Highlight reel'],['V','Director camera'],['C','Free camera']]]];
function keysSheet(on){let d=$('keysov');if(d&&d.dataset.l!==I18N.getLang()){const w=d.classList.contains('on');d.remove();d=null;if(on===undefined)on=!w;}if(!d){d=document.createElement('div');d.id='keysov';d.innerHTML='<div class="kbox"><h2>SHORTCUTS</h2>'+KEYS_HELP.map(([h,r])=>`<h3>${h}</h3>`+r.map(([k,t])=>`<div class="kr"><kbd>${I18N.getLang()==='de'?({'Space':'Leertaste','Home / End':'Pos1 / Ende','T / Shift+T':'T / Umschalt+T','Shift+U':'Umschalt+U'}[k]||k):k}</kbd><span>${t}</span></div>`).join('')).join('')+'<p>Press ? or F1 to close</p></div>';d.dataset.l=I18N.getLang();d.onclick=()=>keysSheet(false);document.body.appendChild(d);
 if(!$('keysovst')){const st=document.createElement('style');st.id='keysovst';st.textContent=`#keysov{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center}#keysov.on{display:flex}#keysov .kbox{background:rgba(8,10,12,.92);border:1px solid rgba(232,194,106,.4);padding:2.4vh 3vh;color:#e8e2d0;font-size:1.5vh;min-width:44vh;max-height:86vh;overflow:auto}#keysov h2{margin:0 0 1vh;letter-spacing:.35em;color:#e8c26a;font-size:2.2vh}#keysov h3{margin:1.4vh 0 .5vh;font-size:1.1vh;letter-spacing:.3em;opacity:.6}#keysov .kr{display:grid;grid-template-columns:12vh 1fr;gap:1vh;margin:.35vh 0}#keysov kbd{font:inherit;border:1px solid rgba(255,255,255,.3);padding:.1vh .6vh;text-align:center}#keysov p{opacity:.5;margin-top:1.6vh;font-size:1.1vh}`;document.head.appendChild(st);}}
 d.classList.toggle('on',on===undefined?!d.classList.contains('on'):on);return d.classList.contains('on');}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;if(e.key==='?'||e.key==='F1'){e.preventDefault();keysSheet();}else if(e.key==='Escape'&&$('keysov')&&$('keysov').classList.contains('on')){keysSheet(false);e.stopPropagation();}},true);
Object.assign(window.__dbg,{keys:on=>keysSheet(on)});

// ---- 1.7 Command Center: main-menu commander card + latest dispatch ----
function menuEnd(){const n=$('mmain');if(!n)return;{let i=0;document.querySelectorAll('#mmain .mi').forEach(b=>{if(b.style.display==='none'||getComputedStyle(b).display==='none')return;const e=b.querySelector('em');if(e)e.textContent=String(++i).padStart(2,'0');});}n.classList.toggle('atend',n.scrollTop+n.clientHeight>=n.scrollHeight-2);}
$('mmain')?.addEventListener('scroll',menuEnd,{passive:true});addEventListener('resize',menuEnd);
function menuDeck(){const m=$('menu');if(!m)return;let d=$('mdeck');setTimeout(menuEnd,50);setTimeout(menuEnd,600);
 if(!d){d=document.createElement('aside');d.id='mdeck';d.innerHTML='<div class="mdc" id="mdcmd"></div><button class="mdn" id="mdnews"></button>';m.appendChild(d);
  $('mdnews').addEventListener('click',e=>{e.stopPropagation();UIS('ok');showPane('mupd');});$('mdcmd').addEventListener('click',e=>{e.stopPropagation();UIS('ok');showPane('mprog');});}
 const p=PG.load(),lv=PG.levelOf(p.xp),pc=lv.next?Math.round(100*lv.into/lv.next):100,wr=p.games?Math.round(100*p.wins/p.games):0,nf=fac&&fac[you]||'us';
 $('mdcmd').innerHTML=`<div class="mdl"><b>${lv.lvl}</b><small>LEVEL</small></div><div class="mdi"><small>COMMANDER · ${(FN[nf]||nf).toUpperCase()}</small><strong>${p.xp.toLocaleString('en-US')} XP</strong><div class="mdx"><i style="width:${pc}%"></i></div><em>${lv.next?`${lv.next-lv.into} XP to level ${lv.lvl+1}`:'Max level'} · ${p.games?`${p.games} matches · ${wr}% won`:'Your first match awaits'}</em></div>`;
 const e=CHANGELOG[0],cnt=k=>(e[k]||[]).length,seen=localStorage.getItem(UPDK)===e.v;
 $('mdnews').innerHTML=`<div class="mdk"><span>${seen?'Latest dispatch':'New dispatch'}</span><b class="${seen?'':'hot'}">v${e.v}</b></div><h5>${esc(e.title)}</h5><ul>${(e.new&&e.new.length?e.new:e.improved||[]).slice(0,2).map(x=>`<li style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x)}</li>`).join('')}</ul><div class="mdf"><span>${cnt('new')} new · ${cnt('improved')} improved · ${cnt('fixed')} fixed</span><em>Read patch notes ›</em></div>`;}
{const st=document.createElement('style');st.textContent=`#mdeck{position:absolute;right:5vw;top:10vh;width:40vh;display:flex;flex-direction:column;gap:1.2vh;transition:opacity .3s,transform .4s cubic-bezier(.2,.7,.1,1);animation:mdIn .9s .25s cubic-bezier(.2,.7,.1,1) both}
@keyframes mdIn{from{opacity:0;transform:translateX(2vh)}}#menu.sub #mdeck{opacity:0;pointer-events:none;transform:translateX(2vh)}
#mdeck .mdc,#mdeck .mdn{all:unset;box-sizing:border-box;cursor:pointer;display:flex;background:linear-gradient(180deg,rgba(10,12,14,.74),rgba(10,12,14,.52));border:1px solid rgba(236,226,200,.12);border-left:2px solid var(--gold);backdrop-filter:blur(3px);transition:border-color .2s,background .2s}
#mdeck .mdc:hover,#mdeck .mdn:hover,#mdeck .mdn:focus-visible{border-color:rgba(216,179,106,.55);background:linear-gradient(180deg,rgba(24,22,16,.8),rgba(12,12,12,.6))}
#mdeck .mdc{gap:1.6vh;padding:1.4vh 1.8vh;align-items:center}.mdl{width:6.4vh;height:6.4vh;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--gold);background:radial-gradient(circle at 50% 30%,rgba(216,179,106,.22),transparent 70%)}
.mdl b{font:400 3.2vh/1 var(--fd);color:#f3dca4}.mdl small{font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--mute);margin-top:.3vh}
.mdi{flex:1;min-width:0;display:flex;flex-direction:column;gap:.45vh}.mdi small{font:600 1.1vh var(--fu);letter-spacing:.3em;color:var(--gold)}.mdi strong{font:400 2.2vh var(--fd);letter-spacing:.06em;color:#fff}
.mdx{height:.5vh;background:rgba(236,226,200,.12)}.mdx i{display:block;height:100%;background:linear-gradient(90deg,#c99a48,#f1d390)}.mdi em{font:400 1.3vh var(--fu);font-style:normal;letter-spacing:.06em;color:var(--mute)}
#mdeck .mdn{flex-direction:column;padding:1.6vh 1.8vh;gap:.8vh}.mdk{display:flex;justify-content:space-between;align-items:center;font:600 1.1vh var(--fu);letter-spacing:.32em;text-transform:uppercase;color:var(--mute)}
.mdk b{font-weight:600;letter-spacing:.2em;color:var(--gold);border:1px solid var(--gold);padding:.25vh .7vh}.mdk b.hot{color:#14100a;background:linear-gradient(180deg,#f1d390,#c99a48);border-color:transparent}
.mdn h5{margin:0;font:400 2.4vh var(--fd);letter-spacing:.1em;text-transform:uppercase;color:#fff}.mdn ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.5vh}
.mdn li{position:relative;padding-left:1.8vh;font:400 1.45vh/1.35 var(--fu);letter-spacing:.03em;color:var(--txt)}.mdn li::before{content:"";position:absolute;left:0;top:.75vh;width:.8vh;height:2px;background:#8fd19e}
.mdf{display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(236,226,200,.12);padding-top:.8vh;font:600 1.1vh var(--fu);letter-spacing:.18em;text-transform:uppercase;color:var(--dim)}.mdf em{font-style:normal;color:var(--gold)}
@media (max-aspect-ratio:4/3){#mdeck{display:none}}`;document.head.appendChild(st);}
Object.assign(window.__dbg,{menuDeck:()=>menuDeck(),deck:()=>{const d=$('mdeck');return d&&{lvl:d.querySelector('.mdl b')?.textContent,news:d.querySelector('.mdn h5')?.textContent,items:d.querySelectorAll('.mdn li').length};},updF:k=>{updFilter(k);return window.__updF;}});

// ---------- 1.8 Battle Analytics: live material ribbon, threat view (I), end-of-battle graph ----------
OPT.push(['GAMEPLAY','matbar','Material ribbon',[[true,'On'],[false,'Off']],'A thin strip at the top of the battlefield shows the pieces each side has taken and who is ahead on material (pawn 1, knight 3, bishop 3, rook 5, queen 9). 1v1 only.'],
 ['GAMEPLAY','threat','Threat view',[[false,'Off'],[true,'On']],'Rings every piece that can be won right now: red for your own pieces left hanging, green for enemy pieces you can take for free. Toggle in a match with I. 1v1 only.']);
if(SET.matbar===undefined)SET.matbar=true;if(SET.threat===undefined)SET.threat=false;
KEYS_HELP[0][1].splice(KEYS_HELP[0][1].length-1,0,['I','Threat view (hanging pieces)']);
const MV8={p:1,n:3,b:3,r:5,q:9,k:0},GLY8={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'},ST8={q:1,r:2,b:2,n:2,p:8};
function matOf(g){const c={w:{p:0,n:0,b:0,r:0,q:0},b:{p:0,n:0,b:0,r:0,q:0}};for(const row of g.board())for(const x of row)if(x&&x.type!=='k')c[x.color][x.type]++;return c;}
function matInfo(){if(MODE!=='duel'||!G)return null;const c=matOf(G),sc=s=>Object.entries(c[s]).reduce((a,[t,n])=>a+MV8[t]*n,0),w=sc('w'),b=sc('b');
 const lost=s=>Object.fromEntries(Object.keys(ST8).map(t=>[t,Math.max(0,ST8[t]-c[s][t])]));return {w,b,diff:w-b,lostW:lost('w'),lostB:lost('b')};}
function matDraw(){let d=$('matbar');const on=SET.matbar&&started&&MODE==='duel'&&!PZ;if(!d){if(!on)return;d=document.createElement('div');d.id='matbar';d.innerHTML='<div class="mbs" data-s="me"><b></b><span></span><em></em></div><div class="mbt"><i></i><u></u></div><div class="mbs" data-s="op"><em></em><span></span><b></b></div>';document.body.appendChild(d);}
 d.classList.toggle('on',!!on);document.body.classList.toggle('mbon',!!on);if(!on)return;const I=matInfo(),me=NET==='hot'?'w':you,op=me==='w'?'b':'w',adv=me==='w'?I.diff:-I.diff;
 const caps=lostOf=>Object.keys(ST8).map(t=>GLY8[t].repeat(lostOf[t])).join('');const S=k=>d.querySelector(`[data-s="${k}"]`);
 S('me').querySelector('b').textContent=(SN[me]||'').toUpperCase();S('op').querySelector('b').textContent=(SN[op]||'').toUpperCase();
 S('me').querySelector('span').textContent=caps(op==='w'?I.lostW:I.lostB);S('op').querySelector('span').textContent=caps(me==='w'?I.lostW:I.lostB);
 S('me').querySelector('em').textContent=adv>0?'+'+adv:'';S('op').querySelector('em').textContent=adv<0?'+'+(-adv):'';
 const x=50+50*Math.tanh(adv/8);d.querySelector('.mbt i').style.width=x+'%';d.classList.toggle('lead',adv>0);d.classList.toggle('trail',adv<0);d.dataset.adv=adv;}
{const _u=updHUD;updHUD=function(...a){const r=_u.apply(this,a);try{matDraw();}catch(e){}return r;};}
{const _h=hideMenu;hideMenu=function(...a){const r=_h.apply(this,a);try{matDraw();}catch(e){}return r;};}
// threat view: a piece is "hanging" if attacked and either undefended or attacked by something cheaper
const HMT={own:hm(0xff5a2a),foe:hm(0x52d681)};HMT.own.opacity=.85;HMT.foe.opacity=.75;
const ringT=new THREE.RingGeometry(.36,.46,32);ringT.rotateX(-Math.PI/2);
function hangers(){if(MODE!=='duel'||!G)return {own:[],foe:[]};const me=NET==='hot'?G.turn():you,r={own:[],foe:[]};
 for(const row of G.board())for(const x of row){if(!x||x.type==='k')continue;const opp=x.color==='w'?'b':'w';let at;try{at=G.attackers(x.square,opp);}catch(e){continue;}if(!at.length)continue;
  const cheap=Math.min(...at.map(s=>MV8[G.get(s).type]||99)),def=G.isAttacked(x.square,x.color);if(!def||cheap<MV8[x.type])r[x.color===me?'own':'foe'].push(x.square);}return r;}
function threatOn(){return SET.threat&&started&&MODE==='duel'&&!PZ&&!RPL&&!over;}
{const _dh=drawHL;drawHL=function(...a){const r=_dh.apply(this,a);if(threatOn()){const h=hangers();for(const k of ['own','foe'])for(const sq of h[k]){const q=new THREE.Mesh(ringT,HMT[k]);q.position.copy(A.pos(sq)).setY(.024);q.userData.threat=k;HL.add(q);}}return r;};}
setInterval(()=>{if(!threatOn())return;const t=performance.now()/1000;HMT.own.opacity=.55+.35*Math.abs(Math.sin(t*2.6));},80);
function threatToggle(v){SET.threat=v===undefined?!SET.threat:!!v;try{localStorage.setItem('vcs.settings',JSON.stringify(SET));}catch(e){}drawHL();if(typeof wxToast==='function')wxToast('THREAT VIEW · '+(SET.threat?'ON':'OFF'));return SET.threat;}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||!started||menuLive())return;if((e.key==='i'||e.key==='I')&&MODE==='duel')threatToggle();});
// end-of-battle graph: material lead per ply from your side, swings and turning point
function battleSeries(){const H=G.history({verbose:true});if(!H.length)return null;const g0=new Chess(H[0].before),c=matOf(g0),sc=s=>Object.entries(c[s]).reduce((a,[t,n])=>a+MV8[t]*n,0);let d=sc('w')-sc('b');const pts=[d],ev=[];
 const st={w:{cap:0,chk:0},b:{cap:0,chk:0}};H.forEach((m,i)=>{const sg=m.color==='w'?1:-1;let dd=0;if(m.captured)dd+=MV8[m.captured];if(m.promotion)dd+=MV8[m.promotion]-1;d+=sg*dd;pts.push(d);if(m.captured)st[m.color].cap++;if(/[+#]/.test(m.san))st[m.color].chk++;if(dd>=3)ev.push({i:i+1,san:m.san,c:m.color,v:dd});});return {pts,ev,st,n:H.length};}
function battleGraph(){const old=$('endgraph');if(old)old.remove();if(MODE!=='duel'||PZ||RPL||!G||G.history().length<2)return null;const B=battleSeries();if(!B)return null;const me=NET==='hot'?'w':you,sg=me==='w'?1:-1,P=B.pts.map(v=>v*sg);
 const W=600,Hh=90,mx=Math.max(4,...P.map(Math.abs)),X=i=>(i/(P.length-1))*W,Y=v=>Hh/2-v/mx*(Hh/2-6);const line=P.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 const area=line+`L${W} ${Hh/2}L0 ${Hh/2}Z`;let peak=0,pi=0,low=0;P.forEach((v,i)=>{if(v>peak){peak=v;pi=i;}low=Math.min(low,v);});let turn=-1;for(let i=1;i<P.length;i++)if(Math.sign(P[i])!==Math.sign(P[i-1])&&P[i]!==0)turn=i;
 const mvn=i=>Math.ceil(i/2);const dots=B.ev.map(e=>`<circle cx="${X(e.i).toFixed(1)}" cy="${Y(P[e.i]).toFixed(1)}" r="3.2" class="${(e.c===me)?'me':'op'}"><title>${mvn(e.i)}. ${e.san}</title></circle>`).join('');
 const el=document.createElement('div');el.id='endgraph';const o=me==='w'?'b':'w',fin=P[P.length-1];
 el.innerHTML=`<div class="egh"><span>BATTLE FLOW <s>· MATERIAL LEAD</s></span><span>${B.n} PLIES · ${mvn(B.n)} MOVES</span></div><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><defs><clipPath id="egU"><rect x="0" y="0" width="${W}" height="${Hh/2}"/></clipPath><clipPath id="egD"><rect x="0" y="${Hh/2}" width="${W}" height="${Hh/2}"/></clipPath></defs><line x1="0" x2="${W}" y1="${Hh/2}" y2="${Hh/2}" class="z"/><path d="${area}" class="au" clip-path="url(#egU)"/><path d="${area}" class="ad" clip-path="url(#egD)"/><path d="${line}" class="ln"/>${turn>0?`<line x1="${X(turn)}" x2="${X(turn)}" y1="4" y2="${Hh-4}" class="tp"/>`:''}${dots}</svg>
 <div class="egs"><div><b>${fin>0?'+'+fin:fin}</b><i>FINAL</i></div><div><b>${peak>0?'+'+peak:'0'}</b><i>BEST LEAD${peak>0?' · M'+mvn(pi):''}</i></div><div><b>${low<0?low:'0'}</b><i>WORST</i></div><div><b>${B.st[me].cap} / ${B.st[o].cap}</b><i>CAPTURES</i></div><div><b>${B.st[me].chk} / ${B.st[o].chk}</b><i>CHECKS</i></div><div><b>${turn>0?mvn(turn):'—'}</b><i>TURNING PT</i></div></div>`;
 const row=$('endcard').querySelector('.row');$('endcard').insertBefore(el,row);return {n:B.n,fin,peak,low,turn,ev:B.ev.length};}
{const _se=showEnd;showEnd=function(...a){const r=_se.apply(this,a);try{window.__bg=battleGraph();}catch(e){window.__bgErr=String(e);}try{matDraw();}catch(e){}return r;};}
{const st=document.createElement('style');st.textContent=`#matbar{position:fixed;left:50%;top:8.2vh;font-family:var(--fu);transform:translate(-50%,-140%);display:grid;grid-template-columns:1fr 22vh 1fr;align-items:center;gap:1.4vh;width:74vh;padding:.75vh 1.6vh;background:linear-gradient(180deg,rgba(10,11,13,.82),rgba(10,11,13,.6));border:1px solid rgba(232,194,106,.22);border-top:0;color:#e8e2d0;z-index:40;pointer-events:none;opacity:0;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s;border-top:1px solid rgba(232,194,106,.22);clip-path:polygon(1.2vh 0,calc(100% - 1.2vh) 0,100% 50%,calc(100% - 1.2vh) 100%,1.2vh 100%,0 50%)}
#matbar.on{transform:translate(-50%,0);opacity:1}body.inmenu #matbar,#endcard.live~#matbar,body.capcam #matbar,body.photo #matbar{opacity:0!important}
#matbar .mbs{display:flex;align-items:center;gap:.9vh;min-width:0;white-space:nowrap}#matbar .mbs[data-s="op"]{justify-content:flex-end}
#matbar b{font:600 1.25vh/1 var(--fu);letter-spacing:.28em;color:rgba(232,226,208,.55)}#matbar span{font-size:1.75vh;letter-spacing:-.05em;color:#e8c26a;overflow:hidden;text-overflow:clip;text-shadow:0 0 .6vh rgba(232,194,106,.35)}
#matbar [data-s="op"] span{color:#d9705a;text-shadow:0 0 .6vh rgba(217,112,90,.35)}#matbar em{font:600 1.7vh/1 var(--fd);font-style:normal;color:#7fe0a0}
#matbar .mbt{position:relative;height:.55vh;background:rgba(217,112,90,.55)}#matbar .mbt i{position:absolute;left:0;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#b98a3c,#f0d18c);transition:width .7s cubic-bezier(.2,.8,.2,1)}#matbar .mbt u{position:absolute;left:50%;top:-.45vh;bottom:-.45vh;width:1px;background:rgba(255,255,255,.55)}
#endgraph{width:66vh;margin:2vh auto 0;text-align:left;font-family:var(--fu)}#endgraph .egh{display:flex;justify-content:space-between;font:600 1.15vh/1 var(--fu);letter-spacing:.3em;color:rgba(232,226,208,.5);margin-bottom:.8vh}
#endgraph svg{display:block;width:100%;height:7vh;background:linear-gradient(180deg,rgba(232,194,106,.04),rgba(217,112,90,.04));border-top:1px solid rgba(232,194,106,.18);border-bottom:1px solid rgba(232,194,106,.18)}
#endgraph .z{stroke:rgba(255,255,255,.25);stroke-dasharray:3 4}#endgraph .au{fill:rgba(232,194,106,.28)}#endgraph .ad{fill:rgba(217,112,90,.3)}#endgraph .ln{fill:none;stroke:#f0d18c;stroke-width:1.6;vector-effect:non-scaling-stroke}#endgraph .tp{stroke:#fff;stroke-opacity:.45;stroke-dasharray:2 3;vector-effect:non-scaling-stroke}
#endgraph .egh s{text-decoration:none;opacity:.6}body.mbon #wxtoast{top:13.2vh}#endcard:has(#endgraph)::before,#endcard:has(#endgraph)::after{display:none}#endcard:has(#endgraph) h1{font-size:7.2vh!important}#endcard:has(#endgraph) .row{margin-top:2.6vh!important}#endgraph circle.me{fill:#f0d18c}#endgraph circle.op{fill:#d9705a}#endgraph .egs{display:grid;grid-template-columns:repeat(6,1fr);gap:1vh;margin-top:1.2vh}#endgraph .egs div{display:flex;flex-direction:column;gap:.5vh;padding-left:1vh;border-left:1px solid rgba(232,194,106,.25)}
#endgraph .egs b{font:500 2.2vh/1 var(--fd);letter-spacing:.04em;color:#f3ead4}#endgraph .egs i{font:600 1vh/1.15 var(--fu);font-style:normal;letter-spacing:.2em;white-space:nowrap;color:rgba(232,226,208,.45)}`;document.head.appendChild(st);}
Object.assign(window.__dbg,{mat:()=>{const d=$('matbar');return {info:matInfo(),on:!!d&&d.classList.contains('on'),me:d&&d.querySelector('[data-s="me"] span').textContent,op:d&&d.querySelector('[data-s="op"] span').textContent,adv:d&&+d.dataset.adv};},
 threat:v=>threatToggle(v),hang:()=>hangers(),threatRings:()=>HL.children.filter(m=>m.userData.threat).map(m=>m.userData.threat),bgraph:()=>window.__bg||window.__bgErr||null,endGame:(l,s)=>endGame(l,s)});

// ================= 1.9 Coalition Doctrine =================
// Nation doctrines shape the 2v2 AI's evaluation; handicap (odds) games for 1v1; ally-in-check alerts.
OPT.push(['GAMEPLAY','doct','Nation doctrines',[[true,'On'],[false,'Off']],'2v2 AI nations play to their doctrine: Russia attacks, Iran fortifies, China squeezes, the US balances.']);
if(SET.doct===undefined)SET.doct=true;
function sty4(){return SET.doct!==false?fac4.map(f=>F4.STYLES[f]||null):null;}
const DOCT_TAG=st=>{if(!st)return '';const t=[];if(st.agg>1.2)t.push('AGGRESSIVE');else if(st.agg<.92)t.push('CAUTIOUS');if(st.def>1.2)t.push('KING SAFETY');if(st.pawn>1.2)t.push('PAWN STORMS');if(st.cen>1.2)t.push('CENTRE CONTROL');return t.slice(0,2).join(' · ')||'BALANCED';};
function doctBar(v){const p=Math.max(0,Math.min(1,(v-.6)/1));return `<i style="width:${(p*100).toFixed(0)}%"></i>`;}
(function doctCss(){const st=document.createElement('style');st.textContent=`
#doctban{position:fixed;left:39vw;top:15vh;transform:translate(-50%,-1.5vh);z-index:60;pointer-events:none;opacity:0;transition:opacity .45s,transform .45s;font-family:var(--fu);color:#e9e2cf;text-align:center}
#doctban.on{opacity:1;transform:translate(-50%,0)}
#doctban h3{margin:0 auto 1vh;display:inline-block;padding:.6vh 2.2vw .6vh 2.75vw;background:linear-gradient(90deg,transparent,rgba(8,10,13,.9) 20%,rgba(8,10,13,.9) 80%,transparent);font:600 1.5vh var(--fu);letter-spacing:.55em;color:#e2bf62}
#doctban .dg{display:grid;grid-template-columns:repeat(4,13.4vw);gap:.7vw}
#doctban .dc{background:linear-gradient(180deg,rgba(14,17,22,.92),rgba(8,10,13,.88));border:1px solid rgba(207,169,74,.28);border-top:2px solid var(--tc,#cfa94a);padding:1.2vh 1vw 1.3vh;text-align:left}
#doctban .dc.ally{--tc:#5fb4ff}#doctban .dc.foe{--tc:#e0533f}
#doctban .dc b{display:block;font:600 1.2vh var(--fu);letter-spacing:.3em;color:var(--tc);opacity:.9}
#doctban .dc strong{display:block;font:500 2.6vh var(--fd);letter-spacing:.06em;margin:.3vh 0 .1vh;text-transform:uppercase}
#doctban .dc em{display:block;font-style:normal;font:500 1.65vh var(--fu);letter-spacing:.14em;color:#cfa94a;text-transform:uppercase}
#doctban .dc small{display:block;font:500 1.2vh var(--fu);letter-spacing:.18em;opacity:.65;margin:.4vh 0 .7vh}
#doctban .dc .br{display:grid;grid-template-columns:3.4vw 1fr;align-items:center;gap:.4vw;font:600 1.05vh var(--fu);letter-spacing:.2em;opacity:.85;margin-top:.35vh}
#doctban .dc .br span{height:.45vh;background:rgba(255,255,255,.09);position:relative}
#doctban .dc .br span i{position:absolute;left:0;top:0;bottom:0;background:var(--tc)}
#allyping{position:fixed;left:50%;top:21vh;transform:translateX(-50%);z-index:58;pointer-events:none;font:600 2vh var(--fu);letter-spacing:.32em;color:#fff;background:linear-gradient(90deg,transparent,rgba(170,32,24,.85) 18%,rgba(170,32,24,.85) 82%,transparent);padding:.9vh 6vw;opacity:0;transition:opacity .3s}
#allyping.on{opacity:1;animation:apulse 1.1s ease-in-out 3}
@keyframes apulse{50%{filter:brightness(1.5)}}
#oddsrow .b{font-size:1.3vh;padding-left:.9vw;padding-right:.9vw}
#oddsnote{display:block;margin:.6vh 0 0;font:500 1.35vh var(--fu);letter-spacing:.18em;color:#cfa94a;opacity:.85;min-height:1.6vh}
`;document.head.appendChild(st);})();
function doctBanner(){if(SET.doct===false||MODE!=='team')return;let el=$('doctban');if(!el){el=document.createElement('div');el.id='doctban';document.body.appendChild(el);}
 const role=s=>s===0?'YOU':s===2?'ALLY':'ENEMY';
 el.innerHTML='<h3>COALITION DOCTRINES</h3><div class="dg">'+[0,1,2,3].map(s=>{const f=fac4[s],st=F4.STYLES[f]||{name:'Standard',agg:1,def:1,pawn:1,cen:1};
  return `<div class="dc ${F4.TEAM[s]===0?'ally':'foe'}"><b>${SEATN[s]} · ${role(s)}</b><strong>${FN[f]||f}</strong><em>${st.name}</em><small>${s===0&&NET!=='hot4'?'YOUR COMMAND':DOCT_TAG(st)}</small>`+
  [['ATK',st.agg],['DEF',st.def],['PAWN',st.pawn],['CTR',st.cen]].map(([k,v])=>`<div class="br">${k}<span>${doctBar(v)}</span></div>`).join('')+'</div>';}).join('')+'</div>';
 requestAnimationFrame(()=>el.classList.add('on'));clearTimeout(doctBanner.t);doctBanner.t=setTimeout(()=>el.classList.remove('on'),5200);}
{const _nt=newTeam;newTeam=function(...a){const r=_nt.apply(this,a);try{allyChk=false;if(!NET||NET==='hot4')doctBanner();}catch(e){}return r;};}
let allyChk=false;
function allyPing(msg){let el=$('allyping');if(!el){el=document.createElement('div');el.id='allyping';document.body.appendChild(el);}el.textContent=msg;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(allyPing.t);allyPing.t=setTimeout(()=>el.classList.remove('on'),3400);}
{const _a4=apply4;apply4=function(...a){const r=_a4.apply(this,a);try{if(r!==false&&MODE==='team'){const c=F4.inCheck(B4,2)&&!over;if(c&&!allyChk&&NET!=='hot4')allyPing(`ALLY UNDER FIRE · ${(FN[fac4[2]]||'').toUpperCase()} KING IN CHECK`);allyChk=c;}}catch(e){}return r;};}
// --- 1v1 handicap ---
const ODDS={none:null,'ai-n':['ai','n'],'ai-r':['ai','r'],'ai-q':['ai','q'],'you-n':['you','n'],'you-r':['you','r']};
const ODDS_TXT={none:'Even game · standard setup','ai-n':'The AI removes its queen-side knight','ai-r':'The AI removes its queen-side rook (no long castle)','ai-q':'The AI removes its queen — a training game','you-n':'You remove your queen-side knight','you-r':'You remove your queen-side rook (no long castle)'};
function oddsFen(c){const o=ODDS[PK.odds];if(!o)return null;const giver=o[0]==='ai'?(c==='w'?'b':'w'):c,pc=o[1];
 const r=['rnbqkbnr','pppppppp','8','8','8','8','PPPPPPPP','RNBQKBNR'];const ri=giver==='w'?7:0,file={n:1,r:0,q:3}[pc];
 const row=r[ri].split('');row[file]='1';r[ri]=row.join('').replace(/1+/g,m=>String(m.length));let cs='KQkq';if(pc==='r')cs=cs.replace(giver==='w'?'Q':'q','');
 return r.join('/')+' w '+cs+' - 0 1';}
function oddsNote(){const p=$('pduel');if(!p)return;let n=$('oddsnote');const row=$('oddsrow');if(!n&&row){n=document.createElement('span');n.id='oddsnote';row.after(n);}if(n){n.textContent=ODDS_TXT[PK.odds]||'';const fb=row&&row.querySelector('.b');if(fb&&fb.offsetLeft)n.style.paddingLeft=(fb.offsetLeft-row.offsetLeft)+'px';}}
{const _ss=syncStart;syncStart=function(...a){const r=_ss.apply(this,a);try{oddsNote();}catch(e){}return r;};}
setTimeout(()=>{try{oddsNote();}catch(e){}},0);
if(window.__dbg)Object.assign(window.__dbg,{sty4,doctBanner,oddsFen,PK:()=>PK,setOdds:v=>{PK.odds=v;syncStart();},allyPing,styles:()=>F4.STYLES});


// ================= 2.0 Academy: endgame drills =================
let ACD=null,acNext=false,acSel=0;
const acDr=id=>ACAD.DRILLS.find(d=>d.id===id);
const acMoves=()=>G.history({verbose:true}).filter(m=>m.color===you).length;
const acGoalTxt=d=>d.goal==='mate'?'Checkmate the enemy king':d.goal==='promote'?'Promote a pawn to a queen':`Hold for ${d.hold} moves without losing`;
const acStars=n=>'<span class="acst">'+[0,1,2].map(i=>`<i class="${i<n?'on':''}">★</i>`).join('')+'</span>';
(function acCss(){const st=document.createElement('style');st.textContent=`
#macad{width:min(136vh,90vw)}#macad .cpw{grid-template-columns:minmax(0,1fr) 54vh;height:auto;flex:1;min-height:0}#macad #aclist,#macad #acbrief{min-height:0}
#aclist{display:flex;flex-direction:column;gap:.7vh;overflow:auto;padding-right:1vh}
#aclist .acc{display:flex;align-items:baseline;gap:1.4vh;margin:1.4vh 0 .3vh;padding-bottom:.6vh;border-bottom:1px solid var(--line)}#aclist .acc:first-child{margin-top:0}
#aclist .acc b{font:600 1.2vh var(--fu);letter-spacing:.34em;color:var(--gold);text-transform:uppercase}#aclist .acc span{font:400 1.35vh var(--fu);letter-spacing:.06em;color:var(--mute)}
#aclist .acc i{margin-left:auto;font:600 1.15vh var(--fu);font-style:normal;letter-spacing:.2em;color:var(--dim)}
.aco{display:grid!important;grid-template-columns:4.5vh minmax(0,1fr) 9vh 9vh;flex:none;align-items:center;gap:1.6vh;padding:1.1vh 1.8vh!important;text-align:left;background:rgba(10,12,14,.78)!important;border:1px solid var(--line)!important;height:auto!important}
.aco em{font:600 2.4vh var(--fd);color:var(--mute);font-style:normal}.aco span{font:600 2vh var(--fd);letter-spacing:.04em;color:var(--txt);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aco small{display:block;font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);margin-bottom:.3vh}
.aco .acd{font:600 1.05vh var(--fu);letter-spacing:.24em;color:var(--mute);text-align:right}.aco .acd s{text-decoration:none;color:var(--gold)}
.aco.cur{border-color:var(--gold)!important;background:linear-gradient(90deg,rgba(226,177,60,.16),rgba(10,12,14,.8))!important}.aco.cur em{color:var(--gold2)}
.aco.done em{color:#7fd08f}
.acst{display:inline-flex;gap:.35vh;justify-content:flex-end}.acst i{font-style:normal;font-size:1.9vh;color:rgba(255,255,255,.13)}.acst i.on{color:var(--gold2,#f0d18c);text-shadow:0 0 .8vh rgba(240,209,140,.45)}
#acbrief{background:rgba(8,10,12,.88);border:1px solid var(--line);border-top:2px solid var(--gold);padding:2.2vh 2.6vh;display:flex;flex-direction:column;gap:1.1vh;overflow:auto}
#acbrief h3{font:600 3.2vh var(--fd);margin:0;color:var(--gold2);text-transform:uppercase;letter-spacing:.04em;line-height:1.05}
#acbrief p{font:400 1.5vh/1.45 var(--fu);color:var(--txt);margin:0}
#acbrief .acbt{display:grid;grid-template-columns:16vh 1fr;gap:2vh;align-items:start}
#acbrief .mini{width:16vh;height:16vh;display:grid;grid-template-columns:repeat(8,1fr);border:1px solid var(--line2)}#acbrief .mini b{display:flex;align-items:center;justify-content:center;font-size:1.65vh;line-height:1}
#acbrief dl{display:grid;grid-template-columns:auto 1fr;gap:.8vh 1.6vh;margin:0;font:400 1.45vh var(--fu)}#acbrief dt{color:var(--mute);letter-spacing:.16em;text-transform:uppercase;font-size:1.05vh;align-self:center}#acbrief dd{margin:0;color:#fff}
#acbrief .actip{border-left:2px solid var(--gold);padding:.8vh 1.4vh;background:rgba(226,177,60,.07);font:400 1.5vh/1.45 var(--fu);color:var(--txt)}#acbrief .actip b{display:block;font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);margin-bottom:.4vh}
#acbrief .acgo{margin-top:auto}
#acrank{display:grid;grid-template-columns:auto 1fr auto;gap:1.6vh;align-items:center;padding:1.3vh 1.8vh;margin-bottom:.4vh;border:1px solid var(--line2);background:linear-gradient(90deg,rgba(226,177,60,.12),rgba(10,12,14,.7))}
#acrank b{font:600 3.4vh var(--fd);color:var(--gold2);line-height:1}#acrank span{font:600 1.05vh var(--fu);letter-spacing:.3em;color:var(--mute);text-transform:uppercase}#acrank span strong{display:block;font:600 2vh var(--fd);letter-spacing:.06em;color:var(--txt);margin-top:.3vh}
#acrank .xbar{grid-column:1/-1;margin:0}#acrank em{font:600 1.1vh var(--fu);font-style:normal;letter-spacing:.2em;color:var(--mute);text-align:right}
#achud{position:fixed;left:3vh;top:12vh;z-index:5;min-width:24vh;background:rgba(8,10,12,.84);border:1px solid var(--line,#333);border-left:3px solid #e2b13c;padding:1.3vh 1.9vh;display:flex;flex-direction:column;gap:.45vh;font-family:var(--fu);color:#eee;pointer-events:none}
#achud small{font:600 1vh var(--fu);letter-spacing:.32em;color:#e2b13c}#achud b{font:600 2.3vh var(--fd);letter-spacing:.04em;text-transform:uppercase}#achud span{font-size:1.4vh;letter-spacing:.12em;text-transform:uppercase;color:rgba(238,238,238,.8)}
#achud .acm{display:flex;justify-content:space-between;align-items:center;margin-top:.4vh;padding-top:.6vh;border-top:1px solid rgba(255,255,255,.1);font:600 1.5vh var(--fu);letter-spacing:.16em}#achud .acm i{font-style:normal;color:#e2b13c}
#achud .acst i{font-size:1.6vh}
#acend{display:flex;flex-direction:column;align-items:center;gap:.8vh;margin-top:1.6vh}#acend .acst i{font-size:5vh}#acend small{font:600 1.2vh var(--fu);letter-spacing:.3em;color:rgba(232,226,208,.6);text-transform:uppercase}#acend small b{color:#e2b13c}
`;document.head.appendChild(st);})();
PANES.push('macad');
function renderDrills(){const L=$('aclist'),d=ACAD.load(localStorage),tot=ACAD.totalStars(d),rk=ACAD.rankOf(tot);if(!L)return;L.innerHTML='';
 const pc=rk.next?Math.round((tot-rk.at)/(rk.next.at-rk.at)*100):100;
 L.insertAdjacentHTML('beforeend',`<div id="acrank"><b>${tot}<small style="font-size:1.6vh;color:var(--mute)"> / ${ACAD.MAXSTARS}★</small></b><span>ACADEMY RANK<strong>${rk.name}</strong></span><em>${rk.next?`${rk.next.at-tot}★ TO ${rk.next.name.toUpperCase()}`:'ALL DRILLS MASTERED'}</em><div class="xbar"><i style="width:${pc}%"></i></div></div>`);
 let n=0;for(const [ck,cn,cd] of ACAD.CATS){const ds=ACAD.DRILLS.map((x,i)=>[x,i]).filter(([x])=>x.cat===ck);if(!ds.length)continue;const cs=ds.reduce((a,[x])=>a+((d.res[x.id]||{}).stars||0),0);
  L.insertAdjacentHTML('beforeend',`<div class="acc"><b>${cn}</b><span>${cd}</span><i>${cs} / ${ds.length*3}★</i></div>`);
  for(const [x,i] of ds){n++;const r=d.res[x.id],b=document.createElement('button');b.className='aco b'+(r?' done':'')+(i===acSel?' cur':'');b.dataset.ac=x.id;
   b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small>${x.code} · ${x.goal==='mate'?'CHECKMATE':x.goal==='promote'?'PROMOTE':'HOLD THE DRAW'}</small>${x.name}</span><b class="acd">${'<s>■</s>'.repeat(x.diff)}${'□'.repeat(5-x.diff)}</b>${acStars(r?r.stars:0)}`;
   b.onclick=e=>{e.stopPropagation();UIS('select');acSel=i;renderAcad();};L.appendChild(b);}}
 const x=ACAD.DRILLS[acSel],r=d.res[x.id],att=d.att[x.id]||0;
 $('acbrief').innerHTML=`<div class="cpk">${x.code} · ${ACAD.CATS.find(c=>c[0]===x.cat)[1].toUpperCase()}</div><h3>${x.name}</h3><div class="acbt">${miniBoard(x.fen)}<dl><dt>Objective</dt><dd>${acGoalTxt(x)}</dd><dt>You play</dt><dd>${x.side==='w'?'White':'Black'}, to move</dd><dt>Par</dt><dd>${x.goal==='hold'?'Survive '+x.hold+' moves':x.par+' moves for ★★★ · '+Math.ceil(x.par*1.5)+' for ★★'}</dd><dt>Opponent</dt><dd>${LEVELS[x.lvl].name}</dd><dt>Your best</dt><dd>${r?acStars(r.stars)+(x.goal==='hold'?' held':` ${r.best} moves`):att?att+' attempt'+(att>1?'s':'')+', not yet cleared':'Not attempted'}</dd></dl></div>
 <p>${x.brief}</p><div class="actip"><b>INSTRUCTOR'S TIP</b>${x.tip}</div><button class="b cpgo acgo" id="acgo">${r?'Train again':'Start drill'}</button>`;
 $('acnote').textContent=`${Object.keys(d.res).length} of ${ACAD.DRILLS.length} drills cleared · ${tot} of ${ACAD.MAXSTARS} stars`;
 $('acgo').onclick=e=>{e.stopPropagation();UIS('ok');const go=()=>acStart(x.id);if(menuPaused())confirmBox('Academy','Abandon this game?','Starting a drill replaces the game in progress.','Abandon',go);else go();};}
XRENDER.macad=()=>renderAcad();
function acPill(){const e=$('macn');if(!e)return;const d=ACAD.load(localStorage),t=ACAD.totalStars(d);e.textContent=t?t+'★':'NEW';}
bind('mbacad',()=>showPane('macad'));
function acHud(){if(!ACD)return;let el=$('achud');if(!el){el=document.createElement('div');el.id='achud';document.body.appendChild(el);}const x=ACD.d,m=acMoves();
 const lim=x.goal==='hold'?`${Math.min(m,x.hold)} / ${x.hold}`:`${m} · PAR ${x.par}`;const st=x.goal==='hold'?3:m<=x.par?3:m<=Math.ceil(x.par*1.5)?2:1;
 el.innerHTML=`<small>ACADEMY · ${x.code}</small><b>${x.name}</b><span>${acGoalTxt(x)}</span><div class="acm"><i>${x.goal==='hold'?'HELD':'MOVES'} ${lim}</i>${acStars(st)}</div>`;}
function acClear(){if(ACD&&ACD.lvl!=null)lvl=ACD.lvl;ACD=null;$('achud')?.remove();}
function acStart(id,fo){const x=acDr(id);if(!x)return;acClear();startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('ACADEMY · '+x.code,()=>{const keep=lvl;lvl=x.lvl;acNext=true;const yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;newGame(x.side,fo||x.fen,yf,ef);ACD={d:x,lvl:keep,done:null,t0:performance.now()};
  setChapter('ACADEMY · '+x.name.toUpperCase());setStatus(`${x.code} · ${acGoalTxt(x).toUpperCase()}`);acHud();});}
{const _ng=newGame;newGame=function(...a){if(!acNext)acClear();acNext=false;return _ng.apply(this,a);};}
function acFinish(ok,why){if(!ACD||ACD.done)return;ACD.done={ok,why};over=true;cancelEngine();setTimeout(()=>{busy=false;showEnd(why,ok?'DRILL COMPLETE':'DRILL FAILED');},1400);}
{const _am=applyMove;applyMove=function(...a){const r=_am.apply(this,a);try{if(r!==false&&ACD&&!ACD.done&&MODE==='duel'){const x=ACD.d,mv=lastMv,m=acMoves();acHud();
  if(x.goal==='promote'){if(mv&&mv.promotion&&mv.color===you)acFinish(true,`${mv.san} · PAWN PROMOTED IN ${m} MOVE${m===1?'':'S'}`);
   else if(!G.board().flat().some(p=>p&&p.type==='p'&&p.color===you))acFinish(false,'YOUR LAST PAWN WAS LOST');}
  if(!ACD.done&&!G.isGameOver()&&x.goal==='hold'&&mv.color===you&&m>=x.hold)acFinish(true,`HELD FOR ${m} MOVES · THE ATTACK RUNS OUT OF STEAM`);
  if(!ACD.done&&!G.isGameOver()&&x.goal!=='hold'&&mv.color!==you&&m>=ACAD.limitOf(x))acFinish(false,`OUT OF TIME · ${m} MOVES WITHOUT ${x.goal==='mate'?'MATE':'A QUEEN'}`);}}catch(e){console.warn(e);}return r;};}
{const _se=showEnd;showEnd=function(line,sub){if(!ACD||RPL)return _se(line,sub);
 // a drill ends once: when the drill's own result (e.g. last pawn lost) and the game's result (K v K draw) both arrive, the second is ignored
 if(ACD.shown)return;ACD.shown=true;const x=ACD.d,m=acMoves();let ok;
 if(ACD.done){ok=ACD.done.ok;if(!/^DRILL /.test(sub||'')){sub=ok?'DRILL COMPLETE':'DRILL FAILED';if(ACD.done.why)line=ACD.done.why;}}else if(x.goal==='mate')ok=sub==='VICTORY';else if(x.goal==='hold')ok=sub==='DRAW';else ok=false;
 if(!ACD.done){ACD.done={ok};line=ok?(x.goal==='mate'?`CHECKMATE IN ${m} MOVE${m===1?'':'S'}`:'DRAW SECURED · '+line.split('·').pop().trim()):(sub==='DRAW'?'DRAW · THE ADVANTAGE SLIPPED AWAY':sub==='DEFEAT'?'YOUR KING FELL':line);sub=ok?'DRILL COMPLETE':'DRILL FAILED';}
 const res=ACAD.record(localStorage,x.id,ok,m);ACD.res=res;_se(line,sub);
 $('endh').textContent='ACADEMY · '+x.name.toUpperCase();const nx=$('endnext'),nd=ACAD.nextDrill(x.id);for(const k of ['op','coop','pz','war','story','rpl'])delete nx.dataset[k];
 nx.style.display='';nx.dataset.acad=ok&&nd?nd.id:x.id;nx.textContent=ok&&nd?'NEXT DRILL':'RETRY DRILL';
 let el=$('acend');if(!el){el=document.createElement('div');el.id='acend';$('endsub').after(el);}const rk=ACAD.rankOf(res.total);
 el.innerHTML=ok?`${acStars(res.stars)}<small>${x.goal==='hold'?'DRAW HELD':m+' MOVE'+(m===1?'':'S')+' · PAR '+x.par}${res.better&&!res.fresh?' · <b>NEW BEST</b>':''}${res.fresh?' · <b>FIRST CLEAR</b>':''} · ACADEMY RANK <b>${rk.name.toUpperCase()}</b></small>`:`${acStars(0)}<small>TIP · ${x.tip}</small>`;
 window.__acEnd={ok,stars:res.stars,m,next:nx.dataset.acad};};}
{const _he=hideEnd;hideEnd=function(){$('acend')?.remove();return _he();};}
$('endnext').addEventListener('click',e=>{const v=$('endnext').dataset.rk;if(!v)return;e.stopImmediatePropagation();delete $('endnext').dataset.rk;hideEnd();hideMenu();RK.open(v);},true);
$('endnext').addEventListener('click',e=>{const id=$('endnext').dataset.acad;if(!id)return;e.stopImmediatePropagation();delete $('endnext').dataset.acad;hideEnd();acStart(id);},true);
{const _sm=showMenu;showMenu=function(...a){const r=_sm.apply(this,a);try{acPill();}catch(e){}return r;};}
setTimeout(()=>{try{acPill();}catch(e){}},0);
Object.assign(window.__dbg,{acad:{start:acStart,state:()=>ACD&&{id:ACD.d.id,moves:acMoves(),done:ACD.done,res:ACD.res},load:()=>ACAD.load(localStorage),drills:()=>ACAD.DRILLS.map(x=>x.id),end:()=>window.__acEnd||null,render:renderAcad,sel:i=>{acSel=i;renderAcad();}}});

// ================= 2.1 Puzzle Rush =================
let acTab='drills',ruSel=0,RU=null,ruNext=false,ruTO=null;
(function ruCss(){const st=document.createElement('style');st.textContent=`
.actabs{display:flex;gap:.8vh;margin:-.4vh 0 1.4vh}.actabs button{font:600 1.25vh var(--fu)!important;letter-spacing:.28em!important;text-transform:uppercase;padding:1vh 2.2vh!important;background:rgba(10,12,14,.7)!important;border:1px solid var(--line)!important;color:var(--mute)!important;height:auto!important}
.actabs button.on{color:#14110a!important;background:linear-gradient(180deg,var(--gold2),var(--gold))!important;border-color:var(--gold)!important}.actabs button:not(.on):hover{color:var(--txt)!important;border-color:var(--line2)!important}
.aco .rub{font:600 2.4vh var(--fd);color:var(--gold2);text-align:right}.aco .rub small{display:inline;margin:0 .5vh 0 0;color:var(--mute);font:600 .95vh var(--fu);letter-spacing:.24em}
#acbrief table{width:100%;border-collapse:collapse;font:400 1.35vh var(--fu)}#acbrief th{font:600 .95vh var(--fu);letter-spacing:.24em;color:var(--mute);text-align:left;padding:.4vh 0;border-bottom:1px solid var(--line)}#acbrief td{padding:.5vh 0;border-bottom:1px solid rgba(255,255,255,.05);color:var(--txt)}#acbrief td b{color:var(--gold2)}
#achud .rut{font:600 4.6vh var(--fd);line-height:1;letter-spacing:.04em;color:#fff;display:flex;justify-content:space-between;align-items:baseline;margin-top:.3vh}#achud .rut i{font-style:normal;font-size:1.3vh;letter-spacing:.24em;color:#e2b13c;font-family:var(--fu)}
#achud .rut.low{color:#ff6b5b}#achud .rux{letter-spacing:.3em;color:#ff6b5b;font-size:1.6vh}#achud .rux s{text-decoration:none;color:rgba(255,255,255,.18)}
#achud{transition:border-color .25s,box-shadow .25s}#achud.ok{border-left-color:#5fd07a;box-shadow:0 0 3vh rgba(95,208,122,.35)}#achud.bad{border-left-color:#ff5b4b;box-shadow:0 0 3vh rgba(255,91,75,.4)}
#acend .rusc{font:600 9vh var(--fd);line-height:1;color:#f0d18c;text-shadow:0 0 3vh rgba(240,209,140,.35)}
`;document.head.appendChild(st);})();
function acTabs(){const pn=$('macad');if(!pn||pn.querySelector('.actabs'))return;const t=document.createElement('div');t.className='actabs';t.innerHTML='<button class="b" data-act="drills">Endgame drills</button><button class="b" data-act="rush">Puzzle rush</button><button class="b" data-act="open">Opening lab</button><button class="b" data-act="tac">Tactics</button><button class="b" data-act="mist">Mistakes</button>';pn.querySelector('h2').after(t);
 t.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();UIS('select');acTab=b.dataset.act;renderAcad();});}
function renderAcad(){acTabs();document.querySelectorAll('#macad .actabs button').forEach(b=>b.classList.toggle('on',b.dataset.act===acTab));if(acTab==='rush')renderRush();else if(acTab==='open')renderOL();else if(acTab==='tac')renderTac();else if(acTab==='mist')renderMist();else renderDrills();}
const ruClock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function renderRush(){const L=$('aclist');if(!L)return;const d=RUSH.load(localStorage);L.innerHTML='';const bestAll=Math.max(0,...Object.values(d.best));
 L.insertAdjacentHTML('beforeend',`<div id="acrank"><b>${bestAll}<small style="font-size:1.6vh;color:var(--mute)"> PTS</small></b><span>BEST RUSH GRADE<strong>${RUSH.grade(bestAll)}</strong></span><em>${d.runs} RUN${d.runs===1?'':'S'} · ${PUZZLES.length} PUZZLES</em></div>`);
 L.insertAdjacentHTML('beforeend',`<div class="acc"><b>Modes</b><span>Mate in one scores 1 point, mate in two scores 2</span><i>3 STRIKES</i></div>`);
 RUSH.MODES.forEach((m,i)=>{const b=document.createElement('button');b.className='aco b'+(i===ruSel?' cur':'')+(d.best[m.id]?' done':'');b.dataset.ru=m.id;
  b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small>${m.code}</small>${m.name}</span><b class="acd">${m.time?ruClock(m.time):'NO CLOCK'}</b><b class="rub"><small>BEST</small>${d.best[m.id]||0}</b>`;
  b.onclick=e=>{e.stopPropagation();UIS('select');ruSel=i;renderRush();};L.appendChild(b);});
 const m=RUSH.MODES[ruSel],h=d.hist.filter(x=>x.mode===m.id).slice(0,5);
 $('acbrief').innerHTML=`<div class="cpk">${m.code} · PUZZLE RUSH</div><h3>${m.name}</h3><p>${m.brief}</p><dl><dt>Clock</dt><dd>${m.time?ruClock(m.time)+' for the whole run':'None'}</dd><dt>Strikes</dt><dd>${m.strikes} wrong moves end the run</dd><dt>Scoring</dt><dd>Mate in 1: any mating move, 1 pt · Mate in 2: the key first move, 2 pts</dd><dt>Your best</dt><dd>${d.best[m.id]?`<b style="color:var(--gold2)">${d.best[m.id]} pts</b> · ${RUSH.grade(d.best[m.id])}`:'No runs yet'}</dd></dl>
 ${h.length?`<table><tr><th>RECENT</th><th>SCORE</th><th>SOLVED</th><th>TIME</th></tr>${h.map(x=>`<tr><td>${x.date||''}</td><td><b>${x.score}</b></td><td>${x.solved}</td><td>${ruClock(x.ms/1000)}</td></tr>`).join('')}</table>`:`<div class="actip"><b>HOW IT WORKS</b>Every puzzle is white to move. Find the mate, or the first move of the mate in two. A wrong move costs a strike and shows you the answer.</div>`}
 <button class="b cpgo acgo" id="acgo">Start run</button>`;
 $('acnote').textContent=`${d.runs} run${d.runs===1?'':'s'} played · best ${bestAll} pts`;
 $('acgo').onclick=e=>{e.stopPropagation();UIS('ok');const go=()=>rushStart(m.id);if(menuPaused())confirmBox('Puzzle Rush','Abandon this game?','Starting a rush replaces the game in progress.','Abandon',go);else go();};}
function rushClear(){if(ruTO){clearInterval(ruTO);ruTO=null;}RU=null;}
function rushStart(id){const m=RUSH.MODES.find(x=>x.id===id)||RUSH.MODES[0];acClear();rushClear();startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading(m.code,()=>{RU={m,list:RUSH.order(PUZZLES,Date.now()&0x7fffffff),i:0,score:0,solved:0,strikes:0,t0:performance.now(),dl:m.time?performance.now()+m.time*1000:0,lock:false,ended:false,lvl:lvl};rushLoad();
  ruTO=setInterval(()=>{if(!RU||RU.ended){clearInterval(ruTO);ruTO=null;return;}ruHud();if(RU.dl&&performance.now()>RU.dl&&!RU.lock&&!busy)rushEnd('TIME UP');},200);});}
function rushLoad(){if(!RU)return;const p=RU.list[RU.i];if(!p)return rushEnd('EVERY PUZZLE CLEARED');ruNext=true;const yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;
 newGame('w',p.fen,yf,ef);RU.cur=p;RU.lock=false;setChapter('PUZZLE RUSH · '+RU.m.name.toUpperCase());setStatus(`PUZZLE ${RU.i+1} · WHITE TO MOVE · MATE IN ${p.n}`);ruHud();}
function ruHud(fl){if(!RU)return;let el=$('achud');if(!el){el=document.createElement('div');el.id='achud';document.body.appendChild(el);}
 const tl=RU.dl?Math.max(0,(RU.dl-performance.now())/1000):null,p=RU.cur;
 el.innerHTML=`<small>PUZZLE RUSH · ${RU.m.code}</small><div class="rut${tl!=null&&tl<20?' low':''}">${RU.score}<i>${tl!=null?ruClock(Math.ceil(tl)):'NO CLOCK'}</i></div><span>Puzzle ${RU.i+1} · Mate in ${p?p.n:'-'}</span><div class="acm"><i>${RU.solved} SOLVED</i><span class="rux">${'✕'.repeat(RU.strikes)}<s>${'✕'.repeat(Math.max(0,RU.m.strikes-RU.strikes))}</s></span></div>`;
 if(fl){el.classList.remove('ok','bad');void el.offsetWidth;el.classList.add(fl);setTimeout(()=>el.classList.remove(fl),700);}}
function rushAfter(fn,ms){setTimeout(function go(){if(!RU||RU.ended)return;if(busy)return setTimeout(go,80);fn();},ms);}
function rushEnd(why){if(!RU||RU.ended||RU.endq)return;RU.endq=true;over=true;try{const pr=$('promo');pr.classList.remove('live');pr.style.opacity=0;}catch(e){}cancelEngine();RU.why=why;setTimeout(()=>{busy=false;showEnd(why,RU.score>=5?'RUSH COMPLETE':'RUSH FAILED');},why==='TIME UP'?300:900);}
{const _ng=newGame;newGame=function(...a){if(!ruNext)rushClear();ruNext=false;return _ng.apply(this,a);};}
{const _ai=askAI;askAI=function(...a){if(RU)return;return _ai.apply(this,a);};}
// mate stamp on sim time, with a wall-clock fallback so slow frames never let the end card arrive first
function drMate(S){let done=0;const go=()=>{if(done++||!drOn())return;const t0=performance.now();const fire=()=>{if(DRM.fl>.05&&performance.now()-t0<1400)return setTimeout(fire,60);// let the blast flash clear first
  if(+(endEl.style.opacity||0)>.3)return;// the end card already says it; never double-stamp under it
  drStamp('CHECKMATE','THE KING HAS FALLEN',true);if(drFx()){DRM.dram=1;DRM.ab=1.1;DRM.fl=Math.max(DRM.fl,.12);}};fire();};at(S,0,()=>{},go);setTimeout(go,2400);}
{const _fi=finale;finale=function(...a){if(RU)return;return _fi.apply(this,a);};}
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am.apply(this,arguments);try{if(r!==false&&RU&&!RU.ended&&byPlayer&&!RU.lock&&MODE==='duel'){const p=RU.cur,mv=lastMv;RU.lock=true;
  if(RUSH.correct(p,mv.san,G.isCheckmate())){RU.score+=RUSH.points(p);RU.solved++;ruHud('ok');setStatus(`CORRECT · ${mv.san} · +${RUSH.points(p)} · SCORE ${RU.score}`);UIS('ok');RU.i++;rushAfter(rushLoad,900);}
  else{RU.strikes++;ruHud('bad');setStatus(`WRONG · ${mv.san} · THE KEY WAS ${p.sol[0]} · STRIKE ${RU.strikes} OF ${RU.m.strikes}`);RU.i++;if(RU.strikes>=RU.m.strikes)rushAfter(()=>rushEnd('THREE STRIKES'),1300);else rushAfter(rushLoad,1700);}}}catch(e){console.warn(e);}return r;};}
{const _se=showEnd;showEnd=function(line,sub){if(!RU||RPL)return _se(line,sub);const first=!RU.ended;RU.ended=true;if(ruTO){clearInterval(ruTO);ruTO=null;}
 if(first){RU.why=RU.why||'RUN ABANDONED';const ms=performance.now()-RU.t0;RU.res=RUSH.record(localStorage,RU.m.id,RU.score,RU.solved,ms,new Date().toISOString().slice(0,10));line=`${RU.why} · ${RU.solved} PUZZLE${RU.solved===1?'':'S'} SOLVED · ${RU.strikes} STRIKE${RU.strikes===1?'':'S'}`;sub=RU.score>=5?'RUSH COMPLETE':'RUSH FAILED';}
 _se(line,sub);$('achud')?.remove();$('endh').textContent='PUZZLE RUSH · '+RU.m.name.toUpperCase();$('endres').textContent='RUN OVER';
 const nx=$('endnext');for(const k of ['op','coop','pz','war','story','rpl','acad'])delete nx.dataset[k];nx.style.display='';nx.dataset.rush=RU.m.id;nx.textContent='RUN AGAIN';
 let el=$('acend');if(!el){el=document.createElement('div');el.id='acend';$('endsub').after(el);}const R=RU.res;
 el.innerHTML=`<div class="rusc">${RU.score}</div><small>POINTS · GRADE <b>${RUSH.grade(RU.score).toUpperCase()}</b> · ${R.isBest?'<b>NEW PERSONAL BEST</b>':'BEST '+R.best}</small>`;
 window.__ruEnd={score:RU.score,solved:RU.solved,strikes:RU.strikes,best:R.best,isBest:R.isBest,why:RU.why};};}
$('endnext').addEventListener('click',e=>{const id=$('endnext').dataset.rush;if(!id)return;e.stopImmediatePropagation();delete $('endnext').dataset.rush;hideEnd();rushStart(id);},true);
Object.assign(window.__dbg,{rush:{start:rushStart,state:()=>RU&&{mode:RU.m.id,i:RU.i,score:RU.score,solved:RU.solved,strikes:RU.strikes,ended:RU.ended,cur:RU.cur&&{...RU.cur},dl:RU.dl?RU.dl-performance.now():0},expire:()=>{if(RU)RU.dl=performance.now()-1;},end:()=>window.__ruEnd||null,load:()=>RUSH.load(localStorage),tab:t=>{acTab=t;renderAcad();},sel:i=>{ruSel=i;renderRush();}}});
const promoOff=()=>{const pr=$('promo');if(pr&&pr.classList.contains('live')){pr.classList.remove('live');pr.style.opacity=0;}};
{const _ng=newGame;newGame=function(...a){promoOff();return _ng.apply(this,a);};}
{const _se=showEnd;showEnd=function(...a){promoOff();const nx=$('endnext');if(!ACD)delete nx.dataset.acad;if(!RU)delete nx.dataset.rush;if(!ACD&&!RU)$('acend')?.remove();return _se.apply(this,a);};}

// ================= 2.2 Opening Lab =================
let OL=null,olNext=false,olSel=0;
(function olCss(){const st=document.createElement('style');st.textContent=`
#aclist .aco.ol{grid-template-columns:4.5vh minmax(0,1fr) 9vh 9vh}
.aco .olsd{display:inline-block;width:1.1vh;height:1.1vh;border-radius:50%;margin-right:.7vh;vertical-align:middle;border:1px solid rgba(255,255,255,.5)}.aco .olsd.w{background:#f1ead8}.aco .olsd.b{background:#111}
.aco .olst{font:600 1vh var(--fu);letter-spacing:.22em;color:#7fd08f;text-align:right}
#acbrief .olline{font:500 1.35vh/1.5 var(--fu);letter-spacing:.04em;color:var(--txt);background:rgba(255,255,255,.035);border:1px solid var(--line);padding:.6vh 1.2vh;word-spacing:.15em}
#acbrief .mini{grid-template-rows:repeat(8,1fr)}.acbt:has(.mini.ol){grid-template-columns:13.5vh 1fr}#acbrief .mini.ol{width:13.5vh;height:13.5vh}#acbrief .mini.flip,#acbrief .mini.flip b{transform:rotate(180deg)}
#acbrief .olline b{color:var(--gold2);font-weight:600}
#acbrief .olbtns{display:grid;grid-template-columns:1fr 1fr;gap:1vh;margin-top:auto}#acbrief .olbtns .acgo{margin-top:0}
#acbrief .olbtns .olstudy{background:rgba(10,12,14,.8)!important;color:var(--gold2)!important;border:1px solid var(--gold)!important}
#achud.olh{max-width:40vh}#achud .olnote{font:400 1.45vh/1.45 var(--fu);letter-spacing:.02em;text-transform:none;color:#e9e3d2;border-left:2px solid #e2b13c;padding:.4vh 0 .4vh 1.1vh;margin-top:.4vh}
#achud .olnote em{display:block;font:600 .95vh var(--fu);font-style:normal;letter-spacing:.3em;color:#e2b13c;margin-bottom:.3vh}
#achud .olbar{height:.45vh;background:rgba(255,255,255,.1);margin-top:.5vh}#achud .olbar i{display:block;height:100%;background:linear-gradient(90deg,#c9962e,#f0d18c);transition:width .35s}
#achud .olseq{font:500 1.25vh var(--fu);letter-spacing:.06em;text-transform:none;color:rgba(238,238,238,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl;text-align:left}
`;document.head.appendChild(st);})();
function renderOL(){const L=$('aclist');if(!L)return;const d=OLB.load(localStorage),tot=OLB.totalStars(d);L.innerHTML='';
 const done=Object.keys(d.res).length;
 L.insertAdjacentHTML('beforeend',`<div id="acrank"><b>${tot}<small style="font-size:1.6vh;color:var(--mute)"> / ${OLB.MAXSTARS}★</small></b><span>OPENING REPERTOIRE<strong>${done} of ${OLB.LINES.length} lines drilled</strong></span><em>${Object.keys(d.studied).length} STUDIED</em><div class="xbar"><i style="width:${Math.round(tot/OLB.MAXSTARS*100)}%"></i></div></div>`);
 for(const [sd,cn,cdesc] of [['w','As White','Openings where you make the first move'],['b','As Black','Replies to 1.e4 and 1.d4']]){const ls=OLB.LINES.map((l,i)=>[l,i]).filter(([l])=>l.side===sd);const cs=ls.reduce((a,[l])=>a+((d.res[l.id]||{}).stars||0),0);
  L.insertAdjacentHTML('beforeend',`<div class="acc"><b>${cn}</b><span>${cdesc}</span><i>${cs} / ${ls.length*3}★</i></div>`);
  for(const [l,i] of ls){const r=d.res[l.id],b=document.createElement('button');b.className='aco ol b'+(r?' done':'')+(i===olSel?' cur':'');b.dataset.ol=l.id;
   b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small><i class="olsd ${l.side}"></i>${OLB.lineText(l,4)} …</small>${l.name}</span><b class="acd">${'<s>■</s>'.repeat(l.diff)}${'□'.repeat(5-l.diff)}</b>${r?acStars(r.stars):d.studied[l.id]?'<b class="olst">STUDIED</b>':acStars(0)}`;
   b.onclick=e=>{e.stopPropagation();UIS('select');olSel=i;renderOL();};L.appendChild(b);}}
 const l=OLB.LINES[olSel],r=d.res[l.id],att=d.att[l.id]||0,fin=new Chess();for(const m of l.moves)fin.move(m);
 $('acbrief').innerHTML=`<div class="cpk">OPENING LAB · ${l.side==='w'?'AS WHITE':'AS BLACK'}</div><h3>${l.name}</h3><div class="acbt">${miniBoard(fin.fen()).replace('class="mini"','class="mini ol'+(l.side==='b'?' flip':'')+'"')}<dl><dt>Variation</dt><dd>${l.sub}</dd><dt>You play</dt><dd>${l.side==='w'?'White':'Black'}</dd><dt>Length</dt><dd>${OLB.myMoves(l)} of your moves · ${l.moves.length} in total</dd><dt>Difficulty</dt><dd>${['','Beginner','Club','Intermediate','Advanced','Expert'][l.diff]}</dd><dt>Your best</dt><dd>${r?acStars(r.stars)+` ${r.mis} mistake${r.mis===1?'':'s'}`:att?att+' attempt'+(att>1?'s':''):'Not yet drilled'}</dd></dl></div>
 <p>${l.brief}</p><div class="olline">${OLB.lineText(l).replace(/(\d+\.)/g,'<b>$1</b>')}</div>
 <div class="olbtns"><button class="b cpgo acgo olstudy" id="olstudy">Study line</button><button class="b cpgo acgo" id="acgo">Drill line</button></div>`;
 $('acnote').textContent=`${done} of ${OLB.LINES.length} lines drilled · ${tot} of ${OLB.MAXSTARS} stars · Study shows every move, Drill tests your memory`;
 const go=mode=>e=>{e.stopPropagation();UIS('ok');const f=()=>olStart(l.id,mode);if(menuPaused())confirmBox('Opening Lab','Abandon this game?','Starting a line replaces the game in progress.','Abandon',f);else f();};
 $('olstudy').onclick=go('study');$('acgo').onclick=go('drill');}
const olExp=()=>OL&&OL.l.moves[OL.ply];
function olMoveOf(san){return G.moves({verbose:true}).find(x=>OLB.clean(x.san)===OLB.clean(san));}
function olHud(fl){if(!OL)return;let el=$('achud');if(!el){el=document.createElement('div');el.id='achud';document.body.appendChild(el);}el.classList.add('olh');
 const l=OL.l,mine=OLB.myMoves(l),done=l.moves.slice(0,OL.ply).filter((m,i)=>(i%2===0)===(l.side==='w')).length;
 const myTurnNow=OL.ply<l.moves.length&&((OL.ply%2===0)===(l.side==='w'));let note='';
 if(OL.mode==='study'&&myTurnNow)note=`<div class="olnote"><em>NEXT · ${olNum(OL.ply)}${olExp()}</em>${l.notes[OL.ply]}</div>`;
 else if(OL.last!=null&&l.notes[OL.last])note=`<div class="olnote"><em>WHY ${olNum(OL.last)}${l.moves[OL.last]}</em>${l.notes[OL.last]}</div>`;
 el.innerHTML=`<small>OPENING LAB · ${OL.mode==='study'?'STUDY':'DRILL'}</small><b>${l.name}</b><span class="olseq">${OL.ply?OLB.lineText(l,OL.ply):'Start position'}</span><div class="olbar"><i style="width:${Math.round(done/mine*100)}%"></i></div><div class="acm"><i>MOVE ${Math.min(done+(myTurnNow?1:0),mine)} / ${mine}</i>${OL.mode==='drill'?acStars(OLB.starsFor(OL.mis)):`<span>${OL.mis} MISS${OL.mis===1?'':'ES'}</span>`}</div>${note}`;
 if(fl){el.classList.remove('ok','bad');void el.offsetWidth;el.classList.add(fl);setTimeout(()=>el.classList.remove(fl),700);}}
const olNum=i=>(i/2|0)+1+(i%2?'… ':'. ');
function olClear(){if(OL){OL=null;$('achud')?.remove();}}
function olAfter(fn,ms){setTimeout(function go(){if(!OL||OL.done)return;if(busy)return setTimeout(go,80);fn();},ms);}
function olStart(id,mode){const l=OLB.LINES.find(x=>x.id===id);if(!l)return;acClear();rushClear();olClear();startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('OPENING LAB · '+l.name.toUpperCase(),()=>{const yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;
  OL={l,mode,ply:0,mis:0,here:0,last:null,auto:false,done:false,t0:performance.now()};olNext=true;newGame(l.side,undefined,yf,ef);
  setChapter('OPENING LAB · '+l.name.toUpperCase());setStatus(mode==='study'?'STUDY · FOLLOW THE HIGHLIGHTED MOVES':'DRILL · PLAY THE LINE FROM MEMORY');olHud();olAfter(olAdvance,600);});}
function olAdvance(){if(!OL||OL.done)return;const l=OL.l;if(OL.ply>=l.moves.length)return olFinish();
 if(G.turn()===you){if(OL.mode==='study')olShow();olHud();return;}
 olAfter(()=>{if(!OL||OL.done||G.turn()===you)return;const m=olMoveOf(olExp());if(!m)return olFinish();OL.auto=true;let r;try{r=applyMove({from:m.from,to:m.to,promotion:m.promotion},true);}finally{OL.auto=false;}
  if(r!==false){OL.ply++;olHud();olAfter(olAdvance,250);}},OL.ply?700:300);}
function olShow(){const m=olMoveOf(olExp());if(m)showHint(m.from,m.to);setStatus(`${OL.mode==='study'?'STUDY':'HINT'} · PLAY ${olNum(OL.ply)}${olExp()}`);}
function olFinish(){if(!OL||OL.done)return;OL.done=true;over=true;cancelEngine();try{setStatus('LINE COMPLETE · '+OL.l.name.toUpperCase());}catch(e){}setTimeout(()=>{busy=false;showEnd('LINE COMPLETE','LINE COMPLETE');},1100);}
{const _ng=newGame;newGame=function(...a){if(!olNext)olClear();olNext=false;return _ng.apply(this,a);};}
{const _ai=askAI;askAI=function(...a){if(OL)return;return _ai.apply(this,a);};}
{const _am=applyMove;applyMove=function(o,byPlayer){if(!OL||OL.auto||OL.done||!byPlayer||MODE!=='duel'||typeof o!=='object')return _am.apply(this,arguments);
 const exp=olExp(),m=G.moves({verbose:true}).find(x=>x.from===o.from&&x.to===o.to&&(!o.promotion||x.promotion===o.promotion));if(!m)return false;
 if(OLB.clean(m.san)!==OLB.clean(exp)){OL.mis++;OL.here++;sel=null;UIS('deny');olHud('bad');
  setStatus(`NOT IN THE LINE · ${m.san} · ${OL.mode==='study'||OL.here>=2?'THE BOOK MOVE IS '+exp:'TRY AGAIN'}`);if(OL.mode==='study'||OL.here>=2)setTimeout(()=>{if(OL&&!OL.done&&G.turn()===you)olShow();},30);drawHL();return false;}
 const r=_am.apply(this,arguments);if(r!==false){OL.last=OL.ply;OL.ply++;OL.here=0;UIS('ok');olHud('ok');setTimeout(()=>{if(OL&&!OL.done)setStatus(`BOOK · ${olNum(OL.last)}${m.san}`);},20);olAfter(olAdvance,450);}return r;};}
$('bhint').addEventListener('click',e=>{if(!OL||OL.done)return;e.stopImmediatePropagation();if(G.turn()!==you||busy)return;if(OL.mode==='drill'){OL.mis++;OL.here=Math.max(OL.here,2);}olShow();olHud();},true);
{const _se=showEnd;showEnd=function(line,sub){const nx=$('endnext');if(!OL)delete nx.dataset.ol;if(!OL||RPL)return _se(line,sub);const l=OL.l;OL.done=true;
 const full=OL.ply>=l.moves.length,res=full?OLB.record(localStorage,l.id,OL.mode,OL.mis):{stars:0};OL.res=res;
 const nl=OLB.nextLine(l.id);line=full?`${l.name.toUpperCase()} · ${OLB.myMoves(l)} BOOK MOVES · ${OL.mis} MISTAKE${OL.mis===1?'':'S'}`:'LINE ABANDONED';sub=full?(OL.mode==='study'?'LINE STUDIED':'LINE COMPLETE'):'LINE FAILED';
 _se(line,sub);$('achud')?.remove();$('endh').textContent='OPENING LAB · '+(OL.mode==='study'?'STUDY':'DRILL');
 for(const k of ['op','coop','pz','war','story','rpl','acad','rush'])delete nx.dataset[k];nx.style.display='';
 if(OL.mode==='study'){nx.dataset.ol=l.id+':drill';nx.textContent='DRILL THIS LINE';}else if(res.stars===3&&nl){nx.dataset.ol=nl.id+':study';nx.textContent='NEXT LINE';}else{nx.dataset.ol=l.id+':drill';nx.textContent='DRILL AGAIN';}
 let el=$('acend');if(!el){el=document.createElement('div');el.id='acend';$('endsub').after(el);}
 el.innerHTML=OL.mode==='study'?`<small>${OLB.lineText(l)}</small><small>NOW PLAY IT FROM MEMORY IN <b>DRILL</b> MODE TO EARN STARS</small>`:`${acStars(res.stars)}<small>${OL.mis?OL.mis+' MISTAKE'+(OL.mis===1?'':'S'):'FLAWLESS'}${res.fresh?' · <b>FIRST CLEAR</b>':res.better?' · <b>NEW BEST</b>':''} · REPERTOIRE <b>${res.total} / ${OLB.MAXSTARS}★</b></small>`;
 window.__olEnd={id:l.id,mode:OL.mode,mis:OL.mis,stars:res.stars,next:nx.dataset.ol};};}
$('endnext').addEventListener('click',e=>{const v=$('endnext').dataset.ol;if(!v)return;e.stopImmediatePropagation();delete $('endnext').dataset.ol;const [id,mode]=v.split(':');hideEnd();const i=OLB.LINES.findIndex(x=>x.id===id);if(i>=0)olSel=i;olStart(id,mode);},true);
Object.assign(window.__dbg,{ol:{start:olStart,state:()=>OL&&{id:OL.l.id,mode:OL.mode,ply:OL.ply,mis:OL.mis,done:OL.done,exp:olExp(),side:OL.l.side,len:OL.l.moves.length},load:()=>OLB.load(localStorage),lines:()=>OLB.LINES.map(l=>({id:l.id,side:l.side,moves:l.moves})),end:()=>window.__olEnd||null,sel:i=>{olSel=i;acTab='open';renderAcad();}}});

// ================= 2.3 Field Orders: daily + weekly orders with XP rewards =================
(function orCss(){const st=document.createElement('style');st.textContent=`
#mord{width:min(136vh,90vw)}#mord .cpw{grid-template-columns:minmax(0,1fr) 54vh;height:auto;flex:1;min-height:0}#mord #orlist,#mord #orbrief{min-height:0}
#orlist{display:flex;flex-direction:column;gap:.6vh;overflow:auto;padding-right:.6vh}
#orsum{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.6vh 2.2vh;background:linear-gradient(90deg,rgba(216,179,106,.13),rgba(10,12,14,.75) 60%);border:1px solid var(--line);border-left:3px solid var(--gold);padding:1vh 2vh}
#orsum>b{font:400 4.2vh/1 var(--fd);color:var(--gold2)}#orsum>b small{font-size:2vh;color:var(--mute)}
#orsum span{font:600 1.05vh var(--fu);letter-spacing:.3em;color:var(--mute);text-transform:uppercase}#orsum span strong{display:block;font:600 2vh var(--fd);letter-spacing:.06em;color:var(--txt);margin-top:.3vh}
#orsum em{font:600 1.1vh var(--fu);font-style:normal;letter-spacing:.2em;color:var(--mute);text-align:right;text-transform:uppercase;line-height:1.7}#orsum em b{color:var(--gold2);font-weight:600}
#orsum .orpips{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:.6vh}#orsum .orpips i{height:.5vh;background:rgba(236,226,200,.12)}#orsum .orpips i.on{background:linear-gradient(90deg,#c99a48,#f1d390)}
.orh{display:flex;align-items:baseline;gap:1.4vh;margin:.6vh 0 0;font:600 1.1vh var(--fu);letter-spacing:.3em;text-transform:uppercase;color:var(--gold)}.orh span{letter-spacing:.06em;text-transform:none;color:var(--mute);font-weight:400;font-size:1.3vh}.orh i{margin-left:auto;font-style:normal;color:var(--mute);letter-spacing:.2em}
#orlist .orc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:4.8vh minmax(0,1fr) 9vh;align-items:center;gap:1.6vh;padding:.85vh 1.6vh;background:rgba(10,12,14,.72);border:1px solid var(--line);transition:border-color .2s,background .2s,transform .2s}
#orlist .orc:hover,#orlist .orc:focus-visible{border-color:var(--line2);background:rgba(24,22,16,.8)}#orlist .orc.cur{border-color:var(--gold);background:linear-gradient(90deg,rgba(216,179,106,.14),rgba(10,12,14,.78))}
.orc .ori{width:4.8vh;height:4.8vh;display:flex;align-items:center;justify-content:center;border:1px solid rgba(216,179,106,.45);background:radial-gradient(circle at 50% 35%,rgba(216,179,106,.18),transparent 70%);font:400 2.6vh/1 var(--fd);color:#f3dca4}
.orc .orm{display:flex;flex-direction:column;gap:.3vh;min-width:0}.orc .orm small{font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase}.orc .orm b{font:400 2.1vh var(--fd);letter-spacing:.06em;color:#fff;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.orc .orm p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:400 1.3vh/1.3 var(--fu);color:var(--txt);opacity:.85}.orc .orb{display:grid;grid-template-columns:1fr auto;gap:.8vh;align-items:center;margin-top:.2vh}.orc .orb s{display:block;height:.5vh;background:rgba(236,226,200,.12);position:relative}.orc .orb s i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c99a48,#f1d390);transition:width .5s}
.orc .orb em{font:600 1.1vh var(--fu);font-style:normal;letter-spacing:.14em;color:var(--mute)}
#orlist .orc{position:relative;overflow:hidden}.orc .orbar{position:absolute;left:0;right:0;bottom:0;height:.35vh;background:rgba(236,226,200,.08)}.orc .orbar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c99a48,#f1d390);transition:width .5s}.orc .orx em{font:600 1.15vh var(--fu);font-style:normal;letter-spacing:.14em;color:var(--mute);white-space:nowrap}.orc.done .orx em{color:var(--gold2)}.orc .orx b small{font:600 1vh var(--fu);letter-spacing:.2em;color:var(--mute)}
.orc .orx{display:flex;flex-direction:column;align-items:flex-end;gap:.5vh}.orc .orx b{font:400 2vh var(--fd);color:var(--gold2);letter-spacing:.04em}.orc .orx small{font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--mute)}
.orc.done .ori{background:linear-gradient(180deg,#f1d390,#c99a48);color:#14100a;border-color:transparent}.orc.done .orx small{color:#7fd08f}.orc.done .orb s i{background:#7fd08f}
.orc.wk{border-left:3px solid #8fb4e0}.orc.wk .orm small{color:#8fb4e0}.orc.wk .ori{border-color:rgba(143,180,224,.5);color:#cfe0f5;background:radial-gradient(circle at 50% 35%,rgba(143,180,224,.2),transparent 70%)}
#orbrief{background:rgba(8,10,12,.88);border:1px solid var(--line);border-top:2px solid var(--gold);padding:2.2vh 2.6vh;display:flex;flex-direction:column;gap:1.2vh;overflow:auto}
#orbrief h3{margin:0;font:400 3.2vh var(--fd);letter-spacing:.06em;text-transform:uppercase;color:#fff}#orbrief p{font:400 1.5vh/1.45 var(--fu);color:var(--txt);margin:0}
#orbrief dl{display:grid;grid-template-columns:auto 1fr;gap:.6vh 2vh;margin:0;font-family:var(--fu)}#orbrief dt{font:600 1vh var(--fu);letter-spacing:.3em;color:var(--mute);text-transform:uppercase;align-self:center}#orbrief dd{margin:0;font-size:1.45vh;color:var(--txt)}
#orbrief .ortip{border-left:2px solid var(--gold);padding:.6vh 0 .6vh 1.3vh;font:400 1.4vh/1.45 var(--fu);color:var(--txt);background:rgba(216,179,106,.06)}#orbrief .ortip em{display:block;font:600 .95vh var(--fu);font-style:normal;letter-spacing:.3em;color:var(--gold);margin-bottom:.3vh}
#orbrief .orrec{display:grid;grid-template-columns:repeat(3,1fr);gap:.8vh}#orbrief .orrec div{border:1px solid var(--line);padding:1vh 1.2vh;background:rgba(255,255,255,.025)}#orbrief .orrec b{display:block;font:400 2.4vh/1 var(--fd);color:var(--gold2)}#orbrief .orrec small{font:600 .9vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}
#orbrief .orhist{display:flex;flex-direction:column;gap:.35vh;font:400 1.3vh var(--fu);color:var(--mute)}#orbrief .orhist div{display:flex;justify-content:space-between;gap:1vh;border-bottom:1px solid rgba(236,226,200,.06);padding-bottom:.35vh}#orbrief .orhist b{color:var(--txt);font-weight:400}#orbrief .orhist i{font-style:normal;color:var(--gold2)}
#orbrief .orhh{font:600 1vh var(--fu);letter-spacing:.3em;color:var(--mute);text-transform:uppercase;margin-top:.4vh}
#orbrief .orrr{margin-top:auto;background:rgba(10,12,14,.8)!important;color:var(--gold2)!important;border:1px solid var(--gold)!important;font:600 1.3vh var(--fu)!important;letter-spacing:.3em!important;padding:1.4vh!important;text-transform:uppercase;height:auto!important}
#orbrief .orrr[disabled]{opacity:.4;cursor:default}
#mdeck .mdn.mdo{gap:.7vh;padding:1.3vh 1.8vh}.mdo .mdor{display:grid;grid-template-columns:2.4vh minmax(0,1fr) auto;gap:1vh;align-items:center;font:400 1.4vh var(--fu);color:var(--txt);text-align:left}
.mdo .mdor i{font:400 1.5vh/1 var(--fd);font-style:normal;color:var(--gold);text-align:center}.mdo .mdor span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdo .mdor em{font:600 1.05vh var(--fu);font-style:normal;letter-spacing:.14em;color:var(--mute)}
.mdo .mdor.ok i,.mdo .mdor.ok em{color:#7fd08f}.mdo .mdor.ok span{color:var(--mute);text-decoration:line-through;text-decoration-color:rgba(127,208,143,.5)}
#endord{display:flex;flex-wrap:wrap;justify-content:center;gap:.8vh;margin-top:1.2vh}#endord div{display:flex;align-items:center;gap:1.1vh;padding:.7vh 1.4vh;border:1px solid var(--gold,#d8b36a);background:linear-gradient(90deg,rgba(216,179,106,.2),rgba(10,12,14,.75));font-family:var(--fu);animation:eoIn .6s cubic-bezier(.2,.7,.1,1) both}
#endord div:nth-child(2){animation-delay:.15s}#endord div:nth-child(3){animation-delay:.3s}#endord div.wk{border-color:#8fb4e0;background:linear-gradient(90deg,rgba(143,180,224,.2),rgba(10,12,14,.75))}#endord div.sw{background:linear-gradient(180deg,#f1d390,#c99a48);color:#14100a}
#endord small{font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--gold2,#f1d390)}#endord div.sw small,#endord div.sw b,#endord div.sw i{color:#14100a}#endord div.wk small{color:#cfe0f5}#endord b{font:600 1.35vh var(--fu);letter-spacing:.14em;color:#fff;text-transform:uppercase}#endord i{font:600 1.35vh var(--fu);font-style:normal;color:#f1d390;letter-spacing:.08em}
@keyframes eoIn{from{opacity:0;transform:translateY(1vh) scale(.96)}}
`;document.head.appendChild(st);})();
PANES.push('mord');
let orSel=0,ordDone=false;
const orState=()=>{const s=ORD.sync(ORD.load(localStorage));ORD.save(localStorage,s);return s;};
const orT=ms=>{const t=Math.max(0,Math.floor(ms/1000)),d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),s=t%60;return d?`${d}D ${h}H`:`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;};
const orTip={battle:'Battle orders count wins in any 1v1 or 2v2 match against the AI, in the Campaign, Story, World War, War Room or an online duel. Hot-seat games on one screen do not count.',feat:'Field orders count what you do in every finished match against the AI or an online rival, win or lose.',train:'Training orders are completed in the Academy (Endgame Drills, Puzzle Rush, Opening Lab) or with the Daily Puzzle on the main menu.',week:'The weekly operation runs from Monday to Sunday and pays a large XP bonus. A new one is issued every Monday at midnight.'};
const orGo={battle:['New game','mplay'],feat:['New game','mplay'],train:['Academy','macad'],daily:['Daily Puzzle','mdaily'],week:null};
function orCard(o,s,i,wk){const p=wk?s.wprog:(s.prog[o.id]||0),dn=wk?s.wdone:!!s.done[o.id],b=document.createElement('button');b.className='orc b'+(dn?' done':'')+(wk?' wk':'')+(i===orSel?' cur':'');b.dataset.or=o.id;
 b.innerHTML=`<div class="ori">${dn?'✓':o.icon}</div><div class="orm"><small>${wk?'Weekly operation':ORD.CATS[o.cat]}</small><b>${o.title}</b><p>${o.desc}</p></div><div class="orx"><b>+${o.xp}<small> XP</small></b><em>${dn?'COMPLETE':`${p} / ${o.need}`}</em></div><s class="orbar"><i style="width:${Math.round(Math.min(1,p/o.need)*100)}%"></i></s>`;
 b.onclick=e=>{e.stopPropagation();UIS('select');orSel=i;renderOrders();};return b;}
function renderOrders(){const L=$('orlist');if(!L)return;const s=orState(),n=ORD.doneCount(s),st=ORD.streakNow(s);L.innerHTML='';
 L.insertAdjacentHTML('beforeend',`<div id="orsum"><b>${n}<small> / 3</small></b><span>TODAY'S ORDERS<strong>${n===3?'All orders complete':n?`${3-n} order${3-n===1?'':'s'} outstanding`:'Awaiting your orders'}</strong></span><em>STREAK <b>${st} DAY${st===1?'':'S'}</b> · BEST ${s.best}<br>NEW ORDERS IN <b data-ordcd="d">${orT(ORD.msToReset())}</b></em><div class="orpips">${s.ids.map(id=>`<i class="${s.done[id]?'on':''}"></i>`).join('')}</div></div>`);
 L.insertAdjacentHTML('beforeend',`<div class="orh">Daily orders<span>Complete all three for a +${ORD.SWEEP + 50*Math.min(Math.max(st,s.sweep?st-1:st),6)} XP bonus and keep your streak</span></div>`);
 s.ids.forEach((id,i)=>L.appendChild(orCard(ORD.byId(id),s,i,false)));
 L.insertAdjacentHTML('beforeend',`<div class="orh">Weekly operation<span>Bigger target, bigger reward</span><i>RESETS IN <b data-ordcd="w">${orT(ORD.msToWeek())}</b></i></div>`);
 L.appendChild(orCard(ORD.byId(s.wid),s,3,true));
 const wk=orSel===3,o=wk?ORD.byId(s.wid):ORD.byId(s.ids[orSel]||s.ids[0]),p=wk?s.wprog:(s.prog[o.id]||0),dn=wk?s.wdone:!!s.done[o.id],cat=wk?'week':o.cat;
 const go=wk?null:o.id==='daily'?orGo.daily:orGo[cat];
 $('orbrief').innerHTML=`<div class="cpk">${wk?'WEEKLY OPERATION':ORD.CATS[o.cat].toUpperCase()+' · DAILY'}</div><h3>${o.title}</h3><p>${o.desc}</p>
 <dl><dt>Progress</dt><dd>${p} of ${o.need}${dn?' · complete':''}</dd><dt>Reward</dt><dd>+${o.xp} commander XP${dn?' · paid':''}</dd><dt>Expires in</dt><dd data-ordcd="${wk?'w':'d'}">${orT(wk?ORD.msToWeek():ORD.msToReset())}</dd></dl>
 <div class="ortip"><em>HOW TO COMPLETE</em>${orTip[cat]}</div>
 <div class="orhh">Service record</div><div class="orrec"><div><b>${s.total}</b><small>Orders done</small></div><div><b>${s.xp.toLocaleString('en-US')}</b><small>XP earned</small></div><div><b>${s.best}</b><small>Best streak</small></div></div>
 ${s.hist.length?`<div class="orhh">Recent</div><div class="orhist">${s.hist.slice(0,4).map(h=>`<div><b>${h.t}</b><span>${h.d.slice(5)} · <i>+${h.xp} XP</i></span></div>`).join('')}</div>`:''}
 <div style="display:grid;grid-template-columns:${go?'1fr 1fr':'1fr'};gap:1vh;margin-top:auto">${wk?'':`<button class="b orrr" id="orrr"${s.rr||dn?' disabled':''}>${dn?'Order complete':s.rr?'Reassigned today':'Reassign order'}</button>`}${go&&!dn?`<button class="b cpgo" id="orgo">${go[0]}</button>`:''}</div>`;
 const rr=$('orrr');if(rr)rr.onclick=e=>{e.stopPropagation();if(rr.disabled)return;const s2=orState(),nid=ORD.reroll(s2,o.id);if(!nid){UIS('deny');return;}ORD.save(localStorage,s2);UIS('confirm');renderOrders();};
 const g=$('orgo');if(g)g.onclick=e=>{e.stopPropagation();UIS('ok');showPane(go[1]);};
 $('ornote').textContent=`Orders reset at midnight on this PC's clock · one free reassignment per day · progress is saved on this PC`;}
XRENDER.mord=()=>renderOrders();
setInterval(()=>{const els=document.querySelectorAll('[data-ordcd]');if(!els.length)return;const d=orT(ORD.msToReset()),w=orT(ORD.msToWeek());
 for(const e of els){if(!e.offsetParent)continue;const v=e.dataset.ordcd==='w'?w:d;if(e.textContent!==v)e.textContent=v;}
 const s=ORD.load(localStorage);if(s.day&&s.day!==ORD.dayKey()&&$('menu')?.classList.contains('live')){if(pane==='mord')renderOrders();ordCard();}},1000);
function ordCard(){const d=$('mdeck');if(!d)return;let c=$('mdord');if(!c){c=document.createElement('button');c.className='mdn mdo';c.id='mdord';d.appendChild(c);c.addEventListener('click',e=>{e.stopPropagation();UIS('ok');showPane('mord');});}
 const s=orState(),n=ORD.doneCount(s);
 c.innerHTML=`<div class="mdk"><span>Field orders</span><b class="${n<3?'hot':''}">${n} / 3</b></div>${s.ids.map(id=>{const o=ORD.byId(id),ok=!!s.done[id];return `<div class="mdor${ok?' ok':''}"><i>${ok?'✓':o.icon}</i><span>${o.title}</span><em>${ok?'DONE':(s.prog[id]||0)+' / '+o.need}</em></div>`;}).join('')}<div class="mdf"><span>New orders in <b data-ordcd="d" style="font-weight:600">${orT(ORD.msToReset())}</b></span><em>View orders ›</em></div>`;}
{const _md=menuDeck;menuDeck=function(...a){const r=_md.apply(this,a);try{ordCard();}catch(e){console.warn(e);}return r;};}
function ordEvent(ev){const s=ORD.load(localStorage),out=ORD.event(s,ev);ORD.save(localStorage,s);
 if(out.length){const xp=out.reduce((a,c)=>a+c.xp,0),p=PG.load();p.xp+=xp;PG.save(p);}window.__ordLast={ev,out};return out;}
function ordShow(out){let el=$('endord');if(!out.length){el?.remove();return;}if(!el){el=document.createElement('div');el.id='endord';}const a=$('endxp')||$('acend')||$('endsub');a.after(el);
 el.innerHTML=out.map(c=>`<div class="${c.kind==='weekly'?'wk':c.kind==='sweep'?'sw':''}"><small>${c.kind==='weekly'?'WEEKLY OPERATION COMPLETE':c.kind==='sweep'?`DAILY SWEEP · ${c.streak}-DAY STREAK`:'ORDER COMPLETE'}</small><b>${c.title}</b><i>+${c.xp} XP</i></div>`).join('');try{UIS('confirm');}catch(e){}}
function ordMatch(sub){const S=String(sub||''),result=/DRAW|STALEMATE/.test(S)?'draw':/DEFEAT|FAILED|WEST & EAST WIN/.test(S)?'loss':/VICTORY|WIN|COMPLETE/.test(S)?'win':'draw';
 const ev={type:'match',result,side:you,team:MODE==='team',moves:0,caps:0,queen:false,promos:0,castled:false,mate:false,diff:pgDiff(),mode:NET==='p2p'||NET==='srv'?'net':'ai'};
 try{if(MODE==='team'){ev.moves=moves4.length/4|0;const mine=moves4.filter(m=>m.s%2===0);ev.caps=mine.filter(m=>m.cap).length;ev.queen=mine.some(m=>m.cap==='q'||m.cap==='Q');}
  else{const h=G.history({verbose:true}).filter(m=>m.color===you);ev.moves=h.length;ev.caps=h.filter(m=>m.captured).length;ev.queen=h.some(m=>m.captured==='q');ev.promos=h.filter(m=>m.promotion).length;ev.castled=h.some(m=>/[kq]/.test(m.flags));ev.mate=result==='win'&&G.isCheckmate();}}catch(e){}
 return ev;}
{const _ng=newGame;newGame=function(...a){ordDone=false;$('endord')?.remove();return _ng.apply(this,a);};}
{const _se=showEnd;showEnd=function(line,sub){const ctx={acd:ACD,ru:RU,ol:OL,pz:PZ,rpl:RPL,net:NET,started},dy0=!!DY.load().solved[DY.dayKey()];const r=_se.apply(this,arguments);
 try{if(ordDone||ctx.rpl||!ctx.started)return r;let ev=null;
  if(ctx.acd)ev={type:'drill',stars:(ctx.acd.res&&ctx.acd.res.stars)||0};
  else if(ctx.ru){if(!ctx.ru.res)return r;ev={type:'rush',score:ctx.ru.score||0,solved:ctx.ru.solved||0};}
  else if(ctx.ol)ev={type:'lab',mode:ctx.ol.mode,full:ctx.ol.ply>=ctx.ol.l.moves.length,mis:ctx.ol.mis,stars:(ctx.ol.res&&ctx.ol.res.stars)||0};
  else if(ctx.pz){if(!dy0&&DY.load().solved[DY.dayKey()])ev={type:'daily'};}
  else if(ctx.net!=='hot'&&ctx.net!=='hot4'&&ctx.net!=='spec')ev=ordMatch(sub);
  if(ev){ordDone=true;ordShow(ordEvent(ev));}}catch(e){console.warn('orders',e);}
 return r;};}
Object.assign(window.__dbg,{ord:{state:()=>ORD.sync(ORD.load(localStorage)),event:ev=>ordEvent(ev),last:()=>window.__ordLast||null,card:()=>{const c=$('mdord');return c&&{rows:c.querySelectorAll('.mdor').length,badge:c.querySelector('.mdk b')?.textContent};},sel:i=>{orSel=i;renderOrders();},set:o=>{const s=Object.assign(ORD.sync(ORD.load(localStorage)),o);ORD.save(localStorage,s);return s;}}});

// ================= 2.4 Rival Gauntlet: ten-rung ladder of world commanders + offline battle rating =================
(function gtCss(){const st=document.createElement('style');st.textContent=`
#mcampp2 .actabs{margin:-.4vh 0 1.2vh}
#gtsum{display:grid;grid-template-columns:auto 1fr 22vh;align-items:center;gap:.4vh 2.4vh;padding:1.4vh 2vh;background:linear-gradient(90deg,rgba(216,179,106,.14),rgba(10,12,14,.78) 55%);border:1px solid var(--line);border-left:3px solid var(--gold)}
#gtsum .gtr{display:flex;flex-direction:column;align-items:flex-start}#gtsum .gtr b{font:400 5.2vh/1 var(--fd);color:var(--gold2);letter-spacing:.02em}#gtsum .gtr small{font:600 .95vh var(--fu);letter-spacing:.32em;color:var(--mute);margin-top:.4vh}
#gtsum .gtm{display:flex;flex-direction:column;gap:.5vh;min-width:0}#gtsum .gtm strong{font:600 2.2vh var(--fd);letter-spacing:.06em;color:#fff;text-transform:uppercase}#gtsum .gtm span{font:600 1.05vh var(--fu);letter-spacing:.2em;color:var(--mute);text-transform:uppercase}#gtsum .gtm span b{color:var(--gold2);font-weight:600}
#gtsum .gtm .gtrk{height:.45vh;background:rgba(236,226,200,.12);position:relative;margin-top:.3vh}#gtsum .gtm .gtrk i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c99a48,#f1d390)}
#gtsum svg{width:22vh;height:6vh;overflow:visible}#gtsum svg polyline{fill:none;stroke:#e2b13c;stroke-width:1.6;vector-effect:non-scaling-stroke}#gtsum svg polygon{fill:url(#gtgr)}#gtsum svg circle{fill:#f1d390}#gtsum svg text{font:600 7px var(--fu);fill:rgba(236,226,200,.45);letter-spacing:.2em}
#cplist .gto{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:grid;grid-template-columns:4.4vh .5vh minmax(0,1fr) auto 8vh;align-items:center;gap:1.5vh;padding:.9vh 1.6vh;background:rgba(10,12,14,.74);border:1px solid var(--line);transition:border-color .2s,background .2s}
#cplist .gto:hover,#cplist .gto:focus-visible{border-color:var(--line2);background:rgba(24,22,16,.82)}#cplist .gto.cur{border-color:var(--gold);background:linear-gradient(90deg,rgba(216,179,106,.15),rgba(10,12,14,.8))}
.gto>em{font:400 2.6vh var(--fd);color:var(--mute);font-style:normal;text-align:center}.gto.cur>em{color:var(--gold2)}.gto>s{align-self:stretch;background:var(--c);opacity:.9}
.gto>span{display:flex;flex-direction:column;gap:.25vh;min-width:0}.gto>span small{font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gto>span b{font:400 2.05vh var(--fd);letter-spacing:.05em;color:#fff;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gto .gts{font-size:1.6vh;letter-spacing:.15em;color:rgba(236,226,200,.18);white-space:nowrap}.gto .gts i{font-style:normal;color:#f1d390;text-shadow:0 0 1vh rgba(241,211,144,.4)}
.gto>b{text-align:right;font:400 2vh var(--fd);color:var(--gold2);letter-spacing:.04em}.gto>b small{display:block;font:600 .9vh var(--fu);letter-spacing:.28em;color:var(--mute)}
.gto.lock{opacity:.5}.gto.lock>em::after{content:'';display:block;margin:.4vh auto 0;width:1.2vh;height:1vh;border:1px solid var(--mute);border-top-width:.5vh}.gto.done>em{color:#7fd08f}.gto.beat::after{content:'DEFEATED';position:absolute;right:11vh;top:.7vh;font:600 .8vh var(--fu);letter-spacing:.3em;color:#7fd08f}
.gto.champ{border-color:rgba(241,211,144,.55)}
#cpbrief.gtb{gap:1.2vh;padding:2.6vh 3vh}#cpbrief.gtb h3{font-size:4vh}#cpbrief .gtcall{font:600 1.2vh var(--fu);letter-spacing:.3em;color:var(--mute);text-transform:uppercase;margin-top:-.6vh}
#cpbrief.gtb p{font-size:1.6vh}#cpbrief.gtb dl{gap:.7vh 2vh;padding-top:1.2vh}
.gtstake{display:grid;grid-template-columns:repeat(3,1fr);gap:.6vh}.gtstake div{border:1px solid var(--line);background:rgba(255,255,255,.02);padding:.8vh 1vh;text-align:center}.gtstake small{display:block;font:600 .9vh var(--fu);letter-spacing:.28em;color:var(--mute)}.gtstake b{font:400 2.2vh var(--fd);letter-spacing:.04em}.gtstake .up{color:#8fe0a0}.gtstake .dn{color:#ff8a7a}.gtstake .eq{color:var(--txt)}
.gtstar{display:flex;flex-direction:column;gap:.5vh;border-top:1px solid var(--line);padding-top:1.1vh}.gtstar>small{font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--mute)}.gtstar div{display:flex;align-items:center;gap:1vh;font:400 1.45vh var(--fu);color:var(--txt)}.gtstar div i{font-style:normal;width:2.2vh;text-align:center;color:rgba(236,226,200,.25);font-size:1.6vh}.gtstar div.on i{color:#f1d390}.gtstar div.on{color:#fff}
.gtrule{font:600 1vh var(--fu);letter-spacing:.24em;color:var(--mute);text-transform:uppercase;border-left:2px solid rgba(216,179,106,.5);padding:.5vh 1vh;background:rgba(216,179,106,.06)}
#cpbrief .gtgo{margin-top:auto}
#gtend{margin:1.4vh auto 0;width:min(64vh,90%);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.6vh 2vh;padding:1.2vh 2vh;border:1px solid rgba(216,179,106,.45);background:linear-gradient(90deg,rgba(216,179,106,.16),rgba(10,12,14,.82));text-align:left}
#gtend .gtd{font:400 3.6vh/1 var(--fd);letter-spacing:.02em}#gtend .gtd.up{color:#8fe0a0}#gtend .gtd.dn{color:#ff8a7a}#gtend .gtd.eq{color:var(--txt)}
#gtend span{display:flex;flex-direction:column;gap:.3vh}#gtend span small{font:600 .9vh var(--fu);letter-spacing:.3em;color:var(--gold)}#gtend span b{font:600 1.7vh var(--fd);letter-spacing:.08em;color:#fff;text-transform:uppercase}#gtend span i{font:600 1vh var(--fu);font-style:normal;letter-spacing:.2em;color:var(--mute);text-transform:uppercase}#gtend span i b{font:inherit;color:var(--gold2)}
#gtend .gts{font-size:2.4vh;letter-spacing:.2em;color:rgba(236,226,200,.2)}#gtend .gts i{font-style:normal;color:#f1d390;text-shadow:0 0 1.2vh rgba(241,211,144,.5)}
#mcampp2 .actabs{position:absolute;right:0;top:2.6vh;margin:0}
#mcampp2 .cpw{height:auto!important;flex:1 1 0;min-height:0;grid-template-rows:minmax(0,1fr);margin-bottom:1vh}
#mcampp2 #cplist,#mcampp2 #cpbrief{min-height:0}
#cplist.gtl{display:flex;flex-direction:column;gap:.8vh;overflow:hidden;padding-right:0}
#cplist.gtl .gtcols{display:grid;grid-template-columns:1fr 1fr;gap:.8vh}#cplist.gtl .gtcol{display:flex;flex-direction:column;gap:.55vh;min-width:0}
#cplist.gtl .gtch{display:flex;justify-content:space-between;align-items:baseline;font:600 .95vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase;padding:0 .2vh .1vh}#cplist.gtl .gtch span{color:var(--mute);letter-spacing:.18em}
#cplist.gtl .gto{grid-template-columns:3.4vh .4vh minmax(0,1fr) auto;gap:1.1vh;padding:.75vh 1.2vh;height:5.6vh}
#cplist.gtl .gto>em{font-size:2.2vh}.gto>i{display:flex;flex-direction:column;align-items:flex-end;gap:.15vh;font-style:normal}.gto>i b{font:400 1.8vh var(--fd);color:var(--gold2);letter-spacing:.04em}.gto>i .gts{font-size:1.25vh}
#cplist.gtl .gto>span b{font-size:1.8vh}#cplist.gtl .gto>span small{font-size:.85vh;letter-spacing:.24em}
.gto.beat::after{right:auto;left:auto;top:auto;bottom:.5vh;right:1.2vh;font-size:.7vh;display:none}
.gto.beat>span small::after{content:' · DEFEATED';color:#7fd08f}
#cplist.gtl #gtsum{padding:1.1vh 1.6vh;grid-template-columns:auto minmax(0,1fr) 16vh}#cplist.gtl #gtsum .gtm span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.14em}#cplist.gtl #gtsum .gtr b{font-size:4.6vh}#cplist.gtl #gtsum svg{width:16vh;height:5.4vh}
#cpbrief.gtb{gap:.7vh;padding:2vh 2.4vh;overflow:hidden}#cpbrief.gtb h3{font-size:3.4vh;line-height:1}#cpbrief.gtb .cpk{margin:0}
#cpbrief.gtb p{font-size:1.42vh;line-height:1.45}#cpbrief.gtb dl{gap:.45vh 2vh;padding-top:.9vh;font-size:1.35vh}
.gtstake div{padding:.45vh .8vh}.gtstake b{font-size:1.9vh}
.gtstar{padding-top:.8vh;gap:.45vh}.gtstar .gtsr{display:grid;grid-template-columns:repeat(3,1fr);gap:.5vh}.gtstar .gtsr div{display:flex;flex-direction:column;align-items:center;gap:.2vh;border:1px solid var(--line);padding:.45vh .4vh;font:600 .95vh var(--fu);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);text-align:center}
.gtstar .gtsr div i{font-size:1.7vh;width:auto}.gtstar .gtsr div.on{border-color:rgba(241,211,144,.5);background:rgba(241,211,144,.07);color:#fff}
.gtrule{font-size:.88vh;padding:.45vh .9vh}
#cpbrief.gtb .cpgo{margin-top:auto;flex:none}
#gtend .gtx{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.6vh 1.6vh;font:600 1vh var(--fu);letter-spacing:.22em;color:var(--mute);text-transform:uppercase;border-top:1px solid rgba(216,179,106,.25);padding-top:.7vh}#gtend .gtx b{color:var(--gold2);font-weight:600}#gtend .gtx .ch{color:#f1d390}
`;document.head.appendChild(st);})();
let GT=null,gtNext=false,gtSel=0,cpTab='ops';
const gtMy=()=>PK.dy==='rnd'?'us':PK.dy;
const gtLad=()=>GA.ladder(gtMy());
const gtPad=n=>String(n).padStart(2,'0');
const gtStars=(n,list)=>`<span class="gts">${(list||[0,1,2].map(k=>k<n)).map(on=>on?'<i>★</i>':'★').join('')}</span>`;
const gtSigned=d=>d>0?'+'+d:d<0?'−'+Math.abs(d):'±0';
const gtCls=d=>d>0?'up':d<0?'dn':'eq';
function gtClear(){if(GT&&GT.lvl!=null)lvl=GT.lvl;GT=null;}
function gtSpark(s){const pts=[GA.START,...s.hist.map(h=>h.r)].slice(-21);if(pts.length<2)pts.push(pts[0]);const lo=Math.min(...pts)-20,hi=Math.max(...pts)+20,W=100,H=30,x=i=>i/(pts.length-1)*W,y=v=>H-(v-lo)/(hi-lo)*H;
 const pl=pts.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gtgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(226,177,60,.35)"/><stop offset="1" stop-color="rgba(226,177,60,0)"/></linearGradient></defs><polygon points="0,${H} ${pl} ${W},${H}"/><polyline points="${pl}"/><circle cx="${x(pts.length-1)}" cy="${y(pts[pts.length-1])}" r="1.6"/></svg>`;}
function cpTabs(){const pn=$('mcampp2');if(!pn||pn.querySelector('.actabs'))return;const t=document.createElement('div');t.className='actabs';t.innerHTML='<button class="b" data-cpt="ops">Operations</button><button class="b" data-cpt="gaunt">Rival gauntlet</button>';pn.querySelector('h2').after(t);
 t.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();UIS('select');cpTab=b.dataset.cpt;renderCamp();});}
{const _rc=renderCamp;renderCamp=function(...a){cpTabs();document.querySelectorAll('#mcampp2 .actabs button').forEach(b=>b.classList.toggle('on',b.dataset.cpt===cpTab));$('cpbrief').classList.toggle('gtb',cpTab==='gaunt');$('mcampp2').querySelector('h2').textContent=cpTab==='gaunt'?'Rival Gauntlet':'Campaign';if(cpTab==='gaunt')return renderGaunt();$('cplist').classList.remove('gtl');return _rc.apply(this,a);};}
function renderGaunt(){const L=$('cplist');if(!L)return;const s=GA.load(localStorage),lad=gtLad(),rk=GA.rankOf(s.rating),n=GA.cleared(s),prov=s.games<10;
 if(gtSel>=lad.length)gtSel=0;L.innerHTML='';L.classList.add('gtl');
 const prev=GA.RANKS[rk.i][0],pc=rk.at?Math.round((s.rating-prev)/(rk.at-prev)*100):100;
 L.insertAdjacentHTML('beforeend',`<div id="gtsum"><div class="gtr"><b data-gtr>${s.rating}</b><small>BATTLE RATING${prov?' · PROVISIONAL':''}</small></div><div class="gtm"><strong>${rk.name}</strong><span>PEAK <b>${s.peak}</b> · ${s.w}W ${s.d}D ${s.l}L · <b>${n}</b> / ${lad.length} RIVALS · <b>${GA.totalStars(s)}</b> / ${lad.length*3} ★</span><div class="gtrk"><i style="width:${Math.max(0,Math.min(100,pc))}%"></i></div><span>${rk.next?`${rk.at-s.rating} TO ${rk.next}`:'HIGHEST RANK REACHED'}</span></div>${gtSpark(s)}</div>`);
 const cols=document.createElement('div');cols.className='gtcols';L.appendChild(cols);
 [[0,5,'Rungs 01–05','Qualifiers · Theatre'],[5,10,'Rungs 06–10','Theatre · High Command']].forEach(([a,z,h,t])=>{const c=document.createElement('div');c.className='gtcol';c.innerHTML=`<div class="gtch">${h}<span>${t}</span></div>`;cols.appendChild(c);
 lad.slice(a,z).forEach((r,k)=>{const i=a+k;
  const rc=GA.rec(s,i),ok=GA.open(s,i),b=document.createElement('button');b.className='gto b'+(ok?'':' lock')+(rc.w?' beat':'')+(i===gtSel?' cur':'')+(i===lad.length-1?' champ':'');b.dataset.gt=i;
  b.innerHTML=`<em>${gtPad(i+1)}</em><s style="--c:${FLG[r.f]}"></s><span><small>${GA.TIERS[r.tier]} · ${FN[r.f]}</small><b>${ok?r.name:'Classified'}</b></span><i><b>${r.elo}</b>${gtStars(rc.stars)}</i>`;
  b.onclick=e=>{e.stopPropagation();UIS('select');gtSel=i;renderGaunt();};c.appendChild(b);});});
 const r=lad[gtSel],ok=GA.open(s,gtSel),rc=GA.rec(s,gtSel),pv=GA.preview(s,r.elo),pr=gtSel>0?lad[gtSel-1]:null;
 const sl=[rc.stars>=1,rc.stars>=2,rc.stars>=3];
 $('cpbrief').innerHTML=`<div class="cpk">RUNG ${gtPad(gtSel+1)} / ${lad.length} · ${GA.TIERS[r.tier].toUpperCase()}</div><h3>${ok?r.name:'Classified'}</h3><div class="gtcall">${FN[r.f]} · “${r.call}”${ok?` · <b class="gtsty">${PER.STYLES[PER.NATION[r.f]||'balanced'].name.toUpperCase()}</b>`:''}</div><p>${ok?r.style:`Intelligence on this commander is sealed until you defeat ${pr.name}.`}</p>
 <dl><dt>Rival rating</dt><dd>${r.elo} <span class="pips">${'●'.repeat(r.lvl+1)}${'○'.repeat(4-r.lvl)}</span></dd><dt>You play</dt><dd>${r.side==='w'?'White, moving first':'Black, moving second'}</dd><dt>Your record</dt><dd>${rc.w}W ${rc.d}D ${rc.l}L${rc.best?` · fastest win ${rc.best} moves`:''}</dd></dl>
 <div class="gtstake"><div><small>WIN</small><b class="${gtCls(pv.win)}">${gtSigned(pv.win)}</b></div><div><small>DRAW</small><b class="${gtCls(pv.draw)}">${gtSigned(pv.draw)}</b></div><div><small>LOSS</small><b class="${gtCls(pv.loss)}">${gtSigned(pv.loss)}</b></div></div>
 <div class="gtstar"><small>BATTLE HONOURS · FIRST VICTORY ${rc.w?'CLAIMED':'+'+GA.firstXP(gtSel)+' XP'}</small><div class="gtsr"><div class="${sl[0]?'on':''}"><i>★</i>Victory</div><div class="${sl[1]?'on':''}"><i>★</i>${GA.FAST} moves or fewer</div><div class="${sl[2]?'on':''}"><i>★</i>Queen survives</div></div></div>
 <div class="gtrule">Rated bout · undo and hints are disabled · leaving a bout early does not count</div>
 <button class="b cpgo gtgo" id="cpgo" ${ok?'':'disabled'}>${ok?(rc.w?'Rematch':'Engage'):`Defeat ${pr.name} to unlock`}</button>`;
 $('cpnote').textContent=s.champ?`Gauntlet champion · ${n} of ${lad.length} rivals defeated`:`${n} of ${lad.length} rivals defeated · your nation is ${FN[gtMy()]} (change it on the New Game screen)`;
 $('cpgo').onclick=e=>{e.stopPropagation();if(!GA.open(GA.load(localStorage),gtSel))return;const i=gtSel,f=()=>gtStart(i);if(menuPaused())confirmBox('Rival Gauntlet','Abandon this game?','Starting a rated bout replaces the game in progress.','Abandon',f);else f();};}
function gtStart(i,fo){const lad=gtLad(),r=lad[i];if(!r)return;gtClear();startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('GAUNTLET · RUNG '+gtPad(i+1),()=>{const keep=lvl;lvl=r.lvl;gtNext=true;newGame(r.side,fo||null,gtMy(),r.f);GT={i,r,lvl:keep,done:false};
  setChapter(`GAUNTLET · ${r.name.toUpperCase()}`);setStatus(`RATED BOUT · ${r.name.toUpperCase()} · RATING ${r.elo}`);});}
{const _ng=newGame;newGame=function(...a){if(!gtNext)gtClear();gtNext=false;return _ng.apply(this,a);};}
{const _a=askAI;askAI=function(...a){if(!GT||MODE!=='duel')return _a.apply(this,a);const o=LEVELS[lvl];LEVELS[lvl]={...o,...GT.r.eng};if(!('rand' in GT.r.eng))delete LEVELS[lvl].rand;try{return _a.apply(this,a);}finally{LEVELS[lvl]=o;}};}
for(const [id,msg] of [['bundo','RATED BOUT · NO UNDO'],['bhint','RATED BOUT · NO HINTS']])$(id).addEventListener('click',e=>{if(!GT)return;e.stopImmediatePropagation();e.stopPropagation();setStatus(msg);try{UIS('deny');}catch(_){}},true);
{const _se=showEnd;showEnd=function(line,sub){const nx=$('endnext');if(!GT||RPL||GT.done){if(!GT)delete nx.dataset.gt;return _se.apply(this,arguments);}
 const g=GT;g.done=true;const S=String(sub||''),result=/DRAW|STALEMATE/.test(S)?'draw':/DEFEAT|FAILED/.test(S)?'loss':/VICTORY|WIN/.test(S)?'win':'draw';
 let moves=0,ql=false;try{const h=G.history({verbose:true});moves=Math.ceil(h.length/2);ql=h.some(m=>m.captured==='q'&&m.color!==you);}catch(e){}
 const s=GA.load(localStorage),res=GA.record(s,g.i,result,moves,ql);GA.save(localStorage,s);if(res&&res.xp){const p=PG.load();p.xp+=res.xp;PG.save(p);}
 const r=_se.apply(this,arguments);
 try{const lad=gtLad(),nxt=res.result==='win'&&lad[g.i+1]?g.i+1:g.i;$('endh').textContent='GAUNTLET · '+g.r.name.toUpperCase();for(const k of ['op','coop','pz','war','story','rpl','acad','rush','ol'])delete nx.dataset[k];
  nx.style.display='';nx.dataset.gt=nxt;nx.textContent=nxt!==g.i?'NEXT RIVAL':'REMATCH';
  let el=$('gtend');if(!el){el=document.createElement('div');el.id='gtend';}($('endxp')||$('endsub')).after(el);
  const extra=[res.fresh?`<span>FIRST VICTORY · <b>+${res.xp} XP</b></span>`:'',res.better?'<span><b>NEW BEST HONOURS</b></span>':'',res.unlock!=null?`<span>UNLOCKED · <b>${lad[res.unlock].name}</b></span>`:'',res.promo?`<span class="ch">PROMOTED TO ${res.promo}</span>`:'',res.champ?'<span class="ch">★ GAUNTLET CHAMPION ★</span>':''].filter(Boolean);
  el.innerHTML=`<b class="gtd ${gtCls(res.d)}">${gtSigned(res.d)}</b><span><small>BATTLE RATING</small><b>${res.before} → ${res.after}</b><i>${res.rank} · RUNG ${gtPad(g.i+1)} · ${g.r.name}</i></span>${gtStars(res.stars,res.list)}${extra.length?`<div class="gtx">${extra.join('')}</div>`:''}`;
  window.__gtEnd={...res,next:nx.dataset.gt,label:nx.textContent};}catch(e){console.warn('gauntlet',e);}
 return r;};}
{const _he=hideEnd;hideEnd=function(){$('gtend')?.remove();return _he();};}
$('endnext').addEventListener('click',e=>{const v=$('endnext').dataset.gt;if(v==null){if($('endnext').dataset.op!=null)cpTab='ops';return;}e.stopImmediatePropagation();delete $('endnext').dataset.gt;hideEnd();gtSel=+v;gtStart(+v);},true);
Object.assign(window.__dbg,{gt:{start:gtStart,state:()=>GT&&{i:GT.i,id:GT.r.id,f:GT.r.f,side:GT.r.side,lvl,done:GT.done,eng:GT.r.eng},load:()=>GA.load(localStorage),ladder:()=>gtLad().map(r=>({f:r.f,name:r.name,elo:r.elo})),end:()=>window.__gtEnd||null,tab:t=>{cpTab=t;renderCamp();},sel:i=>{gtSel=i;renderGaunt();},set:o=>{const s=Object.assign(GA.load(localStorage),o);GA.save(localStorage,s);return s;}}});

// ---------- 2.5 Rules of Engagement: 1v1 rule variants ----------
{const st=document.createElement('style');st.textContent=`
@media (min-aspect-ratio:3/2){#start .srow:has(>#thgrid){flex-wrap:nowrap}#start #thgrid{max-width:83vh;flex:none}#start .b.th{width:8.5vh}#start .b.th i{width:100%}}
#pduel #rulesrow{margin-top:.5vh}#pduel #oddsnote{margin-top:.35vh}
#rulesnote{display:block;margin:.35vh 0 0;font:500 1.35vh var(--fu);letter-spacing:.14em;color:#cfa94a;opacity:.9;min-height:1.6vh;line-height:1.45;max-width:min(110vh,70vw)}
#rulesnote b{color:#f3e3b4;font-weight:700;letter-spacing:.2em}#rulesnote em{font-style:normal;color:#8fa08a;margin-left:.8em}
#oddsrow.vlock .b{opacity:.32;pointer-events:none}
#varhud{position:fixed;left:50%;top:1.4vh;transform:translateX(-50%);z-index:6;display:none;align-items:center;gap:1.2vh;padding:.7vh 1.8vh;border:1px solid rgba(232,176,72,.45);border-radius:.5vh;
 background:linear-gradient(180deg,rgba(28,24,16,.86),rgba(12,11,8,.86));box-shadow:0 .6vh 2vh rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.04);font:600 1.3vh var(--fu);letter-spacing:.22em;color:#f3e3b4;pointer-events:none;white-space:nowrap}
#varhud.on{display:flex}body.varon #help{opacity:0!important}#varhud .vt{color:#e8b048}#varhud .vs{color:#b9b39f;font-weight:500;letter-spacing:.16em}
#varhud .vc{display:inline-flex;gap:.45vh;margin-left:.6vh;vertical-align:middle}#varhud .vc i{width:1vh;height:1vh;border-radius:50%;border:1px solid #e8b048;display:inline-block}#varhud .vc i.f{background:#e8b048;box-shadow:0 0 .8vh #e8b048}
#varhud .vsep{width:1px;height:1.6vh;background:rgba(232,176,72,.35)}
#varhud.hot{animation:vhot .9s ease-in-out infinite alternate}@keyframes vhot{to{border-color:#ff6a3a;box-shadow:0 0 2.4vh rgba(255,106,58,.45)}}`;document.head.appendChild(st);}
{const row=$('oddsrow');if(row&&!$('rulesrow')){const r=document.createElement('div');r.className='srow';r.id='rulesrow';
  r.innerHTML='<span class="slab">RULES</span>'+VR.LIST.map(v=>`<button class="b" data-g="rules" data-v="${v.id}" title="${v.name}">${v.btn}</button>`).join('');
  (($('oddsnote')&&$('oddsnote').parentNode===row.parentNode)?$('oddsnote'):row).after(r);
  r.querySelectorAll('.b').forEach(b=>b.addEventListener('click',()=>{startAudio&&startAudio();PK.rules=b.dataset.v;syncStart();}));}
 const h=document.createElement('div');h.id='varhud';document.body.appendChild(h);}
PK.rules='std';
let VAR=VR.byId('std'),varNext=null,varFen=null,varRec=false,varCt=null;
const vActive=()=>MODE==='duel'&&VAR.id!=='std'&&!NET&&!REVIEW;
function rulesNote(){const n0=$('rulesrow');if(!n0)return;let n=$('rulesnote');if(!n){n=document.createElement('span');n.id='rulesnote';n0.after(n);}
 const v=VR.byId(PK.rules),r=VR.load(localStorage)[v.id];n.innerHTML=`<b>${v.name.toUpperCase()}</b> · ${v.desc}${r?`<em>YOUR RECORD ${r.w}W ${r.d}D ${r.l}L</em>`:''}`;
 const fb=n0.querySelector('.b');if(fb&&fb.offsetLeft)n.style.paddingLeft=(fb.offsetLeft-n0.offsetLeft)+'px';
 const o=$('oddsrow');if(o)o.classList.toggle('vlock',VR.ownSetup(v.id));const on=$('oddsnote');if(on&&VR.ownSetup(v.id))on.textContent='Handicap off · '+v.name+' brings its own setup';}
{const _ss=syncStart;syncStart=function(...a){const r=_ss.apply(this,a);try{rulesNote();}catch(e){}return r;};}
setTimeout(()=>{try{syncStart();}catch(e){}},0);
$('begin').addEventListener('click',()=>{varNext=PK.mode==='duel'?PK.rules:null;},true);
{const _ng=newGame;newGame=function(side,fen,yf,ef){const id=varNext||'std';varNext=null;VAR=VR.byId(id);varRec=false;
  if(VR.ownSetup(id))fen=varFen||VR.setupFen(id);const r=_ng.call(this,side,fen,yf,ef);if(MODE!=='duel'){VAR=VR.byId('std');}
  VARW=VAR.id==='koth'||VAR.id==='check3'?(g,mv)=>vActive()?VR.winner(VAR.id,g,mv):null:null;
  if(VAR.id!=='std'){setStatus(`RULES OF ENGAGEMENT · ${VAR.name.toUpperCase()}`);try{wxToast(`${VAR.name.toUpperCase()} · ${VAR.tag.toUpperCase()}`);}catch(e){}}
  varHud();drawHL();return r;};}
{const _nt=newTeam;newTeam=function(...a){VAR=VR.byId('std');VARW=null;const r=_nt.apply(this,a);varHud();return r;};}
function varHud(){const h=$('varhud');if(!h)return;const on=vActive()&&started;h.classList.toggle('on',on);document.body.classList.toggle('varon',on);if(!on)return;
 let x=`<span class="vt">${VAR.name.toUpperCase()}</span><span class="vsep"></span>`,hot=false;
 if(VAR.id==='check3'){const c=VR.checks(G),dots=n=>`<span class="vc">${[0,1,2].map(i=>`<i class="${i<n?'f':''}"></i>`).join('')}</span>`;
  x+=`<span class="vs">${SN.w.toUpperCase()}</span>${dots(c.w)}<span class="vsep"></span><span class="vs">${SN.b.toUpperCase()}</span>${dots(c.b)}`;hot=c.w>=2||c.b>=2;}
 else if(VAR.id==='koth'){const ks={};for(const r of G.board())for(const p of r)if(p&&p.type==='k')ks[p.color]=p.square;
  const d=sq=>{if(!sq)return 9;const f=sq.charCodeAt(0)-97,r=+sq[1]-1;return Math.max(0,Math.max(Math.abs(f-3.5),Math.abs(r-3.5))-0.5|0);};
  x+=`<span class="vs">${SN.w.toUpperCase()} KING ${d(ks.w)} FROM HILL</span><span class="vsep"></span><span class="vs">${SN.b.toUpperCase()} KING ${d(ks.b)} FROM HILL</span>`;hot=d(ks.w)<=1||d(ks.b)<=1;}
 else if(VAR.id==='arma')x+=`<span class="vs">DRAW = ${SN.b.toUpperCase()} WINS</span>`;
 else if(VAR.id==='shuffle')x+=`<span class="vs">SHUFFLED BACK RANK · NO CASTLING</span>`;
 else if(VAR.id==='brigade')x+=`<span class="vs">3 QUEENS vs 7 KNIGHTS</span>`;
 else if(VAR.id==='fog'){const v=VR.vision(G,you);x+=`<span class="vs">YOU SEE <span>${v.size}</span> OF 64 SQUARES</span>`;}
 else if(VAR.id==='blast'){const n=G.history({verbose:true}).reduce((a,m)=>a+((m.boom||[]).length),0);x+=`<span class="vs">CAPTURES EXPLODE · KINGS CANNOT CAPTURE</span><span class="vsep"></span><span class="vs">PIECES DESTROYED <span>${n}</span></span>`;hot=G.inCheck();}
 else if(VAR.id==='race'){const ks={};for(const r of G.board())for(const p of r)if(p&&p.type==='k')ks[p.color]=+p.square[1];
  x+=`<span class="vs">${SN.w.toUpperCase()} KING ${8-(ks.w||1)} FROM BORDER</span><span class="vsep"></span><span class="vs">${SN.b.toUpperCase()} KING ${8-(ks.b||1)} FROM BORDER</span><span class="vsep"></span><span class="vs">NO CHECKS</span>`;hot=(ks.w||1)>=6||(ks.b||1)>=6;}
 h.innerHTML=x;h.classList.toggle('hot',hot&&!over);}
{const _u=updHUD;updHUD=function(...a){const r=_u.apply(this,a);try{varHud();}catch(e){}return r;};}
HM.hill=hm(0x7dffb0);HM.hill.opacity=.2;
{const _dh=drawHL;drawHL=function(...a){if(VAR.id==='koth'&&vActive()&&started){const r=_dh.apply(this,a);for(const q of VR.HILL)mark(q,HM.hill,.9);return r;}return _dh.apply(this,a);};}
// draws in Armageddon go to Black
{const _eg=endGame;endGame=function(W,reason){if(W==null&&vActive()&&VR.drawWinner(VAR.id))return _eg.call(this,VR.drawWinner(VAR.id),'ARMAGEDDON · '+reason);return _eg.call(this,W,reason);};}
// AI: grab variant wins, never allow one, contempt for Armageddon
const vAI=()=>vActive()&&!PZ&&G.turn()!==you;
{const _ap=applyMove;applyMove=function(o,byPlayer){if(!byPlayer&&o&&vAI()&&(VAR.id==='koth'||VAR.id==='check3')&&(lvl>=2||Math.random()<.5)){try{const u=VR.safeFix(VAR.id,G,o.from+o.to+(o.promotion||''));if(u&&u!==o.from+o.to+(o.promotion||''))o={from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]};}catch(e){}}return _ap.call(this,o,byPlayer);};}
{const _ask=askAI;askAI=function(...a){if(vAI()&&(VAR.id==='koth'||VAR.id==='check3')&&(lvl>=1||Math.random()<.5)){const m=VR.immediateWin(VAR.id,G);
   if(m){const id=++req,t0=performance.now();const go=()=>{if(id!==req||over)return;if(busy||performance.now()-t0<700)return setTimeout(go,60);applyMove({from:m.from,to:m.to,promotion:m.promotion},false);};setTimeout(go,60);return;}}
  if(eng){const c=vAI()?VR.contempt(VAR.id,G.turn()):null,v=c==null?24:c;if(v!==varCt){varCt=v;eng.postMessage('setoption name Contempt value '+v);}}
  return _ask.apply(this,a);};}
{const _se=showEnd;showEnd=function(line,sub){if(vActive()&&!varRec){varRec=true;const res=sub==='DEFEAT'?'l':sub==='DRAW'?'d':'w';try{VR.record(localStorage,VAR.id,res);}catch(e){}
   if(!String(line).includes(VAR.short))line=`${VAR.short} · ${line}`;window.__varEnd={id:VAR.id,res,line};}return _se.call(this,line,sub);};}
{const _sv=saveGame;saveGame=function(...a){const r=_sv.apply(this,a);try{if(vActive()&&started&&!over){const d=JSON.parse(localStorage.getItem('vcs.save')||'null');if(d&&d.mode==='duel'){d.var=VAR.id;localStorage.setItem('vcs.save',JSON.stringify(d));}}}catch(e){}return r;};}
{const _rg=resumeGame;resumeGame=function(...a){const d=loadSave();if(d&&d.mode==='duel'&&d.var)varNext=d.var;const r=_rg.apply(this,a);varHud();drawHL();return r;};}
{const _st=showStart;showStart=function(...a){const r=_st.apply(this,a);try{varHud();}catch(e){}return r;};}
if(typeof showMenu==='function'){const _sm=showMenu;showMenu=function(...a){const r=_sm.apply(this,a);try{varHud();}catch(e){}return r;};}
Object.assign(window.__dbg,{vr:{start:(id,side,fen,l)=>{if(l!=null)lvl=l;varNext=id;varFen=fen||null;newGame(side,fen||null,'us','ir');varFen=null;},get:()=>({id:VAR.id,active:vActive(),next:varNext}),set:id=>{PK.rules=id;syncStart();},checks:()=>VR.checks(G),rec:()=>VR.load(localStorage),hud:()=>$('varhud')&&$('varhud').classList.contains('on')?$('varhud').textContent:'',end:()=>window.__varEnd||null,fix:u=>VR.safeFix(VAR.id,G,u),win:()=>VR.immediateWin(VAR.id,G)}});
// ================= 6.2 Fog of War (Rules of Engagement variant) =================
const fogOn=()=>vActive()&&VAR.id==='fog'&&started&&!over;let FOGG=null,FOGM={},FOGV=null;const FOGMAT=new THREE.MeshBasicMaterial({color:0x07090c,transparent:true,opacity:.88,depthWrite:false});
function fogFx(){const on=fogOn();if(FOGG){scene.remove(FOGG);FOGG=null;}FOGV=on?(abReveal()?new Set(ALL64):VR.vision(G,you)):null;
 for(const q in pieces){const p=pieces[q],pc=G.get(q);p.visible=!on||!pc||pc.color===you||FOGV.has(q);}
 if(!on)return;FOGG=new THREE.Group();FOGG.userData.fog=1;for(const f of 'abcdefgh')for(let r=1;r<=8;r++){const q=f+r;if(FOGV.has(q))continue;const m=new THREE.Mesh(hlGeo,FOGMAT);m.position.copy(A.pos(q)).setY(.06);m.renderOrder=30;m.userData.fogsq=q;FOGG.add(m);}scene.add(FOGG);}
{const _dh=drawHL;drawHL=function(...a){const r=_dh.apply(this,a);try{fogFx();}catch(e){}return r;};}
{const _wt=warTags;warTags=function(...a){const r=_wt.apply(this,a);try{fogFx();}catch(e){}return r;};}
{const _tl=TL;TL=function(){const o=_tl();if(!fogOn())return o;return o.map(e=>e.m&&e.m.color!==you?{...e,san:e.m.captured&&FOGV&&FOGV.has(e.m.to)?'?x'+e.m.to:'??'}:e);};}
{const _ng=newGame;newGame=function(...a){FOGM={};return _ng.apply(this,a);};}
{const _eg=endGame;endGame=function(...a){const r=_eg.apply(this,a);try{fogFx();}catch(e){}return r;};}
{const _ask=askAI;askAI=function(...a){if(vAI()&&VAR.id==='fog'){const id=++req,t0=performance.now(),c=G.turn();VR.fogSee(G,c,FOGM);const m=VR.fogBest(G,c,FOGM,ChessBase);
   const go=()=>{if(id!==req||over)return;if(busy||performance.now()-t0<600)return setTimeout(go,60);applyMove({from:m.from,to:m.to,promotion:m.promotion},false);};if(m)setTimeout(go,60);return;}
  return _ask.apply(this,a);};}
// 6.4 Commander Paths: skill tree overlay, one equipped active ability per match.
const ALL64=[...'abcdefgh'].flatMap(f=>[1,2,3,4,5,6,7,8].map(r=>f+r));let ABM=null,ABFEN='',ABMARK=[];
const abOK=()=>started&&!over&&!NET&&!PZ&&!COOP&&MODE==='duel'&&!REVIEW;
function abReveal(){return !!(ABM&&ABM.used&&ABM.left>0&&(ABM.ab==='flare'||ABM.ab==='satellite'));}
function abBtn(){let b=$('babil');if(!b){b=document.createElement('button');b.id='babil';b.className='b';b.style.cssText='position:fixed;left:50%;bottom:2.2vh;transform:translateX(-50%);z-index:30;padding:.9vh 2.2vh;font-size:1.5vh;letter-spacing:.15em;border:1px solid #e8c060;background:rgba(20,16,8,.85);color:#f4e2b0;display:none';b.addEventListener('click',e=>{e.stopPropagation();abUse();});document.body.appendChild(b);}
 const show=ABM&&ABM.ab&&abOK();b.style.display=show?'':'none';if(show){const A=CPATH.ABIL[ABM.ab];b.disabled=ABM.used;b.textContent=(ABM.used?(ABM.left>0?'ACTIVE · ':'USED · '):'ABILITY · ')+A.name.toUpperCase();b.title=A.desc;}return b;}
function abFlare(){ABMARK=[];if(fogOn())return;const c=you,o=c==='w'?'b':'w';for(const row of G.board())for(const q of row)if(q&&q.color===c&&q.type!=='k'&&G.isAttacked(q.square,o))ABMARK.push(q.square);}
function abApply(){const a=ABM.ab;if(a==='overwatch'||a==='insight'){$('bhint').click();}else{abFlare();drawHL();if(fogOn())fogFx();setStatus(fogOn()?'RECON FLARE · BOARD REVEALED':`RECON FLARE · ${ABMARK.length} OF YOUR PIECES UNDER ATTACK`);}}
function abTick(){if(!ABM||!ABM.used||ABM.left<=0||!abOK()||!myTurn()||busy)return;const f=G.fen();if(f===ABFEN)return;ABFEN=f;ABM.left--;if(ABM.left>0)abApply();else{ABMARK=[];drawHL();if(fogOn())fogFx();}abBtn();}
function abUse(){if(!ABM||ABM.used||!abOK())return false;if(!myTurn()||busy){setStatus('WAIT FOR YOUR TURN');return false;}const a=ABM.ab;
 if(a==='retreat'||a==='iron'){if(!G.history().length){setStatus('NOTHING TO TAKE BACK');return false;}CPATH.use(ABM);ABM.left=0;$('bundo').click();if(a==='iron')setTimeout(()=>{if(G.history().length)$('bundo').click();},700);setStatus(a==='iron'?'IRON LINE · TWO MOVES TAKEN BACK':'TACTICAL RETREAT · MOVE TAKEN BACK');}
 else{CPATH.use(ABM);ABFEN=G.fen();abApply();}
 UIS&&UIS('ok');abBtn();return true;}
// flare marks stay until you move; fog reveal stays while turns are left
{const _dh=drawHL;drawHL=function(...a){const r=_dh.apply(this,a);if(abReveal()&&!fogOn())for(const q of ABMARK)mark(q,HM.cap,.9);return r;};}
{const _ng=newGame;newGame=function(...a){const r=_ng.apply(this,a);const s=CPATH.load();ABM=s.eq?CPATH.match(s.eq):null;ABFEN='';ABMARK=[];setTimeout(abBtn,50);return r;};}
setInterval(()=>{try{if(ABM&&ABM.used&&ABM.left>0)abTick();abBtn();}catch(e){}},400);
// the overlay: three columns of eight nodes
function pathsOpen(){let o=$('cpaths');if(!o){o=document.createElement('div');o.id='cpaths';o.addEventListener('click',e=>e.stopPropagation());document.body.appendChild(o);}o.style.display='';pathsRender();try{UIS('whoosh');}catch(e){}}
function pathsRender(){const o=$('cpaths');if(!o)return;const xp=PG.load().xp,s=CPATH.load(),bk=CPATH.bank(xp,s);
 o.innerHTML=`<div class="cphead"><div><div class="cpk">COMMANDER PATHS</div><h3>Banked XP <b id="cpbank">${bk}</b></h3><i class="cpsub">spending XP never lowers your Commander Level</i></div><div class="cpbtns"><button class="b" id="cprespec">RESET PATHS</button> <button class="b" id="cpclose">CLOSE</button></div></div>
 <p class="cpintro">Equip one ability. In a match against the AI, use it once with the ABILITY button.</p><div class="cpgrid">${CPATH.PATHS.map(p=>{const got=p.nodes.filter(n=>s.own.includes(n.id)).length;return `<div class="cpcol cp-${p.id}" data-p="${p.id}"><div class="cpban"><span class="cpemb">${ART.icon(p.id)}</span><div><h3>${p.name}</h3><p>${p.desc}</p></div><em class="cpprog"><b style="width:${got/p.nodes.length*100}%"></b><span>${got}/${p.nodes.length}</span></em></div><div class="cptrack">${p.nodes.map(n=>{const own=s.own.includes(n.id),can=CPATH.can(xp,s,n.id);return `<div class="cpnode${own?' own':''}${can?' can':''}${n.abil?' abil':''}" data-n="${n.id}"><span class="cpmed">${n.abil?ART.icon(n.abil):n.n===8?ART.icon('perk'):n.n}</span><div class="cptx"><b>${n.n}. ${n.name}</b>${n.abil?' <i class="cpab">ABILITY</i>':''}<br><span class="cpd">${n.desc}</span></div><div class="cpact">${own?(n.abil?`<button class="b cpeq" data-a="${n.abil}" ${s.eq===n.abil?'disabled':''}>${s.eq===n.abil?'Equipped':'Equip'}</button>`:'<span class="cpown">Owned</span>'):`<button class="b cpbuy" data-n="${n.id}" ${can?'':'disabled'}>Unlock · ${n.cost} XP</button>`}</div></div>`;}).join('')}</div></div>`;}).join('')}</div>`;
 o.querySelectorAll('.cpbuy').forEach(b=>b.onclick=e=>{e.stopPropagation();if(CPATH.buy(PG.load().xp,b.dataset.n)){UIS&&UIS('ok');}pathsRender();});
 o.querySelectorAll('.cpeq').forEach(b=>b.onclick=e=>{e.stopPropagation();CPATH.equip(b.dataset.a);UIS&&UIS('click');pathsRender();});
 $('cpclose').onclick=e=>{e.stopPropagation();o.style.display='none';};$('cprespec').onclick=e=>{e.stopPropagation();CPATH.respec();pathsRender();};}
{const _rp=renderProg;renderProg=function(...a){const r=_rp.apply(this,a);const host=$('pgbrief');if(host&&!$('pgpaths')){const b=document.createElement('button');b.className='b cpgo';b.id='pgpaths';b.textContent='COMMANDER PATHS';b.onclick=e=>{e.stopPropagation();UIS&&UIS('ok');pathsOpen();};(host.querySelector('.rpacts')||host).appendChild(b);}return r;};}
Object.assign(window.__dbg,{paths:{open:pathsOpen,load:()=>CPATH.load(),buy:id=>CPATH.buy(PG.load().xp,id),equip:a=>CPATH.equip(a),respec:()=>CPATH.respec(),match:()=>ABM&&{...ABM},use:()=>abUse(),marks:()=>[...ABMARK],reveal:()=>abReveal(),btn:()=>{const b=abBtn();return {show:b.style.display!=='none',text:b.textContent,dis:b.disabled};}}});
// fog: the enemy commander stays silent so radio and reaction lines never reveal hidden moves
let FOGMUTED=0;{const P=Commanders.prototype,oR=P.radio,oX=P.react,mute=(i,k)=>{if(!fogOn()||NET==='hot')return false;if(k&&/^(win|mated|elim)$/.test(k))return false;return i===cmdSeat(you==='w'?'b':'w');};
P.radio=function(i,e){if(mute(i)){FOGMUTED++;return false;}return oR.call(this,i,e);};P.react=function(i,k,l){if(mute(i,k)){FOGMUTED++;return;}return oX.call(this,i,k,l);};}
Object.assign(window.__dbg,{fog:{on:fogOn,vis:()=>FOGV?[...FOGV]:null,mem:()=>({...FOGM}),hidden:()=>Object.keys(pieces).filter(q=>!pieces[q].visible),shade:()=>FOGG?FOGG.children.length:0,muted:()=>FOGMUTED,radio:(i,e)=>CMD?CMD.radio(i,e):'nocmd',enemySeat:()=>cmdSeat(you==='w'?'b':'w')}});

// ================= 2.7 Analysis Board: free study board with a live Stockfish eval bar, three engine lines and FEN/PGN import =================
(function anCss(){const st=document.createElement('style');st.textContent=`
#menu #manal{width:min(150vh,94vw)}#menu #manal .cpw{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2.6vh;height:auto;flex:1;min-height:0}
#anl{display:flex;flex-direction:column;gap:1vh;min-height:0}
#anwrap{display:grid;grid-template-columns:2.2vh auto;gap:1vh;align-items:stretch}
#anbar{position:relative;background:#16181b;border:1px solid var(--line2);overflow:hidden}#anbar i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#f6efdc,#d9cfb4);transition:height .45s cubic-bezier(.2,.8,.2,1)}
#anbar b{position:absolute;left:0;right:0;text-align:center;font:600 .95vh var(--fu);letter-spacing:.02em;z-index:1}#anbar b.top{top:.5vh;color:#e8e0cc}#anbar b.bot{bottom:.5vh;color:#1a1a1a}
#anbar::after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(226,177,60,.55);z-index:1}
#anboard{position:relative;display:grid;grid-template-columns:repeat(8,5.6vh);grid-template-rows:repeat(8,5.6vh);border:2px solid rgba(216,179,106,.7);box-shadow:0 0 0 1px #000,0 1.4vh 4vh rgba(0,0,0,.65);touch-action:none;user-select:none}
#anboard>i{position:relative;display:flex;align-items:center;justify-content:center;font-style:normal;cursor:pointer;font-size:4.6vh;line-height:1;font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif}
#anboard>i.l{background:#dcc9a0}#anboard>i.d{background:#8f6d47}
#anboard>i.lm.l{background:#e8d27a}#anboard>i.lm.d{background:#b39448}
#anboard>i.sel{box-shadow:inset 0 0 0 .4vh #ffcf5a}
#anboard>i.chk{background:radial-gradient(circle,#ff5a4a 0,#d8322a 35%,rgba(216,50,42,0) 75%),var(--sqc,#8f6d47)}
#anboard>i.dot::after{content:'';position:absolute;width:1.5vh;height:1.5vh;border-radius:50%;background:rgba(20,24,20,.38)}
#anboard>i.cap::after{content:'';position:absolute;inset:.3vh;border-radius:50%;border:.45vh solid rgba(20,24,20,.38)}
#anboard>i.pw{color:#fbf6ea;text-shadow:0 0 .12vh #000,0 0 .12vh #000,0 .25vh .5vh rgba(0,0,0,.55)}#anboard>i.pb{color:#17191c;text-shadow:0 0 .12vh rgba(255,255,255,.55),0 .25vh .5vh rgba(0,0,0,.45)}
#anboard>i.drag{opacity:.3}
#anboard>i small{position:absolute;font:600 .95vh var(--fu);letter-spacing:0;pointer-events:none}#anboard>i small.f{right:.35vh;bottom:.15vh}#anboard>i small.r{left:.35vh;top:.2vh}
#anboard>i.l small{color:#8f6d47}#anboard>i.d small{color:#dcc9a0}
#anarr{position:absolute;inset:0;pointer-events:none;z-index:2}
#anghost{position:fixed;z-index:99;pointer-events:none;font-size:5vh;line-height:1;transform:translate(-50%,-55%);font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif}
#anpromo{position:absolute;inset:0;z-index:3;background:rgba(6,8,10,.72);display:none;align-items:center;justify-content:center;gap:1vh;flex-direction:column}#anpromo.on{display:flex}
#anpromo small{font:600 1.05vh var(--fu);letter-spacing:.32em;color:var(--gold)}#anpromo div{display:flex;gap:1vh}
#anpromo button{all:unset;cursor:pointer;width:7.4vh;height:7.4vh;display:flex;align-items:center;justify-content:center;font-size:5.4vh;background:rgba(216,179,106,.14);border:1px solid var(--line2);font-family:'Segoe UI Symbol','DejaVu Sans',serif}#anpromo button:hover,#anpromo button:focus-visible{background:rgba(216,179,106,.35);border-color:var(--gold)}
#annav{display:flex;gap:.6vh;padding-left:3.2vh}#annav .b{min-width:0;padding:0 1.3vh;height:4vh;font-size:1.25vh;letter-spacing:.2em}#annav .b.ico{width:4.6vh;padding:0;font-size:1.7vh;letter-spacing:0;display:inline-flex;align-items:center;justify-content:center}#annav .b:disabled{opacity:.35;pointer-events:none}#annav .sp{flex:1}
#annav .b.on{border-color:var(--gold);color:var(--gold2)}
#anr{display:flex;flex-direction:column;gap:1vh;min-height:0;min-width:0}
#anhead{display:grid;grid-template-columns:auto 1fr auto;gap:.3vh 2vh;align-items:center;padding:1.3vh 1.8vh;background:linear-gradient(90deg,rgba(216,179,106,.14),rgba(10,12,14,.82) 60%);border:1px solid var(--line);border-left:3px solid var(--gold)}
#anhead .ev{font:400 4.4vh/1 var(--fd);color:var(--gold2);letter-spacing:.02em;min-width:11vh}#anhead .vd{display:flex;flex-direction:column;gap:.35vh;min-width:0}#anhead .vd b{font:600 1.9vh var(--fd);letter-spacing:.06em;color:#fff;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#anhead .vd small{font:600 .95vh var(--fu);letter-spacing:.28em;color:var(--mute);text-transform:uppercase}#anhead .vd small b{font:inherit;color:var(--gold)}
#anhead .tg{display:flex;gap:.5vh}#anhead .tg .b{height:3.4vh;padding:0 1.1vh;font-size:1.05vh;letter-spacing:.22em;min-width:0}#anhead .tg .b.on{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.14)}
#anlines{display:flex;flex-direction:column;gap:.5vh}
#anlines button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:8.6vh minmax(0,1fr);align-items:center;gap:1.2vh;padding:.75vh 1.2vh;background:rgba(10,12,14,.74);border:1px solid var(--line);font:400 1.45vh var(--fu);color:var(--txt);min-height:3.6vh;transition:border-color .2s,background .2s}
#anlines button:hover,#anlines button:focus-visible{border-color:var(--gold);background:rgba(24,22,16,.85)}
#anlines button em{font:600 1.5vh var(--fd);font-style:normal;text-align:center;padding:.35vh 0;letter-spacing:.04em}#anlines button em.w{background:#ece3cc;color:#17191c}#anlines button em.k{background:#17191c;color:#ece3cc;border:1px solid rgba(236,226,200,.25)}
#anlines button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#anlines button span b{color:#fff;font-weight:600}
#anlines .ph{opacity:.4;pointer-events:none}
#anop{font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase;display:flex;justify-content:space-between;gap:1vh;white-space:nowrap;overflow:hidden}#anop span{color:var(--mute);letter-spacing:.2em;overflow:hidden;text-overflow:ellipsis}
#anmoves{flex:1;min-height:6vh;overflow:auto;background:rgba(8,10,12,.82);border:1px solid var(--line);padding:.8vh 1vh;display:grid;grid-template-columns:4vh 1fr 1fr;align-content:start;gap:.15vh .4vh;font:400 1.45vh var(--fu)}
#anmoves em{font-style:normal;color:var(--mute);text-align:right;padding:.35vh .6vh .35vh 0}#anmoves button{all:unset;cursor:pointer;padding:.35vh .8vh;color:var(--txt)}#anmoves button:hover{background:rgba(216,179,106,.14)}
#anmoves button.cur{background:rgba(216,179,106,.28);color:#fff;box-shadow:inset 2px 0 0 var(--gold)}#anmoves .none{grid-column:1/-1;color:var(--mute);font-size:1.3vh;padding:.6vh}
#anio{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.6vh}#anio input{min-width:0;background:rgba(0,0,0,.5);border:1px solid var(--line);color:#fff;font:400 1.35vh var(--fu);padding:0 1vh;height:3.6vh}#anio input:focus{outline:none;border-color:var(--gold)}
#anio .b,#antools .b{height:3.6vh;min-width:0;padding:0 1.2vh;font-size:1.05vh;letter-spacing:.22em}
#antools{display:flex;flex-wrap:wrap;gap:.6vh}#antools .b.go{margin-left:auto;border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.16)}
#anst{font:600 1.05vh var(--fu);letter-spacing:.24em;text-transform:uppercase;color:var(--mute);min-height:1.4vh}#anst.ok{color:#8fe0a0}#anst.bad{color:#ff8a7a}
#menu #mext{width:min(150vh,94vw)}#mext .xgrid{grid-template-columns:repeat(4,minmax(0,1fr));gap:1.4vh}
#mext .mpc{grid-template-columns:auto 1fr;grid-template-rows:auto 1fr;align-content:start;min-height:21vh;transition:border-color .2s,background .2s,transform .2s}#mext .mpc em{grid-row:1;font-size:2.8vh;align-self:end;line-height:1}
#mext .mpc i{grid-column:1/-1;margin-top:.8vh;line-height:1.45}#mext .mpc:hover,#mext .mpc:focus-visible,#mext .mpc.nav{border-color:var(--gold)!important;background:linear-gradient(180deg,rgba(226,177,60,.14),rgba(10,12,14,.82))!important}#mext .mpc:hover em,#mext .mpc:focus-visible em{color:var(--gold2)}
#anrep{background:rgba(0,0,0,.5);border:1px solid var(--line);color:var(--txt);font:600 1.05vh var(--fu);letter-spacing:.12em;height:3.6vh;padding:0 .6vh;max-width:24vh}
`;document.head.appendChild(st);})();
const AN=Object.assign(AB.load(localStorage),{sel:null,lines:[],depth:0,msg:'',msgK:'',ret:null,promo:null});
let aeng=null,aeIgn=0,aeOn=false,aeFen=null,aeNext=null,anRaf=0,aeLast=0;
const AGLY={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},aGly=t=>AGLY[t]+'\uFE0E';
function anGame(upto=AN.idx){const c=new Chess(AN.start);for(const u of AN.moves.slice(0,upto)){try{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});}catch(e){break;}}return c;}
function anSave(){AB.save(localStorage,AN);}
function anEngine(){if(aeng)return aeng;try{aeng=new Worker(URL.createObjectURL(new Blob([SFSRC],{type:'text/javascript'})));aeng.postMessage('uci');aeng.postMessage('setoption name Hash value 32');aeng.postMessage('setoption name Contempt value 0');aeng.postMessage('ucinewgame');
 aeng.onmessage=e=>{aeLast=performance.now();anMsg(String(e.data));};aeng.onerror=e=>{e.preventDefault&&e.preventDefault();aeng=null;aeOn=false;aeIgn=0;};}catch(e){aeng=null;}return aeng;}
function anMsg(l){if(l.startsWith('bestmove')){aeOn=false;if(aeNext){const n=aeNext;aeNext=null;anStart(n);return;}if(aeIgn){aeIgn=0;return;}AN.done=true;anPaintEng();return;}if(aeNext||aeIgn||!aeFen)return;const i=AB.parseInfo(l);if(!i||i.multipv>AN.nl)return;
 const s=AB.white(i,aeFen.split(' ')[1]);AN.lines[i.multipv-1]={...s,pv:i.pv,depth:i.depth};if(i.multipv===1)AN.depth=i.depth;if(!anRaf)anRaf=setTimeout(()=>{anRaf=0;anPaintEng();},70);}
// one search in flight at a time: a new request while the engine is busy stops it and starts once its bestmove arrives
// watchdog: if the worker goes quiet mid-search (stop lost, worker stalled) restart it and re-run the current position
setInterval(()=>{if(pane!=='manal'||!AN.eng||!aeng||!$('menu').classList.contains('live'))return;const t=performance.now();
 if(aeOn&&t-aeLast>Math.max(8000,(window.__anMs||15000)+6000)){try{aeng.terminate();}catch(e){}aeng=null;aeOn=false;aeIgn=0;aeNext=null;anGo();}
 else if(!aeOn&&!AN.done&&!AN.lines.length&&!anGame().isGameOver()&&t-aeLast>3000){aeLast=t;anGo();}},1000);
function anStop(){aeNext=null;if(aeng&&aeOn){aeng.postMessage('stop');aeIgn=1;}}
function anStart(fen){const E=anEngine();if(!E)return;aeFen=fen;aeIgn=0;E.postMessage('setoption name MultiPV value '+AN.nl);E.postMessage('position fen '+fen);E.postMessage(`go depth ${window.__anDepth||22} movetime ${window.__anMs||15000}`);aeOn=true;aeLast=performance.now();}
function anGo(){AN.lines=[];AN.depth=0;AN.done=false;const c=anGame();const fen=c.fen();aeFen=fen;
 if(!AN.eng||pane!=='manal'||!$('menu').classList.contains('live')||c.isGameOver()){anStop();anPaintEng();return;}const E=anEngine();if(!E){anPaintEng();return;}
 if(aeOn){aeNext=fen;E.postMessage('stop');}else anStart(fen);anPaintEng();}
function anStatus(c){if(c.isCheckmate())return c.turn()==='w'?'CHECKMATE · BLACK WINS':'CHECKMATE · WHITE WINS';if(c.isStalemate())return 'STALEMATE · DRAW';if(c.isInsufficientMaterial())return 'INSUFFICIENT MATERIAL · DRAW';
 if(c.isThreefoldRepetition())return 'THREEFOLD REPETITION · DRAW';if(c.isDraw())return 'FIFTY-MOVE RULE · DRAW';return (c.turn()==='w'?'WHITE':'BLACK')+' TO MOVE'+(c.isCheck()?' · CHECK':'');}
function anPaintEng(){const H=$('anhead');if(!H)return;const c=anGame(),L=AN.lines,top=L[0],over=c.isGameOver();
 let ev=top?AB.fmt(top):'',vd=top?AB.verdict(top):'';if(over){if(c.isCheckmate()){ev=c.turn()==='w'?'0–1':'1–0';vd=anStatus(c);}else{ev='½–½';vd=anStatus(c);}}
 else if(!AN.eng){ev='—';vd='ENGINE OFF';}else if(!top){ev='…';vd='THINKING';}
 const pct=over?(c.isCheckmate()?(c.turn()==='w'?0:100):50):AN.eng&&top?AB.bar(top):50;const bar=$('anbar');bar.querySelector('i').style.height=pct+'%';
 bar.querySelector('.top').textContent=AN.flip?(top&&AN.eng?AB.fmt(top).replace(/^[+−]/,''):''):'';bar.querySelector('.bot').textContent=AN.flip?'':(top&&AN.eng?AB.fmt(top).replace(/^[+−]/,''):'');bar.classList.toggle('flip',AN.flip);
 bar.querySelector('i').style.top=AN.flip?'0':'';bar.querySelector('i').style.bottom=AN.flip?'auto':'0';
 H.querySelector('.ev').textContent=ev;H.querySelector('.vd b').textContent=vd;
 H.querySelector('.vd small').innerHTML=AN.eng?`STOCKFISH 10 · DEPTH <b>${AN.depth||'…'}</b>${aeOn?' · ANALYSING':AN.done?' · DONE':''}`:'ENGINE PAUSED · PRESS E OR TURN IT ON';
 H.querySelectorAll('[data-ln]').forEach(b=>b.classList.toggle('on',+b.dataset.ln===AN.nl));H.querySelector('#aneng').classList.toggle('on',AN.eng);H.querySelector('#aneng').textContent=AN.eng?'ENGINE ON':'ENGINE OFF';
 const fen=c.fen();$('anlines').innerHTML=over||!AN.eng?'':Array.from({length:AN.nl},(_,i)=>{const l=L[i];if(!l)return `<button class="ph" tabindex="-1"><em class="${i?'k':'w'}">…</em><span>${i===0?'Searching…':''}</span></button>`;
  const txt=AB.pvSan(Chess,fen,l.pv,10).split(' ');return `<button data-pv="${i}" data-navrow><em class="${l.mate!=null?(l.mate>0?'w':'k'):(l.cp>=0?'w':'k')}">${AB.fmt(l)}</em><span><b>${escH(txt[0]||'')}</b> ${escH(txt.slice(1).join(' '))}</span></button>`;}).join('');
 $('anlines').querySelectorAll('[data-pv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const l=AN.lines[+b.dataset.pv];if(l&&l.pv[0]){UIS('click');anPlay(l.pv[0]);}});
 anArrows();}
function anArrows(){const S=$('anarr');if(!S)return;const sq=s=>{let f=s.charCodeAt(0)-97,r=8-+s[1];if(AN.flip){f=7-f;r=7-r;}return [f+.5,r+.5];};let h='';
 const c=anGame();if(!AN.eng||c.isGameOver()){S.innerHTML='';return;}
 AN.lines.slice(0,2).forEach((l,i)=>{if(!l||!l.pv[0])return;const u=l.pv[0],[x1,y1]=sq(u.slice(0,2)),[x2,y2]=sq(u.slice(2,4));const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,e=.42;
  const ex=x2-ux*e,ey=y2-uy*e,w=i?.09:.13,hw=i?.22:.28,col=i?'rgba(120,190,255,.55)':'rgba(255,196,64,.85)';
  h+=`<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${w*2}" stroke-linecap="round"/><polygon points="${x2},${y2} ${ex-uy*hw},${ey+ux*hw} ${ex+uy*hw},${ey-ux*hw}" fill="${col}"/>`;});
 S.innerHTML=h;}
function anRender(){const B=$('anboard');if(!B)return;const c=anGame(),b=c.board(),last=AN.idx?(()=>{const u=AN.moves[AN.idx-1];return [u.slice(0,2),u.slice(2,4)];})():[];
 const tg=AN.sel?c.moves({square:AN.sel,verbose:true}):[];const kc=c.isCheck()?(()=>{for(const r of b)for(const p of r)if(p&&p.type==='k'&&p.color===c.turn())return p.square;})():null;
 let h='';for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){const r=AN.flip?7-rr:rr,f=AN.flip?7-ff:ff,s='abcdefgh'[f]+(8-r),p=b[r][f],lt=(r+f)%2===0;
  const t=tg.find(m=>m.to===s);const cl=[lt?'l':'d',last.includes(s)?'lm':'',AN.sel===s?'sel':'',t?(p||t.flags.includes('e')?'cap':'dot'):'',kc===s?'chk':'',p?(p.color==='w'?'pw':'pb'):''].filter(Boolean).join(' ');
  h+=`<i class="${cl}" data-sq="${s}" style="--sqc:${lt?'#dcc9a0':'#8f6d47'}">${p?aGly(p.type):''}${rr===7?`<small class="f">${'abcdefgh'[f]}</small>`:''}${ff===0?`<small class="r">${8-r}</small>`:''}</i>`;}
 B.innerHTML=h+`<svg id="anarr" viewBox="0 0 8 8"></svg><div id="anpromo"><small>PROMOTE TO</small><div></div></div>`;
 // move list
 const M=$('anmoves'),g=new Chess(AN.start);let n=+AN.start.split(' ')[5]||1,mh='';const sans=[];
 AN.moves.forEach((u,i)=>{let m;try{m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});}catch(e){m=null;}if(!m)return;sans.push(m.san);
  if(m.color==='w')mh+=`<em>${n}.</em>`;else if(i===0)mh+=`<em>${n}…</em><span></span>`;mh+=`<button data-mi="${i+1}" class="${i+1===AN.idx?'cur':''}">${escH(m.san)}</button>`;if(m.color==='b')n++;});
 M.innerHTML=mh||'<div class="none">No moves yet. Click a piece, then a square, or drag it. The engine follows every position.</div>';
 M.querySelectorAll('[data-mi]').forEach(x=>x.onclick=e=>{e.stopPropagation();UIS('click');anJump(+x.dataset.mi);});M.querySelector('.cur')?.scrollIntoView({block:'nearest'});
 const std=AN.start===AB.START,on=std&&AN.idx?OP.name(sans.slice(0,AN.idx)):null;
 $('anop').innerHTML=`<b>${on?'OPENING · '+escH(on):std?'STARTING POSITION':'CUSTOM POSITION'}</b><span>${anStatus(c)}${AN.moves.length?` · MOVE ${AN.idx} / ${AN.moves.length}`:''}</span>`;
 $('anst').textContent=AN.msg;$('anst').className=AN.msgK;
 for(const [id,dis] of [['anfirst',AN.idx===0],['anprev',AN.idx===0],['annext',AN.idx>=AN.moves.length],['anlast',AN.idx>=AN.moves.length]]){const x=$(id);if(x)x.disabled=dis;}
 $('anflip').classList.toggle('on',AN.flip);
 anPaintEng();}
function anMsgSet(t,k=''){AN.msg=t;AN.msgK=k;const s=$('anst');if(s){s.textContent=t;s.className=k;}}
function anPlay(u){const c=anGame();let m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});}catch(e){m=null;}if(!m)return false;const lan=m.lan;
 if(AN.moves[AN.idx]===lan)AN.idx++;else{AN.moves=AN.moves.slice(0,AN.idx).concat([lan]);AN.idx++;}
 AN.sel=null;anMsgSet('');try{aud(A=>m.captured?A.UI.select&&A.UI.select():A.UI.click&&A.UI.click());}catch(e){}anSave();anRender();anGo();return true;}
function anJump(i){i=Math.max(0,Math.min(AN.moves.length,i));if(i===AN.idx)return;AN.idx=i;AN.sel=null;anSave();anRender();anGo();}
function anLoad(start,moves,idx,msg){AN.start=start;AN.moves=moves;AN.idx=idx==null?moves.length:Math.max(0,Math.min(moves.length,idx));AN.sel=null;anSave();anMsgSet(msg||'',msg?'ok':'');anRender();anGo();}
function anTry(from,to){const c=anGame();const ms=c.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!ms.length)return false;
 if(ms.some(m=>m.promotion)){const P=$('anpromo'),col=c.turn();P.querySelector('div').innerHTML=['q','r','b','n'].map(t=>`<button data-p="${t}" class="${col==='w'?'pw':'pb'}" style="color:${col==='w'?'#fbf6ea':'#17191c'};text-shadow:0 0 .15vh ${col==='w'?'#000':'#fff'}">${aGly(t)}</button>`).join('');
  P.classList.add('on');P.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();P.classList.remove('on');anPlay(from+to+b.dataset.p);});P.querySelector('button').focus();return true;}
 return anPlay(from+to);}
function anLast(){if(started&&MODE==='duel'&&!RPL){const h=G.history({verbose:true});if(h.length)return {start:h[0].before,moves:h.map(m=>m.lan),what:'CURRENT GAME'};}
 const r=RP.list().filter(x=>x.mode==='duel').sort((a,b)=>(b.at||0)-(a.at||0))[0];return r?anFromReplay(r):null;}
function anFromReplay(r){try{const c=new Chess(r.fen||AB.START),out=[];for(const m of r.moves){const s=typeof m==='string'?m:m&&m.set?null:m&&m.san;if(!s)break;const mv=c.move(s);if(!mv)break;out.push(mv.lan);}
  return {start:r.fen||AB.START,moves:out,what:(r.title||'REPLAY').toUpperCase()};}catch(e){return null;}}
function anCopy(txt,what){const done=ok=>{anMsgSet(ok?what+' COPIED TO THE CLIPBOARD':what+' IS IN THE BOX · PRESS CTRL+C','ok');};const I=$('anin');I.value=txt;
 try{navigator.clipboard.writeText(txt).then(()=>done(true),()=>{I.focus();I.select();done(false);});}catch(e){I.focus();I.select();done(false);}}
function anPlayHere(){const c=anGame();if(c.isGameOver()){anMsgSet('THE GAME IS ALREADY OVER IN THIS POSITION','bad');return;}const fen=c.fen(),side=c.turn();
 const go=()=>{anStop();startAudio();NET=null;campOp=null;try{netClose();}catch(e){}AN.ret=null;hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
  loading('ANALYSIS · PLAY FROM HERE',()=>{const yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;newGame(side,fen,yf,ef);setChapter('ANALYSIS BOARD · FROM YOUR POSITION');setStatus((side==='w'?'WHITE':'BLACK')+' TO MOVE · YOU PLAY '+(side==='w'?'WHITE':'BLACK'));});};
 if(menuPaused())confirmBox('Analysis board','Abandon this game?','Playing from this position replaces the game in progress.','Abandon',go);else go();}
const anPane=mkPane('manal','Analysis Board',`<div id="anl"><div id="anwrap"><div id="anbar"><i></i><b class="top"></b><b class="bot"></b></div><div id="anboard"></div></div>
 <div id="annav"><button class="b ico" id="anfirst" title="First move (Home)"><svg viewBox="0 0 24 24" width="1.6vh" height="1.6vh" fill="currentColor"><rect x="4" y="5" width="2.6" height="14"/><path d="M20 5v14L8 12z"/></svg></button><button class="b ico" id="anprev" title="Back (←)"><svg viewBox="0 0 24 24" width="1.6vh" height="1.6vh" fill="currentColor"><path d="M17 5v14L6 12z"/></svg></button><button class="b ico" id="annext" title="Forward (→)"><svg viewBox="0 0 24 24" width="1.6vh" height="1.6vh" fill="currentColor"><path d="M7 5v14l11-7z"/></svg></button><button class="b ico" id="anlast" title="Last move (End)"><svg viewBox="0 0 24 24" width="1.6vh" height="1.6vh" fill="currentColor"><path d="M4 5v14l12-7z"/><rect x="17.4" y="5" width="2.6" height="14"/></svg></button><span class="sp"></span><button class="b" id="anflip" title="Flip the board (F)">FLIP</button></div></div>
 <div id="anr"><div id="anhead"><div class="ev">…</div><div class="vd"><b>THINKING</b><small></small></div><div class="tg"><button class="b" id="aneng">ENGINE ON</button><button class="b" data-ln="1">1 LINE</button><button class="b" data-ln="3">3 LINES</button></div></div>
 <div id="anlines"></div><div id="anop"></div><div id="anmoves"></div>
 <div id="anio"><input id="anin" spellcheck="false" autocomplete="off" placeholder="Paste a FEN or a PGN, then press Load"><button class="b" id="anld">LOAD</button></div>
 <div id="antools"><button class="b" id="annew">NEW BOARD</button><button class="b" id="anlg">LAST GAME</button><select id="anrep" title="Load a recorded duel from your replays"></select><button class="b" id="anfen">COPY FEN</button><button class="b" id="anpgn">COPY PGN</button><button class="b go" id="anplay">PLAY FROM HERE</button></div>
 <div id="anst"></div></div>`,'mext');
addExtra({id:'manal',kicker:'STUDY · STOCKFISH 10',title:'Analysis Board',desc:'Paste or play any position and watch a live evaluation bar with the engine\'s three best lines. Load your last game or a replay, then play on from there.'});
$('manaln').textContent='←/→ step through moves · Home/End · F flips · E toggles the engine';
const anB=(id,f)=>{const x=$(id);if(x)x.addEventListener('click',e=>{e.stopPropagation();f(e);});};
anB('anfirst',()=>{UIS('click');anJump(0);});anB('anprev',()=>{UIS('click');anJump(AN.idx-1);});anB('annext',()=>{UIS('click');anJump(AN.idx+1);});anB('anlast',()=>{UIS('click');anJump(AN.moves.length);});
anB('anflip',()=>{UIS('click');AN.flip=!AN.flip;anSave();anRender();});
anB('aneng',()=>{UIS('click');AN.eng=!AN.eng;anSave();anGo();});
anPane.querySelectorAll('[data-ln]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();UIS('click');AN.nl=+b.dataset.ln;anSave();anGo();}));
anB('anld',()=>{const r=AB.parseInput(Chess,$('anin').value);if(r.err){UIS('deny');anMsgSet(r.err.toUpperCase(),'bad');return;}UIS('ok');anLoad(r.start,r.moves,r.moves.length,r.moves.length?`PGN LOADED · ${r.moves.length} HALF-MOVES`:'POSITION LOADED');});
$('anin').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('anld').click();}});
anB('annew',()=>{UIS('click');anLoad(AB.START,[],0,'NEW BOARD · STARTING POSITION');});
anB('anlg',()=>{const g=anLast();if(!g||!g.moves.length){UIS('deny');anMsgSet('NO FINISHED OR RUNNING DUEL TO LOAD YET','bad');return;}UIS('ok');anLoad(g.start,g.moves,g.moves.length,'LOADED · '+g.what);});
anB('anfen',()=>{UIS('click');anCopy(anGame().fen(),'FEN');});
anB('anpgn',()=>{UIS('click');anCopy(AB.toPgn(Chess,AN.start,AN.moves.slice(0,AN.idx),{Event:'US vs IRAN · Analysis Board',Date:new Date().toISOString().slice(0,10).replace(/-/g,'.')}),'PGN');});
anB('anplay',()=>{UIS('ok');anPlayHere();});
function anReps(){const S=$('anrep');if(!S)return;const L=RP.list().filter(x=>x.mode==='duel');S.innerHTML=`<option value="">REPLAYS (${L.length})</option>`+L.map(r=>`<option value="${escH(r.id)}">${escH((r.title||'Duel')+' · '+(r.result||'')+' · '+RP.fmtWhen(r.at))}</option>`).join('');}
$('anrep').addEventListener('click',e=>e.stopPropagation());
$('anrep').addEventListener('change',e=>{const r=RP.get(e.target.value);e.target.value='';if(!r)return;const g=anFromReplay(r);if(!g||!g.moves.length){anMsgSet('THAT REPLAY HAS NO READABLE MOVES','bad');return;}UIS('ok');anLoad(g.start,g.moves,g.moves.length,'LOADED · '+g.what);});
// board input: click-click or drag-and-drop
{let drag=null;const B=$('anboard');
 const sqAt=(x,y)=>{const el=document.elementFromPoint(x,y);const i=el&&el.closest&&el.closest('#anboard>i');return i?i.dataset.sq:null;};
 B.addEventListener('pointerdown',e=>{if(e.button!==0||$('anpromo').classList.contains('on'))return;const s=sqAt(e.clientX,e.clientY);if(!s)return;e.stopPropagation();const c=anGame(),p=c.get(s);
  if(AN.sel&&AN.sel!==s&&anTry(AN.sel,s))return;
  if(p&&p.color===c.turn()&&!c.isGameOver()){AN.sel=s;anRender();UIS('select');const g=document.createElement('div');g.id='anghost';g.textContent=aGly(p.type);g.style.color=p.color==='w'?'#fbf6ea':'#17191c';g.style.textShadow=p.color==='w'?'0 0 .15vh #000,0 .4vh 1vh rgba(0,0,0,.6)':'0 0 .15vh #fff,0 .4vh 1vh rgba(0,0,0,.5)';
   g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';drag={from:s,g,moved:false,x:e.clientX,y:e.clientY};}
  else{if(AN.sel){AN.sel=null;anRender();}}});
 addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;document.body.appendChild(drag.g);B.querySelector(`[data-sq="${drag.from}"]`)?.classList.add('drag');}
  if(drag.moved){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';}});
 addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;d.g.remove();if(!d.moved)return;const s=sqAt(e.clientX,e.clientY);B.querySelector('.drag')?.classList.remove('drag');
  if(s&&s!==d.from&&anTry(d.from,s))return;anRender();});
 B.addEventListener('click',e=>e.stopPropagation());}
XRENDER.manal=()=>{anReps();anRender();anGo();};
{const _sp=showPane;showPane=function(id,q){const was=pane;const r=_sp(id,q);if(was==='manal'&&id!=='manal'){anStop();}return r;};}
{const _hm=hideMenu;hideMenu=function(...a){anStop();return _hm.apply(this,a);};}
// keyboard: arrows step through the moves, F flips, E toggles the engine; Esc goes back to wherever the board was opened from
{const _nm=navMove;navMove=function(dx,dy){if(pane==='manal'&&dx&&!(document.activeElement&&/INPUT|SELECT/.test(document.activeElement.tagName))){anJump(AN.idx+dx);return;}return _nm(dx,dy);};}
function anBack(){UIS('back');anStop();if(AN.ret==='end'&&over&&started){AN.ret=null;hideMenu();endEl.style.opacity=1;endEl.classList.add('live');return;}AN.ret=null;showPane('mext');}
{const _nb=navBack;navBack=function(){if(pane==='manal'&&!$('mconf').classList.contains('on')){if($('anpromo')?.classList.contains('on')){$('anpromo').classList.remove('on');return;}anBack();return;}return _nb();};}
anPane.querySelector('.mback2').addEventListener('click',e=>{if(AN.ret==='end'){e.stopImmediatePropagation();anBack();}},true);
addEventListener('keydown',e=>{if(pane!=='manal'||!menuLive()||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
 const k=e.key;if(k==='Home'){anJump(0);}else if(k==='End'){anJump(AN.moves.length);}else if(k==='f'||k==='F'){$('anflip').click();}else if(k==='e'||k==='E'){$('aneng').click();}else return;e.preventDefault();e.stopImmediatePropagation();},true);
// open from the end card and from the coach review
function anOpenGame(ply){const h=G.history({verbose:true});if(!h.length)return;AN.ret='end';hideEnd();coEl.classList.remove('live');showMenu();anLoad(h[0].before,h.map(m=>m.lan),ply==null?h.length:ply,'LOADED · YOUR LAST GAME');showPane('manal');}
{const r=$('endcoach').parentNode,b=document.createElement('button');b.className='b';b.id='endanal';b.textContent='ANALYSE';b.style.display='none';$('endcoach').after(b);b.addEventListener('click',e=>{e.stopPropagation();UIS('ok');anOpenGame();});}
{const _se=showEnd;showEnd=function(...a){const r=_se.apply(this,a);try{$('endanal').style.display=MODE==='duel'&&!PZ&&!RPL&&G.history().length>=1?'':'none';}catch(e){}return r;};}
{const hd=$('coclose');if(hd){const b=document.createElement('button');b.className='b';b.id='coanal';b.textContent='ANALYSE';hd.before(b);b.style.marginRight='1vh';
 b.addEventListener('click',e=>{e.stopPropagation();UIS('ok');const on=$('cobody').querySelector('.cokey li.on');const k=on&&window.__coach&&window.__coach.key[+on.dataset.i];anOpenGame(k?k.ply:null);});}}
Object.assign(window.__dbg,{an:{state:()=>({start:AN.start,moves:AN.moves.slice(),idx:AN.idx,flip:AN.flip,eng:AN.eng,nl:AN.nl,lines:AN.lines,depth:AN.depth,top:AN.lines[0]||null,fen:anGame().fen(),on:aeOn,ret:AN.ret}),
 play:u=>anPlay(u),jump:i=>anJump(i),load:(s,m,i)=>anLoad(s,m||[],i),try:(a,b)=>anTry(a,b),last:()=>anLast(),open:ply=>anOpenGame(ply)}});

// ================= 2.8 Board Editor: set up any position on the Analysis Board =================
(function peCss(){const st=document.createElement('style');st.textContent=`
#manal.ed #anlines,#manal.ed #anop,#manal.ed #anmoves,#manal.ed #anio,#manal.ed #antools,#manal.ed #annav .ico,#manal.ed #anhead .tg,#manal.ed #anarr,#manal.ed #anst{display:none!important}
#anped{display:none;flex-direction:column;gap:1vh;min-height:0;flex:1}#manal.ed #anped{display:flex}
#anped h4{margin:0;font:600 1vh var(--fu);letter-spacing:.32em;color:var(--gold);text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;gap:1vh;white-space:nowrap}#anped h4 span{color:var(--mute);letter-spacing:.18em;overflow:hidden;text-overflow:ellipsis}
#anped .sec{display:flex;flex-direction:column;gap:.7vh;padding:.9vh 1.2vh;background:rgba(10,12,14,.74);border:1px solid var(--line)}
#pepal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.5vh}
#pepal button{all:unset;box-sizing:border-box;cursor:pointer;height:4.6vh;display:flex;align-items:center;justify-content:center;font-size:3.6vh;line-height:1;border:1px solid rgba(0,0,0,.5);font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif;transition:box-shadow .15s,filter .15s}
#pepal button.pw{background:#8f6d47;color:#fbf6ea;text-shadow:0 0 .12vh #000,0 0 .12vh #000,0 .25vh .5vh rgba(0,0,0,.55)}#pepal button.pb{background:#dcc9a0;color:#17191c;text-shadow:0 0 .12vh rgba(255,255,255,.55),0 .2vh .4vh rgba(0,0,0,.35)}
#pepal button.er{background:rgba(216,179,106,.08);border-color:var(--line);font:600 1vh var(--fu);letter-spacing:.22em;color:var(--txt)}#pepal button.er svg{width:2.2vh;height:2.2vh}
#pepal button:hover,#pepal button:focus-visible{filter:brightness(1.12);box-shadow:inset 0 0 0 .2vh rgba(255,207,90,.7)}#pepal button.on{box-shadow:inset 0 0 0 .35vh #ffcf5a,0 0 1.4vh rgba(255,196,64,.45)}
#anped .ln{display:grid;grid-template-columns:13vh minmax(0,1fr);align-items:center;gap:1vh}#anped .ln>small{font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase}
#anped .row{display:flex;flex-wrap:wrap;gap:.5vh;justify-content:flex-start}#anped .row .b{height:3.4vh;min-width:0;padding:0 1.1vh;font-size:1vh;letter-spacing:.2em;margin:0}
#anped .row .b.on{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.18)}#anped .row .b:disabled{opacity:.28;pointer-events:none}
#pefen{font:400 1.2vh/1.35 ui-monospace,Consolas,monospace;color:#cfc8b6;word-break:break-all;user-select:text;padding-top:.2vh;border-top:1px solid var(--line)}
#pefoot{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:.6vh;margin-top:auto}
#pest{font:600 1.05vh var(--fu);letter-spacing:.2em;text-transform:uppercase;padding:0 1.3vh;display:flex;align-items:center;min-height:4.2vh;border:1px solid var(--line);border-left:3px solid #8fe0a0;color:#8fe0a0;background:rgba(10,12,14,.74);overflow:hidden}#pest.bad{border-left-color:#ff8a7a;color:#ff8a7a}
#pefoot .b{height:4.2vh;min-width:0;padding:0 1.8vh;font-size:1.1vh;letter-spacing:.24em;margin:0}#pefoot .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}#pefoot .b.go:disabled{opacity:.35;pointer-events:none}
#manal.ed #anboard{border-color:var(--gold);box-shadow:0 0 0 1px #000,0 0 3vh rgba(226,177,60,.28),0 1.4vh 4vh rgba(0,0,0,.65)}#manal.ed #anboard>i:hover{box-shadow:inset 0 0 0 .3vh rgba(255,207,90,.7)}
#manal.ed #anboard>i.pesrc{opacity:.3}
`;document.head.appendChild(st);})();
const PED={on:false,g:null,turn:'w',want:{K:true,Q:true,k:true,q:true},tool:'P'};
const ERASER='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.2 3.6l4.2 4.2c.8.8.8 2 0 2.8L11 20H6.6l-3-3c-.8-.8-.8-2 0-2.8L13.4 3.6c.8-.8 2-.8 2.8 0zM5 15.6L7.4 18h2.8l1.4-1.4-4.2-4.2z"/></svg>';
{const R=$('anr'),d=document.createElement('div');d.id='anped';d.innerHTML=`
 <div class="sec"><h4>PIECES<span>CLICK A SQUARE TO PLACE · RIGHT-CLICK ERASES · DRAG TO MOVE</span></h4><div id="pepal"></div></div>
 <div class="sec"><div class="ln"><small>SIDE TO MOVE</small><div class="row"><button class="b" data-turn="w">WHITE TO MOVE</button><button class="b" data-turn="b">BLACK TO MOVE</button></div></div>
  <div class="ln"><small>CASTLING</small><div class="row"><button class="b" data-cr="K" title="White may castle king-side">WHITE O-O</button><button class="b" data-cr="Q" title="White may castle queen-side">WHITE O-O-O</button><button class="b" data-cr="k" title="Black may castle king-side">BLACK O-O</button><button class="b" data-cr="q" title="Black may castle queen-side">BLACK O-O-O</button></div></div></div>
 <div class="sec"><div class="ln"><small>BOARD</small><div class="row"><button class="b" id="pestart">START POSITION</button><button class="b" id="peclear">CLEAR BOARD</button><button class="b" id="pekings">KINGS ONLY</button><button class="b" id="peflip">FLIP</button></div></div><h4>FEN<span id="pemat"></span></h4><div id="pefen"></div></div>
 <div id="pefoot"><div id="pest"></div><button class="b" id="pecancel">CANCEL</button><button class="b go" id="pedone">DONE · ANALYSE</button></div>`;R.appendChild(d);
 const tb=document.createElement('button');tb.className='b';tb.id='anedit';tb.textContent='EDIT POSITION';$('annew').after(tb);
 $('pepal').innerHTML=['K','Q','R','B','N','P','','k','q','r','b','n','p','x'].map(t=>t===''?'<button class="er" data-tool="x" title="Eraser (X)">'+ERASER+'</button>':t==='x'?'<button class="er" data-tool="move" title="Move pieces only (M)">MOVE</button>':`<button data-tool="${t}" class="${t===t.toUpperCase()?'pw':'pb'}" title="${t===t.toUpperCase()?'White':'Black'} ${({k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'})[t.toLowerCase()]} (${t===t.toUpperCase()?'':'Shift+'}${t.toUpperCase()})">${aGly(t.toLowerCase())}</button>`).join('');}
function peErr(){return AB.setupError(Chess,PED.g,PED.turn);}
function peFen(){return AB.gridFen(PED.g,PED.turn,PED.want);}
function pePaint(){const B=$('anboard');if(!B||!PED.on)return;let h='';
 for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){const r=AN.flip?7-rr:rr,f=AN.flip?7-ff:ff,s='abcdefgh'[f]+(8-r),p=PED.g[r][f],lt=(r+f)%2===0;
  h+=`<i class="${lt?'l':'d'}${p?(p===p.toUpperCase()?' pw':' pb'):''}" data-sq="${s}">${p?aGly(p.toLowerCase()):''}${rr===7?`<small class="f">${'abcdefgh'[f]}</small>`:''}${ff===0?`<small class="r">${8-r}</small>`:''}</i>`;}
 B.innerHTML=h+`<svg id="anarr" viewBox="0 0 8 8"></svg><div id="anpromo"><small>PROMOTE TO</small><div></div></div>`;
 $('pepal').querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===PED.tool));
 const al=AB.castleAllowed(PED.g);$('anped').querySelectorAll('[data-turn]').forEach(b=>b.classList.toggle('on',b.dataset.turn===PED.turn));
 $('anped').querySelectorAll('[data-cr]').forEach(b=>{const k=b.dataset.cr;b.disabled=!al[k];b.classList.toggle('on',al[k]&&PED.want[k]);});
 const m=AB.material(PED.g);$('pemat').textContent=`MATERIAL · WHITE ${m.w} · BLACK ${m.b}`;$('pefen').textContent=peFen();
 const er=peErr(),st=$('pest');st.textContent=er?er.toUpperCase():`LEGAL POSITION · ${PED.turn==='w'?'WHITE':'BLACK'} TO MOVE`;st.className=er?'bad':'';$('pedone').disabled=!!er;
 const H=$('anhead');H.querySelector('.ev').textContent='EDIT';H.querySelector('.vd b').textContent='BOARD EDITOR';H.querySelector('.vd small').innerHTML=er?'FIX THE POSITION TO ANALYSE IT':'PRESS ENTER OR DONE TO ANALYSE';
 const bar=$('anbar');bar.querySelector('i').style.height='50%';bar.querySelector('.top').textContent='';bar.querySelector('.bot').textContent='';}
function peOpen(){anStop();const c=anGame();PED.g=AB.fenGrid(c.fen());PED.turn=c.turn();const cr=c.fen().split(' ')[2];PED.want={K:cr.includes('K'),Q:cr.includes('Q'),k:cr.includes('k'),q:cr.includes('q')};
 if(cr==='-')PED.want={K:true,Q:true,k:true,q:true};PED.on=true;AN.sel=null;anPane.classList.add('ed');anMsgSet('');pePaint();}
function peClose(apply){if(!PED.on)return false;if(apply){const er=peErr();if(er){UIS('deny');pePaint();return false;}}PED.on=false;anPane.classList.remove('ed');
 if(apply){UIS('ok');anLoad(peFen(),[],0,'POSITION SET UP · '+(PED.turn==='w'?'WHITE':'BLACK')+' TO MOVE');}else{UIS('back');anRender();anGo();}return true;}
function peSet(s,v){const f=s.charCodeAt(0)-97,r=8-+s[1];PED.g[r][f]=v;}
function peGet(s){return PED.g[8-+s[1]][s.charCodeAt(0)-97];}
function peApply(s){const cur=peGet(s);if(PED.tool==='move')return;if(PED.tool==='x'){if(!cur)return;peSet(s,'');UIS('click');}
 else{if(cur===PED.tool){peSet(s,'');UIS('click');}else{if(PED.tool==='K'||PED.tool==='k'){for(let r=0;r<8;r++)for(let f=0;f<8;f++)if(PED.g[r][f]===PED.tool)PED.g[r][f]='';}peSet(s,PED.tool);UIS('select');}}pePaint();}
{const B=$('anboard');let dr=null;const sqAt=(x,y)=>{const el=document.elementFromPoint(x,y);const i=el&&el.closest&&el.closest('#anboard>i');return i?i.dataset.sq:null;};
 B.addEventListener('contextmenu',e=>{if(PED.on)e.preventDefault();});
 B.addEventListener('pointerdown',e=>{if(!PED.on)return;e.stopImmediatePropagation();e.preventDefault();const s=sqAt(e.clientX,e.clientY);if(!s)return;
  if(e.button===2){if(peGet(s)){peSet(s,'');UIS('click');pePaint();}return;}if(e.button!==0)return;const p=peGet(s);
  dr={from:s,p,x:e.clientX,y:e.clientY,moved:false,g:null};},true);
 addEventListener('pointermove',e=>{if(!dr||!dr.p)return;if(!dr.moved&&Math.hypot(e.clientX-dr.x,e.clientY-dr.y)>6){dr.moved=true;const g=document.createElement('div');g.id='anghost';g.textContent=aGly(dr.p.toLowerCase());
   const w=dr.p===dr.p.toUpperCase();g.style.color=w?'#fbf6ea':'#17191c';g.style.textShadow=w?'0 0 .15vh #000,0 .4vh 1vh rgba(0,0,0,.6)':'0 0 .15vh #fff,0 .4vh 1vh rgba(0,0,0,.5)';document.body.appendChild(g);dr.g=g;B.querySelector(`[data-sq="${dr.from}"]`)?.classList.add('pesrc');}
  if(dr.g){dr.g.style.left=e.clientX+'px';dr.g.style.top=e.clientY+'px';}});
 addEventListener('pointerup',e=>{if(!dr)return;const d=dr;dr=null;if(d.g)d.g.remove();if(!PED.on)return;
  if(!d.moved){peApply(d.from);return;}const s=sqAt(e.clientX,e.clientY);peSet(d.from,'');if(s){if(d.p==='K'||d.p==='k'){}peSet(s,d.p);}UIS(s?'select':'click');pePaint();});}
$('pepal').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');e.stopPropagation();if(!b)return;PED.tool=b.dataset.tool;UIS('click');pePaint();});
$('anped').addEventListener('click',e=>{e.stopPropagation();const t=e.target.closest('[data-turn],[data-cr]');if(!t)return;UIS('click');if(t.dataset.turn)PED.turn=t.dataset.turn;else{const k=t.dataset.cr;PED.want[k]=!PED.want[k];}pePaint();});
anB('anedit',()=>{UIS('ok');peOpen();});
anB('pestart',()=>{UIS('click');PED.g=AB.fenGrid(AB.START);PED.turn='w';PED.want={K:true,Q:true,k:true,q:true};pePaint();});
anB('peclear',()=>{UIS('click');PED.g=AB.emptyGrid();pePaint();});
anB('pekings',()=>{UIS('click');PED.g=AB.emptyGrid();peSet('e1','K');peSet('e8','k');pePaint();});
anB('peflip',()=>{UIS('click');AN.flip=!AN.flip;anSave();pePaint();});
anB('pecancel',()=>peClose(false));anB('pedone',()=>peClose(true));
{const _r=anRender;anRender=function(...a){if(PED.on)return pePaint();return _r.apply(this,a);};}
{const _p=anPaintEng;anPaintEng=function(...a){if(PED.on)return;return _p.apply(this,a);};}
{const _g=anGo;anGo=function(...a){if(PED.on){anStop();return;}return _g.apply(this,a);};}
{const _j=anJump;anJump=function(...a){if(PED.on)return;return _j.apply(this,a);};}
{const _f=$('anflip');_f.addEventListener('click',e=>{if(PED.on){e.stopImmediatePropagation();$('peflip').click();}},true);}
$('aneng').addEventListener('click',e=>{if(PED.on)e.stopImmediatePropagation();},true);
{const _nb=navBack;navBack=function(){if(pane==='manal'&&PED.on&&!$('mconf').classList.contains('on')){peClose(false);return;}return _nb();};}
{const _sp=showPane;showPane=function(id,q){if(PED.on&&id!=='manal'){PED.on=false;anPane.classList.remove('ed');}return _sp(id,q);};}
window.__pedKey=e=>PED.on&&pane==='manal'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Enter'||e.key==='Delete'||/^[kqrbnpxmtKQRBNPXMT]$/.test(e.key));
addEventListener('keydown',e=>{if(!PED.on||pane!=='manal'||!menuLive()||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
 const k=e.key,lk=k.toLowerCase();if('kqrbnp'.includes(lk)&&lk.length===1){PED.tool=e.shiftKey?lk:lk.toUpperCase();UIS('click');pePaint();}
 else if(lk==='x'||k==='Delete'){PED.tool='x';UIS('click');pePaint();}else if(lk==='m'){PED.tool='move';UIS('click');pePaint();}
 else if(lk==='t'){PED.turn=PED.turn==='w'?'b':'w';UIS('click');pePaint();}else if(k==='Enter'){peClose(true);}else return;e.preventDefault();e.stopImmediatePropagation();},true);
$('manaln').textContent='←/→ step through moves · Home/End · F flips · E toggles the engine · Edit Position sets up any board';
Object.assign(window.__dbg.an,{ed:{open:()=>peOpen(),close:a=>peClose(a),state:()=>({on:PED.on,fen:PED.on?peFen():null,err:PED.on?peErr():null,tool:PED.tool,turn:PED.turn,want:{...PED.want},grid:PED.g&&PED.g.map(r=>r.slice())}),set:(s,v)=>{peSet(s,v||'');pePaint();}}});

// ================= 2.9 Classic Games: eight famous master games to study, plus Guess the Move on the Analysis Board =================
(function clsCss(){const st=document.createElement('style');st.textContent=`
#menu #mcls{width:min(150vh,94vw)}#menu #mcls .cpw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:2.4vh;height:auto;flex:1;min-height:0}
#clist{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:.8vh;min-height:0}
#clist .clc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:7.4vh minmax(0,1fr);grid-template-rows:auto auto auto;column-gap:1.2vh;align-content:center;padding:1vh 1.3vh;background:rgba(10,12,14,.74);border:1px solid var(--line);border-left:3px solid transparent;transition:background .15s,border-color .15s}
#clist .clc em{grid-row:1/4;font:400 3.2vh/1 var(--fd);font-style:normal;color:var(--gold);align-self:center;letter-spacing:.02em}
#clist .clc b{font:600 1.45vh var(--fu);letter-spacing:.16em;text-transform:uppercase;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#clist .clc small{font:500 1vh var(--fu);letter-spacing:.14em;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase}
#clist .clc span{font:600 .95vh var(--fu);letter-spacing:.22em;color:var(--gold);text-transform:uppercase;margin-top:.3vh}#clist .clc span.nb{color:var(--mute)}
#clist .clc:hover,#clist .clc:focus-visible{background:rgba(216,179,106,.1);border-color:var(--line2)}
#clist .clc.on{background:linear-gradient(90deg,rgba(216,179,106,.2),rgba(10,12,14,.8));border-color:var(--gold);border-left-color:var(--gold2)}
#cdet{display:flex;flex-direction:column;gap:1.2vh;min-height:0;padding:1.8vh 2vh;background:linear-gradient(180deg,rgba(216,179,106,.1),rgba(10,12,14,.85) 40%);border:1px solid var(--line);border-top:3px solid var(--gold)}
#cdet .ck{font:600 1.05vh var(--fu);letter-spacing:.34em;color:var(--gold);text-transform:uppercase}
#cdet h3{margin:0;font:400 4.6vh/1 var(--fd);letter-spacing:.03em;color:var(--gold2);text-transform:uppercase}
#cdet .cpl{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:1.4vh;align-items:center;font:600 1.25vh var(--fu);letter-spacing:.16em;text-transform:uppercase}
#cdet .cpl i{font-style:normal;display:flex;align-items:center;gap:.8vh;min-width:0}#cdet .cpl i:last-child{justify-content:flex-end;text-align:right}
#cdet .cpl i::before{content:'';flex:none;width:1.3vh;height:1.3vh;border:1px solid #000;background:var(--pc)}#cdet .cpl i:last-child::before{order:2}
#cdet .cpl b{font:400 2.6vh/1 var(--fd);color:var(--txt);letter-spacing:.06em}
#cdet .cmid{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2vh;min-height:0}
#cmini{display:grid;grid-template-columns:repeat(8,3.1vh);grid-template-rows:repeat(8,3.1vh);border:2px solid rgba(216,179,106,.6);box-shadow:0 1vh 3vh rgba(0,0,0,.6)}
#cmini i{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:2.6vh;line-height:1;font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif}
#cmini i.l{background:#dcc9a0}#cmini i.d{background:#8f6d47}#cmini i.pw{color:#fbf6ea;text-shadow:0 0 .1vh #000,0 0 .1vh #000}#cmini i.pb{color:#17191c;text-shadow:0 0 .1vh rgba(255,255,255,.5)}#cmini i.lm{box-shadow:inset 0 0 0 .3vh #ffcf5a}
#cdet .cmc{margin-top:.7vh;font:600 .9vh var(--fu);letter-spacing:.24em;color:var(--mute)}#cdet .cst{font:400 1.5vh/1.55 var(--fu);color:#d8d2c2;letter-spacing:.02em;margin:0}
#cdet .cfx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6vh;margin-top:auto}
#cdet .cfx div{padding:.8vh 1vh;background:rgba(0,0,0,.35);border:1px solid var(--line)}#cdet .cfx small{display:block;font:600 .9vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}#cdet .cfx b{font:400 2.2vh/1.1 var(--fd);color:var(--txt);letter-spacing:.04em}
#cdet .cgo{display:flex;gap:.8vh;justify-content:flex-end}#cdet .cgo .b{margin:0;height:4.6vh;padding:0 2.2vh;font-size:1.2vh;letter-spacing:.24em}#cdet .cgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}
#manal.gm #anlines,#manal.gm #anio,#manal.gm #antools,#manal.gm #annav .ico,#manal.gm #anhead .tg,#manal.gm #anarr,#manal.gm #anst,#manal.gm #anedit{display:none!important}
#manal.gm #anbar i{height:50%!important}#manal.gm #anbar b{visibility:hidden}
#angm{display:none;flex-direction:column;gap:1vh;min-height:0}#manal.gm #angm{display:flex}
#angm .sec{padding:1.1vh 1.4vh;background:rgba(10,12,14,.74);border:1px solid var(--line)}
#gmtop{display:grid;grid-template-columns:minmax(0,1fr);gap:.4vh 2vh;align-items:end}#gmtop b{font:600 1.35vh var(--fu);letter-spacing:.2em;color:var(--txt);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gmtop small{grid-column:1;font:600 .95vh var(--fu);letter-spacing:.24em;color:var(--mute);text-transform:uppercase}#gmtop em{grid-row:1/3;grid-column:2;font:400 1vh var(--fu);font-style:normal;letter-spacing:.24em;color:var(--gold);text-align:right;text-transform:uppercase}
#gmtop em b{display:block;font:400 3.4vh/1 var(--fd);color:var(--gold2);letter-spacing:.02em}
#gmprog{grid-column:1;height:.5vh;background:rgba(255,255,255,.08);position:relative;margin-top:.6vh}#gmprog u{position:absolute;left:0;top:0;bottom:0;display:block;text-decoration:none;background:linear-gradient(90deg,#b8873a,#ffcf5a);transition:width .35s}
#gmfb{display:flex;flex-direction:column;gap:.6vh;min-height:9vh;justify-content:center;border-left:3px solid var(--gold)}#gmfb b{font:400 2.6vh/1.05 var(--fd);letter-spacing:.04em;color:var(--gold2)}
#gmfb span{font:600 1vh var(--fu);letter-spacing:.22em;color:var(--mute)}#gmfb p{margin:0;font:italic 400 1.45vh/1.45 var(--fu);color:#e6d7b0}
#gmfb.ok{border-left-color:#8fe0a0}#gmfb.ok b{color:#8fe0a0}#gmfb.bad{border-left-color:#ff8a7a}#gmfb.bad b{color:#ff8a7a}#gmfb.end{border-left-color:var(--gold2);background:linear-gradient(90deg,rgba(216,179,106,.2),rgba(10,12,14,.8))}
#gmstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6vh}#gmstats div{padding:.7vh 1vh;background:rgba(0,0,0,.35);border:1px solid var(--line)}#gmstats small{display:block;font:600 .85vh var(--fu);letter-spacing:.24em;color:var(--mute);text-transform:uppercase}#gmstats b{font:400 2.2vh/1.1 var(--fd);color:var(--txt)}
#gmgo{display:flex;gap:.6vh;justify-content:flex-end;flex-wrap:wrap}#manal.gm #anop{display:none!important}#gmgo .b{margin:0;height:4.2vh;min-width:0;padding:0 1.8vh;font-size:1.1vh;letter-spacing:.22em}#gmgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}#gmgo .b[hidden]{display:none}
#anboard>i.gmh{box-shadow:inset 0 0 0 .45vh #5fd0ff,0 0 1.6vh rgba(95,208,255,.6);z-index:1}#anboard>i.gmx{box-shadow:inset 0 0 0 .45vh #ff6a5a}
#manal.gm #anboard{border-color:#b8873a}
`;document.head.appendChild(st);})();
const CLG=MG.GAMES.map(g=>({...g,mv:MG.parse(Chess,g)}));
const CL={sel:0};
const GM={on:false,g:null,ply:0,tries:0,hint:false,pts:0,max:0,hit:0,first:0,streak:0,bestStreak:0,busy:false,done:false,snap:null,t:0,fb:null};
const clsPane=mkPane('mcls','Classic Games',`<div id="clist"></div><div id="cdet"></div>`,'mext');
addExtra({id:'mcls',kicker:'STUDY · GUESS THE MOVE',title:'Classic Games',desc:'Eight of the most famous games ever played, from the Opera Game to Deep Blue. Study them move by move or play the winner\'s side and guess every move.'});
$('mclsn').textContent='↑/↓ choose a game · Enter guesses the moves · S studies it on the Analysis Board';
const PCOL={w:'#f1e8d2',b:'#25282c'};
function clsMini(g,upto){const c=new Chess();for(const m of g.mv.slice(0,upto))c.move(m.san);const b=c.board(),L=g.mv[upto-1];let h='';
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f],sq='abcdefgh'[f]+(8-r),lt=(r+f)%2===0;h+=`<i class="${lt?'l':'d'}${p?(p.color==='w'?' pw':' pb'):''}${L&&(L.lan.slice(0,2)===sq||L.lan.slice(2,4)===sq)?' lm':''}">${p?aGly(p.type):''}</i>`;}return h;}
function clsRender(){const R=MG.load(localStorage);
 $('clist').innerHTML=CLG.map((g,i)=>{const r=R[g.id];const max=g.mv.filter(m=>m.col===g.side).length*3;return `<button class="clc${i===CL.sel?' on':''}" data-c="${i}"><em>${g.year}</em><b>${escH(g.name)}</b><small>${escH(g.w)} vs ${escH(g.b)}</small><span class="${r?'':'nb'}">${r?`BEST ${r.best} / ${max}`:'NOT PLAYED YET'}</span></button>`;}).join('');
 const g=CLG[CL.sel],r=R[g.id],max=g.mv.filter(m=>m.col===g.side).length*3,moves=Math.ceil(g.mv.length/2);
 $('cdet').innerHTML=`<div class="ck">${g.year} · ${escH(g.where)}</div><h3>${escH(g.name)}</h3>
  <div class="cpl"><i style="--pc:${PCOL.w}">${escH(g.w)}</i><b>${g.res==='1-0'?'1 – 0':'0 – 1'}</b><i style="--pc:${PCOL.b}">${escH(g.b)}</i></div>
  <div class="cmid"><div><div id="cmini">${clsMini(g,r?g.mv.length:Math.floor(g.mv.length/2))}</div><div class="cmc">${r?'FINAL POSITION':'MIDDLEGAME · AFTER '+g.mv[Math.floor(g.mv.length/2)-1].no+'.'+(g.mv[Math.floor(g.mv.length/2)-1].col==='b'?'..':'')+' '+g.mv[Math.floor(g.mv.length/2)-1].san}</div></div><div style="display:flex;flex-direction:column;gap:1.2vh;min-width:0"><p class="cst">${escH(g.story)}</p>
  <div class="cfx"><div><small>MOVES</small><b>${moves}</b></div><div><small>YOU PLAY</small><b>${g.side==='w'?'WHITE':'BLACK'}</b></div><div><small>BEST SCORE</small><b>${r?r.best+' / '+max:'—'}</b></div></div></div></div>
  <div class="cgo"><button class="b" id="clstudy">STUDY ON THE BOARD</button><button class="b go" id="clguess">GUESS THE MOVE</button></div>`;
 $('clstudy').onclick=e=>{e.stopPropagation();clsStudy(CL.sel);};$('clguess').onclick=e=>{e.stopPropagation();gmStart(CL.sel);};}
XRENDER.mcls=clsRender;
$('clist').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;e.stopPropagation();const i=+b.dataset.c;if(i===CL.sel){gmStart(i);return;}CL.sel=i;UIS('click');clsRender();$('clist').querySelector(`[data-c="${i}"]`)?.focus();});
let CLSTUDY=null;
function clsStudy(i){const g=CLG[i];UIS('ok');CLSTUDY={id:g.id,key:g.mv.map(m=>m.lan).join(' ')};AN.ret='cls';anLoad(AB.START,g.mv.map(m=>m.lan),0,'CLASSIC · '+g.name.toUpperCase()+' · STEP THROUGH WITH → TO READ THE NOTES');showPane('manal');}
// --- Guess the Move ---
const gmPane=document.createElement('div');gmPane.id='angm';gmPane.innerHTML=`<div class="sec" id="gmtop"><b></b><small></small><div id="gmprog"><u></u></div></div>
 <div class="sec" id="gmfb"></div><div id="gmstats"></div>
 <div id="gmgo"><button class="b" id="gmquit">QUIT</button><button class="b" id="gmhint">HINT · −1</button><button class="b" id="gmshow">SHOW MOVE</button><button class="b" id="gmagain" hidden>TRY AGAIN</button><button class="b go" id="gmstudy" hidden>STUDY THIS GAME</button></div>`;
$('anhead').after(gmPane);
function gmFb(k,title,sub,note){GM.fb={k,title,sub,note};}
function gmPaint(){if(!GM.on)return;const g=GM.g,side=g.side==='w'?'WHITE':'BLACK',mine=g.mv.filter(m=>m.col===g.side).length;
 const T=$('gmtop');T.querySelector('b').textContent=g.name.toUpperCase();T.querySelector('small').textContent=`${g.w} vs ${g.b} · ${g.year} · YOU PLAY ${side}`;
 $('gmprog').firstElementChild.style.width=(100*GM.ply/g.mv.length)+'%';
 const f=GM.fb||{k:'',title:'',sub:''};const F=$('gmfb');F.className='sec '+(f.k||'');F.innerHTML=`<span>${escH(f.sub||'')}</span><b>${escH(f.title||'')}</b>${f.note?`<p>${escH(f.note)}</p>`:''}`;
 $('gmstats').innerHTML=[['MOVE NO.',`${Math.min(GM.ply,g.mv.length)>=g.mv.length?Math.ceil(g.mv.length/2):Math.floor(GM.ply/2)+1} / ${Math.ceil(g.mv.length/2)}`],['MATCHED',`${GM.hit} / ${GM.done?mine:GM.asked}`],['FIRST TRY',String(GM.first)],['BEST STREAK',String(GM.bestStreak)]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
 for(const id of ['gmhint','gmshow'])$(id).hidden=GM.done;$('gmhint').disabled=GM.hint||GM.busy;$('gmshow').disabled=GM.busy;$('gmagain').hidden=!GM.done;$('gmstudy').hidden=!GM.done;$('gmquit').textContent=GM.done?'CLASSIC GAMES':'QUIT';
 const H=$('anhead');H.querySelector('.ev').textContent=GM.pts;H.querySelector('.vd b').textContent=GM.done?'GAME COMPLETE':'GUESS THE MOVE';
 H.querySelector('.vd small').textContent=GM.done?`${GM.pts} OF ${GM.max} POINTS`:GM.busy?'THE OPPONENT IS MOVING':`${side} TO PLAY · FIND THE MASTER'S MOVE`;
 const B=$('anboard');B.querySelectorAll('.gmh,.gmx').forEach(x=>x.classList.remove('gmh','gmx'));
 if(GM.hint&&!GM.done&&!GM.busy){const u=g.mv[GM.ply]&&g.mv[GM.ply].lan;if(u)B.querySelector(`[data-sq="${u.slice(0,2)}"]`)?.classList.add('gmh');}
 if(GM.bad&&performance.now()-GM.bad.t<900){for(const s of GM.bad.sq)B.querySelector(`[data-sq="${s}"]`)?.classList.add('gmx');}}
const anPlayRaw=anPlay;
function gmNote(ply){const n=GM.g.notes[MG.noteKey(ply)];return n||'';}
function gmAuto(){// play the opponent's moves until it is the player's turn or the game is over
 const g=GM.g;clearTimeout(GM.t);if(GM.ply>=g.mv.length){gmFinish();return;}
 if(g.mv[GM.ply].col===g.side){GM.busy=false;GM.tries=0;GM.hint=false;GM.asked++;anRender();gmPaint();return;}
 GM.busy=true;gmPaint();GM.t=setTimeout(()=>{if(!GM.on)return;const m=g.mv[GM.ply];anPlayRaw(m.lan);GM.ply++;const n=gmNote(GM.ply-1);
  {const R=`${g.side==='w'?'BLACK':'WHITE'} ${GM.fb&&(GM.fb.k==='ok'||GM.fb.k==='bad')?'REPLIED':'PLAYED'} ${m.no}.${m.col==='b'?'..':''} ${m.san}`;
   if(GM.fb&&(GM.fb.k==='ok'||GM.fb.k==='bad'))gmFb(GM.fb.k,GM.fb.title,R,n||GM.fb.note);else gmFb('','YOUR MOVE',R,n||'');}
  gmAuto();},GM.fast?0:650);}
function gmStart(i){const g=CLG[i];CL.sel=i;UIS('ok');if(!GM.on)GM.snap={start:AN.start,moves:AN.moves.slice(),idx:AN.idx,eng:AN.eng,ret:AN.ret};
 Object.assign(GM,{on:true,g,ply:0,tries:0,hint:false,pts:0,hit:0,first:0,streak:0,bestStreak:0,asked:0,busy:false,done:false,bad:null,max:g.mv.filter(m=>m.col===g.side).length*3});
 gmFb('', 'PLAY '+(g.side==='w'?'WHITE':'BLACK')+'\u2019S MOVES','GUESS THE MOVE · 3 POINTS FIRST TRY · 2 SECOND · 1 THIRD',g.story);
 CLSTUDY=null;anStop();AN.ret='cls';AN.flip=g.side==='b';anPane.classList.add('gm');AN.start=AB.START;AN.moves=[];AN.idx=0;AN.sel=null;anMsgSet('');if(pane!=='manal')showPane('manal');anRender();gmAuto();}
function gmEnd(){if(!GM.on)return;clearTimeout(GM.t);GM.on=false;anPane.classList.remove('gm');const s=GM.snap;GM.snap=null;
 if(s){AN.start=s.start;AN.moves=s.moves;AN.idx=s.idx;AN.eng=s.eng;}AN.sel=null;anSave();anRender();}
function gmFinish(){const g=GM.g;GM.busy=false;GM.done=true;const pct=Math.round(100*GM.pts/GM.max);const prev=(MG.load(localStorage)[g.id]||{}).best||0;const rec=MG.record(localStorage,g.id,GM.pts,GM.max);
 gmFb('end',`${MG.grade(pct)} · ${pct}%`,GM.pts>prev?`NEW BEST · ${GM.pts} OF ${GM.max} POINTS`:`${GM.pts} OF ${GM.max} POINTS · BEST ${rec.best}`,gmNote(g.mv.length-1)||g.story);UIS('ok');anRender();gmPaint();}
function gmGuess(u){const g=GM.g,m=g.mv[GM.ply];if(!m)return false;
 if(u===m.lan){const p=MG.points(GM.tries,GM.hint);GM.pts+=p;GM.hit++;if(GM.tries===0&&!GM.hint){GM.first++;GM.streak++;GM.bestStreak=Math.max(GM.bestStreak,GM.streak);}else GM.streak=0;
  anPlayRaw(u);GM.ply++;gmFb('ok',p?`CORRECT · +${p}`:'CORRECT',`${m.no}.${m.col==='b'?'..':''} ${m.san} · ${GM.tries===0?'FIRST TRY':GM.tries===1?'SECOND TRY':'THIRD TRY'}${GM.hint?' · WITH A HINT':''}`,gmNote(GM.ply-1));UIS('ok');gmAuto();return true;}
 GM.tries++;GM.streak=0;let san=u;try{const c=anGame();const mv=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});san=mv?mv.san:u;}catch(e){}
 GM.bad={sq:[u.slice(0,2),u.slice(2,4)],t:performance.now()};AN.sel=null;UIS('deny');
 if(GM.tries>=3){gmShow(`${san} WAS NOT IT`);return true;}
 gmFb('bad',`${san} · NOT THE MASTER'S MOVE`,`${3-GM.tries} ${3-GM.tries===1?'TRY':'TRIES'} LEFT · WORTH ${MG.points(GM.tries,GM.hint)} ${MG.points(GM.tries,GM.hint)===1?'POINT':'POINTS'}`,'');anRender();setTimeout(()=>{if(GM.on)gmPaint();},950);return true;}
function gmShow(why){const g=GM.g,m=g.mv[GM.ply];if(!m||GM.busy||GM.done)return;GM.streak=0;anPlayRaw(m.lan);GM.ply++;
 gmFb('bad',`THE MOVE WAS ${m.san}`,why||'MOVE SHOWN · NO POINTS',gmNote(GM.ply-1));gmAuto();}
{const _p=anPlay;anPlay=function(u){if(GM.on){if(GM.busy||GM.done)return false;return gmGuess(u);}return _p(u);};}
{const _t=anTry;anTry=function(f,t){if(GM.on&&(GM.busy||GM.done||anGame().turn()!==GM.g.side)){UIS('deny');return false;}return _t(f,t);};}
{const _r=anRender;anRender=function(...a){const r=_r.apply(this,a);if(GM.on)gmPaint();
 if(!GM.on&&CLSTUDY&&!PED.on){if(AN.start===AB.START&&AN.moves.join(' ')===CLSTUDY.key){const g=CLG.find(x=>x.id===CLSTUDY.id);const n=AN.idx?g.notes[MG.noteKey(AN.idx-1)]:'';const m=AN.idx?g.mv[AN.idx-1]:null;
  anMsgSet(m?`${m.no}.${m.col==='b'?'..':''} ${m.san}${n?' · '+n:''}`:'CLASSIC · '+g.name.toUpperCase()+' · STEP THROUGH WITH → TO READ THE NOTES',n?'ok':'');}else CLSTUDY=null;}return r;};}
{const _p=anPaintEng;anPaintEng=function(...a){if(GM.on){gmPaint();return;}return _p.apply(this,a);};}
{const _g=anGo;anGo=function(...a){if(GM.on){anStop();return;}return _g.apply(this,a);};}
{const _j=anJump;anJump=function(...a){if(GM.on)return;return _j.apply(this,a);};}
$('aneng').addEventListener('click',e=>{if(GM.on)e.stopImmediatePropagation();},true);
anB('gmquit',()=>{UIS('back');gmEnd();showPane('mcls');});anB('gmhint',()=>{if(GM.hint||GM.busy||GM.done)return;GM.hint=true;UIS('click');gmFb('', 'HINT · MOVE THE HIGHLIGHTED PIECE','THE NEXT CORRECT GUESS IS WORTH ONE POINT LESS','');gmPaint();});
anB('gmshow',()=>{UIS('click');gmShow();});anB('gmagain',()=>{gmStart(CLG.indexOf(GM.g));});
anB('gmstudy',()=>{const i=CLG.indexOf(GM.g);gmEnd();clsStudy(i);});
{const _b=anBack;anBack=function(){if(GM.on){UIS('back');gmEnd();showPane('mcls');return;}if(AN.ret==='cls'){UIS('back');anStop();AN.ret=null;CLSTUDY=null;showPane('mcls');return;}return _b();};}
{const _sp=showPane;showPane=function(id,q){if(GM.on&&id!=='manal')gmEnd();return _sp(id,q);};}
addEventListener('keydown',e=>{if(pane!=='mcls'||!menuLive()||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;const k=e.key;
 if(k==='s'||k==='S'){e.preventDefault();e.stopImmediatePropagation();clsStudy(CL.sel);}},true);
{const _r=anRender;anRender=function(...a){const r=_r.apply(this,a);const P=$('manal');if(P){const h=P.querySelector('h2'),cb=P.querySelector('.crumb b'),t=GM.on?'Guess the Move':CLSTUDY&&AN.ret==='cls'?'Classic Games':'Analysis Board';if(h&&h.dataset.t!==t){h.dataset.t=t;h.textContent=t;if(cb)cb.textContent=t;}}return r;};}
Object.assign(window.__dbg,{cls:{games:()=>CLG.map(g=>({id:g.id,n:g.mv.length,side:g.side})),sel:i=>{CL.sel=i;clsRender();},start:i=>gmStart(i),study:i=>clsStudy(i),end:()=>gmEnd(),
 state:()=>({on:GM.on,id:GM.g&&GM.g.id,ply:GM.ply,pts:GM.pts,max:GM.max,hit:GM.hit,first:GM.first,tries:GM.tries,hint:GM.hint,busy:GM.busy,done:GM.done,fb:GM.fb,next:GM.g&&GM.g.mv[GM.ply]?GM.g.mv[GM.ply].lan:null}),
 fast:v=>{GM.fast=!!v;},guess:u=>anTry(u.slice(0,2),u.slice(2,4))||false,rec:()=>MG.load(localStorage)}});
// 2.9 Extras grid: compact cards once the grid needs a third row, so every card stays fully inside the panel
{const st=document.createElement('style');st.textContent=`#menu #mext .xgrid.dense{grid-template-columns:repeat(5,minmax(0,1fr));gap:1.2vh}#menu #mext .xgrid.dense6{grid-template-columns:repeat(6,minmax(0,1fr));gap:1vh}#menu #mext .xgrid.dense6 .mpc>span{font-size:1.95vh;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.08;letter-spacing:.02em}#menu #mext .xgrid.dense6 .mpc em{font-size:1.9vh}#mext .xgrid.dense6 .mpc i{-webkit-line-clamp:5}#mext .xgrid.dense .mpc{min-height:0;padding-top:1.4vh!important;padding-bottom:1.4vh!important}#mext .xgrid.dense .mpc em{font-size:2.2vh}#mext .xgrid.dense .mpc>span{white-space:nowrap;font-size:2.5vh;min-width:0;overflow:hidden;text-overflow:ellipsis}#mext .xgrid.dense .mpc>span small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mext .xgrid.dense .mpc i{margin-top:.6vh;line-height:1.35;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}`;document.head.appendChild(st);
 const fit=()=>{const g=$('xgrid');if(g){g.classList.toggle('dense',g.children.length>8);g.classList.toggle('dense6',g.children.length>10);}};fit();
 const _ae=addExtra;window.__fitExtras=fit;try{addExtra=function(e){const r=_ae(e);fit();return r;};}catch(_){}}

// ================= 2.10 Board Vision: coordinate, colour and knight-route training against the clock =================
(function visCss(){const st=document.createElement('style');st.textContent=`
#menu #mvis{width:min(150vh,94vw)}#menu #mvis .cpw{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:2.2vh;height:auto;flex:1;min-height:0;overflow:visible}
#vmodes{display:flex;flex-direction:column;gap:.7vh;min-height:0}
#vmodes .vmc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:5.2vh minmax(0,1fr) auto;column-gap:1.2vh;align-items:center;padding:1vh 1.3vh;background:rgba(10,12,14,.74);border:1px solid var(--line);border-left:3px solid transparent;transition:background .15s,border-color .15s}
#vmodes .vmc em{grid-row:1/3;font:400 3vh/1 var(--fd);font-style:normal;color:var(--gold)}#vmodes .vmc small{font:600 .95vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}
#vmodes .vmc b{grid-column:2;font:600 1.5vh var(--fu);letter-spacing:.16em;text-transform:uppercase;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vmodes .vmc span{grid-row:1/3;grid-column:3;text-align:right;font:600 .9vh var(--fu);letter-spacing:.2em;color:var(--mute);text-transform:uppercase}#vmodes .vmc span b{display:block;font:400 2.4vh/1 var(--fd);color:var(--gold2);letter-spacing:.02em}
#vmodes .vmc:hover,#vmodes .vmc:focus-visible{background:rgba(216,179,106,.1);border-color:var(--line2)}#vmodes .vmc.on{background:linear-gradient(90deg,rgba(216,179,106,.2),rgba(10,12,14,.8));border-color:var(--gold);border-left-color:var(--gold2)}
#vmodes .vmc[disabled]{opacity:.45;cursor:default}
#vopts{display:grid;grid-template-columns:auto 1fr;gap:.7vh 1.2vh;align-items:center;padding:1.1vh 1.3vh;background:rgba(10,12,14,.74);border:1px solid var(--line);margin-top:auto}
#vopts small{font:600 .95vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}#vopts .seg{margin-left:0;justify-content:flex-end}#vopts .seg .b{min-width:9vh;padding:.6vh 1.2vh;font-size:1.1vh}
#vopts .seg .b.on{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}
#vbw{position:relative;width:48vh;height:48vh;align-self:start}
#vboard{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border:2px solid rgba(216,179,106,.65);box-shadow:0 1.4vh 4vh rgba(0,0,0,.65);user-select:none}
#vboard i{position:relative;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:4.4vh;line-height:1;cursor:pointer;font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif;transition:box-shadow .12s}
#vboard i.l{background:#dcc9a0}#vboard i.d{background:#8f6d47}#vboard i:hover{box-shadow:inset 0 0 0 .3vh rgba(255,255,255,.45)}
#vboard i u{position:absolute;font:600 1.15vh var(--fu);text-decoration:none;letter-spacing:.04em;opacity:.8;pointer-events:none}#vboard i u.rk{left:.4vh;top:.3vh}#vboard i u.fl{right:.45vh;bottom:.2vh}
#vboard i.l u{color:#8f6d47}#vboard i.d u{color:#dcc9a0}#mvis.nocoord #vboard i u{display:none}
#vboard i.tg{box-shadow:inset 0 0 0 .55vh #5fd0ff,0 0 2vh rgba(95,208,255,.7);z-index:1}#vboard i.ok{box-shadow:inset 0 0 0 .55vh #8fe0a0;z-index:1}#vboard i.bad{box-shadow:inset 0 0 0 .55vh #ff6a5a;z-index:1}
#vboard i.hop::after{content:'';width:1.6vh;height:1.6vh;border-radius:50%;background:rgba(20,22,26,.35)}#vboard i.kn{color:#fbf6ea;text-shadow:0 0 .2vh #000,0 0 .2vh #000,0 .3vh .8vh rgba(0,0,0,.6)}
#vboard i.fg{color:#ffcf5a;text-shadow:0 0 .2vh #000,0 0 1.2vh rgba(255,207,90,.8)}#vboard i.tr{background-image:radial-gradient(circle,rgba(95,208,255,.45) 18%,transparent 20%)}
#vboard.blind i{background:#1b1e22!important;cursor:default}#vboard.blind i u{display:none}
#vblind{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;pointer-events:none}#vboard.blind+#vblind{display:flex}
#vblind small{font:600 1.1vh var(--fu);letter-spacing:.4em;color:var(--mute)}#vblind b{font:400 14vh/1 var(--fd);color:var(--gold2);letter-spacing:.04em;text-shadow:0 1vh 3vh rgba(0,0,0,.7)}
#vend{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1.2vh;background:rgba(6,8,10,.88);border:1px solid var(--gold);text-align:center;padding:3vh}
#vend.on{display:flex}#vend small{font:600 1.05vh var(--fu);letter-spacing:.4em;color:var(--gold)}#vend h3{margin:0;font:400 5vh/1 var(--fd);color:var(--gold2);letter-spacing:.04em}
#vend .vbig{font:400 11vh/1 var(--fd);color:var(--txt)}#vend .vnb{font:600 1.2vh var(--fu);letter-spacing:.3em;color:#8fe0a0}#vend .vnb:empty{display:none}
#vend .vfx{display:grid;grid-template-columns:repeat(3,minmax(0,12vh));gap:.6vh}#vend .vfx div{padding:.7vh;background:rgba(0,0,0,.4);border:1px solid var(--line)}#vend .vfx small{display:block;color:var(--mute);font-size:.85vh;letter-spacing:.24em}#vend .vfx b{font:400 2.4vh/1.1 var(--fd);color:var(--txt)}
#vend .vgo{display:flex;gap:.8vh;margin-top:1vh}#vend .vgo .b{margin:0;padding:1vh 2vh;font-size:1.15vh}#vend .vgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}
#vhud{display:flex;flex-direction:column;gap:1vh;min-height:0}
#vhud .sec{padding:1.2vh 1.5vh;background:rgba(10,12,14,.74);border:1px solid var(--line)}
#vhd small{display:block;font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase}#vhd h3{margin:.4vh 0 .6vh;font:400 3.6vh/1 var(--fd);color:var(--gold2);letter-spacing:.03em;text-transform:uppercase}#vhd p{margin:0;font:400 1.45vh/1.5 var(--fu);color:#d8d2c2}
#vprompt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6vh;min-height:13vh;border-top:3px solid var(--gold)!important;text-align:center}
#vprompt small{font:600 1vh var(--fu);letter-spacing:.34em;color:var(--mute);text-transform:uppercase}#vprompt b{font:400 7vh/1 var(--fd);color:var(--txt);letter-spacing:.04em}#vprompt.ok b{color:#8fe0a0}#vprompt.bad b{color:#ff8a7a}
#vtime{height:.7vh;background:rgba(255,255,255,.08);position:relative}#vtime u{position:absolute;left:0;top:0;bottom:0;display:block;text-decoration:none;background:linear-gradient(90deg,#b8873a,#ffcf5a)}#vtime.low u{background:linear-gradient(90deg,#b8473a,#ff7a5a)}
#vstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6vh}#vstats div{padding:.7vh 1vh;background:rgba(0,0,0,.35);border:1px solid var(--line)}#vstats small{display:block;font:600 .85vh var(--fu);letter-spacing:.24em;color:var(--mute);text-transform:uppercase}#vstats b{font:400 2.4vh/1.1 var(--fd);color:var(--txt)}
#vans{display:grid;grid-template-columns:1fr 1fr;gap:.6vh}#vans .b{margin:0;padding:1.4vh 0;font:400 3vh/1 var(--fd);letter-spacing:.08em;display:flex;align-items:center;justify-content:center;gap:1vh}#vans .b kbd{font:600 1vh var(--fu);color:var(--mute);border:1px solid var(--line2);padding:.2vh .5vh}
#vans .b.ok{border-color:#8fe0a0;color:#8fe0a0}#vans .b.bad{border-color:#ff6a5a;color:#ff8a7a}#vans:empty{display:none}
#vgo{display:flex;gap:.8vh;justify-content:flex-end;margin-top:auto}#vgo .b{margin:0;height:4.6vh;padding:0 2.2vh;font-size:1.2vh;letter-spacing:.24em}#vgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}#vgo .b[hidden]{display:none}#vgo[hidden]{display:none}#vhd{position:relative}#vhd #vstop{position:absolute;right:1.2vh;top:1.2vh;margin:0;height:3.4vh;padding:0 1.6vh;font-size:1.05vh;letter-spacing:.24em}#vhd #vstop[hidden]{display:none}#vhud.nm #vprompt{min-height:9vh}#vhud.nm #vprompt b{font-size:5.6vh}#vhud.nm #vhd p{display:none}
`;document.head.appendChild(st);})();
const VS={mode:0,side:'w',coords:true,run:null,seed:null,fast:false,iv:0,last:null};
const visPane=mkPane('mvis','Board Vision',`<div id="vmodes"></div><div id="vbw"><div id="vboard"></div><div id="vblind"><small>LIGHT OR DARK?</small><b></b></div><div id="vend"></div></div><div id="vhud"></div>`,'mext');
addExtra({id:'mvis',kicker:'TRAINING · AGAINST THE CLOCK',title:'Board Vision',desc:'Learn the board by heart: find squares, name them, tell light from dark blindfold and race the knight across the board. Thirty-second runs with saved bests.'});
$('mvisn').textContent='↑/↓ choose a drill · Enter starts · F flips the board · C shows or hides coordinates · Esc stops a run';
function visMode(){return VIS.MODES[VS.mode];}
function visBest(){const R=VIS.load(localStorage);return VIS.MODES.map(m=>R[m.id+'-'+VS.side]||null);}
function visSquares(){const o=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const F=VS.side==='w'?f:7-f,Rk=VS.side==='w'?7-r:r;o.push(VIS.sq(F,Rk));}return o;}
function visBoard(){const B=$('vboard'),run=VS.run,q=run&&run.q,blind=!!(q&&q.mode==='color');B.classList.toggle('blind',blind);
 const sqs=visSquares();B.innerHTML=sqs.map((s,i)=>{const [f,r]=VIS.fr(s),col=i%8,row=Math.floor(i/8);let c=VIS.isLight(s)?'l':'d',g='';
  if(q&&!run.done){if(q.mode==='name'&&q.sq===s)c+=' tg';if(q.mode==='knight'){if(run.kn===s){c+=' kn';g=aGly('n');}else if(q.sq===s){c+=' fg';g='⚑';}else if(VIS.knightHops(run.kn).includes(s))c+=' hop';if(run.trail.includes(s)&&run.kn!==s)c+=' tr';}}
  if(run&&run.flash&&run.flash.sq.includes(s))c+=' '+run.flash.k;
  const lab=(col===0?`<u class="rk">${r+1}</u>`:'')+(row===7?`<u class="fl">${'abcdefgh'[f]}</u>`:'');return `<i class="${c}" data-sq="${s}">${g}${lab}</i>`;}).join('');
 $('vblind').querySelector('b').textContent=blind&&!run.done?q.sq:'';$('vblind').querySelector('small').textContent='LIGHT OR DARK?';}
function visFmt(ms){return (Math.max(0,ms)/1000).toFixed(1);}
function visHud(){const m=visMode(),run=VS.run,H=$('vhud');const left=run?(run.done?0:run.end-performance.now()):m.secs*1000;H.classList.toggle('nm',!!(run&&!run.done&&run.q&&(run.q.mode==='name'||run.q.mode==='color')));
 const acc=run&&(run.right+run.wrong)?Math.round(100*run.right/(run.right+run.wrong))+'%':'—';
 let prompt='',psub='',pk=run&&run.pk||'';const q=run&&!run.done&&run.q;
 if(!run){psub='PRESS START';prompt=m.secs+'s';}else if(run.done){psub='RUN COMPLETE';prompt=String(run.score);}
 else if(q.mode==='find'){psub='CLICK THE SQUARE';prompt=q.sq;}else if(q.mode==='name'){psub='NAME THE GLOWING SQUARE';prompt='?';}
 else if(q.mode==='color'){psub='LIGHT OR DARK?';prompt=q.sq;}else{psub=`REACH THE FLAG · ${run.left} ${run.left===1?'JUMP':'JUMPS'} LEFT`;prompt=run.kn+' → '+q.sq;}
 let ans='';if(q&&q.mode==='name')ans=q.opts.map((o,i)=>`<button class="b${run.mark&&run.mark[o]?' '+run.mark[o]:''}" data-va="${o}"><kbd>${i+1}</kbd>${o}</button>`).join('');
 else if(q&&q.mode==='color')ans=[['light','LIGHT','L'],['dark','DARK','D']].map(([v,t,k])=>`<button class="b${run.mark&&run.mark[v]?' '+run.mark[v]:''}" data-va="${v}"><kbd>${k}</kbd>${t}</button>`).join('');
 const sig=JSON.stringify([VS.mode,VS.side,!!run,run&&run.done,q&&(q.sq+(q.from||'')),run&&run.kn,run&&run.score,run&&run.mark,pk,prompt,psub,acc,run&&run.streak]);
 if(H.dataset.sig!==sig){H.dataset.sig=sig;
  H.innerHTML=`<div class="sec" id="vhd"><small>${m.kicker}</small><h3>${escH(m.name)}</h3><p>${escH(m.desc)}</p><button class="b" id="vstop"${run&&!run.done?'':' hidden'}>STOP</button></div>
  <div class="sec ${pk}" id="vprompt"><small>${psub}</small><b>${escH(prompt)}</b></div><div id="vtime"><u></u></div>
  <div id="vans">${ans}</div>
  <div id="vstats">${[['SCORE',run?run.score:'—'],['STREAK',run?run.streak:'—'],['ACCURACY',acc],['TIME',`<span id="vtl">${visFmt(left)}</span>`]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
  <div id="vgo"${run&&!run.done?' hidden':''}><button class="b go" id="vstart"${run&&!run.done?' hidden':''}>${run&&run.done?'PLAY AGAIN':'START'}</button></div>`;
  $('vstart').onclick=e=>{e.stopPropagation();visStart();};$('vstop').onclick=e=>{e.stopPropagation();visStop();};}
 const T=$('vtime');T.firstElementChild.style.width=(100*Math.max(0,Math.min(1,left/(m.secs*1000))))+'%';T.classList.toggle('low',!!run&&!run.done&&left<5000);const tl=$('vtl');if(tl)tl.textContent=visFmt(run&&run.done?0:left);}
function visModes(){const B=visBest(),busy=VS.run&&!VS.run.done;const AE=document.activeElement,hadF=!AE||AE===document.body||!!(AE.closest&&AE.closest('#vmodes .vmc'));
 $('vmodes').innerHTML=VIS.MODES.map((m,i)=>`<button class="vmc${i===VS.mode?' on':''}" data-vm="${i}"${busy?' disabled':''}><em>0${i+1}</em><small>${m.kicker} · ${m.secs}s</small><b>${escH(m.name)}</b><span>BEST<b>${B[i]?B[i].best:'—'}</b></span></button>`).join('')+
 `<div id="vopts"><small>VIEW BOARD AS</small><div class="seg"><button class="b${VS.side==='w'?' on':''}" data-vside="w">WHITE</button><button class="b${VS.side==='b'?' on':''}" data-vside="b">BLACK</button></div>
  <small>COORDINATES</small><div class="seg"><button class="b${VS.coords?' on':''}" data-vco="1">SHOW</button><button class="b${VS.coords?'':' on'}" data-vco="0">HIDE</button></div></div>`;
 visPane.classList.toggle('nocoord',!VS.coords);if(pane==='mvis'&&hadF&&!busy)navFocus($('vmodes').querySelector('.vmc.on'),true);}
function visEnd(){const E=$('vend'),run=VS.run;if(!run||!run.done){E.classList.remove('on');E.innerHTML='';return;}const m=visMode();
 const n=run.right+run.wrong,acc=n?Math.round(100*run.right/n):0,avg=run.right?(run.used/run.right/1000).toFixed(2)+'s':'—';
 E.innerHTML=`<small>${escH(m.name.toUpperCase())} · ${VS.side==='w'?'WHITE':'BLACK'} VIEW</small><h3>${VIS.grade(m.id,run.score)}</h3><div class="vbig">${run.score}</div><div class="vnb">${run.rec&&run.rec.newBest?'NEW BEST':''}</div>
  <div class="vfx"><div><small>ACCURACY</small><b>${acc}%</b></div><div><small>PER ANSWER</small><b>${avg}</b></div><div><small>BEST</small><b>${run.rec?run.rec.best:run.score}</b></div></div>
  <div class="vgo"><button class="b" id="vendx">CHOOSE DRILL</button><button class="b go" id="vagain">PLAY AGAIN</button></div>`;E.classList.add('on');
 $('vagain').onclick=e=>{e.stopPropagation();visStart();};$('vendx').onclick=e=>{e.stopPropagation();UIS('back');VS.run=null;visRender();};}
function visRender(){visModes();visBoard();visHud();visEnd();}
XRENDER.mvis=()=>{visRender();};
function visNext(){const run=VS.run;run.q=VIS.question(visMode().id,run.R,run.q);run.mark=null;run.qt=performance.now();if(run.q.mode==='knight'){run.kn=run.q.from;run.left=run.q.dist;run.trail=[run.q.from];}}
function visStart(){clearInterval(VS.iv);const m=visMode();const seed=VS.seed!=null?VS.seed:(Date.now()^Math.floor(Math.random()*1e9));
 VS.run={R:VIS.rng(seed),q:null,score:0,right:0,wrong:0,streak:0,bestStreak:0,used:0,end:performance.now()+m.secs*1000,done:false,flash:null,pk:'',mark:null};visNext();UIS('ok');
 VS.iv=setInterval(visTick,100);visRender();}
function visTick(){const run=VS.run;if(!run||run.done){clearInterval(VS.iv);return;}if(run.flash&&performance.now()>run.flash.until){run.flash=null;run.pk='';visBoard();}
 if(performance.now()>=run.end){visFinish();return;}visHud();}
function visFinish(){const run=VS.run;if(!run||run.done)return;clearInterval(VS.iv);run.done=true;run.flash=null;const m=visMode();run.rec=VIS.record(localStorage,m.id,VS.side,run.score,run.right,run.wrong);UIS(run.rec.newBest?'ok':'click');visRender();}
function visStop(){clearInterval(VS.iv);if(VS.run){VS.run=null;UIS('back');}visRender();}
function visFlash(sq,k){const run=VS.run;run.flash={sq,k,until:performance.now()+(VS.fast?0:450)};}
function visRight(){const run=VS.run;run.right++;run.streak++;run.bestStreak=Math.max(run.bestStreak,run.streak);run.used+=performance.now()-run.qt;run.score+=VIS.worth(run.q);run.pk='ok';UIS('click');}
function visWrong(){const run=VS.run;run.wrong++;run.streak=0;run.end-=VS.fast?0:2000;run.pk='bad';UIS('deny');}
function visAnswer(a){const run=VS.run;if(!run||run.done)return false;const q=run.q;
 if(q.mode==='knight'){if(VIS.goodHop(run.kn,a,q.sq,run.left)){run.kn=a;run.left--;run.trail.push(a);if(a===q.sq){visFlash([a],'ok');visRight();visNext();}else{run.pk='';}visRender();return true;}
  visFlash([a],'bad');run.wrong++;run.streak=0;run.end-=VS.fast?0:2000;run.pk='bad';UIS('deny');visRender();return false;}
 const ok=VIS.check(q,a);if(q.mode==='find'){visFlash(ok?[a]:[a,q.sq],ok?'ok':'bad');}
 else{run.mark={[a]:ok?'ok':'bad'};if(q.mode==='name')visFlash([q.sq],ok?'ok':'bad');}
 if(ok){visRight();visNext();}else{visWrong();if(q.mode==='find'||q.mode==='color'||q.mode==='name')visNext();}
 if(performance.now()>=run.end){visFinish();return ok;}visRender();return ok;}
$('vbw').addEventListener('click',e=>{const s=e.target.closest('#vboard>i[data-sq]');if(!s)return;e.stopPropagation();const run=VS.run;if(!run||run.done){UIS('deny');return;}const q=run.q;if(q.mode==='find'||q.mode==='knight')visAnswer(s.dataset.sq);});
$('vhud').addEventListener('click',e=>{const b=e.target.closest('[data-va]');if(!b)return;e.stopPropagation();visAnswer(b.dataset.va);});
$('vmodes').addEventListener('click',e=>{const t=e.target;const m=t.closest('[data-vm]'),sd=t.closest('[data-vside]'),co=t.closest('[data-vco]');if(!m&&!sd&&!co)return;e.stopPropagation();
 if(VS.run&&!VS.run.done){UIS('deny');return;}
 if(m){const i=+m.dataset.vm;if(i===VS.mode&&!VS.run){visStart();return;}VS.mode=i;VS.run=null;UIS('click');visRender();$('vmodes').querySelector(`[data-vm="${i}"]`)?.focus();return;}
 if(sd){VS.side=sd.dataset.vside;UIS('click');visRender();return;}if(co){VS.coords=co.dataset.vco==='1';UIS('click');visRender();}});
function visKey(e){let R=false;if(pane!=='mvis'||!menuLive()||e.ctrlKey||e.metaKey||e.altKey)return false;if($('mconf').classList.contains('on'))return false;const t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return R;
 const k=e.key,run=VS.run,live=run&&!run.done,stop=()=>{e.preventDefault();e.stopImmediatePropagation();R=true;};
 if(live){if(k==='Escape'||k==='Backspace'){stop();visStop();return R;}const q=run.q;
  if(q.mode==='name'&&/^[1-4]$/.test(k)){stop();visAnswer(q.opts[+k-1]);return R;}
  if(q.mode==='color'){if(k==='l'||k==='L'||k==='ArrowLeft'){stop();visAnswer('light');return R;}if(k==='d'||k==='D'||k==='ArrowRight'){stop();visAnswer('dark');return R;}}
  if(/^(Arrow|Tab|Enter| |[wasdqeWASDQE]$)/.test(k)){stop();}return R;}
 if(k==='ArrowUp'||k==='ArrowDown'||k==='w'||k==='W'||k==='s'||k==='S'){stop();VS.mode=(VS.mode+(k==='ArrowUp'||k==='w'||k==='W'?-1:1)+VIS.MODES.length)%VIS.MODES.length;VS.run=null;UIS('hover');visRender();return R;}
 if(k==='Enter'||k===' '){const a=document.activeElement;if(a&&a.closest&&a.closest('#mvis .pfoot,#mvis .crumb'))return R;stop();visStart();return R;}
 if(k==='f'||k==='F'){stop();VS.side=VS.side==='w'?'b':'w';UIS('click');visRender();return R;}
 if(k==='c'||k==='C'){stop();VS.coords=!VS.coords;UIS('click');visRender();return R;}
 if((k==='Escape'||k==='Backspace')&&run&&run.done){stop();VS.run=null;UIS('back');visRender();return R;}return R;}
window.__visKey=visKey;
{const _sp=showPane;showPane=function(id,q){if(id!=='mvis'&&VS.run){clearInterval(VS.iv);VS.run=null;}const r=_sp(id,q);if(id==='mvis')setTimeout(()=>{if(pane==='mvis'&&!(VS.run&&!VS.run.done))navFocus($('vmodes').querySelector('.vmc.on'),true);},45);return r;};}
// 2.10: Back / Esc from any Extras screen returns to the Extras hub instead of jumping to the main menu
{const _nb=navBack;navBack=function(){if(!$('mconf').classList.contains('on')&&XP_PANES[pane]&&XP_PANES[pane].parent&&pane!=='manal'){UIS('back');showPane(XP_PANES[pane].parent);return;}return _nb();};}
Object.assign(window.__dbg,{vis:{state:()=>{const r=VS.run;return {mode:visMode().id,side:VS.side,coords:VS.coords,on:!!r,done:!!(r&&r.done),score:r?r.score:0,right:r?r.right:0,wrong:r?r.wrong:0,streak:r?r.streak:0,bestStreak:r?r.bestStreak:0,q:r&&r.q?{...r.q}:null,kn:r?r.kn:null,left:r?r.left:null,ms:r?r.end-performance.now():null,rec:r&&r.rec||null};},
 seed:s=>{VS.seed=s;},fast:v=>{VS.fast=!!v;},mode:i=>{VS.mode=i;VS.run=null;visRender();},start:()=>visStart(),answer:a=>visAnswer(a),finish:()=>visFinish(),setLeft:ms=>{if(VS.run)VS.run.end=performance.now()+ms;},rec:()=>VIS.load(localStorage)}});


// ---------- 3.1 · first-run, onboarding tutorial, UI scale, reduced motion, key rebinding ----------
import * as R3 from './r3ui.mjs';
import * as SCO from './score.mjs';import * as ART from './art102.js';import {trophyModel as hqTrophy,hqDetail,normalFrom,roughFrom} from './hq103.js';
const R3G={P:'♙',N:'♘',B:'♗',R:'♖',Q:'♕',K:'♔',p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
const TUT=[
 {t:'Moving a soldier',d:'Infantry (pawns) march straight ahead. On its first move a pawn may advance two squares. Move the pawn from <b>e2</b> to <b>e4</b>.',pos:{e2:'P',e1:'K',e8:'k',d7:'p'},mv:['e2','e4']},
 {t:'Cavalry jumps',d:'The knight moves in an L: two squares one way, one square to the side, and it can jump over pieces. Jump from <b>g1</b> to <b>f3</b>.',pos:{g1:'N',f2:'P',g2:'P',e1:'K',e8:'k'},mv:['g1','f3']},
 {t:'Capturing',d:'You capture by moving onto an enemy piece; in battle this triggers a firefight. The bishop moves diagonally. Take the enemy knight: <b>c4</b> to <b>f7</b>.',pos:{c4:'B',f7:'n',e1:'K',e8:'k'},mv:['c4','f7']},
 {t:'Check',d:'Attacking the enemy general (king) is check, and the enemy must answer it. Give check with the rook: <b>a1</b> to <b>a8</b>.',pos:{a1:'R',e1:'K',e8:'k',d7:'p',e7:'p',f7:'p'},mv:['a1','a8']},
 {t:'Checkmate wins',d:'Checkmate is a check that cannot be escaped, and it wins the war. Here the queen delivers mate with the general\'s support: <b>d6</b> to <b>d7</b>.',pos:{d6:'Q',e6:'K',e8:'k'},mv:['d6','d7']},
 {t:'You are ready',d:'You know how the pieces move, how to capture and how to win. These controls and modes are a good place to start.',pos:null}];
function tutBoard(s,sel){const f='abcdefgh';let h='<div class="r3tb tb32">';
 for(let r=8;r>=1;r--)for(let c=0;c<8;c++){const q=f[c]+r,p=s.pos[q],lt=(r+c)%2===0,tgt=s.mv&&q===s.mv[1],src=s.mv&&q===s.mv[0];
  const cl=['t32',lt?'lt':'dk',q===sel?'sel':'',src&&!sel?'go':'',tgt?(sel?'tg on':'tg'):'',p?(p===p.toUpperCase()?'pw':'pb'):''].filter(Boolean).join(' ');
  h+=`<div data-sq="${q}" class="${cl}">${p?`<i>${R3G[p]}</i>`:''}${c===0?`<em class="rk">${r}</em>`:''}${r===1?`<em class="fl">${f[c]}</em>`:''}</div>`;}
 return h+'</div>';}
const TUTI=['♙','♘','♗','♖','♕','★'];
function tutPips(i){return `<div class="tp32">${TUT.map((t,k)=>`<div class="${k<i?'done':k===i?'now':''}"><b>${k<i?'✓':TUTI[k]}</b><span>${escH(I18N.t(t.t))}</span></div>`).join('')}</div>`;}
function tutFinal(){const K=[['C','Cinematic camera'],['F','Flip the board'],['H','Hint: best move'],['Esc','Pause and field manual'],['F1','Every shortcut'],['Right-click','Show legal moves']];
 const D=[['▶','Play','A quick 1v1 duel against the AI. Pick your nation and difficulty.'],['◎','World War','The campaign: conquer the map one front at a time.'],['✎','Academy','Drills, puzzles and openings to sharpen your game.']];
 return `<div class="tf32"><div class="tfk">${K.map(([k,t])=>`<div><kbd>${k}</kbd><span>${t}</span></div>`).join('')}</div><div class="tfd">${D.map(([g,t,d])=>`<div><i>${g}</i><b>${t}</b><span>${d}</span></div>`).join('')}</div><p class="tfs">Settings, key bindings and accessibility options are all in <b>System · Settings</b>.</p></div>`;}
function openTutorial(i=0,done){const s=TUT[i];let sel=null;const last=i===TUT.length-1;
 const draw=o=>{o.querySelector('.r3tw').innerHTML=s.pos?tutBoard(s,sel):'';o.querySelectorAll('[data-sq]').forEach(d=>d.onclick=()=>{const q=d.dataset.sq;
  if(!sel){if(q===s.mv[0]){sel=q;UIS&&UIS('tab');o.querySelector('.r3m').innerHTML='Now click the glowing target square <b>'+s.mv[1]+'</b>.';}else o.querySelector('.r3m').textContent='Select the highlighted piece first: '+s.mv[0];}
  else if(q===s.mv[1]){s.pos[q]=s.pos[sel];delete s.pos[sel];sel=null;draw(o);o.querySelector('.r3m').innerHTML='<b style="color:#7fd07f">Well done.</b>';o.querySelector('.r3m').classList.add('ok');const n=o.querySelector('[data-k=next]');n.disabled=false;n.focus();__dbg.tut.step=i+1;s.ok=1;}
  else{sel=null;draw(o);o.querySelector('.r3m').textContent='Not quite. Try again: '+s.mv.join(' to ');}draw(o);});};
 const base=JSON.parse(JSON.stringify(s.pos));
 R3.open({crumb:`Tutorial / ${i+1} of ${TUT.length}`,title:s.t,html:`${tutPips(i)}${s.pos?`<div class="tl32"><div class="tw32 r3tw"></div><div class="td32"><p>${s.d}</p><div class="tg32"><span>Goal</span><b>${s.mv[0]} → ${s.mv[1]}</b></div><p class="r3m">Click the glowing piece on <b>${s.mv[0]}</b>, then its destination.</p></div></div>`:`<p>${s.d}</p><div class="r3tw"></div>${tutFinal()}`}`,
  buttons:[{t:last?'Finish':'Next',k:'next',pri:!last,f:()=>{if(last){localStorage.setItem('usir.tutDone','1');R3.hide();done&&done();}else openTutorial(i+1,done);}},...(last?[{t:'Play first battle',k:'play',pri:true,f:()=>{localStorage.setItem('usir.tutDone','1');R3.hide();done&&done();try{showStart();}catch(e){}}}]:[{t:'Skip tutorial',k:'skip',f:()=>{localStorage.setItem('usir.tutDone','1');R3.hide();done&&done();}}])],
  onOpen:o=>{o.classList.add('tut32');o.querySelector('[data-k=back]')?.remove();if(s.pos)o.querySelector('[data-k=next]').disabled=true;draw(o);},close:()=>{s.pos&&Object.assign(s,{pos:base});}});}
const EULA_TXT=`<h3>End-user licence agreement</h3><p>This game is licensed, not sold, to you for personal, non-commercial use on devices you own. You may not resell, redistribute or reverse-engineer it except where the law or an open-source licence of an included component allows it. The game is provided "as is" without warranty. It is a work of fiction: nations appear as stylised chess factions and no real persons or events are depicted.</p><p style="color:#a99c7a">Draft text: have the final EULA reviewed before a commercial release.</p>`;
const PRIV_TXT=`<h3>Privacy</h3><p>The game works fully offline. It collects no personal data, has no analytics, no advertising and no tracking. Settings, saves, statistics and the crash log are stored only on this PC (browser local storage) and are never sent anywhere. Online play only talks to a server you choose to connect to. If you play through Steam, Steam's own privacy policy applies to Steam features such as achievements and cloud saves.</p>`;
function firstRun(){if(localStorage.getItem('usir.first'))return;const cores=navigator.hardwareConcurrency||4,auto=(typeof GPU!=='undefined'&&GPU[0]!=='epic'&&GPU[0])||(cores>=12?'ultra':cores>=8?'high':cores>=4?'med':'low');
 R3.open({crumb:'First launch',title:'Welcome, Commander',html:`<div class="fr32s"><b>1</b><span>Set up</span><i></i><b class="off">2</b><span>Learn the basics</span><i></i><b class="off">3</b><span>First battle</span></div><p>Four nations, one board. Before your first battle, set up the game. Everything can be changed later in Settings.</p>
 <h3>Language</h3><div class="r3row" data-g="lang"><button data-v="en">English</button> <button data-v="de">Deutsch</button></div>
 <h3>Graphics</h3><p class="fr32r">Recommended for your graphics: <b>${auto.toUpperCase()}</b>${auto==='low'?' <span>Software rendering detected</span>':''}</p><div class="r3row" data-g="gfx">${['low','med','high','ultra'].map(v=>`<button data-v="${v}">${v}</button>`).join(' ')}</div>
 <h3>Interface size</h3><div class="r3row" data-g="uis">${[[.85,'85%'],[1,'100%'],[1.15,'115%'],[1.3,'130%']].map(([v,l])=>`<button data-v="${v}">${l}</button>`).join(' ')}</div>
 <details class="fr32l"><summary><b>Licence and privacy</b><span>Plays fully offline. No data collected, no ads, no tracking.</span><em>Read in full</em></summary>${EULA_TXT}${PRIV_TXT}</details>`,
  buttons:[{t:'Accept and start tutorial',k:'tut',pri:true,f:()=>{fin();openTutorial(0);}},{t:'Accept and skip',k:'skip',f:()=>{fin();R3.hide();}},null],
  onOpen:o=>{o.classList.add('fr32');o.querySelector('[data-k=back]').remove();const mark=()=>o.querySelectorAll('.r3row').forEach(r=>r.querySelectorAll('button').forEach(b=>b.classList.toggle('pri',String(SET[r.dataset.g])===b.dataset.v)));
   if(!SET.gfx||SET.gfx==='custom')setOpt('gfx',auto);mark();o.querySelectorAll('.r3row button').forEach(b=>b.onclick=()=>{const g=b.parentNode.dataset.g;let v=b.dataset.v;if(g==='uis')v=+v;setOpt(g,v);saveSet&&saveSet();mark();});}});
 function fin(){localStorage.setItem('usir.first',JSON.stringify({t:Date.now(),eula:1}));}}
// UI scale + reduced motion
OPT.push(['ACCESS','uis','Interface size',[[.85,'85%'],[1,'100%'],[1.15,'115%'],[1.3,'130%']],'Scales menus, HUD and subtitles. Useful on large TVs, handhelds and high-resolution screens.']);
OPT.push(['ACCESS','rmo','Reduced motion',[[false,'Off'],[true,'On']],'Turns off screen shake, menu animations and camera sweeps for players sensitive to motion.']);
for(const [k,v] of Object.entries({uis:1,rmo:false}))if(SET[k]===undefined)SET[k]=v;
{const rs=document.createElement('style');rs.textContent=`body.rmo *{transition-duration:0s!important;animation-duration:0s!important}`;document.head.appendChild(rs);}
function r3Apply(){document.documentElement.style.setProperty('--uis',SET.uis);for(const id of ['menu','hud','subs','r3o'])$(id)&&($(id).style.zoom=SET.uis);document.body.classList.toggle('rmo',!!SET.rmo);if(SET.rmo){SET.slowcam=false;}}
{const _so2=setOpt;setOpt=function(k,v){_so2(k,v);if(k==='uis'||k==='rmo')r3Apply();};}
// key rebinding: actions map to the game's default keys; a capture-phase layer translates the player's keys
const KEYACT=[['cine','Cinematic camera','c'],['flip','Flip board','f'],['cmd','Commander panel','k'],['talk','Commander talk','b'],['grain','Film grain','g']];
let KB=(()=>{try{return JSON.parse(localStorage.getItem('usir.keys')||'{}')||{};}catch(e){return {};}})();
const kbKey=a=>(KB[a]||KEYACT.find(x=>x[0]===a)[2]);
addEventListener('keydown',e=>{if(e.__r3||R3.isOpen()||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||window.__kbWait)return;if(menuLive())return;const k=e.key.length===1?e.key.toLowerCase():e.key;
 const act=KEYACT.find(x=>kbKey(x[0])===k),def=KEYACT.find(x=>x[2]===k);
 if(act&&act[2]!==k){e.stopImmediatePropagation();e.preventDefault();const n=new KeyboardEvent('keydown',{key:act[2],bubbles:true});n.__r3=1;(e.target||document).dispatchEvent(n);}
 else if(def&&kbKey(def[0])!==k){e.stopImmediatePropagation();}},true);
function openKeys(){let wait=null;const html=()=>KEYACT.map(([a,l,d])=>`<div class="stat"><span>${l}</span><span><button data-a="${a}">${wait===a?'Press a key…':kbKey(a).toUpperCase()}</button></span></div>`).join('')+'<p style="color:#a99c7a">Esc, Enter and the arrow keys are fixed so menus always stay reachable. Controllers use their own layout (A select, B back, bumpers for tabs).</p>';
 R3.open({crumb:'Settings / Controls',title:'Key bindings',html:'<div class="r3k"></div>',buttons:[{t:'Reset to defaults',k:'reset',f:o=>{KB={};localStorage.removeItem('usir.keys');d(o);}}],
  onOpen:o=>{d(o);o.addEventListener('keydown',e=>{if(!wait||e.key==='Escape'&&(wait=null,d(o),1))return;const k=e.key.length===1?e.key.toLowerCase():null;e.preventDefault();e.stopImmediatePropagation();if(!k||!/[a-z0-9]/.test(k))return;
   for(const x of KEYACT)if(kbKey(x[0])===k&&x[0]!==wait)KB[x[0]]=kbKey(wait);KB[wait]=k;localStorage.setItem('usir.keys',JSON.stringify(KB));wait=null;d(o);},true);}});
 function d(o){o.querySelector('.r3k').innerHTML=html();o.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{wait=b.dataset.a;d(o);o.querySelector(`[data-a=${wait}]`).focus();});}}
// entry points: About pane gets the new screens, Settings gets key bindings
const R3BTN=[];function r3Btn(pane,id,label,f){R3BTN.push([pane,id,label,f]);}
function r3Mount(){for(const [pane,id,label,f] of R3BTN){if($(id))continue;const p=$(pane);if(!p)continue;let bar=p.querySelector('.r3bar');if(!bar){bar=document.createElement('div');bar.className='r3bar';bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:10px 0';const h=p.querySelector('h2');h?h.after(bar):p.prepend(bar);}
 const b=document.createElement('button');b.id=id;b.className='b';b.textContent=label;b.style.cssText='font-family:Oswald;letter-spacing:.14em;text-transform:uppercase;font-size:12px;padding:6px 12px;background:transparent;color:#f3ecd8;border:1px solid rgba(232,198,106,.5);cursor:pointer';b.addEventListener('click',e=>{e.stopPropagation();f();});bar.appendChild(b);}}
r3Btn('mabout','r3tut','Tutorial',()=>openTutorial(0));r3Btn('mabout','r3eula','EULA',()=>R3.open({crumb:'About',title:'Licence agreement',html:EULA_TXT}));r3Btn('mabout','r3priv','Privacy',()=>R3.open({crumb:'About',title:'Privacy',html:PRIV_TXT}));
r3Btn('mset','r3keys','Key bindings',openKeys);
__dbg.tut={open:openTutorial,step:0,first:firstRun,keys:openKeys,kb:()=>({...KB}),apply:r3Apply,ui:R3};
setTimeout(()=>{r3Mount();r3Apply();if(!/#(menu|test|auto)/.test(location.hash)||!navigator.webdriver)firstRun();},800);

// ---------- 3.2 · profile & stats, unlockables gallery, story ending → credits ----------
const ENDS=[['eT','Four Commanders','gold'],['eA','The Lone Champion','silver'],['eL','An Honest Defeat','bronze']];
const r3ends=()=>{try{return JSON.parse(localStorage.getItem('usir.story.ends')||'[]');}catch(e){return [];}};
function openProfile(){const P=PG.load(),L=PG.levelOf(P.xp||0),S=ACH.summary(AS),u=PF.get().user();const st=(a,b)=>`<div class="stat"><span>${a}</span><i>${b}</i></div>`;
 const best=AS.c.bestStreak||0,days=Math.max(1,Math.round((Date.now()-AS.since)/864e5));
 R3.open({crumb:'Main menu / Progress',title:'Commander profile',html:`<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px"><div>
 <h3>Service record</h3>${st('Commander',escH(u.name))}${st('Rank level',L.lvl+' / '+PG.MAXLVL)}${st('Experience',(P.xp||0)+' XP')}${st('Next level',L.next?L.into+' / '+L.next:'MAX')}${st('Serving for',days+' day'+(days>1?'s':''))}
 <h3>Battle record</h3>${st('Matches',S.games)}${st('Victories',S.wins)}${st('Defeats',S.losses)}${st('Draws',S.draws)}${st('Win rate',S.rate+'%')}</div><div>
 <h3>Combat</h3>${st('Moves played',AS.c.moves|0)}${st('Captures',AS.c.caps|0)}${st('Checks given',AS.c.checks|0)}${st('Checkmates',AS.c.mates|0)}${st('Promotions',AS.c.promos|0)}${st('Castles',AS.c.castles|0)}${st('Best win streak',best)}
 <h3>Honours</h3>${st('Achievements',S.unlocked+' / '+S.total)}${st('Achievement points',S.pts+' / '+S.totalPts)}${st('Story endings',r3ends().length+' / '+ENDS.length)}${st('Platform',PF.get().kind==='steam'?'Steam':'Offline')}</div></div>`,
  buttons:[{t:'Gallery',k:'gal',f:()=>openGallery()}]});}
function openGallery(tab='unlocks'){const P=PG.load(),T={unlocks:'Unlockables',ach:'Achievements',ends:'Story endings'};
 const card=(on,name,sub)=>`<div class="r3card${on?'':' lock'}"><b>${on?'':'🔒 '}${escH(name)}</b><small>${sub}</small></div>`;
 let body='';if(tab==='unlocks')body=PG.UNLOCKS.map(x=>card(PG.unlocked(x,P),x.name,`${x.kind.toUpperCase()} · ${PG.unlocked(x,P)?escH(x.desc):'Reach level '+x.lvl}`)).join('');
 if(tab==='ach')body=ACH.ACH.map(a=>{const on=!!AS.u[a.id];return card(on,a.hidden&&!on?'Classified':a.name,`${a.hidden&&!on?'Hidden achievement':escH(a.desc||'')} · ${a.pts} pts<br><span style="opacity:.6">${PF.achApi(a.id)}</span>`);}).join('');
 if(tab==='ends'){const d=r3ends();body=ENDS.map(([id,n,r])=>card(d.includes(id),d.includes(id)?n:'Unknown ending',`${r.toUpperCase()} ending · ${d.includes(id)?'Seen':'Finish the story another way'}`)).join('');}
 const all=tab==='unlocks'?PG.UNLOCKS.filter(x=>PG.unlocked(x,P)).length+' / '+PG.UNLOCKS.length:tab==='ach'?Object.keys(AS.u).length+' / '+ACH.ACH.length:r3ends().length+' / '+ENDS.length;
 R3.open({crumb:'Progress / Gallery',title:'Gallery · '+T[tab],html:`<p style="color:#a99c7a">${all} collected</p><div class="r3grid">${body}</div>`,buttons:Object.keys(T).filter(k=>k!==tab).map(k=>({t:T[k],k,f:()=>openGallery(k)}))});}
const CREDITS=[['US vs IRAN','Voxel chess · four powers, one board'],['Game design, code, art and audio','Stefan Andres with Grok Bot'],['Chess engine','Stockfish (GPL-3.0) · the Stockfish developers'],['Four-player engine','Original search engine'],['Rendering','three.js (MIT)'],['Typefaces','Oswald and Barlow Condensed (SIL Open Font License)'],['Voices','Kokoro-82M (Apache-2.0) · pre-rendered lines'],['Music and sound','Generated at runtime with the Web Audio API'],['Installer','NSIS (zlib licence)'],['Special thanks','Every commander who played a test build'],['','A work of fiction. No real persons or events are depicted.'],['Thank you for playing','']];
function openCredits(ending){let raf=0;const html=`${ending?`<p style="text-align:center;color:#e8c66a;letter-spacing:.2em">ENDING · ${escH(ending.title||'')} · ${String(ending.rank||'').toUpperCase()}</p>`:''}<div class="r3roll" style="height:52vh;overflow:hidden;position:relative;mask-image:linear-gradient(transparent,#000 15%,#000 85%,transparent)"><div class="r3rin" style="position:absolute;left:0;right:0;text-align:center;top:52vh">${CREDITS.map(([a,b])=>`<div style="margin:0 0 7vh"><div style="font-family:Oswald;letter-spacing:.24em;text-transform:uppercase;color:#a99c7a;font-size:14px">${a}</div><div style="font-family:Oswald;font-size:26px;color:#f3ecd8">${b}</div></div>`).join('')}</div></div>`;
 R3.open({crumb:ending?'Story / Ending':'About',title:'Credits',html,close:()=>cancelAnimationFrame(raf),onOpen:o=>{const el=o.querySelector('.r3rin');let y=0,t0=performance.now();const step=t=>{y=(t-t0)/1000*(SET.rmo?60:38);el.style.transform=`translateY(${-y}px)`;if(y<el.scrollHeight+o.querySelector('.r3roll').clientHeight)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);}});}
const r3seen=new Set();addEventListener('usir:storyEnd',e=>{if(e.detail.book&&e.detail.book!=='bs')return;if(r3seen.has(e.detail.id))return;r3seen.add(e.detail.id);setTimeout(()=>openCredits(e.detail),2500);});
r3Btn('mprog','r3prof','Profile & stats',openProfile);r3Btn('mprog','r3gal','Gallery',()=>openGallery());r3Btn('mabout','r3cred','Credits',()=>openCredits());
Object.assign(__dbg.tut,{profile:openProfile,gallery:openGallery,credits:openCredits});

// ---------- 3.3 · presentation: battle score, music room, pane transitions, boot splash hand-off ----------
OPT.push(['AUDIO','bscore','Battle score',[['classic','Classic'],['battle','Intense']],'Music during matches when adaptive music is off. Intense is a faster, driving war theme.']);if(SET.bscore===undefined)SET.bscore='classic';
const TRACKS=[['menu','Main theme','The main menu march'],['game','Strategy room','Calm, ticking clock for thinking'],['battle','Front line','Driving war theme for matches'],['campaign','World War','Wide, heroic globe theme'],['credits','Debrief','Warm theme for the ending']];
function openMusic(){const play=t=>{window.__jbox=t;aud(A=>A.music.set(t));};
 R3.open({crumb:'About',title:'Music room',html:`<p style="color:#a99c7a">Every track is composed live by the game's procedural score engine (Web Audio), so there are no licensed recordings. Volume follows Settings › Audio › Music.</p><div class="r3grid">${TRACKS.map(([k,n,d])=>`<div class="r3card"><b>${n}</b><small>${d}</small><div style="margin-top:8px"><button data-t="${k}">Play</button></div></div>`).join('')}</div>`,
  close:()=>{window.__jbox=null;syncMusic();},onOpen:o=>o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{play(b.dataset.t);o.querySelectorAll('[data-t]').forEach(x=>x.textContent=x===b?'Playing':'Play');})});}
{const _oc=openCredits;openCredits=function(e){_oc(e);window.__jbox='credits';aud(A=>A.music.set('credits'));const o=$('r3o');const t=setInterval(()=>{if(!o.classList.contains('on')){clearInterval(t);window.__jbox=null;syncMusic();}},400);};}
r3Btn('mabout','r3mus','Music room',openMusic);
// pane transitions: every menu screen fades and slides in
{const st=document.createElement('style');st.textContent=`@keyframes r3in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}.mpane.on.r3t{animation:r3in .32s cubic-bezier(.2,.7,.2,1)}
`;document.head.appendChild(st);}
{const _sp=showPane;showPane=function(id,q){_sp(id,q);const el=$(id);if(el&&!SET.rmo){el.classList.remove('r3t');void el.offsetWidth;el.classList.add('r3t');}};}
{const L=$('setlist');if(L){const f=()=>L.classList.toggle('endx',L.scrollTop+L.clientHeight>=L.scrollHeight-4);L.addEventListener('scroll',f,{passive:true});new MutationObserver(()=>requestAnimationFrame(f)).observe(L,{childList:true,subtree:true});}}{const bt=$('boot');if(bt){const f=()=>{if(window.__ready){bt.classList.add('done');setTimeout(()=>bt.classList.add('out'),350);setTimeout(()=>bt.remove(),1050);}else setTimeout(f,100);};f();}}
Object.assign(__dbg.tut,{music:openMusic,credits:openCredits});
// ===== 3.4 Platform readiness =====
const LIC_TXT=`<table style="width:100%;border-collapse:collapse"><tr><th align=left>Component</th><th align=left>Licence</th></tr>${[['three.js r187','MIT'],['chess.js','BSD-2-Clause'],['Stockfish chess engine','GPL-3.0'],['Oswald, Barlow Condensed fonts','SIL OFL 1.1'],['Kokoro-82M voices (pre-rendered lines)','Apache-2.0'],['Piper TTS voices (if used)','per-voice model card'],['NSIS installer','zlib'],['Lichess puzzle database (Tactics Pack)','CC0 1.0']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><h3>Stockfish</h3><p>Stockfish is free software licensed under the GNU General Public License v3. You may redistribute and modify it under the terms of the GPL. Source code: https://github.com/official-stockfish/Stockfish. The full GPL-3.0 text ships with every download as THIRD_PARTY_LICENSES.md.</p>`;
function openCrash(){const n=RES.crashLog().length;R3.open({crumb:'About / Support',title:`Crash log (${n})`,html:`<p>Errors are recorded on this device only and are never sent anywhere. Export the log and attach it to a bug report.</p><pre class="r3cl" style="max-height:46vh;overflow:auto">${escH(RES.crashText())}</pre><p>Save format v${RES.SAVE_VERSION}. Last save check: ${escH(JSON.stringify(window.__saveReport||{}))}</p>`,
 buttons:[{t:'Export .txt',k:'exp',pri:true,f:()=>R3.download('usir-crashlog.txt',`US vs Iran Chess ${window.__usirVersion||''}\n${navigator.userAgent}\n\n`+RES.crashText())},{t:'Clear',k:'clr',f:()=>{RES.clearCrashLog();openCrash();}}]});}
function setFull(on){try{if(on&&!document.fullscreenElement)document.documentElement.requestFullscreen?.();else if(!on&&document.fullscreenElement)document.exitFullscreen?.();}catch(e){}}
OPT.push(['GRAPHICS','fscr','Fullscreen',[[false,'Windowed'],[true,'Fullscreen']],'Fill the whole screen. F11 toggles at any time. Use Render scale to trade sharpness for speed.']);
{const so=setOpt;setOpt=function(k,v){const r=so.apply(this,arguments);if(k==='fscr')setFull(v);return r;};}
addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();setFull(!document.fullscreenElement);}},true);
r3Btn('mabout','r3crash','Crash log',openCrash);r3Btn('mabout','r3lic','Licences',()=>R3.open({crumb:'About',title:'Third-party licences',html:LIC_TXT}));
Object.assign(__dbg.tut,{crash:openCrash,setFull});
// ===== 4.0 Command Center main menu =====
const M4CATS=[
 {k:'play',t:'Play',s:'Quick match, online and saves',ids:['mcont','mplay','mmp','mranked','mfronts','mbload','mbdaily'],shot:0,ic:'<path d="M8 5l12 7-12 7z"/>'},
 {k:'camp',t:'Campaigns',s:'Story, world war and operations',ids:['mcamp','mstory','mnstory','mworld','mcoop','mwar','mtheatre'],shot:1,ic:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'},
 {k:'acad',t:'Academy',s:'Drills, replays and analysis',ids:['mbacad','mbrep','medsuite'],shot:2,ic:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>'},
 {k:'cmdr',t:'Commander',s:'Rank, unlocks and extras',ids:['mhq','mbprog','mshow','mbext'],shot:3,ic:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'},
 {k:'sys',t:'System',s:'Settings, updates and about',ids:['mbset','mbupd','mbabout','mquit'],shot:0,ic:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'}];
const M4={cat:+(localStorage.getItem('usir.m4cat')||0)||0,hov:false,built:false,raf:0};
const M4TICK=['Field report: four commanders have taken their seats at the board','Weather desk: storm front moving over the northern theatre','Intelligence: enemy knights spotted on the flank','Academy: twelve endgame drills await new recruits','Logistics: supply lines reopened, morale holding','Command: a new daily puzzle has been issued','Signals: encrypted chatter on the long diagonal','Engineering: the castle walls stand ready'];
function m4Tr(root){try{if(I18N.getLang()!=='en')I18N.setLang(I18N.getLang(),root);}catch(e){}}
function m4Build(){const m=$('menu'),mm=$('mmain');if(!m||!mm||M4.built)return;M4.built=true;m.classList.add('m4');document.body.classList.add('m4on');
 const fx=document.createElement('div');fx.id='m4fx';fx.innerHTML=`<div class="grade"></div>${[['8vw','9s'],['34vw','13s'],['62vw','11s']].map(([x,d])=>`<div class="shaft" style="--x:${x};--d:${d}"></div>`).join('')}${[['58vw','14s'],['86vw','17s']].map(([x,d])=>`<div class="beam" style="--x:${x};--d:${d}"></div>`).join('')}${[['-8vh','70s'],['12vh','95s'],['30vh','120s']].map(([b,d],i)=>`<div class="smoke" style="--b:${b};--d:${d};animation-delay:-${i*31}s"></div>`).join('')}${[['9vh','38s','-4s'],['15vh','52s','-30s'],['6vh','66s','-50s']].map(([t,d,dl])=>`<div class="air" style="--t:${t};--d:${d};--dl:${dl}"><svg viewBox="0 0 40 12"><path d="M0 6l14-1 6-5h3l-3 5 12-.6 4-3h2l-2 4.6 2 4.6h-2l-4-3L20 7l3 5h-3l-6-5z"/></svg><i></i></div>`).join('')}<canvas id="m4p"></canvas><div class="vig"></div><div class="lb t"></div>`;
 m.querySelector('.mbg').after(fx);
 const cats=document.createElement('div');cats.className='m4cats';cats.dataset.navrow='';
 cats.innerHTML=M4CATS.map((c,i)=>`<button class="b m4cat" data-c="${i}" id="m4c-${c.k}"><span class="cnt">0${i+1}</span><svg viewBox="0 0 24 24">${c.ic}</svg><em>${['I','II','III','IV','V'][i]}</em><b>${c.t}</b><small>${c.s}</small></button>`).join('');
 const st=mm.querySelector('.mstate');(st||mm.firstChild).after(cats);let last=cats;
 M4CATS.forEach((c,i)=>{const g=document.createElement('div');g.className='m4grp';g.dataset.c=i;last.after(g);last=g;});
 m4Sort();new MutationObserver(()=>m4Sort()).observe(mm,{childList:true});
 cats.addEventListener('click',e=>{const b=e.target.closest('.m4cat');if(!b)return;e.stopPropagation();m4Cat(+b.dataset.c);const f=mm.querySelector('.m4grp.on .mi:not([style*="none"])');if(f&&e.detail===0)navFocus(f);});
 cats.addEventListener('mouseover',()=>{M4.hov=true;setTimeout(()=>M4.hov=false,0);},true);
 const fac=document.createElement('div');fac.className='m4fac';fac.innerHTML=`<span>ALLEGIANCE</span>${[['','ALL'],['us','US'],['ir','IR'],['ru','RU'],['cn','CN'],['il','IL'],['uk','UK'],['kp','KP'],['fr','FR'],['tr','TR'],['in','IN'],['sa','SA'],['br','BR']].map(([k,l])=>`<button data-f="${k}">${l}</button>`).join('')}`;m.appendChild(fac);
 fac.onclick=e=>{const b=e.target.closest('button');if(!b)return;m4Fac(b.dataset.f);UIS('tab');};m4Fac(localStorage.getItem('usir.m4fac')||'');
 const tk=document.createElement('div');tk.className='m4tick';m.appendChild(tk);m4Ticker();
 addEventListener('mousemove',e=>{if(!menuLive())return;fx.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));fx.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3));const lg=m.querySelector('.mlogo');if(lg&&!document.body.classList.contains('rmo'))lg.style.translate=`${((e.clientX/innerWidth-.5)*-10).toFixed(1)}px ${((e.clientY/innerHeight-.5)*-6).toFixed(1)}px`;},{passive:true});
 m4Tr(m);m4Cat(M4.cat,true);m4Lite();m4Particles();}
function m4Sort(){const mm=$('mmain');if(!mm)return;const gs=[...mm.querySelectorAll('.m4grp')];if(!gs.length)return;
 for(const b of [...mm.querySelectorAll(':scope>.mi')]){let ci=M4CATS.findIndex(c=>c.ids.includes(b.id));if(ci<0)ci=3;const g=gs[ci];const order=M4CATS[ci].ids;const idx=order.indexOf(b.id);
  const after=[...g.children].find(x=>order.indexOf(x.id)>idx&&idx>=0);after?g.insertBefore(b,after):g.appendChild(b);
  if(!b.querySelector('.m4d')){const d=document.createElement('small');d.className='m4d';d.textContent=b.dataset.desc||'';b.appendChild(d);}
  if(b.id==='mcont'){b.classList.add('hero');if(!b.querySelector('.m4meta')){const x=document.createElement('small');x.className='m4meta';b.insertBefore(x,b.querySelector('.m4d'));}}}
 gs.forEach(g=>[...g.children].forEach((b,i)=>b.style.setProperty('--i',i)));
 M4CATS.forEach((c,i)=>{const t=$('m4c-'+c.k);if(t)t.querySelector('.cnt').textContent=`0${i+1} · ${gs[i].children.length}`;});}
function m4Cat(i,quiet){i=(i+M4CATS.length)%M4CATS.length;const ch=i!==M4.cat;M4.cat=i;try{localStorage.setItem('usir.m4cat',i);}catch(e){}
 const m=$('menu');if(!m)return;M4CATS.forEach((c,j)=>{m.classList.toggle('m4c'+j,j===i);document.body.classList.toggle('m4c'+j,j===i);});
 m.querySelectorAll('.m4cat').forEach(b=>b.classList.toggle('on',+b.dataset.c===i));
 m.querySelectorAll('.m4grp').forEach(g=>{const on=+g.dataset.c===i;if(on&&ch){g.classList.remove('on');void g.offsetWidth;}g.classList.toggle('on',on);});
 if(ch&&!quiet){UIS('whoosh');if(MC&&!menuPaused()){MC.shot=M4CATS[i].shot;MC.t=0;}}
 const h=$('mcont');if(h){const x=h.querySelector('.m4meta');if(x){let sv=null;try{sv=loadSave();}catch(e){}x.innerHTML=sv?`<i>${I18N.t('Autosave')}</i><i>${(sv.hist||sv.moves||[]).length||''} ${I18N.t('moves')}</i><i>${escH(String(sv.mode||sv.cfg?.mode||'').toUpperCase())}</i>`:'';}}}
function m4Fac(f){const m=$('menu');if(f)m.dataset.fac=f;else delete m.dataset.fac;try{localStorage.setItem('usir.m4fac',f);}catch(e){}m.querySelectorAll('.m4fac button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));}
function m4Ticker(){const tk=document.querySelector('.m4tick');if(!tk)return;let lv='';try{lv=I18N.t('Commander rank')+' '+PG.levelOf(PG.load().xp).lvl;}catch(e){}
 const L=[`${I18N.t('Build')} ${CHANGELOG[0].v} · ${CHANGELOG[0].title}`,lv,...M4TICK.map(s=>I18N.t(s))].filter(Boolean);const row=L.map(escH).join('<i>◆</i>');
 tk.innerHTML=`<b>${escH(I18N.t('Dispatch'))}</b><div>${row}<i>◆</i>${row}<i>◆</i></div>`;}
function m4Lite(){document.body.classList.toggle('m4lite',SET.mbq==='lite');}
function m4Particles(){const c=$('m4p');if(!c)return;const x=c.getContext('2d');let W=0,H=0;const P=[];
 const g=document.createElement('canvas');g.width=g.height=128;{const gx=g.getContext('2d'),d=gx.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}gx.putImageData(d,0,0);}
 const spawn=(y)=>({x:Math.random()*W,y:y??H+10,vx:(Math.random()-.3)*.25,vy:-(.25+Math.random()*.7),r:.6+Math.random()*1.8,e:Math.random()<.45,l:0,L:300+Math.random()*500});
 let lt=0;const loop=t=>{M4.raf=requestAnimationFrame(loop);const idle=document.hidden||!document.hasFocus();document.body.classList.toggle('m4idle',idle);if(idle||!menuLive()||menuPaused()||document.body.classList.contains('m4lite')||document.body.classList.contains('rmo')||t-lt<33)return;lt=t;
  if(c.width!==(innerWidth>>1)){W=c.width=innerWidth>>1;H=c.height=innerHeight>>1;P.length=0;for(let i=0;i<90;i++)P.push(spawn(Math.random()*H));}
  x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
  for(const p of P){p.x+=p.vx+Math.sin((p.l+p.y)*.01)*.2;p.y+=p.vy;p.l++;if(p.y<-10||p.l>p.L)Object.assign(p,spawn());const a=Math.sin(Math.PI*p.l/p.L);
   x.fillStyle=p.e?`rgba(255,${140+(p.r*30|0)},60,${(.55*a).toFixed(3)})`:`rgba(230,225,210,${(.22*a).toFixed(3)})`;x.beginPath();x.arc(p.x,p.y,p.r*(p.e?1:.7),0,6.283);x.fill();}
  x.globalCompositeOperation='overlay';x.globalAlpha=.045;const ox=Math.random()*128|0,oy=Math.random()*128|0;x.fillStyle=x.createPattern(g,'repeat');x.translate(-ox,-oy);x.fillRect(ox,oy,W,H);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';};
 M4.raf=requestAnimationFrame(loop);}
function m4Title(){if($('m4title')||M4.titled)return;M4.titled=true;const force=/title/.test(location.hash);if(!force&&(navigator.webdriver||!localStorage.getItem('usir.first')||menuPaused()))return;
 const o=document.createElement('div');o.id='m4title';o.innerHTML=`<div class="lg"><span>US</span><i>VS</i><span>IRAN</span></div><div class="ks">${escH(I18N.t('Four powers · one board'))}</div><div class="pk">${escH(I18N.t('Press any key'))}</div><div class="ft">BUILD ${escH(CHANGELOG[0].v)} · ${escH(I18N.t('A work of fiction'))}</div>`;document.body.appendChild(o);
 let gp=0;const go=e=>{if(o.classList.contains('out'))return;if(e&&e.preventDefault)e.preventDefault();if(e&&e.stopImmediatePropagation)e.stopImmediatePropagation();o.classList.add('out');UIS('reveal');removeEventListener('keydown',go,true);clearInterval(gp);
  const m=$('menu');m.classList.remove('m4');void m.offsetWidth;m.classList.add('m4');setTimeout(()=>o.remove(),1000);};
 addEventListener('keydown',go,true);window.__m4TitleKey=e=>{if(!document.body.contains(o)||o.classList.contains('out'))return false;go(e);return true;};o.addEventListener('pointerdown',go);gp=setInterval(()=>{const g=navigator.getGamepads?.()||[];if([...g].some(p=>p&&p.buttons.some(b=>b.pressed)))go();},120);}
// navigation hooks
{const nf=navFocus;navFocus=function(b,q){if(b&&b.classList&&b.classList.contains('m4cat')){if(!M4.hov&&!(kfEl&&kfEl.classList.contains('m4cat'))){b=document.querySelector('#menu .m4cat.on')||b;}else if(+b.dataset.c!==M4.cat)m4Cat(+b.dataset.c);}return nf.call(this,b,q);};}
{const ts=tabStep;tabStep=function(d){if(pane==='mmain'&&!menuPaused()&&M4.built){m4Cat(M4.cat+d);navFocus(document.querySelector('#menu .m4cat.on'),true);return;}return ts.apply(this,arguments);};}
{const sp=showPane;showPane=function(id,q){const r=sp.apply(this,arguments);if(id==='mmain'&&M4.built){m4Sort();m4Cat(M4.cat,true);m4Ticker();}return r;};}
{const sm=showMenu;showMenu=function(...a){m4Build();const r=sm.apply(this,a);m4Title();return r;};}
{const so=setOpt;setOpt=function(k,v){const r=so.apply(this,arguments);if(k==='mbq')m4Lite();if(k==='lang'&&M4.built){m4Ticker();m4Tr($('menu'));}return r;};}
addEventListener('keydown',e=>{if(!menuLive()||pane!=='mmain'||menuPaused()||!M4.built||e.ctrlKey||e.altKey||e.metaKey)return;const n=+e.key;if(n>=1&&n<=5&&!(e.target&&e.target.tagName==='INPUT')){m4Cat(n-1);navFocus(document.querySelector('#menu .m4cat.on'),true);}},false);
OPT.push(['GRAPHICS','mbq','Menu backdrop',[['full','Cinematic'],['lite','Lite']],'Cinematic adds light shafts, searchlights, smoke, embers and film grain behind the main menu. Lite keeps the menu fast on older machines.']);
window.__m4r=id=>{const i=M4CATS.findIndex(c=>c.ids.includes(id));const el=$(id);const g=el&&el.closest('.m4grp');const ci=g?+g.dataset.c:i;if(ci>=0&&M4.built)m4Cat(ci,true);return ci;};
window.__m4={cat:i=>{m4Cat(i);return M4.cat;},state:()=>({built:M4.built,cat:M4.cat,cats:M4CATS.map(c=>c.k),fac:$('menu').dataset.fac||'',lite:document.body.classList.contains('m4lite')}),title:()=>{M4.titled=false;location.hash.includes('title')||(location.hash='#menu-title');m4Title();},fac:m4Fac,lite:v=>setOpt('mbq',v),opt:(k,v)=>setOpt(k,v)};
if(menuLive()){m4Build();m4Cat(M4.cat,true);m4Title();}
// 4.0: the menu always renders at full resolution; switch back when a match starts
{let was=document.body.classList.contains('inmenu');new MutationObserver(()=>{const n=document.body.classList.contains('inmenu');if(n!==was){was=n;dispatchEvent(new Event('resize'));}}).observe(document.body,{attributes:true,attributeFilter:['class']});if(was)dispatchEvent(new Event('resize'));}
// ---------- 4.2 "Impact" animation pass: anticipation, follow-through, impact flash, shockwave, camera shake, death topple ----------
const JU={shake:0,ring:null,flash:null,n:{hop:0,shake:0,death:0,ring:0}};window.__ju=JU;
const juOn=()=>!document.body.classList.contains('rmo')&&SET.shake!==false;
function juShake(a){if(!juOn())return;JU.shake=Math.min(1.2,JU.shake+a);JU.n.shake++;}
{const cr=composer.render.bind(composer);composer.render=function(...a){if(JU.shake>.002&&!menuLive()){const o=camera.position.clone(),q=camera.quaternion.clone(),t=performance.now()/1000,s=JU.shake*JU.shake;camera.position.x+=Math.sin(t*61)*.09*s;camera.position.y+=Math.sin(t*47+1)*.07*s;camera.rotateZ(Math.sin(t*39)*.012*s);const r=cr(...a);camera.position.copy(o);camera.quaternion.copy(q);JU.shake*=.88;return r;}JU.shake=0;return cr(...a);};}
function juRing(pos,big){JU.n.ring++;if(!JU.ring){const g=new THREE.RingGeometry(.8,1,40);g.rotateX(-Math.PI/2);JU.ring=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(JU.ring);
  const fl=new THREE.PointLight(0xffb060,0,6,2);scene.add(fl);JU.flash=fl;}
 const R=JU.ring,F=JU.flash;R.position.copy(pos).setY(.06);R.visible=true;F.position.copy(pos).setY(.8);
 at(now,.45,u=>{R.scale.setScalar(.2+(big?2.6:1.8)*Math.pow(u,.6));R.material.opacity=.85*(1-u);F.intensity=(big?14:8)*(1-u)*(1-u);},()=>{R.visible=false;F.intensity=0;});}
{const h0=hop;hop=function(p,start,to){JU.n.hop++;const s=()=>p.userData.sc||1;
  // anticipation: crouch and lean back before the jump
  at(start-.12,.12,u=>{const k=Math.sin(Math.PI*.5*u),S=s();p.scale.set(S*(1+.1*k),S*(1-.16*k),S*(1+.1*k));},()=>{const S=s();p.scale.set(S*.94,S*1.1,S*.94);});
  const r=h0.apply(this,arguments);
  // follow-through: settle wobble after the landing squash
  at(start+.82,.35,u=>{const S=s(),k=Math.sin(u*Math.PI*2)*(1-u)*.05;p.scale.set(S*(1-k),S*(1+k),S*(1-k));},()=>{const S=s();p.scale.set(S,S,S);});
  return r;};}
{const e0=explode;explode=function(p){if(!p)return;JU.n.death++;const pos=p.position.clone(),big=VAL[p.userData.type]>=5||p.userData.type==='k',rot0=p.rotation.z,ax=Math.random()<.5?-1:1;
  // death: the hit piece recoils and topples for a beat before it bursts
  juShake(big?.75:.42);juRing(pos,big);at(now,.16,u=>{p.rotation.z=rot0+ax*.9*u*u;p.position.y=Math.sin(Math.PI*u)*.25;},()=>{e0.call(this,p);juShake(big?.35:.18);});};}
{const k0=knockOff;knockOff=function(p,from){if(p){juShake(VAL[p.userData.type]>=5?.6:.35);juRing(p.position.clone(),VAL[p.userData.type]>=5);}return k0.apply(this,arguments);};}
{const c0=cmdCarry;cmdCarry=function(cs,p,tp,cb){const end=c0.apply(this,arguments);if(p){JU.n.hop++;const s=()=>p.userData.sc||1;
  at(now,.14,u=>{const k=Math.sin(Math.PI*u),S=s();p.scale.set(S*(1+.08*k),S*(1-.12*k),S*(1+.08*k));});
  at(end-.02,.4,u=>{const S=s(),k=Math.sin(u*Math.PI*2.5)*(1-u)*.09;p.scale.set(S*(1+k*.6),S*(1-k),S*(1+k*.6));},()=>{const S=s();p.scale.set(S,S,S);});}return end;};}
{const sc0=setChapter;let dT=0;setChapter=function(t){chEl.classList.remove('dim');clearTimeout(dT);const r=sc0.apply(this,arguments);dT=setTimeout(()=>chEl.classList.add('dim'),3600);return r;};window.__chDim=()=>chEl.classList.contains('dim');}
// 4.2: Escape backs out of the World War nation picker like every other screen
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const bk=document.getElementById('gwback');if(bk&&bk.offsetParent&&getComputedStyle(bk).visibility!=='hidden'){const st=document.getElementById('gwstory');if(st&&st.offsetParent)return;e.preventDefault();e.stopImmediatePropagation();bk.click();}},true);
// 4.3: impact embers (voxel sparks thrown out of a hit) and a low impact thump
const EMB={im:null,v:[],t:0};
function juEmbers(pos,big){if(!EMB.im){const g=new THREE.BoxGeometry(.06,.06,.06);EMB.im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffc070,toneMapped:false}),48);EMB.im.frustumCulled=false;EMB.im.count=0;scene.add(EMB.im);}
 const n=big?48:28;EMB.v=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1.2+Math.random()*(big?3:2);EMB.v.push({p:pos.clone().setY(.4),v:new THREE.Vector3(Math.cos(a)*s,1.5+Math.random()*3,Math.sin(a)*s),r:Math.random()*6});}
 EMB.im.count=n;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3();let last=null;
 at(now,1.1,u=>{const dt=last==null?0:Math.max(0,Math.min(.05,u*1.1-last));last=u*1.1;EMB.v.forEach((e,i)=>{e.v.y-=9.8*dt;e.p.addScaledVector(e.v,dt);if(e.p.y<.05){e.p.y=.05;e.v.multiplyScalar(.4);e.v.y*=-.5;}E.set(e.r*u*8,e.r*u*5,0);Q.setFromEuler(E);S.setScalar(Math.max(.01,1-u));M.compose(e.p,Q,S);EMB.im.setMatrixAt(i,M);});EMB.im.instanceMatrix.needsUpdate=true;},()=>{EMB.im.count=0;});}
function juThump(big){if(!AC||!sfxBus||document.hidden)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(big?90:120,t);o.frequency.exponentialRampToValueAtTime(38,t+.35);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(big?.55:.35,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(sfxBus);o.start(t);o.stop(t+.55);JU.n.thump=(JU.n.thump||0)+1;}catch(e){}}
{const r0=juRing;juRing=function(pos,big){r0(pos,big);juEmbers(pos,big);juThump(big);JU.n.emb=(JU.n.emb||0)+1;};}
// 4.4: Escape closes the Co-op Ops overlay (it used to stay open over every later screen)
addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const id of ['techov','coopov']){const o=document.getElementById(id);if(o){e.preventDefault();e.stopImmediatePropagation();o.remove();return;}}},true);
// ---------- 4.5 War Room: a dedicated voxel command-bunker scene behind the main menu ----------
const WR={g:null,t0:0,blink:[],scr:[],globe:null,ring:null,on:false,frames:0};window.__wr=WR;
function wrCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return {c,g:c.getContext('2d'),t};}
function wrBuild(){const G=new THREE.Group();G.name='warroom';const box=new THREE.BoxGeometry(1,1,1),M=new THREE.Matrix4(),C=new THREE.Color();
 // 10.35: Blender war-room shell when sceneArt=blender
 if(useBlenderScene()){const shell=buildBlenderWarRoom();if(shell){G.add(shell);WR.builtBlender=true;
  const std=(c,r=.8,m=.3,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e});
  // live overlays kept procedural (screens, holo, blink, officers)
  const bl=[];for(const s of [-1,1])for(let z=-8;z<=8;z+=2.2)for(let k=0;k<6;k++)bl.push([s*8.85,1.12+(k%2)*.16,z-.6+Math.floor(k/2)*.5]);
  const bim=new THREE.InstancedMesh(new THREE.BoxGeometry(.1,.1,.18),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),bl.length);bl.forEach((p,i)=>{M.makeTranslation(p[0],p[1],p[2]);bim.setMatrixAt(i,M);bim.setColorAt(i,C.setHex(0x40ff90));});G.add(bim);WR.blink={im:bim,n:bl.length,ph:bl.map(()=>Math.random()*10)};
  const map=wrCanvas(1024,768);WR.map=map;const mp=new THREE.Mesh(new THREE.PlaneGeometry(6.2,4.6),new THREE.MeshBasicMaterial({map:map.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));mp.rotation.x=-Math.PI/2;mp.position.y=.92;G.add(mp);
  const gl=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,3),new THREE.MeshBasicMaterial({color:0x58d0ff,wireframe:true,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));gl.position.y=2.9;G.add(gl);WR.globe=gl;
  const rg=new THREE.Mesh(new THREE.TorusGeometry(1.6,.02,6,80),new THREE.MeshBasicMaterial({color:0xffc060,transparent:true,opacity:.7,toneMapped:false}));rg.rotation.x=Math.PI/2;rg.position.y=2.9;G.add(rg);WR.ring=rg;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,2.4,2,32,1,true),new THREE.MeshBasicMaterial({color:0x58d0ff,transparent:true,opacity:.06,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));beam.position.y=1.9;G.add(beam);
  WR.scr=[];[[-6.5,0],[0,1],[6.5,2]].forEach(([x,k])=>{const s=wrCanvas(512,288);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,3.15),new THREE.MeshBasicMaterial({map:s.t,toneMapped:false}));m.position.set(x,4.6,-10.95);G.add(m);WR.scr.push({s,k});});
  // officers (same as procedural)
  const sk=std(0xc4a882,.7,.05),u=std(0x2a3a4a,.65,.2),bt=std(0x1a1a1a,.8,.1);
  const part=(sx,sy,sz,x,y,z,mat)=>{const m=new THREE.Mesh(box,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);return m;};
  [[-3.2,2.4],[-1.1,3.1],[1.1,3.1],[3.2,2.4],[-4.2,.6],[4.2,.6]].forEach(([x,z],i)=>{if(wrRigOff(x,z,i,G))return;const o=new THREE.Group();
   o.add(part(.28,.55,.22,0,.95,0,u),part(.22,.22,.22,0,1.45,0,sk),part(.36,.36,.36,0,1.76,0,sk),part(.42,.14,.42,0,1.98,0,u),part(.46,.04,.2,0,1.93,.2,bt));
   o.position.set(x,0,z);o.lookAt(0,0,0);o.userData.ph=i*1.7;G.add(o);(WR.off=WR.off||[]).push(o);});
  const holo=new THREE.PointLight(0x58d0ff,22,9,1.6);holo.position.set(0,2.4,0);G.add(holo);WR.holo=holo;
  const alarm=new THREE.PointLight(0xff3020,0,12,1.6);alarm.position.set(0,7.5,-8);G.add(alarm);WR.alarm=alarm;
  G.visible=false;scene.add(G);WR.g=G;return;}}

 const std=(c,r=.8,m=.3,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e?c:0,emissiveIntensity:e});
 // instanced voxel shell: grated floor, ribbed walls, ceiling beams
 const vox=[];const add=(x,y,z,sx,sy,sz,c)=>vox.push([x,y,z,sx,sy,sz,c]);
 for(let x=-11;x<=11;x++)for(let z=-11;z<=11;z++){const d=((x+z)&1)?0x1b1f24:0x22272d;add(x,-.5,z,.98,1,.98,d);}
 for(let i=-11;i<=11;i++){for(let y=0;y<8;y++){const c=y===0?0x2b3036:(i%3===0?0x30353c:0x1a1d21);add(i,y+.5,-11.5,1,1,1,c);add(-11.5,y+.5,i,1,1,1,c);add(11.5,y+.5,i,1,1,1,c);}}
 for(let x=-11;x<=11;x+=3)add(x,8.2,0,.5,.4,23,0x2a2e33);for(let z=-11;z<=11;z+=4)add(0,8.6,z,23,.3,.4,0x24272b);
 // the table: stepped octagon-ish slab with a rim
 for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)+Math.abs(z)>6)continue;const rim=Math.abs(x)===4||Math.abs(z)===3||Math.abs(x)+Math.abs(z)===6;add(x*.75,.45,z*.75,.75,.9,.75,rim?0x3a3326:0x14171b);}
 // consoles along the side walls
 for(const s of [-1,1])for(let z=-8;z<=8;z+=2.2){add(s*9.6,.55,z,1.4,1.1,1.8,0x23282e);add(s*9.2,1.25,z,.5,.5,1.6,0x2c3238);}
 const im=new THREE.InstancedMesh(box,std(0xffffff,.85,.35),vox.length);vox.forEach((v,i)=>{M.compose(new THREE.Vector3(v[0],v[1],v[2]),new THREE.Quaternion(),new THREE.Vector3(v[3],v[4],v[5]));im.setMatrixAt(i,M);im.setColorAt(i,C.setHex(v[6]));});im.receiveShadow=true;G.add(im);
 // blinking console buttons
 const bl=[];for(const s of [-1,1])for(let z=-8;z<=8;z+=2.2)for(let k=0;k<6;k++)bl.push([s*8.85,1.12+(k%2)*.16,z-.6+Math.floor(k/2)*.5]);
 const bim=new THREE.InstancedMesh(new THREE.BoxGeometry(.1,.1,.18),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),bl.length);bl.forEach((p,i)=>{M.makeTranslation(p[0],p[1],p[2]);bim.setMatrixAt(i,M);bim.setColorAt(i,C.setHex(0x40ff90));});G.add(bim);WR.blink={im:bim,n:bl.length,ph:bl.map(()=>Math.random()*10)};
 // holo map on the table
 const map=wrCanvas(1024,768);WR.map=map;const mp=new THREE.Mesh(new THREE.PlaneGeometry(6.2,4.6),new THREE.MeshBasicMaterial({map:map.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));mp.rotation.x=-Math.PI/2;mp.position.y=.92;G.add(mp);
 // holo globe + scanning ring above the table
 const gl=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,3),new THREE.MeshBasicMaterial({color:0x58d0ff,wireframe:true,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));gl.position.y=2.9;G.add(gl);WR.globe=gl;
 const rg=new THREE.Mesh(new THREE.TorusGeometry(1.6,.02,6,80),new THREE.MeshBasicMaterial({color:0xffc060,transparent:true,opacity:.7,toneMapped:false}));rg.rotation.x=Math.PI/2;rg.position.y=2.9;G.add(rg);WR.ring=rg;
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,2.4,2,32,1,true),new THREE.MeshBasicMaterial({color:0x58d0ff,transparent:true,opacity:.06,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));beam.position.y=1.9;G.add(beam);
 // three wall screens
 WR.scr=[];[[-6.5,0],[0,1],[6.5,2]].forEach(([x,k])=>{const s=wrCanvas(512,288);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,3.15),new THREE.MeshBasicMaterial({map:s.t,toneMapped:false}));m.position.set(x,4.6,-10.95);G.add(m);const fr=new THREE.Mesh(new THREE.BoxGeometry(5.9,3.45,.15),std(0x0d0f12,.6,.6));fr.position.set(x,4.6,-11.05);G.add(fr);WR.scr.push({s,k});});
 // voxel officers standing at the table
 const offs=[[-3.6,-1.2,.9],[3.6,-1.4,-.9],[-2.6,2.7,2.6],[2.9,2.5,-2.6],[0,-3.4,0]];const uni=[0x3d4a32,0x4a3d32,0x2f3a48,0x463232,0x3a3a3a];
 offs.forEach(([x,z,r],i)=>{if(wrRigOff(x,z,i,G))return;const o=new THREE.Group(),u=std(uni[i],.9,.1),sk=std(0xc89a74,.8,0),bt=std(0x15171a,.7,.2);
  const part=(sx,sy,sz,px,py,pz,m)=>{const b=new THREE.Mesh(box,m);b.scale.set(sx,sy,sz);b.position.set(px,py,pz);b.castShadow=true;o.add(b);return b;};
  part(.22,.8,.22,-.13,.4,0,bt);part(.22,.8,.22,.13,.4,0,bt);part(.6,.75,.34,0,1.18,0,u);part(.18,.66,.2,-.4,1.15,.06,u).rotation.x=-.5;part(.18,.66,.2,.4,1.15,.06,u).rotation.x=-.5;
  part(.36,.36,.36,0,1.76,0,sk);part(.42,.14,.42,0,1.98,0,u);part(.46,.04,.2,0,1.93,.2,bt);o.position.set(x,0,z);o.lookAt(0,0,0);o.rotation.y+=0;o.userData.ph=i*1.7;G.add(o);(WR.off=WR.off||[]).push(o);});
 // lighting: cold key from ceiling, warm table bounce, cyan holo glow
 const amb=new THREE.HemisphereLight(0x4a5a70,0x0a0806,.55);G.add(amb);
 const key=new THREE.SpotLight(0xdfe8ff,60,30,.55,.6,1.4);key.position.set(0,8,3);key.target.position.set(0,0,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);G.add(key,key.target);
 const holo=new THREE.PointLight(0x58d0ff,22,9,1.6);holo.position.set(0,2.4,0);G.add(holo);WR.holo=holo;
 const warm=new THREE.PointLight(0xffa850,10,10,1.8);warm.position.set(0,1.2,0);G.add(warm);
 for(const x of [-6.5,0,6.5]){const sp=new THREE.PointLight(0x80b0ff,6,7,2);sp.position.set(x,4.6,-9.5);G.add(sp);}
 const alarm=new THREE.PointLight(0xff3020,0,12,1.6);alarm.position.set(0,7.5,-8);G.add(alarm);WR.alarm=alarm;
 G.visible=false;scene.add(G);WR.g=G;}
function wrDraw(t){const {g,c,t:tx}=WR.map;const W=c.width,H=c.height;g.fillStyle='rgba(0,10,20,.9)';g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(88,208,255,.18)';g.lineWidth=1;for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}for(let y=0;y<H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
 // fictional theatre: 16 sectors on a hex-ish lattice, four coalition colours
 const col=['#4aa3ff','#ff5a4a','#ffc04a','#6aff8a'];for(let i=0;i<16;i++){const x=120+(i%4)*250+((i>>2)&1)*60,y=110+(i>>2)*160,own=(i*7+(Math.floor(t/6)))%4;g.fillStyle=col[own]+'33';g.strokeStyle=col[own];g.lineWidth=2;g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;g.lineTo(x+70*Math.cos(a),y+60*Math.sin(a));}g.closePath();g.fill();g.stroke();}
 const sw=(t*.6)%1;g.fillStyle='rgba(88,208,255,.12)';g.fillRect(sw*W-40,0,80,H);
 for(let i=0;i<5;i++){const a=t*.4+i*1.3,x=W/2+Math.cos(a)*(200+i*40),y=H/2+Math.sin(a*1.3)*(140+i*20);g.fillStyle='#ffd070';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.strokeStyle='rgba(255,208,112,'+(.5-(t*2+i)%1*.5)+')';g.beginPath();g.arc(x,y,6+((t*2+i)%1)*26,0,7);g.stroke();}
 tx.needsUpdate=true;
 for(const {s,k} of WR.scr){const G2=s.g,w=s.c.width,h=s.c.height;G2.fillStyle='#03080c';G2.fillRect(0,0,w,h);G2.strokeStyle='#1d4a5a';G2.strokeRect(6,6,w-12,h-12);G2.font='bold 18px monospace';G2.fillStyle='#ffc060';G2.fillText(['RADAR · SECTOR 7','FORCE READINESS','SIGNALS'][k],18,32);
  if(k===0){const cx=w/2,cy=h/2+14,R=110;G2.strokeStyle='#2fae6a';for(let r=30;r<=R;r+=40){G2.beginPath();G2.arc(cx,cy,r,0,7);G2.stroke();}const a=t*1.6;const gr=G2.createConicGradient?G2.createConicGradient(a,cx,cy):null;if(gr){gr.addColorStop(0,'rgba(80,255,140,.5)');gr.addColorStop(.12,'rgba(80,255,140,0)');gr.addColorStop(1,'rgba(80,255,140,0)');G2.fillStyle=gr;G2.beginPath();G2.arc(cx,cy,R,0,7);G2.fill();}for(let i=0;i<6;i++){const b=i*1.9,d=40+i*12;G2.fillStyle=`rgba(120,255,160,${Math.max(0,1-((a-b)%6.283+6.283)%6.283/3)})`;G2.fillRect(cx+Math.cos(b)*d-3,cy+Math.sin(b)*d-3,6,6);}}
  else if(k===1){for(let i=0;i<6;i++){const v=.5+.4*Math.sin(t*.7+i*1.1);G2.fillStyle='#16313c';G2.fillRect(30,60+i*34,w-60,20);G2.fillStyle=i%2?'#58d0ff':'#ffc060';G2.fillRect(30,60+i*34,(w-60)*v,20);}}
  else{G2.strokeStyle='#58d0ff';G2.lineWidth=2;G2.beginPath();for(let x=0;x<w-40;x+=4){const y=h/2+20+Math.sin(x*.05+t*3)*30*Math.sin(x*.011+t)+Math.sin(x*.21+t*7)*6;x?G2.lineTo(20+x,y):G2.moveTo(20,y);}G2.stroke();G2.fillStyle='#58d0ff';G2.font='14px monospace';for(let i=0;i<4;i++)G2.fillText(((t*13+i*977)|0).toString(16).toUpperCase().padStart(6,'0')+' · OK',20,70+i*20);}
  s.t.needsUpdate=true;}}
const wrUse=()=>menuLive()&&SET.mwr!==false&&SET.mwr!=='field';
{const cr=composer.render;composer.render=function(...A){if(!wrUse()){if(WR.g)WR.g.visible=false;if(WR.on)$('menu').classList.remove('wr');WR.on=false;return cr.apply(this,A);}
 if(!WR.g){wrBuild();const L=WR.lit={};L.hemi=new THREE.HemisphereLight(0x9cc0e4,0x3a2c1c,2.4);
 L.key=new THREE.DirectionalLight(0xffe2b8,3.2);L.key.position.set(6,10,8);L.rim=new THREE.DirectionalLight(0x6fb8ff,2.6);L.rim.position.set(-7,6,-9);L.fill=new THREE.DirectionalLight(0xb8c8ff,1.2);L.fill.position.set(-8,3,6);
 for(const l of [L.key,L.rim,L.fill]){l.target.position.set(0,1,0);WR.g.add(l.target);}L.lamps=[[-5,3.2,-5,0xffb860],[5,3.2,-5,0xffb860],[-6,2.6,4,0x60d8ff],[6,2.6,4,0xffc070],[0,4.2,-7,0xffd8a0]].map(([x,y,z,c])=>{const pl=new THREE.PointLight(c,14,11,1.6);pl.position.set(x,y,z);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:c}));bulb.position.copy(pl.position);WR.g.add(bulb);return pl;});
 WR.g.add(L.hemi,L.key,L.rim,L.fill,...L.lamps);}
 const ex=renderer.toneMapping,ee=renderer.toneMappingExposure;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.55;$('menu').classList.add('wr');const t=performance.now()/1000;WR.on=true;WR.frames++;WR.lit.lamps.forEach((l,i)=>l.intensity=13+2.5*Math.sin(t*(2+i*.7)+i)+(Math.random()<.01?-6:0));
 if((WR.frames&1)===0||WR.frames<3)wrDraw(t);
 WR.globe.rotation.y=t*.25;WR.ring.position.y=2.9+Math.sin(t*.9)*.8;WR.ring.material.opacity=.4+.3*Math.sin(t*2);WR.holo.intensity=18+5*Math.sin(t*3.1)+(Math.random()<.03?8:0);
 const ci=(window.__m4&&window.__m4.state&&typeof M4!=='undefined')?M4.cat:0;WR.alarm.intensity=ci===0?3+3*Math.sin(t*4):0;
 for(let i=0;i<WR.blink.n;i++){const on=Math.sin(t*(1.3+i%5*.4)+WR.blink.ph[i])>.2;WR.blink.im.setColorAt(i,new THREE.Color(on?[0x40ff90,0xffc060,0xff5040,0x58d0ff][i%4]:0x101410));}WR.blink.im.instanceColor.needsUpdate=true;
 {const dt=Math.min(.1,Math.max(0,t-(WR.lastMixT||t)));WR.lastMixT=t;for(const o of WR.off){const mx=o.userData.mix;if(mx){mx.nextReact-=dt;if(mx.nextReact<=0||(ci===0&&Math.random()<.002)){mx.react();mx.nextReact=6+Math.random()*8;}mx.update(dt);continue;}o.position.y=Math.sin(t*1.1+o.userData.ph)*.012;o.children[3].rotation.x=-.5+Math.sin(t*.8+o.userData.ph)*.12;}}
 // camera: four distinct framings driven by the menu shot cycle (MC.shot), cut on change
 const WS=[{p:[2,6.5,13],q:[-1.2,.6,.4],l:[0,1.6,0],f:55},{p:[-4.2,2.3,4.6],q:[1.1,.15,-.5],l:[.6,1.9,-1.2],f:40},{p:[.4,13.5,2.2],q:[0,-1.2,.9],l:[0,0,-.3],f:50},{p:[3.6,3.1,-3.4],q:[-1,.4,.8],l:[0,2.6,0],f:34}];
 const si=(typeof MC!=='undefined'&&MC)?MC.shot%4:ci%4,S=WS[si],uu=(typeof MC!=='undefined'&&MC)?Math.min(1,MC.t/SHOTS[MC.shot%SHOTS.length].d):0;
 const hid=[];for(const ch of scene.children)if(ch!==WR.g&&ch.visible&&!ch.isCamera){hid.push(ch);ch.visible=false;}WR.g.visible=true;
 const bg=scene.background,fog=scene.fog,cp=camera.position.clone(),cq=camera.quaternion.clone(),fo=camera.filmOffset,fv=camera.fov;camera.fov=S.f;scene.background=WR.bg||(WR.bg=new THREE.Color(0x05070a));scene.fog=WR.fog||(WR.fog=new THREE.FogExp2(0x0a0e14,.009));
 const goal=new THREE.Vector3(S.p[0]+S.q[0]*uu,S.p[1]+S.q[1]*uu,S.p[2]+S.q[2]*uu);if(!WR.cam||WR.si!==si){WR.cam=goal.clone();WR.si=si;}else WR.cam.lerp(goal,.2);camera.position.copy(WR.cam);camera.filmOffset=0;camera.updateProjectionMatrix();camera.lookAt(...S.l);
 let r;try{r=cr.apply(this,A);}finally{for(const ch of hid)ch.visible=true;WR.g.visible=false;scene.background=bg;scene.fog=fog;camera.position.copy(cp);camera.quaternion.copy(cq);camera.filmOffset=fo;camera.fov=fv;renderer.toneMapping=ex;renderer.toneMappingExposure=ee;camera.updateProjectionMatrix();}return r;};}
OPT.push(['GRAPHICS','mwr','Menu scene',[[true,'War Room'],['field','Battlefield']],'War Room shows a voxel command bunker with a holographic map table behind the main menu. Battlefield shows the live game board.']);
// 6.3: 36 boards — compact battlefield swatches on the start card so it still fits on screen
{const st=document.createElement('style');st.textContent='#start #thgrid{gap:.3vh}#start #thgrid .th i{height:2.4vh}#start #thgrid .th span{font-size:.95vh;min-height:1.3vh;line-height:1.3vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';document.head.appendChild(st);}

// ================= 7.0 Headquarters: walk-around voxel HQ hub with trophies and a cosmetics wardrobe =================
const HQ={on:false,r:null,sc:null,cam:null,me:null,p:{...HQM.START},yaw:Math.PI,keys:{},goal:null,raf:0,t:0,near:null,tro:[],sample:null,manq:null,panel:null,frames:0};
(function hqCss(){const st=document.createElement('style');st.textContent=`#hq{position:fixed;inset:0;z-index:70;background:#0b0d0f;display:none;font-family:inherit;color:#efe6cf}#hq.on{display:block}#hqc{position:absolute;inset:0;width:100%;height:100%;display:block}
#hqtop{position:absolute;left:2.4vw;top:2.4vh;pointer-events:none}#hqtop .k{letter-spacing:.3em;font-size:1.2vh;color:#e8c060}#hqtop h2{margin:.4vh 0;font-size:3vh;letter-spacing:.08em}#hqtop p{margin:0;opacity:.7;font-size:1.4vh}
#hqexit{position:absolute;right:2vw;top:2.4vh}#hqprompt{position:absolute;left:50%;bottom:6vh;transform:translateX(-50%);background:rgba(10,10,8,.85);border:1px solid #8a7040;padding:1vh 1.6vw;font-size:1.6vh;display:none;cursor:pointer}
#hqpanel{position:absolute;right:2vw;top:9vh;width:30vw;max-height:80vh;overflow:auto;background:rgba(12,10,6,.95);border:1px solid #8a7040;padding:1.6vh 1.4vw;font-size:1.45vh;display:none}#hqpanel h3{margin:.2vh 0 .8vh;letter-spacing:.06em}
#hqpanel .hqrow{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3a3226;padding:.6vh 0}#hqpanel .hqrow.lk{opacity:.5}#hqpanel .hqsec{color:#e8c060;letter-spacing:.2em;font-size:1.15vh;margin-top:1.2vh}
#hqpanel .tro{display:inline-block;margin:.3vh;padding:.4vh .6vw;border:1px solid #4a4030}`;document.head.appendChild(st);})();
// 10.38: Blender HQ kit piece (world_hq_<name>) placed in the HQ scene; null when the kit is off or not loaded
const HQ_KINDS=['hq_floor','hq_shell','hq_exit','hq_wardrobe','hq_radio','hq_crate','hq_sandbags','hq_stanchion'];
function hqKit(name,x,y,z,ry=0,g){const b=HQ.bl&&worldGeo('hq_'+name,0,0,1,{shift:0});if(!b||!b.v)return null;const G=new THREE.Group();G.add(new THREE.Mesh(b.v,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.04,flatShading:true})));
 if(b.g)G.add(new THREE.Mesh(b.g,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));G.position.set(x,y,z);G.rotation.y=ry;G.userData.blender=name;(g||HQ.sc).add(G);(HQ.kit=HQ.kit||[]).push(name);return G;}
function hqBox(w,h,d,c,x,y,z,g){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}));m.position.set(x,y,z);(g||HQ.sc).add(m);return m;}
function hqSkinMat(){const S=PG.SKINS[PG.load().eq.skin];return S?new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.6,...S}):new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95});}
function hqFit(geo,h){geo.computeBoundingBox();const b=geo.boundingBox,s=h/Math.max(1e-6,b.max.y-b.min.y);return {s,y:-b.min.y*s};}
function hqFac(){try{return pgFac()||'us';}catch(e){return 'us';}}
function hqLook(){const g=cmdGeo(hqFac(),f=>PG.look(FACS_LINES(f)));if(!g)return null;const geos=g.isBufferGeometry?[g]:Object.values(g).filter(x=>x&&x.isBufferGeometry);if(!geos.length)return null;
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9}),grp=new THREE.Group();const f=hqFit(geos[0],1.7);for(const geo of geos)grp.add(new THREE.Mesh(geo,mat));grp.scale.setScalar(f.s);grp.position.y=f.y;return grp;}
function hqDress(){ // rebuild the avatar, mannequin and sample piece from the equipped cosmetics
 for(const k of ['me','manq']){const holder=HQ[k];if(!holder)continue;while(holder.children.length)holder.remove(holder.children[0]);const m=hqLook();if(m)holder.add(m);else hqBox(.5,1.7,.3,0x6a6a50,0,.85,0,holder);}
 if(HQ.sample){HQ.sample.material=hqSkinMat();}HQ.eq={...PG.load().eq};}
function hqTrophies(){for(const m of HQ.tro.concat(HQ.troL||[]))HQ.sc.remove(m);HQ.tro=[];HQ.troL=[];const T=HQM.trophies(ACH.load(),ACH.ACH);HQ.trophyTotal=T.total;
 const KT={gold:0,silver:1,bronze:2};
 for(const t of T.shown){const g=hqTrophy(KT[t.tier]??3,HQM.TIERC[t.tier],true,t.id.length);g.position.set(t.slot.x,t.slot.y+.03,t.slot.z+.15);g.userData=t;HQ.sc.add(g);HQ.tro.push(g);}
 // 10.4: every empty slot holds a dark silhouette of a trophy still to earn, so a fresh save shows a full collection to chase
 for(let i=T.shown.length;i<24;i++){const sl=HQM.slot(i),g=hqTrophy((i*7+3)%4,0,false,i);g.position.set(sl.x,sl.y+.03,sl.z+.15);HQ.sc.add(g);HQ.troL.push(g);}
 // 10.30: larger trophies, a warm light strip under each shelf and a brass count plate, so the hall reads as a collection
 for(const g of HQ.tro.concat(HQ.troL))g.scale.setScalar(1.5);
 if(!HQ.shelfLit){HQ.shelfLit=true;const s0=HQM.STATIONS[0];for(let r=0;r<3;r++){const y=.55+r*.62+.56;const b=new THREE.Mesh(new THREE.BoxGeometry(s0.hw*2-.2,.02,.02),new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xffc070,emissiveIntensity:1.6}));b.position.set(s0.x,y,s0.z+.32);HQ.sc.add(b);}
  for(const dx of [-1.2,1.2]){const L=new THREE.PointLight(0xffc480,3.2,3.2,2);L.position.set(s0.x+dx,1.6,s0.z+.9);HQ.sc.add(L);}}
 if(HQ.troPlate){HQ.sc.remove(HQ.troPlate);}{const s0=HQM.STATIONS[0],c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle='#3a2a14';x.fillRect(0,0,512,64);x.strokeStyle='#c9a25a';x.lineWidth=4;x.strokeRect(4,4,504,56);x.fillStyle='#f1d390';x.font='600 30px Oswald, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(`${T.total} / ${ACH.ACH.length} MEDALS EARNED`,256,34);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.15),new THREE.MeshStandardMaterial({map:tx,metalness:.4,roughness:.5,emissive:0x222222,emissiveMap:tx}));m.position.set(s0.x,.32,s0.z+.62);HQ.sc.add(m);HQ.troPlate=m;}}
function hqTex(k,rx,ry){const t=new THREE.CanvasTexture(ART.tex(k));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry||rx);return t;}
// 10.2 Studio Pass: set dressing for the Command Base — textured walls, a live strategic map, lamps, crates, sandbags, a radio desk and a rug
function hqSet(sc,W,D){const M=(o)=>new THREE.MeshStandardMaterial({roughness:.85,...o});
 sc.background=new THREE.Color(0x0b0d10);sc.fog=new THREE.Fog(0x0b0d10,16,34);
 const wall=M({map:hqTex('wall',W/3,1)}),side=M({map:hqTex('wall',D/3,1)});{const wc=ART.tex('wall');for(const [m,rx] of [[wall,W/3],[side,D/3]]){m.normalMap=normalFrom(wc,3);m.normalMap.repeat.set(rx,1);m.roughnessMap=roughFrom(wc,.55,.95);m.roughnessMap.repeat.set(rx,1);m.roughness=1;}}
 const bw=new THREE.Mesh(new THREE.PlaneGeometry(W,3),wall);bw.position.set(0,1.5,-D/2+.01);sc.add(bw);
 for(const sx of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(D,3),side);p.rotation.y=-sx*Math.PI/2;p.position.set(sx*(W/2-.01),1.5,0);sc.add(p);}
 hqBox(W,.25,.4,0x22211e,0,3,-D/2+.2);hqBox(W,.12,.14,0x6a5a3a,0,.06,-D/2+.07);
 // live strategic map on the left wall
 const mt=hqTex('map');const map=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.1),new THREE.MeshBasicMaterial({map:mt}));map.rotation.y=Math.PI/2;map.position.set(-W/2+.06,1.7,1.4);sc.add(map);HQ.map=mt;
 hqBox(.08,2.3,4.4,0x15171a,-W/2+.03,1.7,1.4);const mg=new THREE.PointLight(0x40c8ff,6,6,2);mg.position.set(-W/2+1.2,1.8,1.4);sc.add(mg);
 // ceiling lamps: warm pools over each station
 for(const [x,z] of [[0,-1.2],[-5.2,-2.6],[5.2,-2.6],[5.4,2.6],[-4,2.6],[0,3.6]]){if(x===0&&z===-1.2)continue;
  const L=new THREE.PointLight(0xffd8a0,9,7,1.8);L.position.set(x,2.7,z);sc.add(L);}
 // rug under the war table
 const rug=hqBox(4.4,.02,3.2,0x5a1a18,0,.01,-1.2);rug.material.roughness=1;hqBox(4.0,.025,2.8,0x7a2a22,0,.012,-1.2);
 // crates and sandbags along the walls
 const cm=M({map:hqTex('crate')});for(const [x,z,s,r] of [[-7.2,4.6,.9,0],[-7.2,3.7,.7,.3],[-6.4,4.8,.6,.6],[7.2,-.6,.8,.2],[7.2,.3,.6,0],[-7.3,-1.4,.7,.1]]){const kc=hqKit(s>.75?'crate':'crate'+(x>0?'':''),x,0,z,r);if(kc){kc.scale.setScalar(s);if(x>0)kc.children[0].material.color.setHex(0xb8c0a0);continue;}const c=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),cm);c.position.set(x,s/2,z);c.rotation.y=r;sc.add(c);}
 if(hqKit('sandbags',-2.6,0,D/2-.5)&&hqKit('sandbags',2.6,0,D/2-.5,Math.PI)){}else for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.4,3,6),M({color:0x8a7a56,roughness:1}));b.rotation.z=Math.PI/2;b.position.set(-2.6+(i%5)*.62+(i>4?.3:0),.17+(i>4?.3:0),D/2-.5);if(Math.abs(b.position.x)>1.4)sc.add(b);}
 // radio desk with a glowing set
 if(!hqKit('radio',-6.8,0,1.8)){hqBox(1.6,.08,.7,0x3a2e20,-6.8,.8,-.2+2);hqBox(.08,.8,.6,0x2a2016,-7.5,.4,1.8);hqBox(.08,.8,.6,0x2a2016,-6.1,.4,1.8);const rad=hqBox(.7,.4,.35,0x3a4030,-6.8,1.04,1.7);
 for(let i=0;i<3;i++){const d=hqBox(.08,.08,.02,[0xff4a3a,0x5aff7a,0xffcf5a][i],-7+i*.15,1.1,1.88);d.material.emissive=new THREE.Color([0xff2a1a,0x2aff5a,0xffaf2a][i]);}}
 // flag spotlight and stanchions
 const fl=new THREE.SpotLight(0xfff0d0,30,9,.5,.6,1.5);fl.position.set(0,3,-D/2+3);fl.target.position.set(0,1.9,-D/2);sc.add(fl,fl.target);
 for(const x of [-1.6,1.6]){if(hqKit('stanchion',x,0,-D/2+.6))continue;hqBox(.08,1,.08,0xc9a040,x,.5,-D/2+.6);const k=hqBox(.16,.16,.16,0xe8c060,x,1.04,-D/2+.6);k.material.metalness=.8;k.material.roughness=.3;}
 // dust motes
 const g=new THREE.BufferGeometry(),n=220,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*W;pos[i*3+1]=Math.random()*3;pos[i*3+2]=(Math.random()-.5)*D;}g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 HQ.dust=new THREE.Points(g,new THREE.PointsMaterial({color:0xffe8c0,size:.03,transparent:true,opacity:.5,depthWrite:false}));sc.add(HQ.dust);}
function hqBuild(){if(HQ.r)return;const o=document.createElement('div');o.id='hq';o.innerHTML=`<canvas id="hqc"></canvas><div id="hqtop"><div class="k">HEADQUARTERS</div><h2>Command Base</h2><p>Move with WASD or the arrow keys, or click the floor. Press E or click a station to use it.</p></div><button class="b" id="hqexit">EXIT HQ</button><div id="hqprompt"></div><div id="hqpanel"></div>`;document.body.appendChild(o);
 o.addEventListener('click',e=>e.stopPropagation());const cv=$('hqc');
 let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:true});}catch(e){r=null;}HQ.r=r;if(r){r.setPixelRatio(Math.min(devicePixelRatio||1,1.25));r.outputColorSpace=THREE.SRGBColorSpace;}
 const sc=HQ.sc=new THREE.Scene();sc.background=new THREE.Color(0x15181b);sc.fog=new THREE.Fog(0x15181b,14,30);
 HQ.cam=new THREE.PerspectiveCamera(50,1,.1,60);sc.add(new THREE.HemisphereLight(0xfff2d8,0x2a2a30,1.1));const dl=new THREE.DirectionalLight(0xffe6b8,1.4);dl.position.set(4,9,5);sc.add(dl);
 const W=HQM.W,D=HQM.D;HQ.bl=SET.hqArt!=='voxel'&&worldReady();HQ.kit=[];const fb=HQ.bl&&worldGeo('hq_floor',0,0,1,{shift:0});const tg=fb?.v||new THREE.BoxGeometry(.98,.12,.98),tm=fb?.v?new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:.04,vertexColors:true,flatShading:true}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:.05,map:hqTex('floor')});const floor=new THREE.InstancedMesh(tg,tm,W*D);let i=0;const mx=new THREE.Matrix4(),col=new THREE.Color();
 for(let x=0;x<W;x++)for(let z=0;z<D;z++){mx.makeTranslation(x-W/2+.5,fb?.v?0:-.06,z-D/2+.5);floor.setMatrixAt(i,mx);col.setHex((x+z)&1?0x8a8272:0x9a927e);floor.setColorAt(i,col);i++;}floor.name='floor';sc.add(floor);HQ.floor=floor;
 hqBox(W,3,.3,0x3a3a34,0,1.5,-D/2-.15);hqBox(.3,3,D,0x34342e,-W/2-.15,1.5,0);hqBox(.3,3,D,0x34342e,W/2+.15,1.5,0);
 if(!hqKit('shell',0,0,0))for(let x=-W/2+1;x<W/2;x+=3)hqBox(.4,3,.4,0x2c2c28,x,1.5,-D/2+.1);hqBox(4,1.6,.1,0x1a1d22,0,1.9,-D/2+.06);
 const flag=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.4),new THREE.MeshBasicMaterial({map:makeFlagTex(hqFac())}));flag.position.set(0,1.95,-D/2+.12);sc.add(flag);
 const S=Object.fromEntries(HQM.STATIONS.map(s=>[s.id,s]));
 let s=S.trophy;
 s=S.wardrobe;if(!hqKit('wardrobe',s.x,0,s.z)){hqBox(s.hw*2,2.2,.12,0x4a3a2a,s.x,1.1,s.z-s.hd+.06);hqBox(.9,.1,.9,0x2a2620,s.x-.5,.05,s.z+.05);hqBox(.5,.6,.5,0x2a2620,s.x+.6,.3,s.z+.05);}HQ.manq=new THREE.Group();HQ.manq.position.set(s.x-.5,HQ.bl?.14:.1,s.z+.05);sc.add(HQ.manq);
 {const g=pieceGeo(hqFac(),'q');const geo=g.body||g;HQ.sample=new THREE.Mesh(geo,hqSkinMat());const f=hqFit(geo,.8);HQ.sample.scale.setScalar(f.s);HQ.sample.position.set(s.x+.6,.6+f.y,s.z+.05);sc.add(HQ.sample);}
 s=S.table;{const hb=hqBox(s.hw*2,.9,s.hd*2,0x3a2e20,s.x,.45,s.z);hb.material.visible=false;}
 s=S.paths;
 s=S.exit;hqKit('exit',s.x,0,D/2-.16,Math.PI);{const d=hqBox(2.0,.02,.08,0x3a3020,s.x,.01,D/2-.12);d.material.emissive=new THREE.Color(0xe8c060);d.material.emissiveIntensity=.6;}
 for(const st of HQM.STATIONS){const lc=ART.plate(I18N.t(st.name).toUpperCase(),st.id==='exit'?'#5ad070':'#e8c060');
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(lc),depthTest:false}));sp.scale.set(1.8,.34,1);sp.position.set(st.x,st.id==='exit'?.8:st.id==='trophy'?1.25:2.5,st.id==='exit'?D/2-.3:st.id==='trophy'?st.z+.9:st.z);sp.userData.st=st.id;sc.add(sp);(HQ.tags=HQ.tags||[]).push(sp);}
 if(r){try{r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;const cp=new EffectComposer(r);cp.addPass(new RenderPass(sc,HQ.cam));cp.addPass(new HQBloom(new THREE.Vector2(480,270),.32,.45,.9));cp.addPass(new OutputPass());HQ.cp=cp;}catch(e){HQ.cp=null;}}
 hqSet(sc,W,D);hqDetail(sc,{W,D,S});if(!fb?.v){const fc=ART.tex('floor');tm.normalMap=normalFrom(fc,3);tm.roughnessMap=roughFrom(fc,.6,.95);tm.roughness=1;}HQ.me=new THREE.Group();sc.add(HQ.me);hqTrophies();hqDress();
 if(!HQ.lst){HQ.lst=true;addEventListener('keydown',e=>{if(!HQ.on)return;const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();e.stopPropagation();if($('hqpanel').style.display!=='none')hqPanel(null);else hqClose();return;}
  if(k==='e'||k==='enter'){e.preventDefault();e.stopPropagation();if(HQ.near)hqUse(HQ.near.id);return;}HQ.keys[k]=true;e.stopPropagation();},true);
 addEventListener('keyup',e=>{HQ.keys[e.key.toLowerCase()]=false;},true);}
 cv.addEventListener('click',e=>{const rc=new THREE.Raycaster(),v=new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);rc.setFromCamera(v,HQ.cam);
  const hit=rc.intersectObjects(HQ.sc.children,true)[0];if(!hit)return;const p=hit.point;const st=HQM.STATIONS.find(s=>Math.abs(p.x-s.x)<s.hw+.3&&Math.abs(p.z-s.z)<s.hd+.3&&p.y>.05)||(hit.object.userData.st&&HQM.STATIONS.find(s=>s.id===hit.object.userData.st));
  if(st){HQ.goal={...HQM.approach(st),use:st.id};}else HQ.goal={x:p.x,z:p.z};});
 $('hqexit').onclick=e=>{e.stopPropagation();hqClose();};$('hqprompt').onclick=e=>{e.stopPropagation();if(HQ.near)hqUse(HQ.near.id);};
 m4Tr(o);}
// 10.38: drop the built HQ so the next open rebuilds it with the chosen art set
function hqReset(){if(HQ.on)hqClose();$('hq')?.remove();try{HQ.r?.dispose();}catch(e){}HQ.r=null;HQ.cp=null;HQ.tro=[];HQ.troL=[];HQ.tags=[];HQ.shelfLit=false;HQ.troPlate=null;HQ.tagRef=null;HQ.sample=null;HQ.kit=[];}
function hqPanel(html){const pn=$('hqpanel');if(html==null){pn.style.display='none';HQ.panel=null;return;}pn.innerHTML=html;pn.style.display='block';m4Tr(pn);}
function hqWardrobe(){HQ.panel='wardrobe';const p=PG.load(),L=PG.levelOf(p.xp).lvl,W=HQM.wardrobe(PG.UNLOCKS,p.eq,u=>PG.unlocked(u,p));
 const row=x=>`<div class="hqrow${x.locked?' lk':''}"><span>${x.name}${x.locked?` <i>· Level ${x.lvl}</i>`:''}</span>${x.on?'<b style="color:#e8c060">Equipped</b>':x.locked?'<span>Locked</span>':`<button class="b hqeq" data-k="${x.kind}" data-id="${x.id}">Equip</button>`}</div>`;
 hqPanel(`<h3>Wardrobe</h3><p style="opacity:.7;margin:0"><span>Commander Level ${L}</span>. <span>Changes apply to your next match.</span></p><div class="hqsec">PIECE SKIN</div>${W.filter(x=>x.kind==='skin').map(row).join('')}<div class="hqsec">COMMANDER OUTFIT</div>${W.filter(x=>x.kind==='outfit').map(row).join('')}<p><button class="b" id="hqpx">CLOSE</button></p>`);
 $('hqpanel').querySelectorAll('.hqeq').forEach(b=>b.onclick=e=>{e.stopPropagation();if(hqEquip(b.dataset.k,b.dataset.id))UIS&&UIS('ok');hqWardrobe();});$('hqpx').onclick=e=>{e.stopPropagation();hqPanel(null);};}
function hqEquip(kind,id){const ok=PG.equip(kind,id);if(ok){hqDress();try{if(typeof renderProg==='function'&&$('pgbrief'))renderProg();}catch(e){}}return ok;}
function hqTrophyPanel(){HQ.panel='trophy';const T=HQM.trophies(ACH.load(),ACH.ACH,200);
 hqPanel(`<h3>Trophy Hall</h3><p style="opacity:.7;margin:0"><span>${T.total} of ${ACH.ACH.length} medals earned</span></p>${T.total?T.shown.map(t=>`<span class="tro" style="border-color:#${HQM.TIERC[t.tier].toString(16)}">${t.name}</span>`).join(''):'<p>No medals yet. Finish matches to fill the shelves.</p>'}<p><button class="b" id="hqpx">CLOSE</button></p>`);$('hqpx').onclick=e=>{e.stopPropagation();hqPanel(null);};}
function hqUse(id){UIS&&UIS('click');if(id==='wardrobe')return hqWardrobe();if(id==='trophy')return hqTrophyPanel();
 if(id==='paths'){HQ.panel='paths';pathsOpen();const o=$('cpaths');if(o)o.style.zIndex=80;return;}
 if(id==='table'){hqClose();const b=$('mplay');b&&b.click();return 'table';}if(id==='exit')return hqClose();}
function hqSize(){if(!HQ.r)return;const w=innerWidth,h=innerHeight;HQ.r.setSize(w,h,false);if(HQ.cp){HQ.cp.setSize(w,h);}HQ.cam.aspect=w/h;HQ.cam.updateProjectionMatrix();}
// 10.18: station plates fade out where they would cover the title card or the player's own avatar
function hqTagFit(){if(!HQ.tags||!HQ.cam||!HQ.r)return;const cv=HQ.r.domElement.getBoundingClientRect(),tb=$('hqtop')?.getBoundingClientRect(),v=new THREE.Vector3();
 const me=HQ.me?(HQ.me.root||HQ.me):null;let mx=null,my0=0,my1=0;if(me&&me.position){v.set(me.position.x,1.9,me.position.z).project(HQ.cam);mx=(v.x+1)/2*cv.width+cv.left;my0=(1-v.y)/2*cv.height+cv.top;v.set(me.position.x,0,me.position.z).project(HQ.cam);my1=(1-v.y)/2*cv.height+cv.top;}
 if(!HQ.tagRef){let a=0,n=0;for(const sp of HQ.tags)if(sp.userData.st!=='exit'){a+=sp.position.distanceTo(HQ.cam.position);n++;}HQ.tagRef=n?a/n:8;}
 for(const sp of HQ.tags){if(!sp.userData.bs)sp.userData.bs=sp.scale.clone();sp.scale.copy(sp.userData.bs).multiplyScalar(sp.position.distanceTo(HQ.cam.position)/HQ.tagRef);/* 10.20: plates keep one on-screen size whatever their distance */v.copy(sp.position).project(HQ.cam);const x=(v.x+1)/2*cv.width+cv.left,y=(1-v.y)/2*cv.height+cv.top,hw=cv.width*sp.scale.x*.026,hh=cv.height*.022;let hide=false;
  if(tb&&tb.width&&x-hw<tb.right+8&&y-hh<tb.bottom+6&&y+hh>tb.top)hide=true;
  if(mx!=null&&Math.abs(x-mx)<hw+cv.width*.03&&y>my0-hh*2&&y<my1)hide=true;
  const g=hide?0:1;sp.material.opacity+=(g-sp.material.opacity)*.25;sp.material.transparent=true;sp.visible=sp.material.opacity>.02;}}
function hqFrame(t){if(!HQ.on)return;HQ.raf=requestAnimationFrame(hqFrame);const dt=Math.min(.1,(t-(HQ.t||t))/1000);HQ.t=t;hqTick(dt);if(HQ.r){hqTagFit();if(HQ.cp)HQ.cp.render();else HQ.r.render(HQ.sc,HQ.cam);HQ.frames++;}}
function hqTick(dt){const K=HQ.keys;let dx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),dz=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);
 if(dx||dz)HQ.goal=null;else if(HQ.goal){const gx=HQ.goal.x-HQ.p.x,gz=HQ.goal.z-HQ.p.z,l=Math.hypot(gx,gz);if(l<.08){const u=HQ.goal.use;HQ.goal=null;if(u)hqUse(u);}else{dx=gx/l;dz=gz/l;if(l<4*dt){dx*=l/(4*dt);dz*=l/(4*dt);}}}
 if(dx||dz){const l=Math.hypot(dx,dz),sp=4*dt;const np=HQM.step(HQ.p,dx/Math.max(1,l)*sp,dz/Math.max(1,l)*sp);if(HQ.goal&&sp>0&&np.x===HQ.p.x&&np.z===HQ.p.z)HQ.goal=null;HQ.p=np;HQ.yaw=Math.atan2(dx,dz);}
 HQ.me.position.set(HQ.p.x,Math.abs(Math.sin(performance.now()/120))*((dx||dz)?.05:0),HQ.p.z);HQ.me.rotation.y=HQ.yaw;
 HQ.cam.position.set(HQ.p.x*.6,6.2,HQ.p.z+6.4);HQ.cam.lookAt(HQ.p.x*.8,.6,HQ.p.z-1.4);
 for(const g of HQ.tro)g.rotation.y+=dt*.6;if(HQ.dust){HQ.dust.rotation.y+=dt*.01;HQ.dust.position.y=Math.sin(performance.now()/3000)*.05;}if(HQ.map)HQ.map.offset.x=(HQ.map.offset.x+dt*.004)%1;
 const n=HQM.near(HQ.p);if(n!==HQ.near||HQ.nl!==I18N.getLang()){HQ.near=n;HQ.nl=I18N.getLang();const pr=$('hqprompt');if(n){pr.textContent=`E · ${I18N.t(n.name)} — ${I18N.t(n.desc)}`;pr.style.display='block';}else{pr.style.display='none';if(HQ.panel&&HQ.panel!=='paths')hqPanel(null);}}}
function hqOpen(){hqBuild();HQ.on=true;window.__hqOn=true;$('hq').classList.add('on');HQ.p={...HQM.START};HQ.yaw=Math.PI;HQ.goal=null;HQ.keys={};HQ.near=undefined;hqPanel(null);hqTrophies();hqDress();hqSize();HQ.t=0;cancelAnimationFrame(HQ.raf);HQ.raf=requestAnimationFrame(hqFrame);try{aud(A=>A.music.set('menu'));}catch(e){}}
function hqClose(){HQ.on=false;window.__hqOn=false;cancelAnimationFrame(HQ.raf);const o=$('hq');o&&o.classList.remove('on');const c=$('cpaths');if(c)c.style.display='none';}
addEventListener('resize',()=>HQ.on&&hqSize());
bind('mhq',()=>hqOpen());
Object.assign(window.__dbg,{hq:{open:hqOpen,close:hqClose,on:()=>HQ.on,state:()=>({on:HQ.on,p:{...HQ.p},near:HQ.near?HQ.near.id:null,panel:HQ.panel,frames:HQ.frames,meshes:(()=>{let n=0;HQ.sc&&HQ.sc.traverse(o=>{if(o.isMesh)n++;});return n;})(),trophies:HQ.tro.length,total:HQ.trophyTotal,eq:HQ.eq,sample:HQ.sample?HQ.sample.material.color.getHex():null,me:HQ.me?HQ.me.children.length:0,kit:[...(HQ.kit||[])],art:SET.hqArt}),
 r:()=>HQ.r,walk:(x,z)=>{HQ.goal={x,z};},go:id=>{const s=HQM.STATIONS.find(s=>s.id===id);HQ.goal={...HQM.approach(s),use:id};},tp:(x,z)=>{HQ.p={x,z};},use:id=>hqUse(id),equip:(k,id)=>hqEquip(k,id),key:(k,v)=>{HQ.keys[k]=v;}}});

// ---------- 8.1 Director's Cut: capture cam, clip export (in/out points, slow motion), photo mode 2 ----------
let rpClipName=null;
{const _se=showEnd;showEnd=function(l,sub){window.__endSub=sub;return _se(l,sub);};}
OPT.push(['GRAPHICS','capcam','Capture cam',[['big','Big captures'],['all','Every capture'],['off','Off']],'Slow-motion camera on captures. Big captures slows down for rook and queen captures, Every capture swoops in on every capture, Off keeps the normal speed.']);if(SET.capcam===undefined)SET.capcam='big';
window.__capcam=0;
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am(o,byPlayer);if(r!==false&&lastMv&&lastMv.captured&&!(RPL&&RPL.clip&&RPL.clip.fast)){const c=SET.capcam||'big';
 if(c==='off')SLOW=SLOW.filter(x=>x[0]<-1);else if(c==='all'){SLOW.push([now+.3,now+1.1,.3]);if(!cineShot&&SET.speed!==3)startCine(lastMv,now+1.5);window.__capcam++;}else if(VAL[lastMv.captured]>=5)window.__capcam++;}return r;};}
{const _ui=rpUI;rpUI=function(){const had=!!$('rpbar');_ui();if(had)return;const x=$('rpx');
 for(const [id,t,ti] of [['rpin','IN','Clip start here ([)'],['rpout','OUT','Clip end here (])'],['rpslow','1×','Clip speed: normal or slow motion'],['rpclip','EXPORT CLIP','Record the clip from IN to OUT as a video']]){const b=document.createElement('button');b.id=id;b.textContent=t;b.title=ti;x.before(b);
  b.addEventListener('click',e=>{e.stopPropagation();UIS('click');({rpin:clipIn,rpout:clipOut,rpslow:()=>{RPL.cslow=!RPL.cslow;rpBar();},rpclip:clipExport})[id]();});}};}
{const _b=rpBar;rpBar=function(){_b();if(!RPL||!$('rpin'))return;$('rpin').textContent=RPL.cin!=null?'IN '+RPL.cin:'IN';$('rpout').textContent=RPL.cout!=null?'OUT '+RPL.cout:'OUT';$('rpslow').textContent=RPL.cslow?'½× SLOW':'1×';$('rpslow').classList.toggle('on',!!RPL.cslow);$('rpclip').classList.toggle('on',!!RPL.clip);
 const S=$('rpscrub'),n=rpN();S.querySelectorAll('u').forEach(u=>u.remove());if(RPL.cin!=null||RPL.cout!=null){const a=RPL.cin||0,b=RPL.cout!=null?RPL.cout:n,u=document.createElement('u');u.style.cssText=`position:absolute;top:0;bottom:0;left:${a/n*100}%;width:${Math.max(0,(b-a)/n*100)}%;background:rgba(232,194,106,.28);pointer-events:none`;S.appendChild(u);}};}
function clipIn(){if(!RPL)return;RPL.cin=RPL.i;if(RPL.cout!=null&&RPL.cout<=RPL.cin)RPL.cout=null;rpBar();}
function clipOut(){if(!RPL)return;RPL.cout=RPL.i;if(RPL.cin!=null&&RPL.cin>=RPL.cout)RPL.cin=null;rpBar();}
function clipExport(){if(!RPL||RPL.clip)return false;const a=RPL.cin||0,b=RPL.cout!=null?RPL.cout:rpN();if(b<=a){setStatus('SET AN OUT POINT AFTER THE IN POINT');return false;}
 if(RPL.reel)rpReelStop(false);RPL.play=false;rpSeek(a);rpClipName='clip';RPL.clip={a,b,st:'pre',t:performance.now()+900,slow:!!RPL.cslow};if(RPL.clip.slow)SLOW.push([-1e9,1e12,.5]);rpRecStart();setStatus(`EXPORTING CLIP · PLIES ${a}–${b}${RPL.clip.slow?' · SLOW MOTION':''}`);rpBar();return true;}
function clipEnd(save){const C=RPL&&RPL.clip;if(!C)return;RPL.clip=null;SLOW=SLOW.filter(x=>x[0]>-1e8);rpRecStop(save);setTimeout(()=>{rpClipName=null;},100);rpBar();}
setInterval(()=>{const C=RPL&&RPL.clip;if(!C)return;const t=performance.now();if(t<C.t||busy||cineShot)return;
 if(RPL.i<C.b){if(!rpStep()){clipEnd(true);return;}C.t=t+(C.slow?1900:1100);}else if(C.st!=='tail'){C.st='tail';C.t=t+1200;}else clipEnd(true);},120);
{const _x=rpExit;rpExit=function(){if(RPL&&RPL.clip)clipEnd(false);_x();};}
addEventListener('keydown',e=>{if(!RPL||menuLive()||PH.on||e.target.tagName==='INPUT')return;if(e.key==='[')clipIn();else if(e.key===']')clipOut();});
// Photo mode 2: captions and frames, saved looks, self-timer
const PH_CAPS=[['none','None'],['headline','Headline'],['news','News ticker'],['polaroid','Polaroid'],['subtitle','Subtitle']];
Object.assign(PH,{caption:'',capStyle:'none',timer:0});
const PH_LOOK=['filter','frame','expo','con','sat','vig','grain','ca','dof','focus','aperture','blur','fov','capStyle'];
function phLooks(){try{const a=JSON.parse(localStorage.getItem('usir.phlooks'));return Array.isArray(a)?a:[null,null,null];}catch(e){return [null,null,null];}}
function phSave(i){const a=phLooks();a[i]=Object.fromEntries(PH_LOOK.map(k=>[k,PH[k]]));localStorage.setItem('usir.phlooks',JSON.stringify(a));renderPhoto();}
function phLoad(i){const L=phLooks()[i];if(!L)return false;Object.assign(PH,L);renderPhoto();phSync();return true;}
{const _rp=renderPhoto;renderPhoto=function(){_rp();const P=$('photo'),go=P.querySelector('.go');const L=phLooks();
 const h=document.createElement('div');h.id='ph2';h.innerHTML=`<h3>CAPTION</h3><div class="pr" style="grid-template-columns:1fr"><input id="phcap" maxlength="80" placeholder="Write a caption…" value="${escH(PH.caption)}" style="background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.2);color:#eee;padding:.5vh;font:inherit"></div>
 <div class="chips" data-c2="capStyle">${PH_CAPS.map(([v,n])=>`<button data-v="${v}" class="${PH.capStyle===v?'on':''}">${n}</button>`).join('')}</div>
 <h3>SAVED LOOKS</h3><div class="chips" id="phlooks">${[0,1,2].map(i=>`<button data-load="${i}" class="${L[i]?'':'xdim'}">Look ${i+1}${L[i]?'':' · empty'}</button><button data-save="${i}">Save ${i+1}</button>`).join('')}</div>
 <h3>SELF-TIMER</h3><div class="chips" data-c2="timer">${[[0,'Off'],[3,'3 s'],[10,'10 s']].map(([v,n])=>`<button data-v="${v}" class="${PH.timer==v?'on':''}">${n}</button>`).join('')}</div>`;
 P.insertBefore(h,go);
 $('phcap').oninput=e=>{PH.caption=e.target.value;};$('phcap').onkeydown=e=>e.stopPropagation();
 h.querySelectorAll('[data-c2]').forEach(c=>c.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const k=c.dataset.c2;PH[k]=k==='timer'?+b.dataset.v:b.dataset.v;c.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));});
 $('phlooks').onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.save!=null)phSave(+b.dataset.save);else if(!phLoad(+b.dataset.load))$('phmsg').textContent='That slot is empty. Save a look first.';};
 $('phshot').onclick=e=>{e.stopPropagation();phTimed();};};}
function phTimed(){if(!PH.timer)return photoShot();let n=PH.timer;const m=$('phmsg');const tick=()=>{if(!PH.on)return;if(n<=0){photoShot();return;}m.textContent=`Capturing in ${n}…`;n--;setTimeout(tick,1000);};tick();return null;}
function phDeco(c){const st=PH.capStyle,t=(PH.caption||'').trim();if(st==='none'||!t&&st!=='polaroid')return c;const W=c.width,H=c.height,u=Math.max(10,H/40);
 if(st==='polaroid'){const b=Math.round(W*.05),bb=Math.round(H*.22),o=document.createElement('canvas');o.width=W+b*2;o.height=H+b+bb;const g=o.getContext('2d');g.fillStyle='#f4f1e8';g.fillRect(0,0,o.width,o.height);g.drawImage(c,b,b);
  if(t){g.fillStyle='#2a2620';g.font=`italic ${Math.round(bb*.28)}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,o.width/2,H+b+bb/2,o.width-b*2);}return o;}
 const g=c.getContext('2d');g.save();
 if(st==='headline'){const h=u*4.2;const gr=g.createLinearGradient(0,0,0,h*1.6);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,h*1.6);g.fillStyle='#fff';g.font=`900 ${Math.round(u*2.6)}px Impact,"Arial Black",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t.toUpperCase(),W/2,h*.7,W*.92);}
 else if(st==='news'){const h=u*2.6,y=H-h-u*1.2;g.fillStyle='#b8121b';g.fillRect(0,y,u*9,h);g.fillStyle='rgba(10,12,16,.88)';g.fillRect(u*9,y,W-u*9,h);g.fillStyle='#fff';g.textBaseline='middle';g.font=`800 ${Math.round(u*1.2)}px sans-serif`;g.textAlign='center';g.fillText('BREAKING',u*4.5,y+h/2);g.textAlign='left';g.font=`600 ${Math.round(u*1.25)}px sans-serif`;g.fillText(t,u*10,y+h/2,W-u*11);}
 else if(st==='subtitle'){g.font=`600 ${Math.round(u*1.5)}px sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=u*.35;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(t,W/2,H-u*2.4,W*.9);g.fillStyle='#ffe9a8';g.fillText(t,W/2,H-u*2.4,W*.9);}
 g.restore();return c;}
Object.assign(window.__dbg,{dcut:{mstate:()=>({st:MSM.st,log:[...MSM.log]}),clip:()=>RPL&&{cin:RPL.cin,cout:RPL.cout,slow:!!RPL.cslow,busy:!!RPL.clip,i:RPL.i,n:rpN()},clipIn,clipOut,clipExport,capcam:()=>window.__capcam,phSave,phLoad,phDeco}});

// ---------- 10.8 · showcase camera: slow orbit around each piece type of both armies ----------
let SHOWC=null;const SHOW_FN={us:'United States',ir:'Iran',ru:'Russia',cn:'China',il:'Israel',uk:'United Kingdom',kp:'North Korea',fr:'France',tr:'Turkey',in:'India',sa:'Saudi Arabia',br:'Brazil'};function scCmd(v){try{if(CMD&&CMD.group)CMD.group.visible=v;}catch(e){}}const SHOW_ORD='kqrbnp',SHOW_NM={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Soldier'};
function showList(){const L=[];for(const side of ['w','b'])for(const t of SHOW_ORD){const q=dyn.children.find(o=>o.userData&&o.userData.type===t&&(side==='w'?o.position.z>0:o.position.z<=0));if(q)L.push(q);}return L.length?L:dyn.children.filter(o=>o.userData&&o.userData.type);}
function showLabel(p){const u=p.userData;const n=SHOW_FN[u.fac]||String(u.fac||'').toUpperCase();wxToast((I18N.t('Showcase')+' · '+I18N.t(n)+' · '+I18N.t(SHOW_NM[u.type]||u.type)+' · '+I18N.t('Z to exit')).toUpperCase());}
function scStart(){const L=showList();if(!L.length)return false;SHOWC={L,i:0,t:0,a:.6,save:{p:camera.position.clone(),t:controls.target.clone(),ar:controls.autoRotate}};controls.autoRotate=false;document.body.classList.add('showcase');scCmd(false);showLabel(L[0]);return true;}
function scStop(){if(!SHOWC)return;scHide(null);const s=SHOWC.save;SHOWC=null;camera.position.copy(s.p);controls.target.copy(s.t);controls.autoRotate=s.ar;document.body.classList.remove('showcase');scCmd(true);controls.update();}
const _sc=new THREE.Vector3();let SC_HID=[];function scHide(p){for(const o of SC_HID)o.visible=true;SC_HID=[];if(!p)return;for(const o of dyn.children)if(o!==p&&o.visible&&o.userData&&o.userData.type&&Math.hypot(o.position.x-p.position.x,o.position.z-p.position.z)<3.0){o.visible=false;SC_HID.push(o);}}
{const st=document.createElement('style');st.textContent='body.showcase>*:not(canvas):not(#wxtoast){opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:opacity .4s}body.showcase #wxtoast{visibility:visible!important;opacity:1!important;white-space:nowrap;max-width:none!important}';document.head.appendChild(st);}
function showCam(dt){const S=SHOWC;S.t+=dt;S.a+=dt*.42;let p=S.L[S.i];if(!p||!p.parent||S.t>8){S.L=showList();S.i=(S.i+(S.t>8?1:0))%Math.max(1,S.L.length);S.t=0;p=S.L[S.i];if(!p){scStop();return;}showLabel(p);}
 if(S.cur!==p){scHide(p);S.cur=p;}
 const sc=p.userData.sc||1,r=2.0*sc+.3,c=_sc.copy(p.position);c.y+=.5*sc;const k=Math.min(1,S.t*1.5);
 const P=new THREE.Vector3(c.x+Math.sin(S.a)*r,c.y+.85+.15*Math.sin(S.a*.7),c.z+Math.cos(S.a)*r);
 if(k<1){camera.position.lerp(P,k*.25);controls.target.lerp(c,k*.25);}else{camera.position.copy(P);controls.target.copy(c);}camera.lookAt(controls.target);}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;if(e.key==='z'||e.key==='Z'){if(menuLive&&menuLive())return;if(SHOWC)scStop();else scStart();}else if(e.key==='Escape'&&SHOWC){scStop();}});
window.__dbg=window.__dbg||{};Object.assign(window.__dbg,{showcase:on=>on===false?scStop():scStart(),showNext:()=>{if(SHOWC){SHOWC.t=9;}}});

{let si=+(localStorage.getItem('usir.showi')||0)||0;const FKS=['us','ir','ru','cn','il','uk','kp','fr','tr','in','sa','br'];bind('mshow',()=>{try{if(document.body.classList.contains('inworld'))WORLD.close();}catch(e){}try{if(HQ.on)hqClose();}catch(e){}window.__skipR=false;const a=FKS[si%12],b=FKS[(si+1+Math.floor(si/12))%12===si%12?(si+2)%12:(si+1+Math.floor(si/12))%12];si=(si+1)%144;localStorage.setItem('usir.showi',si);newGame('w',null,a,b);hideMenu();setTimeout(()=>{homeCam&&homeCam();scStart();},900);});}

// ---------- 10.11 "Drama": cinematic capture and check moments (grade-shader punch, letterbox, kill card, CHECK stamp, heartbeat) ----------
OPT.push(['GRAPHICS','drama','Dramatic moments',[['full','Full'],['calm','Calm'],['off','Off']],'Cinematic captures and checks: letterbox bars, colour punch, a kill card for every capture, a CHECK stamp and a heartbeat while your king is in danger. Calm keeps the cards and sound with no flashes or colour pulses.']);if(SET.drama===undefined)SET.drama='full';
const DRM={fl:0,ab:0,dram:0,lb:0,lbT:0,lbUntil:0,vred:0,chk:false,chkT0:0,beat:0,n:{hit:0,check:0,mate:0,card:0},last:null,end:0};window.__drama=DRM;
const drOn=()=>SET.drama!=='off'&&!menuLive()&&!(RPL&&RPL.clip&&RPL.clip.fast);
const drFx=()=>drOn()&&SET.drama!=='calm'&&!document.body.classList.contains('rmo');
{const st=document.createElement('style');st.textContent=`
body.ff3 #help{opacity:0}#drama{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}
#drama .kc{position:absolute;left:2.6vh;bottom:13.5vh;display:flex;align-items:center;gap:1.6vh;padding:1vh 2.6vh 1vh 1.6vh;background:linear-gradient(90deg,rgba(12,10,8,.86),rgba(12,10,8,.78) 70%,rgba(12,10,8,0));border-left:.35vh solid var(--dk,#e05a3a);color:#f3e6cc;font-family:'Oswald',sans-serif;letter-spacing:.18em;white-space:nowrap;opacity:0;transition:opacity .25s,transform .35s cubic-bezier(.2,1.4,.4,1)}
#drama .kc.on{opacity:1;transform:none}#drama .kc:not(.on){transform:translateX(-3vh)}
#drama .kc .g{font-size:5.2vh;line-height:1;color:var(--dk,#e05a3a);text-shadow:0 0 1.6vh rgba(224,90,58,.55)}
#drama .kc .t{display:flex;flex-direction:column;gap:.3vh}#drama .kc b{font-size:3.1vh;font-weight:600}#drama .kc small{font-family:'Barlow Condensed',sans-serif;font-size:1.75vh;opacity:.75;letter-spacing:.24em}
#drama .kc i{font-style:normal;font-size:2.4vh;color:#ffcf6a;margin-left:1vh;font-weight:600}
#drama .st{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(1.9);text-align:center;opacity:0;font-family:'Oswald',sans-serif;font-weight:600;color:#fff;letter-spacing:.42em;padding-left:.42em}
#drama .st b{display:block;font-size:12vh;line-height:1;color:#ff3b2f;text-shadow:0 0 3vh rgba(255,40,30,.6),.4vh 0 0 rgba(0,220,255,.35),-.4vh 0 0 rgba(255,0,80,.4);-webkit-text-stroke:.16vh rgba(0,0,0,.6)}
#drama .st small{display:block;margin-top:1.2vh;font-family:'Barlow Condensed',sans-serif;font-size:2.3vh;letter-spacing:.5em;color:#f6e3c4;text-shadow:0 .2vh .8vh #000}
#drama .st.mate b{color:#ffd36a;text-shadow:0 0 3.5vh rgba(255,180,60,.7),.4vh 0 0 rgba(0,220,255,.3),-.4vh 0 0 rgba(255,0,80,.35)}
#drama .st.on{animation:drStamp 2.8s cubic-bezier(.2,.9,.2,1) forwards}
#drama .st::before{content:'';position:absolute;left:-14%;right:-14%;top:-22%;bottom:-30%;z-index:-1;background:radial-gradient(ellipse at center,rgba(8,4,4,.72) 0%,rgba(8,4,4,.5) 45%,rgba(8,4,4,0) 72%);pointer-events:none}
#drama .st{isolation:isolate}#drama .st.mate.on{animation-duration:3.4s}
@keyframes drStamp{0%{opacity:0;transform:translate(-50%,-50%) scale(1.9)}9%{opacity:1;transform:translate(-50%,-50%) scale(.94)}14%{transform:translate(-50%,-50%) scale(1.03)}20%{transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.08)}}
body.rmo #drama .st.on{animation:drFade 2.8s linear forwards}@keyframes drFade{0%,100%{opacity:0;transform:translate(-50%,-50%) scale(1)}12%,80%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
#drama .ed{position:absolute;inset:0;box-shadow:inset 0 0 18vh 4vh rgba(150,0,0,.0);transition:box-shadow .4s}`;document.head.appendChild(st);
 const d=document.createElement('div');d.id='drama';d.innerHTML='<div class="st" id="drst"><b></b><small></small></div><div class="kc" id="drkc"><span class="g"></span><span class="t"><b></b><small></small></span><i></i></div>';document.body.appendChild(d);}
const DRC={p:'#cfc4ae',n:'#e0903a',b:'#e0903a',r:'#e05a3a',q:'#ff3b5c',k:'#ffd36a'};let drKT=null,drST=null;
function drCard(type,killer,victim){if(!drOn()||!BNM[type])return;const c=$('drkc');DRM.n.card++;
 c.style.setProperty('--dk',DRC[type]);c.querySelector('.g').textContent=GLY[type];c.querySelector('b').textContent=BNM[type]+' DOWN';
 c.querySelector('small').textContent=`${killer||'?'}  ▸  ${victim||'?'}`;c.querySelector('i').textContent='+'+BVAL[type];
 c.classList.add('on');clearTimeout(drKT);drKT=setTimeout(()=>c.classList.remove('on'),2300);}
function drStamp(big,sub,mate){if(!drOn())return;const s=$('drst');s.querySelector('b').textContent=big;s.querySelector('small').textContent=sub||'';
 s.classList.remove('on','mate');void s.offsetWidth;s.classList.toggle('mate',!!mate);s.classList.add('on');clearTimeout(drST);drST=setTimeout(()=>s.classList.remove('on'),mate?3500:2900);
 setTimeout(()=>{aud(A=>A.S.stamp&&A.S.stamp());window.drBuzz?.(mate?[60,40,140]:[35]);},mate?140:110);}// sound and buzz land on the visual slam (9% of the animation)
function drLetter(until){if(!drFx())return;DRM.lbT=.11;DRM.lbUntil=Math.max(DRM.lbUntil,until);}

// ---------- 10.12 sound & feel: nation colour in the score, ambience per board, haptics ----------
OPT.push(['AUDIO','amb','Ambience',[[true,'On'],[false,'Off']],'A quiet procedural soundscape for each board: desert wind, jungle rain, the sea under the carrier, the forge rumble, city shelling far away. Off keeps only music and effects.']);
OPT.push(['AUDIO','natmus','Nation colour',[[true,'On'],[false,'Off']],'Adds the opponent nation\'s own scale, instrument and drum to the score, so a match against Iran sounds different from one against China.']);
OPT.push(['AUDIO','vduck','Voice ducking',[[true,'On'],[false,'Off']],'Lowers the music while a commander, coach or narrator is speaking, so every line is easy to follow.']);if(SET.vduck===undefined)SET.vduck=true;
OPT.push(['AUDIO','haptic','Vibration',[[true,'On'],[false,'Off']],'On phones and gamepads that support it, captures, checks and the final stamp give a short buzz timed to the hit.']);
if(SET.amb===undefined)SET.amb=true;if(SET.natmus===undefined)SET.natmus=true;if(SET.haptic===undefined)SET.haptic=true;
window.drBuzz=p=>{if(SET.haptic===false||menuLive())return;try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
setInterval(()=>{try{const m=menuLive()||!started;const opp=MODE==='duel'?fac[you==='w'?'b':'w']:(fac.b||null);
 aud(A=>{A.music.nation&&A.music.nation(SET.natmus===false||m?null:opp);A.ambient&&A.ambient.set(SET.amb===false||m||!TH?null:TH.id);});}catch(e){}},700);
Object.assign(window.__dbg=window.__dbg||{},{snd:()=>AUD?{nat:AUD.music.nat,amb:AUD.ambient.info(),stats:{...AUD.stats}}:null});
// per-frame: ease the grade uniforms toward their targets (wall clock, so slow motion never stalls the fade)
{let t0=performance.now();const cr=composer.render.bind(composer);composer.render=function(...a){const t=performance.now(),dt=Math.min(.1,(t-t0)/1000);t0=t;const U=grade.uniforms;
 if(!drFx()||!started){DRM.fl=DRM.ab=DRM.dram=0;DRM.lbT=0;if(!drOn()||!started)DRM.chk=false;}
 if(now>DRM.lbUntil)DRM.lbT=0;DRM.lb+=(DRM.lbT-DRM.lb)*Math.min(1,dt*7);
 let vr=0;if(DRM.chk&&!over){const ph=((t-DRM.chkT0)/1000)%1.05;vr=.34+.38*Math.exp(-ph*9)+.22*Math.exp(-Math.max(0,ph-.22)*9)*(ph>.22?1:0);if(ph<DRM.beat){aud(A=>A.S.heart&&A.S.heart(.55));window.drBuzz?.([18,90,12]);}DRM.beat=ph;}
 DRM.vred+=((drFx()?vr:0)-DRM.vred)*Math.min(1,dt*10);
 U.fl.value=DRM.fl;U.ab.value=DRM.ab+(DRM.chk&&drFx()?.12:0);U.dram.value=DRM.dram;U.vred.value=DRM.vred;U.lb.value=DRM.lb;
 const k=Math.exp(-dt*5.5);DRM.fl*=Math.exp(-dt*11);DRM.ab*=k;DRM.dram*=Math.exp(-dt*2.2);
 const r=cr(...a);return r;};}
// impact: every piece that is destroyed in a match (captures, the mated king) gets the punch
function drHit(p){try{if(started&&!menuLive()&&p&&p.userData){const u=p.userData,v=BVAL[u.type]||(u.type==='k'?12:1);DRM.n.hit++;
  if(drFx()){DRM.fl=Math.max(DRM.fl,v>=5?.38:v>=3?.26:.14);DRM.ab=Math.max(DRM.ab,v>=5?1.1:v>=3?.8:.4);DRM.dram=Math.max(DRM.dram,v>=9?1:v>=5?.85:v>=3?.6:.3);juShake(v>=5?.55:v>=3?.35:.15);}
  if(drOn()){aud(A=>A.S.impact&&A.S.impact(v>=5?1:0));window.drBuzz?.(v>=9?[50,30,90]:v>=5?[40]:v>=3?[24]:[12]);}
  const L=DRM.last;if(u.type!=='k'&&L&&L.cap&&now-L.t<4){drCard(u.type,L.nm||FN[L.fac]||'',FF3&&/^s\d/.test(u.side||'')?FF3NAMES[+u.side.slice(1)]:FN[u.fac]||'');L.cap=false;}}}catch(e){console.warn(e);}}
{const _ex=explode;explode=function(p){const r=_ex.apply(this,arguments);drHit(p);return r;};const _ko=knockOff;knockOff=function(p){drHit(p);return _ko.apply(this,arguments);};}
{const _am=animMove;animMove=function(mv){const e=_am.apply(this,arguments);DRM.end=e;return e;};}
{const _ap=applyMove;applyMove=function(o,byPlayer){const r=_ap(o,byPlayer);try{if(r!==false&&lastMv&&MODE==='duel'){const mv=lastMv,mate=G.isCheckmate(),chk=G.inCheck()&&!mate,end=DRM.end||now+1;
  DRM.chk=false;DRM.last={t:now,fac:fac[mv.color],cap:!!mv.captured};
  if(mv.captured&&drOn()){DRM.n.capture=(DRM.n.capture||0)+1;if(BVAL[mv.captured]>=3||mate)drLetter(end+.9);
   // fallback card in case the capture had no explosion (fast replay, skipped animation)
   at(end+.05,0,()=>{},()=>{if(DRM.last&&DRM.last.cap){drCard(mv.captured,FN[fac[mv.color]],FN[fac[mv.color==='w'?'b':'w']]);DRM.last.cap=false;}});}
  if(chk&&drOn()){const side=G.turn();at(end-.05,0,()=>{},()=>{if(over||!G.inCheck()||G.turn()!==side)return;DRM.n.check++;DRM.chk=true;DRM.chkT0=performance.now();DRM.beat=0;
   if(drFx()){DRM.ab=Math.max(DRM.ab,.9);DRM.dram=Math.max(DRM.dram,.5);DRM.fl=Math.max(DRM.fl,.12);juShake(.3);}
   drStamp('CHECK',side===you&&MODE==='duel'&&!NET?'YOUR KING IS UNDER FIRE':(FN[fac[side]]||'')+' KING UNDER FIRE');});}}}catch(e){console.warn(e);}return r;};}
{const _fi=finale;finale=function(mv){const r=_fi.apply(this,arguments);try{DRM.chk=false;if(drOn()){DRM.n.mate++;const S=now+1.5;drLetter(S+3.4);
  drMate(S);}}catch(e){console.warn(e);}updHUD();return r;};}
// 4-player (2v2 / Four Fronts): same capture letterbox, check stamp and mate stamp
{const _a4=anim4;anim4=function(){const e=_a4.apply(this,arguments);DRM.end=e;return e;};
 const _p4=apply4;apply4=function(m,byPlayer){const t=m&255,cap=B4[t],s0=turn4,ct=cap?F4.T[F4.typeOf(cap)]:null;DRM.end=0;const r=_p4.apply(this,arguments);try{if(r!==false&&drOn()){
  DRM.chk=false;DRM.last={t:now,fac:fac4[s0],cap:!!cap};const end=DRM.end||now+1;
  if(cap){DRM.n.capture=(DRM.n.capture||0)+1;if((BVAL[ct]||0)>=3)drLetter(end+.9);}
  if(!over){const hit=[];for(let k=1;k<4;k++){const q=(s0+k)%4;if(F4.TEAM[q]!==F4.TEAM[s0]&&F4.kingSq(B4,q)>=0&&F4.inCheck(B4,q))hit.push(q);}
   if(hit.length)at(end-.05,0,()=>{},()=>{if(over)return;const q=hit.find(x=>F4.inCheck(B4,x));if(q===undefined)return;const me=hum4(q)&&NET!=='hot4';DRM.n.check++;DRM.chk=me;DRM.chkT0=performance.now();DRM.beat=0;
    if(drFx()){DRM.ab=Math.max(DRM.ab,.9);DRM.dram=Math.max(DRM.dram,.5);DRM.fl=Math.max(DRM.fl,.12);juShake(.3);}
    drStamp('CHECK',me?'YOUR KING IS UNDER FIRE':(FN[fac4[q]]||'')+' KING UNDER FIRE');});}}}catch(e){console.warn(e);}return r;};
 const _f4=finale4;finale4=function(){const r=_f4.apply(this,arguments);try{DRM.chk=false;if(drOn()){DRM.n.mate++;const S=now+1.5;drLetter(S+3.4);
  drMate(S);}}catch(e){console.warn(e);}try{updHUD();}catch(e){}return r;};}
// Four Fronts 3D (free-for-all on the 3D board): capture letterbox, CHECK stamp and a final stamp when the war ends
{const _fm=ff3Move;ff3Move=function(f,t){const F=FF3,cap=F&&F.S.b[t],s0=F&&F.S.turn;DRM.end=0;const r=_fm.apply(this,arguments);try{if(r&&F&&drOn()){const S=F.S,end=DRM.end||now+.8;
  DRM.last={t:now,fac:fac4[s0],cap:!!cap,nm:FF3NAMES[s0]};if(cap){DRM.n.capture=(DRM.n.capture||0)+1;if((BVAL[F4.T[F4.typeOf(cap)]]||0)>=3)drLetter(end+.9);}
  if(S.over){DRM.n.mate++;drLetter(end+3.6);{let dn=0;const go=()=>{if(dn++||!drOn())return;drStamp('CEASEFIRE',String(F.api.win()||'').toUpperCase(),true);if(drFx()){DRM.dram=1;DRM.ab=1.2;DRM.fl=.45;}};at(end+.2,0,()=>{},go);setTimeout(go,1800);}}
  else{const q=[0,1,2,3].find(x=>x!==s0&&S.alive[x]&&F.api.F.inCheck(S,x));if(q!==undefined)at(end-.05,0,()=>{},()=>{if(FF3!==F||!S.alive[q])return;DRM.n.check++;
   if(drFx()){DRM.ab=Math.max(DRM.ab,.9);DRM.dram=Math.max(DRM.dram,.5);DRM.fl=Math.max(DRM.fl,.12);juShake(.3);}
   drStamp('CHECK',F.seats[q]==='human'?'YOUR KING IS UNDER FIRE':FF3NAMES[q].toUpperCase()+' KING UNDER FIRE');});}}}catch(e){console.warn(e);}return r;};}
{const _eg=endGame;endGame=function(...a){DRM.chk=false;return _eg.apply(this,a);};}
window.__dbg=window.__dbg||{};Object.assign(window.__dbg,{drStamp:(a,b,m)=>drStamp(a,b,m),drOn:()=>[drOn(),drFx(),menuLive()],drama:()=>({...DRM.n,chk:DRM.chk,lb:+DRM.lb.toFixed(3),vred:+DRM.vred.toFixed(3),set:SET.drama,card:$('drkc').classList.contains('on'),stamp:$('drst').classList.contains('on')?$('drst').textContent:''})});

// ---------- 10.13 Cinema: comms portraits with lip-sync, menu transitions, match intro, end-card highlights ----------
if(SET.intro===undefined)SET.intro=true;if(SET.comms===undefined)SET.comms=true;
OPT.push(['GAMEPLAY','intro','Match intro',[[true,'On'],[false,'Off']],'A short cinematic flythrough of the board before each match. Click or press any key to skip.']);
OPT.push(['GAMEPLAY','comms','Commander comms',[[true,'On'],[false,'Off']],'An animated portrait of the speaking commander, lip-synced to the voice line.']);
{const st=document.createElement('style');st.textContent=`
#comms{font-family:var(--fu);position:fixed;left:1.6vw;bottom:16vh;display:flex;align-items:center;gap:1.2vh;padding:.8vh 1.8vh .8vh .8vh;background:linear-gradient(90deg,rgba(8,10,13,.88),rgba(8,10,13,.45));border:1px solid rgba(232,198,106,.3);border-left:3px solid var(--fc,#e8c66a);opacity:0;transform:translateX(-3vh);transition:opacity .28s,transform .35s cubic-bezier(.2,.8,.2,1);pointer-events:none;z-index:45;font-family:inherit}
#comms.on{opacity:1;transform:none}
#comms .pv{position:relative;width:12vh;height:12vh;overflow:hidden;background:radial-gradient(circle at 50% 40%,#2c333a,#07090b);box-shadow:inset 0 0 2vh #000}
#comms .pv img{position:absolute;inset:0;width:100%;height:100%;visibility:hidden;image-rendering:auto}#comms .pv img.s{visibility:visible}
html[lang=de] #hgrid::before{content:"KOMMANDO"!important}#comms .pv::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px);mix-blend-mode:multiply}
#comms .pv::before{content:'';position:absolute;left:0;right:0;height:30%;top:-30%;background:linear-gradient(transparent,rgba(160,220,255,.12),transparent);animation:cmscan 2.6s linear infinite;z-index:1}
@keyframes cmscan{to{top:100%}}
#comms .tx small{display:block;font-size:1.2vh;letter-spacing:.25em;color:#e8c66a;opacity:.8}#comms .tx b{display:block;font-size:2vh;letter-spacing:.08em;color:#fff;margin:.3vh 0 .6vh}
#comms .vu{display:flex;gap:2px;align-items:flex-end;height:2vh}#comms .vu i{width:4px;background:var(--fc,#e8c66a);height:15%;transition:height .06s}
body.rmo #comms .pv::before{display:none}
.mpane.mtx{animation:mtxIn .46s cubic-bezier(.2,.8,.2,1) both}
@keyframes mtxIn{from{opacity:0;transform:translateX(calc(var(--d,1)*4vh)) scale(.985);filter:blur(7px);clip-path:inset(0 calc(50% - var(--d,1)*50%) 0 calc(50% + var(--d,1)*-50% + 8%))}to{opacity:1;transform:none;filter:none;clip-path:inset(0)}}
.mpane.mtx .mtxi{animation:mtxI .42s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i)*26ms + 80ms)}
@keyframes mtxI{from{opacity:0;transform:translateY(1.4vh)}to{opacity:1;transform:none}}
#mwipe{position:fixed;top:0;bottom:0;left:-40vw;width:40vw;background:linear-gradient(100deg,transparent 20%,rgba(232,198,106,.14) 48%,rgba(255,240,200,.28) 50%,rgba(232,198,106,.14) 52%,transparent 80%);pointer-events:none;z-index:9998;opacity:0}
#mwipe.go{animation:mwipe .62s cubic-bezier(.4,0,.2,1)}
@keyframes mwipe{0%{opacity:1;transform:translateX(0)}100%{opacity:1;transform:translateX(180vw)}}
.mtxshow{animation:mtxShow .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes mtxShow{from{opacity:0;filter:blur(10px);transform:scale(1.04)}to{opacity:1;filter:none;transform:none}}
body.rmo .mpane.mtx,body.rmo .mpane.mtx .mtxi,body.rmo .mtxshow{animation:none}body.rmo #mwipe{display:none}
#intro{font-family:var(--fu);position:fixed;inset:0;pointer-events:none;z-index:46;opacity:0;transition:opacity .4s}#intro.on{opacity:1}
#intro .lb{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .7s cubic-bezier(.2,.8,.2,1)}#intro .lb.t{top:0;transform:translateY(-100%)}#intro .lb.b{bottom:0;transform:translateY(100%)}
#intro.on .lb{transform:none}
#intro .ti{position:absolute;left:6vw;bottom:17vh;color:#fff;text-shadow:0 .3vh 1.5vh #000}
#intro .ti small{display:block;font-size:1.4vh;letter-spacing:.45em;color:#e8c66a;opacity:0;transform:translateX(-2vh);transition:all .6s .5s}
#intro .ti b{display:block;font-size:6vh;letter-spacing:.12em;font-weight:800;opacity:0;transform:translateX(-3vh);transition:all .7s .7s;clip-path:inset(0 100% 0 0)}
#intro .ti span{display:block;font-size:2vh;letter-spacing:.2em;margin-top:.6vh;opacity:0;transition:opacity .6s 1.2s}
#intro .ti i{display:block;height:2px;width:0;background:linear-gradient(90deg,#e8c66a,transparent);margin:1vh 0;transition:width 1s .9s}
#intro.on .ti small,#intro.on .ti b,#intro.on .ti span{opacity:1;transform:none;clip-path:inset(0)}#intro.on .ti i{width:38vw}
#intro .sk{position:absolute;right:3vw;bottom:3.5vh;font-size:1.3vh;letter-spacing:.3em;color:#aaa}
#intro.out .ti{opacity:0;transition:opacity .4s}
#endhl{border-color:#e8c66a;color:#e8c66a}`;document.head.appendChild(st);}
// --- comms portrait ---
const CMP={el:null,f:null,imgs:[],until:0,lv:0,blinkAt:0,blinkT:0,cur:-1,raf:0};
function cpEl(){if(CMP.el)return CMP.el;const e=document.createElement('div');e.id='comms';e.innerHTML='<div class="pv"></div><div class="tx"><small>SECURE CHANNEL</small><b></b><div class="vu">'+'<i></i>'.repeat(9)+'</div></div>';document.body.appendChild(e);return CMP.el=e;}
function cpFrames(f){try{return portraitFrames(f,160);}catch(e){return null;}}
function cpBlocked(){return !!document.querySelector('.lv.on,#coopov,#techov')||(()=>{const t=document.getElementById('theatre');return !!t&&getComputedStyle(t).display!=='none'&&t.offsetParent!==null;})();}
function cpShow(f,txt){if(SET.comms===false||!FACS[f]||menuLive()||cpBlocked())return;const e=cpEl(),fr=cpFrames(f);if(!fr)return;
 if(CMP.f!==f){const pv=e.querySelector('.pv');pv.innerHTML='';CMP.imgs=fr.map(u=>{const i=new Image();i.src=u;pv.appendChild(i);return i;});CMP.f=f;CMP.cur=-1;
  e.querySelector('b').textContent=(FACS[f].name||'').toUpperCase();e.querySelector('small').textContent='SECURE CHANNEL · '+(FN[f]||f).toUpperCase();const rc=(FACS[f].rib||[])[0];e.style.setProperty('--fc',rc!=null?'#'+(rc>>>0).toString(16).padStart(6,'0'):'#e8c66a');}
 CMP.until=performance.now()+Math.min(7000,2200+(txt||'').length*60);CMP.talkEnd=performance.now()+Math.min(6000,900+(txt||'').length*55);e.classList.add('on');if(!CMP.raf)CMP.raf=requestAnimationFrame(cpTick);}
function cpTick(){const t=performance.now();CMP.raf=0;const e=CMP.el;if(!e)return;
 if(t>CMP.until||menuLive()){e.classList.remove('on');CMP.lv=0;return;}
 let L=null;try{L=AUD&&AUD.voice&&AUD.voice.level?AUD.voice.level(CMP.f):null;}catch(_){}
 let o;if(L)o=Math.min(1,L.open*1.4);else if(t<CMP.talkEnd){const s=t/1000;o=Math.max(0,.55*Math.sin(s*17)+.35*Math.sin(s*29+1)+.15)*(.6+.4*Math.sin(s*3.1));}else o=0;
 CMP.lv+=(o-CMP.lv)*(o>CMP.lv?.6:.35);
 if(t>CMP.blinkAt){CMP.blinkT=t;CMP.blinkAt=t+1800+Math.random()*3200;}
 let k=CMP.lv<.1?0:CMP.lv<.35?1:CMP.lv<.65?2:3;if(t-CMP.blinkT<130&&k===0)k=4;
 if(k!==CMP.cur&&CMP.imgs[k]){CMP.imgs.forEach((im,i)=>im.classList.toggle('s',i===k));CMP.cur=k;}
 const bars=e.querySelectorAll('.vu i');bars.forEach((b,i)=>{const w=Math.abs(Math.sin(t/90+i*1.7));b.style.height=(12+88*CMP.lv*w)+'%';});
 CMP.raf=requestAnimationFrame(cpTick);}
{const _ss=subSay;subSay=function(f,txt,...a){try{cpShow(f,txt);}catch(e){}return _ss.call(this,f,txt,...a);};}
// --- menu transitions ---
{const PO=[];const _sp=showPane;showPane=function(id,quiet,...a){const prev=PO[PO.length-1];const r=_sp.call(this,id,quiet,...a);try{const el=$(id);if(el&&!document.body.classList.contains('rmo')){const back=PO.includes(id);if(back)PO.splice(PO.indexOf(id));PO.push(id);
  const d=back||id==='mmain'?-1:1,EZ='cubic-bezier(.2,.8,.2,1)';el.getAnimations().forEach(a=>a.id==='mtx'&&a.cancel());
  const A=el.animate([{opacity:0,transform:`translateX(${d*4}vh) scale(.985)`,filter:'blur(7px)',clipPath:d>0?'inset(0 0 0 10%)':'inset(0 10% 0 0)'},{opacity:1,transform:'none',filter:'blur(0px)',clipPath:'inset(0 0 0 0)'}],{duration:460,easing:EZ});A.id='mtx';
  [...el.querySelectorAll('button,.mi,.srow,h2,h3,.card,li')].filter(c=>c.offsetParent).slice(0,18).forEach((c,k)=>{const B=c.animate([{opacity:0,transform:'translateY(1.4vh)'},{opacity:1,transform:'none'}],{duration:420,easing:EZ,delay:80+k*26,fill:'backwards'});B.id='mtx';});
  if(prev&&prev!==id){let w=$('mwipe');if(!w){w=document.createElement('div');w.id='mwipe';document.body.appendChild(w);}const W=w.animate([{opacity:1,transform:'translateX(0)'},{opacity:1,transform:'translateX(180vw)'}],{duration:620,easing:'cubic-bezier(.4,0,.2,1)'});W.id='mtx';}}}catch(e){console.warn('mtx',e)}return r;};
 const _sm=showMenu;showMenu=function(...a){const r=_sm.apply(this,a);try{const m=$('menu');if(m&&!document.body.classList.contains('rmo')){m.classList.remove('mtxshow');void m.offsetWidth;m.classList.add('mtxshow');setTimeout(()=>m.classList.remove('mtxshow'),700);}}catch(e){}return r;};}
// --- match intro flythrough ---
const INTP={desert:{a:-2.6,h:2.2,r:17,tw:.25},arctic:{a:1.1,h:10,r:19,tw:-.2},jungle:{a:-1.2,h:1.6,r:13,tw:.4},urban:{a:2.4,h:3,r:12,tw:-.35},carrier:{a:3.0,h:1.2,r:22,tw:.15},moon:{a:-.4,h:12,r:15,tw:.6},volcano:{a:-2.0,h:8,r:14,tw:-.5},nightops:{a:1.8,h:2.5,r:11,tw:.3},sakura:{a:-1.6,h:5,r:16,tw:.2},mars:{a:2.7,h:4,r:20,tw:-.3},cyber:{a:-3.0,h:14,r:9,tw:.8},classic:{a:.6,h:3.5,r:14,tw:.1},snowglobe:{a:-.9,h:9,r:12,tw:-.4},strait:{a:2.1,h:1.4,r:21,tw:.25},stratos:{a:-2.2,h:18,r:16,tw:.5},skyisland:{a:1.4,h:-1.5,r:18,tw:-.3}};
let INT=null;
function introEl(){let e=$('intro');if(!e){e=document.createElement('div');e.id='intro';e.innerHTML='<div class="lb t"></div><div class="lb b"></div><div class="ti"><small></small><b></b><i></i><span></span></div><div class="sk">CLICK TO SKIP</div>';document.body.appendChild(e);}return e;}
function introStart(force){if(!force&&(SET.intro===false||RPL||menuLive()||NET&&NET!=='hot'||(navigator.webdriver&&!window.__introTest)))return false;
 const P=INTP[TH.id]||{a:-2,h:4,r:16,tw:.2},to=camera.position.clone(),tt=controls.target.clone();
 const ha=Math.atan2(to.x-tt.x,to.z-tt.z),hr=Math.hypot(to.x-tt.x,to.z-tt.z),hh=to.y-tt.y;let a0=P.a;while(a0-ha>Math.PI)a0-=2*Math.PI;while(a0-ha<-Math.PI)a0+=2*Math.PI;if(Math.abs(a0-ha)<1)a0+=a0>ha?1.4:-1.4;
 INT={t0:performance.now(),dur:document.body.classList.contains('rmo')?1600:4800,P,to,tt,ha,hr,hh,a0};controls.enabled=false;
 const e=introEl();e.classList.remove('out');e.querySelector('small').textContent='OPERATION THEATRE';e.querySelector('b').textContent=(TH.name||'').toUpperCase();
 let sub='';try{sub=MODE==='duel'?`${FN[fac.w]} vs ${FN[fac.b]}`:(TH.desc||'');}catch(_){}e.querySelector('span').textContent=sub.toUpperCase();
 requestAnimationFrame(()=>e.classList.add('on'));try{UIS('whoosh');}catch(_){}return true;}
function introEnd(){if(!INT)return;camera.position.copy(INT.to);controls.target.copy(INT.tt);camera.lookAt(INT.tt);controls.enabled=true;try{controls.update();}catch(_){}INT=null;const e=$('intro');if(e){e.classList.add('out');e.classList.remove('on');}}
{const _b=begin;begin=function(...a){const r=_b.apply(this,a);try{introEnd();{let n=0;const go=()=>{try{if(menuLive()&&n++<40)return setTimeout(go,50);introStart();}catch(e){}};setTimeout(go,30);}}catch(e){console.error("p29",e)}return r;};
 const sk=()=>{if(INT&&performance.now()-INT.t0>250)introEnd();};addEventListener('pointerdown',sk,true);addEventListener('keydown',sk,true);
 const _r=composer.render;composer.render=function(...A){if(INT){if(menuLive())introEnd();else{const u=Math.min(1,(performance.now()-INT.t0)/INT.dur),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,{P,tt}=INT;
   const ang=INT.a0+(INT.ha-INT.a0)*e,rad=P.r+(INT.hr-P.r)*e,hy=P.h+(INT.hh-P.h)*e+Math.sin(u*Math.PI)*1.5;
   camera.position.set(tt.x+Math.sin(ang)*rad,tt.y+hy,tt.z+Math.cos(ang)*rad);const lt=tt.clone();lt.y+=(1-e)*.6;camera.lookAt(lt);camera.rotateZ(P.tw*(1-e)*.12);
   if(u>=1)introEnd();}}return _r.apply(this,A);};}
// --- end-card highlight reel ---
{const _rr=recordReplay;recordReplay=function(...a){const r=_rr.apply(this,a);try{let b=$('endhl');const ec=$('endclose');if(!b&&ec){b=document.createElement('button');b.className='b';b.id='endhl';b.textContent='▶ WATCH HIGHLIGHTS';ec.after(b);
   b.onclick=e=>{e.stopPropagation();try{UIS('click');}catch(_){}const id=b.dataset.id;if(id){hideEnd();rpStart(id,'reel');}};}
  if(b){const L=RP.list()[0],ok=L&&Date.now()-L.at<8000&&RP.highlights(L,5).length>0;b.style.display=ok?'':'none';b.dataset.id=ok?L.id:'';}}catch(e){}return r;};}
Object.assign(window.__dbg,{pane:id=>showPane(id),hideMenu:()=>hideMenu(),intro:f=>(window.__introTest=1,introEnd(),introStart(f)),introOn:()=>!!INT,comms:(f,t)=>cpShow(f||'us',t||'Hold the line. All units, advance on my mark.'),commsFr:()=>CMP.cur,endhl:()=>{const b=$('endhl');return b?{show:b.style.display!=='none',id:b.dataset.id}:null}});

// ---- 10.15: a position that is already drawn (or mated) ends at once ----
{const _ng=newGame;newGame=function(...a){const r=_ng.apply(this,a);try{const g=G;setTimeout(()=>{if(G!==g||over||!G||typeof G.isGameOver!=='function'||G.history().length)return;if(G.isCheckmate())endGame(G.turn()==='w'?'b':'w','CHECKMATE');else if(G.isStalemate())endGame(null,'STALEMATE');else if(G.isInsufficientMaterial())endGame(null,'INSUFFICIENT MATERIAL');},1800);}catch(e){}return r;};}

// ---- 10.15: an empty move list shows a styled placeholder instead of a bare dash ----
{const mv=document.getElementById('moves');if(mv){const f=()=>{const e=mv.textContent.trim()==='—'||!mv.textContent.trim();mv.classList.toggle('mvempty',e);if(e){let t='NO MOVES YET';try{t=I18N.t(t)||t;}catch(_){}if(mv.dataset.ph!==t)mv.dataset.ph=t;}};new MutationObserver(f).observe(mv,{childList:true,subtree:true,characterData:true});f();}}


// ---------- 10.16 · menu figure framed into the empty band under the menu panes instead of behind them ----------
{const MVO=()=>{try{if(!MC||!document.body.classList.contains('m4on')){if(camera.view&&camera.view.enabled&&camera.__mvo){camera.clearViewOffset();camera.__mvo=false;}return;}const w=innerWidth,h=innerHeight;if(w/h<1.2){if(camera.__mvo){camera.clearViewOffset();camera.__mvo=false;}return;}camera.setViewOffset(w,h,Math.round(w*.05),-Math.round(h*.35),w,h);camera.__mvo=true;}catch(e){}};
 const loop=()=>{MVO();requestAnimationFrame(loop);};requestAnimationFrame(loop);
 const _st=menuCamStop;menuCamStop=function(){_st.apply(this,arguments);try{if(camera.__mvo){camera.clearViewOffset();camera.__mvo=false;}}catch(e){}};}
// ---------- 10.21 "Stage" visual pass: lit table with falling-off surroundings, nation colour grade, impact hit-stop, move streaks ----------
{if(SET.stage===undefined)SET.stage='full';if(SET.ngrade===undefined)SET.ngrade=true;
 OPT.push(['GRAPHICS','stage','Stage lighting',[['full','Full'],['lite','Lite'],['off','Off']],'A warm lamp over the table lights the board while the surroundings fall into shadow. Full adds soft lamp shadows; Lite skips them for slower machines.']);
 OPT.push(['GRAPHICS','ngrade','Nation colour grade',[[true,'On'],[false,'Off']],'Tints shadows and highlights in your nation\'s colours, with a brief shift to the attacker on every capture.']);
 const ST=window.__stage={spot:null,n:{hs:0,streak:0,ring:0},tint:[0,0,0,0,0,0],pulse:0,pfac:null};
 const NG={us:[[-0.0165,-0.00275,0.033],[.05,.035,-.01]],ir:[[-0.0055,0.01925,0.00825],[.055,.03,-.02]],ru:[[-0.01375,-0.0055,0.033],[.04,.01,-.02]],cn:[[0.02475,-0.00275,-0.00275],[.05,.04,-.02]],il:[[-0.011,0.00275,0.033],[.03,.035,.02]],uk:[[-0.01375,-0.0055,0.0275],[.05,.01,-.005]],kp:[[0.022,-0.0055,0],[.03,.02,.0]],fr:[[-0.011,-0.0055,0.0275],[.04,.02,.0]],tr:[[0.022,-0.0055,-0.0055],[.045,.03,.0]],in:[[0,0.0165,0.0055],[.06,.035,-.02]],sa:[[-0.0055,0.022,0.00275],[.04,.04,-.01]],br:[[-0.00275,0.022,0],[.055,.05,-.02]]};
 const ngOf=f=>NG[f]||[[-.02,.0,.04],[.045,.03,-.01]];
 const sp=new THREE.SpotLight(0xffe2b0,0,0,.62,.6,0);sp.position.set(0,9.5,1.4);sp.target.position.set(0,0,0);scene.add(sp);scene.add(sp.target);sp.shadow.mapSize.set(1024,1024);sp.shadow.bias=-.0004;sp.shadow.radius=4;ST.spot=sp;
 const lvOn=()=>!menuLive()&&!window.__hqOn&&!!boardGrp&&boardGrp.visible&&!(typeof MC!=='undefined'&&MC);
 const v=new THREE.Vector3();let pc=[.5,.5],pr=[.4,.4],lvl0=0;
 // hit-stop: freeze the simulation for a beat on impact, then ease back to full speed
 const HS={t0:0,hold:0,ease:0};window.__hs=ms=>{if(!HS.t0)return 1;const e=ms-HS.t0;if(e<HS.hold)return .06;if(e<HS.hold+HS.ease){const u=(e-HS.hold)/HS.ease;return .06+.94*u*u;}HS.t0=0;return 1;};
 const hsOn=()=>!document.body.classList.contains('rmo')&&(window.__ts||1)<=1&&SET.speed!=='inst'&&!NET;
 ST.hitStop=(hold,ease)=>{if(!hsOn())return;HS.t0=performance.now();HS.hold=hold;HS.ease=ease;ST.n.hs++;};
 {const _jr=juRing;juRing=function(pos,big){try{ST.hitStop(big?130:80,big?380:240);const mv=typeof lastMv!=='undefined'?lastMv:null;ST.pfac=MODE==='duel'&&mv?fac[mv.color]:null;ST.pulse=1;}catch(e){}return _jr.apply(this,arguments);};}
 // ground streak along each move and a small landing ring
 const SG=new THREE.PlaneGeometry(1,1);SG.rotateX(-Math.PI/2);const RG=new THREE.RingGeometry(.3,.42,32);RG.rotateX(-Math.PI/2);
 const fx=(geo,col)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));m.renderOrder=25;m.visible=false;scene.add(m);return m;};
 const POOL=[];const get=(g,c)=>{let m=POOL.find(o=>!o.visible&&o.geometry===g);if(!m){m=fx(g,c);POOL.push(m);}m.material.color.set(c);m.visible=true;return m;};
 {const _am=animMove;animMove=function(mv){const pm=mv&&pieces[mv.from];const r=_am.apply(this,arguments);try{if(MODE==='duel'&&mv&&mv.from&&mv.to&&typeof r==='number'&&SET.stage!=='off'&&!document.body.classList.contains('rmo')){const a=sqPos(mv.from),b=sqPos(mv.to),d=Math.hypot(b.x-a.x,b.z-a.z),col=mv.color==='w'?0x2f86ff:0xff4a2a,T0=pm?now:Math.max(now,r-.75);
   if(d>.3){const s=get(SG,col);s.material.opacity=0;s.position.set(a.x,.03,a.z);s.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);s.scale.set(.16,1,.01);ST.n.streak++;
    at(T0,r-T0,u=>{let k=ease(u);if(pm&&pm.parent){const P=new THREE.Vector3();pm.getWorldPosition(P);const q=((P.x-a.x)*(b.x-a.x)+(P.z-a.z)*(b.z-a.z))/(d*d);k=Math.max(ST.sk||0,Math.min(1,Math.max(0,q)));ST.sk=u>.98?0:k;}s.scale.set(.26*(1-.3*u),1,Math.max(.01,d*k));s.position.set(a.x+(b.x-a.x)*k/2,.03,a.z+(b.z-a.z)*k/2);s.material.opacity=.75*Math.min(1,u*3);},()=>{at(now,.9,u=>{s.material.opacity=.75*(1-u)*(1-u);},()=>{s.visible=false;});});}
   at(r,0,()=>{},()=>{const R=get(RG,col);R.position.set(b.x,.035,b.z);ST.n.ring++;at(now,.45,u=>{R.scale.setScalar(.7+1.1*u);R.material.opacity=.8*(1-u)*(1-u);},()=>{R.visible=false;});});}}catch(e){console.warn(e);}return r;};}
 const cr=composer.render.bind(composer);composer.render=function(...A){const on=lvOn(),mode=SET.stage||'full',lite=mode==='lite'||SET.gfx==='low';
  const tgt=on&&mode!=='off'?1:0;lvl0+=(tgt-lvl0)*.12;if(Math.abs(tgt-lvl0)<.002)lvl0=tgt;
  sp.intensity=lvl0*(TH.id==='nightops'?2.6:1.55);sp.castShadow=lvl0>0&&!lite&&renderer.shadowMap.enabled;sp.visible=lvl0>0;
  const U=grade.uniforms;U.pool.value=lvl0*(TH.id==='nightops'?.6:.82);
  if(lvl0>0){const cross=MODE!=='duel';const h=cross?7.4:4.8;let x0=1,x1=0,y0=1,y1=0;for(const [x,z] of [[-h,-h],[h,-h],[h,h],[-h,h]]){v.set(x,0,z).project(camera);const sx=v.x*.5+.5,sy=v.y*.5+.5;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);}
   pc=[(x0+x1)/2,(y0+y1)/2];pr=[Math.max(.12,(x1-x0)/2),Math.max(.12,(y1-y0)/2)];U.pc.value.set(pc[0],pc[1]);U.pr.value.set(pr[0],pr[1]);}
  // nation grade
  const gOn=on&&SET.ngrade!==false;const mine=ngOf(MODE==='duel'?fac[you]:(typeof fac4!=='undefined'&&fac4?fac4[0]:'us'));ST.pulse*=.965;const oth=ST.pfac?ngOf(ST.pfac):mine,w=ST.pulse*.7;
  for(let i=0;i<3;i++){ST.tint[i]+=((mine[0][i]*(1-w)+oth[0][i]*w)-ST.tint[i])*.15;ST.tint[i+3]+=((mine[1][i]*(1-w)+oth[1][i]*w)-ST.tint[i+3])*.15;}
  U.tS.value.set(ST.tint[0],ST.tint[1],ST.tint[2]);U.tH.value.set(ST.tint[3],ST.tint[4],ST.tint[5]);U.tk.value+=((gOn?1:0)-U.tk.value)*.1;if(U.tk.value<.002&&!gOn)U.tk.value=0;
  return cr(...A);};
 Object.assign(window.__dbg,{stage:()=>({lvl:lvl0,spot:sp.intensity,shadow:sp.castShadow,pool:grade.uniforms.pool.value,pc,pr,tk:grade.uniforms.tk.value,tint:[...ST.tint],n:{...ST.n},mode:SET.stage,ngrade:SET.ngrade})});}
// ---------- 10.22 checkmate cinematic: slow motion, push-in on the king, the king topples, winner's grade and title ----------
{if(SET.matecine===undefined)SET.matecine=true;
 OPT.push(['GRAPHICS','matecine','Checkmate cinematic',[[true,'On'],[false,'Off']],'Checkmate plays out in slow motion: the camera moves in on the king, the king topples, and the screen takes on the winning nation\'s colours and title.']);
 const ST=window.__stage;ST.n.mate=0;
 const NC={us:['#3c6fd8','#e8e4da','#d4363a'],ir:['#239f40','#f2efe6','#da2a2a'],ru:['#f2efe6','#2a5bd8','#d52b1e'],cn:['#de2910','#ffde00','#de2910'],il:['#2a5bd8','#f2efe6','#2a5bd8'],uk:['#1f3f9a','#f2efe6','#c8102e'],kp:['#2a50b0','#ed1c27','#f2efe6'],fr:['#2350b8','#f2efe6','#e1000f'],tr:['#e30a17','#f2efe6','#e30a17'],in:['#ff9933','#f2efe6','#138808'],sa:['#1a8a4a','#f2efe6','#1a8a4a'],br:['#009c3b','#ffdf00','#2a4fb0']};
 const css=document.createElement('style');css.textContent=`#mcine{position:fixed;inset:0;pointer-events:none;z-index:60;opacity:0;transition:opacity .5s}#mcine.on{opacity:1}#mcine:before,#mcine:after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .6s cubic-bezier(.2,.8,.2,1)}#mcine:before{top:0}#mcine:after{bottom:0}#mcine.on:before,#mcine.on:after{height:10.5vh}#mcine .t{position:absolute;left:0;right:0;bottom:15vh;text-align:center;font-family:inherit;transform:translateY(14px);opacity:0;transition:all .7s cubic-bezier(.2,.8,.2,1) .25s}#mcine.on .t{transform:none;opacity:1}#mcine b{display:block;font-size:min(8.5vw,84px);letter-spacing:.22em;font-weight:800;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.55),0 0 28px var(--c0)}#mcine .bar{width:min(46vw,440px);height:5px;margin:10px auto;background:linear-gradient(90deg,var(--c0) 0 33.3%,var(--c1) 0 66.6%,var(--c2) 0)}#mcine small{display:block;font-size:min(2.6vw,20px);letter-spacing:.42em;color:var(--c1);text-shadow:0 2px 0 rgba(0,0,0,.6)}`;document.head.appendChild(css);
 const el=document.createElement('div');el.id='mcine';el.innerHTML='<div class="t"><b>CHECKMATE</b><div class="bar"></div><small></small></div>';document.body.appendChild(el);
 const mcOn=()=>SET.matecine!==false&&!document.body.classList.contains('rmo')&&MODE==='duel'&&!(typeof RU!=='undefined'&&RU);
 // 10.23: score 32 orbit angles around where the king will lie and keep the one with the clearest line of sight
 const mateView=(kp,r)=>{const dir=kp.clone().sub(r.position).setY(0);if(dir.lengthSq()<1e-4)dir.set(0,0,1);dir.normalize();const kf=kp.clone().addScaledVector(dir,.34);kf.y=0;
  const fa=Math.atan2(dir.x,dir.z),ca=Math.atan2(camera.position.x-kf.x,camera.position.z-kf.z),wd=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const occ=[];for(const q in pieces){const o=pieces[q];if(!o||!o.parent||o.userData.type==='k'&&o.position.distanceTo(kp)<.05)continue;occ.push([o.position.x,(o.userData.type==='k'||o.userData.type==='q'?.55:.4),o.position.z,o.userData.type==='p'?.34:.42]);}
  if(typeof CMD!=='undefined'&&CMD&&SET.cmd){for(const z of [-5.8,5.8])occ.push([0,1.6,z,2.2]);}
  const C=new THREE.Vector3(),T=new THREE.Vector3(kf.x,.22,kf.z),D=new THREE.Vector3(),P=new THREE.Vector3();let best=null,bs=1e9;const sc=[];
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2-.14;// cineCam orbits +.09 rad/s, so test the mid-shot position
   let score=0;for(const l of [.4,1.6,2.8]){const aa=a+l*.09,rr=Math.max(1.9,2.4-l*.1),hh=Math.max(4.6,5.2-l*.15);C.set(kf.x+Math.sin(aa)*rr,hh,kf.z+Math.cos(aa)*rr);D.copy(T).sub(C);const L=D.length();D.divideScalar(L);
    for(const [x,y,z,rad] of occ){P.set(x,y,z).sub(C);const t=P.dot(D);if(t<.2||t>L-.12)continue;const dd=P.addScaledVector(D,-t).length();if(dd<rad)score+=(rad-dd)/rad*(t>L-.9?2.2:1);}
    {const ox=Math.max(0,Math.abs(C.x)-4.2),oz=Math.max(0,Math.abs(C.z)-4.2);score+=.8*(ox+oz);}}
   score+=.9*Math.abs(Math.cos(a-fa))+.25*wd(a-ca)/Math.PI;sc.push(+score.toFixed(2));if(score<bs){bs=score;best=a;}}
  ST.mview={best,bs,fa,sc};return {f:kf.setY(0),a:best};};
 ST.mate=null;
 const _ms=mateStrike;mateStrike=function(r,k,kp,S,seat){if(!mcOn()||!k||!r)return _ms.apply(this,arguments);
  const W=r.userData.side||(lastMv&&lastMv.color),wf=fac[W]||'us';ST.mate={t0:now,S,fac:wf,until:S+3.4,k};ST.lastK=k;ST.n.mate++;
  const d=kp.clone().sub(r.position);turnTo(r,now+.2,Math.atan2(d.x,d.z),.5);{const y0=r.position.y,p0=r.position.clone(),dd=d.clone().setY(0).normalize();at(S-.32,.42,u=>{const e=Math.sin(Math.PI*u);r.position.copy(p0).addScaledVector(dd,.3*e);r.position.y=y0+.22*e;},()=>{r.position.copy(p0);});}
  SLOW.push([S-.7,S+2.4,.16]);
  if(!saved)saved={p:camera.position.clone(),t:controls.target.clone()};cineShot=Object.assign({type:'mate',hi:1,t0:now,until:S+3.3},mateView(kp,r));
  at(S,0,()=>{},()=>{ST.mate&&(ST.mate.fired=now);const ii=idle.indexOf(k);if(ii>=0)idle.splice(ii,1);const p0=k.position.clone(),q0=k.quaternion.clone(),dir=kp.clone().sub(r.position).setY(0);if(dir.lengthSq()<1e-4)dir.set(0,0,1);dir.normalize();const ax=new THREE.Vector3(dir.z,0,-dir.x),q=new THREE.Quaternion(),H=.42;
   try{juShake(.45);ST.hitStop(160,520);}catch(e){console.warn(e);}
   for(let i=0;i<10;i++)smoke.emit(p0.x+(rnd()-.5)*.4,.1,p0.z+(rnd()-.5)*.4,(rnd()-.5)*.5,.2+rnd()*.3,(rnd()-.5)*.5,.12+rnd()*.08,0x8a8070,1+rnd()*.6);
   try{aud(A=>A.S.capture(p0.x/7,0));if(seat!=null&&typeof CMD!=='undefined'&&CMD)CMD.get(seat)?.flick?.();setChapter('CHECKMATE');}catch(e){console.warn(e);}
   at(now,1.1,u=>{// wobble, then fall over the base edge with gravity, then a small settle bounce
    let ang;if(u<.18){ang=.12*Math.sin(u/.18*Math.PI);}else{const v=(u-.18)/.82;ang=v<.78?(Math.PI/2)*(v/.78)*(v/.78):Math.PI/2-.12*Math.sin((v-.78)/.22*Math.PI);}
    q.setFromAxisAngle(ax,ang);k.quaternion.copy(q0).premultiply(q);// pivot about the base edge on the far side
    const off=new THREE.Vector3(0,0,0).addScaledVector(dir,.18*Math.sin(ang));k.position.set(p0.x+off.x+dir.x*.12*(1-Math.cos(ang)),p0.y+H*0*(1-Math.cos(ang))+.06*Math.sin(ang),p0.z+off.z+dir.z*.12*(1-Math.cos(ang)));
    if(u>.6&&u<.64){juShake(.25);for(let i=0;i<6;i++)smoke.emit(p0.x+dir.x*.4+(rnd()-.5)*.3,.08,p0.z+dir.z*.4+(rnd()-.5)*.3,(rnd()-.5)*.4,.15+rnd()*.2,(rnd()-.5)*.4,.1,0x8a8070,.9);}},()=>{});});
  setTimeout(()=>{},0);};
 const _dm=drMate;drMate=function(S){if(ST.mate&&now<ST.mate.until+1)return;return _dm.apply(this,arguments);};
 const show=f=>{const c=NC[f]||NC.us;el.style.setProperty('--c0',c[0]);el.style.setProperty('--c1',c[1]);el.style.setProperty('--c2',c[2]);const de=typeof I18N!=='undefined'&&I18N.getLang&&I18N.getLang()==='de';el.querySelector('b').textContent=de?'SCHACHMATT':'CHECKMATE';el.querySelector('small').textContent=((de&&I18N.t?I18N.t(FN[f]||f,'de'):(FN[f]||f))+(de?' SIEGT':' VICTORIOUS')).toUpperCase();el.classList.add('on');};
 const cr=composer.render.bind(composer);composer.render=function(...A){const M=ST.mate;
  if(M){if(menuLive()||now>M.until+.3||!started){ST.mate=null;el.classList.remove('on');}else{
   if(typeof DRM!=='undefined'){DRM.fl=0;DRM.ab=Math.min(DRM.ab,.35);}// no white washout
   ST.pfac=M.fac;ST.pulse=1;const k=Math.min(1,Math.max(0,(now-(M.S-.5))/.8));const U=grade.uniforms;U.tk.value=1+.7*k;U.pool.value=Math.max(U.pool.value,.82+.18*k);
   if(now>M.S+.35&&!el.classList.contains('on'))show(M.fac);}}
  else if(el.classList.contains('on'))el.classList.remove('on');
  return cr(...A);};
 Object.assign(window.__dbg,{mate:()=>({on:!!ST.mate,n:ST.n.mate,cine:!!cineShot,title:el.classList.contains('on'),fired:ST.mate&&ST.mate.fired,nw:now,S:ST.mate&&ST.mate.S,nt:tasks.length,kq:ST.lastK?[ST.lastK.rotation.x,ST.lastK.rotation.z,ST.lastK.position.y,!!ST.lastK.parent,ST.lastK.userData.type]:null,sub:el.querySelector('small').textContent,tk:grade.uniforms.tk.value})});}
// ---------- 10.23 War Room Life: lamp light shafts with drifting dust, pieces that react to threats, and an after-action report ----------
{const ST=window.__stage;ST.n.threat=0;
 if(SET.shafts===undefined)SET.shafts=true;if(SET.react===undefined)SET.react=true;
 OPT.push(['GRAPHICS','shafts','Light shafts & dust',[[true,'On'],[false,'Off']],'A soft beam falls from the lamp over the table with dust drifting through it. Turned off on the Low preset.']);
 OPT.push(['GRAPHICS','react','Threat reactions',[[true,'On'],[false,'Off']],'Pieces under attack lean away and glance at the attacker; a king in check trembles.']);
 const rmo=()=>document.body.classList.contains('rmo');
 // --- light shaft: an open cone under the lamp, brightest along its axis and fading toward the floor
 const sp=ST.spot,top=sp.position.clone(),H=top.y-.05;
 const shM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{o:{value:0},c:{value:new THREE.Color(0xffd9a0)},t:{value:0}},
  vertexShader:'varying vec3 vN;varying vec3 vV;varying float vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);vH=uv.y;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float o;uniform vec3 c;uniform float t;varying vec3 vN;varying vec3 vV;varying float vH;void main(){float f=pow(abs(dot(normalize(vN),vV)),2.2);float h=smoothstep(0.,.35,vH)*smoothstep(1.,.75,vH);float n=.85+.15*sin(vH*18.+t*.7);gl_FragColor=vec4(c*f*h*n*o,1.);}'});
 const shG=new THREE.CylinderGeometry(.35,4.6,H,40,1,true);const shaft=new THREE.Mesh(shG,shM);shaft.position.set(top.x,H/2,top.z*.5);shaft.rotation.x=Math.atan2(top.z*.5,H)*-1;shaft.renderOrder=30;shaft.visible=false;scene.add(shaft);
 // --- dust motes: soft points that drift and swirl; they only glow while inside the beam
 const N=420,mp=new Float32Array(N*3),mv=new Float32Array(N*3);const R=()=>Math.random();
 const seed=i=>{const a=R()*6.283,r=Math.sqrt(R())*4.4;mp[i*3]=Math.sin(a)*r;mp[i*3+1]=.15+R()*5.2;mp[i*3+2]=Math.cos(a)*r+.3;mv[i*3]=(R()-.5)*.05;mv[i*3+1]=(R()-.5)*.03;mv[i*3+2]=(R()-.5)*.05;};for(let i=0;i<N;i++)seed(i);
 const dG=new THREE.BufferGeometry();dG.setAttribute('position',new THREE.BufferAttribute(mp,3));
 const dM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{o:{value:0},top:{value:top},px:{value:Math.min(2,devicePixelRatio||1)}},
  vertexShader:'uniform vec3 top;uniform float px;varying float vB;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 ax=normalize(vec3(0.,0.,0.)-top);vec3 d=position-top;float along=dot(d,ax);float rad=length(d-ax*along);float cone=.35+(4.6-.35)*clamp(along/top.y,0.,1.);vB=smoothstep(cone,cone*.35,rad)*smoothstep(1.2,3.,-m.z);gl_PointSize=min(px*(48./-m.z),px*7.);gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform float o;varying float vB;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,0.,length(q));gl_FragColor=vec4(vec3(1.,.86,.62)*a*vB*o,1.);}'});
 const dust=new THREE.Points(dG,dM);dust.frustumCulled=false;dust.renderOrder=31;dust.visible=false;scene.add(dust);
 let tl=performance.now(),sh=0;
 // --- threat reactions
 let tFen='',THR=new Map();
 const sideOf=o=>{const s=o.userData.side;return s==='w'||s==='b'?s:null;};
 const scan=()=>{THR=new Map();if(MODE!=='duel'||!G||!G.isAttacked)return;let chk=null;try{chk=G.inCheck()?G.turn():null;}catch(e){}
  for(const sq in pieces){const o=pieces[sq];if(!o||!o.parent)continue;const me=sideOf(o);if(!me)continue;const op=me==='w'?'b':'w';let at=null;try{if(G.get(sq)?.color!==me)continue;at=G.attackers(sq,op);}catch(e){continue;}
   if(at&&at.length){let best=null,bd=1e9;const P=o.position;for(const a of at){const w=sqPos(a),d=Math.hypot(w.x-P.x,w.z-P.z);if(d<bd){bd=d;best=w;}}THR.set(o,{a:best,k:o.userData.type==='k'&&chk===me});}}
  ST.n.threat++;};
 const thrOn=()=>SET.react!==false&&MODE==='duel'&&started&&!rmo()&&!ST.mate&&!(typeof RPL!=='undefined'&&RPL&&RPL.reel);
 const V=new THREE.Vector3();
 const cr=composer.render.bind(composer);composer.render=function(...A){const t1=performance.now(),dt=Math.min(.1,(t1-tl)/1000);tl=t1;
  // shafts
  const on=SET.shafts!==false&&SET.gfx!=='low'&&SET.stage!=='off'&&MODE==='duel'&&started&&!menuLive();const lv=ST.spot.visible?Math.min(1,ST.spot.intensity/1.55):0;sh+=((on?lv:0)-sh)*.08;if(sh<.003)sh=on?sh:0;
  shaft.visible=dust.visible=sh>0;if(sh>0){shM.uniforms.o.value=.15*sh;shM.uniforms.t.value=t1/1000;dM.uniforms.o.value=1.6*sh;
   const k=rmo()?.25:1;for(let i=0;i<N;i++){const j=i*3;const x=mp[j],z=mp[j+2];mv[j]+=(-z*.004+(R()-.5)*.02)*dt;mv[j+2]+=(x*.004+(R()-.5)*.02)*dt;mv[j+1]+=(R()-.5)*.012*dt;mv[j]*=.995;mv[j+1]*=.995;mv[j+2]*=.995;
    mp[j]+=mv[j]*k*dt*6;mp[j+1]+=mv[j+1]*k*dt*6;mp[j+2]+=mv[j+2]*k*dt*6;if(mp[j+1]<.1||mp[j+1]>5.6||x*x+(z-.3)*(z-.3)>21)seed(i);}dG.attributes.position.needsUpdate=true;}
  // threats
  if(thrOn()){const f=G.fen();if(f!==tFen){tFen=f;scan();}const tt=t1/1000;
   for(const sq in pieces){const o=pieces[sq];if(!o||o.parent!==dyn)continue;const u=o.userData,inn=u.inner;if(!inn)continue;const th=THR.get(o);u.lean=(u.lean||0)+((th?1:0)-(u.lean||0))*Math.min(1,dt*5);
    if(u.lean<.002&&!th){if(u.lx){inn.rotation.x=0;inn.rotation.z=0;u.lx=0;}continue;}
    if(th&&th.a){V.set(o.position.x-th.a.x,0,o.position.z-th.a.z).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),-o.rotation.y);u.ld=[V.x,V.z];}
    const ld=u.ld||[0,0],L=.17*u.lean,tr=th&&th.k?.035*Math.sin(tt*38)*u.lean:.006*Math.sin(tt*9+u.ph)*u.lean;
    inn.rotation.x=L*ld[1]+tr;inn.rotation.z=-L*ld[0]-tr*.7;u.lx=1;
    if(u.head&&u.lean>.05){const yaw=Math.max(-1,Math.min(1,Math.atan2(-ld[0],-ld[1])));u.head.rotation.y+= (yaw*u.lean-u.head.rotation.y)*.5;}}}
  else if(THR.size){for(const [o] of THR){const inn=o.userData.inner;if(inn){inn.rotation.x=0;inn.rotation.z=0;}o.userData.lean=0;o.userData.lx=0;}THR=new Map();tFen='';}
  return cr(...A);};
 // --- after-action report on the end card: tallies, a material balance chart and a full replay button
 const ecss=document.createElement('style');ecss.textContent=`#aar{margin:2.4vh auto 0;max-width:min(860px,90vw);display:grid;grid-template-columns:repeat(6,1fr);gap:8px}#aar .tile{background:rgba(10,12,14,.72);border:1px solid rgba(255,255,255,.1);border-top:3px solid var(--c,#c8a040);padding:9px 6px 8px;opacity:0;transform:translateY(10px);animation:aarIn .5s cubic-bezier(.2,.8,.2,1) forwards}#aar .tile small{display:block;font-size:11px;letter-spacing:.2em;color:#b8b2a6}#aar .tile b{display:block;font-size:26px;letter-spacing:.06em;color:#fff;margin-top:3px}#aar .tile em{display:block;font-style:normal;font-size:11px;letter-spacing:.12em;color:#d8c48a;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#aar .chart{grid-column:1/-1;background:rgba(10,12,14,.72);border:1px solid rgba(255,255,255,.1);padding:8px 12px 6px;opacity:0;animation:aarIn .6s .45s forwards}#aar .chart small{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.2em;color:#b8b2a6}#aar svg{width:100%;height:74px;display:block}#aar .chart path.ln{stroke-dasharray:2000;stroke-dashoffset:2000;animation:aarLn 1.4s .7s ease-out forwards}@keyframes aarIn{to{opacity:1;transform:none}}@keyframes aarLn{to{stroke-dashoffset:0}}@media(max-width:700px){#aar{grid-template-columns:repeat(3,1fr)}}`;document.head.appendChild(ecss);
 const NCOL={us:'#3c6fd8',ir:'#239f40',ru:'#d52b1e',cn:'#de2910',il:'#2a5bd8',uk:'#c8102e',kp:'#ed1c27',fr:'#2350b8',tr:'#e30a17',in:'#ff9933',sa:'#1a8a4a',br:'#009c3b'};
 const PV={p:1,n:3,b:3,r:5,q:9,k:0},PN={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
 let gT0=performance.now();{const _ng=newGame;newGame=function(...a){gT0=performance.now();return _ng.apply(this,a);};}
 const de=()=>typeof I18N!=='undefined'&&I18N.getLang&&I18N.getLang()==='de';const tr=x=>de()&&I18N.t?I18N.t(x,'de'):x;
 const report=()=>{const h=G.history({verbose:true});if(!h.length)return null;const me=you,op=me==='w'?'b':'w';const S={w:{cap:0,val:0,chk:0,best:null},b:{cap:0,val:0,chk:0,best:null}};let bal=0;const ser=[0];
  for(const m of h){const s=S[m.color];if(m.captured){s.cap++;const v=PV[m.captured]||0;s.val+=v;if(!s.best||v>PV[s.best.captured])s.best=m;bal+=(m.color==='w'?1:-1)*v;}if(m.promotion){const v=(PV[m.promotion]||0)-1;bal+=(m.color==='w'?1:-1)*v;}if(/[+#]$/.test(m.san))s.chk++;ser.push(bal);}
  return {h,me,op,S,ser:ser.map(v=>me==='w'?v:-v),secs:Math.round((performance.now()-gT0)/1000)};};
 const mmss=s=>s>=3600?Math.floor(s/3600)+'h '+String(Math.floor(s%3600/60)).padStart(2,'0')+'m':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const chart=(ser,cm,co)=>{const W=800,Hh=74,n=ser.length,mx=Math.max(3,...ser.map(Math.abs));const X=i=>n<2?0:i/(n-1)*W,Y=v=>Hh/2-v/mx*(Hh/2-6);
  let d='';ser.forEach((v,i)=>{d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);});const area=d+`L${W} ${Hh/2}L0 ${Hh/2}Z`;
  return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><defs><clipPath id="aarU"><rect x="0" y="0" width="${W}" height="${Hh/2}"/></clipPath><clipPath id="aarD"><rect x="0" y="${Hh/2}" width="${W}" height="${Hh/2}"/></clipPath></defs><line x1="0" x2="${W}" y1="${Hh/2}" y2="${Hh/2}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 6"/><path d="${area}" fill="${cm}" opacity=".35" clip-path="url(#aarU)"/><path d="${area}" fill="${co}" opacity=".35" clip-path="url(#aarD)"/><path class="ln" d="${d}" fill="none" stroke="#f2ead8" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`;};
 const render=()=>{let box=$('aar');if(box)box.remove();if(MODE!=='duel'||(typeof RPL!=='undefined'&&RPL))return;const R=report();if(!R)return;const ec=$('endcard'),row=ec&&ec.querySelector('.row');if(!row)return;
  const {S,me,op}=R,fm=fac[me],fo=fac[op],cm=NCOL[fm]||'#3c6fd8',co=NCOL[fo]||'#d4363a',mv=Math.ceil(R.h.length/2),b=S[me].best,fin=(()=>{let v=0;for(const r of G.board())for(const q of r)if(q)v+=(q.color===me?1:-1)*(PV[q.type]||0);return v;})();
  const tile=(i,lab,val,sub,c)=>`<div class="tile" style="--c:${c};animation-delay:${(i*.07).toFixed(2)}s"><small>${tr(lab)}</small><b data-n="${typeof val==='number'?val:''}">${typeof val==='number'?0:val}</b><em>${sub||'&nbsp;'}</em></div>`;
  box=document.createElement('div');box.id='aar';
  box.innerHTML=tile(0,'MOVES',mv,mmss(R.secs),'#c8a040')+tile(1,'CAPTURES',S[me].cap,S[me].val+' '+tr('PTS'),cm)+tile(2,'LOSSES',S[op].cap,S[op].val+' '+tr('PTS'),co)+tile(3,'CHECKS',S[me].chk,S[op].chk+' '+tr('AGAINST'),cm)
   +tile(4,'BEST CAPTURE',b?tr(PN[b.captured].toUpperCase()):'—',b?b.san+' · '+tr('MOVE')+' '+(Math.floor(R.h.indexOf(b)/2)+1):'',cm)+tile(5,'MATERIAL',(fin>0?'+':'')+fin,fin>0?tr('AHEAD'):fin<0?tr('BEHIND'):tr('EVEN'),fin>=0?cm:co)
   ;row.before(box);
  // count-up
  const t0=performance.now();const nums=[...box.querySelectorAll('b[data-n]')].filter(x=>x.dataset.n!=='');const step=()=>{const u=Math.min(1,(performance.now()-t0)/900),e=1-Math.pow(1-u,3);for(const x of nums)x.textContent=Math.round(+x.dataset.n*e);if(u<1&&box.isConnected)requestAnimationFrame(step);};requestAnimationFrame(step);
  ST.aar={mv,cap:S[me].cap,loss:S[op].cap,chk:S[me].chk,fin,n:R.ser.length};};
 const _se=showEnd;showEnd=function(...a){const r=_se.apply(this,a);try{render();}catch(e){console.warn(e);}return r;};
 {const _rr=recordReplay;recordReplay=function(...a){const r=_rr.apply(this,a);try{let b=$('endfull');const hl=$('endhl')||$('endclose');if(!b&&hl){b=document.createElement('button');b.className='b';b.id='endfull';b.textContent='▶ FULL REPLAY';hl.after(b);
    b.onclick=e=>{e.stopPropagation();try{UIS('click');}catch(_){}const id=b.dataset.id;if(id){hideEnd();rpStart(id,'watch');}};}
   if(b){const L=RP.list()[0],ok=L&&Date.now()-L.at<8000;b.style.display=ok?'':'none';b.dataset.id=ok?L.id:'';}}catch(e){}return r;};}
 // checkmate key light and halo: the fallen king gets a warm key light and a slow red ring so it reads at a glance
 {const kl=new THREE.PointLight(0xffe0b0,0,4,1.4);kl.visible=false;scene.add(kl);const hg=new THREE.RingGeometry(.5,.66,48);hg.rotateX(-Math.PI/2);const halo=new THREE.Mesh(hg,new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));halo.renderOrder=26;halo.visible=false;scene.add(halo);
  const _ms2=mateStrike;mateStrike=function(r,k,kp,S){const out=_ms2.apply(this,arguments);try{const M=ST.mate;if(M&&M.k===k){const f=(cineShot&&cineShot.f)||kp;
   kl.position.set(f.x,1.6,f.z);halo.position.set(f.x,.04,f.z);kl.visible=halo.visible=true;const rim=[];const rM=new THREE.MeshBasicMaterial({color:0xffc865,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false});k.traverse(m=>{if(m.isMesh&&m.userData.outline){rim.push([m,m.material,m.scale.x]);m.material=rM;m.scale.multiplyScalar(1.035);}});ST.rimN=rim.length;
   at(S-.2,M.until-S+.6,u=>{const e=Math.min(1,u*4)*(1-Math.max(0,(u-.85)/.15));kl.intensity=3.2*e;halo.material.opacity=.75*e*(.7+.3*Math.sin(u*18));halo.scale.setScalar(1+.25*Math.sin(u*9));rM.opacity=.85*e;},()=>{for(const [m,mt,sc] of rim){m.material=mt;m.scale.setScalar(sc);}rM.dispose();kl.intensity=0;kl.visible=halo.visible=false;halo.material.opacity=0;});}}catch(e){console.warn(e);}return out;};}
 Object.assign(window.__dbg,{kscr:()=>{const k=ST.lastK;if(!k)return null;const v=new THREE.Vector3();k.getWorldPosition(v);const w=v.clone();v.project(camera);return {x:Math.round((v.x*.5+.5)*innerWidth),y:Math.round((-v.y*.5+.5)*innerHeight),w:[w.x,w.y,w.z].map(n=>+n.toFixed(2)),cam:[camera.position.x,camera.position.y,camera.position.z].map(n=>+n.toFixed(2))};},life:()=>({shaft:shaft.visible,sh,dust:dust.visible,thr:THR.size,n:ST.n.threat,chk:[...THR.values()].some(v=>v.k),rimN:ST.rimN||0,thd:[...THR].map(([o,v])=>{const inn=o.userData.inner,u=new THREE.Vector3(0,1,0).applyQuaternion(inn.getWorldQuaternion(new THREE.Quaternion()));const d=new THREE.Vector3(o.position.x-v.a.x,0,o.position.z-v.a.z).normalize();const hd=o.userData.head;let hy=null;if(hd){const f=new THREE.Vector3(0,0,1).applyQuaternion(hd.getWorldQuaternion(new THREE.Quaternion()));hy=+(-(f.x*d.x+f.z*d.z)).toFixed(2);}return {t:o.userData.type,s:o.userData.side,away:+(u.x*d.x+u.z*d.z).toFixed(3),tilt:+Math.acos(Math.min(1,u.y)).toFixed(3),headToward:hy,k:v.k};}),mview:ST.mview&&{best:ST.mview.best,bs:ST.mview.bs},aar:ST.aar||null,full:$('endfull')?{show:$('endfull').style.display!=='none'}:null})});}
// ---------- 10.27 · deployment preview on New Game, title backdrop, match face-off ----------
{const T=s=>I18N.t(s),FN=f=>T(SHOW_FN[f]||String(f).toUpperCase()),onTx=q=>{const b=startEl.querySelector(q);return b?b.textContent.trim():'';};
 const st=document.createElement('style');st.id='ng27st';st.textContent=`
#ngvs{position:fixed;right:7.5vw;top:6.2vh;width:42vh;z-index:2;font-family:var(--fu);color:var(--txt);pointer-events:none;opacity:0;transform:translateX(2vh);transition:opacity .45s,transform .6s cubic-bezier(.2,.8,.2,1)}
#start.live #ngvs{opacity:1;transform:none}
#ngvs .k{text-transform:uppercase;font:600 1.15vh var(--fu);letter-spacing:.42em;color:var(--gold);display:flex;align-items:center;gap:1vh;margin-bottom:1.2vh}#ngvs .k:before{content:"";width:3vh;height:1px;background:var(--gold)}
#ngvs .fc{position:relative;display:grid;grid-template-columns:9vh 1fr;gap:1.6vh;align-items:center;padding:1.4vh 1.6vh 1.4vh 2.2vh;background:linear-gradient(90deg,rgba(14,15,18,.92),rgba(14,15,18,.72));border:1px solid rgba(216,179,106,.18);overflow:hidden}
#ngvs .fc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:.6vh;background:var(--c)}
#ngvs .fc:after{content:"";position:absolute;right:-6vh;top:-6vh;width:20vh;height:20vh;border-radius:50%;background:radial-gradient(var(--c),transparent 68%);opacity:.22}
#ngvs .fc img,#ngvs .fc .q{width:9vh;height:9vh;border-radius:50%;border:2px solid var(--c);background:radial-gradient(#3a3a32,#14140f);object-fit:cover;display:flex;align-items:center;justify-content:center;font:600 4.6vh var(--fd);color:var(--gold)}
#ngvs .fc small{display:block;text-transform:uppercase;font:600 1.05vh var(--fu);letter-spacing:.36em;color:var(--mute)}#ngvs .fc b{display:block;font:600 3.1vh/1.05 var(--fd);letter-spacing:.06em;color:#f3e6c4;margin:.4vh 0 .3vh;text-transform:uppercase}#ngvs .fc span{font-size:1.35vh;letter-spacing:.14em;color:#cfc6a8}
#ngvs .vs{display:flex;align-items:center;gap:1.2vh;margin:.9vh 0;font:600 1.5vh var(--fd);letter-spacing:.3em;color:#0b0c0e}#ngvs .vs:before,#ngvs .vs:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(216,179,106,.5),transparent)}#ngvs .vs i{font-style:normal;background:#e8c547;padding:.5vh 1.1vh .5vh 1.4vh}
#ngvs .bf{margin-top:1.6vh;border:1px solid rgba(216,179,106,.18);background:rgba(14,15,18,.82)}#ngvs .bf .im{height:11vh;background-size:cover!important;background-position:center!important;position:relative}#ngvs .bf .im:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(10,11,13,.85),transparent 60%)}
#ngvs .bf .nm{position:relative;margin:-4.2vh 0 0;padding:0 1.6vh 1.2vh;font:600 2.3vh var(--fd);letter-spacing:.1em;color:#fff3d2;text-transform:uppercase}
#ngvs dl{display:grid;grid-template-columns:auto 1fr;gap:.7vh 1.6vh;margin:0;padding:1.2vh 1.6vh 1.4vh;font-size:1.3vh;letter-spacing:.14em}#ngvs dt{text-transform:uppercase;color:var(--mute);font-size:1.05vh;letter-spacing:.32em;align-self:center}#ngvs dd{margin:0;color:#ece6d6;text-transform:uppercase}
#ngvs .pips{display:inline-flex;gap:.35vh;margin-left:1vh;vertical-align:middle}#ngvs .pips i{width:1.6vh;height:.5vh;background:rgba(236,230,214,.18)}#ngvs .pips i.on{background:var(--gold)}
#ngvs .tm{display:grid;grid-template-columns:1fr 1fr;gap:.8vh}#ngvs .tm .fc{grid-template-columns:5.4vh 1fr;padding:1vh 1vh 1vh 1.6vh}#ngvs .tm .fc img,#ngvs .tm .fc .q{width:5.4vh;height:5.4vh;font-size:2.6vh}#ngvs .tm .fc b{font-size:1.9vh}
@media (max-aspect-ratio:3/2){#ngvs{display:none}}
#m4title{background:radial-gradient(70% 60% at 50% 48%,rgba(6,7,9,.72),rgba(3,4,5,.97))!important;-webkit-backdrop-filter:blur(6px) saturate(.7);backdrop-filter:blur(6px) saturate(.7)}
body:has(#m4title:not(.out)) #menu .mmain,body:has(#m4title:not(.out)) #menu .mside,body:has(#m4title:not(.out)) #menu aside{opacity:0!important}
#faceoff{position:fixed;inset:0;z-index:30;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--fu);transition:opacity .5s}
#faceoff.out{opacity:0}#faceoff .bd{position:absolute;inset:0;background:radial-gradient(90% 40% at 50% 50%,rgba(4,5,6,.78),rgba(4,5,6,.2) 70%,transparent);animation:fo-in .4s both}
@media (min-aspect-ratio:3/2){#start:has(#pduel:not([style*="none"])) #cmdp{display:none}}
#r3o .r3b{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),transparent);mask-image:linear-gradient(#000 calc(100% - 34px),transparent);padding-bottom:30px}
#faceoff .band{-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);position:relative;width:100%;height:22vh;display:grid;grid-template-columns:1fr 12vh 1fr;align-items:center}
#faceoff .sd{display:flex;align-items:center;gap:2.4vh;height:100%;padding:0 4vh;position:relative;overflow:hidden}
#faceoff .sd.l{justify-content:flex-end;text-align:right;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--c) 55%,transparent));animation:fo-l .7s cubic-bezier(.2,.9,.2,1) both}
#faceoff .sd.r{justify-content:flex-start;background:linear-gradient(270deg,transparent,color-mix(in srgb,var(--c) 55%,transparent));animation:fo-r .7s cubic-bezier(.2,.9,.2,1) both}
#faceoff .sd img{width:15vh;height:15vh;border-radius:50%;border:.35vh solid #f3e6c4;box-shadow:0 1vh 4vh rgba(0,0,0,.6);background:#14140f}
#faceoff .sd small{display:block;text-transform:uppercase;font:600 1.3vh var(--fu);letter-spacing:.5em;color:rgba(255,248,230,.8)}#faceoff .sd b{display:block;font:600 6.2vh/1 var(--fd);letter-spacing:.05em;color:#fff;text-transform:uppercase;text-shadow:0 .4vh 2vh rgba(0,0,0,.6)}#faceoff .sd span{display:block;font:500 1.6vh var(--fu);letter-spacing:.2em;color:#f3e6c4;margin-top:.6vh}
#faceoff .vs{justify-self:center;font:600 3.2vh var(--fd);letter-spacing:.2em;color:#0b0c0e;background:#e8c547;padding:1.2vh 1.6vh 1.2vh 2.2vh;box-shadow:0 0 5vh rgba(232,197,71,.55);animation:fo-v .5s .35s cubic-bezier(.3,1.6,.5,1) both}
#faceoff .meta{position:relative;margin-top:2.6vh;font:600 1.4vh var(--fu);letter-spacing:.5em;color:var(--gold);animation:fo-in .5s .6s both;text-transform:uppercase}
#faceoff .go{position:relative;margin-top:2vh;font:600 2vh var(--fd);letter-spacing:.42em;color:#fff3d2;padding:1vh 3vh;border:1px solid rgba(232,197,71,.6);background:rgba(10,11,13,.6);animation:fo-in .5s 1.1s both;text-transform:uppercase}
@keyframes fo-l{from{transform:translateX(-60%);opacity:0}}@keyframes fo-r{from{transform:translateX(60%);opacity:0}}@keyframes fo-v{from{transform:scale(2.4);opacity:0}}@keyframes fo-in{from{opacity:0}}
body.rmo #faceoff *{animation:none!important}`;document.head.appendChild(st);
 const p=document.createElement('div');p.id='ngvs';p.setAttribute('aria-hidden','true');startEl.appendChild(p);
 const card=(f,lab)=>`<div class="fc" style="--c:${f?FLG[f]:'#8a7f63'}">${f?`<img src="${portrait(f)}" alt="">`:'<div class="q">?</div>'}<div><small>${escH(lab)}</small><b>${escH(f?FN(f):T('Random'))}</b><span>${escH(f?FACS[f].name:T('Chosen at deployment'))}</span></div></div>`;
 function ngvs(){if(!startEl.classList.contains('live'))return;const r=f=>f==='rnd'?null:f;const th=startEl.querySelector(`#thgrid [data-th="${TH.id}"]`)||startEl.querySelector('#thgrid .on'),im=th&&th.querySelector('i');const L=startEl.querySelector('[data-lvl].on'),li=L?+L.dataset.lvl:1;
  const top=PK.mode==='team'?`<div class="tm">${card(r(PK.t0),T('You · South'))}${card(r(PK.t2),T('Ally · North'))}</div><div class="vs"><i>VS</i></div><div class="tm">${card(r(PK.t1),T('Enemy · West'))}${card(r(PK.t3),T('Enemy · East'))}</div>`
   :`${card(r(PK.dy),T('You'))}<div class="vs"><i>VS</i></div>${card(r(PK.de),T('AI opponent'))}`;
  const rows=[[T('Difficulty'),`${escH(L?L.textContent.trim():'')}<span class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<=li?'on':''}"></i>`).join('')}</span>`]];
  if(SET.adaptAI&&PK.mode!=='team'){const ar=ADP.load(localStorage);rows[0]=[T('Difficulty'),`${escH(T('Match my level'))} <small class="sty">${escH(T('Adaptive rating'))} ${ar.r}${ar.n?` · ${ar.w}–${ar.d}–${ar.l}`:''}</small>`];}
  if(PK.mode!=='team'){const sty=(SET.aiStyle&&SET.aiStyle!=='auto')?SET.aiStyle:(PK.de&&PK.de!=='rnd'?PER.resolve('auto',PK.de):null);
   rows.push([T('AI personality'),sty?`${escH(T(PER.STYLES[sty].name))} <small class="sty">${escH(T(PER.STYLES[sty].tag))}</small>`:escH(T('By nation'))]);}
  if(PK.mode!=='team'){rows.push([T('Colour'),escH(onTx('[data-g=dc].on'))],[T('Rules'),escH(onTx('[data-g=rules].on'))],[T('Handicap'),escH(onTx('[data-g=odds].on'))]);}
  p.innerHTML=`<div class="k">${escH(T('Deployment briefing'))}</div>${top}<div class="bf"><div class="im" style="${im?escH(im.getAttribute('style')||''):''}"></div><div class="nm">${escH(th?(th.title||th.textContent).split(' — ')[0]:TH.name)}</div><dl>${rows.filter(x=>x[1]).map(([a,b])=>`<dt>${escH(a)}</dt><dd>${b}</dd>`).join('')}</dl></div>`;}
 startEl.addEventListener('click',()=>{setTimeout(ngvs,0);setTimeout(ngvs,220);});new MutationObserver(()=>startEl.classList.contains('live')&&setTimeout(ngvs,30)).observe(startEl,{attributes:true,attributeFilter:['class']});
 // face-off on Begin (duel quick match)
 let FO=null;function faceOff(){const o0=$('faceoff');o0&&o0.remove();if(MODE!=='duel'||(navigator.webdriver&&!/fx/.test(location.hash)))return;const me=fac[you],op=fac[you==='w'?'b':'w'];
  const o=document.createElement('div');o.id='faceoff';const L=startEl.querySelector('[data-lvl].on');
  const R=startEl.querySelector('[data-g=rules].on');const meta=[I18N.t(TH.name),L?L.textContent.trim():LEVELS[lvl].name,...(R&&R.dataset.v!=='std'?[R.textContent.trim()]:[])].map(escH).join(' &nbsp;·&nbsp; ');
  const first=you==='w'?T('Your move · you play white'):T('You play black · the AI moves first');
  o.innerHTML=`<div class="bd"></div><div class="band"><div class="sd l" style="--c:${FLG[me]}"><div><small>${escH(T('You'))}</small><b>${escH(FN(me))}</b><span>${escH(FACS[me].name)}</span></div><img src="${portrait(me)}" alt=""></div><div class="vs">VS</div><div class="sd r" style="--c:${FLG[op]}"><img src="${portrait(op)}" alt=""><div><small>${escH(T('AI opponent'))}</small><b>${escH(FN(op))}</b><span>${escH(FACS[op].name)}</span></div></div></div><div class="meta">${meta}</div><div class="go">${escH(first)}</div>`;
  document.body.appendChild(o);UIS&&UIS('reveal');const end=e=>{if(e&&e.type==='keydown'&&!/^(Shift|Control|Alt|Meta)$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();}if(o.classList.contains('out'))return;o.classList.add('out');removeEventListener('pointerdown',end,true);window.__foKey=null;setTimeout(()=>o.remove(),600);};
  addEventListener('pointerdown',end,true);window.__foKey=end;clearTimeout(FO);FO=setTimeout(end,SET.rmo?2200:3400);}
 $('begin').addEventListener('click',()=>{if(PK.mode==='team')return;let n=0;const w=()=>{const L=$('loadscr');if(L&&L.classList.contains('on')&&n++<40)return setTimeout(w,150);setTimeout(faceOff,n?260:0);};setTimeout(w,760);});
 Object.assign(window.__dbg,{ngvs:()=>{ngvs();return p.textContent;},faceOff});}
// ---------- 10.28 · campaign & world flow ----------
{window.__dbg&&Object.assign(__dbg,{endWin:()=>endGame(you,'RESIGNATION'),endLoss:()=>endGame(you==='w'?'b':'w','RESIGNATION')});}
{let OBJ=null;const st=document.createElement('style');st.textContent=`#opobj{position:fixed;left:18px;top:118px;z-index:6;max-width:330px;padding:8px 12px 9px;background:linear-gradient(90deg,rgba(12,10,6,.82),rgba(12,10,6,.35));border-left:2px solid #e8c66a;font:600 11px/1.45 'Oswald',sans-serif;letter-spacing:.08em;color:#e9dfc8;opacity:0;transform:translateX(-10px);transition:opacity .5s,transform .5s;pointer-events:none}#opobj.on{opacity:1;transform:none}#opobj b{display:block;font-size:9px;letter-spacing:.32em;color:#e8c66a;margin-bottom:3px}#opobj i{font-style:normal;color:#b9ad92;text-transform:none;letter-spacing:.02em;font-weight:400}
#endcard.p28 #endnew{background:rgba(0,0,0,.35);color:#e9dfc8;border:1px solid rgba(232,198,106,.35)}#endcard.p28 .p28p{color:#14100a!important;background:linear-gradient(180deg,#f1d390,#c99a48)!important;border:0!important}#p28prog{margin:1.2vh auto 0;width:300px;font:600 9px 'Oswald',sans-serif;letter-spacing:.3em;color:#cbbf9f;text-align:center}#p28prog div{height:3px;margin-top:5px;background:rgba(255,255,255,.12)}#p28prog div i{display:block;height:100%;background:#e8c66a;transition:width 1.2s .4s}#endh.p28s{font-size:clamp(28px,5.2vh,56px)!important;white-space:nowrap;letter-spacing:.12em!important}body.incut #opobj{opacity:0!important}`;document.head.appendChild(st);
const el=document.createElement('div');el.id='opobj';document.body.appendChild(el);
const _d=WHOST.duel;WHOST.duel=o=>{OBJ={h:'WORLD WAR · OBJECTIVE',t:o.title,g:'Win the battle to seize the region'};return _d(o);};
setInterval(()=>{let o=null;if(campOp)o={h:'OPERATION '+(OPS.indexOf(campOp)+1)+' / '+OPS.length,t:campOp.title||campOp.code,g:campOp.goal||campOp.brief};else if(OBJ&&WCUR)o=OBJ;const show=!!o&&!over&&startEl.style.opacity!=='1';if(o){const h=`<b>${o.h}</b>${String(o.t).toUpperCase()}<br><i>${o.g||''}</i>`;if(el.innerHTML!==h)el.innerHTML=h;}el.classList.toggle('on',show&&getComputedStyle(endEl).opacity<.1);},500);
const deco=()=>{const ec=endEl,nx=$('endnext'),h=$('endh');ec.classList.remove('p28');nx.classList.remove('p28p');$('p28prog')?.remove();$('p28map')?.remove();{const L=h.textContent.length>18;h.classList.toggle('p28s',L);h.style.setProperty('font-size',L?'clamp(28px,6vh,60px)':'','important');h.style.setProperty('letter-spacing',L?'.1em':'','important');h.style.whiteSpace=L?'nowrap':'';}const vis=nx.style.display!=='none';
 if(/OPERATION$/.test(nx.textContent)&&nx.dataset.op!=null){ec.classList.add('p28');if(vis)nx.classList.add('p28p');const d=cpDone().length,p=document.createElement('div');p.id='p28prog';p.innerHTML=`CAMPAIGN · ${d} / ${OPS.length} OPERATIONS<div><i style="width:0"></i></div>`;$('endsub').after(p);setTimeout(()=>{const i=p.querySelector('i');if(i)i.style.width=(100*d/OPS.length)+'%';},80);const m=document.createElement('button');m.id='p28map';m.className=$('endclose').className;m.textContent='CAMPAIGN MAP';m.onclick=()=>{const n=+nx.dataset.op;if(OPS[n]&&typeof cpSel!=='undefined')try{cpSel=n;}catch(e){}hideEnd();showMenu();setTimeout(()=>$('mcamp')?.click(),60);};nx.after(m);}
 else if(/WORLD WAR/.test(nx.textContent)&&vis){ec.classList.add('p28');nx.classList.add('p28p');const w=ec.dataset.res,r=[...ec.querySelectorAll('p')].find(x=>/^END OF SIMULATION$/.test(x.textContent.trim()));if(r)r.textContent=w==='win'?'VICTORY · REGION SECURED':w==='draw'?'STALEMATE · FRONT HOLDS':'DEFEAT · ASSAULT REPELLED';}};
let sig='';setInterval(()=>{const ec=endEl;if(getComputedStyle(ec).opacity<.05){sig='';return;}const k=$('endh').textContent+'|'+$('endnext').textContent+'|'+$('endnext').style.display;if(k!==sig){sig=k;try{deco();}catch(e){}}},250);
const _se=showEnd;showEnd=function(){OBJ=null;return _se.apply(this,arguments);};}

{const st=document.createElement('style');st.textContent=`@media (max-width:720px){#opobj{display:none}}@media (prefers-reduced-motion:reduce){#opobj,#p28prog i{transition:none!important}}body.rmo #opobj,body.rmo #p28prog i{transition:none!important}body.incut #lstip,body.incut .lsfoot{opacity:0!important;transition:none!important}#gwstory .gwsbox{cursor:pointer}`;document.head.appendChild(st);
$('opobj')?.setAttribute('aria-live','polite');$('opobj')?.setAttribute('role','status');
addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||getComputedStyle(endEl).opacity<.5)return;const b=endEl.querySelector('.p28p');if(b&&b.offsetParent&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName||'')){e.preventDefault();b.click();}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#gwstory .gwsbox');if(!b||e.target.closest('button'))return;const n=$('gwsnext');if(n&&n.style.display!=='none'&&!$('gwsopts').children.length)n.click();});}

// ---------- 10.29 · commander progression & HQ ----------
{const T=x=>x;const RK=['Recruit','Private','Corporal','Sergeant','Staff Sergeant','Lieutenant','Captain','Major','Lieutenant Colonel','Colonel','Brigadier','Major General','Lieutenant General','General','Field Marshal','Supreme Commander','Warlord','Legend','Grand Strategist','General of the Army'];
const rk=l=>RK[Math.min(RK.length,l)-1];
const nextU=l=>{const n=PG.UNLOCKS.filter(u=>u.lvl>l);if(!n.length)return null;const L=n[0].lvl;return {lvl:L,items:n.filter(u=>u.lvl===L)};};
const ins=l=>{const n=Math.min(3,1+Math.floor((l-1)/4)),star=l>=13;return `<span class="cmins${star?' st':''}">${star?'★'.repeat(Math.min(4,l-12>4?4:Math.ceil((l-12)/2))):'<i></i>'.repeat(n)}</span>`;};
const st=document.createElement('style');st.textContent=`.cmins{display:inline-flex;flex-direction:column;gap:2px;vertical-align:middle;margin-right:8px}.cmins i{display:block;width:22px;height:7px;border:2px solid #e8c66a;border-top:0;border-right:0;transform:rotate(-45deg) skew(0);border-radius:0 0 0 2px;margin:-1px 0}.cmins.st{flex-direction:row;color:#e8c66a;font-size:14px;letter-spacing:1px}
#hqplaque{position:absolute;right:2vw;bottom:3vh;width:300px;padding:12px 14px 13px;background:linear-gradient(180deg,rgba(14,12,8,.92),rgba(14,12,8,.78));border:1px solid rgba(232,198,106,.45);border-top:2px solid #e8c66a;font:500 11px/1.4 'Oswald',sans-serif;color:#e9dfc8;letter-spacing:.06em;pointer-events:none}
#hqplaque .k,.p29nx .k{font-size:9px;letter-spacing:.32em;color:#b9ad92}#hqplaque h3{margin:4px 0 6px;font:600 18px 'Oswald',sans-serif;letter-spacing:.08em;color:#f1d390;display:flex;align-items:center}#hqplaque h3 small,.p29card .rt small{margin-left:auto;font-size:11px;color:#cbbf9f}
.p29bar{height:5px;background:rgba(255,255,255,.12);margin:6px 0 4px;overflow:hidden}.p29bar s{display:block;height:100%;background:linear-gradient(90deg,#c99a48,#f1d390);text-decoration:none}.p29m{display:flex;justify-content:space-between;font-size:10px;color:#b9ad92}
.p29nx{margin-top:9px;padding-top:8px;border-top:1px solid rgba(232,198,106,.2)}.p29nx b{display:block;color:#e9dfc8;font-weight:600;font-size:12px;margin-top:2px}
.p29card{border:1px solid rgba(232,198,106,.35);background:rgba(232,198,106,.06);padding:1.2vh 1.2vw;font:500 1.5vh/1.45 'Oswald',sans-serif;color:#e9dfc8}.p29card .rt{font:600 2.2vh 'Oswald',sans-serif;color:#f1d390;letter-spacing:.08em;display:flex;align-items:center}
.nx29{display:inline-block;font:600 8px 'Oswald',sans-serif;letter-spacing:.3em;color:#14100a;background:#e8c66a;padding:3px 7px;position:absolute;right:84px;top:50%;transform:translateY(-50%);opacity:1}.cpo.pgnext29{position:relative;opacity:1!important;filter:none!important;border-color:rgba(232,198,106,.55)!important}.cpo.pgnext29 *{filter:none!important}.cpo.pgnext29 .nx29::after,.cpo.pgnext29 .nx29::before{display:none!important;content:none!important}.cpo.lock .nx29{filter:none}
@media (max-width:720px){#hqplaque{display:none}}`;document.head.appendChild(st);
const card=(p,lv,cls)=>{const pc=lv.next?Math.round(100*lv.into/lv.next):100,n=nextU(lv.lvl);return `<div class="${cls}"><div class="k">${T('SERVICE RECORD')}</div><h3 class="rt">${ins(lv.lvl)}<span style="text-transform:uppercase">${rk(lv.lvl)}</span><small>LV ${lv.lvl}</small></h3><div class="p29bar"><s style="width:${pc}%"></s></div><div class="p29m"><span>${lv.next?lv.into+' / '+lv.next+' XP':T('max level')}</span><span>${lv.lvl<RK.length?`<span>${T('Next rank')}</span>: <span>${rk(lv.lvl+1)}</span>`:''}</span></div>${n?`<div class="p29nx"><div class="k">${T('NEXT UNLOCK')} · LV ${n.lvl}</div><b>${n.items.map(u=>escH(T(u.name))).join(' · ')}</b></div>`:`<div class="p29nx"><div class="k">${T('ALL GEAR UNLOCKED')}</div><b>${T('Keep winning to climb the ranks.')}</b></div>`}</div>`;};
window.__rank29=l=>rk(l);window.__card29=()=>{const p=PG.load();return card(p,PG.levelOf(p.xp),'p29card');};
const _ho=hqOpen;hqOpen=function(){const r=_ho.apply(this,arguments);try{const p=PG.load(),lv=PG.levelOf(p.xp);let e=$('hqplaque');if(!e){e=document.createElement('div');e.id='hqplaque';$('hq').appendChild(e);}e.innerHTML=card(p,lv,'').replace(/^<div class="">|<\/div>$/g,'');}catch(e){console.error("p29",e)}return r;};
const _rp=renderProg;renderProg=function(){const r=_rp.apply(this,arguments);try{const p=PG.load(),lv=PG.levelOf(p.xp),B=$('pgbrief');B?.querySelector('.p29card')?.remove();const pl=B?.querySelector('.pglv');if(B){const d=document.createElement('div');d.innerHTML=card(p,lv,'p29card');if(pl){pl.replaceWith(d.firstChild);B.querySelector('.xpb')?.remove();}else B.prepend(d.firstChild);}
 const n=nextU(lv.lvl);document.querySelectorAll('#pglist .pgnext29').forEach(x=>x.classList.remove('pgnext29'));if(n)[...document.querySelectorAll('#pglist .cpo')].filter(x=>n.items.some(u=>x.textContent.includes(u.name.toUpperCase())||x.textContent.includes(u.name))).forEach(x=>{x.classList.add('pgnext29');const c=x;if(c&&!c.querySelector('.nx29'))c.insertAdjacentHTML('beforeend',`<span class="nx29">${T('NEXT')}</span>`);});}catch(e){console.error('p29',e)}return r;};}

// ---------- 10.30 · HQ comms desk ----------
{const _hu=hqUse;hqUse=function(id){if(id!=='comms')return _hu.apply(this,arguments);UIS&&UIS('click');HQ.panel='comms';
 hqPanel(`<h3>Comms Desk</h3>${window.__card29?__card29():''}<p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="b" id="hqcd">DAILY ORDERS</button><button class="b" id="hqcc">COMMANDER</button><button class="b" id="hqpx">CLOSE</button></p>`);
 const go=b=>e=>{e.stopPropagation();hqClose();setTimeout(()=>{const x=$(b);x&&x.click();},50);};$('hqcd').onclick=go('mbdaily');$('hqcc').onclick=go('mbprog');$('hqpx').onclick=e=>{e.stopPropagation();hqPanel(null);};};}

// ---------- 10.30 · settings detail panel, extras status chips, soundtrack cue cards ----------
{const st=document.createElement('style');st.textContent=`#setaside{position:fixed;z-index:30;width:min(30vw,400px);padding:2.2vh 1.6vw 2.4vh;background:linear-gradient(180deg,rgba(14,12,8,.94),rgba(14,12,8,.82));border:1px solid rgba(232,198,106,.3);border-top:2px solid #e8c66a;font:400 1.6vh/1.5 'Oswald',sans-serif;color:#d9d0bb;display:none;pointer-events:none}
#setaside.on{display:block}#setaside .k{font:600 1.1vh 'Oswald',sans-serif;letter-spacing:.32em;color:#b9ad92}#setaside h3{margin:.6vh 0 1vh;font:600 3vh/1.1 'Oswald',sans-serif;letter-spacing:.06em;color:#f1d390;text-transform:uppercase}
#setaside .v{display:inline-block;font:600 1.3vh 'Oswald',sans-serif;letter-spacing:.2em;padding:.4vh .8vw;border:1px solid #e8c66a;color:#f1d390;text-transform:uppercase}#setaside .c{display:inline-block;margin-left:.6vw;font:600 1.2vh 'Oswald',sans-serif;letter-spacing:.2em;padding:.45vh .7vw;text-transform:uppercase}
#setaside .c.h{background:#a8432f;color:#fff}#setaside .c.m{background:#8a6d2a;color:#fff}#setaside .c.l{background:#2f5a3a;color:#e6f2e6}#setaside p{margin:1.4vh 0 0}
.xchip{position:absolute;right:10px;bottom:10px;font:600 9px 'Oswald',sans-serif;letter-spacing:.22em;padding:3px 7px;border:1px solid rgba(232,198,106,.55);color:#f1d390;background:rgba(0,0,0,.35)}.mpc{position:relative}.xchip.new{background:#e8c66a;color:#14100a}
#sndcue{margin:1vh 0 0;padding:1.2vh 1vw;border-left:3px solid #e8c66a;background:rgba(232,198,106,.06);font:400 1.6vh/1.45 'Oswald',sans-serif;color:#d9d0bb}#sndcue b{display:block;font:600 2vh 'Oswald',sans-serif;letter-spacing:.12em;color:#f1d390;text-transform:uppercase}
body.sa30 #setaside.on~* #sethelp,body.sa30 #sethelp{visibility:hidden}#hqpanel[style*=block]~#hqplaque{display:none}@media (max-width:900px){#setaside{display:none!important}body.sa30 #sethelp{visibility:visible}}`;document.head.appendChild(st);
const T=x=>{try{return I18N.t(x)}catch(e){return x}};
// settings: a detail panel to the right of the list: name, current value, GPU cost and the full description
const A=document.createElement('div');A.id='setaside';A.setAttribute('aria-live','polite');document.body.appendChild(A);
const cost=l=>/preset|shadow|occlusion|depth of field|render scale|world detail|light shafts|stage lighting/i.test(l)?['h','High GPU cost']:/bloom|anti-alias|lens|pbr|grain|weather|lightning|grade|menu backdrop|capture cam|cinematic/i.test(l)?['m','Medium GPU cost']:/quality|detail|fps|resolution/i.test(l)?['m','Medium GPU cost']:null;
let cur=null;const show=r=>{const M=$('mset');if(!M||!M.classList.contains('on')||!r){A.classList.remove('on');return;}cur=r;const lab=r.querySelector('.slab')?.textContent||'',val=r.querySelector('.b.on')?.textContent||r.querySelector('input')?.value||'',tab=r.closest('.tabp')?.dataset.tabp||'',c=$('settabs')?.querySelector('.tab.on')?.dataset.tab===tab&&tab==='GRAPHICS'?cost(r.dataset.key+' '+lab):null;
 A.innerHTML=`<div class="k">${escH(T(tab)||tab)}</div><h3>${escH(lab)}</h3>${val?`<span class="v">${escH(val)}</span>`:''}${c?`<span class="c ${c[0]}">${T(c[1])}</span>`:''}<p>${escH(r.dataset.help||'')}</p>`;
 const R=M.getBoundingClientRect();A.style.left=(R.right+24)+'px';A.style.top=(R.top+Math.min(R.height*.22,140))+'px';A.classList.add('on');document.body.classList.add('sa30');};
document.addEventListener('mouseover',e=>{const r=e.target.closest&&e.target.closest('#mset .srow');if(r)show(r);});
document.addEventListener('focusin',e=>{const r=e.target.closest&&e.target.closest('#mset .srow');if(r)show(r);});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mset')){setTimeout(()=>{const t=e.target.closest('.tab');if(t){const p=document.querySelector('#mset .tabp.on .srow');show(p);}else show(cur&&cur.isConnected&&cur.offsetParent?cur:document.querySelector('#mset .tabp.on .srow'));},30);}},true);
const watch=(id,fn)=>{const el=$(id);if(!el)return;new MutationObserver(()=>fn(el.classList.contains('on'))).observe(el,{attributes:true,attributeFilter:['class']});};
watch('mset',on=>{if(on)setTimeout(()=>show(document.querySelector('#mset .tabp.on .srow')),60);else{A.classList.remove('on');document.body.classList.remove('sa30');}});
setInterval(()=>{if(A.classList.contains('on')&&!$('mset')?.classList.contains('on'))A.classList.remove('on');},500);
window.__setaside=()=>({on:A.classList.contains('on'),text:A.textContent});
// extras: live status chips on the cards
const chips=()=>{try{const set=(x,t,n)=>{const c=document.querySelector(`#xgrid .mpc[data-x="${x}"]`);if(!c)return;let e=c.querySelector('.xchip');if(!e){e=document.createElement('b');e.className='xchip';c.appendChild(e);}e.textContent=t;e.classList.toggle('new',!!n);};
 const a=ACH.load(),earned=ACH.ACH.filter(x=>a&&a.u&&a.u[x.id]).length;set('mach',`${earned} / ${ACH.ACH.length}`,0);
 const p=PG.load();set('mstat',`${p.games||0} ${T('MATCHES')}`,0);set('msnd',T('10 CUES'),0);
 let maps=0;try{maps=(JSON.parse(localStorage.getItem('usir.maps')||'[]')||[]).length}catch(e){}set('mmods',maps?`${maps} ${T('MAPS')}`:T('BUILT-IN'),0);
}catch(e){console.error('x30',e)}};
watch('mext',on=>{if(on)setTimeout(chips,40);});window.__chips30=chips;
// soundtrack: a cue card describing each audition state; shown on hover and after a click
const CUE={'CALM':'Opening and quiet positions. Soft pads and a slow pulse.','TENSE':'Pieces in contact. The bass walks and the pulse tightens.','CRISIS · CHECK':'A king in check. Percussion and war drums come in.','LOSING':'You are behind on material. Minor key, low strings.','WINNING':'You are ahead. Brass lead and a brighter harmony.','ENDGAME':'Few pieces left. Sparse, slow and exposed.','BATTLE DUEL':'A capture duel on the battlefield. Full percussion.','BRIEFING':'Mission briefings and cutscenes. Choir and low drones.','MAIN MENU':'The title theme.','STOP':'Silence the audition desk.'};
const cue=(k,play)=>{const S=$('sndb');if(!S)return;let c=$('sndcue');const anchor=[...S.querySelectorAll('button')].find(b=>(b.textContent||'').trim().toUpperCase()==='STOP');if(!c&&anchor){c=document.createElement('div');c.id='sndcue';anchor.parentElement.after(c);}if(!c)return;
 c.innerHTML=k?`<b>${escH(T(k))}${play?' · '+T('NOW AUDITIONING'):''}</b>${escH(T(CUE[k]||''))}`:`<b>${T('AUDITION DESK')}</b>${T('Pick a state to hear how the score changes. In a match the director moves between them on its own.')}`;};
const key=b=>{const t=(b.textContent||'').trim().toUpperCase();return CUE[t]?t:null;};
document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('#sndb button');if(b&&key(b))cue(key(b),false);});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#sndb button');if(b&&key(b))setTimeout(()=>cue(key(b)==='STOP'?null:key(b),key(b)!=='STOP'),20);});
watch('msnd',on=>{if(on)setTimeout(()=>cue(null),80);});}
// ================= 2.11 Memory Trainer: study a real master-game position, then rebuild it from memory =================
(function memCss(){const st=document.createElement('style');st.textContent=`
#menu #mmem{width:min(150vh,94vw)}#menu #mmem .cpw{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:2.2vh;height:auto;flex:1;min-height:0;overflow:visible}
#pmmodes{display:flex;flex-direction:column;gap:.7vh;min-height:0}
#pmmodes .vmc{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:5.2vh minmax(0,1fr) auto;column-gap:1.2vh;align-items:center;padding:1vh 1.3vh;background:rgba(10,12,14,.74);border:1px solid var(--line);border-left:3px solid transparent;transition:background .15s,border-color .15s}
#pmmodes .vmc em{grid-row:1/3;font:400 3vh/1 var(--fd);font-style:normal;color:var(--gold)}#pmmodes .vmc small{font:600 .95vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}
#pmmodes .vmc b{grid-column:2;font:600 1.5vh var(--fu);letter-spacing:.16em;text-transform:uppercase;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pmmodes .vmc span{grid-row:1/3;grid-column:3;text-align:right;font:600 .9vh var(--fu);letter-spacing:.2em;color:var(--mute);text-transform:uppercase}#pmmodes .vmc span b{display:block;font:400 2.4vh/1 var(--fd);color:var(--gold2);letter-spacing:.02em}
#pmmodes .vmc:hover,#pmmodes .vmc:focus-visible{background:rgba(216,179,106,.1);border-color:var(--line2)}#pmmodes .vmc.on{background:linear-gradient(90deg,rgba(216,179,106,.2),rgba(10,12,14,.8));border-color:var(--gold);border-left-color:var(--gold2)}
#pmmodes .vmc[disabled]{opacity:.45;cursor:default}
#pmopts{display:grid;grid-template-columns:auto 1fr;gap:.7vh 1.2vh;align-items:center;padding:1.1vh 1.3vh;background:rgba(10,12,14,.74);border:1px solid var(--line);margin-top:auto}
#pmopts small{font:600 .95vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase}#pmopts .seg{margin-left:0;justify-content:flex-end}#pmopts .seg .b{min-width:9vh;padding:.6vh 1.2vh;font-size:1.1vh}
#pmopts .seg .b.on{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}
#pmbw{position:relative;width:48vh;height:48vh;align-self:start}
#pmboard{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border:2px solid rgba(216,179,106,.65);box-shadow:0 1.4vh 4vh rgba(0,0,0,.65);user-select:none}
#pmboard i{position:relative;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:4.4vh;line-height:1;cursor:pointer;font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif;transition:box-shadow .12s}
#pmboard i.l{background:#dcc9a0}#pmboard i.d{background:#8f6d47}#pmboard i:hover{box-shadow:inset 0 0 0 .3vh rgba(255,255,255,.45)}
#pmboard i u{position:absolute;font:600 1.15vh var(--fu);text-decoration:none;letter-spacing:.04em;opacity:.8;pointer-events:none}#pmboard i u.rk{left:.4vh;top:.3vh}#pmboard i u.fl{right:.45vh;bottom:.2vh}
#pmboard i.l u{color:#8f6d47}#pmboard i.d u{color:#dcc9a0}#mmem.nocoord #pmboard i u{display:none}
#pmboard i.tg{box-shadow:inset 0 0 0 .55vh #5fd0ff,0 0 2vh rgba(95,208,255,.7);z-index:1}#pmboard i.ok{box-shadow:inset 0 0 0 .55vh #8fe0a0;z-index:1}#pmboard i.bad{box-shadow:inset 0 0 0 .55vh #ff6a5a;z-index:1}
#pmboard i.hop::after{content:'';width:1.6vh;height:1.6vh;border-radius:50%;background:rgba(20,22,26,.35)}#pmboard i.kn{color:#fbf6ea;text-shadow:0 0 .2vh #000,0 0 .2vh #000,0 .3vh .8vh rgba(0,0,0,.6)}
#pmboard i.fg{color:#ffcf5a;text-shadow:0 0 .2vh #000,0 0 1.2vh rgba(255,207,90,.8)}#pmboard i.tr{background-image:radial-gradient(circle,rgba(95,208,255,.45) 18%,transparent 20%)}
#pmboard.blind i{background:#1b1e22!important;cursor:default}#pmboard.blind i u{display:none}
#pmblind{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;pointer-events:none}#pmboard.blind+#pmblind{display:flex}
#pmblind small{font:600 1.1vh var(--fu);letter-spacing:.4em;color:var(--mute)}#pmblind b{font:400 14vh/1 var(--fd);color:var(--gold2);letter-spacing:.04em;text-shadow:0 1vh 3vh rgba(0,0,0,.7)}
#pmend{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1.2vh;background:rgba(6,8,10,.88);border:1px solid var(--gold);text-align:center;padding:3vh}
#pmend.on{display:flex}#pmend small{font:600 1.05vh var(--fu);letter-spacing:.4em;color:var(--gold)}#pmend h3{margin:0;font:400 5vh/1 var(--fd);color:var(--gold2);letter-spacing:.04em}
#pmend .vbig{font:400 11vh/1 var(--fd);color:var(--txt)}#pmend .vnb{font:600 1.2vh var(--fu);letter-spacing:.3em;color:#8fe0a0}#pmend .vnb:empty{display:none}
#pmend .vfx{display:grid;grid-template-columns:repeat(3,minmax(0,12vh));gap:.6vh}#pmend .vfx div{padding:.7vh;background:rgba(0,0,0,.4);border:1px solid var(--line)}#pmend .vfx small{display:block;color:var(--mute);font-size:.85vh;letter-spacing:.24em}#pmend .vfx b{font:400 2.4vh/1.1 var(--fd);color:var(--txt)}
#pmend .vgo{display:flex;gap:.8vh;margin-top:1vh}#pmend .vgo .b{margin:0;padding:1vh 2vh;font-size:1.15vh}#pmend .vgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}
#pmhud{display:flex;flex-direction:column;gap:1vh;min-height:0}
#pmhud .sec{padding:1.2vh 1.5vh;background:rgba(10,12,14,.74);border:1px solid var(--line)}
#pmhd small{display:block;font:600 1vh var(--fu);letter-spacing:.3em;color:var(--gold);text-transform:uppercase}#pmhd h3{margin:.4vh 0 .6vh;font:400 3.6vh/1 var(--fd);color:var(--gold2);letter-spacing:.03em;text-transform:uppercase}#pmhd p{margin:0;font:400 1.45vh/1.5 var(--fu);color:#d8d2c2}
#pmprompt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6vh;min-height:13vh;border-top:3px solid var(--gold)!important;text-align:center}
#pmprompt small{font:600 1vh var(--fu);letter-spacing:.34em;color:var(--mute);text-transform:uppercase}#pmprompt b{font:400 7vh/1 var(--fd);color:var(--txt);letter-spacing:.04em}#pmprompt.ok b{color:#8fe0a0}#pmprompt.bad b{color:#ff8a7a}
#pmtime{height:.7vh;background:rgba(255,255,255,.08);position:relative}#pmtime u{position:absolute;left:0;top:0;bottom:0;display:block;text-decoration:none;background:linear-gradient(90deg,#b8873a,#ffcf5a)}#pmtime.low u{background:linear-gradient(90deg,#b8473a,#ff7a5a)}
#pmstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6vh}#pmstats div{padding:.7vh 1vh;background:rgba(0,0,0,.35);border:1px solid var(--line)}#pmstats small{display:block;font:600 .85vh var(--fu);letter-spacing:.24em;color:var(--mute);text-transform:uppercase}#pmstats b{font:400 2.4vh/1.1 var(--fd);color:var(--txt)}
#pmans{display:grid;grid-template-columns:1fr 1fr;gap:.6vh}#pmans .b{margin:0;padding:1.4vh 0;font:400 3vh/1 var(--fd);letter-spacing:.08em;display:flex;align-items:center;justify-content:center;gap:1vh}#pmans .b kbd{font:600 1vh var(--fu);color:var(--mute);border:1px solid var(--line2);padding:.2vh .5vh}
#pmans .b.ok{border-color:#8fe0a0;color:#8fe0a0}#pmans .b.bad{border-color:#ff6a5a;color:#ff8a7a}#pmans:empty{display:none}
#pmgo{display:flex;gap:.8vh;justify-content:flex-end;margin-top:auto}#pmgo .b{margin:0;height:4.6vh;padding:0 2.2vh;font-size:1.2vh;letter-spacing:.24em}#pmgo .b.go{border-color:var(--gold);color:var(--gold2);background:rgba(216,179,106,.2)}#pmgo .b[hidden]{display:none}#pmgo[hidden]{display:none}#pmhd{position:relative}#pmhd #pmstop{position:absolute;right:1.2vh;top:1.2vh;margin:0;height:3.4vh;padding:0 1.6vh;font-size:1.05vh;letter-spacing:.24em}#pmhd #pmstop[hidden]{display:none}#pmhud.nm #pmprompt{min-height:9vh}#pmhud.nm #pmprompt b{font-size:5.6vh}#pmhud.nm #pmhd p{display:none}

#pmboard i.pw{color:#fbf6ea;text-shadow:0 0 .14vh #000,0 0 .14vh #000,0 .3vh .7vh rgba(0,0,0,.55)}#pmboard i.pb{color:#17191c;text-shadow:0 0 .14vh rgba(255,255,255,.55),0 .3vh .6vh rgba(0,0,0,.45)}
#pmboard.idle i{filter:saturate(.6) brightness(.55)}#pmboard.idle{cursor:default}
#pmboard i.miss{box-shadow:inset 0 0 0 .5vh #ffcf5a;z-index:1}#pmboard i.ghost{opacity:.5}#pmboard i.ghost.miss{opacity:1}#pmboard i.ghost.miss>span{opacity:.45}
#pmboard i s{position:absolute;right:.25vh;top:.15vh;font-size:1.9vh;text-decoration:none;line-height:1;opacity:.95}#pmboard i s.pw{color:#fbf6ea;text-shadow:0 0 .12vh #000,0 0 .12vh #000}#pmboard i s.pb{color:#17191c;text-shadow:0 0 .12vh #fff}
#pmboard.study{box-shadow:0 0 0 .4vh rgba(95,208,255,.35),0 1.4vh 4vh rgba(0,0,0,.65)}
#pmsrc{font:600 1.05vh var(--fu);letter-spacing:.26em;color:var(--mute);text-transform:uppercase;text-align:center;padding:.2vh 0}#pmsrc b{color:var(--gold2);font-weight:600}#pmsrc:empty{display:none}
#pmpal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.5vh}#pmpal:empty{display:none}
#pmpal button{all:unset;box-sizing:border-box;cursor:pointer;position:relative;height:5.4vh;display:flex;align-items:center;justify-content:center;font-size:3.6vh;font-family:'Segoe UI Symbol','DejaVu Sans','Noto Sans Symbols2',serif;border:1px solid var(--line);transition:border-color .12s,box-shadow .12s}
#pmpal button.pw{background:#8f6d47;color:#fbf6ea;text-shadow:0 0 .12vh #000,0 0 .12vh #000}#pmpal button.pb{background:#dcc9a0;color:#17191c;text-shadow:0 0 .12vh rgba(255,255,255,.55)}
#pmpal button.er{background:rgba(10,12,14,.8);color:#ff8a7a;font:600 1vh var(--fu);letter-spacing:.2em}
#pmpal button kbd{position:absolute;left:.3vh;bottom:.15vh;font:600 .85vh var(--fu);color:inherit;opacity:.7;text-shadow:none}
#pmpal button:hover{border-color:var(--line2)}#pmpal button.on{border-color:var(--gold2);box-shadow:inset 0 0 0 .3vh var(--gold2),0 0 1.4vh rgba(255,207,90,.45)}
#pmprompt b.g{font-size:4.4vh;color:var(--gold2)}#pmprompt b.pf{color:#8fe0a0}
#pmopts .sess{grid-column:1/3;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5vh;margin-bottom:.4vh}#pmopts .sess div{padding:.5vh .8vh;background:rgba(0,0,0,.35);border:1px solid var(--line)}#pmopts .sess small{display:block;font-size:.8vh}#pmopts .sess b{font:400 2.1vh/1.1 var(--fd);color:var(--txt)}
#pmhud .lg{display:flex;gap:1.6vh;justify-content:center;font:600 .95vh var(--fu);letter-spacing:.22em;color:var(--mute);text-transform:uppercase}#pmhud .lg i{display:inline-block;width:1.1vh;height:1.1vh;margin-right:.5vh;vertical-align:-.1vh;font-style:normal}
`;document.head.appendChild(st);})();
const VM={lvl:0,ph:'idle',q:null,built:{},sel:'wP',coords:true,seed:null,iv:0,end:0,t0:0,studyMs:0,res:null,rec:null,sess:{n:0,sum:0,perfect:0},pool:null,prev:null,R:null};
const memPane=mkPane('mmem','Memory Trainer',`<div id="pmmodes"></div><div id="pmbw"><div id="pmboard"></div></div><div id="pmhud"></div>`,'mext');
addExtra({id:'mmem',kicker:'TRAINING · MEMORY',title:'Memory Trainer',desc:'Study a position from a famous game for a few seconds, then rebuild it from memory on an empty board. Five levels from five pieces up to twenty-six, with saved bests.'});
$('mmemn').textContent='↑/↓ choose a level · Enter starts and confirms · K Q R B N P pick a piece (Shift for black) · X eraser · C coordinates · Esc stops';
const MEMG=c=>c?aGly(c[1].toLowerCase()):'';const MEMC=c=>c?(c[0]==='w'?'pw':'pb'):'';
const MEMSTART=(()=>{const b={};const back='RNBQKBNR';for(let f=0;f<8;f++){const F='abcdefgh'[f];b[F+'1']='w'+back[f];b[F+'2']='wP';b[F+'7']='bP';b[F+'8']='b'+back[f];}return b;})();
function memLvl(){return MEM.LEVELS[VM.lvl];}
function memPool(){if(!VM.pool)VM.pool=MEM.pool(Chess,MG.GAMES,MG.parse);return VM.pool;}
function memBoard(){const B=$('pmboard'),ph=VM.ph,q=VM.q;B.classList.toggle('idle',ph==='idle');B.classList.toggle('study',ph==='study');
 const marks=ph==='result'&&VM.res?VM.res.marks:null;let h='';
 for(let r=7;r>=0;r--)for(let f=0;f<8;f++){const s='abcdefgh'[f]+(r+1),light=(f+r)%2===1;let c=light?'l':'d',pc='',extra='';
  if(ph==='idle')pc=MEMSTART[s]||'';else if(ph==='study')pc=q.board[s]||'';else if(ph==='build')pc=VM.built[s]||'';
  else if(ph==='result'){const t=q.board[s],b=VM.built[s],m=marks[s];if(m==='ok')pc=t;else if(m==='bad'){pc=b;c+=' bad';if(t)extra=`<s class="${MEMC(t)}">${MEMG(t)}</s>`;}else if(m==='miss'){pc=t;c+=' ghost miss';}}
  if(pc)c+=' '+MEMC(pc);if(marks&&marks[s]==='ok')c+=' ok';
  const lab=(f===0?`<u class="rk">${r+1}</u>`:'')+(r===0?`<u class="fl">${'abcdefgh'[f]}</u>`:'');
  h+=`<i class="${c}" data-sq="${s}"><span>${MEMG(pc)}</span>${extra}${lab}</i>`;}
 B.innerHTML=h;}
function memFmt(ms){return (Math.max(0,ms)/1000).toFixed(1);}
function memModes(){const R=MEM.load(localStorage),busy=VM.ph==='study'||VM.ph==='build';const AE=document.activeElement,hadF=!AE||AE===document.body||!!(AE.closest&&AE.closest('#pmmodes .vmc'));
 $('pmmodes').innerHTML=MEM.LEVELS.map((L,i)=>{const r=R[L.id];return `<button class="vmc${i===VM.lvl?' on':''}" data-pm="${i}"${busy?' disabled':''}><em>0${i+1}</em><small>${L.n} PIECES · ${L.secs}s</small><b>${escH(L.name)}</b><span>BEST<b>${r&&r.runs?r.best+'%':'—'}</b></span></button>`;}).join('')+
 `<div id="pmopts"><div class="sess"><div><small>THIS SESSION</small><b>${VM.sess.n}</b></div><div><small>AVERAGE</small><b>${VM.sess.n?Math.round(VM.sess.sum/VM.sess.n)+'%':'—'}</b></div><div><small>PERFECT</small><b>${VM.sess.perfect}</b></div></div>
  <small>COORDINATES</small><div class="seg"><button class="b${VM.coords?' on':''}" data-pmco="1">SHOW</button><button class="b${VM.coords?'':' on'}" data-pmco="0">HIDE</button></div></div>`;
 memPane.classList.toggle('nocoord',!VM.coords);if(pane==='mmem'&&hadF&&!busy)navFocus($('pmmodes').querySelector('.vmc.on'),true);}
function memHud(){const L=memLvl(),ph=VM.ph,q=VM.q,H=$('pmhud');const placed=Object.keys(VM.built).length;const res=VM.res;
 let psub='',big='',bc='';if(ph==='idle'){psub='PRESS START';big=L.secs+'s';}else if(ph==='study'){psub='MEMORISE THE POSITION';big=memFmt(VM.end-performance.now());}
 else if(ph==='build'){psub='REBUILD THE POSITION';big=placed+' / '+q.n;}else{psub='ACCURACY · '+MEM.grade(res.pct);big=res.pct+'%';bc=res.perfect?'pf':'';}
 const src=q&&ph!=='build'&&ph!=='idle'?`FROM <b>${escH(q.name.toUpperCase())}</b> · AFTER <b>${escH(MEM.moveLabel(q.ply,q.san))}</b>`:'';
 const pal=ph==='build'?MEM.PIECES.filter(c=>c[0]==='w').map(c=>`<button class="pw${VM.sel===c?' on':''}" data-pmp="${c}" title="${c}"><kbd>${c[1]}</kbd>${MEMG(c)}</button>`).join('')+`<button class="er${VM.sel==='x'?' on':''}" data-pmp="x"><kbd>X</kbd>ERASE</button>`+MEM.PIECES.filter(c=>c[0]==='b').map(c=>`<button class="pb${VM.sel===c?' on':''}" data-pmp="${c}"><kbd>⇧${c[1]}</kbd>${MEMG(c)}</button>`).join('')+`<button class="er" data-pmp="clear"><kbd></kbd>CLEAR</button>`:'';
 const st=ph==='result'?[['PIECES',res.n],['CORRECT',res.right],['WRONG',res.wrong],['MISSING',res.missing]]:[['PIECES',q?q.n:L.n],['PLACED',ph==='build'?placed:'—'],['STUDY',ph==='result'||ph==='build'?memFmt(VM.studyMs)+'s':'—'],['BEST',(()=>{const r=MEM.load(localStorage)[L.id];return r&&r.runs?r.best+'%':'—';})()]];
 const go=ph==='idle'?`<button class="b go" id="pmstart">START</button>`:ph==='study'?`<button class="b go" id="pmready">READY · REBUILD</button>`:ph==='build'?`<button class="b go" id="pmcheck">CHECK POSITION</button>`:`<button class="b" id="pmlevels">CHOOSE LEVEL</button><button class="b go" id="pmnext">NEXT POSITION</button>`;
 const lg=ph==='result'?`<div class="lg"><span><i style="background:#8fe0a0"></i>CORRECT</span><span><i style="background:#ff6a5a"></i>WRONG</span><span><i style="background:#ffcf5a"></i>MISSED</span></div>`:'';
 const nb=ph==='result'&&VM.rec?(VM.rec.newBest?'NEW BEST':VM.rec.fastBest?'FASTEST PERFECT':''):'';
 const sig=JSON.stringify([VM.lvl,ph,q&&q.key,placed,VM.sel,res&&res.pct,nb,ph==='study'?0:big]);
 if(H.dataset.sig!==sig){H.dataset.sig=sig;
  H.innerHTML=`<div class="sec" id="pmhd"><small>LEVEL ${VM.lvl+1} · ${L.n} PIECES · ${L.secs}s</small><h3>${escH(L.name)}</h3><p>${escH(L.desc)}</p><button class="b" id="pmstop"${ph==='study'||ph==='build'?'':' hidden'}>STOP</button></div>
  <div class="sec ${ph==='result'?(res.pct>=70?'ok':res.pct<30?'bad':''):''}" id="pmprompt"><small>${psub}</small><b class="${bc}" id="pmbig">${escH(big)}</b>${nb?`<small class="nb" style="color:#8fe0a0">${nb}</small>`:''}</div>
  <div id="pmtime"><u></u></div><div id="pmsrc">${src}</div><div id="pmpal">${pal}</div>${lg}
  <div id="pmstats">${st.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
  <div id="pmgo">${go}</div>`;
  H.classList.toggle('nm',ph==='build');
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=e=>{e.stopPropagation();f();};};on('pmstart',memStart);on('pmready',memReady);on('pmcheck',memCheck);on('pmnext',memStart);on('pmstop',memStop);on('pmlevels',()=>{UIS('back');memIdle();});}
 const T=$('pmtime');const frac=ph==='study'?(VM.end-performance.now())/(L.secs*1000):ph==='idle'?1:0;T.firstElementChild.style.width=(100*Math.max(0,Math.min(1,frac)))+'%';T.classList.toggle('low',ph==='study'&&VM.end-performance.now()<3000);
 if(ph==='study'){const b=$('pmbig');if(b)b.textContent=memFmt(VM.end-performance.now());}}
function memRender(){memModes();memBoard();memHud();}
XRENDER.mmem=()=>{memRender();};
function memIdle(){clearInterval(VM.iv);VM.ph='idle';VM.q=null;VM.built={};VM.res=null;VM.rec=null;memRender();}
function memStart(){clearInterval(VM.iv);const L=memLvl();if(!VM.R||VM.seed!=null){VM.R=MEM.rng(VM.seed!=null?VM.seed:(Date.now()^Math.floor(Math.random()*1e9)));VM.seed=null;}
 const q=MEM.pick(memPool(),L,VM.R,VM.prev);q.n=MEM.count(q.board);VM.prev=q.key;VM.q=q;VM.built={};VM.res=null;VM.rec=null;VM.sel='wP';VM.ph='study';VM.t0=performance.now();VM.end=VM.t0+L.secs*1000;UIS('ok');
 VM.iv=setInterval(memTick,100);memRender();}
function memTick(){if(VM.ph!=='study'){clearInterval(VM.iv);return;}if(performance.now()>=VM.end){memReady();return;}memHud();}
function memReady(){if(VM.ph!=='study')return;clearInterval(VM.iv);VM.studyMs=Math.min(performance.now(),VM.end)-VM.t0;VM.ph='build';UIS('click');memRender();}
function memCheck(){if(VM.ph!=='build')return;const res=MEM.score(VM.q.board,VM.built);VM.res=res;VM.rec=MEM.record(localStorage,memLvl().id,res,VM.studyMs);VM.sess.n++;VM.sess.sum+=res.pct;if(res.perfect)VM.sess.perfect++;VM.ph='result';UIS(res.pct>=70?'ok':'click');memRender();}
function memStop(){clearInterval(VM.iv);UIS('back');memIdle();}
function memPlace(s,how){if(VM.ph!=='build')return;const cur=VM.built[s];if(how==='erase'||VM.sel==='x'){if(cur){delete VM.built[s];UIS('click');}}else if(cur===VM.sel){delete VM.built[s];UIS('click');}else{VM.built[s]=VM.sel;UIS('hover');}memBoard();memHud();}
$('pmbw').addEventListener('click',e=>{const t=e.target.closest('#pmboard>i[data-sq]');if(!t)return;e.stopPropagation();if(VM.ph!=='build'){if(VM.ph!=='study')UIS('deny');return;}memPlace(t.dataset.sq);});
$('pmbw').addEventListener('contextmenu',e=>{const t=e.target.closest('#pmboard>i[data-sq]');if(!t||VM.ph!=='build')return;e.preventDefault();e.stopPropagation();memPlace(t.dataset.sq,'erase');});
$('pmhud').addEventListener('click',e=>{const b=e.target.closest('[data-pmp]');if(!b)return;e.stopPropagation();const v=b.dataset.pmp;if(v==='clear'){VM.built={};UIS('back');memBoard();memHud();return;}VM.sel=v;UIS('click');memHud();});
$('pmmodes').addEventListener('click',e=>{const t=e.target;const m=t.closest('[data-pm]'),co=t.closest('[data-pmco]');if(!m&&!co)return;e.stopPropagation();
 if(VM.ph==='study'||VM.ph==='build'){UIS('deny');return;}
 if(m){const i=+m.dataset.pm;if(i===VM.lvl&&VM.ph==='idle'){memStart();return;}VM.lvl=i;UIS('click');memIdle();$('pmmodes').querySelector(`[data-pm="${i}"]`)?.focus();return;}
 if(co){VM.coords=co.dataset.pmco==='1';UIS('click');memModes();}});
function memKey(e){let R=false;if(pane!=='mmem'||!menuLive()||e.ctrlKey||e.metaKey||e.altKey)return false;if($('mconf').classList.contains('on'))return false;const t=e.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return false;
 const k=e.key,ph=VM.ph,stop=()=>{e.preventDefault();e.stopImmediatePropagation();R=true;};
 if(ph==='study'){if(k==='Escape'||k==='Backspace'){stop();memStop();return R;}if(k==='Enter'||k===' '){stop();memReady();return R;}if(/^(Arrow|Tab|[wasdqeWASDQE]$)/.test(k))stop();return R;}
 if(ph==='build'){if(k==='Escape'){stop();memStop();return R;}if(k==='Enter'){stop();memCheck();return R;}
  const u=k.toUpperCase();if('KQRBNP'.includes(u)&&k.length===1){stop();VM.sel=(e.shiftKey||k!==k.toLowerCase()?'b':'w')+u;UIS('click');memHud();return R;}
  if(u==='X'||k==='Delete'||k==='Backspace'){stop();VM.sel='x';UIS('click');memHud();return R;}
  if(/^(Arrow|Tab| |[wasdeWASDE]$)/.test(k))stop();return R;}
 if(k==='ArrowUp'||k==='ArrowDown'||k==='w'||k==='W'||k==='s'||k==='S'){stop();VM.lvl=(VM.lvl+(k==='ArrowUp'||k==='w'||k==='W'?-1:1)+MEM.LEVELS.length)%MEM.LEVELS.length;UIS('hover');memIdle();return R;}
 if(k==='Enter'||k===' '){const a=document.activeElement;if(a&&a.closest&&a.closest('#mmem .pfoot,#mmem .crumb,#pmopts'))return R;stop();memStart();return R;}
 if(k==='c'||k==='C'){stop();VM.coords=!VM.coords;UIS('click');memModes();return R;}
 if((k==='Escape'||k==='Backspace')&&ph==='result'){stop();UIS('back');memIdle();return R;}return R;}
window.__memKey=memKey;
{const _sp=showPane;showPane=function(id,q){if(id!=='mmem'&&(VM.ph==='study'||VM.ph==='build')){clearInterval(VM.iv);VM.ph='idle';VM.q=null;VM.built={};}const r=_sp(id,q);if(id==='mmem')setTimeout(()=>{if(pane==='mmem'&&VM.ph!=='study'&&VM.ph!=='build')navFocus($('pmmodes').querySelector('.vmc.on'),true);},45);return r;};}
Object.assign(window.__dbg,{mem:{state:()=>({lvl:memLvl().id,ph:VM.ph,q:VM.q?{...VM.q,board:{...VM.q.board}}:null,built:{...VM.built},sel:VM.sel,res:VM.res,rec:VM.rec,sess:{...VM.sess},coords:VM.coords,left:VM.ph==='study'?VM.end-performance.now():null,studyMs:VM.studyMs}),
 seed:s=>{VM.seed=s;VM.R=null;},level:i=>{VM.lvl=i;memIdle();},start:()=>memStart(),ready:()=>memReady(),place:(s,c)=>{const o=VM.sel;VM.sel=c;memPlace(s);VM.sel=o;},check:()=>memCheck(),idle:()=>memIdle(),setLeft:ms=>{VM.end=performance.now()+ms;},rec:()=>MEM.load(localStorage)}});
// 10.44 · while a large menu pane (Analysis Board, Memory Trainer, Updates …) covers most of the screen, the 3D backdrop only redraws twice a second
let coverLastR=0;function coverSkip(ms){if(!window.__paneCover||!menuLive()||window.__noCoverSkip)return false;if(ms-coverLastR>=500){coverLastR=ms;window.__coverDraws=(window.__coverDraws||0)+1;return false;}window.__coverSkips=(window.__coverSkips||0)+1;return true;}
{const _sp2=showPane;showPane=function(id,q){const r=_sp2.apply(this,arguments);window.__paneCover=0;if(id&&id!=='mmain')requestAnimationFrame(()=>{if(pane!==id)return;const el=$(id);if(!el)return;const b=el.getBoundingClientRect();window.__paneCover=(b.width*b.height)/(innerWidth*innerHeight)>.45?1:0;});return r;};}
addEventListener('resize',()=>{coverLastR=0;});

// ---------- 11.0 VFX 2.0: layered capture, check, promotion and checkmate effects ----------
// Quality: Low = a few extra sparks only (no new meshes, no screen pass); Medium = rings, beam, light flash; High+ = more particles
// and the screen-space shockwave. Reduced motion: no slow motion, no screen distortion, shorter and calmer effects.
const VFX={n:{cap:0,chk:0,promo:0,mate:0},live:0,objs:[]};
// effect tasks whose scheduler entry was dropped (new game, undo, field clear) still get cleaned up
const vfxAt=(dur,up,end)=>{let done=false;const e=()=>{if(done)return;done=true;end();};at(now,dur,up,e);VFX.objs.push([tasks[tasks.length-1],e]);};
function vfxSweep(){if(VFX.objs.length)VFX.objs=VFX.objs.filter(([tk,e])=>{if(tasks.includes(tk))return true;e();return false;});}
const vfxQ=()=>SET.gfx==='low'?0:(SET.ao?2:1),vfxRmo=()=>document.body.classList.contains('rmo');
const vfxRingMat=c=>new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(c)},op:{value:1},w:{value:.18}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,side:THREE.DoubleSide,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 col;uniform float op,w;varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;float a=exp(-pow((r-.86)/w,2.))+.25*smoothstep(.86,0.,r)*(1.-smoothstep(0.,.86,r))*0.;gl_FragColor=vec4(col*a*op,1.);}'});
const vfxPlane=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
function vfxRing(x,z,col,r0,r1,dur,y=.04,op=1.4){const m=new THREE.Mesh(vfxPlane,vfxRingMat(col));m.position.set(x,y,z);m.renderOrder=2;m.frustumCulled=false;scene.add(m);VFX.live++;
 vfxAt(dur,u=>{const k=1-(1-u)*(1-u);m.scale.setScalar(r0+(r1-r0)*k);m.material.uniforms.op.value=op*(1-u);m.material.uniforms.w.value=.12+.2*u;},()=>{scene.remove(m);m.material.dispose();VFX.live--;});}
const vfxBeamGeo=new THREE.CylinderGeometry(.34,.34,9,24,1,true).translate(0,4.5,0);
function vfxBeam(x,z,col,dur){const m=new THREE.Mesh(vfxBeamGeo,new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(col)},t:{value:0},op:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 col;uniform float t,op;varying vec2 vUv;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));float core=pow(f,1.6);float h=1.-vUv.y;float bands=.75+.25*sin(vUv.y*40.-t*14.);gl_FragColor=vec4(col*core*pow(h,1.4)*bands*op*1.6,1.);}'}));
 m.position.set(x,0,z);m.renderOrder=2;m.frustumCulled=false;scene.add(m);VFX.live++;
 vfxAt(dur,u=>{m.material.uniforms.t.value=u*dur;m.material.uniforms.op.value=Math.min(1,u*6)*(1-Math.max(0,(u-.55)/.45));m.scale.set(1+.6*u,Math.min(1,u*4),1+.6*u);},()=>{scene.remove(m);m.material.dispose();VFX.live--;});}
let vfxLight=null;function vfxFlash(x,z,col,i,dur){if(!vfxLight){vfxLight=new THREE.PointLight(col,0,6,1.6);scene.add(vfxLight);}vfxLight.color.set(col);vfxLight.position.set(x,1,z);
 vfxAt(dur,u=>{vfxLight.intensity=i*(1-u)*(1-u);},()=>{vfxLight.intensity=0;});}
// screen-space shockwave for checkmate (only enabled while it plays, so it costs nothing otherwise)
const shockPass=new ShaderPass({uniforms:{tDiffuse:{value:null},c:{value:new THREE.Vector2(.5,.5)},r:{value:0},amp:{value:0},asp:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 c;uniform float r,amp,asp;varying vec2 vUv;void main(){vec2 d=vUv-c;d.x*=asp;float l=length(d);float k=exp(-pow((l-r)/.045,2.))*amp;vec2 o=l>1e-4?d/l*k:vec2(0.);o.x/=asp;vec4 c0=texture2D(tDiffuse,vUv-o);c0.rgb+=vec3(1.,.9,.7)*k*1.5;gl_FragColor=c0;}'});
shockPass.tag='shock';shockPass.enabled=false;{const P=composer.passes,gi=P.indexOf(grade);composer.insertPass(shockPass,gi<0?P.length-1:gi);}
function vfxShock(pos,dur){const v=pos.clone().setY(.4).project(camera);shockPass.uniforms.c.value.set(v.x*.5+.5,v.y*.5+.5);shockPass.uniforms.asp.value=innerWidth/innerHeight;shockPass.enabled=true;
 vfxAt(dur,u=>{shockPass.uniforms.r.value=u*.9;shockPass.uniforms.amp.value=.03*(1-u);},()=>{shockPass.enabled=false;});}
const vfxHold=k=>{if(navigator.webdriver&&window.__vfxHold&&(!window.__vfxHoldOnly||window.__vfxHoldOnly===k))SLOW.unshift([now-.01,now+window.__vfxHold,.02]);};// test-only freeze for mid-effect screenshots
function vfxCapture(pos,big){vfxHold('cap');const q=vfxQ(),rm=vfxRmo();VFX.n.cap++;const n=[6,16,30][q]*(big?1.5:1);
 for(let i=0;i<n;i++){const a=rnd()*6.28,s=1.5+rnd()*(rm?1.5:3.5);sparks.emit(pos.x,.35,pos.z,Math.cos(a)*s,1.5+rnd()*3,Math.sin(a)*s,(q>1?.04:.03)+rnd()*.035,rnd()<.5?0xffb040:0xff7020,.35+rnd()*.35);}
 if(q<1)return;vfxRing(pos.x,pos.z,0xffa040,.2,big?2:1.5,rm?.35:.6,.04,1.8);if(!rm)vfxFlash(pos.x,pos.z,0xff9040,big?7:4,.4);
 for(let i=0;i<(q>1?8:4);i++)smoke.emit(pos.x+(rnd()-.5)*.3,.25,pos.z+(rnd()-.5)*.3,(rnd()-.5)*.15,.45+rnd()*.35,(rnd()-.5)*.15,.14+rnd()*.12,0x5a5550,2.2+rnd()*1.2);}
function vfxCheck(ksq){vfxHold('chk');const q=vfxQ(),rm=vfxRmo(),p=sqPos(ksq);VFX.n.chk++;if(q<1){for(let i=0;i<6;i++){const a=rnd()*6.28;sparks.emit(p.x,.2,p.z,Math.cos(a),1.5,Math.sin(a),.03,0xff3020,.4);}return;}
 vfxRing(p.x,p.z,0xff3a24,.3,1.1,.6,.05,1.6);if(!rm)at(now+.3,0,()=>{},()=>vfxRing(p.x,p.z,0xffb040,.3,1.4,.6,.05,1.1));vfxFlash(p.x,p.z,0xff4030,rm?2:5,.7);}
function vfxPromo(b){vfxHold('promo');const q=vfxQ(),rm=vfxRmo();VFX.n.promo++;if(q<1)return;vfxBeam(b.x,b.z,0xffe6a0,rm?1:1.6);vfxRing(b.x,b.z,0xffe080,.3,1.6,.8);vfxFlash(b.x,b.z,0xffe0a0,6,1);
 if(q>1)for(let i=0;i<28;i++){const a=i/28*6.28*3;at(now+i*.03,0,()=>{},()=>sparks.emit(b.x+Math.cos(a)*.35,.2,b.z+Math.sin(a)*.35,Math.cos(a)*.3,2.5+rnd(),Math.sin(a)*.3,.03,0xfff0b0,.7));}}
function vfxMate(kp,S){const q=vfxQ(),rm=vfxRmo();VFX.n.mate++;
 at(S,0,()=>{},()=>{vfxHold('mate');if(q>=1){vfxRing(kp.x,kp.z,0xffd080,.3,7,1.4,.06,1.8);vfxRing(kp.x,kp.z,0xff8040,.2,4,1,.07,1.2);vfxFlash(kp.x,kp.z,0xffc070,rm?4:10,1.2);}
  if(q>=1&&!rm)vfxShock(kp,1.1);dust(kp.x,kp.z,q>1?40:16,0xcdbb98);});
 if(!rm&&q>=1)SLOW.push([S-.05,S+.75,.35]);}
{const _ex=explode;explode=function(p){const pos=p&&p.position?p.position.clone():null,big=p&&p.userData&&(VAL[p.userData.type]>=5||p.userData.type==='k');const r=_ex.apply(this,arguments);try{if(pos)vfxCapture(pos,big);}catch(e){console.warn(e);}return r;};}
{const _ko=knockOff;knockOff=function(p){const pos=p&&p.position?p.position.clone():null,big=p&&p.userData&&(VAL[p.userData.type]>=5||p.userData.type==='k');const r=_ko.apply(this,arguments);try{if(pos)vfxCapture(pos,big);}catch(e){console.warn(e);}return r;};}
{const _pf=promoFx;promoFx=function(np,b){const r=_pf.apply(this,arguments);try{vfxPromo(b);}catch(e){console.warn(e);}return r;};}
{const _fn=finale;finale=function(mv){let ksq=null;try{const L=mv.color==='w'?'b':'w';for(const rr of G.board())for(const c of rr)if(c&&c.type==='k'&&c.color===L)ksq=c.square;}catch(e){}
 const S=now+1.5,r=_fn.apply(this,arguments);try{if(ksq)vfxMate(sqPos(ksq),S);}catch(e){console.warn(e);}return r;};}
{const _ap=applyMove;applyMove=function(o,byPlayer){const r=_ap.apply(this,arguments);try{if(r!==false&&MODE==='duel'&&G.inCheck()&&!G.isCheckmate()){const side=G.turn();let ksq=null;for(const rr of G.board())for(const c of rr)if(c&&c.type==='k'&&c.color===side)ksq=c.square;
  const end=(typeof DRM!=='undefined'&&DRM.end)||now+1;if(ksq)at(Math.max(now,end-.05),0,()=>{},()=>{if(!over&&G.inCheck()&&G.turn()===side)vfxCheck(ksq);});}}catch(e){console.warn(e);}return r;};}
window.__vfx=()=>({...VFX.n,live:VFX.live,shock:shockPass.enabled,q:vfxQ(),rmo:vfxRmo()});
// ===== 11.0 UI 2.0: menu opening sequence, sliding category indicator, layered parallax, HUD scaling =====
{const rm=()=>document.body.classList.contains('rmo')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const EZ='cubic-bezier(.16,1,.3,1)';const U2={x:0,y:0,tx:0,ty:0,raf:0,t:0,n:0};window.__ui2=U2;
 function ind(){const cats=document.querySelector('#menu .m4cats');if(!cats)return;let i=cats.querySelector('.ui2ind');if(!i){i=document.createElement('i');i.className='ui2ind';i.setAttribute('aria-hidden','true');cats.appendChild(i);}
  const on=cats.querySelector('.m4cat.on');if(!on||!on.offsetWidth){i.classList.remove('on');return;}i.style.left=on.offsetLeft+'px';i.style.width=on.offsetWidth+'px';i.classList.add('on');}
 function reveal(){const m=$('menu');if(!m||!m.classList.contains('live')||rm()||(navigator.webdriver&&!window.__ui2Anim))return;U2.n++;
  const seq=[['.mlogo .kick',0],['.mlogo h1 span',60,70],['.mlogo .lsub',260],['.m4fac',300],['.m4cat',340,55],['#mdeck',420],['#minfo',520],['.m4tick',600],['.mbar',640]];
  for(const [sel,d0,st] of seq)m.querySelectorAll(sel).forEach((e,k)=>{if(!e.offsetParent&&e.tagName!=='ASIDE')return;
   const side=sel==='#mdeck'||sel==='#minfo'?'3vh 0':sel==='.mbar'||sel==='.m4tick'?'0 2vh':'0 1.6vh';
   e.animate([{opacity:0,translate:side,filter:'blur(.5vh)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{duration:620,delay:d0+(st||0)*k,easing:EZ,fill:'backwards'});});}
 const L=[['.mlogo',.9],['#mmain',.45],['#mdeck',1.35],['#minfo',1.35]];
 function para(ts){const m=$('menu');const live=m&&m.classList.contains('live')&&!rm();const dt=Math.min(.1,(ts-(U2.t||ts))/1000);U2.t=ts;
  const k=1-Math.exp(-6*dt);U2.x+=((live?U2.tx:0)-U2.x)*k;U2.y+=((live?U2.ty:0)-U2.y)*k;
  if(m)for(const [s,d] of L){const e=m.querySelector(s);if(e)e.style.translate=Math.abs(U2.x)+Math.abs(U2.y)<1e-4?'':`${(-U2.x*d).toFixed(3)}vh ${(-U2.y*d).toFixed(3)}vh`;}
  if(live||Math.abs(U2.x)+Math.abs(U2.y)>1e-4)U2.raf=requestAnimationFrame(para);else{U2.raf=0;U2.t=0;}}
 addEventListener('mousemove',e=>{if(!menuLive()||rm())return;U2.tx=e.clientX/innerWidth-.5;U2.ty=e.clientY/innerHeight-.5;if(!U2.raf)U2.raf=requestAnimationFrame(para);},{passive:true});
 // the 3D backdrop moves the most: a small yaw/pitch on top of the menu camera shot
 {const mc=window.__menuCam;if(mc)window.__menuCam=function(dt){const r=mc.apply(this,arguments);if(r&&!rm()&&(U2.x||U2.y)){camera.rotateY(-U2.x*.03);camera.rotateX(-U2.y*.018);}return r;};}
 {const sm=showMenu;showMenu=function(){const r=sm.apply(this,arguments);try{reveal();requestAnimationFrame(ind);}catch(e){}return r;};}
 {const mc4=m4Cat;m4Cat=function(){const r=mc4.apply(this,arguments);try{requestAnimationFrame(ind);}catch(e){}return r;};}
 addEventListener('resize',()=>{ind();hudScale();});
 // 720p-4K: the HUD is sized in vh, so on short screens it gets small; lift it up to 20% below ~960 px of height
 function hudScale(){const f=Math.min(1.2,Math.max(1,960/innerHeight));U2.f=f;for(const id of ['hud','ui'])$(id)&&($(id).style.zoom=(SET.uis||1)*f);}
 {const ra=r3Apply;r3Apply=function(){const r=ra.apply(this,arguments);hudScale();return r;};}
 hudScale();if(menuLive()){requestAnimationFrame(ind);try{reveal();}catch(e){}}
 window.__ui2s=()=>({f:U2.f,ind:!!document.querySelector('#menu .ui2ind.on'),n:U2.n,px:+U2.x.toFixed(3),rm:rm()});}
// test/render hook: lets the offline WAV renderer (scratch/wav9.mjs) drive the same synth code
if(navigator.webdriver)window.__mkAudio=makeAudio;

// ---------- 11.0 · Settings 2.0: Cinematic preset, option tooltips, ambience volume, accessibility, key rebinding, controller options ----------
{const T2=x=>{try{return I18N.t(x)}catch(e){return x}};
 // new options (each with its description for the detail panel and tooltip)
 OPT.push(['AUDIO','ambv','Ambience volume',[[0,'0'],[.35,'35'],[.7,'70'],[1,'100']],'Loudness of the battlefield soundscape (wind, birds, radio chatter, fire crackle), separate from the effects volume.']);
 OPT.push(['ACCESS','txt','Larger text',[[1,'100%'],[1.15,'115%'],[1.3,'130%'],[1.5,'150%']],'Enlarges reading text (option names and descriptions, the move list, tips and messages) without changing the size of the rest of the interface.']);
 OPT.push(['ACCESS','hcui','High-contrast interface',[[false,'Off'],[true,'On']],'Solid black panels, white text and a thick yellow focus frame on menus and the HUD.']);
 OPT.push(['ACCESS','subbg','Subtitle background',[['none','None'],['dim','Dim'],['solid','Solid']],'The box behind subtitles and captions. Solid is easiest to read over bright explosions and snow.']);
 OPT.push(['ACCESS','subpos','Subtitle position',[['bottom','Bottom'],['top','Top']],'Where subtitles and captions appear on screen.']);
 OPT.push(['ACCESS','subcol','Speaker colours',[[true,'On'],[false,'Off']],'Shows each speaker\'s name in their nation\'s colour so you can tell who is talking at a glance.']);
 const PADA=[['hint','Hint'],['cine','Cinematic'],['flip','Flip'],['cmd','Commanders'],['coords','Coordinates'],['photo','Photo']];
 OPT.push(['CONTROLS','padx','Controller X / Square',PADA,'What the left face button does during a match.']);
 OPT.push(['CONTROLS','pady','Controller Y / Triangle',PADA,'What the top face button does during a match.']);
 OPT.push(['CONTROLS','padr3','Right stick click',PADA,'What clicking the right stick does during a match.']);
 OPT.push(['CONTROLS','pswap','Confirm button',[[false,'A / Cross'],[true,'B / Circle']],'Swaps confirm and back, for players used to Nintendo-style or Japanese layouts.']);
 OPT.push(['CONTROLS','psens','Camera speed',[[.5,'50%'],[1,'100%'],[1.5,'150%'],[2,'200%']],'How fast the right stick orbits the camera.']);
 OPT.push(['CONTROLS','pinv','Invert camera Y',[[false,'Off'],[true,'On']],'Pushing the right stick up tilts the camera down instead of up.']);
 OPT.push(['CONTROLS','pdz','Stick dead zone',[[.1,'Small'],[.2,'Medium'],[.3,'Large']],'How far a stick has to move before it counts. Raise it if the cursor or camera drifts on a worn controller.']);
 for(const [k,v] of Object.entries({ambv:1,txt:1,hcui:false,subbg:'dim',subpos:'bottom',subcol:true,padx:'hint',pady:'cine',padr3:'flip',pswap:false,psens:1,pinv:false,pdz:.2}))if(SET[k]===undefined)SET[k]=v;
 // defaults: the base defaults, or the value an option was given at start when the player never changed it
 const DEF={};for(const [,k] of OPT)DEF[k]=(k in SETUSR0)?(k in SETDEF0?SETDEF0[k]:undefined):SET[k];Object.assign(DEF,{gfx:SET.gfxAuto||DEF.gfx});
 window.__setdef=()=>({...DEF});
 // more rebindable actions, all with their default keys
 for(const a of [['hint','Hint','h'],['coords','Coordinates','x'],['speed','Animation speed','s'],['sound','Sound on / off','m'],['nvg','Night vision','n'],['bars','Letterbox','l'],['photo','Photo mode','o'],['show','Showcase camera','z']])if(!KEYACT.find(x=>x[0]===a[0]))KEYACT.push(a);
 function padAct(a){const B={hint:'bhint',cine:'bcine',flip:'bflip',cmd:'bcmd',coords:'bcoord'}[a];if(B&&$(B)){$(B).click();return;}const k=KEYACT.find(x=>x[0]===a);if(k){const n=new KeyboardEvent('keydown',{key:k[2],bubbles:true});n.__r3=1;document.body.dispatchEvent(n);}}
 window.padAct=padAct;
 // cinematic preset also turns on the film look outside the graphics keys
 {const so=setOpt;setOpt=function(k,v){so(k,v);if(k==='gfx'&&v==='cine'){for(const [a,b] of [['grain',true],['bars',true],['capcam','all']])if(SET[a]!==b)so(a,b);}
   if(['txt','hcui','subbg','subpos','subcol'].includes(k))s2Apply();if(k==='ambv'||k==='voice'||k==='ui')applyVol();saveSet();};}
 function s2Apply(){const b=document.body,R=document.documentElement;R.style.setProperty('--txtz',SET.txt||1);b.classList.toggle('txtl',(SET.txt||1)>1);b.classList.toggle('hcui',!!SET.hcui);b.dataset.subbg=SET.subbg;b.dataset.subpos=SET.subpos;b.classList.toggle('subnc',SET.subcol===false);}
 const st=document.createElement('style');st.textContent=`body.txtl #setlist .slab{font-size:calc(1.45vh*var(--txtz))!important;letter-spacing:.14em;line-height:1.2}body.txtl #sethelp{font-size:calc(1.6vh*var(--txtz))!important}body.txtl #setaside p{font-size:calc(1.6vh*var(--txtz))}body.txtl #setaside h3{font-size:calc(3vh*var(--txtz))}body.txtl #moves{font-size:calc(1.5vh*var(--txtz))!important}body.txtl .stip{font-size:calc(1.35vh*var(--txtz))}body.txtl #r3o p{font-size:calc(1.6vh*var(--txtz))}
body.hcui .mpanel,body.hcui #setaside,body.hcui #hud>div,body.hcui #r3o .r3b{background:#000!important;color:#fff!important;border-color:#fff!important;backdrop-filter:none!important}
body.hcui .slab,body.hcui #sethelp,body.hcui #setaside p,body.hcui #setaside .k,body.hcui .tab{color:#fff!important;opacity:1!important}
body.hcui .b.on{background:#ffd400!important;color:#000!important;border-color:#ffd400!important}body.hcui :focus-visible,body.hcui .kf,body.hcui .rowf{outline:3px solid #ffd400!important;outline-offset:2px}
body[data-subbg=none] #subs .sl{background:none!important;border-color:transparent!important;box-shadow:none!important}body[data-subbg=solid] #subs .sl{background:#000!important;border-color:#000!important}
body[data-subpos=top] #subs{top:9vh!important;bottom:auto!important}body.subnc #subs .sl b{color:#fff!important}
.stip{position:fixed;z-index:80;max-width:min(26vw,340px);padding:.7vh .8vw;background:rgba(10,9,6,.96);border:1px solid rgba(232,198,106,.6);color:#efe6cf;font:400 1.35vh/1.4 'Oswald',sans-serif;letter-spacing:.03em;pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .14s,transform .14s;box-shadow:0 .6vh 2vh rgba(0,0,0,.55)}
.stip.on{opacity:1;transform:none}.stip b{color:#f1d390;font-weight:600;letter-spacing:.1em;text-transform:uppercase;margin-right:.5vw}.stip i{display:block;font-style:normal;color:#b9ad92;font-size:1.15vh;letter-spacing:.18em;text-transform:uppercase;margin-top:.4vh}
body.rmo .stip{transition:none;transform:none}body.hcui .stip{background:#000;border-color:#fff;color:#fff}
#setlist .srow.chg .slab::after{content:'';display:inline-block;width:.6vh;height:.6vh;margin-left:.6vw;border-radius:50%;background:#e8c66a;vertical-align:middle}
#setlist .srow[data-key^=pad] .seg .b{padding-left:.45vw;padding-right:.45vw;letter-spacing:.06em;white-space:nowrap}#setlist .kbh{margin:2.2vh 0 .6vh;font:600 1.2vh 'Oswald',sans-serif;letter-spacing:.32em;color:#b9ad92;text-transform:uppercase}#setlist .kbk{min-width:5.2vw;font-family:'Oswald',sans-serif;letter-spacing:.12em}#setlist .kbk.wait{background:#e8c66a;color:#14100a}`;document.head.appendChild(st);
 // value tooltips: a short line about the exact choice under the pointer or focus
 const VT={gfx:{low:'Fastest. No shadows filtering, AO, bloom or post effects.',med:'Balanced for laptops and integrated graphics.',high:'Ambient occlusion and cinematic depth of field.',ultra:'4096 soft shadows and AgX tone mapping (RX 5700 XT class).',epic:'Ultra plus SMAA and the lens package.',cine:'Epic plus always-on depth of field, filmic tone, grain, letterbox and every-capture cam.',custom:'Your own mix of the options below.'},
  cb:{off:'Standard highlight colours.',protan:'Red-weak palette (Okabe-Ito blue, orange, yellow).',deutan:'Green-weak palette (Okabe-Ito blue, orange, yellow).',tritan:'Blue-weak palette (red, teal, pink).',mono:'Brightness and shapes only: works without any colour vision.'},
  subbg:{none:'Text with a shadow only.',dim:'Semi-transparent box.',solid:'Opaque black box.'}};
 const tip=document.createElement('div');tip.className='stip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);let tipT=0,tipEl=null;
 const vlab=(k,v)=>{const o=OPT.find(x=>x[1]===k);const e=o&&o[3].find(x=>JSON.stringify(x[0])===JSON.stringify(v));return e?e[1]:(v===undefined?'':String(v));};
 function tipFor(el){const r=el.closest('#mset .srow');if(!r)return null;const k=r.dataset.key;if(!k)return null;const lab=r.querySelector('.slab')?.textContent||'';
  if(el.dataset&&el.dataset.set){const v=JSON.parse(el.dataset.val);const vt=VT[k]&&VT[k][v];const isD=JSON.stringify(DEF[k])===JSON.stringify(v);return `<b>${escH(el.textContent)}</b>${escH(vt?T2(vt):'')}${isD?`<i>${T2('Default')}</i>`:''}`;}
  const d=DEF[k];return `<b>${escH(lab)}</b>${escH(r.dataset.help||'')}${d!==undefined?`<i>${T2('Default')}: ${escH(T2(vlab(k,d)))}</i>`:''}`;}
 function tipShow(el){clearTimeout(tipT);const h=tipFor(el);if(!h){tipHide();return;}tipEl=el;tipT=setTimeout(()=>{if(!el.isConnected||!$('mset')?.classList.contains('on'))return;tip.innerHTML=h;const R=el.getBoundingClientRect();tip.style.left='0px';tip.style.top='0px';tip.classList.add('on');const w=tip.offsetWidth,hh=tip.offsetHeight;let x=Math.min(innerWidth-w-8,Math.max(8,R.left+R.width/2-w/2)),y=R.top-hh-8;if(y<8)y=R.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px';},el.matches(':focus-visible')?120:450);}
 function tipHide(){clearTimeout(tipT);tipEl=null;tip.classList.remove('on');}
 document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('#mset .srow [data-set],#mset .srow .slab');if(el){if(el!==tipEl)tipShow(el);}else if(tipEl)tipHide();});
 document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('#mset .srow [data-set]');if(el)tipShow(el);else tipHide();});
 document.addEventListener('pointerdown',tipHide,true);addEventListener('keydown',e=>{if(e.key==='Escape')tipHide();});
 window.__stip=()=>({on:tip.classList.contains('on'),text:tip.textContent});
 // settings list: changed-from-default dots, inline keyboard bindings under CONTROLS
 const kname=k=>({' ':'Space'}[k]||k.toUpperCase());let kbw=null;
 window.__kbCap=e=>{if(!kbw)return;e.preventDefault();e.stopImmediatePropagation();const a=kbw;if(e.key==='Escape'){kbw=null;window.__kbWait=0;renderSettings(true);return;}
  const k=e.key.length===1?e.key.toLowerCase():null;if(!k||!/[a-z0-9]/.test(k))return;for(const x of KEYACT)if(kbKey(x[0])===k&&x[0]!==a)KB[x[0]]=kbKey(a);KB[a]=k;for(const x of KEYACT)if(KB[x[0]]===x[2])delete KB[x[0]];
  localStorage.setItem('usir.keys',JSON.stringify(KB));kbw=null;window.__kbWait=0;UIS&&UIS('tab');renderSettings();navFocus($('setlist').querySelector(`[data-kb="${a}"]`));};
 {const rs=renderSettings;renderSettings=function(){const r=rs.apply(this,arguments);try{
  if(tipEl&&!tipEl.isConnected)tipHide();
  for(const row of document.querySelectorAll('#setlist .srow[data-key]')){const k=row.dataset.key;row.classList.toggle('chg',DEF[k]!==undefined&&JSON.stringify(DEF[k])!==JSON.stringify(SET[k]));}
  const p=document.querySelector('#setlist [data-tabp="CONTROLS"]');if(p){const h=document.createElement('div');h.className='kbh';h.textContent=T2('Keyboard');p.appendChild(h);
   for(const [a,l,d] of KEYACT){const row=document.createElement('div');row.className='srow'+(KB[a]&&KB[a]!==d?' chg':'');row.dataset.navrow='opt';row.dataset.help=T2('Press the button, then the key you want. A key that is already taken swaps with this action. Esc cancels.')+' '+T2('Default')+': '+kname(d);row.dataset.kbrow=a;
    row.innerHTML=`<span class="slab">${escH(T2(l))}</span>`;const box=document.createElement('div');box.className='seg';const b=document.createElement('button');b.className='b kbk'+(kbw===a?' wait on':'');b.dataset.kb=a;b.textContent=kbw===a?T2('Press a key…'):kname(kbKey(a));
    b.addEventListener('click',e=>{e.stopPropagation();kbw=a;window.__kbWait=1;renderSettings(true);navFocus($('setlist').querySelector(`[data-kb="${a}"]`));});box.appendChild(b);row.appendChild(box);p.appendChild(row);}
   const row=document.createElement('div');row.className='srow';row.dataset.navrow='opt';row.dataset.help=T2('Every keyboard shortcut goes back to its original key.');row.innerHTML=`<span class="slab">${T2('Reset key bindings')}</span>`;const box=document.createElement('div');box.className='seg';const b=document.createElement('button');b.className='b';b.dataset.kbreset=1;b.textContent=T2('Reset');
   b.addEventListener('click',e=>{e.stopPropagation();KB={};localStorage.removeItem('usir.keys');UIS&&UIS('tab');renderSettings();});box.appendChild(b);row.appendChild(box);p.appendChild(row);}
  }catch(e){console.error('s2',e);}return r;};}
 s2Apply();applyVol();
 Object.assign(window.__dbg,{s2:()=>({ambv:SET.ambv,amb:ambOut?ambOut.gain.value:null,txt:SET.txt,hcui:SET.hcui,subbg:SET.subbg,subpos:SET.subpos,kb:{...KB},padx:SET.padx,pswap:SET.pswap,gfx:SET.gfx,dof:SET.dof,tm:SET.tm,grain:SET.grain,bars:SET.bars,capcam:SET.capcam}),padAct});}

// ---------- 11.0 · engraved board coordinates (optional style) ----------
{OPT.push(['GRAPHICS','coordStyle','Coordinate style',[['pixel','Pixel'],['engraved','Engraved']],'Pixel: the classic bright pixel letters. Engraved: letters cut into the board frame with gold-leaf fill, lit by the scene like the rest of the table.']);
 if(SET.coordStyle===undefined)SET.coordStyle='pixel';
 const ENG={};const engTex=txt=>{if(ENG[txt])return ENG[txt];const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.font=`700 ${txt.length>1?74:92}px Oswald, 'Arial Narrow', sans-serif`;
  const at=(dx,dy,st)=>{g.fillStyle=st;g.fillText(txt,S/2+dx,S/2+4+dy);};
  at(0,-4,'rgba(20,12,4,.9)');at(0,4,'rgba(255,240,205,.45)');const gr=g.createLinearGradient(0,S*.25,0,S*.75);gr.addColorStop(0,'#f2d890');gr.addColorStop(.55,'#b88a3a');gr.addColorStop(1,'#7a5520');at(0,0,gr);
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(30,18,6,.55)';g.fillRect(0,0,S,S*.42);g.globalCompositeOperation='source-over';at(0,-1.5,'rgba(0,0,0,0)');
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;return ENG[txt]=t;};
 function coordRestyle(){for(const m of coordMeshes){const u=m.userData;if(!u.lab)continue;if(!u.m0)u.m0=m.material;
   if(SET.coordStyle==='engraved'){if(!u.m1)u.m1=new THREE.MeshStandardMaterial({map:engTex(u.lab),transparent:true,alphaTest:.15,roughness:.42,metalness:.65,depthWrite:false});m.material=u.m1;m.scale.setScalar(.92);}
   else{m.material=u.m0;m.scale.setScalar(1);}}}
 {const bb=buildBoard;buildBoard=function(){const r=bb.apply(this,arguments);try{coordRestyle();}catch(e){console.warn(e);}return r;};}
 {const so=setOpt;setOpt=function(k,v){so(k,v);if(k==='coordStyle'){coordRestyle();saveSet();}};}
 try{coordRestyle();}catch(e){}
 Object.assign(window.__dbg,{coordStyle:()=>({style:SET.coordStyle,n:coordMeshes.length,eng:coordMeshes.filter(m=>m.material&&m.material.isMeshStandardMaterial).length})});}

// ======================= 12.0 MATCH MY LEVEL =======================
{const _ng=newGame;newGame=function(side,fen,...r){let arm=ADQ&&!!SET.adaptAI&&!fen;ADQ=false;try{if(typeof VAR!=='undefined'&&VAR&&VAR.id!=='std')arm=false;}catch(e){}
  if(window.__adArm){arm=!!SET.adaptAI;window.__adArm=false;}
  ADG=arm?{elo:ADP.load(localStorage).r,done:false}:null;return _ng.call(this,side,fen,...r);};
 const _ai=askAI;askAI=function(...a){if(!ADG||MODE!=='duel'||NET||(typeof GT!=='undefined'&&GT))return _ai.apply(this,a);
  const o=LEVELS[lvl];LEVELS[lvl]={...o,...ADP.engFor(ADG.elo),name:'ADAPTIVE '+ADG.elo};if(!('rand' in ADP.engFor(ADG.elo)))delete LEVELS[lvl].rand;try{return _ai.apply(this,a);}finally{LEVELS[lvl]=o;}};
 const _eg=endGame;endGame=function(W,reason){const r=_eg.apply(this,arguments);try{const g=ADG;if(g&&!g.done&&MODE==='duel'&&!NET){g.done=true;const plies=G.history().length;
   if(plies>=4){const res=W==null?'draw':W===you?'win':'loss',s=ADP.load(localStorage),d=ADP.record(s,res,g.elo);ADP.save(localStorage,s);
    window.__adEnd={res,...d,games:s.n};setTimeout(()=>{try{wxToast(`MATCH MY LEVEL · RATING ${d.after} (${d.delta>=0?'+':''}${d.delta})`);}catch(e){}},1600);}}}catch(e){console.warn('adapt',e);}return r;};
 Object.assign(window.__dbg,{adapt:{state:()=>({g:ADG&&{...ADG},s:ADP.load(localStorage),end:window.__adEnd||null,hum:window.__humErr||0}),arm:()=>{window.__adArm=true;},eng:e=>ADP.engFor(e),finish:W=>endGame(W,'TEST')}});}

// ======================= 12.0 TACTICS PACK TRAINER =======================
let TK=null,tkNext=false,tkSel=0;
function renderTac(){const L=$('aclist');if(!L)return;const s=TP.load(localStorage);L.innerHTML='';
 L.insertAdjacentHTML('beforeend',`<div id="acrank"><b>${s.r}<small style="font-size:1.6vh;color:var(--mute)"> ${s.n<10?'?':''}</small></b><span>PUZZLE RATING<strong>${s.n?`${s.ok} of ${s.n} solved`:'Unrated'}</strong></span><em>BEST STREAK ${s.best} · ${TPACK.length} PUZZLES</em></div>`);
 TP.THEMES.forEach(([id,name],i)=>{const n=id==='all'?TPACK.length:TPACK.filter(p=>p.th===id).length,t=id==='all'?{n:s.n,ok:s.ok}:(s.th[id]||{n:0,ok:0});const b=document.createElement('button');
  b.className='aco b'+(i===tkSel?' cur':'')+(t.n?' done':'');b.dataset.tk=id;b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small>${n} PUZZLES</small>${name}</span><b class="rub"><small>SOLVED</small>${t.ok}/${t.n}</b>`;
  b.onclick=e=>{e.stopPropagation();UIS('select');tkSel=i;renderTac();};L.appendChild(b);});
 const [id,name]=TP.THEMES[tkSel];
 $('acbrief').innerHTML=`<div class="cpk">TACTICS PACK · ${name.toUpperCase()}</div><h3>${name}</h3><p>Real positions from real games. Your opponent has just moved: find the best reply and play the whole combination. Puzzles are picked close to your puzzle rating, which rises when you solve and falls when you miss.</p>
 <dl><dt>Your rating</dt><dd><b style="color:var(--gold2)">${s.r}</b>${s.n<10?' · provisional':''} · peak ${s.peak}</dd><dt>Streak</dt><dd>${s.streak} now · best ${s.best}</dd><dt>Checking</dt><dd>Every step must be the best move; the last move of a mate accepts any checkmate</dd><dt>Source</dt><dd>Lichess puzzle database (CC0), re-verified with Stockfish</dd></dl>
 <button class="b cpgo acgo" id="acgo">Start training</button>`;
 $('acnote').textContent=`${s.n} puzzle${s.n===1?'':'s'} played · rating ${s.r}`;
 $('acgo').onclick=e=>{e.stopPropagation();UIS('ok');const go=()=>tacStart(id);if(menuPaused())confirmBox('Tactics','Abandon this game?','Starting tactics training replaces the game in progress.','Abandon',go);else go();};}
function tkClear(){TK=null;}
function tacStart(theme='all'){acClear();try{rushClear();}catch(e){}startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('TACTICS PACK',()=>{TK={theme,s:TP.load(localStorage),n:0,solved:0,lvl};tacLoad();});}
const tkU=m=>({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]});
function tkAfter(fn,ms){setTimeout(function go(){if(!TK)return;if(busy)return setTimeout(go,80);fn();},ms);}
function tacLoad(){if(!TK)return;if(TK.deck)return mdLoad();const p=TP.pick(TPACK,TK.s,TK.theme);if(!p)return;const side=TP.playerSide(p),yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;
 TK.p=p;TK.ms=TP.moves(p);TK.i=1;TK.lock=true;TK.res=null;TK.hint=0;TK.hinted=false;tkNext=true;newGame(side,p.fen,yf,ef);setChapter('TACTICS · '+(TP.THEMES.find(t=>t[0]===p.th)||['',p.th])[1].toUpperCase());tkHud();
 setStatus('OPPONENT MOVES…');tkAfter(()=>{if(!TK||TK.p!==p)return;applyMove(tkU(TK.ms[0]),false);tkAfter(()=>{if(!TK||TK.p!==p)return;TK.lock=false;setStatus(`YOUR MOVE · FIND THE BEST MOVE FOR ${side==='w'?'WHITE':'BLACK'}`);tkHud();},300);},700);}
function tkHud(fl){if(!TK)return;let el=$('achud');if(!el){el=document.createElement('div');el.id='achud';document.body.appendChild(el);}
 if(TK.deck){const c=TK.p;el.innerHTML=`<small>MISTAKE DECK</small><div class="rut">${TK.dueLeft??'-'}<i>DUE</i></div><span>${c?`From your game ${escH(c.date)}${c.vs?' vs '+escH(c.vs):''} · you played ${escH(c.played)}`:''}</span><div class="acm"><i>${TK.solved} OF ${TK.n} RIGHT</i><span class="rux">${c?'BOX '+Math.min(c.box,MDK.MASTER)+' / '+MDK.MASTER:''}</span></div>`;
  if(fl){el.classList.remove('ok','bad');void el.offsetWidth;el.classList.add(fl);setTimeout(()=>el.classList.remove(fl),700);}return;}const p=TK.p,th=p?(TP.THEMES.find(t=>t[0]===p.th)||['',''])[1]:'';
 el.innerHTML=`<small>TACTICS PACK · ${th.toUpperCase()}</small><div class="rut">${TK.s.r}<i>RATING</i></div><span>Puzzle rated ${p?p.r:'-'} · ${Math.max(1,(TK.ms?TK.ms.length:2)/2)} move${(TK.ms?TK.ms.length:2)>2?'s':''}</span><div class="acm"><i>${TK.solved} OF ${TK.n} SOLVED</i><span class="rux">STREAK ${TK.s.streak}</span></div>`;
 if(fl){el.classList.remove('ok','bad');void el.offsetWidth;el.classList.add(fl);setTimeout(()=>el.classList.remove(fl),700);}}
function tkDone(win){const T=TK,p=T.p;if(T.deck){const d=MDK.load(localStorage),c=d.cards.find(x=>x.id===p.id);if(c){MDK.grade(d,c,win&&!T.hinted);MDK.save(localStorage,d);}T.n++;if(win)T.solved++;T.res={win,delta:0,before:0,after:0,box:c?c.box:0};window.__tkLast={id:p.id,win,hinted:!!T.hinted,deck:true,box:c?c.box:0};T.dueLeft=MDK.due(d).length;tkHud(win?'ok':'bad');UIS(win?'ok':'deny');return;}const r=TP.record(T.s,p,win,T.hinted);TP.save(localStorage,T.s);T.n++;if(win)T.solved++;T.res={win,...r};window.__tkLast={id:p.id,win,hinted:!!T.hinted,...r,rating:T.s.r};
 tkHud(win?'ok':'bad');UIS(win?'ok':'deny');}
{const _ng=newGame;newGame=function(...a){if(!tkNext)tkClear();tkNext=false;return _ng.apply(this,a);};}
{const _ai=askAI;askAI=function(...a){if(TK)return;return _ai.apply(this,a);};}
{const _fi=finale;finale=function(...a){if(TK)return;return _fi.apply(this,a);};}
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am.apply(this,arguments);try{if(r!==false&&TK&&byPlayer&&!TK.lock&&MODE==='duel'&&!TK.res){const T=TK,mv=lastMv,u=mv.from+mv.to+(mv.promotion||''),want=T.ms[T.i],last=T.i>=T.ms.length-1;T.lock=true;
  if(u===want||(last&&G.isCheckmate())){if(last||G.isCheckmate()){tkDone(true);setStatus(T.deck?`RIGHT · ${mv.san} · NEXT REVIEW ${T.res.box>=MDK.MASTER?'NEVER · MASTERED':'IN '+MDK.GAPS[T.res.box-1]+' DAY'+(MDK.GAPS[T.res.box-1]===1?'':'S')}`:`SOLVED · ${mv.san} · RATING ${T.s.r} (${T.res.delta>=0?'+':''}${T.res.delta})`);tkAfter(tacLoad,1500);}
   else{setStatus(`CORRECT · ${mv.san} · KEEP GOING`);const reply=T.ms[T.i+1];T.i+=2;tkAfter(()=>{if(TK!==T)return;applyMove(tkU(reply),false);tkAfter(()=>{if(TK!==T)return;T.lock=false;setStatus('YOUR MOVE · FIND THE NEXT MOVE');},200);},550);}}
  else{let san=want,bfen=null;try{G.undo();bfen=G.fen();const k=G.move(tkU(want));san=k.san;G.undo();G.move({from:mv.from,to:mv.to,promotion:mv.promotion});}catch(e){}
   const miss=()=>{tkDone(false);setStatus(T.deck?`NOT YET · ${mv.san} · THE BEST MOVE WAS ${san} · BACK TOMORROW`:`MISSED · ${mv.san} · THE BEST MOVE WAS ${san} · RATING ${T.s.r} (${T.res.delta})`);tkAfter(tacLoad,2600);};
   if(T.deck&&last&&bfen&&T.p&&mv.san!==T.p.played)mdAlt(T,mv,san,bfen,want,miss);else miss();}}}catch(e){console.warn('tactics',e);}return r;};}
// 12.0: a Mistake Deck answer the engine rates as good as the best move also counts. Both positions are searched the same way.
async function mdAlt(T,mv,bestSan,bfen,want,miss){setStatus(`CHECKING · ${mv.san}…`);const ufen=G.fen();let ok=false,loss=null;
 try{const bf=new Chess(bfen);bf.move(tkU(want));const to=ms=>new Promise(r=>setTimeout(()=>r(null),ms));
  const eB=await Promise.race([coAnalyse(bf.fen()),to(9000)]);const eU=eB&&await Promise.race([coAnalyse(ufen),to(9000)]);
  if(eB&&eU){loss=MDK.altLoss(eB,eU,CO.toCp);ok=loss<=MDK.ALT_CP;}}catch(e){console.warn('mdeck alt',e);}
 if(TK!==T||T.res)return;window.__mdAlt={san:mv.san,best:bestSan,loss,ok};if(!ok)return miss();
 tkDone(true);window.__tkLast.alt=true;setStatus(`RIGHT · ${mv.san} IS AS GOOD AS ${bestSan} · NEXT REVIEW ${T.res.box>=MDK.MASTER?'NEVER · MASTERED':'IN '+MDK.GAPS[T.res.box-1]+' DAY'+(MDK.GAPS[T.res.box-1]===1?'':'S')}`);tkAfter(tacLoad,1800);}
Object.assign(window.__dbg,{tac:{start:tacStart,state:()=>TK&&{theme:TK.theme,id:TK.p&&TK.p.id,ms:TK.ms,i:TK.i,lock:TK.lock,n:TK.n,solved:TK.solved,r:TK.s.r,res:TK.res},last:()=>window.__tkLast||null,load:()=>TP.load(localStorage),tab:()=>{acTab='tac';renderAcad();},sel:i=>{tkSel=i;renderTac();},pack:()=>TPACK.length}});

// ======================= 12.0 LEARN FROM YOUR MISTAKES =======================
let mdSel=0;
function renderMist(){const L=$('aclist');if(!L)return;const d=MDK.load(localStorage),st=MDK.stats(d),now=Date.now();L.innerHTML='';
 L.insertAdjacentHTML('beforeend',`<div id="acrank"><b>${st.due}<small style="font-size:1.6vh;color:var(--mute)"> DUE</small></b><span>MISTAKE DECK<strong>${st.total} card${st.total===1?'':'s'} · ${st.mastered} mastered</strong></span><em>${st.done} REVIEW${st.done===1?'':'S'} · ${st.done?Math.round(st.ok/st.done*100):0}% RIGHT</em></div>`);
 if(!d.cards.length)L.insertAdjacentHTML('beforeend',`<div class="acc"><b>No cards yet</b><span>Play a game, open COACH REVIEW on the end card, and your mistakes and blunders land here</span><i>AUTO</i></div>`);
 d.cards.slice(0,40).forEach((c,i)=>{const b=document.createElement('button');const dd=c.box>=MDK.MASTER?'MASTERED':MDK.isDue(c,now)?'DUE NOW':'IN '+Math.max(1,Math.ceil((c.due-now)/MDK.DAY))+'D';
  b.className='aco b'+(i===mdSel?' cur':'')+(c.box>=MDK.MASTER?' done':'');b.dataset.md=i;b.innerHTML=`<em>${String(i+1).padStart(2,'0')}</em><span><small>${escH(c.date)}${c.vs?' · VS '+escH(c.vs):''} · ${escH(c.kind.toUpperCase())}</small>You played ${escH(c.played)}</span><b class="rub"><small>BOX ${Math.min(c.box,MDK.MASTER)}</small>${dd}</b>`;
  b.onclick=e=>{e.stopPropagation();UIS('select');mdSel=i;renderMist();};L.appendChild(b);});
 const c=d.cards[mdSel];
 $('acbrief').innerHTML=`<div class="cpk">LEARN FROM YOUR MISTAKES</div><h3>Mistake Deck</h3><p>Every mistake, blunder and missed mate that Coach Review finds in your own moves becomes a card. Find the move you should have played. Right answers come back after 1, 3, 7 and 21 days; a card you get right five times in a row is mastered. A wrong answer sends it back to tomorrow.</p>
 ${c?`<div class="acbt">${miniBoard(c.fen).replace('class="mini"','class="mini mdb"')}</div><dl><dt>Card</dt><dd>${escH(c.kind)} · lost ${c.loss>=5000?'the game':(c.loss/100).toFixed(1)+' pawns'}</dd><dt>Reviews</dt><dd>${c.reps} · missed ${c.miss}</dd></dl>`:''}
 <button class="b cpgo acgo" id="acgo"${st.due?'':' disabled'}>${st.due?`Review ${st.due} due card${st.due===1?'':'s'}`:'Nothing due'}</button>`;
 $('acnote').textContent=`${st.total} cards · ${st.due} due · ${st.mastered} mastered`;
 $('acgo').onclick=e=>{e.stopPropagation();if(!MDK.stats(MDK.load(localStorage)).due)return;UIS('ok');const go=()=>mdStart();if(menuPaused())confirmBox('Mistake Deck','Abandon this game?','Reviewing your mistakes replaces the game in progress.','Abandon',go);else go();};}
function mdStart(){acClear();try{rushClear();}catch(e){}startAudio();NET=null;campOp=null;try{netClose();}catch(e){}hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;
 loading('MISTAKE DECK',()=>{TK={deck:true,theme:'deck',s:TP.load(localStorage),n:0,solved:0,lvl,seen:{}};mdLoad();});}
function mdLoad(){if(!TK)return;const d=MDK.load(localStorage),q=MDK.due(d).filter(c=>!TK.seen[c.id]);TK.dueLeft=MDK.due(d).length;
 if(!q.length){TK.lock=true;TK.p=null;TK.done=true;tkHud();setStatus(`MISTAKE DECK CLEAR · ${TK.solved} OF ${TK.n} RIGHT · PRESS ESC FOR THE MENU`);window.__mdClear=true;return;}
 const c=q[0];TK.seen[c.id]=1;const side=c.fen.split(' ')[1],yf=PK.dy==='rnd'?'us':PK.dy,ef=PK.de==='rnd'||PK.de===yf?(yf==='ir'?'us':'ir'):PK.de;
 TK.p=c;TK.ms=[c.best];TK.i=0;TK.lock=true;TK.res=null;TK.hint=0;TK.hinted=false;tkNext=true;newGame(side,c.fen,yf,ef);setChapter('MISTAKE DECK · '+c.kind.toUpperCase());tkHud();
 tkAfter(()=>{if(!TK||TK.p!==c)return;TK.lock=false;setStatus(`YOUR MOVE · IN YOUR GAME YOU PLAYED ${c.played} · FIND BETTER`);},500);}
// harvest your mistakes after every Coach Review and offer to practise them
{const _cr=coRender;coRender=function(R,me){_cr(R,me);try{if(NET==='hot'||NET==='spec'||MODE!=='duel'||TK)return;const H=G.history({verbose:true}),opp=me==='w'?'b':'w';
  const d=MDK.load(localStorage),cards=MDK.fromReview(R,H,me,{vs:FN[fac[opp]]}),n=MDK.add(d,cards);MDK.save(localStorage,d);window.__mdAdd={n,found:cards.length};
  if(cards.length){const el=document.createElement('div');el.className='comd';el.innerHTML=`<span>${n?`<b>${n}</b> mistake${n===1?'':'s'} saved to your Mistake Deck`:'These mistakes are already in your Mistake Deck'}</span><button class="b" id="comdgo">Practise now</button>`;
   $('cobody').appendChild(el);$('comdgo').onclick=e=>{e.stopPropagation();UIS('ok');coRun++;coEl.classList.remove('live');hideEnd();mdStart();};}}catch(e){console.warn('mdeck',e);}};}
{const st=document.createElement('style');st.textContent=`.comd{display:flex;align-items:center;justify-content:space-between;gap:1.2vh;margin-top:1.4vh;padding:1vh 1.4vh;border:1px solid rgba(232,197,71,.45);background:rgba(232,197,71,.08);font:400 1.4vh var(--fu);color:var(--txt)}.comd b{color:var(--gold2)}.comd button{font:600 1.2vh var(--fu)!important;letter-spacing:.24em!important;text-transform:uppercase;padding:.8vh 1.8vh!important}`;document.head.appendChild(st);}
Object.assign(window.__dbg,{md:{start:mdStart,load:()=>MDK.load(localStorage),add:()=>window.__mdAdd||null,tab:()=>{acTab='mist';renderAcad();},clear:()=>!!window.__mdClear}});

// 12.0 Tactics/Mistake trainer hint: first press highlights the piece to move, second press shows the whole move.
// A hinted solve counts half in the Tactics rating and sends a Mistake Deck card back to tomorrow.
$('bhint').addEventListener('click',e=>{if(!TK||!TK.p||TK.lock||!TK.ms||TK.res)return;e.stopImmediatePropagation();e.stopPropagation();
 const u=TK.ms[TK.i];if(!u)return;TK.hint=(TK.hint||0)+1;TK.hinted=true;UIS('click');const pc=G.get(u.slice(0,2)),PN={p:'PAWN',n:'KNIGHT',b:'BISHOP',r:'ROOK',q:'QUEEN',k:'KING'};
 if(TK.hint===1){try{drawHL();mark(u.slice(0,2),HM.sel,1);}catch(_){}setStatus(`HINT · MOVE THE ${pc?PN[pc.type]:'PIECE'} ON ${u.slice(0,2).toUpperCase()}${TK.deck?' · THIS CARD COMES BACK TOMORROW':' · A HINTED SOLVE COUNTS HALF'}`);}
 else{let san=u;try{const c=new Chess(G.fen());san=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san;}catch(_){}try{showHint(u.slice(0,2),u.slice(2,4));}catch(_){}setStatus(`HINT · PLAY ${san}`);}
 window.__tkHint={n:TK.hint,move:u};},true);

// ======================= 12.0 TAKE COMMAND =======================
// Continue any replay position or Coach Review key moment as a live game against the AI (your level and personality).
let TKO=null;
function takeCommand(fen,side,f,src,label){let c;try{c=new Chess(fen);}catch(e){return false;}if(c.isGameOver()){setStatus('TAKE COMMAND · THIS POSITION IS ALREADY DECIDED');return false;}
 const ff={w:(f&&f.w)||fac.w||'us',b:(f&&f.b)||fac.b||'ir'};if(ff.w===ff.b)ff.b=ff.w==='ir'?'us':'ir';
 try{coRun++;coEl.classList.remove('live');}catch(e){}
 if(RPL){DIRC=null;rpReelStop(false);cine=RPL.cine0;RPL=null;document.body.classList.remove('rpl');$('rpcap')?.classList.remove('on');}
 tasks=[];if(cineShot)endCine();hideEnd();hideMenu();startEl.classList.remove('live');startEl.style.opacity=0;NET=null;campOp=null;try{netClose();}catch(e){}
 const opp=side==='w'?'b':'w';newGame(side,fen,ff[side],ff[opp]);TKO={src,label,fen,side};setChapter('TAKE COMMAND');
 setStatus(`TAKE COMMAND · ${label} · YOU PLAY ${side==='w'?'WHITE':'BLACK'} (${FN[ff[side]]}) · ${lvName()}`);UIS('ok');window.__tko={src,label,fen,side,f:ff};return true;}
{const _ng=newGame;newGame=function(...a){TKO=null;return _ng.apply(this,a);};}
// replay bar: TAKE OVER for duel replays, labelled with the side to move at the current position
{const _ui=rpUI;rpUI=function(){const had=!!$('rpbar');_ui.apply(this,arguments);if(had||!$('rpx'))return;const b=document.createElement('button');b.id='rptk';b.title='Take over: play on from this position against the AI (T)';b.textContent='TAKE OVER';$('rpx').before(b);
  b.addEventListener('click',e=>{e.stopPropagation();rpTake();});};}
function rpTake(){if(!RPL||RPL.r.mode!=='duel'||RPL.reel)return false;if(RPL.pend!=null)return false;const n=RPL.i,side=G.turn();
 return takeCommand(G.fen(),side,RPL.r.fac,'replay',`FROM MOVE ${Math.floor(n/2)+1}${side==='w'?'':'…'}`);}
{const _rb=rpBar;rpBar=function(){_rb.apply(this,arguments);const b=$('rptk');if(!b||!RPL)return;const ok=RPL.r.mode==='duel'&&!RPL.reel;b.style.display=ok?'':'none';
  if(ok){let over=false;try{over=G.isGameOver();}catch(e){}b.disabled=over;b.textContent=over?'TAKE OVER':`TAKE OVER · ${G.turn()==='w'?'WHITE':'BLACK'}`;}};}
addEventListener('keydown',e=>{if(!RPL||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if((e.key==='t'||e.key==='T')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')){if(rpTake())e.preventDefault();}});
// Coach Review: TAKE OVER replays the selected key moment (or the first one) from the position before that move
{const hd=$('coclose');if(hd){const b=document.createElement('button');b.className='b';b.id='cotake';b.textContent='TAKE OVER';hd.before(b);b.style.marginRight='1vh';b.title='Play this key moment again against the AI';
 b.addEventListener('click',e=>{e.stopPropagation();const R=window.__coach;if(!R||!R.key||!R.key.length){setStatus('NO KEY MOMENTS TO TAKE OVER');return;}const on=$('cobody').querySelector('.cokey li.on');const k=R.key[on?+on.dataset.i:0];
  const h=G.history({verbose:true}),mv=h[k.ply];if(!mv)return;takeCommand(mv.before,k.color,{...fac},'coach',`MOVE ${Math.floor(k.ply/2)+1}${k.color==='w'?'.':'…'} ${k.san} AGAIN`);});}}
Object.assign(window.__dbg,{tko:{state:()=>TKO&&{...TKO},last:()=>window.__tko||null,replay:()=>rpTake()}});

// ======================= 12.0 BLAST RADIUS + RACE TO THE BORDER =======================
const vcOn=()=>vActive()&&(VAR.id==='blast'||VAR.id==='race')&&G instanceof Chess&&typeof G.result==='function';
const VCL=[{d:1,n:420},{d:2,n:160},{d:2,n:40},{d:3,n:0},{d:3,n:0},{d:3,n:0},{d:3,n:0}];
{const _ng=newGame;newGame=function(...a){const r=_ng.apply(this,a);try{if(vActive()&&(VAR.id==='blast'||VAR.id==='race')&&!(typeof G.result==='function')){G=VC.make(VAR.id,G.fen());
  VARW=(g,mv)=>vActive()&&typeof g.result==='function'?g.result():null;clearField();buildFromBoard();drawHL();updHUD();
  setStatus(`RULES OF ENGAGEMENT · ${VAR.name.toUpperCase()} · ${VAR.id==='blast'?'CAPTURES EXPLODE':'FIRST KING TO RANK 8 WINS'}`);}}catch(e){console.warn('variant',e);}return r;};}
function vcBest(){const L=VCL[Math.max(0,Math.min(VCL.length-1,lvl|0))];const g=VC.make(VAR.id,G.fen());return VC.best(g,VAR.id,{depth:L.d,noise:L.n,ms:2200});}
{const _ask=askAI;askAI=function(...a){if(vAI()&&(VAR.id==='blast'||VAR.id==='race')){const id=++req,t0=performance.now();
   const go=()=>{if(id!==req||over)return;if(busy||performance.now()-t0<650||!vcOn())return setTimeout(go,60);let m=null;try{m=vcBest();}catch(e){console.warn('vc ai',e);}
    if(!m){const l=G.moves({verbose:true});m=l[Math.random()*l.length|0];}if(m)applyMove({from:m.from,to:m.to,promotion:m.promotion},false);};setTimeout(go,80);return;}
  return _ask.apply(this,a);};}
$('bhint').addEventListener('click',e=>{if(!vcOn())return;e.stopImmediatePropagation();if(G.turn()!==you||busy||over)return;const L=VCL[3];let m=null;try{m=VC.best(VC.make(VAR.id,G.fen()),VAR.id,{depth:L.d,ms:2000});}catch(err){}if(m)showHint(m.from,m.to);},true);
// explosions: remove every piece the blast destroyed once the capture animation lands
{const _am=applyMove;applyMove=function(o,byPlayer){const r=_am.apply(this,arguments);try{if(r!==false&&vcOn()&&VAR.id==='blast'&&lastMv&&lastMv.boom&&lastMv.boom.length){const mv=lastMv,n=mv.boom.length;
  setStatus(`${SN[mv.color]} > ${mv.san} · BLAST · ${n} PIECE${n===1?'':'S'} DESTROYED`);window.__vcBoom={san:mv.san,boom:mv.boom.slice()};
  setTimeout(()=>{if(G.history().length&&lastMv!==mv&&G.history({verbose:true}).slice(-1)[0].san!==mv.san)return;vcSync(true);},560);}}catch(e){console.warn('blast fx',e);}return r;};}
function vcSync(fx){let bad=false;for(const q in pieces){const g=G.get(q),p=pieces[q];if(!g){if(fx&&p){try{explode(p);}catch(e){bad=true;}}else bad=true;delete pieces[q];}else if(p.userData&&p.userData.type&&p.userData.type!==g.type)bad=true;}
 for(const row of G.board())for(const c of row)if(c&&!pieces[c.square])bad=true;if(bad)buildFromBoard();drawHL();updHUD();}
// border squares glow in Race to the Border
{const _dh=drawHL;drawHL=function(...a){const r=_dh.apply(this,a);try{if(vcOn()&&VAR.id==='race'&&started)for(const f of 'abcdefgh')mark(f+'8',HM.hill,.55);}catch(e){}return r;};}
// these rules need their own move format: no Stockfish coach/analysis, no replay recording; save/resume keep the move list
{const _se=showEnd;showEnd=function(...a){const v=vcOn();const r=_se.apply(this,a);if(v)for(const id of ['endcoach','endanal']){const b=$(id);if(b)b.style.display='none';}return r;};}
{const _rr=recordReplay;recordReplay=function(...a){if(vcOn())return;return _rr.apply(this,a);};}
{const _sv=saveGame;saveGame=function(...a){const r=_sv.apply(this,a);try{if(vcOn()&&started&&!over){const d=JSON.parse(localStorage.getItem('vcs.save')||'null');if(d&&d.mode==='duel'){const h=G.history({verbose:true});d.var=VAR.id;d.vfen=h.length?h[0].before:G.fen();d.vmv=h.map(m=>m.from+m.to+(m.promotion||''));d.pgn='';localStorage.setItem('vcs.save',JSON.stringify(d));}}}catch(e){}return r;};}
{const _rg=resumeGame;resumeGame=function(...a){const d=loadSave();if(!(d&&d.mode==='duel'&&(d.var==='blast'||d.var==='race')&&Array.isArray(d.vmv)))return _rg.apply(this,a);
  lvl=d.lvl??lvl;varNext=d.var;varFen=d.vfen;newGame(d.you,d.vfen,d.fac[d.you],d.fac[d.you==='w'?'b':'w']);varFen=null;cancelEngine();req++;
  for(const u of d.vmv){try{G.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});}catch(e){break;}}fac={...d.fac};clearField();buildFromBoard();const hv=G.history({verbose:true});lastMv=hv[hv.length-1]||null;
  updChapter(true);drawHL();updHUD();varHud();setStatus('SIMULATION RESUMED · '+VAR.name.toUpperCase());if(G.turn()!==you&&!G.isGameOver())askAI();};}
Object.assign(window.__dbg,{vc:{on:()=>vcOn(),res:()=>vcOn()?G.result():null,boom:()=>window.__vcBoom||null,best:()=>vcOn()?vcBest():null,cls:()=>G instanceof VC.BlastChess?'BlastChess':G instanceof VC.RaceChess?'RaceChess':'Chess'}});

// ======================= 12.0 ACHIEVEMENTS =======================
// Puzzle, deck and adaptive numbers are read from their own stores; match-based ones are counted when a game ends.
function ach12(){try{const t=TP.load(localStorage),d=MDK.load(localStorage),a=ADP.load(localStorage);
  AS.c.tacOk=Math.max(ACH.n(AS,'tacOk'),t.ok|0);AS.c.tacPeak=Math.max(ACH.n(AS,'tacPeak'),t.n?t.peak|0:0);AS.c.tacBest=Math.max(ACH.n(AS,'tacBest'),t.best|0);
  for(const k in t.th||{})if(t.th[k].ok>0)ACH.put(AS,'tacth',k);
  AS.c.mdOk=Math.max(ACH.n(AS,'mdOk'),d.ok|0);AS.c.mdMast=Math.max(ACH.n(AS,'mdMast'),d.cards.filter(c=>c.box>=MDK.MASTER).length);
  AS.c.adPeak=Math.max(ACH.n(AS,'adPeak'),a.n?a.peak|0:0);
  return achFresh(ACH.check(AS));}catch(e){console.warn('ach12',e);}}
{const _td=tkDone;tkDone=function(...a){const r=_td.apply(this,a);setTimeout(ach12,0);return r;};}
{const _eg=endGame;endGame=function(W,reason){const r=_eg.apply(this,arguments);try{
  if(MODE==='duel'&&!TK&&!RPL&&!NET&&!PZ&&W!=null&&W===you&&G.history().length>=4){
   const st=window.__persona&&window.__persona.style;if(st&&st!=='balanced'&&PER.STYLES[st])ACH.put(AS,'styles',st);
   if(TKO)ACH.add(AS,'tkWins');if(vActive()&&VAR.id==='blast')ACH.add(AS,'blastWins');if(vActive()&&VAR.id==='race')ACH.add(AS,'raceWins');}
  setTimeout(ach12,1700);}catch(e){console.warn('ach12 end',e);}return r;};}
{const _ra=renderAch;renderAch=function(...a){try{ach12();}catch(e){}return _ra.apply(this,a);};}
Object.assign(window.__dbg,{ach12:()=>ach12(),achS:()=>AS});

// ======================= 12.0 ACADEMY INTRO CARDS =======================
const INTRO={tac:['NEW IN 12.0 · TACTICS PACK','274 puzzles in twelve themes, from beginner to expert. Your puzzle rating follows you: pick a theme, find the best move, and play the whole combination. Press Hint once to light the piece, twice to see the move.'],
 mist:['NEW IN 12.0 · MISTAKE DECK','Every mistake Coach Review finds in your own games lands here. Replay the position and find the better move: right answers come back after 1, 3, 7 and 21 days. An equally good move counts too.'],
 new:['NEW IN 12.0 · BATTLE PLANS','Take Command: pause any replay or Coach Review moment and press TAKE OVER to play on from there. Match my level: an AI that follows your rating. Blast Radius and Race to the Border: two new Rules of Engagement. AI personalities: every nation fights in its own style.']};
const introGet=()=>{try{return JSON.parse(localStorage.getItem('usir.intro12')||'{}')||{};}catch(e){return{};}};
function introCard(){const L=$('aclist');if(!L||document.getElementById('acintro'))return;const k=acTab==='tac'?'tac':acTab==='mist'?'mist':'new';if(acTab==='rush'||acTab==='open')return;const d=introGet();if(d[k])return;
 const c=document.createElement('div');c.id='acintro';c.dataset.k=k;c.innerHTML=`<small>${INTRO[k][0]}</small><p>${INTRO[k][1]}</p><button class="b" type="button">GOT IT</button>`;
 c.querySelector('button').onclick=e=>{e.stopPropagation();UIS('select');const x=introGet();x[k]=1;try{localStorage.setItem('usir.intro12',JSON.stringify(x));}catch(er){}c.remove();};L.prepend(c);}
{const _ra=renderAcad;renderAcad=function(...a){const r=_ra.apply(this,a);try{introCard();}catch(e){console.warn('intro',e);}return r;};}
{const st=document.createElement('style');st.textContent='#acintro{padding:1.4vh 1.8vh;margin-bottom:.6vh;border:1px solid rgba(232,198,106,.45);background:linear-gradient(90deg,rgba(232,198,106,.16),rgba(10,12,14,.78));display:grid;grid-template-columns:1fr auto;gap:.6vh 1.6vh;align-items:center}#acintro small{grid-column:1/-1;font:600 1.1vh var(--fu);letter-spacing:.3em;color:var(--gold2)}#acintro p{margin:0;font:400 1.5vh/1.45 var(--fu);color:#dcd5c4}#acintro button{padding:.8vh 1.6vh;font-size:1.2vh}';document.head.appendChild(st);}
{const _rt=renderTac;renderTac=function(...a){const r=_rt.apply(this,a);try{introCard();}catch(e){}return r;};const _rm=renderMist;renderMist=function(...a){const r=_rm.apply(this,a);try{introCard();}catch(e){}return r;};}
Object.assign(window.__dbg,{intro:{get:introGet,reset:()=>localStorage.removeItem('usir.intro12')}});
