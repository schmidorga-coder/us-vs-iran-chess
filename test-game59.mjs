// 2.0 Academy: endgame drills with par, stars and ranks
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.academy');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});
await E(()=>window.__m4r&&__m4r('mbacad'));await s(400);ok(await p.locator('#mbacad').isVisible(),'Academy entry on the main menu');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbacad'),p).click('#mbacad');await s(900);
ok(await E(()=>document.getElementById('macad').classList.contains('on')),'Academy pane opens');
const L=await E(()=>({cards:document.querySelectorAll('#aclist .aco').length,cats:document.querySelectorAll('#aclist .acc').length,rank:document.getElementById('acrank')?.textContent,brief:document.querySelector('#acbrief h3')?.textContent,mini:document.querySelectorAll('#acbrief .mini b').length}));
ok(L.cards===12&&L.cats===4,'12 drills in 4 categories '+L.cards+'/'+L.cats);ok(/Cadet/.test(L.rank)&&/0/.test(L.rank),'rank card starts at Cadet');
ok(/Queen/i.test(L.brief)&&L.mini===64,'brief shows the first drill with a board preview '+L.brief);
const fit=await E(()=>{const a=document.getElementById('aclist').getBoundingClientRect(),br=document.getElementById('acbrief').getBoundingClientRect(),f=document.querySelector('#macad .pfoot').getBoundingClientRect();return {ok:a.right<=br.left+2&&br.bottom<=f.top+4&&a.bottom<=f.top+4,a:a.bottom,br:br.bottom,f:f.top};});
ok(fit.ok,'list and brief sit side by side above the footer '+JSON.stringify(fit));await s(1500);
await p.screenshot({path:'/workspace/shots17/v20-academy.png'});
await p.locator('#aclist .aco').nth(7).click();await s(300);
ok(/Lucena/i.test(await p.locator('#acbrief h3').textContent())&&await p.locator('#aclist .aco').nth(7).evaluate(e=>e.classList.contains('cur')),'selecting a drill updates the brief');
await p.screenshot({path:'/workspace/shots17/v20-academy-lucena.png'});
await p.locator('#aclist .aco').nth(0).click();await s(200);
await p.click('#acgo');await s(3500);
let st=await E(()=>({a:__dbg.acad.state(),g:__dbg.state(),hud:document.getElementById('achud')?.textContent,menu:document.getElementById('menu').classList.contains('live')}));
ok(st.a&&st.a.id==='q-mate'&&st.g.fen.startsWith('8/8/8/4k3/8/8/8/4K2Q'),'Start drill loads the position '+(st.g&&st.g.fen));
ok(/DRILL 01/.test(st.hud)&&/PAR 10/.test(st.hud),'drill HUD shows code and par '+st.hud);
await p.screenshot({path:'/workspace/shots17/v20-drill.png'});
// promotion drill via a test position: promote and earn stars
await E(()=>__dbg.acad.start('kp-win','8/1P6/8/8/8/k7/8/K7 w - - 0 1'));await s(3500);
await E(()=>__dbg.tryMove('b7','b8'));await s(500);await p.click('#promo [data-p="q"]').catch(()=>{});
await p.waitForFunction(()=>window.__acEnd,null,{timeout:20000}).catch(()=>{});await s(800);
let en=await E(()=>({e:window.__acEnd,h:document.getElementById('endh').textContent,r:document.getElementById('endres').textContent,n:document.getElementById('endnext').textContent,nv:getComputedStyle(document.getElementById('endnext')).display,st:document.querySelectorAll('#acend .acst i.on').length,save:__dbg.acad.load()}));
ok(en.e&&en.e.ok&&en.e.stars===3&&en.st===3,'promotion clears the drill with 3 stars '+JSON.stringify(en.e));
ok(/ACADEMY/.test(en.h)&&/DRILL COMPLETE/.test(en.r)&&/NEXT DRILL/.test(en.n)&&en.nv!=='none','end card offers the next drill');
ok(en.save.res['kp-win']&&en.save.res['kp-win'].stars===3,'result saved');
await p.screenshot({path:'/workspace/shots17/v20-drill-end.png'});
await p.click('#endnext');await s(3500);
st=await E(()=>__dbg.acad.state());ok(st&&st.id==='breakthrough','Next drill starts the following drill '+(st&&st.id));
// losing the last pawn fails a promotion drill
await E(()=>{window.__acEnd=null;__dbg.acad.start('kp-win','8/8/8/8/8/2k5/2P5/K7 b - - 0 1');});await s(3500);

await p.waitForFunction(()=>window.__acEnd,null,{timeout:20000}).catch(()=>{});await s(500);
en=await E(()=>({e:window.__acEnd,r:document.getElementById('endres').textContent,n:document.getElementById('endnext').textContent}));
ok(en.e&&!en.e.ok&&/FAILED/.test(en.r)&&/RETRY/.test(en.n),'losing the pawn fails the drill with a retry '+JSON.stringify(en));
await s(2500);{const r2=await E(()=>document.getElementById('endres').textContent);ok(/FAILED/.test(r2),'the K v K draw that follows does not replace the drill result '+r2);}
// a mate drill counts the win
await E(()=>{window.__acEnd=null;__dbg.acad.start('rr-mate','6k1/8/6K1/8/8/8/8/R7 w - - 0 1');});await s(3500);
await E(()=>__dbg.tryMove('a1','a8'));await p.waitForFunction(()=>window.__acEnd,null,{timeout:30000}).catch(()=>{});await s(500);
en=await E(()=>window.__acEnd);ok(en&&en.ok&&en.stars===3,'checkmate clears a mate drill '+JSON.stringify(en));
// leaving academy restores normal play
await E(()=>__dbg.hideEnd&&__dbg.hideEnd());
await E(()=>__dbg.newGame('w'));await s(1500);ok(await E(()=>!__dbg.acad.state()&&!document.getElementById('achud')),'a normal game clears the drill HUD');
await E(()=>__dbg.showMenu&&__dbg.showMenu());await s(300);
await p.reload();await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
ok(/★/.test(await p.locator('#macn').textContent()),'menu pill shows earned stars '+await p.locator('#macn').textContent());
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbacad'),p).click('#mbacad');await s(800);ok(/Cadet|Lieutenant/.test(await p.locator('#acrank').textContent())&&await p.locator('#aclist .aco.done').count()===2,'cleared drills marked done');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
console.log(`${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
