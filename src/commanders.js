import {t as tr} from './i18n.mjs';
// Seated faction commanders (Liar's Bar style). One THREE.SkinnedMesh pair (body + arms) per commander on a real Skeleton:
// hips > spine > chest > neck > head (jaw, eyes, lids, brows), chest > clavicle > upper arm > forearm > hand > index(2) / fingers(2) / thumb,
// hips > thigh > shin > foot. Smooth low-poly parts with blended joint weights. All motion is procedural: critically-damped / under-damped
// springs (fixed 240 Hz substeps -> frame-rate independent), two-bone IK arms with a pole vector, head + eye look-at, blinking, breathing.
import {pick as RPICK} from './radio.mjs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {cmdGeoFor,chairFor} from './blender-cmd.js';
// 10.41: portraits and lip-sync frames are pre-rendered at build time (tools/bake-portraits.mjs) for both art modes,
// so menus, World War and match comms no longer render commanders at runtime (that cost 1-3 s per face on slow GPUs).
import BAKED from './portraits-data.mjs';
// 10.36: art switch — 'blender' uses Blender 5.3 meshes bound to this same rig; 'voxel' keeps the procedural geometry.
export const CMD_ART={mode:'blender'};

export const FACS={
 us:{name:'Col. Hayes',jk:0x6f6748,jk2:0x4f4934,tr:0x5c5640,skin:0xd8a682,hair:0x6a4a2c,brow:0x4e3520,hat:'patrol',hatC:0x6f6748,band:0x6f6748,shades:1,prop:'cigar',rib:[0x2a52b0,0xc22a2a,0xe8c547],
  lines:{cap:['Scratch one.','Tango down.','Too easy.','That one\'s on the house.'],lost:['Lucky shot.','Medic!','I meant to do that.'],lostQ:['MY QUEEN?!','Unacceptable!','You\'ll pay for that.'],
   chk:['Check, partner.','Sweat it out.'],inchk:['Not good... not good!','Cover me!'],win:['Mission accomplished.','Drinks are on me.'],mated:['Aw, hell.','...Well played.'],idle:['Your move, champ.','I\'ve seen faster glaciers.','Tick tock.'],vpA:['Boom. Next.','Textbook.','Checkmate is a lifestyle.'],vpB:['Bring snacks, this will take a while.','I have got all day, partner.']}},
 ir:{name:'Gen. Farahani',jk:0x4c5637,jk2:0x39412a,tr:0x454d33,skin:0xc48d66,hair:0x2a2420,brow:0x231c18,hat:'beret',hatC:0x2e3923,band:0x2e3923,beard:0x34302c,prop:'tea',rib:[0x2a8a3a,0xf2f2f2,0xc22a2a],
  lines:{cap:['As written.','Patience pays.','One less.'],lost:['A small price.','Hm. Noted.'],lostQ:['NO!','You will regret this!','Impossible!'],
   chk:['Check. Think carefully.','Your king trembles.'],inchk:['This is... inconvenient.','Hold the line!'],win:['As I foresaw.','Victory.'],mated:['How...?','Again! We play again!'],idle:['Take your time. I have tea.','Hmm.','Every move is a story.'],vpA:['Like a verse well read.','The board agrees with me.'],vpB:['The tea is getting cold.','Even the pawns are bored.']}},
 ru:{name:'Gen. Volkov',jk:0x5a634d,jk2:0x434b39,tr:0x4c5442,skin:0xe2b595,hair:0x8b8178,brow:0x6e655d,hat:'peaked',big:1,hatC:0x4d5940,band:0xa52020,mus:0x8c8278,prop:'tea',rib:[0xc22a2a,0xf2f2f2,0x2a52b0],
  lines:{cap:['Da.','Another for the furnace.','Hah!'],lost:['Pff. Peasant.','Is nothing.'],lostQ:['NYET!','My beautiful queen!','Who did this?!'],
   chk:['Check, comrade.','Hah! Run.'],inchk:['Is fine. Is fine!','Bah!'],win:['Vodka for everyone!','Glorious.'],mated:['Bozhe moy...','Rematch. Now.'],idle:['In winter, we wait.','You play like summer.','Hmph.'],vpA:['Bear hug for you!','Ha! Like chopping wood.'],vpB:['I knit faster than you move.','Wake me when you decide.']}},
 cn:{name:'Gen. Zhao',jk:0x3f5c3b,jk2:0x2f472d,tr:0x38513a,skin:0xe0b78f,hair:0x16120f,brow:0x16120f,hat:'peaked',hatC:0x3f5c3b,band:0xc22424,glasses:1,prop:'coffee',rib:[0xc22424,0xe8c547,0xc22424],
  lines:{cap:['Calculated.','As expected.','Efficient.'],lost:['An acceptable loss.','Interesting.'],lostQ:['What?!','This was not the plan!'],
   chk:['Check.','Your position collapses.'],inchk:['Recalculating...','Hm!'],win:['Precisely as planned.','The numbers never lie.'],mated:['...I need to review this.','Impossible. Simply impossible.'],idle:['Every move has a cost.','I see twelve moves ahead.','Hm.'],vpA:['Optimal.','Forty-two percent faster.'],vpB:['Your clock is my ally.','I already won in simulation.']}},
 il:{name:'Gen. Adler',jk:0x6e6c4e,jk2:0x55533c,tr:0x5e5c42,skin:0xcf9f78,hair:0x2a1e16,brow:0x221812,hat:'beret',hatC:0x3a4a2a,band:0x3a4a2a,prop:'coffee',rib:[0x2a5ac8,0xf2f2f2,0x2a5ac8],
  lines:{cap:['Shalom, little piece.','Improvised. It works.','Next!'],lost:['Fine, take it.','Ach, careless.'],lostQ:['Not my queen!','Seriously?!','Okay. Now I am annoyed.'],
   chk:['Check. Argue with that.','Your king needs a plan B.'],inchk:['Okay, okay, I see it.','Quick, think!'],win:['Coffee tastes better now.','Good game. Mine.'],mated:['Unbelievable.','Fine. Best of three.'],idle:['Nu? Move already.','My coffee is getting cold.','Hmm.'],vpA:['Chutzpah wins again.','Simple, no?'],vpB:['I could brew another pot.','Even my grandmother moves faster.']}},
 uk:{name:'Brig. Ashford',jk:0x5a5838,jk2:0x45432c,tr:0x4e4c32,skin:0xecc2a2,hair:0x8a6a48,brow:0x6a4e34,hat:'peaked',hatC:0x5a5838,band:0xc22a3a,mus:0x8a6a48,prop:'tea',rib:[0x2a3a8a,0xf2f2f2,0xc22a3a],
  lines:{cap:['Jolly good.','Splendid.','Off you pop.'],lost:['Bit of bad luck, that.','Oh, bother.'],lostQ:['Good heavens!','That is simply not cricket!','My word!'],
   chk:['Check, old bean.','I say, your king looks peaky.'],inchk:['Steady on.','Keep calm, carry on.'],win:['Tea and victory. Marvellous.','Rather well played, if I say so.'],mated:['Well, I never.','Bravo. Bloody bravo.'],idle:['Do take your time.','The kettle is on.','Hmm, quite.'],vpA:['Textbook stuff, really.','Right as rain.'],vpB:['I have queued for shorter.','Shall I fetch a biscuit?']}},
 kp:{name:'Gen. Ryang',jk:0x4a5438,jk2:0x3a4230,tr:0x404a32,skin:0xe0b48c,hair:0x121010,brow:0x121010,hat:'peaked',big:1,hatC:0x4a5438,band:0xc22424,prop:'tea',rib:[0x2a5ab0,0xd42a2a,0xf2f2f2],
  lines:{cap:['Very good.','As the plan says.','Removed.'],lost:['A minor setback.','Write that down.'],lostQ:['This is unacceptable!','Who allowed this?!','Outrageous!'],
   chk:['Check. Very formal.','Your king must report.'],inchk:['Nobody saw that.','Adjust the plan!'],win:['A perfect score. Again.','Medals for everyone!'],mated:['This game is broken.','We will say it was a draw.'],idle:['Hurry. There is a parade later.','I am counting.','Hm.'],vpA:['Five hundred percent success.','Another medal.'],vpB:['My medals are getting heavy.','The parade is waiting.']}},
 fr:{name:'Gén. Moreau',jk:0x2a3048,jk2:0x1e2438,tr:0x2a2e40,skin:0xe6b898,hair:0x4a3624,brow:0x3a2a1c,hat:'peaked',hatC:0x2a3048,band:0xef4135,mus:0x4a3624,prop:'coffee',rib:[0x0055a4,0xf2f2f2,0xef4135],
  lines:{cap:['Voilà.','Merci beaucoup.','Au revoir, little piece.'],lost:['Bof. A small sacrifice.','Hm. Annoying.'],lostQ:['Mon Dieu! My queen!','Quelle catastrophe!','This is a tragedy in three acts!'],
   chk:['Check. Elegant, no?','Your king looks nervous, mon ami.'],inchk:['Pardon? Ah. I see.','Tactical retreat!'],win:['Magnifique. As expected.','Victory, with style.'],mated:['Incroyable.','We shall call it a draw. No?'],idle:['I could finish my croissant.','Take your time. Art cannot be rushed.','Hmm.'],vpA:['Pure elegance.','Like a painting.'],vpB:['My coffee is now cold.','Even the museum moves faster.']}},
 tr:{name:'Gen. Aydin',jk:0x4a4e36,jk2:0x3a3e2a,tr:0x42462e,skin:0xd2a07a,hair:0x1e1612,brow:0x1a120e,hat:'beret',hatC:0x8a1a1a,band:0x8a1a1a,mus:0x1e1612,prop:'tea',rib:[0xe30a17,0xf2f2f2,0xe30a17],
  lines:{cap:['Taken.','Very good.','One more for the tea house.'],lost:['A small loss.','Hm. Careful now.'],lostQ:['No! Not the queen!','This is a disaster!','Who planned this?!'],
   chk:['Check. Patience, friend.','Your king should worry.'],inchk:['A small problem.','I have a plan.'],win:['Victory. Pour the tea.','Well played. By me.'],mated:['Unbelievable.','Again. Right now.'],idle:['Another glass of tea?','I can wait all day.','Hmm.'],vpA:['Strong and steady.','Like a bridge between two worlds.'],vpB:['The tea is getting cold.','My grandfather plays faster.']}},
 in:{name:'Gen. Rao',jk:0x5a5a3a,jk2:0x46462c,tr:0x4e4e34,skin:0xa8754e,hair:0x141010,brow:0x141010,hat:'peaked',hatC:0x5a5a3a,band:0xc8201c,mus:0x141010,glasses:1,prop:'tea',rib:[0xff9933,0xf2f2f2,0x138808],
  lines:{cap:['Excellent.','Most efficient.','Thank you very much.'],lost:['A minor adjustment.','Noted, noted.'],lostQ:['My queen! Unacceptable!','This was not in the plan!','Arre! No!'],
   chk:['Check. Think carefully.','Your king has a problem.'],inchk:['Interesting. Very interesting.','Let me see, let me see.'],win:['Chess came home today.','A beautiful game. Mine.'],mated:['Impossible.','We play again. Best of five.'],idle:['Chess was invented for patient people.','I am counting the moves.','Hmm.'],vpA:['Just like the old masters.','Calculated, completely.'],vpB:['My chai is getting cold.','Even a monsoon moves faster.']}},
 br:{name:'Gen. Cardoso',jk:0x4a6a3a,jk2:0x3a5630,tr:0x44603a,skin:0xa8724a,hair:0x1a120c,brow:0x1a120c,hat:'beret',hatC:0x0a3a8a,band:0x0a3a8a,beard:0x1e1610,prop:'coffee',rib:[0x009c3b,0xffdf00,0x002776],
  lines:{cap:['Golaço!','Beautiful.','Thank you!'],lost:['No problem.','Ah, it happens.'],lostQ:['My queen! Não!','A disaster!','Referee!'],
   chk:['Check, my friend.','Dance, king, dance.'],inchk:['Calm. Samba, not panic.','Breathe.'],win:['Carnival tonight!','A beautiful game.'],mated:['Incredible.','Rematch, please.'],idle:['Take your time, friend.','The beach is waiting.','Hmm.'],vpA:['Joy and flair.','Like football on the sand.'],vpB:['My coffee is cold.','Even the parrots are waiting.']}},
 sa:{name:'Gen. Al-Rashid',jk:0x8a7a56,jk2:0x6e6044,tr:0x7a6c4c,skin:0xc89468,hair:0x16120e,brow:0x16120e,hat:'beret',hatC:0x1a4a2a,band:0x1a4a2a,beard:0x1e1a16,prop:'coffee',rib:[0x006c35,0xf2f2f2,0x006c35],
  lines:{cap:['Taken.','As expected.','A fine trade.'],lost:['A small cost.','Hm. Interesting.'],lostQ:['My queen! No!','This is not acceptable!','Who allowed that?!'],
   chk:['Check. Your move.','Your king feels the heat.'],inchk:['A sandstorm. It will pass.','Calm. Think.'],win:['Victory. Pour the coffee.','A good game, friend.'],mated:['Remarkable.','Another game. Now.'],idle:['The desert teaches patience.','Take your time, friend.','Hmm.'],vpA:['Swift as the falcon.','Like a dune, always moving.'],vpB:['My coffee has gone cold.','Even the camels are waiting.']}},
};
const C=c=>new THREE.Color(c);
// ---------- springs (fixed substep integration) ----------
class S1{constructor(v=0,f=6,z=1){this.v=v;this.t=v;this.vel=0;this.f=f;this.z=z;}step(h){const w=2*Math.PI*this.f;let T=this.t;if(this.pf){this.u??=this.v;this.u+=(this.t-this.u)*Math.min(1,h*this.pf);T=this.u;}else this.u=this.t;this.vel+=(w*w*(T-this.v)-2*this.z*w*this.vel)*h;this.v+=this.vel*h;}}
class S3{constructor(v,f=5,z=1){this.v=v.clone();this.t=v.clone();this.vel=new THREE.Vector3();this.f=f;this.z=z;}step(h){const w=2*Math.PI*this.f;this.u??=this.v.clone();if(this.pf)this.u.lerp(this.t,Math.min(1,h*this.pf));else this.u.copy(this.t);for(const k of 'xyz'){this.vel[k]+=(w*w*(this.u[k]-this.v[k])-2*this.z*w*this.vel[k])*h;this.v[k]+=this.vel[k]*h;}}}
// ---------- skeleton definition (metres, character faces +Z, +X = character's left) ----------
const BONES=[['root',null,[0,0,0]],['hips','root',[0,.08,-.02]],['spine','hips',[0,.1,0]],['chest','spine',[0,.17,0]],['neck','chest',[0,.25,0]],['head','neck',[0,.1,.012]],
 ['jaw','head',[0,.035,.03]]];
