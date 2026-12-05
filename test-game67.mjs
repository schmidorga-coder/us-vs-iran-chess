// 2.8 Board Editor: pure helpers, editor UI on the Analysis Board, palette, placing/erasing/dragging, validation, castling, done/cancel, keyboard, German
import {chromium} from 'playwright';import {Chess} from 'chess.js';import * as AB from './src/analysis.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const g0=AB.fenGrid(AB.START);ok(AB.gridFen(g0,'w',{K:1,Q:1,k:1,q:1})===AB.START,'grid round-trips the start FEN');
ok(AB.setupError(Chess,g0,'w')===null,'start position is legal');ok(/White needs a king/.test(AB.setupError(Chess,AB.emptyGrid(),'w')),'empty board needs kings');
const g1=AB.fenGrid('4k3/8/8/8/8/8/8/4R1K1 w - - 0 1');ok(/Black is in check/.test(AB.setupError(Chess,g1,'w'))&&AB.setupError(Chess,g1,'b')===null,'side not to move in check is refused');
ok(/next to each other/.test(AB.setupError(Chess,AB.fenGrid('8/8/8/8/8/8/k7/K7 w - - 0 1'),'w')),'touching kings refused');
ok(/first or last rank/.test(AB.setupError(Chess,AB.fenGrid('P3k3/8/8/8/8/8/8/4K3 w - - 0 1'),'w')),'back-rank pawn refused');
ok(/more than eight pawns/.test(AB.setupError(Chess,AB.fenGrid('4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1'),'w')),'nine pawns refused');
ok(/more than one king/.test(AB.setupError(Chess,AB.fenGrid('4k3/8/8/8/8/8/8/K3K3 w - - 0 1'),'w')),'two white kings refused');
const ca=AB.castleAllowed(AB.fenGrid('r3k3/8/8/8/8/8/8/4K2R w - - 0 1'));ok(ca.K&&!ca.Q&&!ca.k&&ca.q,'castling rights follow king and rook squares');
ok(AB.gridFen(AB.fenGrid('r3k3/8/8/8/8/8/8/4K2R w - - 0 1'),'b',{K:true,Q:true,k:true,q:false})==='r3k3/8/8/8/8/8/8/4K2R b K - 0 1','castling string drops impossible and unwanted rights');
const m=AB.material(g0);ok(m.w===39&&m.b===39,'material count 39 v 39');
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('lang','en');localStorage.removeItem('usir.analysis');window.__anMs=2000;});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(700);await p.click('[data-x=manal]');await s(1200);
ok(await E(()=>!!document.getElementById('anedit')&&getComputedStyle(document.getElementById('anped')).display==='none'),'EDIT POSITION button present, editor hidden');
await p.click('#anedit');await s(600);
let st=await E(()=>__dbg.an.ed.state());ok(st.on&&st.fen===AB.START&&st.err===null,'editor opens on the current position');
const L=await E(()=>{const r=document.getElementById('anr').getBoundingClientRect(),pe=document.getElementById('anped'),pr=pe.getBoundingClientRect(),go=document.getElementById('pegone')||document.getElementById('pedone');const gr=go.getBoundingClientRect();
 return {vis:getComputedStyle(pe).display,lines:getComputedStyle(document.getElementById('anlines')).display,pal:document.querySelectorAll('#pepal [data-tool]').length,inR:pr.right<=r.right+1&&gr.bottom<=innerHeight*.95,ev:document.querySelector('#anhead .ev').textContent};});
