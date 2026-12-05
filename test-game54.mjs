// 1.7: chess clocks (m50)
import {chromium} from 'playwright';import * as C from './src/clock.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
{const c=C.make('5+3','w',2);C.tick(c,4000);ok(c.w===300000,'clock waits for the first move');C.sync(c,'b',3);C.tick(c,1500);ok(c.b===298500,'runs for the side to move');C.sync(c,'w',4);ok(c.b===301500,'increment after a move');C.tick(c,1e7);ok(c.flag==='w','flags at zero');ok(C.fmt(9440)==='9.4'&&C.fmt(61000)==='1:01'&&C.make('off')===null,'format + off');}
const b=await chromium.launch({args:['--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=f=>p.evaluate(f);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(500);
ok(await E(()=>/Chess clock/.test(document.body.innerHTML)),'settings row present');
await E(()=>{__dbg.opt('tc','3+2');__dbg.newGame('w',null,1);document.querySelector('#menu').classList.remove('live');document.body.classList.remove('inmenu');});await s(2500);
ok(/3:00.*3:00/.test(await E(()=>document.getElementById('clk')?.textContent||'')),'clock HUD shows 3:00 / 3:00');
await E(()=>__dbg.tryMove('e2','e4'));await s(6000);const k=await E(()=>__dbg.clk.get());ok(k&&k.n>k.n0,'clock running after first move '+JSON.stringify(k));
await p.screenshot({path:'/workspace/m45-clock.jpg',quality:80});
await E(()=>__dbg.clk.set(300,300));await s(4000);const st=await E(()=>__dbg.state());ok(st.over,'flag ends the game');
ok(/OUT OF TIME/.test(await E(()=>document.body.innerText)),'end card says OUT OF TIME');
await E(()=>{__dbg.opt('tc','off');__dbg.newGame('w',null,1);});await s(1500);ok(await E(()=>__dbg.clk.get()===null&&(!document.getElementById('clk')||document.getElementById('clk').style.display==='none')),'Off: no clock');
ok(errs.length===0,'no page errors '+errs.join('|'));console.log(`${P}/${P+F}`);await b.close();process.exit(F?1:0);
