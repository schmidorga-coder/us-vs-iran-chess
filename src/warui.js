// War Room: the grand-strategy overlay. Owns the campaign state; game.js only plays the battles.
import * as W from './war.mjs';
const $=id=>document.getElementById(id),N=W.NATIONS,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='usir.war.',GEO=W.geometry();
const ICON={air:'<path d="M12 2l2 7 8 3-8 3-2 7-2-7-8-3 8-3z"/>',drone:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><rect x="9" y="9" width="6" height="6"/>',
 intel:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="#0b0d10"/>',jam:'<path d="M12 3v18M5 7c4 3 10 3 14 0M5 17c4-3 10-3 14 0"/><path d="M3 3l18 18" stroke-width="2.6"/>',
 art:'<path d="M3 18h12l3-6M8 18v-5l9-6 2 3-9 6"/><circle cx="7" cy="19" r="2"/>',
 sf:'<path d="M12 2l8 4v6c0 5-4 9-8 10-4-1-8-5-8-10V6z"/>',
 carrier:'<path d="M2 15h20l-3 5H5zM6 15V9h5v6M14 12h6"/>',
 back:'<path d="M12 3l3 6 6 1-4.5 4 1 6.5L12 17l-5.5 3.5 1-6.5L3 10l6-1z"/>'};
const UNIT={drone:['Drone','Rides on your queen-side knight. It can also jump exactly two squares in any straight or diagonal line, over anything, and capture where it lands.'],
 sniper:['Sniper','Rides on your king-side knight. Twice per battle it can shoot a piece two squares away in a straight or diagonal line, if the square between is empty. It stays where it is.'],
 fighter:['Fighter Wing','Rides on your queen. Once per battle it can launch an air strike on an enemy piece two to four squares away in a straight or diagonal line, flying over anything. The queen stays where it is. Enemy carriers block strikes near them.'],
 artillery:['Artillery','Rides on your king-side rook. Once per battle it shells an enemy piece exactly three squares away in a straight line, over anything. Air cover does not stop it.'],
 sf:['Special Forces','Trains your e-pawn: besides its normal moves it may sidestep one square left or right onto an empty square.'],
 carrier:['Carrier Group','Rides on your queen-side rook. It shields itself and the squares around it from air strikes, and blockades its file: enemy pawns there cannot advance.'],
 fort:['Fortress','Fortifies your d-pawn. It cannot be captured until it has made three of your moves, or until it moves three times.']};
let H,st=null,ui={sel:null,tab:'orders'},wait=null;
const card=(k,o={})=>`<div class="wcard ${o.cls||''}" data-k="${k}" ${o.i!=null?`data-i="${o.i}"`:''}><svg viewBox="0 0 24 24">${ICON[k]||ICON.back}</svg><b>${k==='back'?'Command card':W.CARDS[k].name}</b><small>${k==='back'?'Face down':W.CARDS[k].desc}</small></div>`;
const chip=n=>`<i class="wchip" style="--c:${N[n].col}"></i>`;
const pic=n=>{const u=H.portrait(n);return `<span class="wpic" style="--c:${N[n].col};${u?`background-image:url(${u})`:''}"></span>`;};
function save(slot='auto'){if(!st)return;try{localStorage.setItem(KEY+slot,JSON.stringify({t:Date.now(),label:`${N[st.player].short} · Round ${st.round} · ${W.owned(st,st.player).length} sectors`,st}));}catch(e){}}
function load(slot){try{const d=JSON.parse(localStorage.getItem(KEY+slot));return d?{...d,st:W.restore(d.st)}:null;}catch(e){return null;}}
// ---------- DOM ----------
function mount(){if($('war'))return;const d=document.createElement('div');d.id='war';d.innerHTML=`<div class="wbg"></div><div class="wvig"></div>
 <header class="wtop"><div class="wtl"><div class="wk"><i></i>War Room</div><div class="wttl" id="wttl"></div></div><div class="wstats" id="wstats"></div><div class="wbtns"><button class="wb" id="wsave">Save</button><button class="wb" id="wexit">Exit</button></div></header>
 <div class="wmapw"><svg id="wmap" viewBox="0 0 ${W.W} ${W.H}"></svg><div class="wleg">Fictional theatre map · not a real-world border</div></div>
 <aside class="wside"><nav class="wtabs"><button data-t="orders">Orders</button><button data-t="armory">Armory</button><button data-t="diplo">Diplomacy</button></nav><div id="wpane"></div></aside>
 <section class="wfeed"><h4>Dispatches</h4><div id="wlog"></div></section>
 <div class="whand"><h4>Command cards</h4><div id="whand"></div></div>
 <button class="wend" id="wend"><span>End round</span><small>Skip your attack</small></button>
 <div class="wmodal" id="wmodal"><div class="wbox" id="wbox"></div></div>`;document.body.appendChild(d);
 d.querySelectorAll('.wtabs button').forEach(b=>b.onclick=()=>{ui.tab=b.dataset.t;H.sfx('click');render();});
 $('wsave').onclick=()=>{H.sfx('click');saveMenu();};$('wexit').onclick=()=>{H.sfx('back');save();close();H.menu();};
 $('wend').onclick=()=>{if(!st||st.phase!=='plan'||st.over)return;H.sfx('confirm');W.say(st,'news',st.player,`${N[st.player].short} holds position this round.`);aiPhase();};
 addEventListener('keydown',e=>{if(!d.classList.contains('on'))return;if(e.key!=='Escape')return;e.stopPropagation();if(!$('wmodal').classList.contains('on')||$('wbox').querySelector('.wnats')){unmodal();$('wexit').click();return;}const c=$('wbox').querySelector('[data-a="n"],[data-a="x"]');if(c)c.click();},true);}