for(const [sd,S] of [[1,'L'],[-1,'R']]){BONES.push(['mc'+S,'head',[sd*.021,.046,.09]],['eye'+S,'head',[sd*.034,.086,.088]],['lid'+S,'head',[sd*.034,.086,.088]],['brow'+S,'head',[sd*.036,.114,.094]],
 ['clav'+S,'chest',[sd*.025,.2,0]],['upper'+S,'clav'+S,[sd*.15,0,-.01]],['fore'+S,'upper'+S,[0,-.29,0]],['hand'+S,'fore'+S,[0,-.26,0]],
 ['idx'+S,'hand'+S,[sd*.024,-.083,0]],['idx2'+S,'idx'+S,[0,-.036,0]],['fing'+S,'hand'+S,[0,-.085,0]],['fing2'+S,'fing'+S,[0,-.038,0]],['thumb'+S,'hand'+S,[sd*.032,-.028,.012]],
 ['thigh'+S,'hips',[sd*.09,-.03,0]],['shin'+S,'thigh'+S,[0,-.42,0]],['foot'+S,'shin'+S,[0,-.42,0]]);}
const BI=Object.fromEntries(BONES.map((b,i)=>[b[0],i]));
const ARMB=new Set(['clav','upper','fore','hand','idx','idx2','fing','fing2','thumb'].flatMap(n=>[n+'L',n+'R']));
const bindPos=(()=>{const P={};for(const [n,p,o] of BONES)P[n]=new THREE.Vector3(...o).add(p?P[p]:new THREE.Vector3());return P;})();
// ---------- geometry ----------
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
function part(list,bone,geo,off,{rot=[0,0,0],scl=[1,1,1],col,blend=0,axis=[0,-1,0],arm}={}){geo=geo.index?geo.toNonIndexed():geo;geo.deleteAttribute('uv');
 _m.compose(_v.set(...off).add(bindPos[bone]),_q.setFromEuler(_e.set(...rot)),_s.set(...scl));geo.applyMatrix4(_m);const n=geo.attributes.position.count,c=C(col),ca=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 const parent=BONES[BI[bone]][1],o=bindPos[bone],ax=new THREE.Vector3(...axis),pa=geo.attributes.position;
 for(let i=0;i<n;i++){ca.set([c.r,c.g,c.b],i*3);si[i*4]=BI[bone];let w=1;if(blend&&parent){const t=_v.fromBufferAttribute(pa,i).sub(o).dot(ax);w=Math.min(1,Math.max(0,.5+t/(2*blend)));w=w*w*(3-2*w);si[i*4+1]=BI[parent];}sw[i*4]=w;sw[i*4+1]=1-w;}
 const at=new Float32Array(n),bn=bone.replace(/[LR]$/,'');for(let i=0;i<n;i++){const y=-(_v.fromBufferAttribute(pa,i).y-o.y);at[i]=bn==='clav'?0:bn==='upper'?.1+.3*Math.min(1,Math.max(0,y/.29)):bn==='fore'?.4+.45*Math.min(1,Math.max(0,y/.26)):ARMB.has(bone)?1:1;}geo.setAttribute('aT',new THREE.BufferAttribute(at,1));geo.setAttribute('color',new THREE.BufferAttribute(ca,3));geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 (arm??ARMB.has(bone)?list.arm:list.body).push(geo);}
