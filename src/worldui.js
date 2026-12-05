import {makeCloud,platformBackend} from './cloudsave.mjs';
// World War overlay: globe campaign. game.js only plays the battles (same host contract as the War Room).
import * as W from './world.mjs';import * as DP from './diplo.mjs';import * as LT from './linked.mjs';import * as LV from './living.mjs';import * as WO from './worldorder.mjs';import EV from './era-voice.js';import NV from './news-voice.js';
import {makeGlobe,prep as prepGlobe} from './globe.js';import * as ART from './art102.js';
import * as S from './wstory.mjs';
import SVOICE from './wstory-voice.js';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='usir.world.auto';
let H,w=null,G=null,ui={sel:null};
// M37 · local autosave mirrored to the cloud-save abstraction; on load the newer copy wins.
const cloud=()=>{try{return H?.cloud?.()&&H.pf?makeCloud(platformBackend(H.pf())):null;}catch(e){return null;}};
function save(){if(w&&!w.online)try{const t=Date.now(),data=W.serialize(w);localStorage.setItem(KEY,JSON.stringify({t,w:data}));cloud()?.push('world',data,t);}catch(e){}}
function load(){try{let d=JSON.parse(localStorage.getItem(KEY));const C=cloud();if(C){const r=C.sync('world',d?{t:d.t||0,data:d.w}:null);if(r&&r.src==='cloud'){d={t:r.t,w:r.data};localStorage.setItem(KEY,JSON.stringify(d));}}return d?W.restore(d.w):null;}catch(e){return null;}}
const pic=n=>{const u=H.portrait(n);return `<span class="wpic" style="--c:${W.WN[n].col};${u?`background-image:url(${u})`:''}"></span>`;};
// 9.1 GNN ticker and broadcasts
function news(){let t=$('gwnews');if(!t){t=document.createElement('div');t.id='gwnews';t.className='gwnews';$('world').appendChild(t);}
 const hs=(w.news||[]).slice(0,8);t.innerHTML=`<b>GNN</b><div class="gwnt"><span>${hs.length?hs.map(e=>`<span class="gwni ${e.big?'big':''}"><em>T${e.t}</em> <span>${esc(e.head)}</span></span>`).join(' ◆ '):'<span>All quiet on the world stage.</span>'}</span></div>`;}
let bcT=0;function broadcast(e){let b=$('gwbc');if(!b){b=document.createElement('div');b.id='gwbc';b.className='gwbc';$('world').appendChild(b);}
 const line=LV.ANCHOR[e.kind]||LV.ANCHOR.big;b.innerHTML=`<div class="gwbcin gwbc2"><div class="gwstudio" style="background-image:url(${ART.newsStudio(e.kind)})"><div class="gwlive"><i></i>LIVE</div><div class="gwbug">GNN</div></div><header><b>GNN</b><span>BREAKING NEWS</span><i>T${e.t}</i></header><div class="gwanchor"></div><div class="gwl3"><h3>${esc(e.head)}</h3><p>${esc(e.body)}</p></div><small>“<span>${esc(line)}</span>”</small><div class="gwcrawl"><span>${esc(e.head)} ◆ ${esc(e.body)} ◆ ${esc(e.head)}</span></div><button class="wb" id="gwbcx">Continue</button></div>`;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');try{H.sfx('whoosh');}catch(x){}window.__bc=e;
 $('gwbcx').onclick=()=>{b.classList.remove('on');};clearTimeout(bcT);bcT=setTimeout(function auto(){if(window.__bcHold){bcT=setTimeout(auto,500);return;}b.classList.remove('on');},9000);
 try{const src=NV[line];if(src&&H.voiceOn&&H.voiceOn()){const a=new Audio('data:audio/ogg;base64,'+src);a.volume=H.vol?H.vol():.7;a.play().catch(()=>{});}}catch(x){}}
// 10.0 grand campaign: era gating, banner and voiced intros
function woGate(el){const o=w.wo,nx=WO.ERAS.find((E,i)=>i>o.era&&0)||null;
 el.querySelectorAll('[data-ltgo],[data-ltauto]').forEach(b=>{const d=b.dataset.ltgo||b.dataset.ltauto;if(!LT.isOpen(w,d)){b.disabled=true;b.closest('.gwlt')?.classList.add('locked');}});
 el.querySelectorAll('.gwlt.locked').forEach(c=>{if(!c.querySelector('.gwlock')){const E=WO.ERAS.find(E=>E.open.includes(c.dataset.d));c.insertAdjacentHTML('beforeend',`<small class="gwlock">🔒 <span>Opens in</span> <span>${E.y}</span></small>`);}});
 el.querySelectorAll('[data-dp]').forEach(b=>{if(!WO.can(w,b.dataset.dp)){b.disabled=true;}});
 const un=el.querySelector('.gwun');if(un&&ui.tab==='diplo'&&!WO.can(w,'un'))un.innerHTML='<h4>UN General Assembly</h4><p class="gwhint">🔒 <span>Opens in</span> <span>1991</span></p>';
 if(ui.tab==='diplo'&&!WO.can(w,'alliance'))el.querySelector('.gwtabs').insertAdjacentHTML('afterend','<p class="gwhint gwlock">🔒 <span>Diplomacy opens in</span> <span>1962</span></p>');}