function open(){mount();$('war').classList.add('on');document.body.classList.add('inwar');H.hideMenu();}
function close(){$('war')?.classList.remove('on');document.body.classList.remove('inwar');}
// ---------- map ----------
function drawMap(){const s=$('wmap');const p=st.player,tg=st.phase==='plan'&&!st.over?W.targets(st,p):[];const sel=ui.sel;
 const lanes=[];for(const a of W.LAND)for(const b of W.ADJ[a])if(a<b&&!(GEO.adj[a]||[]).includes(b))lanes.push([a,b]);
 const S=id=>W.SECTORS.find(x=>x.id===id);let h=`<defs><pattern id="wsea" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 7h14" stroke="#1d3a4a" stroke-width="1.4"/></pattern>
  <filter id="wglow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <radialGradient id="wshade" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
  <clipPath id="wclip"><rect width="${W.W}" height="${W.H}" rx="26"/></clipPath></defs><g clip-path="url(#wclip)"><rect width="${W.W}" height="${W.H}" fill="#0c1a22"/>`;
 W.SECTORS.forEach((x,i)=>{const pts=GEO.polys[i].map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ');if(x.sea){h+=`<polygon points="${pts}" fill="#0f2633"/><polygon points="${pts}" fill="url(#wsea)" opacity=".8"/>`;return;}
  const o=st.owner[x.id],t=tg.find(q=>q.to===x.id&&(!sel||q.from===sel)),cls=['wsec',o===p?'own':'',t?'tgt':'',sel===x.id?'sel':''].join(' ');
  h+=`<g class="${cls}" data-s="${x.id}"><polygon points="${pts}" fill="${N[o].col}" class="wfill"/><polygon points="${pts}" fill="url(#wshade)"/><polygon points="${pts}" class="wedge"/></g>`;});
 for(const [a,b] of lanes){const A=S(a),B=S(b);h+=`<path class="wlane" d="M${A.x} ${A.y}Q${(A.x+B.x)/2} ${Math.max(A.y,B.y)+50} ${B.x} ${B.y}"/>`;}
 if(sel)for(const t of tg.filter(q=>q.from===sel)){const A=S(sel),B=S(t.to);h+=`<path class="warrow" d="M${A.x} ${A.y}L${B.x} ${B.y}" marker-end="url(#wah)"/>`;}
 h=h.replace('</defs>','<marker id="wah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff5a4a"/></marker></defs>');
 for(const x of W.SECTORS){if(x.sea){h+=`<text class="wsea" x="${x.x}" y="${x.y}">${esc(x.name.toUpperCase())}</text>`;continue;}const o=st.owner[x.id];
  h+=`<g class="wlab" pointer-events="none"><circle cx="${x.x}" cy="${x.y-14}" r="9" fill="${N[o].col}" stroke="#0b0d10" stroke-width="2.5"/><text x="${x.x}" y="${x.y-10.5}" class="wlo">${N[o].short[0]}</text><text x="${x.x}" y="${x.y+12}" class="wln">${esc(x.name)}</text><text x="${x.x}" y="${x.y+27}" class="wly">${'◆'.repeat(x.y0)}</text></g>`;}
 h+=`<g class="wrose" transform="translate(${W.W-60} ${W.H-60})"><circle r="26"/><path d="M0-22L5 0 0 22-5 0z"/><text y="-30">N</text></g></g><rect width="${W.W}" height="${W.H}" rx="26" class="wframe"/>`;
 s.innerHTML=h;s.querySelectorAll('.wsec').forEach(g=>{g.onclick=()=>pick(g.dataset.s);g.onmouseenter=()=>H.sfx('hover');});}
