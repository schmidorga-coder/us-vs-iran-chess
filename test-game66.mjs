// 2.7 Analysis Board: pure helpers, Extras grid, live engine lines, board input, navigation, import/export, promotion, persistence, end-card entry, play-from-here, German
import {chromium} from 'playwright';import {Chess} from 'chess.js';import * as AB from './src/analysis.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
// ---- pure helpers ----
const pi=AB.parseInfo('info depth 14 seldepth 20 multipv 2 score cp -35 nodes 1000 nps 1 time 5 pv e7e5 g1f3 b8c6');
const pj=AB.parseInfo('info depth 12 multipv 1 score cp 76 nodes 9 pv e2e4 c7c6 bmc 2.83278');ok(pj&&pj.pv.join()==='e2e4,c7c6','parseInfo drops the trailing bmc junk Stockfish 10 prints');
ok(pi&&pi.depth===14&&pi.multipv===2&&pi.cp===-35&&pi.pv.join()==='e7e5,g1f3,b8c6','parseInfo reads depth, multipv, score and pv');
ok(AB.parseInfo('info depth 9 score cp 20 lowerbound pv e2e4')===null&&AB.parseInfo('info string hello')===null,'parseInfo skips bound and non-pv lines');
ok(AB.white({cp:50},'b').cp===-50&&AB.white({mate:3},'b').mate===-3,'scores flip to White\'s point of view');
ok(AB.fmt({cp:44})==='+0.44'&&AB.fmt({cp:-120})==='−1.20'&&AB.fmt({mate:-2})==='−M2'&&AB.fmt({cp:0})==='0.00','score formatting');
ok(AB.bar({mate:4})===100&&AB.bar({cp:0})===50&&AB.bar({cp:300})>80&&AB.bar({cp:-300})<20,'eval bar share');
ok(AB.verdict({cp:10})==='EQUAL'&&AB.verdict({cp:-250})==='BLACK WINNING'&&AB.verdict({mate:2})==='WHITE MATES','verdict text');
ok(AB.pvSan(Chess,AB.START,['e2e4','e7e5','g1f3'])==='1.e4 e5 2.Nf3','pvSan numbers White moves');
ok(AB.pvSan(Chess,'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',['c7c5','g1f3'])==='1…c5 2.Nf3','pvSan starts with Black correctly');
let r=AB.parseInput(Chess,'8/8/8/8/8/8/k7/K7 w');ok(r.err,'parseInput rejects an illegal FEN (kings touching): '+r.err);
ok(AB.parseInput(Chess,'4k3/8/8/8/8/8/8/R3K3 b - - 0 1').err===undefined&&AB.parseInput(Chess,'4k3/8/8/8/8/8/8/4R1K1 w - - 0 1').err,'parseInput rejects the side not to move standing in check');
r=AB.parseInput(Chess,'4k3/8/8/8/8/8/8/4K2R w K');ok(!r.err&&r.start==='4k3/8/8/8/8/8/8/4K2R w K - 0 1'&&r.moves.length===0,'parseInput pads a short FEN');
r=AB.parseInput(Chess,'[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *');ok(!r.err&&r.moves.join()==='e2e4,e7e5,g1f3,b8c6,f1b5,a7a6','parseInput reads a PGN with headers');
r=AB.parseInput(Chess,'1.d4 Nf6 2.c4 e6!? 3.Nc3 Bb4');ok(!r.err&&r.moves.length===6,'parseInput reads a bare SAN list with annotations');
ok(AB.parseInput(Chess,'hello world').err&&AB.parseInput(Chess,'').err,'parseInput rejects junk and empty input');
ok(/1\. e4 e5/.test(AB.toPgn(Chess,AB.START,['e2e4','e7e5'],{Event:'T'}))&&/\[FEN "4k3\//.test(AB.toPgn(Chess,'4k3/8/8/8/8/8/8/4K2R w K - 0 1',['h1h8'])),'toPgn writes moves and the FEN header');
// ---- in game ----
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('lang','en');localStorage.removeItem('usir.analysis');window.__anMs=2500;});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(900);
const X=await E(()=>{const g=document.getElementById('xgrid'),cs=[...g.children],pr=document.querySelector('#mext .cpw').getBoundingClientRect();
 return {cols:getComputedStyle(g).gridTemplateColumns.split(' ').length,n:cs.length,clip:cs.filter(c=>{const r=c.getBoundingClientRect();return r.bottom>pr.bottom+1||c.scrollHeight>c.clientHeight+2;}).map(c=>c.dataset.x),an:!!g.querySelector('[data-x=manal]')};});