ok(L.vis==='flex'&&L.lines==='none','editor panel replaces the engine panel');ok(L.pal===14,'palette has 12 pieces, eraser and move tool ('+L.pal+')');ok(L.inR,'DONE button on screen');ok(L.ev==='EDIT','header shows EDIT');
await p.screenshot({path:'shots/t67-editor-start.png'});
const box=async q=>{const r=await (await p.$(`#anboard>i[data-sq="${q}"]`)).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
await p.click('#peclear');await s(300);st=await E(()=>__dbg.an.ed.state());ok(st.fen.startsWith('8/8/8/8/8/8/8/8 ')&&/WHITE NEEDS A KING/.test(await E(()=>document.getElementById('pest').textContent))&&await E(()=>document.getElementById('pedone').disabled),'clear board → needs a king, DONE disabled');
await p.click('#pepal [data-tool=K]');let [x,y]=await box('g1');await p.mouse.click(x,y);await s(200);
await p.click('#pepal [data-tool=k]');[x,y]=await box('g8');await p.mouse.click(x,y);await s(200);
await p.click('#pepal [data-tool=R]');[x,y]=await box('a1');await p.mouse.click(x,y);await s(200);
await p.click('#pepal [data-tool=p]');for(const q of ['f7','g7','h7']){[x,y]=await box(q);await p.mouse.click(x,y);await s(150);}
st=await E(()=>__dbg.an.ed.state());ok(st.fen==='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'&&st.err===null,'placed a back-rank mate set-up by clicking: '+st.fen);
// placing a second white king moves it
await p.click('#pepal [data-tool=K]');[x,y]=await box('h1');await p.mouse.click(x,y);await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.fen==='6k1/5ppp/8/8/8/8/8/R6K w - - 0 1','placing a king moves the existing one');
// right-click erase and re-place
[x,y]=await box('h7');await p.mouse.click(x,y,{button:'right'});await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.fen.startsWith('6k1/5pp1/'),'right-click erases');
await p.keyboard.press('Shift+P');[x,y]=await box('h7');await p.mouse.click(x,y);await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.tool==='p'&&st.fen.startsWith('6k1/5ppp/'),'Shift+P picks a black pawn from the keyboard');
// drag the rook a1 -> a2 and back
let [x1,y1]=await box('a1'),[x2,y2]=await box('a2');await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+10,y1-10,{steps:3});await p.mouse.move(x2,y2,{steps:5});await p.mouse.up();await s(300);
st=await E(()=>__dbg.an.ed.state());ok(st.fen.startsWith('6k1/5ppp/8/8/8/8/R7/7K'),'dragging moves a piece: '+st.fen);
[x1,y1]=await box('a2');[x2,y2]=await box('a1');await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+10,y1+10,{steps:3});await p.mouse.move(x2,y2,{steps:5});await p.mouse.up();await s(300);
// illegal: pawn on back rank
await p.click('#pepal [data-tool=P]');[x,y]=await box('b8');await p.mouse.click(x,y);await s(200);ok(await E(()=>/FIRST OR LAST RANK/.test(document.getElementById('pest').textContent)&&document.getElementById('pest').className==='bad'),'back-rank pawn shows a red reason');
await p.mouse.click(x,y);await s(200);ok(await E(()=>__dbg.an.ed.state().err===null),'clicking the same piece again removes it');
// side to move + castling
await p.click('[data-turn=b]');await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.turn==='b'&&/ b - /.test(st.fen),'side to move switches to Black');
await p.keyboard.press('t');await s(200);ok(await E(()=>__dbg.an.ed.state().turn==='w'),'T toggles the side to move');
ok(await E(()=>[...document.querySelectorAll('[data-cr]')].every(b=>b.disabled)),'castling buttons disabled when kings are not home');
await p.click('#pestart');await s(300);st=await E(()=>__dbg.an.ed.state());ok(st.fen===AB.START&&await E(()=>[...document.querySelectorAll('[data-cr]')].every(b=>!b.disabled&&b.classList.contains('on'))),'START POSITION restores all four castling rights');
await p.click('[data-cr=Q]');await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.fen.split(' ')[2]==='Kkq','turning off White O-O-O removes Q');
ok(await E(()=>/MATERIAL · WHITE 39 · BLACK 39/.test(document.getElementById('pemat').textContent)),'material readout');
// cancel keeps the old board
await p.click('#peclear');await s(200);await p.keyboard.press('Escape');await s(500);st=await E(()=>__dbg.an.state());ok(!(await E(()=>__dbg.an.ed.state().on))&&st.start===AB.START&&await E(()=>__dbg.an.state().fen)===AB.START,'Esc cancels without changing the board');
ok(await E(()=>document.querySelector('#manal')&&getComputedStyle(document.getElementById('anlines')).display!=='none'),'engine panel comes back after cancel');
// set up a mate in one and analyse
await p.click('#anedit');await s(400);await p.click('#pekings');await s(200);st=await E(()=>__dbg.an.ed.state());ok(st.fen==='4k3/8/8/8/8/8/8/4K3 w - - 0 1','KINGS ONLY leaves the two kings');
await E(()=>{__dbg.an.ed.set('e1','');__dbg.an.ed.set('e8','');__dbg.an.ed.set('g1','K');__dbg.an.ed.set('g8','k');for(const q of ['f7','g7','h7'])__dbg.an.ed.set(q,'p');__dbg.an.ed.set('a1','R');});
await p.screenshot({path:'shots/t67-editor-mate.png'});
await p.keyboard.press('Enter');await s(600);st=await E(()=>__dbg.an.state());ok(st.start==='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'&&st.moves.length===0&&!(await E(()=>__dbg.an.ed.state().on)),'Enter applies the set-up to the Analysis Board');
ok(await E(()=>/POSITION SET UP/.test(document.getElementById('anst').textContent)),'status confirms the set-up');
await wf(()=>{const t=__dbg.an.state().top;return t&&t.mate===1&&/M1/.test(document.querySelector('#anhead .ev').textContent);},null,60000).catch(()=>{});ok(await E(()=>/M1/.test(document.querySelector('#anhead .ev').textContent)),'engine analyses the edited position (mate in one)');
// edit position with moves played starts from the current move
await E(()=>__dbg.an.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',['e2e4','e7e5'],2));await s(300);await p.click('#anedit');await s(300);st=await E(()=>__dbg.an.ed.state());
ok(st.fen==='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1','editor opens on the position at the current move');
// engine toggle and arrows are inert while editing
await p.keyboard.press('e');await s(200);ok(await E(()=>__dbg.an.state().eng===true),'E does not toggle the engine while editing');
await p.keyboard.press('f');await s(200);ok(await E(()=>__dbg.an.state().flip===true&&document.querySelector('#anboard>i').dataset.sq==='h1'),'F flips the editor board');await p.keyboard.press('f');await s(200);
// German
await E(()=>__dbg.setOpt('lang','de'));await s(800);const de=await E(()=>({b:document.getElementById('pestart').textContent,d:document.getElementById('pedone').textContent,h:document.querySelector('#anped h4').textContent,st:document.getElementById('pest').textContent,ed:document.getElementById('anedit').textContent}));
ok(de.b==='GRUNDSTELLUNG'&&/FERTIG/.test(de.d)&&/FIGUREN/.test(de.h)&&/LEGALE STELLUNG/.test(de.st)&&de.ed==='STELLUNG BEARBEITEN','German editor labels '+JSON.stringify(de));
await p.screenshot({path:'shots/t67-editor-de.png'});
await E(()=>__dbg.setOpt('lang','en'));await s(400);await p.click('#pecancel');await s(300);
ok(await E(()=>!__dbg.an.ed.state().on),'CANCEL closes the editor');
// leaving the pane while editing closes the editor
await p.click('#anedit');await s(300);await E(()=>showPaneTest&&0).catch(()=>{});await p.keyboard.press('Escape');await s(400);await p.keyboard.press('Escape');await s(500);
ok(await E(()=>!__dbg.an.ed.state().on&&!document.getElementById('manal').classList.contains('ed')),'Esc twice leaves the editor and the board');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`P=${P} F=${F}`);await b.close();process.exit(F?1:0);