function pick(id){if(!st||st.over)return;const p=st.player;H.sfx('click');
 if(st.owner[id]===p){ui.sel=ui.sel===id?null:id;}
 else{const t=W.targets(st,p).filter(q=>q.to===id);if(t.length&&st.phase==='plan'){if(!ui.sel||!t.some(q=>q.from===ui.sel))ui.sel=t[0].from;ui.to=id;}else{ui.sel=null;ui.to=id;}}
 if(st.owner[id]===p)ui.to=null;ui.tab='orders';render();}
// ---------- panels ----------
function stats(){const p=st.player,o=W.owned(st,p).length;$('wttl').innerHTML=`${chip(p)}${esc(N[p].name)} <em>· Round ${st.round}</em>`;
 $('wstats').innerHTML=`<div><small>Supply</small><b>${st.supply[p]}</b><em>+${W.income(st,p)}/round</em></div><div class="wprog"><small>Sectors held</small><b>${o}<em>/${W.WIN_AT} to win</em></b><span><i style="width:${Math.min(100,o/W.WIN_AT*100)}%"></i></span></div>
  <div class="wpow">${W.NK.map(n=>`<span class="${W.alive(st,n)?'':'out'}" style="--c:${N[n].col}" title="${esc(N[n].name)}"><i style="width:${W.owned(st,n).length/W.LAND.length*100}%"></i>${N[n].short} ${W.owned(st,n).length}</span>`).join('')}</div>`;}