const mod=(g,f)=>{const P=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);f(v);P.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
const skull=r=>mod(new THREE.SphereGeometry(r,40,30),v=>{const y=v.y/r,z=v.z/r;if(y<0){v.x*=1-.22*(-y)**1.3;if(z>0)v.z*=1+.08*(-y);}if(y>.15)v.x*=1+.05*(y-.15);if(z<-.4)v.z*=.93;if(z>.6&&Math.abs(y)<.35)v.x*=.97;});
const torso=(r,l)=>{const g=new THREE.CapsuleGeometry(r,l,16,28);return mod(g,v=>{const t=Math.max(-1,Math.min(1,v.y/(l/2+r)));v.x*=1+.13*t-.05*(1-t*t);v.z*=1+.04*t;});};
const noseGeo=()=>{const g=new THREE.SphereGeometry(1,20,16),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const lo=(1-y)/2,fl=Math.pow(lo,2.2);x*=.0068+.0076*fl;z=z>0?z*(.0056+.0108*Math.pow(Math.sin(Math.min(1,lo*1.2)*Math.PI/2),1.6)):z*.004;y=y*.02-(fl>.6?(fl-.6)*.004:0);P.setXYZ(i,x,y,z);}g.computeVertexNormals();return g;};
const cap=(r,l,rs=10,cs=4)=>new THREE.CapsuleGeometry(r,l,cs*2,Math.round(rs*1.6)),sph=(r,w=14,h=10)=>new THREE.SphereGeometry(r,Math.round(w*1.7),Math.round(h*1.7)),box=(x,y,z)=>{const g=new THREE.BoxGeometry(x,y,z,5,5,5),r=Math.min(x,y,z)*.32,P=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),h=[x/2-r,y/2-r,z/2-r];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);c.set(Math.max(-h[0],Math.min(h[0],v.x)),Math.max(-h[1],Math.min(h[1],v.y)),Math.max(-h[2],Math.min(h[2],v.z)));v.sub(c);const L=v.length()||1;v.multiplyScalar(r/L).add(c);P.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;},cyl=(a,b,h,s=14)=>new THREE.CylinderGeometry(a,b,h,Math.round(s*1.5));
const GEOC=new Map();function buildGeoC(F){const k=JSON.stringify(F,(k,v)=>k==='lines'||typeof v==='function'?undefined:v);let g=GEOC.get(k);if(!g){g=buildGeo(F);GEOC.set(k,g);}return g;}
function buildGeo(F){const L={body:[],arm:[]};const sk=F.skin,dk=new THREE.Color(sk).multiplyScalar(.82).getHex();
 // legs + pelvis
 part(L,'hips',cap(.15,.03),[0,.0,0],{scl:[1.08,1,.82],col:F.tr});
 for(const [sd,S] of [[1,'L'],[-1,'R']]){part(L,'thigh'+S,cap(.07,.3),[0,-.2,0],{col:F.tr,blend:.05});part(L,'shin'+S,cap(.052,.32),[0,-.2,0],{col:F.tr,blend:.045});
  part(L,'foot'+S,cap(.045,.14,8),[0,-.05,.05],{rot:[Math.PI/2,0,0],scl:[1.05,1,.8],col:0x1d1b19});
  // arms
  part(L,'clav'+S,sph(.07),[sd*.15,0,-.01],{col:F.jk});part(L,'clav'+S,box(.1,.014,.075),[sd*.1,.062,-.01],{col:F.jk2});
  part(L,'upper'+S,cap(.048,.2,20,6),[0,-.145,0],{scl:[1,1,.92],col:F.jk,blend:.04});part(L,'upper'+S,sph(.05,20,12),[0,-.27,-.004],{col:F.jk,blend:.03});
  part(L,'fore'+S,cyl(.031,.043,.2,20),[0,-.11,0],{scl:[1,1,.86],col:F.jk,blend:.035});
  part(L,'fore'+S,cyl(.037,.036,.035,20),[0,-.225,0],{scl:[1,1,.86],col:F.jk2});part(L,'fore'+S,cyl(.024,.027,.045,16),[0,-.245,0],{scl:[1.1,1,.7],col:sk});
  part(L,'hand'+S,sph(.04,20,12),[0,-.045,0],{scl:[.95,1.2,.42],col:sk,blend:.02});part(L,'hand'+S,cap(.0115,.05,12,3),[-sd*.004,-.079,.001],{rot:[0,0,Math.PI/2],scl:[1,1,.85],col:sk,blend:.012});part(L,'hand'+S,sph(.02,14,10),[sd*.02,-.03,.008],{scl:[1,1.3,.8],col:sk,blend:.012});part(L,'hand'+S,sph(.033,16,10),[-sd*.004,-.05,-.006],{scl:[1.05,1.1,.45],col:sk,blend:.015});
  part(L,'thumb'+S,cap(.0112,.026,12,3),[sd*.01,-.014,0],{rot:[0,0,sd*.55],col:sk,blend:.006});part(L,'thumb'+S,cap(.0098,.02,12,3),[sd*.024,-.036,.006],{rot:[.25,0,sd*.3],col:sk,blend:.005});
  part(L,'idx'+S,cap(.0088,.028,12,3),[0,-.018,0],{col:sk});part(L,'idx2'+S,cap(.0082,.022,12,3),[0,-.015,0],{col:sk});part(L,'idx2'+S,sph(.0084,10,8),[0,-.027,.002],{scl:[1,1.1,.85],col:sk});
  for(const [x,l] of [[0,.031],[-.016,.028],[-.03,.022]]){const X=sd*(x-.0);part(L,'fing'+S,cap(.0088,l,12,3),[X-sd*.008,-.018,0],{col:sk});part(L,'fing2'+S,cap(.0082,l*.75,12,3),[X-sd*.008,-.015,0],{col:sk});}
  // face details
  part(L,'eye'+S,sph(.0068,14,10),[0,0,.0106],{scl:[1,1,.55],col:F.iris||0x5a3a22,arm:false});part(L,'eye'+S,sph(.0034,10,8),[0,0,.0128],{scl:[1,1,.5],col:0x080605,arm:false});part(L,'eye'+S,sph(.0013,6,4),[.0028,.0028,.0139],{col:0xffffff,arm:false});
  part(L,'head',sph(.0136,16,12),[sd*.034,.086,.088],{scl:[1.08,.92,.85],col:0xece6dc,arm:false});
  part(L,'lid'+S,sph(.0148,14,10),[0,.0068,.0005],{scl:[1.12,.55,.95],col:sk,arm:false});part(L,'lid'+S,cap(.0016,.026,6,2),[0,.0035,.0118],{rot:[0,0,Math.PI/2],col:0x241812,arm:false});part(L,'head',cap(.0028,.02,6,2),[sd*.034,.0745,.1],{rot:[0,0,Math.PI/2],scl:[1,1,.6],col:sk,blend:.004});
  part(L,'brow'+S,cap(.0055,.03,8,3),[0,0,0],{rot:[0,0,Math.PI/2],scl:[1,1,.9],col:F.brow,arm:false});
  part(L,'head',sph(.0245,14,10),[sd*.099,.084,-.006],{rot:[0,sd*.35,0],scl:[.26,1,.62],col:sk});part(L,'head',sph(.012,10,8),[sd*.1015,.08,-.002],{rot:[0,sd*.35,0],scl:[.22,1,.7],col:0xb07a5e});}
 // torso
 part(L,'spine',cap(.145,.08),[0,.07,.01],{scl:[1.08,1,.76],col:F.jk,blend:.05,axis:[0,1,0]});
 part(L,'spine',cyl(.153,.153,.036,18),[0,-.005,.008],{scl:[1.06,1,.78],col:0x2b2117});part(L,'spine',box(.04,.03,.01),[0,-.005,.122],{col:0xc9a640});
 part(L,'chest',torso(.16,.16),[0,.1,0],{scl:[1.12,1,.72],col:F.jk,blend:.06,axis:[0,1,0]});
 part(L,'chest',cyl(.068,.075,.045,14),[0,.255,0],{col:F.jk2});
 for(let k=0;k<3;k++)part(L,'chest',sph(.009,8,6),[0,.16-k*.075,.117],{col:0xc9a640});
 F.rib.forEach((c,k)=>part(L,'chest',box(.026,.013,.007),[.045+k*.027,.17,.112],{col:c}));part(L,'chest',box(.07,.008,.006),[.075,.188,.11],{col:0xc9a640});
 part(L,'chest',box(.07,.006,.012),[-.08,.13,.111],{col:F.jk2});
 // pass5 tailoring: lapels, pocket flaps+buttons, placket, hip pockets
 for(const sd of [1,-1]){part(L,'chest',box(.05,.075,.012),[sd*.04,.215,.098],{rot:[-.35,0,sd*.5],col:F.jk2});
  part(L,'chest',box(.062,.024,.012),[sd*.07,.115,.112],{rot:[-.12,0,0],col:F.jk2});part(L,'chest',sph(.006,8,6),[sd*.07,.108,.12],{col:0xc9a640});
  part(L,'chest',box(.055,.07,.008),[sd*.072,.08,.106],{rot:[-.1,0,0],col:F.jk});
  part(L,'spine',box(.07,.022,.012),[sd*.085,-.045,.11],{rot:[-.1,0,0],col:F.jk2});}
 part(L,'chest',box(.012,.2,.006),[0,.09,.118],{col:F.jk2});
 if(F.prop==='cigar')part(L,'chest',box(.028,.15,.008),[0,.15,.118],{col:0x2a2a22});
 // neck + head
 part(L,'neck',cyl(.047,.05,.12),[0,.035,0],{col:sk,blend:.03,axis:[0,1,0]});
 part(L,'head',skull(.105),[0,.095,0],{scl:[.9,1.06,1],col:sk});
 part(L,'jaw',sph(.075,16,10),[0,0,0],{scl:[.94,.7,.82],col:sk});part(L,'jaw',sph(.022,14,10),[0,-.026,.047],{scl:[1.45,.72,.55],col:sk,blend:.012});
 part(L,'head',cap(.0055,.036,10,3),[0,.05,.094],{rot:[0,0,Math.PI/2],scl:[1,1,.7],col:0x8a4a40});part(L,'jaw',cap(.0062,.032,10,3),[0,.006,.064],{rot:[0,0,Math.PI/2],scl:[1,1,.8],col:0x9a5548});for(const sd of [1,-1]){part(L,'head',sph(.019,14,10),[sd*.05,.062,.064],{scl:[1,.78,.6],col:sk,blend:.012});}
 part(L,'head',sph(.016,12,8),[0,.043,.078],{scl:[1.3,.6,.6],col:0x2a1210});part(L,'head',cap(.0016,.034,8,2),[0,.0455,F.beard?.104:.0965],{rot:[0,0,Math.PI/2],col:0x3a1a16});for(const S of ['L','R'])part(L,'mc'+S,cap(.0022,.006,8,2),[0,0,F.beard?.0135:.0055],{rot:[0,0,Math.PI/2],scl:[1,1,.6],col:0x9a5a52,blend:.003});part(L,'head',noseGeo(),[0,.074,.103],{rot:[-.22,0,0],col:sk,blend:.006});
 part(L,'head',new THREE.SphereGeometry(.109,18,8,0,Math.PI*2,0,Math.PI*.5),[0,.1,-.012],{rot:[-.32,0,0],scl:[.92,1.02,1],col:F.hair});
 const mous=c=>{for(const sd of [1,-1]){const rz=-sd*(Math.PI/2+.32);part(L,'head',cyl(.0024,.0066,.031,10),[sd*.0155,.0605,.1035],{rot:[-.12,sd*.18,rz],scl:[1,1,.62],col:c});
  for(let k=0;k<4;k++){const j=(k-1.5)*.0032;part(L,'head',cyl(.0009,.0024,.026-k*.002,6),[sd*(.013+k*.003),.0545+j*.4,.1045-k*.0012],{rot:[-.12,sd*.18,rz+sd*(k-1.5)*.08],col:c});}}};
 if(F.mus)mous(F.mus);
 if(F.beard){part(L,'jaw',sph(.077,14,10),[0,-.016,.026],{scl:[.98,.76,.82],col:F.beard,blend:.012});part(L,'head',sph(.056,16,10),[0,.02,.052],{scl:[1.08,.34,.72],col:F.beard,blend:.012});mous(F.beard);part(L,'jaw',cap(.0042,.022,10,3),[0,.009,.086],{rot:[0,0,Math.PI/2],scl:[1,.8,.6],col:0x8a4a42});part(L,'head',cap(.0058,.034,10,3),[0,.0495,.1045],{rot:[0,0,Math.PI/2],scl:[1,1,.7],col:0x9a5248});
  for(let i=0;i<22;i++){const a=-1.3+i*2.6/21,len=.02+.014*Math.cos(a)+(i%2)*.005;part(L,'jaw',new THREE.CylinderGeometry(.011,.0025,len,7,1,true),[Math.sin(a)*.052,-.04-len*.3,.026+Math.cos(a)*.04],{rot:[.3*Math.cos(a),0,-a*.18],scl:[1,1,.55],col:F.beard});}
  part(L,'jaw',cyl(.018,.005,.03,10),[0,-.064,.066],{rot:[.35,0,0],scl:[1,1,.6],col:F.beard});}
 if(F.shades){for(const sd of [1,-1])part(L,'head',box(.034,.021,.006),[sd*.035,.088,.104],{col:0x101214});part(L,'head',box(.03,.005,.005),[0,.094,.104],{col:0x101214});}
 if(F.glasses){for(const sd of [1,-1])part(L,'head',new THREE.TorusGeometry(.0175,.0026,6,18),[sd*.035,.087,.105],{col:0x15110e});part(L,'head',box(.02,.004,.004),[0,.09,.105],{col:0x15110e});}
 // hats
 if(F.hat==='patrol'){part(L,'head',cyl(.093,.103,.075,18),[0,.185,-.004],{col:F.hatC});part(L,'head',box(.13,.008,.065),[0,.152,.098],{rot:[.18,0,0],col:F.jk2});}
 if(F.hat==='beret'){part(L,'head',sph(.112,18,10),[.008,.19,-.008],{rot:[0,0,.22],scl:[1.05,.36,1.02],col:F.hatC});part(L,'head',box(.02,.024,.006),[-.05,.19,.085],{col:0xc9a640});}
 if(F.hat==='peaked'){const r=F.big?.15:.125;part(L,'head',cyl(r,.103,.065,20),[0,.205,0],{col:F.hatC});part(L,'head',cyl(.104,.104,.032,20),[0,.17,0],{col:F.band});
  part(L,'head',cyl(.085,.085,.008,16,),[0,.152,.072],{rot:[.22,0,0],scl:[1,1,.75],col:0x141210});part(L,'head',sph(.013,10,8),[0,.178,.104],{col:0xd9b648});}
 const mg=a=>{const g=mergeGeometries(a,false);g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius*=3;return g;};return {body:mg(L.body),arm:mg(L.arm)};}