function eraBanner(){let b=$('gwera');if(!w.wo){b&&b.remove();return;}if(!b){b=document.createElement('div');b.id='gwera';b.className='gweraban';$('world').appendChild(b);}
 const E=WO.era(w);b.innerHTML=`<em>${w.wo.year}</em> <b>${esc(E.name)}</b> <small><span>Goal</span>: <span>${esc(E.goal.txt)}</span></small>`;}
function eraIntro(){const o=w.wo;if(!o||o.seen===o.era)return;o.seen=o.era;save();const E=WO.era(w);let c=$('gwerac');if(!c){c=document.createElement('div');c.id='gwerac';c.className='gwbc';$('world').appendChild(c);}
 c.innerHTML=`<div class="gwbcin gwerain"><div class="gwerart" style="background-image:url(${ART.eraArt(o.era)})"><div class="gweray">${E.y}</div><div class="gweran">${esc(E.name)}</div><div class="gwerapips">${WO.ERAS.map((_,i)=>`<i class="${i<o.era?'past':i===o.era?'on':''}"></i>`).join('')}</div></div><header><b>${E.y}</b><span>${esc(E.name)}</span><i>${o.era+1}/${WO.ERAS.length}</i></header><p class="gwintro">${esc(E.intro)}</p><small class="gwgoal"><span>Goal</span>: <span>${esc(E.goal.txt)}</span></small><button class="wb" id="gwerax">Continue</button></div>`;c.classList.add('on');try{H.sfx('reveal');}catch(x){}
 $('gwerax').onclick=()=>c.classList.remove('on');
 try{const src=EV[E.intro];if(src&&H.voiceOn&&H.voiceOn()){const a=new Audio('data:audio/ogg;base64,'+src);a.volume=H.vol?H.vol():.7;a.play().catch(()=>{});}}catch(x){}}
function mount(){if($('world'))return;const d=document.createElement('div');d.id='world';d.innerHTML=`<div class="gwglobe" id="gwglobe"></div><div class="gwlabels" id="gwlabels"></div>
 <header class="gwtop"><div><div class="wk"><i></i>World War</div><div class="gwttl" id="gwttl">Global Campaign</div></div><div class="gwstats" id="gwstats"></div><div class="wbtns"><button class="wb" id="gwexit">Exit</button></div></header>
 <aside class="gwside" id="gwside"></aside><div class="gwlog" id="gwlog"></div><div class="gwleg">Fictional world · invented regions, not real borders</div>
 <div class="gwstory" id="gwstory"><div class="gwsbox"><div class="gwsk" id="gwsk">Global Conflict</div><div class="gwsn" id="gwsn"></div><p class="gwst" id="gwst"></p><div class="gwsopts" id="gwsopts"></div><button class="wb gwsnext" id="gwsnext">Continue</button></div></div><div class="gwpick" id="gwpick"><h2>Choose your nation</h2><p>Start from your home region and take the world one battle at a time. Terrain shapes every battle.</p><label class="gwgrand"><input type="checkbox" id="gwgrand"> <b>World Order</b> <small>Grand campaign · 1945–2050 · systems open era by era</small></label><div class="gwnats" id="gwnats"></div><div class="gwon" id="gwon"><b>Online World War</b><small>2–4 commanders · your local server</small><div class="gwonr"><select id="gwonat"></select><button class="wb" id="gwhost">Host</button><input id="gwcode" maxlength="6" placeholder="CODE"><button class="wb" id="gwjoin">Join</button></div><div class="gwlobby" id="gwlobby"></div><button class="wb gold" id="gwostart" style="display:none">Start war</button></div><div class="gwpb"><button class="wb" id="gwcont">Continue campaign</button><button class="wb" id="gwback">Back</button></div></div>`;
 document.body.appendChild(d);
 $('gwsnext').onclick=()=>{H.sfx('click');nextLine();};
 $('gwexit').onclick=()=>{H.sfx('click');close();H.menu();};$('gwback').onclick=()=>{H.sfx('click');close();H.menu();};
 $('gwcont').onclick=()=>{const s=load();if(s){w=s;H.sfx('click');begin();}};}
function chooser(){$('gwpick').classList.add('on');$('gwcont').style.display=load()?'':'none';
 $('gwnats').innerHTML=Object.keys(W.WN).map(n=>`<button class="gwnat" data-n="${n}" style="--c:${W.WN[n].col}">${pic(n)}<b>${esc(W.WN[n].name)}</b><small>${esc(W.REGIONS.find(r=>r.home===n).name)}</small></button>`).join('');
 $('gwonat').innerHTML=Object.keys(W.WN).map(n=>`<option value="${n}">${esc(W.WN[n].name)}</option>`).join('');
 $('gwhost').onclick=()=>{H.sfx('click');ON.nat=$('gwonat').value;onConn(()=>onSend({t:'wcreate',nat:ON.nat}));};
 $('gwjoin').onclick=()=>{H.sfx('click');ON.nat=$('gwonat').value;const c=$('gwcode').value.trim().toUpperCase();onConn(()=>onSend({t:'wjoin',code:c,nat:ON.nat}));};
 $('gwostart').onclick=()=>{H.sfx('click');onStart();};
 $('gwnats').querySelectorAll('.gwnat').forEach(b=>b.onclick=()=>{H.sfx('click');w=W.newWorld(b.dataset.n);if($('gwgrand').checked)WO.start(w);save();begin();});}