function pane(){const p=st.player,P=$('wpane');document.querySelectorAll('.wtabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===ui.tab));
 if(ui.tab==='armory'){P.innerHTML=`<p class="wtip">Spend supply on special units for your next battle. One of each type you own deploys in each 1 v 1 battle and is used up.</p>`+
   Object.keys(W.COST).map(k=>`<div class="wunit"><svg viewBox="0 0 24 24">${ICON[k==='fort'?'back':k==='sniper'?'intel':k==='fighter'?'air':k==='carrier'?'carrier':k==='artillery'?'art':k==='sf'?'sf':'drone']}</svg><div><b>${UNIT[k][0]} <em>×${st.kit[p][k]||0}</em></b><small>${UNIT[k][1]}</small></div><button class="wb" data-buy="${k}" ${st.supply[p]<W.COST[k]?'disabled':''}>${W.COST[k]} supply</button></div>`).join('');
  P.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(W.buy(st,p,b.dataset.buy)){H.sfx('confirm');W.say(st,'news',p,`${UNIT[b.dataset.buy][0]} unit requisitioned.`);save();render();}});return;}
 if(ui.tab==='diplo'){const a=W.allyOf(st,p);P.innerHTML=W.NK.filter(n=>n!==p).map(n=>{const r=Math.round(W.relOf(st,n,p)),al=a===n,dead=!W.alive(st,n);
   return `<div class="wrel ${dead?'out':''}">${pic(n)}<div><b>${esc(N[n].name)}${al?' <em class="wal">Ally</em>':''}${dead?' <em>Knocked out</em>':''}</b><small>${esc(window.WAR_CMDN?.[n]||'')} · ${W.owned(st,n).length} sectors · ${traitTxt(n)}</small><span class="wbar"><i style="--v:${(r+100)/2}%;--c:${r>20?'#6fcf6a':r<-20?'#e0553f':'#d8b84a'}"></i></span><small>${r>40?'Friendly':r>10?'Warm':r>-10?'Neutral':r>-40?'Cold':'Hostile'} (${r>0?'+':''}${r})</small></div></div>`;}).join('')+
   (a?`<button class="wb warn" id="wbreak">Break the pact with ${N[a].short}</button><p class="wtip">Breaking a pact lets you attack them but sours relations with everyone who saw it.</p>`:`<p class="wtip">Alliance offers arrive between rounds. An ally will not attack you and can fight beside you in 2 v 2 battles, until it decides otherwise.</p>`);
  const b=$('wbreak');if(b)b.onclick=()=>confirm2('Break the pact?',`${N[a].name} will remember this.`,()=>{W.breakPact(st);for(const n of W.NK)if(n!==p&&n!==a)st.rel[n]&&(st.rel[n][p]=(st.rel[n][p]||0)-8);save();render();});return;}
 // orders
 const id=ui.to||ui.sel;if(!id){P.innerHTML=`<p class="wtip big">Select one of your sectors, then a glowing enemy border to attack it. You may launch one offensive per round.</p><p class="wtip">Win the battle at the commanders' table to take the sector, +2 supply and some of the enemy's supply.</p>`;return;}
 const x=W.SECTORS.find(s=>s.id===id),o=st.owner[id],t=W.targets(st,p).find(q=>q.to===id&&q.from===ui.sel);
 P.innerHTML=`<div class="wsect" style="--c:${N[o].col}"><small>${o===p?'Your sector':'Held by '+esc(N[o].name)}</small><h3>${esc(x.name)}</h3><div class="wsy">Yield ${'◆'.repeat(x.y0)} <em>+${x.y0} supply a round</em></div>
  <div class="wsn">Borders: ${[...W.ADJ[id]].map(n=>`<span style="--c:${N[st.owner[n]].col}">${esc(W.name(n))}</span>`).join('')}</div></div>`+
  (t&&st.phase==='plan'?`<div class="wopp">${pic(o)}<div><small>Opposition</small><b>${esc(H.cmdName(o))}</b><em>${['Recruit','Soldier','Veteran','Commander','General'][W.battleLevel(st,o)]} · strength ${Math.round(W.strength(st,o))}</em></div></div><button class="wb go" id="wgo">Launch offensive from ${esc(W.name(t.from))}</button>`:o!==p&&W.allied(st,p,o)?`<p class="wtip">Allied territory. Break the pact first to attack it.</p>`:o!==p?`<p class="wtip">Not on your border. Take a neighbouring sector first, or attack across a sea lane.</p>`:'');
 const g=$('wgo');if(g)g.onclick=()=>{H.sfx('confirm');attack(t);};}
