// 7.3 Ranked & Clans overlay. Local and hot-seat only: game.js plays the games, this file owns the ladder.
import * as R from './ranked.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let H,HOST,el,tab='ladder',pend=null,msg='',bad=false,curT=null;
const P=id=>HOST.s.players[id],nm=id=>id?esc(P(id).name):'—';
export function initRanked(h){H=h;HOST=new R.LocalHost(localStorage);
 el=document.createElement('div');el.id='ranked';el.className='lv';document.body.appendChild(el);
 el.addEventListener('click',on);return {open,close,result,pending:()=>pend,host:()=>HOST,_:R};}
function open(t){HOST=new R.LocalHost(localStorage);if(t)tab=t;msg='';el.classList.add('on');draw();}
function close(){el.classList.remove('on');}
function say(m,b=false){msg=m;bad=b;}
function facs(sel){return Object.keys(H.FN).map(f=>`<option value="${f}" ${f===sel?'selected':''}>${esc(H.FN[f])}</option>`).join('');}
function opts(sel,skip){return R.ladder(HOST.s).filter(p=>p.id!==skip).map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}</option>`).join('');}
function draw(){const s=HOST.s,days=Math.max(0,Math.ceil((s.season.end-Date.now())/864e5));
 el.innerHTML=`<div class="lvh"><div><small>Ranked · local and hot-seat</small><h2>Ranked &amp; Clans</h2></div>
 <div class="lvtabs">${[['ladder','Ladder'],['clans','Clans'],['tours','Tournaments'],['season','Season']].map(([k,n])=>`<button class="lvb ${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div></div>
 <div class="lvbody">${tab==='ladder'?ladderV():tab==='clans'?clansV():tab==='tours'?toursV():seasonV()}</div>
 <div class="lvfoot"><span class="lvmsg ${bad?'bad':''}" id="rkmsg">${esc(msg)}</span><span style="margin-left:auto;font-size:1.4vh;color:var(--mute)"><span>Season</span> ${s.season.n} · <span>${days} days left</span></span><button class="lvb" data-a="close">Back</button></div>`;}
function ladderV(){const L=R.ladder(HOST.s);
 return `<div><h4>Elo ladder</h4>${L.length?`<table><tr><th>#</th><th>Commander</th><th>Rank</th><th>Elo</th><th>W</th><th>D</th><th>L</th><th>Clan</th></tr>${L.map(p=>`<tr data-pid="${p.id}"><td>${p.rank}</td><td class="n">${esc(p.name)}</td><td>${R.tierOf(p.elo)}</td><td class="n">${p.elo}</td><td>${p.w}</td><td>${p.d}</td><td>${p.l}</td><td>${p.clan?`<span class="tag">${esc(HOST.s.clans[p.clan].tag)}</span>`:''}</td></tr>`).join('')}</table>`:'<p class="lvempty">No commanders yet. Add two players to start a ranked hot-seat match.</p>'}
 <h4 style="margin-top:2.4vh">Recent matches</h4>${HOST.s.matches.slice(0,8).map(m=>`<div class="lvcard" style="padding:1vh;margin-bottom:.8vh">${nm(m.a)} <b>${m.res==='w'?'1-0':m.res==='b'?'0-1':'½-½'}</b> ${nm(m.b)} <span style="color:var(--mute)">(${m.da>0?'+':''}${m.da} / ${m.db>0?'+':''}${m.db})</span></div>`).join('')||'<p class="lvempty">None yet.</p>'}</div>
 <div><div class="lvcard"><h4>New commander</h4><input id="rkname" maxlength="20" placeholder="Name"><select id="rkfac">${facs('us')}</select><button class="lvb" data-a="addp">Add</button></div>
 <div class="lvcard"><h4>Ranked hot-seat match</h4><p style="font-size:1.4vh;color:var(--mute)">Both players share this screen. The result changes both ratings.</p>
 ${L.length<2?`<p class="lvempty" style="margin:1vh 0"><span>Add at least two commanders to pick White and Black.</span> (${L.length}/2)</p>`:`<span>White</span> <select id="rkw">${opts(L[0]?.id)}</select> <span>Black</span> <select id="rkb">${opts(L[1]?.id)}</select><br>`}<button class="lvb go" data-a="play" ${L.length<2?'disabled':''}>Play ranked match</button></div></div>`;}
function clansV(){const C=R.clanTable(HOST.s),L=R.ladder(HOST.s);
 return `<div><h4>Clan table</h4>${C.length?`<table><tr><th>#</th><th>Clan</th><th>Points</th><th>Rating</th><th>Members</th></tr>${C.map((c,i)=>`<tr><td>${i+1}</td><td class="n">${esc(c.name)} <span class="tag">${esc(c.tag)}</span></td><td class="n">${c.pts}</td><td>${c.rating}</td><td>${R.members(HOST.s,c.id).map(p=>esc(p.name)).join(', ')||'—'}</td></tr>`).join('')}</table>`:'<p>No clans yet.</p>'}
 <p style="font-size:1.35vh;color:var(--mute)">A win earns the clan 3 points and a draw 1. The clan rating is the average Elo of its best three members.</p></div>
 <div><div class="lvcard"><h4>Found a clan</h4><input id="rkcn" maxlength="20" placeholder="Clan name"><input id="rkct" maxlength="4" size="5" placeholder="TAG"><button class="lvb" data-a="addc">Found</button></div>
 <div class="lvcard"><h4>Join a clan</h4><select id="rkjp">${opts()}</select><select id="rkjc"><option value="">No clan</option>${C.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><button class="lvb" data-a="join" ${L.length?'':'disabled'}>Join</button></div></div>`;}
function toursV(){const T=Object.values(HOST.s.tours).sort((a,b)=>b.at-a.at),cur=curT&&HOST.s.tours[curT]?HOST.s.tours[curT]:T[0];
 return `<div>${cur?brk(cur):'<h4>Brackets</h4><p>No tournaments yet.</p>'}</div>
 <div><div class="lvcard"><h4>New knockout</h4><input id="rktn" maxlength="20" placeholder="Tournament name"><div style="max-height:22vh;overflow:auto;margin:.8vh 0">${R.ladder(HOST.s).map(p=>`<label style="display:block;font-size:1.5vh"><input type="checkbox" class="rkchk" value="${p.id}" checked> ${esc(p.name)} (${p.elo})</label>`).join('')}</div><button class="lvb" data-a="addt">Seed bracket</button></div>
 ${T.length>1?`<div class="lvcard"><h4>All tournaments</h4>${T.map(t=>`<button class="lvb ${t===cur?'on':''}" data-t="${t.id}" style="margin:.3vh">${esc(t.name)}</button>`).join('')}</div>`:''}</div>`;}
function brk(T){curT=T.id;const open=R.pending(T);
 return `<h4>${esc(T.name)}</h4><div class="brk">${T.rounds.map((Rd,r)=>`<div class="rd"><b>${R.roundName(T,r)}</b>${Rd.map((m,i)=>{const o=open.some(g=>g.r===r&&g.i===i);
  return `<div class="mt ${o?'open':''}"><span class="${m.w&&m.w===m.a?'w':''}">${m.a?nm(m.a):r===0?'<em>Bye</em>':'…'}</span><span class="${m.w&&m.w===m.b?'w':''}">${m.b?nm(m.b):r===0?'<em>Bye</em>':'…'}</span>${o?`<button class="lvb go" data-g="${r}:${i}" style="width:100%">Play</button>`:''}</div>`;}).join('')}</div>`).join('')}
 <div class="rd"><b>Champion</b><div class="champ">${T.champ?nm(T.champ):'…'}</div></div></div>`;}
function seasonV(){const s=HOST.s;
 return `<div><h4>Season ${s.season.n}</h4><p><span>Started</span> ${new Date(s.season.start).toLocaleDateString()} · <span>ends</span> ${new Date(s.season.end).toLocaleDateString()}</p>
 <p style="font-size:1.4vh;color:var(--mute)">Each season lasts four weeks. When it ends, the standings are archived, every rating moves halfway back to 1200 and clan points reset.</p>
 <button class="lvb" data-a="roll">End season now</button>
 <h4 style="margin-top:2.4vh">Hall of fame</h4>${s.archive.map(a=>`<div class="lvcard"><b><span>Season</span> ${a.n}</b> · <span>Champion</span>: ${esc(a.top[0]?.name||'—')}${a.clan?` · <span>Top clan</span>: ${esc(a.clan)}`:''}</div>`).join('')||'<p>No finished seasons yet.</p>'}</div>
 <div class="lvcard"><h4>Host-ready</h4><p style="font-size:1.4vh;color:var(--mute)">The ladder runs through the same calls a hosted server would answer. This build keeps everything on this computer: nothing is sent anywhere.</p></div>`;}
function on(e){const b=e.target.closest('button');if(!b)return;const s=HOST.s;
 try{if(b.dataset.tab){tab=b.dataset.tab;msg='';}
  else if(b.dataset.t)curT=b.dataset.t;
  else if(b.dataset.g){const [r,i]=b.dataset.g.split(':').map(Number),m=s.tours[curT].rounds[r][i];return go(m.a,m.b,{tour:curT,r,i});}
  else switch(b.dataset.a){case 'close':close();H.back();return;
   case 'addp':HOST.call('addPlayer',$('rkname').value,$('rkfac').value);say('Commander added.');break;
   case 'addc':HOST.call('addClan',$('rkcn').value,$('rkct').value);say('Clan founded.');break;
   case 'join':HOST.call('join',$('rkjp').value,$('rkjc').value||null);say('Clan updated.');break;
   case 'addt':{const ids=[...el.querySelectorAll('.rkchk:checked')].map(x=>x.value);curT=HOST.call('bracket',$('rktn').value,ids);say('Bracket seeded by Elo.');break;}
   case 'roll':HOST.call('rollover');say('Season archived. A new season has started.');break;
   case 'play':{const a=$('rkw').value,bb=$('rkb').value;if(a===bb)throw new Error('Two different players required');return go(a,bb,{});}}}
 catch(x){say(x.message,true);}draw();}
function go(a,b,meta){pend={a,b,...meta};close();H.play(P(a),P(b),pend);}
// called by game.js when the ranked game ends: res is 'w', 'b' or 'd'. Returns a summary line for the end screen.
export function result(res){if(!pend)return null;const p=pend;pend=null;HOST=new R.LocalHost(localStorage);let m,extra='';
 if(p.tour){const r=HOST.call('report',p.tour,p.r,p.i,res);m=r.rec;if(r.replay)extra='  ·  DRAW: REPLAY THE BRACKET GAME';else if(r.champ)extra='  ·  CHAMPION: '+P(r.champ).name.toUpperCase();}
 else m=HOST.call('record',p.a,p.b,res);
 const A=P(p.a),B=P(p.b),f=d=>(d>0?'+':'')+d;return {line:`${A.name.toUpperCase()} ${A.elo} (${f(m.da)})  ·  ${B.name.toUpperCase()} ${B.elo} (${f(m.db)})`+extra,tour:!!p.tour};}