function begin(){mkG();$('gwpick').classList.remove('on');const home=W.REGIONS.find(r=>r.home===w.player).id;ui.sel=null;draw();G.focus(home,1);beat({});if(w.wo)eraIntro();}
function draw(){if(!w)return;mkG();W.ensure(w);LV.ensureLiving(w);news();eraBanner();const tg=W.targets(w);(LP.tg=new Set(tg||[]),G.set(w,tg));const m=W.mine(w).length,n=w.player;
 $('gwttl').innerHTML=`${pic(n)}${esc(W.WN[n].name)}`;
 $('gwstats').innerHTML=`<div><b>${m}</b><small>Regions</small></div><div><b>${W.mine(w).reduce((s,id)=>s+w.army[id],0)}</b><small>Armies</small></div><div><b>${w.cr[n]}</b><small>Credits +${W.income(w,n)}</small></div><div><b>${w.turn}</b><small>Turn · ${W.todAt(w,W.REGIONS.find(r=>r.home===n).id)}</small></div>${w.ng?`<div class="gwng"><b>+${w.ng}</b><small>New Game+</small></div>`:''}${w.endless?`<div class="gwng"><b>${w.wave}</b><small>Wave · best ${w.best}</small></div>`:''}<button class="wb gwend" id="gwend">End turn</button>`;
 $('gwend').onclick=endTurn;const mt=myTurn();$('gwend').disabled=!mt;$('gwend').textContent=w.online?(mt?'End turn':'Waiting…'):'End turn';
 if(w.online){const o=w.online,cn=o.order[o.cur];$('gwttl').insertAdjacentHTML('beforeend',`<span class="gwturn ${mt?'me':''}">${mt?'Your turn':esc(W.WN[cn].name)+' is moving'} · ${o.order.map(n=>`<i class="${n===cn?'on':''}" style="--c:${W.WN[n].col}">${esc(W.WN[n].name)}</i>`).join('')}</span>`);}
 $('gwlog').innerHTML=w.log.slice(-5).reverse().map(l=>`<div><i>T${l.t}</i>${esc(l.txt)}</div>`).join('');
 side();}
function endTurn(){if(w.online)return onEnd();H.sfx('click');const ev=W.endTurn(w);const dv=DP.tick(w);LT.tick(w);const nw=LV.tick(w);const wo=WO.tick(w);save();ui.sel=null;draw();G.flash&&G.flash(ev);{if(wo&&wo.era!=null){eraIntro();}else{const bg=nw.find(e=>e.big);if(bg)broadcast(bg);}}const hit=ev.filter(e=>e.foe===w.player&&e.win);if(hit.length)G.focus(hit[0].to);const o=W.over(w);if(o)overMsg(o);else beat({lost:hit.length>0});}

// M33 · online World War client. Same server as online duels; battles stay local, turns rotate through the server.
const ON={ws:null,me:null,room:null,seq:0};
function onSt(t,bad){$('gwlobby').innerHTML=`<i class="${bad?'bad':''}">${esc(t)}</i>`;}
function onSend(m){ON.ws?.readyState===1&&ON.ws.send(JSON.stringify(m));}
function onConn(first){if(ON.ws&&ON.ws.readyState<2){first();return;}let ws;try{ws=new WebSocket(H.srv().replace(/\/+$/,'')+'/ws');}catch(e){onSt('Bad server address',true);return;}ON.ws=ws;onSt('Connecting to '+H.srv()+'…');
 ws.onopen=()=>{ws.send(JSON.stringify({t:'hello',name:H.who?.()||'Commander',token:localStorage.getItem('usir.wtoken')||''}));};
 ws.onclose=()=>{if(ON.ws===ws){ON.ws=null;if(!w?.online)onSt('Disconnected',true);}};ws.onerror=()=>onSt('No server at '+H.srv()+' — run node server/server.mjs',true);
 ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.t==='welcome'){localStorage.setItem('usir.wtoken',m.token);ON.me=m.name;ON.id=m.id;first();}
  else if(m.t==='werr')onSt(m.e,true);
  else if(m.t==='wclosed'){ON.room=null;onSt('The war room closed.');$('gwostart').style.display='none';}
  else if(m.t==='wroom'){ON.room=m;lobby();if(w?.online){w.online.pl=m.players;draw();}}
  else if(m.t==='wstate'&&m.state&&m.seq>ON.seq){ON.seq=m.seq;const first=!w?.online;w=W.restore(JSON.parse(JSON.stringify(m.state)));w.player=ON.nat;w.online.cur=m.cur;w.online.pl=ON.room?.players||[];
   if(first)begin();else{ui.sel=null;draw();G?.flash&&G.flash(w.last||[]);}if(myTurn())H.sfx('confirm');const o=W.over(w);if(o)overMsg(o);}};}
function lobby(){const R=ON.room;if(!R)return;$('gwlobby').innerHTML=`<div class="gwcodebig">${esc(R.code)}</div>`+R.players.map(p=>`<div class="gwlp">${pic(p.nat)}<b>${esc(p.name||'?')}</b><small>${esc(W.WN[p.nat].name)}</small></div>`).join('')+(R.players.length<2?'<i>Waiting for commanders… share the code.</i>':'');
 $('gwostart').style.display=R.hid===ON.id&&!R.started&&R.players.length>=2?'':'none';}
function myTurn(){return !w?.online||w.online.order[w.online.cur]===ON.nat;}
function onStart(){const R=ON.room;if(!R)return;const order=R.order,x=W.newWorld(order[0]);
 for(const n of order.slice(1)){const h=W.REGIONS.find(r=>r.home===n).id;x.own[h]=n;}x.humans=order;x.online={code:R.code,order,cur:0};x.log.push({t:1,txt:`Online war: ${order.map(n=>W.WN[n].name).join(', ')}.`});
 onSend({t:'wstart',code:R.code,state:W.serialize(x)});}