const traitTxt=n=>{const t=N[n].trait;return [t.aggr>.6?'aggressive':t.aggr<.45?'cautious':'measured',t.bluff>.45?'bluffs often':'plays it straight',t.treach>.3?'unreliable ally':'keeps its word'].join(', ');};
function feed(){$('wlog').innerHTML=st.log.slice(0,24).map(l=>`<div class="wl ${l.kind}">${l.who?pic(l.who):'<span class="wpic sys"></span>'}<p><small>Round ${l.r} · ${({battle:'Battle',ally:'Diplomacy',betray:'Betrayal',quip:'Comms',elim:'Collapse',news:'Report',card:'Cards'})[l.kind]||'Report'}</small>${l.kind==='quip'?`<b>${esc(H.cmdName(l.who))}:</b> “${esc(l.text)}”`:esc(l.text)}</p></div>`).join('');}
function hand(){const h=st.hand[st.player];$('whand').innerHTML=h.length?h.map((k,i)=>card(k,{i})).join(''):'<p class="wtip">No cards. You draw one each round.</p>';}
function render(){if(!st)return;stats();drawMap();pane();feed();hand();$('wend').disabled=st.phase!=='plan'||!!st.over;}
// ---------- modals ----------
function modal(html,cls=''){const m=$('wmodal');$('wbox').className='wbox '+cls;$('wbox').innerHTML=html;m.classList.add('on');H.sfx('whoosh');}
function unmodal(){$('wmodal').classList.remove('on');}
const ask=(html,cls)=>new Promise(res=>{modal(html,cls);$('wbox').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{H.sfx('click');res(b.dataset.a);});});
function confirm2(h,p,fn){ask(`<h3>${esc(h)}</h3><p>${esc(p)}</p><div class="wrow"><button class="wb" data-a="n">Cancel</button><button class="wb warn" data-a="y">Confirm</button></div>`).then(a=>{unmodal();if(a==='y')fn();});}
function saveMenu(){const rows=[1,2,3].map(i=>{const d=load(i);return `<button class="wslot" data-a="${i}"><b>Slot ${i}</b><small>${d?esc(d.label)+' · '+new Date(d.t).toLocaleString():'Empty'}</small></button>`;}).join('');
 ask(`<div class="wk"><i></i>Save war</div><h3>Choose a slot</h3>${rows}<div class="wrow"><button class="wb" data-a="x">Cancel</button></div>`).then(a=>{unmodal();if(a!=='x'){save(a);W.say(st,'news',null,`War saved to slot ${a}.`);render();}});}
// The face-down card exchange. Each side may play one card; the other side trusts or calls.
async function exchange(A,D){const p=st.player,res=[];
 for(const n of [A,D]){const o=n===A?D:A;let play=null;
  if(n===p){if(!st.hand[p].length)continue;let pickI=0,claim=st.hand[p][0];
   const a=await new Promise(r=>{const draw=()=>{modal(`<div class="wk"><i></i>Command card · ${n===A?'you attack':'you defend'}</div><h3>Play a card face down</h3><p>Pick a card, then announce what it is. You may lie. ${esc(N[o].short)} will trust you or call it.</p>
     <div class="wcards">${st.hand[p].map((k,i)=>card(k,{i,cls:i===pickI?'on':''})).join('')}</div><div class="wclaim"><small>Announce</small>${W.CK.map(k=>`<button class="wb ${k===claim?'on':''}" data-c="${k}">${W.CARDS[k].name}</button>`).join('')}</div>
     <p class="wtip">${claim===st.hand[p][pickI]?'Honest claim.':'<b class="wlie">Bluff.</b> If they call it, you lose 2 supply and a pawn and the card fizzles.'}</p><div class="wrow"><button class="wb" data-a="skip">Keep my cards</button><button class="wb go" data-a="play">Play face down</button></div>`,'wide');
     $('wbox').querySelectorAll('.wcard').forEach(c=>c.onclick=()=>{pickI=+c.dataset.i;claim=st.hand[p][pickI];H.sfx('click');draw();});
     $('wbox').querySelectorAll('[data-c]').forEach(c=>c.onclick=()=>{claim=c.dataset.c;H.sfx('click');draw();});$('wbox').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{H.sfx('confirm');r(b.dataset.a);});};draw();});
   if(a==='skip')continue;play=W.playCard(st,p,pickI,claim);const called=W.aiCalls(st,o,claim);await reveal(play,called,o);res.push(W.resolveCard(st,play,called));}
  else{play=W.aiPlay(st,n,o);if(!play)continue;
   const a=await ask(`<div class="wk"><i></i>Command card</div><div class="wface">${pic(n)}<div><b>${esc(H.cmdName(n))}</b><p>“This is my ${esc(W.CARDS[play.claim].name)}. Believe it or not.”</p></div></div><div class="wcards">${card('back',{cls:'down'})}</div>
    <p><b>${esc(W.CARDS[play.claim].name)}:</b> ${esc(W.CARDS[play.claim].desc)}</p><p class="wtip">Trust it and the effect happens even if it is a bluff. Call it: a bluff fizzles and they pay 2 supply and a pawn. Call an honest card and you pay instead.</p>
    <div class="wrow"><button class="wb" data-a="trust">Trust</button><button class="wb warn" data-a="call">Call the bluff</button></div>`,'wide');
   await reveal(play,a==='call',p);res.push(W.resolveCard(st,play,a==='call'));}}
 return res;}
