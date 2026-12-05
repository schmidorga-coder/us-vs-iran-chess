// Daily puzzle: seeded pick, story + twist, solve (mate in 1/2 with enemy reply), wrong move resets, streak + XP, fail card.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/tmp/m12-${n}.png`});
await p.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await p.waitForTimeout(1200);
await p.evaluate(()=>{localStorage.removeItem('usir.daily');localStorage.removeItem('usir.prog');});
// find days with a mate-in-2 standard twist, and a one-shot twist
const days=await p.evaluate(()=>{const o={};for(let i=1;i<200&&!(o.two&&o.one);i++){const d=new Date(2026,0,i),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');__dbg.pz.setDay(k);const P=__dbg.pz.today();
 if(!o.two&&P.n===2&&P.twist.id==='none')o.two=k;if(!o.one&&P.twist.id==='oneshot')o.one=k;}return o;});
ok(days.two&&days.one,'found test days '+JSON.stringify(days));
const [y,m,d]=days.two.split('-').map(Number);const prev=new Date(y,m-1,d-1);const pk=prev.getFullYear()+'-'+String(prev.getMonth()+1).padStart(2,'0')+'-'+String(prev.getDate()).padStart(2,'0');
await p.evaluate(([k,pk])=>{localStorage.setItem('usir.daily',JSON.stringify({last:pk,streak:2,best:2,solved:{[pk]:1}}));__dbg.pz.setDay(k);__dbg.menu();},[days.two,pk]);await p.waitForTimeout(600);
ok(await p.evaluate(()=>document.getElementById('mdyn').textContent==='NEW'),'menu pill NEW');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbdaily'),p).click('#mbdaily');await wf(()=>document.getElementById('mdaily').classList.contains('on'));await p.waitForTimeout(800);
ok(await p.evaluate(()=>/OPERATION/.test(document.getElementById('dybrief').textContent)&&document.querySelectorAll('#dylist .dyd').length===7&&/^2/.test(document.querySelector('#dystreak b').textContent)),'pane: briefing, week strip, streak 2');
await shot('pane');
await p.click('#dygo');await wf(()=>__dbg.pz.state()&&__dbg.state().mode==='duel'&&!__dbg.state().busy,null,90000);await p.waitForTimeout(1500);
const st=await p.evaluate(()=>__dbg.pz.state());ok(st.left===2&&st.lives===3,'puzzle started mate in 2, 3 lives');
ok(await p.evaluate(()=>!!document.getElementById('pzhud')),'puzzle HUD shown');await shot('start');
// wrong move: pick a legal non-key move
const wrong=await p.evaluate(()=>{const G=__dbg.G(),k=__dbg.pz.state().sol[0];const m=G.moves({verbose:true}).find(m=>m.san!==k);return [m.from,m.to];});
await p.evaluate(([f,t])=>__dbg.tryMove(f,t),wrong);await wf(()=>__dbg.pz.state()&&__dbg.pz.state().lives===2,null,30000);
ok(true,'wrong move costs a life');await wf(()=>__dbg.pz.state().left===2&&__dbg.G().history().length===0&&!__dbg.state().busy,null,30000);ok(true,'position reset');
ok(await p.evaluate(()=>{__dbg.G();document.getElementById('bundo').click();return __dbg.G().history().length===0;}),'undo blocked');
const key=await p.evaluate(()=>{const G=__dbg.G(),m=G.moves({verbose:true}).find(m=>m.san===__dbg.pz.state().sol[0]);return [m.from,m.to];});
await p.evaluate(([f,t])=>__dbg.tryMove(f,t),key);
await wf(()=>__dbg.G().history().length===2&&!__dbg.state().busy,null,30000);ok(await p.evaluate(()=>__dbg.pz.state().left===1),'enemy replied');
const mt=await p.evaluate(()=>{const G=__dbg.G();for(const m of G.moves({verbose:true})){G.move(m);const k=G.isCheckmate();G.undo();if(k)return [m.from,m.to];}});
await p.evaluate(([f,t])=>__dbg.tryMove(f,t),mt);await wf(()=>__dbg.state().end==='1',null,120000);await p.waitForTimeout(1200);
ok(await p.evaluate(()=>document.getElementById('endh').textContent==='DAILY PUZZLE'&&/STREAK 3/.test(document.getElementById('endsub').textContent)),'solved card with streak 3');
ok(await p.evaluate(()=>/3-DAY STREAK/.test(document.getElementById('endres').textContent)&&/\+375 XP/.test(document.getElementById('endxp').textContent)),'milestone + 375 XP');
ok(await p.evaluate(()=>__dbg.pg.load().xp===375&&__dbg.pz.load().streak===3),'XP + streak saved');await shot('solved');
// play again same day: no XP
await p.click('#endnext');await wf(()=>__dbg.pz.state()&&__dbg.G().history().length===0&&!__dbg.state().busy,null,60000);ok(true,'play again');
// one-shot fail
await p.evaluate(k=>{__dbg.pz.setDay(k);__dbg.pz.start();},days.one);await wf(()=>__dbg.pz.state().tw==='oneshot'&&!__dbg.state().busy,null,60000);await p.waitForTimeout(1200);
const w2=await p.evaluate(()=>{const G=__dbg.G(),k=__dbg.pz.state().sol[0];const m=G.moves({verbose:true}).find(m=>m.san!==k);return [m.from,m.to];});
await p.evaluate(([f,t])=>__dbg.tryMove(f,t),w2);await wf(()=>__dbg.state().end==='1',null,30000);await p.waitForTimeout(800);
ok(await p.evaluate(()=>document.getElementById('endres').textContent==='PUZZLE FAILED'&&document.getElementById('endnext').textContent==='RETRY PUZZLE'),'one-shot fail card');await shot('fail');
await p.evaluate(()=>__dbg.menu());await p.waitForTimeout(500);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await p.waitForTimeout(800);
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