// ---------- one commander ----------
const UP=new THREE.Vector3(0,1,0);
class Cmd{constructor(fac,k,opt){this.fac=fac;this.F=FACS[fac];if(opt&&opt.look){const o=opt.look(fac,k);if(o)this.F={...this.F,...o,lines:{...this.F.lines,...(o.lines||{})}};}this.k=k;this.opt=opt;const F=this.F;
  const g=this.geo=(CMD_ART.mode!=='voxel'&&cmdGeoFor(fac,F,{BI,bindPos,ARMB}))||buildGeoC(F);this.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0});this.amat=this.mat.clone();this.fade={value:0};const fu=this.fade;this.amat.onBeforeCompile=sh=>{sh.uniforms.uFade=fu;sh.vertexShader='attribute float aT;\nvarying float vT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;');sh.fragmentShader='uniform float uFade;\nvarying float vT;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uFade>0.){float a=smoothstep(uFade-.1,uFade+.04,vT);if(a<.01)discard;gl_FragColor.a*=a;}');};
  this.bones=BONES.map(([n,p,o])=>{const b=new THREE.Bone();b.name=n;b.position.set(...o);return b;});BONES.forEach(([n,p],i)=>{if(p)this.bones[BI[p]].add(this.bones[i]);});
  this.B=Object.fromEntries(BONES.map((b,i)=>[b[0],this.bones[i]]));this.rest=this.bones.map(b=>b.position.clone());
  this.root=new THREE.Group();this.tilt=new THREE.Group();this.rig=new THREE.Group();this.root.add(this.tilt);this.tilt.add(this.rig);this.rig.scale.setScalar(k);this.rig.add(this.B.root);
  this.rig.updateMatrixWorld(true);this.skel=new THREE.Skeleton(this.bones);
  this.body=new THREE.SkinnedMesh(g.body,this.mat);this.arm=new THREE.SkinnedMesh(g.arm,this.amat);for(const m of [this.body,this.arm]){m.bind(this.skel,m.matrixWorld);m.castShadow=true;m.frustumCulled=false;this.rig.add(m);}
  this.skel.calculateInverses();this.body.bind(this.skel);this.arm.bind(this.skel);
  this.chair=(CMD_ART.mode!=='voxel'&&chairFor(k,opt.chair||[0x5a4630,0x3d2f20]))||this.mkChair(opt.chair||[0x5a4630,0x3d2f20]);this.tilt.add(this.chair);{const sm=new THREE.MeshStandardMaterial({color:0x6e4220,roughness:.4}),bm=new THREE.MeshStandardMaterial({color:0xd9b24a,metalness:.7,roughness:.3});const st=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.008,.011,1,14),sm);sh.geometry.translate(0,-.5,0);sh.castShadow=true;st.add(sh);
  const tp=new THREE.Group();const fe=new THREE.Mesh(new THREE.CylinderGeometry(.013,.011,.03,14),bm);fe.position.y=.005;tp.add(fe);for(let i=0;i<3;i++){const a=i*Math.PI*2/3,pr=new THREE.Mesh(new THREE.CylinderGeometry(.003,.0045,.032,6),bm);pr.position.set(Math.cos(a)*.012,-.018,Math.sin(a)*.012);pr.rotation.set(Math.sin(a)*.35,0,-Math.cos(a)*.35);tp.add(pr);}
  st.add(tp);st.visible=false;this.stick=st;this.shaft=sh;this.stTip=tp;this.stLen=.3;}this.chair.position.z=.29*k;this.props();
  const z=new THREE.Vector3();this.sp={rise:Object.assign(new S1(0,1.1,1),{pf:4}),stk:new S1(0,4,1),lean:Object.assign(new S1(0,1.6,.9),{pf:4}),sb:new S1(0,1.4,.9),twist:Object.assign(new S1(0,1.4,.9),{pf:4}),back:new S1(0,1.1,.55),bob:new S1(0,2,1),hy:new S1(0,2.2,.85),hp:new S1(.35,2.2,.85),hr:new S1(0,1.5,.8),
   ey:new S1(0,9,1),ep:new S1(0,9,1),brA:new S1(0,4,1),brW:new S1(0,4,1),lid:new S1(0,18,1),wide:new S1(0,6,1),jaw:new S1(0,7,.6),sm:new S1(0,4,.85),tiltX:new S1(0,1.6,.38),
   cL:new S1(.3,5,1),cR:new S1(.3,5,1),pt:new S1(0,5,1),hL:new S3(z,2.1,.85),hR:new S3(z,2.1,.85),fL:new S3(new THREE.Vector3(0,0,1),3,1),fR:new S3(new THREE.Vector3(0,0,1),3,1),
   pL:new S3(new THREE.Vector3(0,-1,0),3,1),pR:new S3(new THREE.Vector3(0,-1,0),3,1)};
  this.t=0;this.blinkAt=1+Math.random()*3;this.blink=0;this.idleAt=2+Math.random()*3;this.idle=null;this.look=null;this.state={};this.react=null;this.grab=null;this.ph=Math.random()*9;this.sweat=[];this.stars=null;
  this.init=false;}
 mkChair([c1,c2]){const g=new THREE.Group(),m1=new THREE.MeshStandardMaterial({color:c1,roughness:.9}),m2=new THREE.MeshStandardMaterial({color:c2,roughness:.9}),k=this.k;
  const add=(x,y,z,w,h,d,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w*k,h*k,d*k),m);b.position.set(x*k,y*k,z*k);b.castShadow=b.receiveShadow=true;g.add(b);};
  add(0,-.03,.01,.52,.06,.42,m1);add(0,.34,-.19,.52,.62,.06,m1);add(0,.64,-.19,.56,.06,.08,m2);for(const x of [-.23,.23])for(const z of [-.16,.19])add(x,-.27,z,.05,.45,.05,m2);
  for(const x of [-.27,.27])add(x,.17,.0,.05,.04,.36,m2);return g;}
 props(){const F=this.F;if(F.prop==='cigar'){const c=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.009,.01,.095,10),new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:.9}));b.rotation.x=Math.PI/2+.25;b.rotation.z=.25;b.position.set(-.025,0,.05);c.add(b);
   this.ember=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),new THREE.MeshBasicMaterial({color:0xff5a1a,toneMapped:false}));this.ember.position.set(-.037,-.012,.095);c.add(this.ember);c.position.set(-.02,.015,.065);this.B.jaw.add(c);}
  else{const mug=new THREE.Group(),col=F.prop==='coffee'?0xe9e4da:0xd9ead9;const cm=new THREE.MeshStandardMaterial({color:col,roughness:.5});
   const cup=new THREE.Mesh(new THREE.CylinderGeometry(.036,.032,.1,16,1,true),cm);cup.material.side=THREE.DoubleSide;mug.add(cup);const bt=new THREE.Mesh(new THREE.CircleGeometry(.032,16),cm);bt.rotation.x=-Math.PI/2;bt.position.y=-.05;mug.add(bt);
   const liq=new THREE.Mesh(new THREE.CircleGeometry(.034,16),new THREE.MeshStandardMaterial({color:F.prop==='coffee'?0x3a2414:0x8a4a18,roughness:.2}));liq.rotation.x=-Math.PI/2;liq.position.y=.035;mug.add(liq);
   const hd=new THREE.Mesh(new THREE.TorusGeometry(.022,.006,6,12,Math.PI),cm);hd.rotation.z=-Math.PI/2;hd.position.x=.036;mug.add(hd);
   // mug axis = hand local +X (see hold pose): rotate the mug's Y axis onto X
   mug.rotation.z=-Math.PI/2;mug.position.set(0,-.06,.045);this.B.handL.add(mug);this.mug=mug;}this.B.handR.add(this.stick);this.stick.position.set(0,-.05,.012);}
 place(pos,ang,tableY){this.root.position.copy(pos);this.root.rotation.y=ang;this.tableY=tableY;}
 setGrey(on){if(this.grey===on)return;this.grey=on;for(const g of [this.geo.body,this.geo.arm]){const c=g.attributes.color;if(!g.userData.orig)g.userData.orig=c.array.slice();const o=g.userData.orig;
   for(let i=0;i<c.count;i++){if(on){const l=(o[i*3]*.3+o[i*3+1]*.59+o[i*3+2]*.11)*.75;c.array[i*3]=c.array[i*3+1]=c.array[i*3+2]=l;}else{c.array[i*3]=o[i*3];c.array[i*3+1]=o[i*3+1];c.array[i*3+2]=o[i*3+2];}}c.needsUpdate=true;}
  if(this.mug)this.mug.traverse(m=>{if(m.material&&m.material.color){if(!m.userData.oc)m.userData.oc=m.material.color.clone();if(on){const l=m.userData.oc.r*.3+m.userData.oc.g*.59+m.userData.oc.b*.11;m.material.color.setScalar(l*.75);}else m.material.color.copy(m.userData.oc);}});}
 // world <-> rig-local metres
 L(v){return this.rig.worldToLocal(v.clone());}W(v){return this.rig.localToWorld(v.clone());}
 headLocal(off=[0,.05,.11]){return this.L(this.B.head.localToWorld(new THREE.Vector3(...off)));}
 update(dt,ctx){this.t+=dt;this._dt=dt;const t=this.t,s=this.sp,st=this.state,F=this.F;const ty=(this.tableY-this.root.position.y)/this.k+.018;// table height in rig metres
  if(!this.init){this.init=true;s.hL.v.set(.2,ty+.02,.3);s.hR.v.set(-.17,ty+.01,.33);s.hL.t.copy(s.hL.v);s.hR.t.copy(s.hR.v);}
  // ---- choose targets ----
  let sb=0,rise=0,stk=0,stkL=this.stkL||.3,lean=.1,twist=0,back=0,hy=null,hp=.38,hr=0,brA=0,brW=0,wide=0,jaw=0,tiltX=0,smile=0;
  const hR=new THREE.Vector3(-.17,ty+.012,.34),fR=new THREE.Vector3(.05,-.25,1),pR=new THREE.Vector3(0,-1,.15);let cR=.3,pt=0;
  const hL=new THREE.Vector3(.2,ty+.032,.31),fL=new THREE.Vector3(0,.0,1),pL=new THREE.Vector3(-1,0,0);let cL=F.prop==='cigar'?.3:.82;
  if(F.prop==='cigar'){hL.set(.19,ty+.012,.32);fL.set(-.05,-.25,1);pL.set(0,-1,.15);}
  let lookW=ctx.center.clone();
  // breathing + weight shift
  const br=Math.sin(t*1.55+this.ph);
  // idle acts
  const busyHands=this.grab||st.think||st.panic||st.mated||st.elim||this.react;
  if(!busyHands&&t>this.idleAt){const acts=['look','look','drum','sip','shift','taunt'];this.idle={k:acts[Math.random()*acts.length|0],t0:t,d:1.6+Math.random()*2};this.idleAt=t+this.idle.d+2+Math.random()*4;
   if(this.idle.k==='look'&&ctx.others.length)this.idle.tgt=ctx.others[Math.random()*ctx.others.length|0];if(this.idle.k==='taunt'){if(Math.random()<.35)this.say(pickL(F.lines.idle));this.idle.k='look';this.idle.tgt=ctx.others[0];}}
  if(this.idle&&(t>this.idle.t0+this.idle.d||busyHands))this.idle=null;
  const I=this.idle;
  if(I){const u=(t-I.t0)/I.d;
   if(I.k==='look'&&I.tgt)lookW=I.tgt.clone();
   if(I.k==='drum'){cR=.18+.22*Math.max(0,Math.sin(t*14));pt=.5*Math.max(0,Math.sin(t*14+2.1));hR.y+=.008;}
   if(I.k==='sip'&&F.prop!=='cigar'){const m=this.headLocal([0,.04,.14]);const w=Math.sin(Math.PI*Math.min(1,u*1.05));hL.lerp(m.add(new THREE.Vector3(.035,-.075,-.005)),w);fL.set(-.25,.7*w,1).normalize();hp-=.18*w;}
   if(I.k==='sip'&&F.prop==='cigar')this.puff=t;
   if(I.k==='shift'){twist+=.12*Math.sin(Math.PI*u);back+=.06*Math.sin(Math.PI*u);}}
  if(ctx.watch)lookW=ctx.watch.clone();
  if(this.look&&t<this.look.until)lookW=this.look.p.clone();
  // thinking: chin on knuckles
  if(st.think){const c=this.headLocal([0,-.035,.12]);hR.copy(c).add(new THREE.Vector3(-.005,-.045,.02));fR.set(.15,.85,.2);pR.set(0,-.1,-1);cR=.9;pt=0;lean=.18;hp=.5;hr=-.1;brA=.35;
   lookW=ctx.center.clone();if(Math.sin(t*.9+this.ph)>.6)lookW.x+=Math.sin(t*.5)*2;}
  // reaching / carrying a piece
  if(this.grab){const G=this.grab,pw=(G.proxy||G.obj).getWorldPosition(new THREE.Vector3());if(!G.proxy)pw.y+=G.h;const p=this.L(pw);lookW=pw;
   const sh=this.L(this.B['upperR'].getWorldPosition(new THREE.Vector3()));const hd=Math.hypot(p.x-sh.x,p.z-sh.z);
   lean=Math.min(.75,Math.max(.15,(hd-.25)*1.2));twist=Math.max(-.5,Math.min(.5,Math.atan2(-(p.x+.17),Math.max(.2,p.z))*.45));hp=.6;
   const dir=new THREE.Vector3(p.x-sh.x,0,p.z-sh.z).normalize();const hd0=hd+.3*s.rise.v*Math.max(0,dir.z);rise=Math.max(0,Math.min(1,(hd0-.45)/.4));lean=Math.min(.95,lean+.25*rise);const reach=.5+lean*.3;if(G.proxy&&G.lockFar===undefined){const f=w=>{const q=this.L(w.clone());return Math.hypot(q.x-sh.x,q.z-sh.z);};G.need=Math.max(f(G.src),f(G.dst));{const zc=this.L(ctx.center.clone()).z,zz=w=>this.L(w.clone()).z;G.zz=[+zc.toFixed(2),+zz(G.src).toFixed(2),+zz(G.dst).toFixed(2)];G.lockFar=G.need>1.2||Math.max(zz(G.src),zz(G.dst))>zc-.02;}{const q=w=>{const v=this.L(w.clone());return +Math.hypot(v.x-sh.x,v.z-sh.z).toFixed(2);};this._lf=[q(G.src),q(G.dst),G.zz];}}G.far=G.lockFar!==undefined?G.lockFar:hd>reach;if(G.need&&!G.far){rise=Math.max(rise,Math.min(1,(G.need-.62)/.3));lean=Math.min(.95,Math.max(lean,.3+(G.need-.6)*1.1));}this._gd={hd,reach,far:G.far};this._lc=.3+Math.max(hd,G.need||0)*.55;
   if(G.far){lean=Math.min(.95,lean+.12);const tgt=sh.clone().add(dir.clone().multiplyScalar(Math.min(reach,.5)));tgt.y=Math.max(ty+.1,p.y+.06);hR.copy(tgt);const v=p.clone().sub(tgt);stkL=Math.max(.05,v.length()-.05);fR.copy(v.normalize());pR.set(0,-1,0);cR=.9;pt=0;stk=1;G.held=true;}
   else{lean=Math.min(.95,lean+Math.max(0,hd-.38)*1.6);{const lat=p.x-sh.x;sb=Math.max(-.6,Math.min(.6,-Math.sign(lat)*Math.max(0,Math.abs(lat)-.08)*2.1));const dd=Math.hypot(p.x-sh.x,p.y-sh.y,p.z-sh.z);lean=Math.min(.95,lean+Math.max(0,dd-.5)*.8);}hR.copy(p).add(new THREE.Vector3(0,.04,0)).addScaledVector(dir,-.035);if(G.gc)hR.add(G.gc);fR.copy(dir).multiplyScalar(.45).add(new THREE.Vector3(0,-1,0));pR.copy(dir).add(new THREE.Vector3(0,-.4,0));
    const close=s.hR.v.distanceTo(hR)<.05;cR=G.held||close?.78:.05;if(close&&!G.held){G.held=true;this.opt.sfx&&this.opt.sfx('lift',this);}pt=0;}
   if(G.release){cR=.1;const ru=Math.min(1,(this.t-G.relT)/.3),re=ru*ru*(3-2*ru);hR.y+=.12*re;hR.addScaledVector(dir,-.24*re);if(this.t-G.relT>.3&&this.grab===G)this.grab=null;}}
  // reactions (timed)
  const R0=this.react,hold=R0&&this.grab&&(!this.grab.release||this.grab.far);if(hold)R0.t0=t;const R=hold?null:R0;if(R){const u=t-R.t0;
   if(R.k==='cap'||R.k==='win'){const e0=Math.min(1,u/.45),e=e0*e0*(3-2*e0);const w=(R.k==='win'?1:Math.max(0,1-u/2.2))*e;const pump=Math.abs(Math.sin(u*7));hR.lerp(new THREE.Vector3(-.26,ty+.85+.12*pump,.16),Math.min(1,w*1.5));fR.lerp(new THREE.Vector3(0,1,.1),w);cR=1;
    if(R.k==='win'){hL.lerp(new THREE.Vector3(.26,ty+.85+.12*Math.abs(Math.sin(u*7+1.4)),.16),e);fL.lerp(new THREE.Vector3(0,1,.1),e);cL=e;}jaw=.55*Math.abs(Math.sin(u*10))*w;brW=-.2*w;smile=w;back+=.08*w;if(u>2.2&&R.k==='cap')this.react=null;}
   if(R.k==='slam'){const up=u<.4,dn=u>=.4&&u<1.3;this._slUp=up;if(up){for(const [h,sd] of [[hR,-1],[hL,1]])h.set(sd*.17,ty+.62,.27);}if(dn){for(const [h,sd] of [[hR,-1],[hL,1]])h.set(sd*.16,ty+.015,.36);}
    if(u<1.3){cR=cL=1;fR.set(0,-.3,1);fL.set(0,-.3,1);pR.set(0,-1,0);pL.set(0,-1,0);brA=1;jaw=up?.1:.5;lean=.35;}if(!R.hit&&u>.5){R.hit=1;this.opt.onSlam&&this.opt.onSlam(this);}if(u>2.2)this.react=null;}
   if(R.k==='oops'){const w=Math.sin(Math.PI*Math.min(1,u/1.8));const e=Math.min(1,w*2.2);hR.lerp(this.headLocal([.07,.03,-.06]),e);fR.set(0,1,-.3);pR.set(-1,0,0);cR=.6;hr=-.16*w;hy=(hy??0)-.2*w;back+=.06*w;smile=.35*w;brA=.4*w;if(u>1.8)this.react=null;}
   if(R.k==='wince'){const w=Math.sin(Math.PI*Math.min(1,u/1.4));brW=.8*w;hr=.18*w;hy=(hy??0)+.4*w;back+=.1*w;jaw=.15*w;smile=-.7*w;if(u>1.4)this.react=null;}}
  if(st.panic&&!this.grab&&!st.think){const c=this.headLocal([0,.06,.05]);hR.copy(c).add(new THREE.Vector3(-.12,-.03,.03));hL.copy(c).add(new THREE.Vector3(.12,-.03,.03));fR.set(.2,1,.15);fL.set(-.2,1,.15);pR.set(1,0,.2);pL.set(-1,0,.2);cR=cL=.25;
   wide=1;brW=1;hr=.06*Math.sin(t*19);back+=.06;jaw=.25+.1*Math.sin(t*9);smile=-.6;if(Math.random()<dt*6)this.sweatDrop();}
  else if(st.panic){wide=.8;brW=.8;if(Math.random()<dt*4)this.sweatDrop();}
  if(st.mated){const u=t-st.mated;tiltX=-1.05;back=.35;hp=-.45;hy=.2*Math.sin(u*1.3);hr=.25;jaw=.35;smile=-1;brW=1;wide=-.55;
   hR.set(-.3,ty+.75,.05+.1*Math.sin(u*2.3));hL.set(.3,ty+.72,.05+.1*Math.cos(u*2.1));fR.set(-.4,1,.3);fL.set(.4,1,.3);cR=cL=.15;if(!this.stars)this.mkStars();}
  if(st.elim&&!st.mated){back=.3;tiltX=-.15;hp=.25;brA=.4;const c=new THREE.Vector3(0,ty+.24,.13);hR.copy(c).add(new THREE.Vector3(.1,.0,.0));hL.copy(c).add(new THREE.Vector3(-.1,.03,.02));fR.set(1,.15,.1);fL.set(-1,.15,.1);pR.set(0,0,1);pL.set(0,0,1);cR=cL=.7;}
  // head look
  const lp=this.L(lookW),np=this.L(this.B.neck.getWorldPosition(new THREE.Vector3()));const dx=lp.x-np.x,dz=lp.z-np.z,dy=lp.y-np.y-.1;
  let yaw=Math.atan2(dx,Math.max(.05,dz));if(dz<0)yaw=Math.sign(dx)*1.3;const pitch=-Math.atan2(dy,Math.hypot(dx,dz));
  if(hy===null)hy=0;hy+=Math.max(-1.15,Math.min(1.15,yaw));if(!st.mated)hp=Math.max(-.4,Math.min(.95,pitch*.85+(st.think?.08:0)));
  // ---- set & step springs ----
  {const m=this.mug;if(m){const two=(R&&(R.k==='win'))||st.mated||st.panic;if(!this._mo){this._mo={p:m.position.clone(),q:m.quaternion.clone()};}
if(two&&m.parent!==this.root){this.root.attach(m);this._mq=m.quaternion.clone();this._my=m.position.y;}
else if(!two&&m.parent===this.root&&!this.grab){this.B.handL.attach(m);}
const k=Math.min(1,dt*6);if(m.parent===this.root){const up=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,m.rotation.y,0));m.quaternion.slerp(up,k);}else{m.position.lerp(this._mo.p,k);m.quaternion.slerp(this._mo.q,k);}}}
if(this.grab&&this._lc)lean=Math.min(lean,this._lc);Object.assign(s.lean,{t:lean+(st.mated?-.2:0)});s.twist.t=twist;s.sb.t=sb;s.back.t=back;s.hy.t=hy;s.hp.t=hp;s.hr.t=hr;s.brA.t=brA;s.brW.t=brW;s.wide.t=wide;{const L=this.talk>t&&this.opt&&this.opt.lip?this.opt.lip(this.fac):null;this.lipL=L;s.jaw.t=Math.max(jaw,this.talk>t?(L?.04+.42*L.open:.18+.18*Math.abs(Math.sin(t*17))):0);}s.tiltX.t=tiltX;s.sm.t=smile+(st.think?-.25:0);s.rise.t=rise;s.stk.t=R&&!this.grab?0:stk;this.stkL=stkL;
  s.cL.t=cL;s.cR.t=cR;s.pt.t=pt;s.hL.t.copy(hL);s.hR.t.copy(hR);s.fL.t.copy(fL.normalize());s.fR.t.copy(fR.normalize());s.pL.t.copy(pL.normalize());s.pR.t.copy(pR.normalize());
  s.ey.t=Math.max(-.4,Math.min(.4,(yaw-s.hy.v)*.8));s.ep.t=Math.max(-.3,Math.min(.3,(pitch-s.hp.v)*.6));
  s.hR.f=this.grab?(this.grab.held&&!this.grab.release?(this.grab.t0??=t,2.6+3.4*Math.min(1,(t-this.grab.t0)/.6)):(this.grab.ts??=t,1.6+Math.min(1,(t-this.grab.ts)/.3))):(R&&R.k==='slam'?(this._slUp?3.2:5.5):2.1);s.hL.f=R&&R.k==='slam'?(this._slUp?3.2:5.5):2;s.hR.pf=s.hL.pf=this.grab&&this.grab.held?10:(R&&R.k==='slam'&&!this._slUp)?0:6;
  if(t>this.blinkAt){this.blink=t;this.blinkAt=t+2+Math.random()*4*(Math.random()<.2?.2:1);}const bl=t-this.blink<.13?1:0;s.lid.t=Math.max(bl,st.mated?.55:0);
  const steps=Math.min(40,Math.ceil(dt/(1/240)));const h=dt/steps;for(let i=0;i<steps;i++)for(const k in s)s[k].step(h);
  this.apply(br,ty);this.fx(dt);}
 apply(br,ty){const s=this.sp,B=this.B,t=this.t;for(let i=0;i<this.bones.length;i++){this.bones[i].position.copy(this.rest[i]);this.bones[i].quaternion.identity();this.bones[i].scale.set(1,1,1);}
  // seated legs
  for(const S of ['L','R']){B['thigh'+S].rotation.set(-Math.PI/2+.05,0,S==='L'?-.06:.06);B['shin'+S].rotation.set(Math.PI/2-.1,0,0);B['foot'+S].rotation.set(.05,0,0);}
  const lean=s.lean.v-s.back.v,sh=Math.sin(t*.31+this.ph)*.025;
  B.hips.position.x-=s.sb.v*.42;B.hips.rotation.set(lean*.35,s.twist.v*.3+sh,sh*.6+s.sb.v*.18);B.spine.rotation.set(lean*.35+br*.012,s.twist.v*.35,s.sb.v*.4);B.chest.rotation.set(lean*.3-br*.018,s.twist.v*.35,s.sb.v*.32);B.clavR.position.x-=s.sb.v*.06;B.clavR.position.y+=Math.abs(s.sb.v)*.03;B.chest.scale.set(1+br*.008,1,1+br*.012);
  B.neck.rotation.set(s.hp.v*.4-lean*.45,s.hy.v*.4,s.hr.v*.4-s.sb.v*.45);B.head.rotation.set(s.hp.v*.6-lean*.45,s.hy.v*.6,s.hr.v*.6);
  B.jaw.rotation.x=s.jaw.v*.35;for(const S of ['L','R']){const b=B['mc'+S],r=this.rest[BI['mc'+S]],sd=S==='L'?1:-1;b.position.set(r.x+sd*.003*s.sm.v,r.y+.0035*s.sm.v-.004*s.jaw.v,r.z-.002*Math.abs(s.sm.v));b.rotation.z=sd*.3*s.sm.v;}B.eyeL.rotation.set(s.ep.v,s.ey.v,0);B.eyeR.rotation.set(s.ep.v,s.ey.v,0);
  const lid=Math.max(0,Math.min(1,s.lid.v)),wd=s.wide.v;for(const S of ['L','R']){const b=B['lid'+S];b.position.y=this.rest[BI['lid'+S]].y-.0085*lid+.004*Math.max(0,wd)-.004*Math.max(0,-wd);b.scale.y=1+.85*lid+.5*Math.max(0,-wd);
   const sd=S==='L'?1:-1;B['brow'+S].rotation.z=sd*(s.brA.v*.35-s.brW.v*.3);B['brow'+S].position.y+=.006*s.brW.v+.004*Math.max(0,wd)-.003*s.brA.v;}
  const rs=Math.max(0,s.rise.v);this.tilt.position.set(0,0,-.29*this.k);this.tilt.rotation.x=s.tiltX.v*.75;this.rig.position.set(0,.1*rs*this.k,(.29+.24*rs)*this.k);for(const S of ['L','R']){B['thigh'+S].rotation.x+=.45*rs;B['shin'+S].rotation.x-=.25*rs;}
  const sk=Math.max(0,Math.min(1,s.stk.v));this.stick.visible=sk>.02;this.setStick(this.stkL*Math.max(.05,sk),Math.max(.05,sk));
  this.rig.updateMatrixWorld(true);
  for(const S of ['L','R'])this.ik(S,ty);
  {const G=this.grab;if(G&&G.proxy&&!G.far&&!G.release&&this.flickT==null){const e=this.L(G.proxy.getWorldPosition(new THREE.Vector3())).sub(this.L(this.tip()));G.gc=(G.gc||new THREE.Vector3()).addScaledVector(e,1-Math.exp(-Math.min(this._dt||.016,.1)*12));if(G.gc.length()>.1)G.gc.setLength(.1);}}
  if(this.flickT!=null){const u=(t-this.flickT)/.5;if(u>=0&&u<1){const a=Math.pow(Math.sin(Math.PI*u),2);this.B.handR.rotateZ(-.6*a);this.B.handR.rotateX(.25*a);this.B.foreR.rotateZ(-.12*a);}else if(u>=1)this.flickT=null;}
  if(this.stick.visible&&this.grab&&!this.grab.release&&!this.react){const G=this.grab,tw=(G.proxy||G.obj).getWorldPosition(new THREE.Vector3());if(!G.proxy)tw.y+=G.h;this.rig.updateMatrixWorld(true);const H=this.B.handR,hw=H.localToWorld(this.stick.position.clone());
   const d=tw.sub(hw),L=d.length();const q=H.getWorldQuaternion(new THREE.Quaternion()).invert();d.normalize().applyQuaternion(q);this.stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);
   const ws=H.getWorldScale(new THREE.Vector3()).x;this.setStick(Math.max(.02,L/ws-.012)*sk,Math.max(.05,sk));this.stick.updateMatrixWorld(true);}}
 setStick(L,th){this.stLen=L;this.shaft.scale.set(th,Math.max(.001,L),th);this.stTip.position.y=-L;this.stTip.scale.setScalar(th);}
 ik(S,ty){const s=this.sp,B=this.B,sd=S==='L'?1:-1;const up=B['upper'+S],fo=B['fore'+S],ha=B['hand'+S];
  const target=s['h'+S].v.clone(),fd=s['f'+S].v.clone().normalize(),pn=s['p'+S].v.clone();
  // keep hands above the table top when in front of the table edge
  if(target.z>.2)target.y=Math.max(target.y,ty+.01);
  const sP=this.L(up.getWorldPosition(new THREE.Vector3()));const a=.29,b=.26;
  // wrist = palm target pulled back along the finger direction
  const wrist=target.clone().addScaledVector(fd,-.05);let d=wrist.clone().sub(sP);let len=d.length();const mx=(a+b)*.995;if(len>mx){d.multiplyScalar(mx/len);len=mx;}d.normalize();
  const pole=new THREE.Vector3(sd*.9,-1,-.5).normalize();const w=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  const cA=Math.max(-1,Math.min(1,(a*a+len*len-b*b)/(2*a*len))),sA=Math.sqrt(1-cA*cA);
  const elbow=sP.clone().addScaledVector(d,a*cA).addScaledVector(w,a*sA),wr=sP.clone().addScaledVector(d,len);
  const hinge=new THREE.Vector3().crossVectors(d,w).normalize();
  const rq=this.rig.getWorldQuaternion(new THREE.Quaternion());
  const basis=(dirLocal,xAxis)=>{const Y=dirLocal.clone().negate().normalize(),X=xAxis.clone().addScaledVector(Y,-xAxis.dot(Y)).normalize(),Z=new THREE.Vector3().crossVectors(X,Y);
   return rq.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)));};
  const qU=basis(elbow.clone().sub(sP),hinge),qF=basis(wr.clone().sub(elbow),hinge);
  // hand: fingers along fd, palm normal (+Z local) toward pn
  const Yh=fd.clone().negate(),Zh=pn.clone().addScaledVector(Yh,-pn.dot(Yh)).normalize(),Xh=new THREE.Vector3().crossVectors(Yh,Zh);
  const qH=rq.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xh,Yh,Zh)));
  const pq=up.parent.getWorldQuaternion(new THREE.Quaternion());up.quaternion.copy(pq.invert().multiply(qU));
  fo.quaternion.copy(qU.clone().invert().multiply(qF));
  // limit wrist bend relative to the forearm (no broken wrists)
  const rel=qF.clone().invert().multiply(qH);const ang=2*Math.acos(Math.min(1,Math.abs(rel.w)));if(ang>1.3)rel.slerp(new THREE.Quaternion(),1-1.3/ang);ha.quaternion.copy(rel);
  const c=Math.max(0,Math.min(1.1,s['c'+S].v)),p=S==='R'?Math.max(0,Math.min(1,s.pt.v)):0;
  B['fing'+S].rotation.x=-1.35*c;B['fing2'+S].rotation.x=-1.25*c;B['idx'+S].rotation.x=-1.3*c*(1-p);B['idx2'+S].rotation.x=-1.2*c*(1-p);
  B['thumb'+S].rotation.set(-.5*c,0,-sd*.5*c);}
 sweatDrop(){const m=new THREE.Mesh(SWG,SWM);this.B.head.add(m);m.position.set((Math.random()-.5)*.14,.14,.06+Math.random()*.03);m.userData.v=0;this.sweat.push(m);}
 mkStars(){this.stars=new THREE.Group();for(let i=0;i<5;i++){const m=new THREE.Mesh(STG,STM);m.position.set(Math.cos(i*1.256)*.15,0,Math.sin(i*1.256)*.15);this.stars.add(m);}this.stars.position.y=.25;this.B.head.add(this.stars);}
 fx(dt){for(let i=this.sweat.length-1;i>=0;i--){const m=this.sweat[i];m.userData.v+=dt*.5;m.position.y-=m.userData.v*dt;m.position.z+=dt*.02;m.scale.setScalar(Math.max(0,1-m.position.y*-4));if(m.position.y<-.02){this.B.head.remove(m);this.sweat.splice(i,1);}}
  if(this.stars){this.stars.rotation.y+=dt*3;this.stars.children.forEach((m,i)=>m.position.y=Math.sin(this.t*4+i)*.02);}
  if(this.ember){const p=this.puff&&this.t-this.puff<1.2;this.ember.material.color.setRGB(1,p?.6:.3,p?.25:.08);if(this.opt.smoke&&Math.random()<dt*(p?14:1.5)){const w=this.ember.getWorldPosition(new THREE.Vector3());this.opt.smoke(w,p);}}}
 tip(v=new THREE.Vector3()){this.rig.updateMatrixWorld(true);return this.stick.visible&&this.grab&&this.grab.far?this.stick.localToWorld(v.set(0,-this.stLen-.012,0)):this.B.handR.localToWorld(v.set(0,-.07,.02));}
 flick(){this.flickT=this.t;}
 grabStart(obj,h){this.grab={obj,h,held:false};this.opt.sfx&&this.opt.sfx('baton',this);this.state.think=false;this.idle=null;}
 grabEnd(){if(this.grab){if(!this.grab.release)this.opt.sfx&&this.opt.sfx('place',this);this.grab.release=true;this.grab.relT=this.t;}}
 say(txt,dur=2.4){if(!this.opt.talk())return;this.bub={txt,until:performance.now()+dur*1000};this.opt.voice&&this.opt.voice(this.fac,txt,this);this.talk=this.t+Math.min(1.6,.35+txt.length*.045);}
 dispose(){for(const m of [this.body,this.arm])m?.skeleton?.dispose();/* 10.40: free every per-commander geometry (props, chair, Blender clones); only the shared procedural rig cache is kept */const keep=this.geo?.blender?null:new Set([this.geo?.body,this.geo?.arm]);const cm=new Set();(this.root||this.chair).traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.geometry&&!(keep&&keep.has(o.geometry))){o.geometry.dispose();if(!o.isSkinnedMesh)[].concat(o.material).forEach(x=>x&&cm.add(x));}});if(this.root!==undefined&&!this.root.children.includes?.(this.chair))this.chair.traverse(o=>{if(o.isMesh)o.geometry.dispose();});cm.forEach(x=>x.dispose());
  this.root.traverse(o=>{if(o.isMesh&&o!==this.body&&o!==this.arm&&o.geometry!==SWG&&o.geometry!==STG){o.geometry.dispose();}});}}