function onEnd(){if(!myTurn())return;H.sfx('click');const o=w.online,last=o.cur===o.order.length-1;let ev=[];
 if(last){ev=W.endTurn(w);DP.tick(w);LT.tick(w);LV.tick(w);}else{w.att=0;}w.last=ev;w.out=o.order.filter(n=>!W.REGIONS.some(r=>w.own[r.id]===n));const s=W.serialize(w);onSend({t:'wend',code:o.code,state:s});}

// M32 · story beats: voiced lines, then a choice that changes the campaign
let aud=null,sq=[],scb=null;
function stopV(){if(aud){aud.pause();aud=null;}}
function sayLine(l){const el=$('gwstory');el.classList.add('on');$('gwsn').textContent=l.w==='nar'?'':S.WCAST[l.w].name;$('gwst').textContent=l.t;$('gwsopts').innerHTML='';$('gwsnext').style.display='';
 stopV();const b=SVOICE[l.w+'|'+l.t];if(b&&H.voiceOn?.()){aud=new Audio('data:audio/ogg;base64,'+b);aud.volume=H.vol?.()??1;aud.play().catch(()=>{});}}
function nextLine(){if(sq.length){sayLine(sq.shift());return;}stopV();const f=scb;scb=null;f?f():$('gwstory').classList.remove('on');}
function beat(ctx){if(!w||w.online||W.over(w))return false;const b=S.pending(w,ctx);if(!b)return false;sq=[...b.lines];$('gwsk').textContent='Global Conflict · '+(S.sst(w).seen.length+1);
 scb=()=>{$('gwsn').textContent='Your decision';$('gwst').textContent=b.prompt;$('gwsnext').style.display='none';
  $('gwsopts').innerHTML=b.opts.map((o,i)=>`<button class="gwsopt" data-i="${i}"><b>${esc(o.t)}</b><small>${esc(o.d)}</small></button>`).join('');
  $('gwsopts').querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{H.sfx('click');const r=S.choose(w,b.id,+x.dataset.i);save();draw();sq=[{w:'aide',t:r.opt.say}];scb=()=>{$('gwstory').classList.remove('on');beat(ctx);};nextLine();});};
 nextLine();return true;}
function ending(o){const k=S.ending(w,o),e=S.ENDINGS[k];w.endK=k;save();sq=[{w:'nar',t:e.text}];$('gwsk').textContent='Ending · '+e.title;scb=null;nextLine();$('gwsn').textContent=e.title;}

function overMsg(o){draw();if(w.endless&&o==='victory'){w.log.push({t:w.turn,txt:`Wave ${w.wave} crushed.`});}else ending(o);
 const t=o==='victory'?(w.endless?`Wave ${w.wave} crushed`:'The world is yours'):'Campaign lost';
 $('gwside').insertAdjacentHTML('afterbegin',`<div class="gwover">${t}</div><div class="gwpost">${o==='victory'&&!w.online?`<button class="wb" id="gwwave">${w.endless?'Next wave':'Endless war'}</button>`:''}${!w.online?`<button class="wb" id="gwngp">New Game+ ${Math.min(W.NG_MAX,(w.ng||0)+1)}</button>`:''}</div>`);
 const a=$('gwwave'),b=$('gwngp');
 if(a)a.onclick=()=>{H.sfx('confirm');$('gwstory').classList.remove('on');const f=W.startWave(w);save();ui.sel=null;draw();if(f[0])G.focus(f[0]);};
 if(b)b.onclick=()=>{H.sfx('confirm');$('gwstory').classList.remove('on');w=W.newGamePlus(w);save();begin();};}
const TICON={logi:'<path d="M3 15h11v-7h4l3 4v3h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M3 8h9v7"/>',air:'<path d="M12 2l2 7 8 4v2l-8-2-1 5 3 2v2l-4-1-4 1v-2l3-2-1-5-8 2v-2l8-4z"/>',drone:'<circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M7 7l2 2M17 7l-2 2M7 17l2-2M17 17l-2-2"/>',armor:'<rect x="3" y="11" width="18" height="6" rx="3"/><path d="M7 11V8h7l2 3M14 9h7"/><circle cx="7" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="17" cy="14" r="1"/>',hq:'<path d="M4 20V9l8-5 8 5v11z"/><path d="M9 20v-6h6v6"/>'};
const tico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${TICON[k]||TICON.hq}</svg>`;
function techTree(n){const T=W.TECH,BR=['Economy','Air Power'],cols=[[],[]];for(const k in T)cols[T[k].br||0].push(k);for(const c of cols)c.sort((a,b)=>(T[a].req?1:0)-(T[b].req?1:0));
 const st=k=>W.has(w,n,k)?'have':(T[k].req&&!W.has(w,n,T[k].req))?'lock':w.cr[n]<T[k].cost?'poor':'open';
 const X=[25,75],Y=[34,62,90],lines=[];cols.forEach((c,i)=>{lines.push(`<path class="${W.has(w,n,c[0])?'lit':''}" d="M50 10 C50 20 ${X[i]} 18 ${X[i]} ${Y[0]-8}"/>`);for(let j=1;j<c.length;j++)lines.push(`<path class="${W.has(w,n,c[j-1])?'lit':''}" d="M${X[i]} ${Y[j-1]+8} L${X[i]} ${Y[j]-8}"/>`);});
 const node=(k,i,j)=>{const s=st(k);return `<div class="tnode ${s}" style="left:${X[i]}%;top:${Y[j]}%"><i>${tico(k)}</i><b>${esc(T[k].name)}</b><p>${esc(T[k].desc)}</p>${s==='have'?'<small>Researched</small>':s==='lock'?`<small>Requires ${esc(T[T[k].req].name)}</small>`:`<button class="wb" data-tech="${k}" ${s==='poor'?'disabled':''}>Research · ${T[k].cost} cr</button>`}</div>`;};
 return `<div class="ttree"><svg class="tlines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg><div class="troot"><i>${tico('hq')}</i><b>Command</b></div>${BR.map((b,i)=>`<em class="tbr" style="left:${X[i]}%">${b}</em>`).join('')}${cols.map((c,i)=>c.map((k,j)=>node(k,i,j)).join('')).join('')}</div>`;}
