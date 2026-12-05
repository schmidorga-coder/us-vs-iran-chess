import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();p.setDefaultTimeout(120000);const errs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
// first-launch wizard (#r3o) would cover the HUD: mark it as already completed
await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const url='file://'+process.cwd()+'/game.html';
await p.goto(url);await p.waitForFunction(()=>window.__ready,null,{timeout:90000});
// 2v2 preview behind setup
await p.click('[data-g="mode"][data-v="team"]').catch(()=>p.evaluate(()=>document.querySelector('[data-v="team"]').click()));await p.waitForTimeout(1500);
ok(await p.evaluate(()=>__dbg.state().mode==='team'),'start screen shows 2v2 board when team mode chosen');
await p.screenshot({path:'game3-setup-2v2.png'});
await p.evaluate(()=>document.querySelector('[data-v="duel"]').click());await p.waitForTimeout(800);
ok(await p.evaluate(()=>__dbg.state().mode==='duel'),'switching back previews 8x8');
// settings persist
await p.evaluate(()=>{document.querySelector('[data-lvl="3"]').click();});
await p.evaluate(()=>__dbg.newGame('w',null,3,'ru','cn'));await p.waitForTimeout(600);
await p.click('#bspeed');await p.click('#bcoord');await p.waitForTimeout(300);
const s1=await p.evaluate(()=>__dbg.set());ok(s1.speed===2&&s1.coords===false&&s1.lvl===3,'settings captured '+JSON.stringify(s1));
// play moves and save
const mv=async(f,t)=>{await p.evaluate(([f,t])=>__dbg.G().turn()&&window.__dbg.move?__dbg.move(f,t):null,[f,t]);};
const played=await p.evaluate(()=>typeof __dbg.move);console.log('move hook',played);
await p.evaluate(()=>__dbg.tryMove?__dbg.tryMove('e2','e4'):null);
await p.waitForFunction(()=>__dbg.state().hist.length>=2&&!__dbg.state().busy,null,{timeout:120000});
const sv=await p.evaluate(()=>__dbg.save());ok(sv&&sv.mode==='duel'&&/e4/.test(sv.pgn),'game saved '+(sv&&sv.pgn));
// hint
await p.evaluate(()=>document.getElementById('bhint').click());await p.waitForFunction(()=>__dbg.hint(),null,{timeout:60000}).catch(()=>{});
ok(!!(await p.evaluate(()=>__dbg.hint())),'hint shown '+JSON.stringify(await p.evaluate(()=>__dbg.hint())));
// review
await p.evaluate(()=>__dbg.review(0));await p.waitForTimeout(800);ok(await p.evaluate(()=>/REVIEW/.test(document.getElementById('review').style.display==='block'?'REVIEW':'')),'review mode on');
await p.screenshot({path:'game3-review.png'});
await p.evaluate(()=>__dbg.live());ok(await p.evaluate(()=>document.getElementById('review').style.display==='none'),'back to live');
// pgn
await ctx.grantPermissions(['clipboard-read','clipboard-write']);await p.click('#bpgn');await p.waitForTimeout(300);ok(/1\. e4/.test(await p.evaluate(()=>window.__pgn||'')),'pgn exported');
// help overlay
await p.keyboard.press('Escape');await p.waitForTimeout(200);ok(await p.evaluate(()=>document.getElementById('keys').classList.contains('live')),'escape menu opens');await p.screenshot({path:'game3-help.png'});await p.keyboard.press('Escape');
// reload -> settings + resume
await p.reload();await p.waitForFunction(()=>window.__ready,null,{timeout:90000});await p.waitForTimeout(500);
const s2=await p.evaluate(()=>__dbg.set());ok(s2.speed===2&&s2.coords===false&&s2.lvl===3,'settings restored after reload');
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('resume')).display!=='none'),'resume button visible');
await p.click('#resume');await p.waitForTimeout(1500);const st=await p.evaluate(()=>__dbg.state());ok(st.hist.length>=2&&st.fac.w==='ru','resumed game '+st.hist.join(' '));
// memory across new games
const m0=await p.evaluate(()=>__mem());for(let i=0;i<4;i++){await p.evaluate(i=>i%2?__dbg.newGame('w',null,0,'us','ir'):__dbg.newTeam(['us','ir','ru','cn'],null,0,0),i);await p.waitForTimeout(800);}
await p.evaluate(()=>__dbg.newGame('w',null,0,'us','ir'));await p.waitForTimeout(800);const m1=await p.evaluate(()=>__mem());
ok(m1.geo<=m0.geo+30&&m1.tex<=m0.tex+8,'no geometry/texture growth across new games '+JSON.stringify([m0,m1]));
// 2v2 team game resume
await p.evaluate(()=>__dbg.newTeam(['cn','ru','us','ir'],null,0,1));await p.waitForFunction(()=>__dbg.state().turn4===0||__dbg.F4&&false,null,{timeout:120000}).catch(()=>{});
await p.waitForTimeout(500);const sv2=await p.evaluate(()=>__dbg.save());ok(sv2&&sv2.mode==='team','2v2 saved');
console.log(errs.length?errs.join('\n'):'no console errors/warnings');ok(!errs.length,'console clean');await b.close();
