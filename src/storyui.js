// Story campaign player: animated cutscenes (letterbox, parallax backdrops, portraits, typewriter subtitles, voiced lines), choices, battles, endings.
import * as BS from './story.mjs';
import VOICE from './story-voice.js';
import * as NE from './nstory.mjs';
import {t as tr} from './i18n.mjs';
import {BOOKS,ORDER} from './nations.mjs';
import {NCOL} from './nations-cast.mjs';
import NVOICE from './nstory-voice.js';
// 7.1 · the player runs one "book" at a time: the Black Square (default) or a Nations' Story
const DEF={id:'bs',me:'us',key:'usir.story',title:'The Black Square',blurb:'Four commanders, one tournament, and someone rewriting the results. Your choices decide who stands with you and how it ends. A fictional story.',CAST:BS.CAST,CHAPTERS:BS.CHAPTERS,NODES:BS.NODES,start:'c1',side:{us:'l',aide:'l'}};
let D=DEF;const voiceOf=l=>D===DEF?VOICE[l.w+'|'+l.t]:NVOICE[D.id+'|'+l.w+'|'+l.t];
const node=s=>NE.node(D,s),advance=(s,a)=>NE.advance(D,s,a),newStory=()=>NE.newStory(D);
let KEY='usir.story';let H,st=null,root,aud=null,typing=null,timer=null,auto=true,li=0,lastCh=0,pendRes=null;
const $=s=>root.querySelector(s);const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const COL=NCOL;
const BG={dusk:'Desert academy · dusk',hall:'Tournament hall',tent:'Officers\' tent · midnight',server:'Server vault',arena:'Championship arena'};
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY));}catch(e){return null;}}
function mount(){root=document.createElement('div');root.id='story';root.innerHTML=`<div class="sbg"><i class="l1"></i><i class="l2"></i><i class="l3"></i><canvas class="sfx"></canvas></div>
<div class="sbar t"></div><div class="sbar b"></div><div class="sloc"></div>
<div class="sport l"><span></span></div><div class="sport r"><span></span></div>
<div class="ssub"><b class="sname"></b><p class="stext"></p><em class="snext">▸</em></div>
<div class="schap"><small></small><h2></h2></div><div class="spane"></div>
<div class="sctl"><button data-s="auto">AUTO</button><button data-s="skip">SKIP SCENE</button><button data-s="exit">EXIT</button></div>`;
 document.body.appendChild(root);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){H.sfx('click');act(b.dataset.s);return;}if(node(st||{at:'c1'})?.t==='scene'&&!root.querySelector('.spane.on'))tap();});
 addEventListener('keydown',e=>{if(!root.classList.contains('on'))return;if(e.key===' '||e.key==='Enter'){if(st&&node(st).t==='scene'&&!$('.spane').classList.contains('on')){e.preventDefault();tap();}}if(e.key==='Escape'){e.preventDefault();if(!st)act('exit');else act('skip');}});
 dust();}
function dust(){const c=$('.sfx'),x=c.getContext('2d');const P=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:.2+Math.random(),s:Math.random()*2+.5}));
 (function f(){if(root.classList.contains('on')){c.width=c.clientWidth;c.height=c.clientHeight;x.clearRect(0,0,c.width,c.height);const bg=root.dataset.bg;x.fillStyle=bg==='server'?'rgba(80,220,255,.5)':bg==='tent'||bg==='arena'?'rgba(255,220,150,.45)':'rgba(255,230,190,.35)';
  for(const p of P){p.x+=.0004*p.v*(bg==='server'?0:1);p.y+=bg==='server'?-.0012*p.v:.0002*Math.sin(p.x*20);if(p.x>1)p.x=0;if(p.y<0)p.y=1;x.globalAlpha=.4+.6*Math.abs(Math.sin(p.x*9+p.v));x.fillRect(p.x*c.width,p.y*c.height,p.s,p.s);}}requestAnimationFrame(f);})();}
function open(){H.hideMenu();root.classList.add('on');$('[data-s="auto"]').classList.toggle('on',auto);}
function close(){stopVoice();root.classList.remove('on','cine');H.menu();}
function stopVoice(){if(aud){aud.pause();aud=null;}clearInterval(typing);clearTimeout(timer);}
function act(a){if(a==='auto'){auto=!auto;$('[data-s="auto"]').classList.toggle('on',auto);return;}if(a==='exit'){save();close();return;}
 if(a==='skip'){const n=node(st);if(n.t==='scene'){stopVoice();advance(st,null);save();show();}return;}}