function tabs(){const t=ui.tab||'orders';return `<nav class="gwtabs">${[['orders','Orders'],['tech','Research'],['vets','Veterans'],['powers','Powers'],['diplo','Diplomacy'],['lt','Theatres'],['live','World'],...(w.wo?[['era','Era']]:[])].map(([k,l])=>`<button data-t="${k}" class="${t===k?'on':''}"><i class="gwti gwti-${k}"></i>${l}</button>`).join('')}</nav>`;}
function side(){const id=ui.sel,el=$('gwside'),n=w.player;
 if(!id){const t=ui.tab||'orders';let body='';
  if(t==='orders')body=`<p class="gwhint">${w.att<W.ATTACKS?'One offensive per turn. Gold rings mark regions you can attack; you need two armies on the border to launch.':'Offensive used. Recruit, move armies, then end the turn.'}</p><div class="gwlist">${W.targets(w).map(t=>{const r=W.byId(t);return `<button class="gwrow" data-id="${t}"><i style="--c:${W.WN[w.own[t]].col}"></i>${esc(r.name)}<small>${W.WXFX[W.wxAt(w,t)].ic} ${W.WXFX[W.wxAt(w,t)].n}${W.WXFX[W.wxAt(w,t)].def?' +1':''} · ${W.todAt(w,t)} · ${w.army[t]} def · Lv ${W.level2(w,t)}</small></button>`;}).join('')}</div>`;
  if(t==='tech')body=techTree(n);
  if(t==='vets'){const V=W.roster(w);body=`<p class="gwhint">Your pieces earn XP for captures, survival and victories. Elite knights fly drones, elite bishops become snipers, elite pawns and rooks start fortified.</p>`+Object.entries(V).sort((a,b)=>b[1].xp-a[1].xp).map(([sq,v])=>{const r=W.rankOf(v.xp),nx=W.RANKS[r+1];return `<div class="gwvet r${r}"><span class="gwchev">${'<i></i>'.repeat(Math.min(3,r))}${r>=4?'★':''}</span><b>${esc(W.PNAME[v.t])} ${esc(v.name)}</b><small>${W.RANKS[r].name} · ${v.xp} XP${nx?` / ${nx.xp}`:''} · ${v.kills} kills</small></div>`;}).join('');}
  if(t==='powers')body=W.alive(w).map(k=>`<div class="gwpow"><i style="--c:${W.WN[k].col}"></i><b>${esc(W.WN[k].name)}</b><small>${W.REGIONS.filter(r=>w.own[r.id]===k).length} regions · ${W.REGIONS.filter(r=>w.own[r.id]===k).reduce((s,r)=>s+w.army[r.id],0)} armies · ${w.tech[k].length} tech</small></div>`).join('');
  if(t==='era'&&w.wo){const o=w.wo;
   body=`<p class="gwhint">Grand campaign · 1945–2050. Meet the goal of each era for a bonus, or the calendar moves on after ${WO.TURNS} turns.</p>`+WO.ERAS.map((E,i)=>`<div class="gwera ${i===o.era?'on':i<o.era?'past':''}" data-era="${i}"><b><em>${E.y}</em> <span>${esc(E.name)}</span></b><small><span>${esc(E.goal.txt)}</span>${o.done.includes(E.id)?' ✓':''}</small><small class="gwlinks"><span>Opens</span>: ${E.open.map(d=>`<span>${esc(LT.DOM[d].name)}</span>`).join(', ')}${E.dip.length?', '+E.dip.map(x=>`<span>${esc(WO.SYS[x])}</span>`).join(', '):''}</small></div>`).join('')+(o.won?`<p class="gwhint"><b>World Order achieved.</b></p>`:'');}
  if(t==='live'){LV.ensureLiving(w);
   body=`<p class="gwhint">Every nation has a personality and remembers what you did to it.</p>`+W.alive(w).filter(k=>k!==n).map(k=>{const P=w.pers[k],o=LV.opinion(w,k,n),m=LV.memories(w,k,n).slice(0,3);
    return `<div class="gwpers" data-pn="${k}"><i style="--c:${W.WN[k].col}"></i><b>${esc(W.WN[k].name)}</b><em class="${o<0?'neg':o>0?'pos':''}">${o>0?'+':''}${o}</em><small><span>${esc(P.trait)}</span> · <span>${esc(P.desc)}</span></small>${m.length?`<ul>${m.map(e=>`<li><span>${esc(e.kind)}</span> · T${e.t}</li>`).join('')}</ul>`:''}</div>`;}).join('')
   +`<div class="gwun"><h4>GNN archive</h4>${(w.news||[]).slice(0,10).map(e=>`<div class="gwarc ${e.big?'big':''}"><em>T${e.t}</em> <b>${esc(e.head)}</b><small>${esc(e.body)}</small></div>`).join('')||'<p class="gwhint">No news yet.</p>'}</div>`;}
  if(t==='lt'){LT.lt(w);const ca=LT.canOp(w),h=w.lt.hist.find(x=>x.n===n);
   body=`<p class="gwhint">${ca?'One theatre operation per turn. A result on one board changes the others.':'Theatre operation used this turn.'}</p>`+LT.DK.map(d=>{const D=LT.DOM[d],f=LT.rival(w,d),me=LT.sup(w,n,d),fo=f?LT.sup(w,f,d):0;
    return `<div class="gwlt" data-d="${d}"><b>${D.ic} <span>${esc(D.name)}</span></b><span class="gwpips">${[0,1,2].map(i=>`<i class="${i<me?'on':''}"></i>`).join('')}</span><small><span>Rival</span>: <span>${f?esc(W.WN[f].name):'—'}</span> ${'●'.repeat(fo)}${'○'.repeat(LT.MAX-fo)}</small>
     <p><span>${esc(D.board)}</span> <span>${esc(D.buff)}</span></p><small class="gwlinks"><span>Links</span>: ${LT.LINKS[d].map(x=>`<span>${esc(LT.DOM[x].name)}</span>`).join(', ')}</small>
     <div class="gwdb"><button class="wb" data-ltgo="${d}" ${!ca||!f?'disabled':''}>Fight · level ${LT.level(w,d)}</button><button class="wb" data-ltauto="${d}" ${!ca||!f?'disabled':''}>Auto-resolve</button></div></div>`;}).join('')
   +(h?`<div class="gwvote ${h.res==='win'?'pass':'fail'}" id="gwltlast"><b><span>${esc(LT.DOM[h.d].name)}</span> · ${h.res==='win'?'VICTORY':h.res==='loss'?'DEFEAT':'DRAW'}</b><small>${h.fx.map(x=>`<span>${esc(x)}</span>`).join(' · ')}</small></div>`:'');}
  if(t==='diplo'){DP.dip(w);const ca=DP.canAct(w),D=w.dip,lv=D.votes[0];
   body=`<p class="gwhint">${ca?'One diplomatic action per turn. Allies cannot attack each other; trade pays both sides; sanctions drain the target.':'Diplomatic action used this turn.'}${DP.ceasefire(w)?' · <b>UN CEASEFIRE IN FORCE</b>':''}</p>`
   +W.alive(w).filter(k=>k!==n).map(k=>{const r=DP.rel(w,n,k),st=[DP.allied(w,n,k)?'Ally':'',DP.trading(w,n,k)?'Trade':'',DP.sanctioned(w,n,k)?'Sanctioned':'',DP.sanctioned(w,k,n)?'Sanctions you':''].filter(Boolean).join(' · ');
    return `<div class="gwdip" data-dn="${k}"><i style="--c:${W.WN[k].col}"></i><b>${esc(W.WN[k].name)}</b><small>${st||'Neutral'}</small><span class="gwrel"><u style="width:${(r+100)/2}%;background:${r>=0?'#6c6':'#d55'}"></u></span><em>${r>0?'+':''}${r}</em>
     <div class="gwdb"><button class="wb" data-dp="alliance" data-k="${k}" ${!ca||DP.allied(w,n,k)?'disabled':''}>Alliance</button><button class="wb" data-dp="trade" data-k="${k}" ${!ca||DP.trading(w,n,k)?'disabled':''}>Trade</button><button class="wb" data-dp="sanction" data-k="${k}" ${!ca||DP.allied(w,n,k)||w.cr[n]<DP.SANC_COST?'disabled':''}>Sanction · ${DP.SANC_COST} cr</button></div></div>`;}).join('')
   +`<div class="gwun"><h4>UN General Assembly</h4><select id="gwunres">${Object.entries(DP.RES).map(([k,R])=>`<option value="${k}">${esc(R.name)}</option>`).join('')}</select><select id="gwuntgt">${W.alive(w).map(k=>`<option value="${k}">${esc(W.WN[k].name)}</option>`).join('')}</select>
     <button class="wb" id="gwunvote" ${!ca||w.cr[n]<DP.UN_COST?'disabled':''}>Call vote · ${DP.UN_COST} cr</button><p class="gwhint" id="gwunfx">${esc(DP.RES.ceasefire.desc)}</p>
     ${lv?`<div class="gwvote ${lv.pass?'pass':'fail'}" id="gwlastvote"><b>${esc(DP.RES[lv.res].name)}${lv.target?' · '+esc(W.WN[lv.target].name):''}</b><strong>${lv.pass?'PASSED':'FAILED'} ${lv.tally.yes.length}–${lv.tally.no.length}</strong><small>Turn ${lv.turn} · called by ${esc(W.WN[lv.by].name)}</small><div class="gwvt">${['yes','no','abstain'].map(x=>lv.tally[x].map(m=>`<i class="${x}" title="${esc(W.WN[m].name)}" style="--c:${W.WN[m].col}"></i>`).join('')).join('')}</div></div>`:''}</div>`;}
  el.innerHTML=tabs()+body;if(w.wo)woGate(el);el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{H.sfx('click');ui.tab=b.dataset.t;side();});
  el.querySelectorAll('[data-tech]').forEach(b=>b.onclick=()=>{if(W.research(w,n,b.dataset.tech)){H.sfx('click');save();draw();}});
  el.querySelectorAll('[data-ltauto]').forEach(b=>b.onclick=()=>{const r=LT.auto(w,b.dataset.ltauto);window.__ltLast=r;H.sfx(r&&r.res==='win'?'confirm':'click');save();draw();});
  el.querySelectorAll('[data-ltgo]').forEach(b=>b.onclick=()=>{const o=LT.launch(w,b.dataset.ltgo);if(!o)return;save();H.sfx('click');H.duel({side:'w',fen:o.fen,specials:o.specials,lvl:o.lvl,yf:w.player,ef:o.foe,title:o.title,quip:({land:'This ground is ours.',sea:'The seas belong to us.',air:'You will never own the skies.',space:'Orbit is already ours.',cyber:'We are inside your network.'})[o.d],foe:o.foe,owner:API});close(true);});
  el.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,a=b.dataset.dp,r=a==='sanction'?DP.sanction(w,k):DP.propose(w,k,a);H.sfx(r.ok?'confirm':'click');window.__dipLast=r;save();draw();});
  const ur=$('gwunres');if(ur){const ut=$('gwuntgt');if(ui.unres)ur.value=ui.unres;if(ui.untgt&&[...ut.options].some(o=>o.value===ui.untgt))ut.value=ui.untgt;ut.onchange=()=>{ui.untgt=ut.value;};ur.onchange=()=>{ui.unres=ur.value;$('gwunfx').textContent=DP.RES[ur.value].desc;$('gwuntgt').style.display=ur.value==='ceasefire'?'none':'';};ur.onchange();
   $('gwunvote').onclick=()=>{const r=DP.callVote(w,ur.value,ur.value==='ceasefire'?null:$('gwuntgt').value);window.__dipLast=r;H.sfx(r.ok&&r.vote.pass?'confirm':'click');save();draw();};}}
 else{const r=W.byId(id),f=w.own[id],own=f===n,can=W.canAttack(w,id),op=W.operation2(w,id),st=W.staging(w,id);
  el.innerHTML=`<button class="gwx" id="gwdesel">✕</button><h4>${own?'Your region':W.targets(w).includes(id)?'Operation':'Out of reach'}</h4><div class="gwrn">${esc(r.name)}</div>
  <div class="gwmeta"><span>${W.TERR[r.terr].name}</span><span>Held by ${esc(W.WN[f].name)}</span><span>${w.army[id]} ${w.army[id]===1?'army':'armies'}</span><span>+${W.YIELD[r.terr]} cr</span>${!own?`<span>Level ${op.lvl}</span>`:''}${op.home&&!own?'<span class="gwcap">Capital</span>':''}</div>
  ${!own?`<div class="gwfoe">${pic(f)}<p>${esc(op.brief)}${st?` Strike from ${esc(W.byId(st).name)} with ${op.atk} ${op.atk===1?'army':'armies'} against ${op.def}.`:''}</p></div>`:`<p class="gwhint">${esc(W.TERR[r.terr].fx)}</p>`}
  <div class="gwadj"><small>Borders</small>${W.ADJ[id].map(a=>`<button class="gwchip" data-id="${a}" style="--c:${W.WN[w.own[a]].col}">${esc(W.byId(a).name)} · ${w.army[a]}</button>`).join('')}</div>
  ${own?`<button class="wb gwgo" id="gwrec" ${w.cr[n]<W.RECRUIT?'disabled':''}>Recruit army · ${W.RECRUIT} cr</button>${W.ADJ[id].filter(a=>w.own[a]===n).length&&w.army[id]>1?`<div class="gwadj"><small>Move one army to</small>${W.ADJ[id].filter(a=>w.own[a]===n).map(a=>`<button class="gwchip" data-mv="${a}" style="--c:${W.WN[n].col}">${esc(W.byId(a).name)}</button>`).join('')}</div>`:''}`
   :can?`<button class="wb gwgo" id="gwgo">Launch operation</button><button class="wb gwauto" id="gwauto">Auto-resolve</button>`:`<p class="gwhint">${w.att>=W.ATTACKS?'Your offensive for this turn is spent.':st?'Mass at least two armies on the border first.':'Take a bordering region first.'}</p>`}`;
  $('gwdesel').onclick=()=>{ui.sel=null;side();};if(can){$('gwgo').onclick=()=>go(id);$('gwauto').onclick=()=>auto(id);}
  if(own){$('gwrec').onclick=()=>{if(W.recruit(w,n,id)){H.sfx('click');save();draw();}};el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{if(W.move(w,n,id,b.dataset.mv)){H.sfx('click');save();draw();}});}}
 el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>pick(b.dataset.id));}
