// 8.0 Editor Suite overlay: map (terrain + specials), rules and campaign editors, .usirmod export/import and the mod loader.
import * as M from './mod.mjs';
import {Chess} from 'chess.js';
import {SPECIALS} from './warchess.mjs';
const DRAFT='usir.mods2.draft',GL={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'},TC={forest:'Forest',river:'River',hills:'Hills',mud:'Mud'};
let el,H,D,tab='map',mi=0,brush='forest',msg='',bad=false,run=null,lastText='';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save=()=>localStorage.setItem(DRAFT,JSON.stringify(D));
export function initEditor(h){H=h;try{D=JSON.parse(localStorage.getItem(DRAFT));}catch{}if(!D||!D.maps)D=M.blankMod('My mod',H.who?H.who():'Commander');
 el=document.createElement('div');el.id='editor';el.className='lv';document.body.appendChild(el);el.addEventListener('click',on);el.addEventListener('change',ch);
 return {open,close,draft:()=>D,setDraft:d=>{D=d;save();draw();},tab:t=>{tab=t;draw();},run:()=>run,result,_:M};}
function open(t){if(t)tab=t;msg='';el.classList.add('on');draw();}
function close(){el.classList.remove('on');}
const say=(m,b=false)=>{msg=m;bad=b;};
const map=()=>D.maps[Math.min(mi,D.maps.length-1)];
function facs(sel){return M.FACTIONS.map(f=>`<option value="${f}" ${f===sel?'selected':''}>${esc((H.FN||{})[f]||f)}</option>`).join('');}
function wxs(sel){return M.WX.map(w=>`<option value="${w}" ${w===(sel||'')?'selected':''}>${w?({clear:'Clear',rain:'Rain',snow:'Snow',sand:'Sandstorm'})[w]:'Default'}</option>`).join('');}
function draw(){const E=M.validate(D);
 el.innerHTML=`<div class="lvh"><div><small>Maps · rules · campaigns · mods</small><h2>Editor Suite</h2></div><div class="lvtabs">${[['map','Map'],['rules','Rules'],['camp','Campaign'],['mods','Mods']].map(([k,n])=>`<button class="lvb ${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}<button class="lvb" data-a="close">Back</button></div></div>
 <div class="lvbody">${tab==='map'?mapV():tab==='rules'?rulesV():tab==='camp'?campV():modsV()}</div>
 <div class="lvfoot"><span class="lvmsg ${bad?'bad':''}" id="edmsg">${esc(msg)}</span><span id="edval" class="${E.length?'err':'okk'}" style="margin-left:auto">${E.length?`<span>Problems</span>: ${E.length} · ${esc(E[0])}`:'<span>Mod is valid</span>'}</span></div>`;}
function mapV(){const p=map();let c=null;try{c=new Chess(p.fen);}catch{}const T=p.terrain,tOf=s=>Object.keys(TC).find(k=>(T[k]||[]).includes(s));let g='';
 for(let r=8;r>=1;r--)for(let f=0;f<8;f++){const s='abcdefgh'[f]+r,q=c&&c.get(s),t=tOf(s),sp=p.specials[s];
  g+=`<i data-sq="${s}" class="${t||((f+r)%2?'l':'d')}" title="${s}" style="${q?`color:${q.color==='w'?'#fff':'#111'};text-shadow:0 0 2px ${q.color==='w'?'#000':'#fff'}`:''}">${q?GL[q.type]:''}${sp?`<b>${esc(sp.k.slice(0,3).toUpperCase())}</b>`:''}</i>`;}
 return `<div><div class="lvcard"><h4>Maps</h4><select id="edmap">${D.maps.map((m,i)=>`<option value="${i}" ${i===mi?'selected':''}>${esc(m.name)}</option>`).join('')}</select> <button class="lvb" data-a="addmap">New map</button> <button class="lvb" data-a="delmap" ${D.maps.length<2?'disabled':''}>Delete map</button>
  <div style="margin-top:1vh"><span>Name</span> <input id="edmname" maxlength="40" value="${esc(p.name)}"> <span>Weather</span> <select id="edwx">${wxs(T.wx)}</select></div>
  <div style="margin-top:1vh"><span>Position (FEN)</span><br><input id="edfen" style="width:100%" value="${esc(p.fen)}"></div></div>
  <div class="lvcard"><h4>Paint</h4><div class="edpal">${Object.keys(TC).map(k=>`<button class="lvb ${brush===k?'on':''}" style="--sw:${({forest:'#2f7a3a',river:'#3a86c8',hills:'#b08a52',mud:'#5a4430'})[k]}" data-brush="${k}">${TC[k]}</button>`).join('')}<button class="lvb ${brush==='erase'?'on':''}" data-brush="erase">Erase</button></div>
  <div class="edpal">${Object.keys(SPECIALS).filter(k=>k!=='boss').map(k=>`<button class="lvb ${brush==='sp:'+k?'on':''}" data-brush="sp:${k}">${esc(SPECIALS[k].name)}</button>`).join('')}</div>
  <p style="font-size:1.3vh;color:var(--mute)">Click a square to paint terrain. A unit tag must sit on its matching piece; click it again to remove.</p>
  <button class="lvb go" data-a="test">Test this map</button></div></div>
 <div><div class="edgrid" id="edgrid">${g}</div><p style="font-size:1.3vh;color:var(--mute);margin-top:1vh">Forest blocks sliding pieces, river cannot be crossed by sliders, hills protect from pawns, mud slows everything but knights.</p></div>`;}
function rulesV(){const R=D.rules;return `<div><div class="lvcard"><h4>Rules</h4>
 <div><span>AI level</span> <select id="edlvl">${[0,1,2,3,4].map(l=>`<option value="${l}" ${R.lvl===l?'selected':''}>${['Recruit','Soldier','Officer','General','Marshal'][l]}</option>`).join('')}</select></div>
 <div style="margin-top:1vh"><span>Player nation</span> <select id="edyf">${facs(R.yf)}</select> <span>Enemy nation</span> <select id="edef">${facs(R.ef)}</select></div>
 <div style="margin-top:1vh"><span>Default weather</span> <select id="edrwx">${wxs(R.wx)}</select></div>
 <p style="font-size:1.3vh;color:var(--mute)">Rules apply to every map in this mod. A map's own weather wins over the default.</p></div></div>
 <div><div class="lvcard"><h4>Mod details</h4><div><span>Name</span> <input id="edname" maxlength="40" value="${esc(D.name)}"></div><div style="margin-top:1vh"><span>Mod id</span> <input id="edid" maxlength="40" value="${esc(D.id)}"></div>
 <div style="margin-top:1vh"><span>Author</span> <input id="edauth" maxlength="40" value="${esc(D.author)}"></div><div style="margin-top:1vh"><span>Description</span><textarea id="eddesc" maxlength="600" style="min-height:8vh">${esc(D.desc)}</textarea></div></div><div class="lvcard edsum"><h4>Overview</h4><div><i><em>${D.maps.length}</em><span>Maps</span></i><i><em>${D.campaign.missions.length}</em><span>Missions</span></i><i><em>${D.maps.reduce((n,m)=>n+Object.keys(m.units||{}).length,0)}</em><span>Unit tags</span></i></div></div></div>`;}
function campV(){const C=D.campaign;return `<div><div class="lvcard"><h4>Campaign</h4><span>Title</span> <input id="edctitle" maxlength="40" value="${esc(C.title)}"> <button class="lvb" data-a="addm">Add mission</button></div>
 ${C.missions.map((x,i)=>`<div class="lvcard" data-mi="${i}"><h4><span>Mission</span> ${i+1}</h4><input data-f="title" maxlength="40" value="${esc(x.title)}" placeholder="Title"> <select data-f="map">${D.maps.map(m=>`<option value="${m.id}" ${m.id===x.map?'selected':''}>${esc(m.name)}</option>`).join('')}</select>
  <textarea data-f="brief" maxlength="600" style="min-height:6vh" placeholder="Briefing">${esc(x.brief)}</textarea><input data-f="win" maxlength="600" style="width:48%" value="${esc(x.win)}" placeholder="Victory text"> <input data-f="lose" maxlength="600" style="width:48%" value="${esc(x.lose)}" placeholder="Defeat text">
  <div><button class="lvb" data-a="mup" ${i?'':'disabled'}>Move up</button> <button class="lvb" data-a="mdel">Remove</button></div></div>`).join('')||'<p class="edempty"><b>⚑</b>No missions yet. Add one to turn this mod into a campaign.</p>'}</div>
 <div><div class="lvcard"><h4>How campaigns play</h4><p style="font-size:1.35vh">Missions are played in order from the Mods tab. The briefing shows before each battle; a victory unlocks the next mission, a defeat lets you retry. Mod campaigns use on-screen text, no voices.</p></div></div>`;}
function modsV(){const L=M.loadMods(localStorage);return `<div><div class="lvcard"><h4>Export</h4><button class="lvb" data-a="validate">Validate</button> <button class="lvb go" data-a="export">Export .usirmod</button> <button class="lvb" data-a="install">Install this mod</button> <button class="lvb" data-a="newmod">New mod</button>
 <textarea id="edio" placeholder="Paste a .usirmod file here to import it">${esc(lastText)}</textarea><button class="lvb" data-a="import">Import text</button> <label class="lvb" for="edfile">Import file…</label><input type="file" id="edfile" accept=".usirmod,.json,application/json" style="display:none"> <button class="lvb" data-a="edit">Load into editor</button></div></div>
 <div><div class="lvcard"><h4>Installed mods</h4>${L.length?L.map(x=>{const P=M.progress(localStorage,x.mod.id),n=x.mod.campaign.missions.length;return `<div class="lvcard" data-mod="${esc(x.mod.id)}" style="padding:1vh"><b>${esc(x.mod.name)}</b> <small>${esc(x.mod.author)}</small> · ${x.mod.maps.length} <span>maps</span> · ${P.done.length}/${n} <span>missions</span>${x.on?'':' · <span>off</span>'}<br>
  ${n?`<button class="lvb go" data-a="campaign">${P.done.length>=n?'Replay campaign':P.done.length?'Continue campaign':'Start campaign'}</button> `:''}<button class="lvb" data-a="tog">${x.on?'Disable':'Enable'}</button> <button class="lvb" data-a="rm">Remove</button></div>`;}).join(''):'<p class="edempty"><b>⬡</b>No mods installed.</p>'}</div>
 ${run?brief():''}</div>`;}
function brief(){const m=run.mod,x=run.mis;return `<div class="lvcard" id="edbrief"><h4>${esc(m.campaign.title)} · <span>Mission</span> ${m.campaign.missions.indexOf(x)+1}</h4><h2 style="margin:.4vh 0">${esc(x.title)}</h2><p>${esc(x.brief)}</p>${run.note?`<p class="okk">${esc(run.note)}</p>`:''}<button class="lvb go" data-a="go">Deploy</button></div>`;}
function ch(e){const t=e.target,id=t.id,v=t.value,p=map();
 if(id==='edmap'){mi=+v;draw();return;}if(id==='edfile'){const f=t.files[0];if(f)f.text().then(s=>{lastText=s;doImport();});return;}
 if(id==='edmname')p.name=v;else if(id==='edwx')p.terrain.wx=v;else if(id==='edfen'){p.fen=v.trim();for(const s of Object.keys(p.specials))if(!pieceAt(p,s))delete p.specials[s];}
 else if(id==='edlvl')D.rules.lvl=+v;else if(id==='edyf')D.rules.yf=v;else if(id==='edef')D.rules.ef=v;else if(id==='edrwx')D.rules.wx=v;
 else if(id==='edname')D.name=v;else if(id==='edid')D.id=v.trim();else if(id==='edauth')D.author=v;else if(id==='eddesc')D.desc=v;else if(id==='edctitle')D.campaign.title=v;
 else if(t.dataset.f){const i=+t.closest('[data-mi]').dataset.mi;D.campaign.missions[i][t.dataset.f]=v;}else if(id==='edio'){lastText=v;return;}else return;save();draw();}
function pieceAt(p,s){try{return new Chess(p.fen).get(s);}catch{return null;}}
function paint(s){const p=map(),T=p.terrain;
 if(brush.startsWith('sp:')){const k=brush.slice(3);if(p.specials[s]&&p.specials[s].k===k){delete p.specials[s];return;}const q=pieceAt(p,s),d=SPECIALS[k];if(!q||(d.on!=='*'&&q.type!==d.on)){say(d.name+': '+({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[d.on]+' only',true);return;}p.specials[s]={k};return;}
 for(const k of Object.keys(TC))T[k]=(T[k]||[]).filter(x=>x!==s);if(brush!=='erase'){const q=pieceAt(p,s);if(brush==='river'&&q&&q.type==='k'){say('A king cannot start on a river',true);return;}T[brush].push(s);}}
function doImport(){try{const m=M.install(localStorage,lastText);say('Installed: '+m.name);}catch(e){say(e.message,true);}draw();}
function on(e){const b=e.target.closest('[data-a],[data-tab],[data-brush],[data-sq]');if(!b)return;say('');
 if(b.dataset.tab){tab=b.dataset.tab;draw();return;}if(b.dataset.brush){brush=b.dataset.brush;draw();return;}if(b.dataset.sq){paint(b.dataset.sq);save();draw();return;}
 const a=b.dataset.a,C=D.campaign,mI=b.closest('[data-mi]')?+b.closest('[data-mi]').dataset.mi:-1,mid=b.closest('[data-mod]')?.dataset.mod;
 if(a==='close'){close();H.back&&H.back();return;}
 if(a==='addmap'){let n=D.maps.length+1;while(D.maps.some(m=>m.id==='map-'+n))n++;D.maps.push(M.blankMap('map-'+n,'Map '+n));mi=D.maps.length-1;}
 else if(a==='delmap'){const id=map().id;D.maps.splice(mi,1);mi=0;C.missions=C.missions.filter(x=>x.map!==id);}
 else if(a==='addm'){let n=C.missions.length+1;while(C.missions.some(x=>x.id==='m'+n))n++;C.missions.push({id:'m'+n,map:D.maps[0].id,title:'Mission '+n,brief:'',win:'',lose:''});}
 else if(a==='mdel')C.missions.splice(mI,1);else if(a==='mup'&&mI>0)[C.missions[mI-1],C.missions[mI]]=[C.missions[mI],C.missions[mI-1]];
 else if(a==='validate'){const E=M.validate(D);say(E.length?E.join(' · '):'Mod is valid',!!E.length);}
 else if(a==='export'){try{lastText=M.exportMod(D);H.download&&H.download(M.slug(D.name)+'.usirmod',lastText);say('Exported '+M.slug(D.name)+'.usirmod');}catch(er){say(er.message,true);}}
 else if(a==='install'){try{M.install(localStorage,D);say('Installed: '+D.name);}catch(er){say(er.message,true);}}
 else if(a==='import'){lastText=el.querySelector('#edio').value;doImport();return;}
 else if(a==='edit'){try{D=M.importMod(el.querySelector('#edio').value);mi=0;say('Loaded into the editor: '+D.name);}catch(er){say(er.message,true);}}
 else if(a==='newmod'){D=M.blankMod('My mod',H.who?H.who():'Commander');mi=0;lastText='';}
 else if(a==='tog'){const x=M.loadMods(localStorage).find(x=>x.mod.id===mid);M.setOn(localStorage,mid,!x.on);}
 else if(a==='rm')M.uninstall(localStorage,mid);
 else if(a==='campaign'){const x=M.loadMods(localStorage).find(x=>x.mod.id===mid).mod;let P=M.progress(localStorage,x.id);if(P.done.length>=x.campaign.missions.length){localStorage.removeItem(M.KEY+'.p.'+x.id);P={done:[]};}run={mod:x,mis:M.nextMission(x,P)};}
 else if(a==='go'){launch(run.mod,run.mis.map,run.mis.title);return;}
 else if(a==='test'){const E=M.validate(D);if(E.length){say(E[0],true);draw();return;}run=null;launch(M.normalize(D),map().id,'Test · '+map().name,true);return;}
 save();draw();}
function launch(mod,mapId,title,test){const p=mod.maps.find(m=>m.id===mapId),R=mod.rules,sp=M.specialsOf(p,R);if(test)run={mod,mis:{id:'_t',map:mapId,title},test:true};close();
 H.duel({owner:OWNER,title,lvl:R.lvl,fen:p.fen,specials:sp,side:'w',yf:R.yf,ef:R.ef,foe:R.ef,quip:title,wx:sp['@t']?sp['@t'].wx:''});}
// War Room owner interface used by game.js: result() then back()
const OWNER={label:'MOD',result:s=>result(s),back:()=>{open('mods');}};
function result(sub){if(!run)return false;const win=/VICTORY/.test(sub),x=run.mis;
 if(run.test){run=null;say(win?'Test battle won.':'Test battle over.');tab='map';return true;}
 if(win){const r=M.markWin(localStorage,run.mod,x.id);run=r.finished?null:{mod:run.mod,mis:r.next,note:x.win||'Mission complete.'};say(r.finished?'Campaign complete':(x.win||'Mission complete.'));}
 else{run={...run,note:x.lose||'Mission failed. Try again.'};}
 tab='mods';return true;}