function endsDone(B){try{return JSON.parse(localStorage.getItem(B.key+'.ends')||'[]');}catch(e){return [];}}
function pick(){D=DEF;open();pane(`<small>NATIONS' STORIES</small><h2>Choose a nation</h2><div class="sopts snat">${ORDER.map(id=>{const B=BOOKS[id];return `<button data-p="n_${id}">${pic(id)}<b>${esc(B.title)}</b><span>${esc(B.CAST[B.me].name)} · ${endsDone(B).length} of ${NE.ends(B).length} endings</span></button>`;}).join('')}</div><div class="sbtns"><button data-p="back">BACK</button></div>`,{...Object.fromEntries(ORDER.map(id=>['n_'+id,()=>start(id)])),back:close});}
function start(id){D=id&&BOOKS[id]?BOOKS[id]:DEF;KEY=D.key;open();const s=load();pane(`<small>${D===DEF?'STORY CAMPAIGN':'NATIONS\' STORIES'}</small><h2>${esc(D.title)}</h2><p>${esc(D.blurb)}</p>
 <div class="sbtns">${s&&!D.NODES[s.at]?.t?.startsWith('x')&&s.path.length>1?`<button class="go" data-p="resume">CONTINUE · CHAPTER ${D.NODES[s.at].ch}</button>`:''}<button class="${s&&s.path.length>1?'':'go'}" data-p="new">NEW STORY</button><button data-p="back">BACK</button></div>`,{resume:()=>{st=s;lastCh=0;show();},new:()=>{st=newStory();lastCh=0;save();show();},back:close});}
function pane(html,acts){const p=$('.spane');p.innerHTML=html;p.classList.add('on');root.classList.remove('cine');p.querySelectorAll('[data-p]').forEach(b=>b.onclick=e=>{e.stopPropagation();H.sfx(b.dataset.p==='back'?'back':'confirm');p.classList.remove('on');acts[b.dataset.p]();});
 p.querySelectorAll('[data-p]').forEach(b=>b.onmouseenter=()=>H.sfx('hover'));}