function pick(id){mkG();H.sfx('click');ui.sel=id;G.focus(id,0);side();}
function auto(id){const foe0=w.own[id];const op=W.launch2(w,id);if(!op)return;const win=W.clash(w,w.from,id,W.rng(Date.now()));W.resolve2(w,win?'win':'loss');LV.remember(w,foe0,w.player,win?'took':'attacked');save();H.sfx(win?'confirm':'click');draw();const o=W.over(w);if(o)overMsg(o);else beat({lost:false});}
function go(id){const op=W.launch2(w,id);if(!op)return;save();H.sfx('click');const q=`${W.byId(id).name} will not fall.`;
 H.duel({side:'w',fen:op.fen,specials:op.specials,lvl:op.lvl,yf:w.player,ef:op.foe,title:`Operation ${op.name}`,quip:q,foe:op.foe,wx:op.wx,tod:op.tod,owner:API});close(true);}
const LP={n:0,skip:0,k:''};
function labels(){if(!G||!w)return;const box=$('gwlabels');if(!box.children.length){box.innerHTML=W.REGIONS.map(r=>`<span data-id="${r.id}">${esc(r.name)}</span>`).join('');LP.k='';}
 // key on the label positions as drawn (rounded to whole pixels), not the raw camera matrix: OrbitControls damping leaves a sub-pixel
 // drift that lasts many seconds at low frame rates, and rewriting every label for motion nobody can see was pure waste
 const P=[];for(const s of box.children){const q=G.screen(s.dataset.id);P.push(q);}const k=P.map(q=>Math.round(q.x)+','+Math.round(q.y)+(q.front?'f':'b')).join(';')+'|'+innerWidth+'x'+innerHeight+'|'+w.turn+'|'+ui.sel+'|'+JSON.stringify(w.own).length+'|'+W.mine(w).reduce((s,id)=>s+w.army[id]*7+id.length,0)+'|'+Object.values(w.army).join(',');
 if(k===LP.k){LP.skip++;return;}LP.k=k;LP.n++;
 // 10.3 declutter: labels fade toward the limb and a lower-priority label that would overlap a placed one is hidden
 const kids=[...box.children],pr=kids.map((s,j)=>{const id=s.dataset.id,p=P[j];return {j,v:!p.front?-9:(ui.sel===id?9:0)+(w.own[id]===w.player?3:0)+(LP.tg&&LP.tg.has(id)?2:0)+(p.fd||0)};}).sort((a,b)=>b.v-a.v),placed=[],vis=new Array(kids.length).fill(0);
 for(const o of pr){if(o.v<=-9)continue;const p=P[o.j],wd=kids[o.j].offsetWidth||kids[o.j].textContent.length*7+30,ht=kids[o.j].offsetHeight||18,r={l:p.x-wd/2,r:p.x+wd/2,t:p.y-ht,b:p.y};if(placed.some(q=>r.l<q.r+4&&r.r>q.l-4&&r.t<q.b+2&&r.b>q.t-2))continue;placed.push(r);vis[o.j]=Math.min(1,Math.max(.25,((P[o.j].fd||1)-.05)*3));}
 let i=0;for(const s of box.children){const p=P[i],id=s.dataset.id;s.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-100%)`;s.style.opacity=vis[i++];s.dataset.a=w.army?.[id]??'';s.dataset.wx=W.WXFX[W.wxAt(w,id)].ic;s.dataset.tod=W.todAt(w,id);s.className=(ui.sel===id?'on ':'')+(w.own[id]===w.player?'mine':'');}}
// 10.40: from the menu the nation picker paints first and the globe (its own WebGL context) is built right after,
// instead of the click blocking until the globe's shaders compile.
window.__gwGlobe=()=>G&&{paused:G.paused};
// 10.45 · start baking the globe textures on the worker as soon as the player shows interest in World War (hovering or focusing
// its menu entry or the Campaigns category), so the globe is usually ready by the time it opens
{let warm=false;const want=e=>{if(warm)return;const t=e.target;if(t&&t.closest&&t.closest('#mworld,.m4cat[data-c="1"],[data-x="mworld"]')){warm=true;prepGlobe();window.__gwWarm=performance.now();}};
 document.addEventListener('pointerover',want,true);document.addEventListener('focusin',want,true);}
const mkG=()=>{if(!$('world')?.classList.contains('on'))return;if(!G){G=makeGlobe($('gwglobe'),{onPick:pick});G.onFrame=labels;}else G.resume();};
function open(lazy){mount();document.body.classList.add('inworld');$('world').classList.add('on');window.__skipR=true;
 if(!G){prepGlobe();if(lazy)setTimeout(mkG,50);else mkG();}else G.resume();}
function close(keep){$('world')?.classList.remove('on');document.body.classList.remove('inworld');window.__skipR=false;if(G)G.pause();}
const API={start(){open(true);w=null;chooser();},
 result(sub,segs){if(w?.lt?.pend){const res=/VICTORY|COMPLETE/.test(sub)?'win':/DEFEAT|FAILED/.test(sub)?'loss':'draw';w.lastLt=LT.resolve(w,res);ui.tab='lt';save();return true;}if(!w?.pend)return false;const res=/VICTORY|COMPLETE/.test(sub)&&!/TEAM DEFEAT/.test(sub)?'win':/DEFEAT|FAILED/.test(sub)?'loss':'draw';const foe0=w.own[w.pend];W.award(w,segs,res);w.lastRes=W.resolve2(w,res);LV.remember(w,foe0,w.player,res==='win'?'took':'attacked');save();return true;},
 back(){open();if(w.promos?.length){ui.tab='vets';ui.sel=null;}else if(w.lastLt){ui.sel=null;w.lastLt=null;}else ui.sel=w.lastRes?.id||null;draw();if(ui.sel)G.focus(ui.sel);const o=W.over(w);if(o)overMsg(o);else beat({lost:false});},
 broadcast,eraIntro,story:()=>w&&S.sst(w),beat,net:()=>({on:ON.ws?.readyState===1,room:ON.room,nat:ON.nat,seq:ON.seq,my:myTurn()}),get state(){return w;},overMsg,perf:()=>({...LP}),vets(){return W.roster(w);},set state(s){w=s;save();},pick,open,close,save,get globe(){return G;}};
export function initWorld(host){H=host;return API;}