async function reveal(play,called,judge){const honest=play.card===play.claim,me=play.by===st.player;
 const head=!called?`${N[judge].short} trusts the card`:honest?`${N[judge].short} calls it, and it was honest`:`${N[judge].short} calls it: a bluff!`;
 const who=called?(honest?judge:play.by):null,line=called?(honest?'The card works and the caller pays the price.':'The card fizzles and the liar pays the price.'):honest?'The card works.':'The card works. The bluff was never checked.';
 if(!called&&!honest&&!me)W.say(st,'quip',play.by,W.quip(st,play.by,'bluffwin'));if(called&&!honest)W.say(st,'quip',judge,W.quip(st,judge,'bluffcaught'));
 W.say(st,'card',play.by,`${N[play.by].short} played a card claimed as ${W.CARDS[play.claim].name}. ${called?'Called':'Trusted'}; it was ${honest?'honest':'a bluff ('+W.CARDS[play.card].name+')'}.`);
 await ask(`<div class="wk"><i></i>Reveal</div><h3>${esc(head)}</h3><div class="wcards"><div class="wflip">${card(play.card,{cls:'rev'})}</div></div><p>${esc(line)}${who?` <b>${esc(N[who].short)}: -2 supply, one pawn fewer.</b>`:''}</p><div class="wrow"><button class="wb go" data-a="ok">Continue</button></div>`,'wide');}
// ---------- battles ----------
async function attack(t){const p=st.player,D=t.foe;await battle({A:p,D,from:t.from,to:t.to});}
async function battle(b){const p=st.player,foe=b.A===p?b.D:b.A,ally=W.allyOf(st,p);
 const foeAlly=W.allyOf(st,foe)||W.NK.filter(n=>n!==p&&n!==ally&&n!==foe&&W.alive(st,n)).sort((x,y)=>W.strength(st,y)-W.strength(st,x))[0];
 const can4=!!ally&&!!foeAlly&&ally!==foe;const kit=st.kit[p],dep=Object.keys(W.COST).filter(k=>kit[k]>0).map(k=>UNIT[k][0]);
 const a=await ask(`<div class="wk"><i></i>${b.A===p?'Offensive':'Under attack'}</div><h3>${esc(W.name(b.to))}</h3><div class="wface">${pic(foe)}<div><b>${esc(H.cmdName(foe))} · ${esc(N[foe].name)}</b><p>“${esc(W.quip(st,foe))}”</p></div></div>
  <p>${b.A===p?`You attack from ${esc(W.name(b.from))} and play White.`:`${esc(N[b.A].name)} attacks your sector from ${esc(W.name(b.from))}. You defend and play Black.`} Opposition: <b>${['Recruit','Soldier','Veteran','Commander','General'][W.battleLevel(st,foe)]}</b>.</p>
  <p>Special units deploying: <b>${dep.length?dep.join(', '):'none'}</b>${dep.length?' (1 v 1 only)':''}.</p>
  <div class="wrow"><button class="wb" data-a="auto">Auto-resolve</button>${can4?`<button class="wb" data-a="t4">2 v 2 with ${esc(N[ally].short)}</button>`:''}<button class="wb go" data-a="duel">1 v 1 at the table</button></div>${b.A===p?'<div class="wrow"><button class="wb ghost" data-a="x">Cancel</button></div>':''}`,'wide');
 if(a==='x'){unmodal();return;}
 st.phase='battle';const res=await exchange(b.A,b.D);const setup=W.battleSetup(st,b.A,b.D,res);
 b.res=res;b.side=setup.side;b.mode=a;b.ally=ally;b.foeAlly=foeAlly;
 if(a==='auto'){const ra=W.autoResolve(st,b.A,b.D);W.consumeKit(st,b.A,setup.specials,setup.side);W.consumeKit(st,b.D,setup.specials,setup.side);return finish(b,b.A===p?ra:inv(ra),true);}
 if(a==='duel'){W.consumeKit(st,b.A,setup.specials,setup.side);W.consumeKit(st,b.D,setup.specials,setup.side);}
 st.pend={...b,setup};save();
 await ask(`<div class="wk"><i></i>Battle orders</div><h3>${esc(W.name(b.to))}</h3><ul class="wnotes">${(setup.notes.length?setup.notes:['No card effects. A clean fight.']).map(n=>`<li>${esc(n)}</li>`).join('')}${a==='t4'?`<li>2 v 2: you and ${esc(N[ally].short)} against ${esc(N[foe].short)} and ${esc(N[foeAlly].short)}. Special units and card effects on the board do not apply in team battles.</li>`:''}</ul><div class="wrow"><button class="wb go" data-a="go">To the table</button></div>`,'wide');
 unmodal();launch();}
