// Milestone 2: original procedural audio. Everything is synthesized at runtime with WebAudio (no samples),
// except commander voice clips, which are rendered offline with Kokoro-82M (Apache-2.0) and Piper CC0 voices (tools/gen-voice.py) from our own lines.
import VOICE0 from './voice-data.js';
import RV from './radio-voice.js';
const VOICE={};for(const k of new Set([...Object.keys(VOICE0),...Object.keys(RV)]))VOICE[k]={...(VOICE0[k]||{}),...(RV[k]||{})};
export function makeAudio(AC,{sfx:sfxBus,mus:musBus,voice:voiceBus,ui:uiBus,amb:ambOut}){
 const stats={};const hit=k=>{stats[k]=(stats[k]||0)+1;};
 const now=()=>AC.currentTime;
 // shared reverb send (generated impulse, stereo)
 const verb=AC.createConvolver();{const L=AC.sampleRate*2.8|0,b=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2);}verb.buffer=b;}
 const verbIn=AC.createGain();verbIn.gain.value=1;verbIn.connect(verb);const verbOut=AC.createGain();verbOut.gain.value=.55;verb.connect(verbOut);verbOut.connect(musBus);
 const sfxVerb=AC.createGain();sfxVerb.gain.value=.18;const sv=AC.createConvolver();sv.buffer=verb.buffer;sfxVerb.connect(sv);sv.connect(sfxBus);
 let nbuf=null;const noise=(dur)=>{if(!nbuf){const L=AC.sampleRate*2|0;nbuf=AC.createBuffer(1,L,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;}const s=AC.createBufferSource();s.buffer=nbuf;s.loopStart=Math.random();return s;};
 const env=(g,t,a,peak,d)=>{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);};
 const osc=(type,f,t,dur,out,peak=.3,a=.005)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);env(g,t,a,peak,dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+dur+.05);return o;};
 const burst=(t,dur,ft,fq,q,peak,out,a=.002)=>{const n=noise(),f=AC.createBiquadFilter(),g=AC.createGain();f.type=ft;f.frequency.setValueAtTime(fq,t);f.Q.value=q;env(g,t,a,peak,dur);n.connect(f);f.connect(g);g.connect(out);n.start(t,Math.random()*1.5);n.stop(t+a+dur+.05);return f;};
 const pan=(x,out)=>{if(!AC.createStereoPanner)return out;const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,x));p.connect(out);return p;};
 // 11.0 piece materials (match the per-nation finishes): partials [ratio, level, decay]
 const MAT={
  wood:{body:180,f0:760,part:[[1,.14,.04],[2.3,.05,.03]],click:[3000,.03,.3],scrape:900},
  brass:{body:170,f0:1650,part:[[1,.08,.22],[2.76,.05,.16],[5.4,.025,.1]],click:[3600,.02,.26],scrape:1300,wave:'sine'},
  enamel:{body:200,f0:2300,part:[[1,.07,.09],[3.1,.04,.06]],click:[5200,.015,.34],scrape:1700},
  gunmetal:{body:150,f0:1180,part:[[1,.09,.34],[2.41,.06,.26],[3.93,.04,.18],[6.12,.02,.12]],click:[2600,.025,.3],scrape:1100},
  lacquer:{body:190,f0:980,part:[[1,.12,.07],[2.1,.05,.05]],click:[4100,.022,.28],scrape:1000}};
 // ---------- game SFX ----------
 const S={
  lift(x=0){hit('lift');const t=now(),o=pan(x,sfxBus);const f=burst(t,.22,'bandpass',500,1.4,.07,o,.06);f.frequency.exponentialRampToValueAtTime(1600,t+.25);osc('sine',300,t,.06,o,.05);},
  place(x=0,heavy=0){hit('place');const t=now(),o=pan(x,sfxBus);// felt-and-wood clack: body thump + bright knock + short room
   const b=osc('sine',190+heavy*-50,t,.09,o,.5);b.frequency.exponentialRampToValueAtTime(95,t+.08);osc('triangle',740+Math.random()*80,t,.035,o,.16);
   burst(t,.03,'bandpass',3200,2.5,.32,o);burst(t,.05,'bandpass',3200,2.5,.05,sfxVerb);},
  slide(x=0,d=.3){hit('slide');const t=now(),o=pan(x,sfxBus);const f=burst(t,d,'bandpass',900,.9,.05,o,d*.4);f.frequency.linearRampToValueAtTime(600,t+d);},
  capture(x=0,q=0){hit('capture');const t=now(),o=pan(x,sfxBus);// crunch + debris clatter
   burst(t,.18,'lowpass',2400,.7,.6,o);const b=osc('square',70,t,.25,o,.25);b.frequency.exponentialRampToValueAtTime(38,t+.25);
   for(let i=0;i<7+q*6;i++){const tt=t+.06+Math.random()*.45;osc('triangle',900+Math.random()*1900,tt,.025+Math.random()*.03,o,.05+Math.random()*.06);burst(tt,.02,'highpass',2500,1,.06,o);}
   burst(t,.4,'lowpass',900,1,.15,sfxVerb);if(q)S.sting('loss',.5);},
  // 11.0 layered piece sounds by material: body thump + material transient + felt + room
  land(x=0,heavy=0,mat='wood'){hit('land:'+mat);const t=now(),o=pan(x,sfxBus);const M=MAT[mat]||MAT.wood;
   const b=osc('sine',M.body*(1-heavy*.22),t,.1+heavy*.04,o,.45+heavy*.15);b.frequency.exponentialRampToValueAtTime(M.body*.5,t+.09);
   for(const [h,v,d] of M.part)osc(M.wave||'sine',M.f0*h*(1+(Math.random()-.5)*.02),t+.002,d,o,v);
   burst(t,M.click[1],'bandpass',M.click[0],2.2,M.click[2],o);burst(t+.004,.05,'lowpass',420,.8,.06,o);
   burst(t,.06,'bandpass',M.click[0],2.5,.05,sfxVerb);},
  lift2(x=0,mat='wood'){hit('lift:'+mat);const t=now(),o=pan(x,sfxBus);const M=MAT[mat]||MAT.wood;
   burst(t,.012,'bandpass',M.click[0]*1.3,3,M.click[2]*.35,o);const f=burst(t+.01,.24,'bandpass',450,1.2,.05,o,.07);f.frequency.exponentialRampToValueAtTime(1500,t+.25);},
  slide2(x=0,d=.3,mat='wood'){hit('slide:'+mat);const t=now(),o=pan(x,sfxBus);const M=MAT[mat]||MAT.wood;
   const f=burst(t,d,'bandpass',M.scrape,1.1,.045,o,d*.35);f.frequency.linearRampToValueAtTime(M.scrape*.7,t+d);burst(t,d,'lowpass',260,.7,.05,o,d*.3);},
  baton(x=0){hit('baton');const t=now(),o=pan(x,sfxBus);// brass ferrule tick + claw snap
   osc('sine',2350,t,.08,o,.08);osc('sine',3710,t,.05,o,.05);osc('sine',5230,t+.012,.03,o,.03);burst(t+.012,.012,'highpass',5000,1,.12,o);},
  chair(x=0,k=''){hit('chair');const t=now(),o=pan(x,sfxBus);// wooden creak: rubbed resonances with pitch wobble
   const L=k==='slam'?.55:k==='mated'?.9:.4;const g=AC.createGain();env(g,t,.06,.11,L);g.connect(o);
   for(const [f0,q] of [[95,1],[143,.6]]){const s=AC.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f0,t);s.frequency.linearRampToValueAtTime(f0*(.8+Math.random()*.5),t+L);
    const lf=AC.createOscillator(),lg=AC.createGain();lf.frequency.value=17+Math.random()*9;lg.gain.value=f0*.18;lf.connect(lg);lg.connect(s.frequency);
    const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=780+Math.random()*500;bp.Q.value=7;const gg=AC.createGain();gg.gain.value=q;s.connect(bp);bp.connect(gg);gg.connect(g);s.start(t);lf.start(t);s.stop(t+L+.1);lf.stop(t+L+.1);}
   burst(t,L,'bandpass',1600,6,.025,o,.08);},
  sting(kind='win',lvl=1){hit('sting:'+kind);const t=now()+.02,o=sfxBus;// orchestral-ish brass stab + timpani roll + cymbal swell
   const ch=kind==='win'?[146.83,220,293.66,369.99,440]:[146.83,174.61,220,261.63,293.66];
   for(const f of ch)for(const dt of [-6,6]){const s=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();s.type='sawtooth';s.frequency.value=f;s.detune.value=dt;lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(2600,t+.12);lp.frequency.exponentialRampToValueAtTime(500,t+2.4);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045*lvl,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+2.8);s.connect(lp);lp.connect(g);g.connect(o);g.connect(sfxVerb);s.start(t);s.stop(t+2.9);}
   for(let i=0;i<14;i++){const tt=t-.5+i*.035;const b=osc('sine',73.4,tt,.25,o,.04+i*.012*lvl);b.frequency.exponentialRampToValueAtTime(60,tt+.2);}
   const b=osc('sine',73.4,t,1.4,o,.6*lvl);b.frequency.exponentialRampToValueAtTime(55,t+1.2);
   const n=noise(),hf=AC.createBiquadFilter(),g=AC.createGain();hf.type='highpass';hf.frequency.value=5000;g.gain.setValueAtTime(.0001,t-.7);g.gain.exponentialRampToValueAtTime(.09*lvl,t);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);n.connect(hf);hf.connect(g);g.connect(o);g.connect(sfxVerb);n.start(t-.7);n.stop(t+2.3);},
  heart(g=1){hit('heart');const t=now();for(const [d,v] of [[0,1],[.22,.7]]){const b=osc('sine',62,t+d,.18,sfxBus,.42*g*v);b.frequency.exponentialRampToValueAtTime(38,t+d+.16);burst(t+d,.05,'lowpass',180,1,.12*g*v,sfxBus);}},
  impact(big=0){hit('impact');const t=now();// low sub drop + reversed-air whoosh into the hit
   const w=burst(t-.0,.32,'bandpass',600,.8,.06+.05*big,sfxBus,.28);w.frequency.exponentialRampToValueAtTime(2600,t+.3);
   const s=osc('sine',90,t+.28,.7+big*.4,sfxBus,.38+.2*big);s.frequency.exponentialRampToValueAtTime(30,t+.95+big*.4);burst(t+.28,.9,'lowpass',400,1,.12+.08*big,sfxVerb);},
  stamp(){hit('stamp');const t=now();osc('square',110,t,.12,sfxBus,.12);osc('sawtooth',55,t,.35,sfxBus,.14);burst(t,.08,'highpass',3000,1,.12,sfxBus);burst(t,.6,'lowpass',700,1,.1,sfxVerb);},
  check(){hit('check');const t=now();osc('triangle',587,t,.25,sfxBus,.09);osc('triangle',880,t+.09,.35,sfxBus,.08);burst(t,.3,'bandpass',300,1,.08,sfxVerb);},
 };
 // ---------- UI sounds ----------
 let lastHover=0;
 const UI={
  hover(){const t=now();if(t-lastHover<.035)return;lastHover=t;hit('ui:hover');osc('sine',1850,t,.03,uiBus,.035);osc('sine',2770,t,.02,uiBus,.012);},
  select(){hit('ui:select');const t=now();osc('triangle',660,t,.08,uiBus,.09);osc('triangle',990,t+.055,.16,uiBus,.08);const b=osc('sine',120,t,.18,uiBus,.18);b.frequency.exponentialRampToValueAtTime(60,t+.16);burst(t,.05,'bandpass',2500,1.5,.05,uiBus);},
  back(){hit('ui:back');const t=now();osc('triangle',740,t,.07,uiBus,.07);osc('triangle',494,t+.05,.14,uiBus,.07);},
  whoosh(){hit('ui:whoosh');const t=now();const f=burst(t,.32,'bandpass',600,1.2,.09,uiBus,.2);f.frequency.exponentialRampToValueAtTime(3200,t+.3);osc('sine',220,t,.18,uiBus,.04);},
  reveal(){hit('ui:reveal');const t=now();const b=osc('sine',90,t,1.6,uiBus,.32);b.frequency.exponentialRampToValueAtTime(38,t+1.4);burst(t,.9,'lowpass',420,1,.22,uiBus,.6);[523,784,1046,1568].forEach((h,i)=>osc('triangle',h,t+.12+i*.07,1.4,uiBus,.035));},
  tab(){hit('ui:tab');const t=now();burst(t,.025,'bandpass',4200,3,.12,uiBus);osc('sine',1320,t,.04,uiBus,.03);},
  tick(v=.5){hit('ui:tick');const t=now();osc('sine',600+900*v,t,.05,uiBus,.07);},
  deny(){hit('ui:deny');const t=now();osc('square',180,t,.12,uiBus,.04);osc('square',150,t+.09,.16,uiBus,.04);},
  confirm(){hit('ui:confirm');const t=now();osc('sine',220,t,.5,uiBus,.1,.02);osc('triangle',330,t,.4,uiBus,.05,.02);burst(t,.12,'lowpass',800,1,.12,uiBus);},
 };
 // ---------- procedural music ----------
 // Original material generated from fixed seeds: chord loops + a seeded motif generator over a minor mode.
 const mtof=m=>440*Math.pow(2,(m-69)/12);
 const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
 const THEMES={
  menu:{bpm:66,root:50,prog:[[0,3,7],[-4,0,3],[-7,-4,0],[-5,-1,2]],seed:1907,lead:true,drums:'march',bright:1800},
  game:{bpm:58,root:45,prog:[[0,3,7],[-4,-1,3],[-7,-4,0],[-5,-1,2]],seed:4411,lead:false,drums:'clock',bright:900},
  battle:{bpm:84,root:43,prog:[[0,3,7],[1,5,8],[-2,2,5],[-4,0,3]],seed:7719,lead:true,drums:'march',bright:1400},
  campaign:{bpm:70,root:48,prog:[[0,4,7],[-3,0,4],[-5,-1,2],[-7,-3,0]],seed:2026,lead:true,drums:'march',bright:2000},
  credits:{bpm:62,root:52,prog:[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],seed:3300,lead:true,drums:'clock',bright:2400},
 };
 const M={cur:null,gain:{},bar:0,beat:0,next:0,tension:0,timer:null};
 const voiceOut=name=>{if(!M.gain[name]){const g=AC.createGain();g.gain.value=0;g.connect(M.duckIn||musBus);g.connect(verbIn);M.gain[name]=g;}return M.gain[name];};
 function pad(out,notes,t,dur,bright){for(const m of notes)for(const dt of [-9,0,8]){const s=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();s.type='sawtooth';s.frequency.value=mtof(m);s.detune.value=dt;lp.type='lowpass';lp.frequency.setValueAtTime(bright*.4,t);lp.frequency.linearRampToValueAtTime(bright,t+dur*.5);lp.frequency.linearRampToValueAtTime(bright*.5,t+dur);lp.Q.value=.5;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.022,t+dur*.35);g.gain.setValueAtTime(.022,t+dur*.8);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);s.connect(lp);lp.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.7);}}
 function bass(out,m,t,dur){const s=AC.createOscillator(),s2=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();s.type='triangle';s2.type='sine';s.frequency.value=mtof(m);s2.frequency.value=mtof(m-12);lp.type='lowpass';lp.frequency.value=420;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(lp);s2.connect(lp);lp.connect(g);g.connect(out);s.start(t);s2.start(t);s.stop(t+dur+.1);s2.stop(t+dur+.1);}
 function pluck(out,m,t,v=.06){const s=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();s.type='square';s.frequency.value=mtof(m);lp.type='lowpass';lp.frequency.setValueAtTime(2200,t);lp.frequency.exponentialRampToValueAtTime(300,t+.25);env(g,t,.004,v,.35);s.connect(lp);lp.connect(g);g.connect(out);s.start(t);s.stop(t+.45);}
 function horn(out,m,t,dur){for(const [ty,dt,v] of [['sawtooth',0,.03],['triangle',5,.05]]){const s=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain(),vib=AC.createOscillator(),vg=AC.createGain();s.type=ty;s.frequency.value=mtof(m);s.detune.value=dt;vib.frequency.value=5.2;vg.gain.value=0;vg.gain.linearRampToValueAtTime(6,t+dur*.6);vib.connect(vg);vg.connect(s.detune);
   lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(1500,t+.15);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.3);s.connect(lp);lp.connect(g);g.connect(out);s.start(t);vib.start(t);s.stop(t+dur+.4);vib.stop(t+dur+.4);}}
 function drum(out,kind,t,acc){if(kind==='timp'){const b=osc('sine',mtof(38),t,1.1,out,.35*acc);b.frequency.exponentialRampToValueAtTime(mtof(37),t+.8);burst(t,.08,'lowpass',400,1,.12*acc,out);}
  else if(kind==='snare'){burst(t,.12,'bandpass',1800,.8,.06*acc,out);osc('triangle',190,t,.05,out,.04*acc);}
  else if(kind==='tick'){burst(t,.015,'highpass',7000,1,.05*acc,out);}}
 // ---------- M24 adaptive score: one composition split into stems whose levels follow the match ----------
 // Stems: pad, bass, pulse (eighth-note ostinato), perc, lead (horn motif), war (taiko/timpani), choir. Mood bends harmony (losing = darker
 // Phrygian colour, winning = raised Picardy third); intensity adds layers, brightness and tempo. Changes land on bar lines.
 const STEMS=['pad','bass','pulse','perc','lead','war','choir'];
 THEMES.battle={bpm:96,root:45,prog:[[0,3,7],[1,5,8],[0,3,7],[-2,2,5]],seed:7703,lead:true,drums:'war',bright:2400};
 THEMES.brief={bpm:52,root:43,prog:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-1,2]],seed:5150,lead:false,drums:'none',bright:700};
 THEMES.endgame={bpm:54,root:47,prog:[[0,3,7],[-4,0,3],[-7,-3,0],[-5,-2,2]],seed:9091,lead:false,drums:'clock',bright:1100};
 Object.assign(M,{I:0,mood:0,phase:'open',duck:0,adaptive:true,stem:{},lv:{},bpm:0,cap:0});
 const duckF=AC.createBiquadFilter();duckF.type='lowpass';duckF.frequency.value=20000;const duckG=AC.createGain();duckF.connect(duckG);duckG.connect(musBus);M.duckIn=duckF;
 const stemOut=(name,st)=>{const k=name+':'+st;if(!M.stem[k]){const g=AC.createGain();g.gain.value=0;g.connect(voiceOut(name));M.stem[k]=g;}return M.stem[k];};
 function levels(name){const I=M.adaptive?M.I:(name==='game'?.35:.5),th=THEMES[name];const L={pad:1,bass:.55+.45*I,pulse:Math.max(0,Math.min(1,(I-.2)*2.2)),perc:th.drums==='none'?0:Math.max(.25,Math.min(1,I*1.6)),
  lead:th.lead?(name==='menu'?1:.6+.4*I):Math.max(0,(I-.62)*2.6),war:th.drums==='war'?1:Math.max(0,(I-.7)*3.3),choir:Math.max(0,(I-.8)*5)};
  if(name==='brief'){L.pulse*=.4;L.war=0;}if(name==='menu'){L.pulse=0;L.choir=0;}return L;}
 function applyLevels(name,t){const L=levels(name);M.lv=L;for(const st of STEMS){const g=stemOut(name,st);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(L[st],t+.9);}}
 function harmony(ch){const md=M.adaptive?M.mood:0;let c=ch.slice();if(md<-.35)c=c.map((x,i)=>i===0&&x===0?x:x===2?1:x);// darker: flat 2 colour
  if(md>.35&&c[0]===0)c=[0,4,7];return c;}
 function choir(out,notes,t,dur){for(const m of notes){for(const dt of [-6,6]){const s=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();s.type='triangle';s.frequency.value=mtof(m);s.detune.value=dt;f.type='bandpass';f.frequency.value=900;f.Q.value=1.2;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+dur*.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.4);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.5);}}}
 function scheduleBar(name,th,t,bar){const I=M.adaptive?M.I:.3,bpm=th.bpm*(1+(M.adaptive?.18*I:0)),spb=60/bpm,B=spb*4,ch=harmony(th.prog[bar%th.prog.length]),r=th.root,R=rng(th.seed+bar%16*97);M.bpm=Math.round(bpm);
  applyLevels(name,t);const O=st=>stemOut(name,st);
  pad(O('pad'),ch.map(x=>r+12+x),t,B,th.bright*(1+I*.9)*(M.mood<-.35?.75:1));bass(O('bass'),r+ch[0]-12,t,B*.9);
  if(I>.55)bass(O('bass'),r+ch[0]-12,t+spb*2,B*.4);
  if(th.lead&&bar%8>=2||I>.62){const scale=M.mood<-.35?[0,1,3,5,7,8,10,12,13,15]:[0,2,3,5,7,8,10,12,14,15];let pos=4+(R()*3|0);for(let i=0;i<4;i++){const step=[1,1,2,.5,.5,1][R()*6|0];const on=i*spb;if(on>=B)break;if(R()<.25)continue;pos=Math.max(0,Math.min(scale.length-1,pos+((R()*5|0)-2)));horn(O('lead'),r+12+scale[pos],t+on,spb*step*.95);}}
  if(M.lv.pulse>.01)for(let i=0;i<8;i++){if(R()<.55+I*.4)pluck(O('pulse'),r+24+ch[i%3===2?2:(i%2)],t+i*spb/2,.04);}
  if(th.drums==='march'){drum(O('perc'),'timp',t,1);if(bar%2===1)drum(O('perc'),'timp',t+spb*2,.6);for(let i=0;i<4;i++)if(bar%4>=2)drum(O('perc'),'snare',t+spb*(3+i*.25),.5+i*.15);}
  else if(th.drums!=='none'){for(let i=0;i<4;i++)drum(O('perc'),'tick',t+i*spb,.7+(i===0?.3:0)+I*.5);if(I>.45)drum(O('perc'),'snare',t+spb*3,.4+I*.4);}
  if(M.lv.war>.01){const w=O('war');drum(w,'timp',t,1);drum(w,'timp',t+spb*1.5,.55);drum(w,'timp',t+spb*2,.85);for(let i=0;i<4;i++)drum(w,'snare',t+spb*(3+i*.25),.4+i*.18);}
  if(M.lv.choir>.01)choir(O('choir'),[r+24+ch[0],r+24+ch[2]],t,B);}
 function pump(){const ahead=now()+.6;while(M.cur&&M.next<ahead){const th=THEMES[M.cur];const t=Math.max(M.next,now()+.05);scheduleBar(M.cur,th,t,M.bar);natBar(M.cur,th,t,M.bar);M.next=t+60/M.bpm*4;M.bar++;}}
 function duck(v){M.duck=v;const t=now();duckF.frequency.cancelScheduledValues(t);duckF.frequency.setTargetAtTime(v?700:20000,t,.25);duckG.gain.setTargetAtTime(v?.45:1,t,.3);}
 function stinger(kind){const t=now()+.02,out=voiceOut(M.cur||'game'),r=(THEMES[M.cur]||THEMES.game).root;hit('mstg:'+kind);
  if(kind==='capture'){horn(out,r+12,t,.35);horn(out,r+19,t,.35);drum(out,'timp',t,1.2);}
  else if(kind==='check'){for(let i=0;i<3;i++)drum(out,'snare',t+i*.09,.6+i*.2);horn(out,r+13,t+.25,.6);}
  else if(kind==='swing'){horn(out,r+16,t,.5);horn(out,r+19,t+.12,.5);horn(out,r+24,t+.24,.8);}}
 const music={
  set(name){if(name===M.cur)return;const t=now();for(const [k,g] of Object.entries(M.gain)){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1.8);}
   M.cur=name||null;hit('music:'+(name||'off'));if(!name)return;const g=voiceOut(name);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(1,t+2.5);M.bar=0;M.next=t+.1;M.bpm=THEMES[name].bpm;if(!M.timer)M.timer=setInterval(pump,150);pump();},
  tension(v){M.tension=Math.max(0,Math.min(1,v));M.I=Math.max(M.I,M.tension);},
  adapt(o){if('I' in o)M.I=Math.max(0,Math.min(1,o.I));if('mood' in o)M.mood=Math.max(-1,Math.min(1,o.mood));if('phase' in o)M.phase=o.phase;if('duck' in o&&!!o.duck!==!!M.duck)duck(!!o.duck);if('adaptive' in o)M.adaptive=!!o.adaptive;},
  nation(f){if(f===M.nat)return;M.nat=f||null;hit('nat:'+(f||'none'));},get nat(){return M.nat;},nations:()=>Object.keys(NAT),
  stinger,info:()=>({nat:M.nat,...({cur:M.cur,I:+M.I.toFixed(3),mood:+M.mood.toFixed(3),phase:M.phase,bpm:M.bpm,bar:M.bar,duck:M.duck,adaptive:M.adaptive,stems:Object.fromEntries(STEMS.map(s=>[s,+(M.lv[s]||0).toFixed(2)]))})}),
  themes:()=>Object.keys(THEMES),STEMS,get cur(){return M.cur;}};
 // ---------- 10.12 nation colour: each opponent nation adds its own mode, timbre and percussion over the score ----------
 const NAT={us:{sc:[0,2,4,7,9,12,14,16],v:'brass',p:'snare'},ir:{sc:[0,1,4,5,7,8,10,12,13],v:'reed',p:'daf'},ru:{sc:[0,2,3,5,7,8,10,12,14],v:'bell',p:'timp'},
  cn:{sc:[0,2,4,7,9,12,14,16,19],v:'zither',p:'gong'},il:{sc:[0,1,4,5,7,8,11,12],v:'reed',p:'daf'},uk:{sc:[0,2,4,5,7,9,11,12],v:'brass',p:'snare'},
  kp:{sc:[0,2,3,7,8,12,14,15],v:'brass',p:'timp'},fr:{sc:[0,2,4,6,7,9,11,12],v:'bell',p:'snare'},tr:{sc:[0,1,4,5,7,8,10,12],v:'reed',p:'daf'},
  in:{sc:[0,1,4,5,7,8,11,12,13],v:'zither',p:'tabla'},sa:{sc:[0,1,4,5,7,8,10,12],v:'reed',p:'daf'},br:{sc:[0,2,4,7,9,12,14,16],v:'zither',p:'shaker'}};
 function natVoice(out,kind,m,t,d){const f=mtof(m);
  if(kind==='reed'){const o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),bp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;lf.frequency.value=5.2;lg.gain.value=f*.012;lf.connect(lg);lg.connect(o.frequency);bp.type='bandpass';bp.frequency.value=f*3;bp.Q.value=2.5;env(g,t,.06,.09,d);o.connect(bp);bp.connect(g);g.connect(out);o.start(t);lf.start(t);o.stop(t+d+.2);lf.stop(t+d+.2);}
  else if(kind==='zither'){for(const [h,v] of [[1,.14],[2,.05],[3.01,.025]])osc('triangle',f*h,t,d*1.4,out,v,.002);}
  else if(kind==='bell'){for(const [h,v] of [[1,.08],[2.76,.04],[5.4,.02]])osc('sine',f*h,t,d*2,out,v,.002);}
  else{const o=osc('sawtooth',f,t,d,out,.035,.04);const o2=osc('square',f*1.003,t,d,out,.02,.04);}}
 function natPerc(out,kind,t,acc){if(kind==='daf'){const b=osc('sine',110,t,.18,out,.22*acc);b.frequency.exponentialRampToValueAtTime(70,t+.15);burst(t,.05,'bandpass',2600,1.5,.05*acc,out);}
  else if(kind==='tabla'){const b=osc('sine',220,t,.22,out,.18*acc);b.frequency.exponentialRampToValueAtTime(330,t+.04);b.frequency.exponentialRampToValueAtTime(180,t+.2);}
  else if(kind==='gong'){for(const [h,v] of [[1,.12],[1.48,.06],[2.31,.04]])osc('sine',90*h,t,2.6,out,v*acc,.01);burst(t,1.2,'bandpass',1200,3,.02*acc,out,.05);}
  else if(kind==='shaker'){burst(t,.06,'highpass',6000,1,.05*acc,out,.02);}
  else drum(out,kind,t,acc*.6);}
 function natBar(name,th,t,bar){const N=NAT[M.nat];if(!N||name==='menu'||name==='credits'||name==='brief')return;const I=M.adaptive?M.I:.3,spb=60/M.bpm,B=spb*4,r=th.root,R=rng((th.seed^(M.nat.charCodeAt(0)*131))+bar%16*53),out=stemOut(name,'lead');
  if(bar%4===1||(I>.5&&bar%2===1)){let pos=2+(R()*3|0);for(let i=0;i<6;i++){const on=i*spb*(R()<.5?.5:1)+(i?spb*.5:0);if(on>=B)break;if(R()<.3)continue;pos=Math.max(0,Math.min(N.sc.length-1,pos+((R()*5|0)-2)));natVoice(out,N.v,r+12+N.sc[pos],t+on,spb*(N.v==='zither'?.6:.9));}}
  const po=stemOut(name,'perc');if(N.p==='gong'){if(bar%8===0)natPerc(po,'gong',t,.8);}else for(let i=0;i<4;i++)if(R()<.25+I*.5)natPerc(po,N.p,t+spb*(i+(R()<.3?.5:0)),.5+I*.4);}
 // ---------- 10.12 ambience: procedural soundscape per board theme ----------
 const ambBus=AC.createGain();ambBus.gain.value=0;ambBus.connect(ambOut||sfxBus);const AMB={id:null,nodes:[],tm:null,lvl:.55};
 const AMBDEF={desert:['wind',700,.5],arctic:['wind',1400,.8],stratos:['wind',1800,.9],skyisland:['wind',1100,.6],mars:['wind',500,.5],moon:['hum',0,0],jungle:['rain',0,0],sakura:['chime',900,.3],snowglobe:['chime',1500,.25],
  urban:['war',0,0],carrier:['sea',0,0],strait:['sea',0,0],volcano:['lava',0,0],cyber:['hum',0,0],nightops:['night',0,0],classic:['room',0,0]};
 function loopN(ft,f,q,v){const n=AC.createBufferSource();n.buffer=noise(1).buffer;n.loop=true;const fl=AC.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=v;n.connect(fl);fl.connect(g);g.connect(ambBus);n.start();AMB.nodes.push(n);return {fl,g};}
 function lfo(param,rate,depth){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=rate;g.gain.value=depth;o.connect(g);g.connect(param);o.start();AMB.nodes.push(o);}
 function ambEvent(kind){const t=now()+.05,x=Math.random()*1.6-.8,o=pan(x,ambBus);
  if(kind==='chime'){const m=[72,74,76,79,81,84][Math.random()*6|0];for(const [h,v] of [[1,.03],[2.76,.012]])osc('sine',mtof(m)*h,t,2.2,o,v,.003);}
  else if(kind==='war'){const b=osc('sine',48,t,1.4,o,.12);b.frequency.exponentialRampToValueAtTime(28,t+1.2);burst(t,1.1,'lowpass',260,.7,.08,o,.04);}
  else if(kind==='lava'){for(let i=0;i<5;i++)burst(t+Math.random()*.4,.012,'highpass',3000,1,.05,o);}
  else if(kind==='rain'){osc('sine',3800+Math.random()*900,t,.05,o,.012);osc('sine',4200+Math.random()*900,t+.09,.05,o,.012);}
  else if(kind==='night'){osc('sine',4400,t,.03,o,.01);osc('sine',4400,t+.07,.03,o,.01);}
  else if(kind==='hum'){osc('sine',1200+Math.random()*1800,t,.04,o,.012);}
  else if(kind==='room'){burst(t,.01,'highpass',5000,1,.012,o);}
  else if(kind==='sea'){osc('sine',900+Math.random()*300,t,.12,o,.008);}
  // 11.0 Ambience 2.0 detail layer
  else if(kind==='gust'){const f=burst(t,2.4,'bandpass',500,.8,.09,o,1.1);f.frequency.linearRampToValueAtTime(1400,t+1.2);f.frequency.linearRampToValueAtTime(600,t+2.4);}
  else if(kind==='creak'){const c=osc('sawtooth',90+Math.random()*60,t,.5,o,.02,.08);c.frequency.linearRampToValueAtTime(140+Math.random()*80,t+.45);burst(t,.4,'bandpass',900,4,.02,o,.1);}
  else if(kind==='bird'){const f0=2200+Math.random()*1600;for(let i=0;i<2+(Math.random()*3|0);i++){const c=osc('sine',f0,t+i*.13,.09,o,.018,.01);c.frequency.exponentialRampToValueAtTime(f0*(1.25+Math.random()*.3),t+i*.13+.08);}}
  else if(kind==='drip'){const d=osc('sine',1400+Math.random()*900,t,.06,o,.03,.002);d.frequency.exponentialRampToValueAtTime(2600,t+.05);}
  else if(kind==='radio'){burst(t,.35,'bandpass',1800,3,.025,o,.02);osc('square',1200,t+.36,.06,o,.008);}
  else if(kind==='crackle'){for(let i=0;i<4+(Math.random()*6|0);i++)burst(t+Math.random()*.6,.006,'highpass',2000+Math.random()*3000,1,.04+Math.random()*.05,o,.001);}}
 const AMB2={desert:['gust',.5,4200],arctic:['creak',.45,3600],stratos:['gust',.6,3800],skyisland:['bird',.5,3000],mars:['gust',.45,4600],moon:['radio',.3,6000],jungle:['bird',.6,2400],sakura:['bird',.4,3400],snowglobe:['creak',.25,5200],urban:['radio',.35,5600],carrier:['radio',.4,5000],strait:['bird',.35,4200],volcano:['crackle',.7,1300],cyber:['radio',.4,4400],nightops:['radio',.3,5200],classic:['crackle',.8,900]};
 const ambient={set(id){if(id===AMB.id)return;AMB.id=id;clearInterval(AMB.tm2);AMB.tm2=null;const t=now();ambBus.gain.cancelScheduledValues(t);ambBus.gain.setValueAtTime(ambBus.gain.value,t);ambBus.gain.linearRampToValueAtTime(0,t+.8);
   const old=AMB.nodes;AMB.nodes=[];setTimeout(()=>old.forEach(n=>{try{n.stop();}catch(e){}}),900);clearInterval(AMB.tm);AMB.tm=null;const D=AMBDEF[id];hit('amb:'+(id||'off'));if(!D)return;const [k,f,dep]=D;
   if(k==='wind'||k==='chime'){const w=loopN('bandpass',f,.6,.5);lfo(w.fl.frequency,.07,f*dep*.6);lfo(w.g.gain,.11,.25);}
   if(k==='rain'){loopN('highpass',2500,.5,.18);loopN('lowpass',500,.7,.25);}
   if(k==='sea'){const s=loopN('lowpass',450,.7,.6);lfo(s.g.gain,.09,.45);loopN('highpass',3500,.5,.04);}
   if(k==='lava'){const l=loopN('lowpass',120,1,1.1);lfo(l.g.gain,.2,.4);}
   if(k==='war'){loopN('lowpass',220,.7,.5);loopN('bandpass',1400,.8,.03);}
   if(k==='hum'){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=k==='hum'&&id==='moon'?50:60;o.type='sawtooth';const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;g.gain.value=.05;o.connect(lp);lp.connect(g);g.connect(ambBus);o.start();AMB.nodes.push(o);loopN('bandpass',300,1,.12);}
   if(k==='night'){loopN('bandpass',4300,8,.05);loopN('lowpass',300,.7,.18);}
   if(k==='room'){loopN('lowpass',260,.6,.18);}
   const per={chime:2600,war:5200,lava:900,rain:1700,night:1500,hum:2200,room:2000,sea:2400,wind:0}[k];if(per)AMB.tm=setInterval(()=>{if(Math.random()<.6)ambEvent(k);},per);
   {const L2=AMB2[id];if(L2)AMB.tm2=setInterval(()=>{if(Math.random()<L2[1])ambEvent(L2[0]);},L2[2]);}
   // wide stereo air bed so the soundscape is no longer mono in the middle
   if(id!=='classic'&&id!=='moon')for(const x of [-.75,.75]){const n=AC.createBufferSource();n.buffer=noise(1).buffer;n.loop=true;n.playbackRate.value=x<0?1:.93;const fl=AC.createBiquadFilter();fl.type='highpass';fl.frequency.value=2200;const g=AC.createGain();g.gain.value=.025;n.connect(fl);fl.connect(g);g.connect(pan(x,ambBus));n.start();AMB.nodes.push(n);}
   ambBus.gain.linearRampToValueAtTime(AMB.lvl,t+3);},
  event(k){try{ambEvent(k);}catch(e){}},
  level(v){AMB.lvl=v;const t=now();ambBus.gain.cancelScheduledValues(t);ambBus.gain.setTargetAtTime(AMB.id?v:0,t,.4);},
  info:()=>({id:AMB.id,lvl:AMB.lvl,nodes:AMB.nodes.length}),ids:()=>Object.keys(AMBDEF)};
 // ---------- 10.12 richer move/capture layers ----------
 {const P0=S.place,C0=S.capture;
  S.place=function(x=0,heavy=0){P0.call(S,x,heavy);const t=now()+.045+Math.random()*.02,o=pan(x,sfxBus);// settle rattle + felt scuff, heavier pieces ring a little
   burst(t,.025,'bandpass',2200+Math.random()*900,3,.07,o);burst(now(),.07,'lowpass',600,.7,.08,o,.01);if(heavy)osc('sine',420*(1+Math.random()*.04),t,.25,o,.03);};
  S.capture=function(x=0,q=0){C0.call(S,x,q);const t=now(),o=pan(x,sfxBus);// sub-boom, metal ring, settling dust tail
   const b=osc('sine',62,t,.55+q*.4,o,.35+q*.15);b.frequency.exponentialRampToValueAtTime(28,t+.5);
   for(const [h,v] of [[1,.05],[2.41,.03],[3.93,.02]])osc('sine',(520+Math.random()*90)*h,t+.01,.5+q*.5,o,v*(1+q),.002);
   burst(t+.12,.9+q*.4,'bandpass',700,.6,.05,o,.2);burst(t,.3,'lowpass',900,.7,.12,sfxVerb);};}
 // ---------- commander voices ----------
 const cache={};let busyUntil={};const AN={},ABUF=new Float32Array(512),FBUF=new Uint8Array(256);
 function b64(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
 const voice={has:(f,txt)=>!!(VOICE[f]&&VOICE[f][txt]),
  async say(f,txt,x=0){const src=VOICE[f]&&VOICE[f][txt];if(!src)return false;const t=now();if((busyUntil[f]||0)>t)return false;hit('voice:'+f);busyUntil[f]=t+.4;
   try{cache[f+txt]??=await AC.decodeAudioData(b64(src));}catch(e){hit('voice:err');return false;}
   const b=cache[f+txt],s=AC.createBufferSource(),hp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;hp.type='highpass';hp.frequency.value=110;g.gain.value=1;s.playbackRate.value={us:1,ir:.97,ru:.92,cn:1.02,il:1,uk:1,kp:.96,fr:1,tr:1,in:1,sa:.97,br:1.03}[f]||1;
   s.connect(hp);hp.connect(g);g.connect(pan(x*.6,voiceBus));const an=AN[f]||(AN[f]=AC.createAnalyser());an.fftSize=512;g.connect(an);const w=AC.createGain();w.gain.value=.12;g.connect(w);w.connect(sfxVerb);s.start();busyUntil[f]=now()+b.duration/s.playbackRate.value;hit('voice:played');return true;},
  lines:f=>Object.keys(VOICE[f]||{}),busy:f=>(busyUntil[f]||0)>now(),
  // 1.2 lip-sync: mouth opening from RMS, width from spectral centroid of the live voice signal
  level(f){const an=AN[f];if(!an||(busyUntil[f]||0)<now())return null;an.getFloatTimeDomainData(ABUF);let e=0;for(let i=0;i<512;i++)e+=ABUF[i]*ABUF[i];const rms=Math.sqrt(e/512);an.getByteFrequencyData(FBUF);let n=0,d=0;for(let i=1;i<256;i++){n+=i*FBUF[i];d+=FBUF[i];}const cen=d?n/d/256:0;return{open:Math.min(1,rms*6),wide:Math.min(1,cen*3)};}};
 return {S,UI,music,voice,stats,ambient,MAT};
}