const SWG=new THREE.SphereGeometry(.012,8,6),SWM=new THREE.MeshStandardMaterial({color:0x9fd0ff,roughness:.1,transparent:true,opacity:.85}),STG=new THREE.OctahedronGeometry(.022),STM=new THREE.MeshBasicMaterial({color:0xffe14a,toneMapped:false});
SWG.scale(1,1.5,1);
const SAYOK=()=>true;const pickL=a=>a[Math.random()*a.length|0];
// ---------- manager ----------
export class Commanders{constructor(scene,camera,opt){this.scene=scene;this.camera=camera;this.opt=opt;this.list=[];this.group=new THREE.Group();scene.add(this.group);this.vis=true;this.selfMode='hands';
  this.layer=document.createElement('div');this.layer.id='cmdbub';document.body.appendChild(this.layer);this.watch=null;}
 setup(seats,{half,cross,chair,self}){this.clear();const k=cross?7.4:6.2,R=half+.2*k;this.k=k;this.self=self;this.center=new THREE.Vector3(0,.3,0);
  seats.forEach((S,i)=>{const c=new Cmd(S.fac,k,{chair,look:this.opt.look,onSlam:this.opt.onSlam,smoke:this.opt.smoke,talk:()=>this.opt.talk(),lip:f=>this.opt.lip?this.opt.lip(f):null,voice:(...x)=>this.opt.voice&&this.opt.voice(...x),sfx:(...x)=>this.opt.sfx&&this.opt.sfx(...x)});const a=S.ang;// a = direction angle of the seat from centre (atan2(x,z))
   c.place(new THREE.Vector3(Math.sin(a)*R,-.27*k,Math.cos(a)*R),a+Math.PI,0);c.seat=i;this.group.add(c.root);this.list.push(c);
   const el=document.createElement('div');el.className='cbub';el.style.opacity=0;this.layer.appendChild(el);c.el=el;});
  this.applyVis();}
 clear(){for(const c of this.list){this.group.remove(c.root);c.dispose();c.el.remove();}this.list=[];}
 applyVis(){this.group.visible=this.vis;this.layer.style.display=this.vis?'':'none';this.list.forEach((c,i)=>{c.body.visible=!(i===this.self&&this.selfMode==='hands');{const f=c.body.visible?0:.58;if((f>0)!==c.amat.transparent){c.amat.transparent=f>0;c.amat.needsUpdate=true;}c.fade.value=f;}c.chair.visible=c.body.visible;});}
 setVisible(v){this.vis=v;this.applyVis();}setSelf(m){this.selfMode=m;this.applyVis();}
 get(i){return this.list[i];}
 think(i,on){const c=this.list[i];if(c){c.state.think=on;}}
 panic(set){this.list.forEach((c,i)=>{const on=set.includes(i);if(on&&!c.state.panic&&Math.random()<.8)c.say(pickL(c.F.lines.inchk));c.state.panic=on;});}
 react(i,k,line){const c=this.list[i];if(!c)return;if(k==='chk'){if(SAYOK())c.say(pickL(c.F.lines.chk));return;}if(k==='mated'){c.state.mated=c.t;c.state.panic=false;c.react=null;c.grab=null;}else if(k==='elim'){c.state.elim=true;c.setGrey(true);}else if(k==='win'){c.react={k:'win',t0:c.t};}else c.react={k,t0:c.t};if(k!=='cap'&&c.opt.sfx)c.opt.sfx('chair',c,k);
  const L=c.F.lines,key={cap:'cap',slam:'lostQ',wince:'lost',win:'win',mated:'mated',chk:'chk'}[k];if(line!==false&&key&&(k!=='cap'&&k!=='wince'||Math.random()<.55))c.say(pickL(L[key]));}
 radio(i,e){const c=this.list[i];if(!c)return false;const t=RPICK(c.fac,e);if(!t)return false;c.say(t);return t;}
 lookAll(p,dur=1.2){for(const c of this.list)c.look={p:p.clone(),until:c.t+dur};}
 reset(){for(const c of this.list){c.state={};c.react=null;c.grab=null;c.setGrey(false);if(c.stars){c.B.head.remove(c.stars);c.stars=null;}c.sp.tiltX.v=0;c.sp.tiltX.vel=0;}}
 update(dt){if(!this.vis||!this.list.length)return;const heads=this.list.map(c=>c.B.head.getWorldPosition(new THREE.Vector3()));const wp=this.watch?.parent?this.watch.getWorldPosition(new THREE.Vector3()):null;
  const now=performance.now(),W=innerWidth,H=innerHeight;
  this.list.forEach((c,i)=>{c.update(Math.min(dt,.1),{center:this.center,others:heads.filter((_,j)=>j!==i),watch:c.grab?null:wp});
   const b=c.bub,el=c.el;let txt=null;if(b&&now<b.until)txt=b.txt;else if(c.state.think)txt=tr('thinking')+'.'.repeat(1+((now/400)|0)%3);
   const hidden=i===this.self&&this.selfMode==='hands';if(txt&&!hidden){const p=c.B.head.localToWorld(new THREE.Vector3(0,.32,0)).project(this.camera);
    if(p.z<1){el.textContent=txt;el.classList.toggle('th',!!c.state.think&&!(b&&now<b.until));let bx=(p.x*.5+.5)*W;let by=(-p.y*.5+.5)*H;const bw=el.offsetWidth||90;{const mb=document.getElementById('matbar');if(mb&&mb.classList.contains('on')){const r=mb.getBoundingClientRect(),bh=el.offsetHeight||22;if(bx+bw/2>r.left-6&&bx-bw/2<r.right+6&&by-bh<r.bottom+6)by=r.bottom+6+bh;}}if(by>H*.55){bx=bw/2+14;by=H*.29;}/* 10.19: near-side bubble docks in the left gutter instead of covering the rank labels */const hud=document.getElementById('hud'),hr=hud&&hud.offsetParent?hud.getBoundingClientRect():null;if(hr&&by>hr.top&&by-30<hr.bottom&&bx+bw/2>hr.left-8)bx=hr.left-8-bw/2;bx=Math.max(bw/2+6,Math.min(W-bw/2-6,bx));el.style.transform=`translate(${bx}px,${by}px) translate(-50%,-100%)`;el.style.opacity=1;}else el.style.opacity=0;}else el.style.opacity=0;});}
 dispose(){this.clear();this.scene.remove(this.group);this.layer.remove();}}