function launch(){const b=st.pend,p=st.player,foe=b.A===p?b.D:b.A;close();
 const title=`${b.A===p?'Offensive':'Defence'}: ${W.name(b.to)}`,q=W.quip(st,foe);
 if(b.mode==='t4')H.team({f4:[p,foe,b.ally,b.foeAlly],lvl:Math.min(3,W.battleLevel(st,foe)),title,quip:q,foe});
 else H.duel({side:b.side[p],fen:b.setup.fen,specials:b.setup.specials,lvl:W.battleLevel(st,foe),yf:p,ef:foe,title,quip:q,foe});}
const inv=x=>x==='win'?'loss':x==='loss'?'win':'draw';
function finish(b,r,auto){const p=st.player,foe=b.A===p?b.D:b.A;// r is the result from the player's view
 const line=W.applyBattle(st,b,b.A===p?r:inv(r));
 W.say(st,'quip',foe,W.quip(st,foe,r==='win'?'loss':r==='loss'?'win':undefined));if(r!=='draw')W.say(st,'quip',p,W.quip(st,p,r));
 delete st.pend;st.phase='ai';save();
 return ask(`<div class="wk"><i></i>${auto?'Auto-resolved':'After action report'}</div><h3 class="wres ${r}">${r==='win'?'Victory':r==='loss'?'Defeat':'Stalemate'}</h3><p>${esc(line)}.</p><div class="wrow"><button class="wb go" data-a="ok">Continue</button></div>`,'wide').then(()=>{unmodal();render();if(st.over)return over();if(b.A===p)aiPhase();else next();});}
// Battle results come back from game.js through this.
function result(sub){if(!st?.pend)return false;st.lastRes=/VICTORY|COMPLETE/.test(sub)&&!/TEAM DEFEAT/.test(sub)?'win':/DEFEAT|FAILED/.test(sub)?'loss':'draw';save();return true;}
function back(){open();render();const b=st.pend;if(!b)return;const r=st.lastRes;delete st.lastRes;
 if(r)return finish(b,r,false);
 ask(`<div class="wk"><i></i>Unfinished battle</div><h3>${esc(W.name(b.to))}</h3><p>The battle here was left before it ended.</p><div class="wrow"><button class="wb" data-a="c">Concede it</button><button class="wb go" data-a="f">Fight it again</button></div>`,'wide').then(a=>{unmodal();if(a==='f')launch();else finish(b,'loss',false);});}
// ---------- the AI half of the round ----------
function aiPhase(){st.phase='ai';ui.sel=ui.to=null;const ev=W.diplomacy(st);st.q=[];
 for(const e of ev){if(e.t==='offer')st.q.push(e);if(e.t==='betray'&&e.vs===st.player)st.q.push({t:'betrayed',by:e.by});}
 for(const x of W.aiTurns(st))st.q.push({t:'attack',...x});save();render();if(st.over)return over();next();}