function show(){const n=node(st);root.dataset.bg=n.bg||root.dataset.bg||'dusk';$('.sloc').textContent=BG[root.dataset.bg]||'';
 if(n.ch!==lastCh){lastCh=n.ch;const c=D.CHAPTERS[n.ch-1];const e=$('.schap');e.querySelector('small').textContent='CHAPTER '+c.n;e.querySelector('h2').textContent=c.title;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');H.sfx('whoosh');timer=setTimeout(show2,2600);return;}show2();}
function show2(){const n=node(st);
 if(n.t==='scene'){root.classList.add('cine');li=0;line();return;}
 root.classList.remove('cine');portraits(null,0,1);
 if(n.t==='choice'){pane(`<small>DECISION</small><h2>${esc(n.prompt)}</h2><div class="sopts">${n.opts.map((o,i)=>`<button data-p="o${i}"><b>${'AB'[i]}</b>${esc(o.t)}</button>`).join('')}</div>`,Object.fromEntries(n.opts.map((o,i)=>['o'+i,()=>{advance(st,i);save();show();}])));return;}
 if(n.t==='battle'){const o=n.op,sp=o.specials?Object.values(o.specials).map(x=>x.k==='fort'?'Fortress':x.k[0].toUpperCase()+x.k.slice(1)):[];
  pane(`<small>CHAPTER ${n.ch} · BATTLE</small><h2>${esc(o.title)}</h2><div class="sfoe">${pic(o.foe)}<div><b>${D.CAST[o.foe].name}</b><span>You play ${o.side==='w'?'White':'Black'} · difficulty ${o.lvl+1}${sp.length?' · special units: '+sp.join(', '):''}</span></div></div><p>Win or lose, the story goes on. The result changes what happens next.</p><div class="sbtns"><button class="go" data-p="go">TO THE BOARD</button><button data-p="back">SAVE &amp; EXIT</button></div>`,
   {go:()=>{root.classList.remove('on');stopVoice();H.duel({me:o.me||D.me,side:o.side,fen:o.fen||null,specials:o.specials||null,lvl:o.lvl,foe:o.foe,title:o.title});},back:()=>{save();close();}});return;}
 if(n.t==='end'){const done=JSON.parse(localStorage.getItem(KEY+'.ends')||'[]');if(!done.includes(st.at)){done.push(st.at);localStorage.setItem(KEY+'.ends',JSON.stringify(done));}setTimeout(()=>dispatchEvent(new CustomEvent('usir:storyEnd',{detail:{book:D.id,id:D===DEF?st.at:D.id+':'+st.at,title:n.title,rank:n.rank}})),0);
  pane(`<small>ENDING ${done.length} OF ${NE.ends(D).length} FOUND</small><div class="smedal ${n.rank}"></div><h2>${esc(n.title)}</h2><p>${esc(n.text)}</p><div class="sbtns"><button class="go" data-p="again">PLAY AGAIN</button><button data-p="back">MAIN MENU</button></div>`,{again:()=>{st=newStory();lastCh=0;save();show();},back:()=>{localStorage.removeItem(KEY);close();}});H.sfx('confirm');}}
const pic=n=>{const u=purl(n);return `<i class="spic" style='--c:${COL[n]};${u?`background-image:url("${u}")`:''}'></i>`;};
const AIDE='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' shape-rendering='crispEdges'><rect x='30' y='14' width='40' height='12' fill='#2b3442'/><rect x='26' y='24' width='48' height='4' fill='#1d242e'/><rect x='34' y='28' width='32' height='30' fill='#c99a74'/><rect x='30' y='28' width='6' height='24' fill='#3a2418'/><rect x='64' y='28' width='6' height='24' fill='#3a2418'/><rect x='40' y='38' width='6' height='5' fill='#1a1410'/><rect x='54' y='38' width='6' height='5' fill='#1a1410'/><rect x='44' y='50' width='12' height='3' fill='#8a4a3a'/><rect x='42' y='58' width='16' height='6' fill='#b08462'/><rect x='18' y='64' width='64' height='36' fill='#3d4b5e'/><rect x='46' y='64' width='8' height='20' fill='#e8e2d2'/><rect x='26' y='72' width='10' height='4' fill='#e8c547'/><rect x='64' y='72' width='10' height='4' fill='#e8c547'/></svg>`);
const purl=w=>w==='aide'||w==='nar'?AIDE:H.portrait(w);
function portraits(w,m,hide){for(const s of ['l','r']){const e=$('.sport.'+s);const who=w&&(D.side[w]||'r')===s&&w!=='nar'?w:null;
 if(who){const u=purl(who);if(e.dataset.w!==who){e.dataset.w=who;e.style.setProperty('--c',COL[who]);e.firstChild.style.backgroundImage=u?`url("${u}")`:'none';e.classList.remove('in');void e.offsetWidth;}e.classList.add('in','talk');e.dataset.m=m||'';}
 else{e.classList.remove('talk');if(hide){e.classList.remove('in');delete e.dataset.w;}}}}
function line(){const n=node(st),l=n.lines[li];stopVoice();if(li===0)portraits(null,0,1);portraits(l.w,l.m);const sub=$('.ssub');sub.classList.toggle('nar',l.w==='nar');sub.style.setProperty('--c',COL[l.w]);
 $('.sname').textContent=l.w==='nar'?'':D.CAST[l.w].name;const p=$('.stext'),T=tr(l.t);p.textContent='';let i=0;sub.classList.remove('done');
 typing=setInterval(()=>{p.textContent=T.slice(0,++i);if(i>=T.length){clearInterval(typing);sub.classList.add('done');}},22);
 const b=voiceOf(l);let dur=1400+l.t.length*55;
 if(b&&H.voiceOn()){aud=new Audio('data:audio/ogg;base64,'+b);aud.volume=H.vol();aud.play().catch(()=>{});aud.onended=()=>{if(auto)timer=setTimeout(tap,900);};}else if(auto)timer=setTimeout(tap,dur);}
function tap(){const n=node(st);if(n.t!=='scene')return;const p=$('.stext'),l=n.lines[li];if(!$('.ssub').classList.contains('done')){clearInterval(typing);p.textContent=tr(l.t);$('.ssub').classList.add('done');return;}
 stopVoice();if(++li<n.lines.length){line();return;}portraits(null);advance(st,null);save();show();}
// game hooks
function result(sub){if(!st||node(st).t!=='battle')return false;pendRes=/VICTORY/.test(sub)&&!/DEFEAT/.test(sub)?'win':/DEFEAT/.test(sub)?'loss':'draw';return true;}
function back(){open();if(pendRes){advance(st,pendRes);pendRes=null;save();}show();}
export function initStory(host){H=host;mount();return {start,pick,result,back,title:()=>D.title,book:()=>D.id,state:()=>st,_:{tap,act,show}};}