// ---------- portraits (offscreen render, cached data URLs) ----------
const PCACHE={};
// 10.40: one shared offscreen renderer + 2D readback for every portrait (was a new WebGL context per faction:
// opening World War built ~30 contexts and blocked the main thread for ~45 s on software GL).
let PR=null;
function prt(size){if(!PR){const cv=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e0,0x384050,2.2));const d=new THREE.DirectionalLight(0xffffff,2.2);d.position.set(1,2,3);sc.add(d);
  const o=document.createElement('canvas');PR={r,sc,o,g:o.getContext('2d'),cam:new THREE.PerspectiveCamera(30,1,.05,10)};}
 if(PR.size!==size){PR.r.setSize(size,size,false);PR.o.width=PR.o.height=size;PR.size=size;}return PR;}
// 10.40: portraits never block the caller: an uncached face returns a tiny placeholder at once and is rendered
// one per tick afterwards; every <img>/background still showing the placeholder is swapped for the real face.
const PQ=[],PH={};let PQT=0;
const phold=k=>PH[k]||(PH[k]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><!--${k}--><circle cx="56" cy="44" r="22" fill="#6b6558"/><path d="M14 112c4-30 20-42 42-42s38 12 42 42z" fill="#55504a"/></svg>`));
function pump(){PQT=0;const k=PQ.shift();if(!k)return;const [f,z]=k.split('|');const u=renderPortrait(f,+z);const ph=PH[k];
 if(u&&ph){for(const im of document.querySelectorAll('img'))if(im.getAttribute('src')===ph)im.src=u;for(const e of document.querySelectorAll('[style*="background-image"]'))if(e.style.backgroundImage.includes(ph))e.style.backgroundImage=`url(${u})`;}
 if(PQ.length)PQT=setTimeout(pump,40);}
export function portrait(fac,size=112){const key=fac+'|'+size;const bk=BAKED[CMD_ART.mode+'|'+key];if(bk)return bk;if(PCACHE[key]!=null)return PCACHE[key]||'';if(!PQ.includes(key))PQ.push(key);if(!PQT)PQT=setTimeout(pump,400);return phold(key);}
export const portraitsPending=()=>PQ.length;
function renderPortrait(fac,size=112){const key=fac+'|'+size;if(PCACHE[key]!=null)return PCACHE[key];let c=null;try{const P=prt(size);
  c=new Cmd(fac,1,{chair:[0x333333,0x222222],talk:()=>false});c.chair.visible=false;P.sc.add(c.root);c.place(new THREE.Vector3(),0,.27);for(let i=0;i<30;i++)c.update(1/30,{center:new THREE.Vector3(0,.55,3),others:[],watch:null});
  const hp=c.B.head.getWorldPosition(new THREE.Vector3());P.cam.position.set(hp.x+.12,hp.y+.12,hp.z+.62);P.cam.lookAt(hp.x,hp.y+.08,hp.z);P.r.setClearColor(0,0);P.r.clear();P.r.render(P.sc,P.cam);
  P.g.clearRect(0,0,size,size);P.g.drawImage(P.r.domElement,0,0);PCACHE[key]=P.o.toDataURL('image/webp',.9);}catch(e){PCACHE[key]='';}
 if(c){try{P_rm(c);}catch(e){}}return PCACHE[key];}
function P_rm(c){PR&&PR.sc.remove(c.root);c.dispose();}

export function cmdGeo(fac,look){let F=FACS[fac];if(!F)return null;if(look){const o=look(fac,1);if(o)F={...F,...o,lines:{...F.lines,...(o.lines||{})}};}return (CMD_ART.mode!=='voxel'&&cmdGeoFor(fac,F,{BI,bindPos,ARMB}))||buildGeoC(F);}

// 10.13 animated portraits: the same head rendered with the jaw at 4 openings plus a blink, for lip-synced comms portraits
const PFCACHE={};
export function portraitFrames(fac,size=128){const bk=BAKED[CMD_ART.mode+'|'+fac+'|f'+size];if(bk)return bk;if(PFCACHE[fac])return PFCACHE[fac];return PFCACHE[fac]=portraitFramesRaw(fac,size);}
function portraitFramesRaw(fac,size){const out=[];try{const cv=document.createElement('canvas');cv.width=cv.height=size;const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e0,0x384050,2.2));const d=new THREE.DirectionalLight(0xffffff,2.2);d.position.set(1,2,3);sc.add(d);
  const c=new Cmd(fac,1,{chair:[0x333333,0x222222],talk:()=>false});c.chair.visible=false;sc.add(c.root);c.place(new THREE.Vector3(),0,.27);const ctx={center:new THREE.Vector3(0,.55,3),others:[],watch:null};for(let i=0;i<30;i++)c.update(1/30,ctx);
  c.blinkAt=1e9;const hp=c.B.head.getWorldPosition(new THREE.Vector3());const cam=new THREE.PerspectiveCamera(30,1,.05,10);cam.position.set(hp.x+.12,hp.y+.12,hp.z+.62);cam.lookAt(hp.x,hp.y+.08,hp.z);
  const pose=(jaw,lid)=>{const s=c.sp;for(const [k,v] of [['jaw',jaw],['lid',lid]])if(s[k]){s[k].v=v;s[k].t=v;}c.update(1e-4,ctx);if(s.jaw)s.jaw.v=jaw;if(s.lid)s.lid.v=lid;c.update(1e-4,ctx);c.B.jaw.rotation.x=jaw*.35;r.render(sc,cam);out.push(cv.toDataURL('image/webp',.9));};
  for(const j of [0,.33,.66,1])pose(j,0);pose(0,1);c.dispose();r.dispose();r.forceContextLoss?.();}catch(e){}return out;}

// build-time baker (called by tools/bake-portraits.mjs through __dbg.bakePortraits): renders every face fresh
export function bakeAll(modes=['blender','voxel'],sizes=[112],frameSizes=[160]){const out={},m0=CMD_ART.mode;
 try{for(const m of modes){CMD_ART.mode=m;for(const f of Object.keys(FACS)){for(const z of sizes){delete PCACHE[f+'|'+z];out[m+'|'+f+'|'+z]=renderPortrait(f,z);delete PCACHE[f+'|'+z];}
  for(const z of frameSizes){delete PFCACHE[f];const fr=portraitFramesRaw(f,z);out[m+'|'+f+'|f'+z]=fr;delete PFCACHE[f];}}}}finally{CMD_ART.mode=m0;}return out;}