async function next(){const p=st.player;while(st.q?.length){const e=st.q.shift();save();
  if(e.t==='offer'&&!W.allyOf(st,p)&&W.alive(st,e.by)){const a=await ask(`<div class="wk"><i></i>Diplomatic cable</div><div class="wface">${pic(e.by)}<div><b>${esc(H.cmdName(e.by))} · ${esc(N[e.by].name)}</b><p>“${esc(e.vs?`${N[e.vs].short} is getting too strong. Stand with us and we cut them down together.`:W.quip(st,e.by,'ally'))}”</p></div></div><p>${esc(N[e.by].short)} offers an alliance. Allies never attack each other, until one decides to. Reputation: ${traitTxt(e.by)}.</p><div class="wrow"><button class="wb" data-a="n">Decline</button><button class="wb go" data-a="y">Sign the pact</button></div>`,'wide');
   unmodal();if(a==='y'){W.accept(st,e.by);W.say(st,'quip',e.by,W.quip(st,e.by,'ally'));}else W.decline(st,e.by);render();continue;}
  if(e.t==='betrayed'){W.say(st,'quip',e.by,W.quip(st,e.by,'betray'));await ask(`<div class="wk"><i></i>Betrayal</div><div class="wface">${pic(e.by)}<div><b>${esc(H.cmdName(e.by))}</b><p>“${esc(W.quip(st,e.by,'betray'))}”</p></div></div><h3>${esc(N[e.by].name)} breaks your pact</h3><p>Your borders with them are open again.</p><div class="wrow"><button class="wb go" data-a="ok">Understood</button></div>`,'wide');unmodal();render();continue;}
  if(e.t==='attack'&&st.owner[e.to]===p&&W.alive(st,e.A)&&!W.allied(st,e.A,p)){render();return battle(e);}}
 st.q=[];if(st.over)return over();W.endRound(st);ui.sel=ui.to=null;save();render();}
function over(){const v=st.over==='victory';localStorage.removeItem(KEY+'auto');
 ask(`<div class="wk"><i></i>War over</div><h3 class="wres ${v?'win':'loss'}">${v?'The war is won':'Your nation has fallen'}</h3><p>Rounds: ${st.round} · Battles won: ${st.stats.won} · lost: ${st.stats.lost} · Bluffs that worked: ${st.stats.bluffs} · Bluffs you called: ${st.stats.calls}</p><div class="wrow"><button class="wb go" data-a="ok">Back to the menu</button></div>`,'wide').then(()=>{unmodal();st=null;close();H.menu();});}
// ---------- start screen ----------
function start(){open();st=null;$('wttl').innerHTML='';$('wstats').innerHTML='';$('wmap').innerHTML='';$('wpane').innerHTML='';$('wlog').innerHTML='';$('whand').innerHTML='';
 const auto=load('auto'),slots=[1,2,3].map(i=>[i,load(i)]);
 ask(`<div class="wk"><i></i>War Room</div><h3>Four powers. Sixteen sectors.</h3><p>Choose a nation and take the map one border battle at a time. Win battles at the commanders' table, buy special units, bluff with command cards and pick your allies carefully. Hold ${W.WIN_AT} sectors to win.</p>
  <div class="wnats">${W.NK.map(n=>`<button class="wnat" data-a="n:${n}" style="--c:${N[n].col}">${pic(n)}<b>${esc(N[n].name)}</b><small>${esc(H.cmdName(n))}</small><em>${traitTxt(n)}</em></button>`).join('')}</div>
  <div class="wrow">${auto?`<button class="wb go" data-a="auto">Continue · ${esc(auto.label)}</button>`:''}${slots.filter(s=>s[1]).map(([i,d])=>`<button class="wb" data-a="${i}">Load slot ${i} · ${esc(d.label)}</button>`).join('')}<button class="wb ghost" data-a="x">Back</button></div>`,'wide start').then(a=>{
  unmodal();if(a==='x'){close();H.menu();return;}
  if(a.startsWith('n:')){st=W.newWar(a.slice(2));W.say(st,'quip',st.player,W.quip(st,st.player));save();render();return;}
  const d=load(a);if(!d){start();return;}st=d.st;render();if(st.pend)back();else if(st.phase==='ai'||st.q?.length)next();});}
export function initWar(host){H=host;mount();return {start,result,back,active:()=>!!st?.pend,state:()=>st,_:{W,exchange,finish,aiPhase,next,H:()=>H}};}
