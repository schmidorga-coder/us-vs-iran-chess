// 2.1 Puzzle Rush: timed mate-puzzle runs inside the Academy
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.rush');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbacad'),p).click('#mbacad');await s(1500);
ok(await p.locator('#macad .actabs button').count()===5,'Academy has Drills, Puzzle Rush, Opening Lab, Tactics and Mistakes tabs (12.0)');
await p.click('#macad .actabs [data-act="rush"]');await s(400);
const L=await E(()=>({n:document.querySelectorAll('#aclist .aco').length,h:document.querySelector('#acbrief h3')?.textContent,go:!!document.getElementById('acgo'),on:document.querySelector('#macad .actabs .on')?.dataset.act}));
ok(L.n===3&&/Three Minutes/.test(L.h)&&L.go&&L.on==='rush','rush tab lists 3 modes with a brief '+JSON.stringify(L));
const fit=await E(()=>{const a=document.getElementById('aclist').getBoundingClientRect(),br=document.getElementById('acbrief').getBoundingClientRect(),g=document.getElementById('acgo').getBoundingClientRect(),f=document.querySelector('#macad .pfoot').getBoundingClientRect();return {ok:a.right<=br.left+2&&g.bottom<=f.top+4&&g.bottom<=br.bottom+1,g:g.bottom,f:f.top};});
ok(fit.ok,'rush brief and start button fit above the footer '+JSON.stringify(fit));
await p.screenshot({path:'/workspace/shots17/v21-rush-menu.png'});
await p.click('#acgo');await s(3500);
let st=await E(()=>__dbg.rush.state());ok(st&&st.mode==='m3'&&st.i===0&&st.cur.n===1&&st.dl>170000,'run starts on a mate-in-1 with a 3:00 clock '+JSON.stringify(st&&{i:st.i,n:st.cur.n,dl:st.dl}));
ok(await E(()=>__dbg.state().fen)===st.cur.fen,'board shows the puzzle');
ok(/PUZZLE RUSH/.test(await E(()=>document.getElementById('achud')?.textContent||'')),'rush HUD shows');
await p.screenshot({path:'/workspace/shots17/v21-rush-play.png'});
// solve: find the key move in SAN -> from/to
const solve=async(right)=>{const r=await E(right=>{const st=__dbg.rush.state(),G=__dbg.G();const ms=G.moves({verbose:true});let m;
  if(right)m=ms.find(x=>x.san.replace(/[+#]/g,'')===st.cur.sol[0].replace(/[+#]/g,''));else m=ms.find(x=>x.san.replace(/[+#]/g,'')!==st.cur.sol[0].replace(/[+#]/g,'')&&!x.san.includes('#')&&!x.promotion);
  if(!m)return null;__dbg.tryMove(m.from,m.to);return m.san;},right);await s(400);await p.click('#promo [data-p="q"]',{timeout:500}).catch(()=>{});return r;};
const i0=(await E(()=>__dbg.rush.state())).i;await solve(true);await p.waitForFunction(i=>__dbg.rush.state()&&__dbg.rush.state().i>i&&!__dbg.state().busy,i0,{timeout:20000}).catch(()=>{});await s(1600);
st=await E(()=>__dbg.rush.state());ok(st.score===1&&st.solved===1&&st.i===1,'correct mate scores a point and loads the next puzzle '+JSON.stringify({s:st.score,i:st.i}));
ok(await E(()=>!document.getElementById('endcard')||!document.getElementById('end')?.classList.contains('live')),'no end screen between puzzles');
ok(await E(()=>__dbg.state().fen)===st.cur.fen,'next puzzle on the board');
await solve(false);await s(2600);st=await E(()=>__dbg.rush.state());ok(st.strikes===1&&st.i===2&&st.score===1,'wrong move costs a strike and moves on '+JSON.stringify({k:st.strikes,i:st.i}));
await E(()=>__dbg.rush.expire());await p.waitForFunction(()=>window.__ruEnd,null,{timeout:20000}).catch(()=>{});await s(800);
const en=await E(()=>({e:window.__ruEnd,h:document.getElementById('endh').textContent,n:document.getElementById('endnext').textContent,sc:document.querySelector('#acend .rusc')?.textContent,sub:document.getElementById('endsub').textContent,save:__dbg.rush.load()}));
ok(en.e&&en.e.why==='TIME UP'&&en.e.score===1&&en.sc==='1','time up ends the run with the score '+JSON.stringify(en.e));
ok(/PUZZLE RUSH/.test(en.h)&&/RUN AGAIN/.test(en.n),'end card offers Run again');ok(/TIME UP · 1 PUZZLE SOLVED · 1 STRIKE/.test(en.sub),'summary line '+en.sub);
ok(en.save.best.m3===1&&en.save.runs===1&&en.save.hist.length===1,'best score and history saved');
await p.screenshot({path:'/workspace/shots17/v21-rush-end.png'});
await p.click('#endnext');await s(3500);st=await E(()=>__dbg.rush.state());ok(st&&!st.ended&&st.score===0&&st.mode==='m3','Run again starts a fresh run');
// three strikes in survival
await E(()=>{window.__ruEnd=null;__dbg.rush.start('surv');});await s(3500);
for(let k=0;k<3;k++){const mv=await solve(false);await s(2600);console.log('dbg',mv,JSON.stringify(await E(()=>{const r=__dbg.rush.state();return r&&{i:r.i,k:r.strikes,e:r.ended,m:r.mode,b:__dbg.state().busy,t:__dbg.state().turn};})));}
await p.waitForFunction(()=>window.__ruEnd,null,{timeout:20000}).catch(()=>{});
ok(await E(()=>window.__ruEnd&&window.__ruEnd.why==='THREE STRIKES'&&window.__ruEnd.strikes===3),'three wrong moves end a survival run');
await E(()=>__dbg.newGame('w'));await s(1500);ok(await E(()=>!__dbg.rush.state()&&!document.getElementById('achud')),'a normal game clears the rush');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
console.log(`${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
