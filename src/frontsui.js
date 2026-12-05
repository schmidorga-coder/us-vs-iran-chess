// 7.4 Four Fronts overlay: a 2D cross board for four players (free-for-all or 2v2), humans on one screen and/or AI seats.
import * as F from './fronts.mjs';
const COL=['#e0473a','#3b7be0','#e8c23a','#3bbf6a'],NAMES=['Red · South','Blue · West','Yellow · North','Green · East'],GL='♟♞♝♜♛♚';
let el,H,S=null,seats=['human','ai','ai','ai'],mode='ffa',sel=-1,tg=[],timer=0,last=null,speed=420;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function initFronts(h){H=h;el=document.createElement('div');el.id='fronts';el.className='lv';document.body.appendChild(el);el.addEventListener('click',on);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('on')&&!S){e.stopImmediatePropagation();close();H&&H.back&&H.back();}},true);
 return {open,close,state:()=>S,seats:()=>seats.slice(),start,step:()=>aiStep(true),setSpeed:v=>speed=v,_:F};}
function open(){el.classList.add('on');if(!S)setup();else draw();}
function close(){clearTimeout(timer);el.classList.remove('on');}
function setup(){clearTimeout(timer);S=null;el.innerHTML=`<div class="lvh"><div><small>Four players · one screen</small><h2>Four Fronts</h2></div><div class="lvtabs"><button class="lvb" data-a="close">Back</button></div></div>
 <div class="lvbody"><div><div class="lvcard"><h4>Mode</h4>
  <label><input type="radio" name="ffm" value="ffa" ${mode==='ffa'?'checked':''}> <span>Free-for-all</span></label><br><label><input type="radio" name="ffm" value="team" ${mode==='team'?'checked':''}> <span>2 v 2 (Red + Yellow vs Blue + Green)</span></label>
  <p style="font-size:1.35vh;color:var(--mute)">A seat is out when it is checkmated, stalemated or loses its king, and its pieces leave the board. Captures score points; a checkmate scores 20. After 200 moves the highest score wins.</p></div>
  <div class="lvcard"><h4>Seats</h4>${[0,1,2,3].map(s=>`<div style="margin:.6vh 0"><b style="color:${COL[s]}">${NAMES[s]}</b> <select id="ffseat${s}"><option value="human" ${seats[s]==='human'?'selected':''}>Human</option><option value="ai" ${seats[s]==='ai'?'selected':''}>AI</option></select></div>`).join('')}
  <button class="lvb go" data-a="start">Start match</button></div></div>
  <div><div class="lvcard ffpv"><h4>Battlefield</h4><div class="ffb ffprev">${prevCells()}</div><div class="ffleg">${[0,1,2,3].map(s=>`<span style="--c:${COL[s]}"><s></s>${NAMES[s]}</span>`).join('')}</div></div><div class="lvcard"><h4>About this mode</h4><p style="font-size:1.4vh">Four Fronts is played on the flat 2D cross board, or on the 3D Four Powers battlefield with the 3D board button. Turns go clockwise: Red, Blue, Yellow, Green. Out seats are skipped. There is no castling.</p></div></div></div>
 <div class="lvfoot"><span class="lvmsg"></span></div>`;}
