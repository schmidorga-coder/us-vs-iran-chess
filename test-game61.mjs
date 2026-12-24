// 2.2 Opening Lab: study and drill main-line openings in the Academy
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(60000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.openlab');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbacad'),p).click('#mbacad');await s(1200);
ok(await p.locator('#macad .actabs button').count()===5,'Academy has five tabs (12.0 adds Tactics and Mistakes)');
await p.click('#macad .actabs [data-act="open"]');await s(500);
const L=await E(()=>({n:document.querySelectorAll('#aclist .aco').length,cats:[...document.querySelectorAll('#aclist .acc b')].map(x=>x.textContent),h:document.querySelector('#acbrief h3')?.textContent,line:document.querySelector('#acbrief .olline')?.textContent,btn:[!!document.getElementById('olstudy'),!!document.getElementById('acgo')],mini:!!document.querySelector('#acbrief .mini')}));
ok(L.n===12&&L.cats.join()==='As White,As Black','12 lines in White and Black groups '+JSON.stringify(L.cats));
ok(L.h==='Italian Game'&&/^1\.e4 e5 2\.Nf3/.test(L.line)&&L.btn[0]&&L.btn[1]&&L.mini,'brief shows the line, a board and Study/Drill buttons '+L.line);
const fit=await E(()=>{const g=document.getElementById('acgo').getBoundingClientRect(),f=document.querySelector('#macad .pfoot').getBoundingClientRect(),br=document.getElementById('acbrief').getBoundingClientRect(),a=document.getElementById('aclist').getBoundingClientRect();return {ok:g.bottom<=f.top+4&&g.bottom<=br.bottom+1&&a.right<=br.left+2,g:g.bottom,f:f.top,sh:document.getElementById('acbrief').scrollHeight,ch:document.getElementById('acbrief').clientHeight};});
ok(fit.ok,'brief and buttons fit above the footer '+JSON.stringify(fit));
await p.screenshot({path:'/workspace/shots17/v22-ol-menu.png'});
await p.click('#aclist .aco[data-ol="najdorf"]');await s(300);ok(await E(()=>document.querySelector('#acbrief h3').textContent)==='Sicilian Najdorf','selecting a line updates the brief');
await p.click('#aclist .aco[data-ol="italian"]');await s(300);
// STUDY the Italian
await p.click('#olstudy');await s(3500);
let st=await E(()=>__dbg.ol.state());ok(st&&st.mode==='study'&&st.ply===0&&st.exp==='e4','study starts at move 1 expecting e4 '+JSON.stringify(st));
ok(await E(()=>/NEXT · 1\. e4/.test(document.getElementById('achud')?.textContent||'')),'study HUD shows the next move with its note');
await p.screenshot({path:'/workspace/shots17/v22-ol-study.png'});
// wrong move first
const r0=await E(()=>__dbg.tryMove('d2','d4'));await s(400);st=await E(()=>__dbg.ol.state());
ok(r0===false&&st.ply===0&&st.mis===1,'a move outside the line is refused and counted '+JSON.stringify({r0,ply:st.ply,mis:st.mis}));
ok(await E(()=>__dbg.state().fen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP')),'board unchanged after a wrong move');
const playLine=async()=>{for(let k=0;k<40;k++){const s0=await E(()=>__dbg.ol.state());if(!s0||s0.done||s0.ply>=s0.len)break;
  await p.waitForFunction(()=>{const o=__dbg.ol.state();return !o||o.done||o.ply>=o.len||(__dbg.state().turn===__dbg.state().you&&!__dbg.state().busy);},null,{timeout:20000}).catch(()=>{});
  const mv=await E(()=>{const o=__dbg.ol.state();if(!o||o.done||o.ply>=o.len)return null;const m=__dbg.G().moves({verbose:true}).find(x=>x.san.replace(/[+#]/g,'')===o.exp);if(!m)return 'none';__dbg.tryMove(m.from,m.to);return m.san;});
  if(!mv||mv==='none')break;await s(300);}};
await playLine();await p.waitForFunction(()=>window.__olEnd,null,{timeout:30000}).catch(()=>{});await s(600);
let en=await E(()=>({e:window.__olEnd,h:document.getElementById('endh').textContent,r:document.getElementById('endres').textContent,n:document.getElementById('endnext').textContent,fen:__dbg.state().fen,hist:__dbg.state().hist}));
ok(en.e&&en.e.mode==='study'&&en.e.mis===1&&en.hist.length===13,'study finishes after all 13 moves '+JSON.stringify(en.e)+' '+en.hist.length);
ok(en.hist.join(' ')==='e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1','the engine side played the book replies');
ok(/OPENING LAB/.test(en.h)&&en.r==='LINE STUDIED'&&en.n==='DRILL THIS LINE','study end card offers Drill this line');
ok(await E(()=>__dbg.ol.load().studied.italian===true),'line marked studied');
await p.screenshot({path:'/workspace/shots17/v22-ol-study-end.png'});
await p.click('#endnext');await s(3500);st=await E(()=>__dbg.ol.state());ok(st&&st.mode==='drill'&&st.id==='italian'&&st.ply===0,'Drill this line starts the drill');
ok(await E(()=>!/NEXT ·/.test(document.getElementById('achud')?.textContent||'')),'drill HUD hides the next move');
await playLine();await p.waitForFunction(()=>window.__olEnd&&window.__olEnd.mode==='drill',null,{timeout:30000}).catch(()=>{});await s(600);
en=await E(()=>({e:window.__olEnd,n:document.getElementById('endnext').textContent,sc:document.querySelectorAll('#acend .acst i.on').length,save:__dbg.ol.load()}));
ok(en.e.stars===3&&en.e.mis===0&&en.sc===3,'flawless drill earns three stars '+JSON.stringify(en.e));
ok(en.n==='NEXT LINE'&&en.e.next==='ruy:study','three stars offer the next line '+en.e.next);ok(en.save.res.italian&&en.save.res.italian.stars===3,'stars saved');
await p.screenshot({path:'/workspace/shots17/v22-ol-drill-end.png'});
// Black line: engine opens, hint costs a mistake
await E(()=>{window.__olEnd=null;__dbg.ol.start('scandi','drill');});await s(3500);
await p.waitForFunction(()=>__dbg.ol.state()&&__dbg.ol.state().ply===1&&!__dbg.state().busy,null,{timeout:15000}).catch(()=>{});
st=await E(()=>__dbg.ol.state());ok(st.side==='b'&&st.ply===1&&(await 0,true)&&st.exp==='d5','as Black the engine opens with 1.e4 '+JSON.stringify(st));
ok(await E(()=>__dbg.state().hist[0]==='e4'&&__dbg.state().you==='b'),'board shows 1.e4 with you as Black');
await p.click('#bhint');await s(400);st=await E(()=>__dbg.ol.state());ok(st.mis===1&&/HINT · PLAY 1… d5/.test(await E(()=>document.getElementById('stxt')?.textContent||'')),'hint shows the book move and costs a mistake');
await playLine();await p.waitForFunction(()=>window.__olEnd,null,{timeout:30000}).catch(()=>{});await s(500);
en=await E(()=>window.__olEnd);ok(en&&en.stars===2&&en.mis===1&&en.next==='scandi:drill','one mistake gives two stars and Drill again '+JSON.stringify(en));
// menu shows progress
await E(()=>__dbg.newGame('w'));await s(1200);ok(await E(()=>!__dbg.ol.state()&&!document.getElementById('achud')),'a normal game clears the Opening Lab');
await E(()=>__dbg.ol.sel(0));await s(300);ok(await E(()=>document.querySelectorAll('#aclist .aco.done').length===2&&/5 \/ 36/.test(document.getElementById('acrank').textContent)),'lab list shows drilled lines and 5 / 36 stars');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
console.log(`${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
