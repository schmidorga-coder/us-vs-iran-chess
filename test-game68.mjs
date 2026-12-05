// 2.9 Classic Games: data validity, Classic Games screen, Guess the Move scoring/hints/reveal/finish/records, study mode notes, back navigation, German
import {chromium} from 'playwright';import {Chess} from 'chess.js';import * as MG from './src/classics.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
ok(MG.GAMES.length===8,'eight classic games');
for(const g of MG.GAMES){let mv=null;try{mv=MG.parse(Chess,g);}catch(e){}ok(!!mv,g.id+' parses as legal chess');if(!mv)continue;const c=new Chess();for(const m of mv)c.move(m.san);
 const plies=new Set(mv.map((m,i)=>MG.noteKey(i)));ok(Object.keys(g.notes).every(k=>plies.has(k))&&(g.side==='w')===(g.res==='1-0')&&(!/#$/.test(mv.at(-1).san)||c.isCheckmate()),g.id+' notes, result and side line up');}
ok(MG.points(0,false)===3&&MG.points(1,false)===2&&MG.points(2,false)===1&&MG.points(3,false)===0&&MG.points(0,true)===2&&MG.points(2,true)===0,'points: 3/2/1/0, a hint costs one');
ok(MG.grade(95)==='GRANDMASTER'&&MG.grade(60)==='EXPERT'&&MG.grade(10)==='STUDENT','grades');
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('lang','en');localStorage.removeItem('usir.classics');localStorage.removeItem('usir.analysis');window.__anMs=2000;});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(700);ok(await E(()=>!!document.querySelector('#xgrid [data-x=mcls]')),'Classic Games tile in Extras');
await p.click('[data-x=mcls]');await s(900);
let L=await E(()=>({n:document.querySelectorAll('#clist .clc').length,on:document.querySelector('#clist .clc.on')?.dataset.c,h:document.querySelector('#cdet h3')?.textContent,mini:document.querySelectorAll('#cmini i').length,
 inb:[...document.querySelectorAll('#clist .clc,#clguess,#clstudy')].every(x=>{const r=x.getBoundingClientRect();return r.bottom<=innerHeight*.95&&r.right<=innerWidth&&r.width>0;})}));
ok(L.n===8&&L.on==='0'&&/OPERA/i.test(L.h)&&L.mini===64,'list of eight, first selected, detail with mini board '+JSON.stringify(L));ok(L.inb,'all cards and buttons on screen');
await p.screenshot({path:'shots/t68-list.png'});
await p.click('#clist [data-c="3"]');await s(300);ok(await E(()=>/CENTURY/i.test(document.querySelector('#cdet h3').textContent)&&/BLACK/.test(document.querySelector('#cdet .cfx').textContent)),'selecting a card shows Game of the Century, you play Black');
await p.click('#clist [data-c="0"]');await s(300);
await p.click('#clguess');await s(800);let st=await E(()=>__dbg.cls.state());
ok(st.on&&st.id==='opera'&&st.ply===0&&st.max===51&&!st.busy,'Guess the Move starts on the Opera Game ('+st.max+' points to win)');
L=await E(()=>({gm:document.getElementById('manal').classList.contains('gm'),lines:getComputedStyle(document.getElementById('anlines')).display,arr:getComputedStyle(document.getElementById('anarr')).display,ev:document.querySelector('#anhead .vd b').textContent,
 go:(()=>{const r=document.getElementById('gmshow').getBoundingClientRect();return r.bottom<=innerHeight*.95&&r.width>0;})()}));
ok(L.gm&&L.lines==='none'&&L.arr==='none'&&L.ev==='GUESS THE MOVE','engine lines and arrows hidden while guessing');ok(L.go,'guess buttons on screen');
ok(await E(()=>__dbg.an.state().moves.length===0&&!__dbg.an.state().lines.length),'no master moves leaked to the move list');
await E(()=>__dbg.cls.guess('d2d4'));await s(200);st=await E(()=>__dbg.cls.state());ok(st.tries===1&&st.ply===0&&st.fb.k==='bad'&&/d4/.test(st.fb.title),'wrong guess is refused with a red message: '+st.fb.title);
ok(await E(()=>__dbg.an.state().moves.length===0),'wrong guess is not played');
await E(()=>__dbg.cls.guess('e2e4'));await wf(()=>__dbg.cls.state().ply===2&&!__dbg.cls.state().busy);st=await E(()=>__dbg.cls.state());ok(st.pts===2&&st.hit===1,'second-try guess scores 2, Black replies automatically');
ok(await E(()=>__dbg.an.state().moves.join(' ')==='e2e4 e7e5'),'board shows 1.e4 e5');
await E(()=>__dbg.cls.guess('e2e4'));await s(100);ok((await E(()=>__dbg.cls.state())).ply===2,'cannot move a piece that is not there');
// click-move on the real board: 2.Nf3
const box=async q=>{await p.waitForFunction(()=>{const m=document.getElementById('manal');return !m||!m.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity);},null,{timeout:60000}).catch(()=>{});const r=await (await p.$(`#anboard>i[data-sq="${q}"]`)).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
let [x,y]=await box('g1');await p.mouse.click(x,y);await s(150);[x,y]=await box('f3');await p.mouse.click(x,y);await wf(()=>__dbg.cls.state().ply===4&&!__dbg.cls.state().busy);
st=await E(()=>__dbg.cls.state());ok(st.pts===5&&st.first===1,'clicking 2.Nf3 on the board scores 3 on the first try');
await p.click('#gmhint');await s(200);st=await E(()=>__dbg.cls.state());ok(st.hint&&await E(()=>!!document.querySelector('#anboard>i.gmh[data-sq="d2"]')),'HINT highlights the piece to move (d2)');
await E(u=>__dbg.cls.guess(u),st.next);await wf(()=>__dbg.cls.state().ply===6&&!__dbg.cls.state().busy);st=await E(()=>__dbg.cls.state());ok(st.pts===7,'hinted first-try guess scores 2');
await p.click('#gmshow');await wf(()=>__dbg.cls.state().ply===8&&!__dbg.cls.state().busy);st=await E(()=>__dbg.cls.state());ok(st.pts===7&&/THE MOVE WAS dxe5/.test(st.fb.title)&&/REPLIED/.test(st.fb.sub),'SHOW MOVE plays it for no points');
// three wrong guesses reveal the move
const wrong=await E(()=>{const st=__dbg.an.state();return st.fen;});const c=new Chess(wrong);const nxt=(await E(()=>__dbg.cls.state())).next;const bad=c.moves({verbose:true}).map(m=>m.lan).filter(u=>u!==nxt).slice(0,3);
for(const u of bad){await E(u=>__dbg.cls.guess(u),u);await s(120);}await wf(()=>__dbg.cls.state().ply===10&&!__dbg.cls.state().busy);st=await E(()=>__dbg.cls.state());ok(st.pts===7&&st.tries===0,'three misses reveal the master move');
await p.screenshot({path:'shots/t68-guess.png'});
// play out the rest quickly
await E(()=>__dbg.cls.fast(true));
for(let i=0;i<40;i++){st=await E(()=>__dbg.cls.state());if(st.done)break;if(st.busy||!st.next){await s(100);continue;}await E(u=>__dbg.cls.guess(u),st.next);await s(60);}
await wf(()=>__dbg.cls.state().done);st=await E(()=>__dbg.cls.state());
ok(st.done&&st.ply===33&&st.pts===7+3*12,'game completes with all remaining moves on the first try ('+st.pts+')');
L=await E(()=>({t:document.getElementById('gmfb').textContent,again:!document.getElementById('gmagain').hidden,study:!document.getElementById('gmstudy').hidden,hint:document.getElementById('gmhint').hidden,mate:__dbg.an.state().fen}));
ok(/%/.test(L.t)&&/NEW BEST/.test(L.t)&&L.again&&L.study&&L.hint,'finish card: grade, percentage, NEW BEST, try again and study');
ok(new Chess(L.mate).isCheckmate(),'final board is the famous checkmate');
const rec=await E(()=>__dbg.cls.rec());ok(rec.opera&&rec.opera.best===43&&rec.opera.runs===1,'best score saved');
await p.screenshot({path:'shots/t68-done.png'});
// study this game
await p.click('#gmstudy');await s(800);L=await E(()=>({gm:document.getElementById('manal').classList.contains('gm'),n:__dbg.an.state().moves.length,i:__dbg.an.state().idx,st:document.getElementById('anst').textContent}));
ok(!L.gm&&L.n===33&&L.i===0&&/OPERA/.test(L.st),'STUDY THIS GAME loads all 33 moves at the start');
await E(()=>__dbg.an.jump(19));await s(300);ok(/Nxb5/.test(await E(()=>document.getElementById('anst').textContent))&&/knight/.test(await E(()=>document.getElementById('anst').textContent)),'stepping to 10.Nxb5 shows the move note');
await p.keyboard.press('Escape');await s(700);ok(await E(()=>document.getElementById('mcls').classList.contains('on')),'Esc from study returns to Classic Games');
ok(await E(()=>/BEST 43 \/ 51/.test(document.querySelector('#clist [data-c="0"]').textContent)),'card shows the best score');
await p.keyboard.press('s');await s(700);ok(await E(()=>document.getElementById('manal').classList.contains('on')&&__dbg.an.state().moves.length===33),'S studies the selected game');
await p.keyboard.press('Escape');await s(600);
// Game of the Century: player is Black, White's first move is played for you
await E(()=>__dbg.cls.fast(false));await E(()=>__dbg.cls.start(3));await wf(()=>__dbg.cls.state().ply===1&&!__dbg.cls.state().busy);
st=await E(()=>__dbg.cls.state());ok(st.id==='century'&&st.next==='g8f6'&&await E(()=>__dbg.an.state().flip),'as Black the board flips and White opens 1.Nf3 for you');
await p.keyboard.press('Escape');await s(700);L=await E(()=>({cls:document.getElementById('mcls').classList.contains('on'),gm:__dbg.cls.state().on,moves:__dbg.an.state().moves.length}));
ok(L.cls&&!L.gm,'Esc quits guessing back to Classic Games');
await p.click('#clist [data-c="0"]');await s(200);await p.click('#clist [data-c="0"]');await s(800);ok(await E(()=>__dbg.cls.state().on&&__dbg.cls.state().id==='opera'),'clicking the selected card again starts guessing');
await p.click('#gmquit');await s(600);ok(await E(()=>!__dbg.cls.state().on&&document.getElementById('mcls').classList.contains('on')),'QUIT returns to the list');
// German
await E(()=>__dbg.setOpt('lang','de'));await s(800);
L=await E(()=>({h:document.querySelector('#mcls h2').textContent,g:document.getElementById('clguess').textContent,s:document.getElementById('clstudy').textContent,f:document.querySelector('#cdet .cfx').textContent}));
ok(/KLASSISCHE PARTIEN/i.test(L.h)&&/ZUG ERRATEN/.test(L.g)&&/STUDIEREN/.test(L.s)&&/DU SPIELST|ZÜGE/.test(L.f),'German labels '+JSON.stringify(L));
await p.screenshot({path:'shots/t68-de.png'});
await E(()=>__dbg.cls.start(0));await s(600);L=await E(()=>({b:document.querySelector('#anhead .vd b').textContent,q:document.getElementById('gmquit').textContent,h:document.getElementById('gmhint').textContent}));
ok(/ZUG ERRATEN/.test(L.b)&&/BEENDEN/.test(L.q)&&/TIPP/.test(L.h),'German guess panel '+JSON.stringify(L));await p.screenshot({path:'shots/t68-de-gm.png'});
await E(()=>{__dbg.cls.end();__dbg.setOpt('lang','en');});
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
console.log('P='+P+' F='+F);await b.close();process.exit(F?1:0);