function prevCells(){const P=F.newMatch('ffa');let c='';for(let y=13;y>=0;y--)for(let x=0;x<14;x++){const i=y*14+x;if(!F.VALID[i]){c+='<i class="x"></i>';continue;}const p=P.b[i];c+=`<i class="${(x+y)%2?'l':'d'}" ${p?`style="color:${COL[F.seatOf(p)]};text-shadow:0 0 2px #000"`:''}>${p?GL[F.typeOf(p)]:''}</i>`;}return c;}
function start(m=mode,st=seats){mode=m;seats=st.slice();S=F.newMatch(mode);sel=-1;tg=[];last=null;draw();loop();}
function loop(){clearTimeout(timer);if(S&&!S.over&&seats[S.turn]==='ai'&&el.classList.contains('on'))timer=setTimeout(()=>aiStep(),speed);}
function aiStep(force){if(!S||S.over||(!force&&seats[S.turn]!=='ai'))return;const m=F.aiMove(S);if(m)mv(m);}
function mv(m){last=F.play(S,m);sel=-1;tg=[];draw();if(S.over)H&&H.done&&H.done(S);else loop();}
function winText(){const w=S.winner;if(!w)return '';if(S.mode==='team')return w.team==null?'Draw on points':(w.team===0?'Red + Yellow':'Blue + Green')+' win';return w.seat==null?'Draw on points':NAMES[w.seat]+' wins';}
function draw(){const chk=[0,1,2,3].filter(s=>S.alive[s]&&F.inCheck(S,s)).map(s=>F.kingSq(S.b,s));let cells='';
 for(let y=13;y>=0;y--)for(let x=0;x<14;x++){const i=y*14+x;if(!F.VALID[i]){cells+='<i class="x"></i>';continue;}const p=S.b[i];
  const c=[(x+y)%2?'l':'d'];if(i===sel)c.push('s');if(tg.includes(i))c.push('t');if(chk.includes(i))c.push('k');if(last&&(i===last.f||i===last.t))c.push('lm');const lmS=last&&(i===last.f||i===last.t)?`--lc:${COL[last.seat??0]};`:'';
  cells+=`<i class="${c.join(' ')}" data-i="${i}" style="${lmS}${p?`color:${COL[F.seatOf(p)]};text-shadow:0 0 2px #000,0 0 1px #000`:''}">${p?GL[F.typeOf(p)]:''}</i>`;}
 const turn=S.over?'':`<span>Turn</span>: <b style="color:${COL[S.turn]}">${NAMES[S.turn]}</b> · ${seats[S.turn]==='ai'?'<span>AI is thinking</span>':'<span>your move</span>'}`;
 el.innerHTML=`<div class="lvh"><div><small>${S.mode==='team'?'2 v 2':'Free-for-all'} · <span>move</span> ${S.ply} / ${F.PLY_CAP}</small><h2>Four Fronts</h2></div><div class="lvtabs">${H&&H.board3d&&!S.over?'<button class="lvb go" data-a="3d">3D board</button>':''}<button class="lvb" data-a="new">New match</button><button class="lvb" data-a="close">Back</button></div></div>
 <div class="lvbody" style="grid-template-columns:auto 1fr;gap:3vh"><div class="ffb" id="ffb">${cells}</div>
 <div class="ffs">${S.mode==='team'?`<div class="ffteams">${[0,1].map(t=>{const ss=[0,1,2,3].filter(q=>S.team[q]===t);return `<div class="fft${S.team[S.turn]===t&&!S.over?' on':''}"><small>${t?'<span>Blue + Green</span>':'<span>Red + Yellow</span>'}</small><b>${ss.reduce((a,q)=>a+S.score[q],0)}</b></div>`;}).join('<i>VS</i>')}</div>`:''}
 ${[0,1,2,3].map(s=>{const on=S.turn===s&&!S.over,n=S.b.filter(p=>p&&F.seatOf(p)===s).length;return `<div class="seat ff31 ${on?'turn':''} ${S.alive[s]?'':'out'}" data-seat="${s}" style="--c:${COL[s]}"><s></s><div class="sn"><span>${NAMES[s]}</span><small><span>${seats[s]==='ai'?'AI':'Human'}</span>${S.mode==='team'?` · <span>${S.team[s]?'Team B':'Team A'}</span>`:''} · ${n} <span>pieces</span></small></div>${on?`<i class="tt${seats[s]==='ai'?' ai':''}"><span>${seats[s]==='ai'?'Thinking':'Your move'}</span></i>`:''}${F.inCheck&&S.alive[s]&&F.inCheck(S,s)?'<i class="ck"><span>Check</span></i>':''}<em>${S.score[s]}</em></div>`;}).join('')}
 <div class="lvcard fflog"><h4>Last moves</h4>${S.log.length?`<ol>${S.log.slice(-6).reverse().map(e=>`<li style="--c:${COL[e.seat]}"><s></s>${'abcdefghijklmn'[e.f%14]+((e.f/14|0)+1)} → ${'abcdefghijklmn'[e.t%14]+((e.t/14|0)+1)}${e.cap?` <b>× ${GL[(e.cap-1)%6]}</b>`:''}</li>`).join('')}</ol>`:'<p><span>No moves yet. Red opens.</span></p>'}</div>
 ${S.out.length?`<div class="lvcard" style="font-size:1.35vh">${S.out.map(o=>`<div>${NAMES[o.seat]} <span>${o.why==='mate'?'checkmated':o.why==='stalemate'?'stalemated':'lost its king'}</span></div>`).join('')}</div>`:''}
 ${S.over?`<div class="lvcard"><h4>Match over</h4><h2 id="ffwin" style="margin:.5vh 0">${esc(winText())}</h2><button class="lvb go" data-a="again">Play again</button></div>`:''}</div></div>
 <div class="lvfoot"><span class="lvmsg" id="ffturn">${turn}</span></div>`;}
function on(e){const b=e.target.closest('[data-a],[data-i]');if(!b)return;const a=b.dataset.a;
 if(a==='close'){close();H&&H.back&&H.back();return;}
 if(a==='new'){setup();return;}
 if(a==='3d'&&S&&H&&H.board3d){clearTimeout(timer);el.classList.remove('on');H.board3d(S,seats,{F,play:m=>{last=F.play(S,m);return last;},ai:()=>F.aiMove(S),win:winText,back:()=>{el.classList.add('on');draw();if(S.over)H.done&&H.done(S);else loop();}});return;}
 if(a==='again'){start();return;}
 if(a==='start'){mode=el.querySelector('input[name="ffm"]:checked').value;seats=[0,1,2,3].map(s=>el.querySelector('#ffseat'+s).value);start();return;}
 if(b.dataset.i!=null&&S&&!S.over&&seats[S.turn]==='human'){const i=+b.dataset.i,p=S.b[i];
  if(sel>=0&&tg.includes(i)){mv([sel,i]);return;}
  if(p&&F.seatOf(p)===S.turn){sel=i;tg=F.legal(S,S.turn).filter(m=>m[0]===i).map(m=>m[1]);}else{sel=-1;tg=[];}draw();}}
