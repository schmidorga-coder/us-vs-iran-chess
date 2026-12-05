import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const errs=[];const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const url='file://'+process.cwd()+'/game.html#menu';
async function page(tag){const p=await ctx.newPage();p.setDefaultTimeout(120000);p.on('console',m=>{if(m.type()==='error')errs.push(tag+': '+m.text())});p.on('pageerror',e=>errs.push(tag+' pageerror: '+e.message));
 await p.goto(url,{timeout:180000});await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(1500);return p;}
const idle=p=>p.waitForFunction(()=>!__dbg.state().busy,null,{timeout:30000});
const A=await page('A');const s=A.waitForTimeout.bind(A);
ok(await A.isEnabled('#mmp'),'Multiplayer enabled in main menu');
await (await A.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),A).click('#mmp');await s(600);ok(await A.evaluate(()=>document.querySelector('#mmpp2').classList.contains('on')),'lobby opens');
ok(await A.evaluate(()=>document.querySelectorAll('.mpc[data-m]').length)===4,'four modes listed');
// hot-seat duel
await A.click('.nch[data-k="w"][data-n="cn"]');await A.click('#mpgo');await s(4000);
let n=await A.evaluate(()=>__dbg.net());ok(n.NET==='hot'&&(await A.evaluate(()=>__dbg.state().fac.w))==='cn','hot-seat duel starts with chosen nation');
await A.evaluate(()=>__dbg.tryMove('e2','e4'));await idle(A);await s(2500);
n=await A.evaluate(()=>__dbg.net());ok(n.you==='b'&&/ b /.test(n.fen),'after White moves, control passes to Black (no AI)');
await A.evaluate(()=>__dbg.tryMove('e7','e5'));await idle(A);await s(800);
ok((await A.evaluate(()=>__dbg.state().hist)).join(' ')==='e4 e5','both sides moved by humans');
await A.click('#bundo');await s(800);ok((await A.evaluate(()=>__dbg.state().hist)).join(' ')==='e4','hot-seat undo takes back one move');
// hot-seat 2v2
await A.evaluate(()=>__dbg.menu&&__dbg.menu());await s(600);await A.evaluate(()=>{document.querySelector('#mmp').click()});await s(600);
await A.click('.mpc[data-m="hot4"]');await s(300);await A.click('#mpgo');await s(5000);
ok((await A.evaluate(()=>__dbg.net())).NET==='hot4','hot-seat 2v2 starts');
const m1=await A.evaluate(()=>__dbg.lg()[0]);await A.evaluate(m=>__dbg.move4(m>>8,m&255),m1);await idle(A);await s(3000);
n=await A.evaluate(()=>__dbg.net());ok(n.turn4===1&&(await A.evaluate(()=>__dbg.myTurn?__dbg.myTurn():true)),'West seat is human-controlled (no AI move)');
const m2=await A.evaluate(()=>__dbg.lg()[0]);ok(await A.evaluate(m=>__dbg.move4(m>>8,m&255),m2),'West move accepted from local player');
await idle(A);await s(1500);ok((await A.evaluate(()=>__dbg.net())).turn4===2,'turn passes to North');
await A.close();// online p2p between two pages
const H=await page('H'),J=await page('J');
for(const p of [H,J]){await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(500);await p.click('.mpc[data-m="p2p"]');await p.waitForTimeout(300);}
await H.click('#mpmk');await H.waitForFunction(()=>document.getElementById('mpoff').value.startsWith('USIR1.'),null,{timeout:15000});
const offer=await H.inputValue('#mpoff');ok(offer.length>100,'host invite code generated ('+offer.length+' chars)');
await J.click('[data-r="join"]');await J.fill('#mpin','garbage');await J.click('#mpjn');await J.waitForTimeout(300);
ok(/not a US vs IRAN/.test(await J.textContent('#mpst')),'bad code rejected with a clear message');
await J.fill('#mpin',offer);await J.click('#mpjn');await J.waitForFunction(()=>document.getElementById('mpout').value.startsWith('USIR1.'),null,{timeout:15000});
await H.fill('#mpans',await J.inputValue('#mpout'));await H.click('#mpcon');
const linked=await H.waitForFunction(()=>__dbg.net().linked,null,{timeout:20000}).then(()=>1,()=>0);ok(linked,'peer-to-peer link opens');
if(linked){await J.waitForFunction(()=>__dbg.net().linked,null,{timeout:10000});
 await H.click('.nch[data-k="b"][data-n="ru"]');await H.click('#mpgo');
 await H.waitForFunction(()=>__dbg.net().NET==='p2p'&&__dbg.state().you==='w',null,{timeout:15000});await J.waitForFunction(()=>__dbg.net().NET==='p2p'&&__dbg.state().you==='b',null,{timeout:15000});
 ok((await J.evaluate(()=>__dbg.state().fac.b))==='ru','guest gets host-chosen nations and plays Black');await H.waitForTimeout(3000);
 ok(!(await J.evaluate(()=>__dbg.tryMove('e7','e5'))),'guest cannot move out of turn');
 await H.evaluate(()=>__dbg.tryMove('d2','d4'));await J.waitForFunction(()=>__dbg.state().hist.join()==='d4',null,{timeout:15000}).catch(()=>{});
 ok((await J.evaluate(()=>__dbg.state().hist.join()))==='d4','host move arrives at guest');await idle(J);await J.waitForTimeout(2500);
 await J.evaluate(()=>__dbg.tryMove('d7','d5'));await H.waitForFunction(()=>__dbg.state().hist.join()==='d4,d5',null,{timeout:15000}).catch(()=>{});
 ok((await H.evaluate(()=>__dbg.state().hist.join()))==='d4,d5','guest move arrives at host');
 await J.waitForTimeout(2500);await J.click('#bresign');await H.waitForFunction(()=>__dbg.state().over,null,{timeout:15000}).catch(()=>{});
 ok(await H.evaluate(()=>__dbg.state().over),'resignation propagates to host');}
ok(errs.length===0,'console clean '+JSON.stringify(errs));await b.close();