ok(X.cols===(X.n>10?6:X.n>8?5:4),'Extras grid uses four columns, five once there are more than eight cards ('+X.cols+')');ok(X.n>=8&&X.an,'Extras lists the Analysis Board card ('+X.n+' cards)');ok(X.clip.length===0,'no Extras card is cut off '+JSON.stringify(X.clip));
await p.click('[data-x=manal]');await s(1200);
const L=await E(()=>{const bd=document.getElementById('anboard').getBoundingClientRect(),rr=document.getElementById('anr').getBoundingClientRect(),bar=document.getElementById('anbar').getBoundingClientRect();
 return {sq:document.querySelectorAll('#anboard>i').length,side:rr.left>=bd.right,bar:bar.right<=bd.left+1&&bar.height>bd.height*.9,h:bd.height,w:bd.width,vis:bd.bottom<innerHeight*.92,title:document.querySelector('#manal h2').textContent};});
ok(L.sq===64&&Math.abs(L.h-L.w)<2,'64-square board, square ('+Math.round(L.w)+'×'+Math.round(L.h)+')');ok(L.side&&L.bar,'two-column layout: eval bar | board | engine panel');ok(L.vis,'board sits above the bottom bar');ok(L.title==='Analysis Board','pane title');
await wf(()=>{const s=__dbg.an.state();return s.lines.length===3&&s.depth>=8;},null,90000).catch(()=>{});
let st=await E(()=>__dbg.an.state());ok(st.lines.length===3&&st.depth>=8,'engine reports three lines from the start position (depth '+st.depth+')');
ok(await E(()=>document.querySelectorAll('#anlines [data-pv]').length)===3,'three engine lines drawn');ok(await E(()=>document.querySelectorAll('#anarr line').length)===2,'best-move arrows drawn for the top two lines');
const ev=await E(()=>document.querySelector('#anhead .ev').textContent);ok(/^[+−]?\d\.\d\d$/.test(ev),'header shows the evaluation '+ev);
// click-click e2-e4, then drag e7-e5
const box=async q=>{await p.waitForFunction(()=>{const m=document.getElementById('manal');return !m||!m.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations!==Infinity);},null,{timeout:60000}).catch(()=>{});const r=await (await p.$(`#anboard>i[data-sq="${q}"]`)).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
let [x,y]=await box('e2');await p.mouse.click(x,y);await s(300);ok(await E(()=>document.querySelectorAll('#anboard>i.dot').length)===2,'selecting e2 shows two target dots');
[x,y]=await box('e4');await p.mouse.click(x,y);await s(400);ok((await E(()=>__dbg.an.state().moves)).join()==='e2e4','click-click plays e4');
[x,y]=await box('e7');const [x2,y2]=await box('e5');await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move((x+x2)/2,(y+y2)/2,{steps:4});await p.mouse.move(x2,y2,{steps:4});await p.mouse.up();await s(400);
ok((await E(()=>__dbg.an.state().moves)).join()==='e2e4,e7e5','drag and drop plays e5');
// rapid moves: the engine must follow the newest position (one search in flight at a time)
await E(()=>{__dbg.an.play('g1f3');__dbg.an.play('b8c6');__dbg.an.play('f1b5');});
await wf(()=>{const s=__dbg.an.state();return s.lines.length===3&&s.depth>=6;},null,90000).catch(()=>{});st=await E(()=>__dbg.an.state());
ok(st.lines.length===3&&st.depth>=6&&st.fen.startsWith('r1bqkbnr/pppp1ppp/2n5/1B2p3'),'after rapid moves the engine analyses the newest position (depth '+st.depth+')');
ok(/Ruy Lopez/i.test(await E(()=>document.getElementById('anop').textContent)),'opening name shown: '+await E(()=>document.getElementById('anop').textContent));
ok(await E(()=>document.querySelectorAll('#anmoves [data-mi]').length)===5,'move list has five moves');
// navigation
await p.keyboard.press('ArrowLeft');await s(200);await p.keyboard.press('ArrowLeft');await s(200);ok(await E(()=>__dbg.an.state().idx)===3,'← steps back');
await p.keyboard.press('Home');await s(200);ok(await E(()=>__dbg.an.state().idx)===0,'Home jumps to the start');ok(await E(()=>document.getElementById('anprev').disabled),'back buttons disabled at the start');
await p.keyboard.press('End');await s(200);ok(await E(()=>__dbg.an.state().idx)===5,'End jumps to the last move');
await p.click('#anmoves [data-mi="2"]');await s(200);ok(await E(()=>__dbg.an.state().idx)===2,'clicking a move jumps to it');
await p.click('#annext');await s(200);ok(await E(()=>__dbg.an.state().idx)===3,'forward button');
await E(()=>{__dbg.an.jump(2);__dbg.an.play('d2d4');});st=await E(()=>__dbg.an.state());ok(st.moves.length===3&&st.moves[2]==='d2d4'&&st.idx===3,'a move from the middle replaces the rest of the line');
await p.keyboard.press('f');await s(300);ok(await E(()=>__dbg.an.state().flip&&document.querySelector('#anboard>i').dataset.sq==='h1'),'F flips the board (h1 top-left)');
await p.keyboard.press('f');await s(200);
await p.click('#anhead [data-ln="1"]');await wf(()=>__dbg.an.state().lines.length===1,null,60000).catch(()=>{});await s(1500);
ok(await E(()=>__dbg.an.state().nl===1&&document.querySelectorAll('#anlines button').length===1),'1 LINE shows a single engine line');
await p.click('#anhead [data-ln="3"]');await s(300);
await p.keyboard.press('e');await s(500);st=await E(()=>__dbg.an.state());ok(!st.eng&&await E(()=>document.querySelectorAll('#anlines button').length===0&&/ENGINE OFF/.test(document.getElementById('aneng').textContent)),'E turns the engine off');
await p.keyboard.press('e');await s(300);ok(await E(()=>__dbg.an.state().eng),'E turns it back on');
// import / export
await p.click('#anin');await p.fill('#anin','');await p.keyboard.type('wsad e');await s(300);ok(await E(()=>document.activeElement.id==='anin'&&document.getElementById('anin').value==='wsad e'&&__dbg.an.state().eng),'typing in the box does not move menu focus or toggle the engine');
await p.fill('#anin','not a position');await p.click('#anld');await s(300);ok(await E(()=>document.getElementById('anst').className==='bad'&&/COULD NOT READ/.test(document.getElementById('anst').textContent)),'junk input shows an error');
await p.fill('#anin','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');await p.press('#anin','Enter');await s(500);st=await E(()=>__dbg.an.state());
ok(st.start==='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'&&st.moves.length===0,'Enter loads a FEN');ok(await E(()=>/CUSTOM POSITION/.test(document.getElementById('anop').textContent)),'custom position label');
await wf(()=>{const t=__dbg.an.state().top;return t&&t.mate===1&&/M1/.test(document.querySelector('#anhead .ev').textContent);},null,60000).catch(()=>{});ok(await E(()=>/M1/.test(document.querySelector('#anhead .ev').textContent)),'engine finds mate in one: '+await E(()=>document.querySelector('#anhead .ev').textContent+' '+JSON.stringify((({lines,...r})=>({...r,n:lines.length}))(__dbg.an.state()))+' '+document.querySelector('#anhead .vd small').textContent));
await p.click('#anlines [data-pv="0"]');await s(600);st=await E(()=>__dbg.an.state());ok(st.moves[0]==='a1a8','clicking an engine line plays its first move');
ok(await E(()=>/CHECKMATE · WHITE WINS/.test(document.getElementById('anop').textContent)&&document.querySelector('#anhead .ev').textContent==='1–0'),'checkmate is recognised (1–0)');
await p.fill('#anin','[Event "t"]\n1. d4 d5 2. c4 e6 *');await p.click('#anld');await s(400);st=await E(()=>__dbg.an.state());ok(st.moves.length===4&&/4 HALF-MOVES/.test(await E(()=>document.getElementById('anst').textContent)),'PGN loads with a half-move count');
await p.click('#anfen');await s(300);ok(await E(()=>document.getElementById('anin').value.startsWith('rnbqkbnr/ppp2ppp/4p3/3p4/2PP4')),'COPY FEN puts the FEN in the box');
await p.click('#anpgn');await s(300);ok(await E(()=>/1\. d4 d5 2\. c4 e6/.test(document.getElementById('anin').value)),'COPY PGN puts the PGN in the box');
// promotion picker
await E(()=>__dbg.an.load('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1',[]));await s(300);[x,y]=await box('b7');await p.mouse.click(x,y);await s(200);[x,y]=await box('b8');await p.mouse.click(x,y);await s(300);
ok(await E(()=>document.getElementById('anpromo').classList.contains('on')&&document.querySelectorAll('#anpromo button').length===4),'promotion picker opens with four choices');
await p.click('#anpromo button[data-p="n"]');await s(300);ok((await E(()=>__dbg.an.state().moves)).join()==='b7b8n','under-promotion to a knight');
// persistence
await E(()=>__dbg.an.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',['e2e4','c7c5'],1));await s(300);
await p.reload();await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1000);await E(()=>{__dbg.setOpt('cine',false);window.__anMs=2500;});
st=await E(()=>__dbg.an.state());ok(st.moves.join()==='e2e4,c7c5'&&st.idx===1,'board, line and position survive a restart');
// end card entry
await E(()=>{__dbg.menuHide();__dbg.newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',1,'us','ir');});await wf(()=>!__dbg.state().busy);await s(600);
await E(()=>__dbg.tryMove('a1','a8'));await wf(()=>document.getElementById('endanal')&&document.getElementById('endanal').offsetParent,null,60000).catch(()=>{});await s(800);
ok(await E(()=>!!document.getElementById('endanal')?.offsetParent),'end card has an ANALYSE button');
await p.click('#endanal');await s(1200);st=await E(()=>__dbg.an.state());
ok(st.moves.join()==='a1a8'&&st.start.startsWith('6k1/5ppp')&&st.ret==='end'&&await E(()=>getComputedStyle(document.getElementById('manal')).display!=='none'&&document.getElementById('anboard').getBoundingClientRect().width>0),'ANALYSE opens the board with the finished game');
await p.keyboard.press('Escape');await s(900);ok(await E(()=>document.getElementById('endcard').classList.contains('live')),'Esc returns to the end card');
// play from here
await E(()=>__dbg.menu());await s(500);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(500);await p.click('[data-x=manal]');await s(800);
await E(()=>__dbg.an.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',['e2e4','e7e5','g1f3'],3));await s(300);
await p.click('#anplay');await s(700);if(await E(()=>document.getElementById('mconf')?.classList.contains('on'))){await p.click('#mconf .b.go').catch(()=>{});}
await s(6000);const gs=await E(()=>__dbg.state());
ok(gs.fen&&(gs.fen.startsWith('rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b')||/ w /.test(gs.fen)&&gs.fen!=='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),'PLAY FROM HERE starts a game from the board position '+gs.fen);
// German
await E(()=>{__dbg.menu();__dbg.setOpt('lang','de');});await s(600);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(500);await p.click('[data-x=manal]');await s(900);
const de=await E(()=>({h:document.querySelector('#manal h2').textContent,t:document.getElementById('manal').innerText}));
ok(de.h==='Analysebrett','German pane title '+de.h);ok(/NEUES BRETT/.test(de.t)&&/PGN KOPIEREN/.test(de.t)&&/VON HIER SPIELEN/.test(de.t),'German tool buttons');
await E(()=>__dbg.setOpt('lang','en'));await s(300);
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`P=${P} F=${F}`);await b.close();process.exit(F?1:0);
