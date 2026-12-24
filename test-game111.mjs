// 12.0 Tactics Pack trainer in the Academy: themed puzzles, scripted replies, puzzle rating
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=120000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.tactics');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});await s(300);
// Academy tab
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'macad'),p).click('#macad').catch(()=>{});await s(900);
await E(()=>__dbg.tac.tab());await s(500);
const tab=await E(()=>({btn:!!document.querySelector('#macad .actabs [data-act="tac"]'),rows:document.querySelectorAll('#aclist [data-tk]').length,h:document.querySelector('#acbrief h3')?.textContent,r:document.querySelector('#acrank b')?.textContent}));
ok(tab.btn&&tab.rows===13&&tab.h==='All themes'&&/1000/.test(tab.r||''),'Academy has a Tactics tab with 13 theme rows and rating 1000 '+JSON.stringify(tab));
await E(()=>__dbg.tac.sel(1));await s(300);ok(await E(()=>document.querySelector('#acbrief h3').textContent)==='Forks','selecting a theme shows its briefing');
// play: solve a fork puzzle by playing the solution line
await E(()=>__dbg.tac.start('fork'));await wf(()=>__dbg.tac.state()&&__dbg.tac.state().lock===false);
let st=await E(()=>__dbg.tac.state());const G0=await E(()=>({turn:__dbg.G().turn(),h:__dbg.G().history({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')),you:__dbg.state().you}));
ok(st.theme==='fork'&&G0.h.length===1&&G0.h[0]===st.ms[0],'the opponent setup move is played first: '+G0.h[0]);
ok(await E(()=>/YOUR MOVE/.test(document.getElementById('status')?.textContent||document.body.innerText)),'status asks for your move');
const solve=async()=>{const s0=await E(()=>__dbg.tac.state());const id=s0.id;for(let i=1;i<s0.ms.length;i+=2){await wf(n=>{const t=__dbg.tac.state();return t&&t.lock===false&&t.i===n;},i);
  const u=s0.ms[i];await E(u=>{const g=__dbg.G();if(u[4]){window.__promoPick=u[4];}__dbg.tryMove(u.slice(0,2),u.slice(2,4));},u);await s(200);
  if(u[4])await E(p=>{const b=document.querySelector(`#promo [data-p="${p}"]`);b&&b.click();},u[4]);}
 await wf(id=>{const l=window.__tkLast;return l&&l.id===id;},id);return E(()=>window.__tkLast);};
const r1=await solve();ok(r1.win&&r1.delta>0,'solved the fork, rating up '+JSON.stringify(r1));
await wf(id=>{const t=__dbg.tac.state();return t&&t.id!==id&&t.lock===false;},r1.id);ok(true,'next puzzle loads on its own');
// miss one on purpose: play a legal move that is not the solution
st=await E(()=>__dbg.tac.state());
await E(w=>{const g=__dbg.G();const m=g.moves({verbose:true}).find(x=>x.from+x.to+(x.promotion||'')!==w&&!x.promotion);__dbg.tryMove(m.from,m.to);},st.ms[1]);
await wf(id=>{const l=window.__tkLast;return l&&l.id===id;},st.id);const r2=await E(()=>window.__tkLast);
ok(!r2.win&&r2.delta<0,'a wrong move fails the puzzle and lowers the rating '+JSON.stringify(r2));
ok(await E(()=>/THE BEST MOVE WAS/.test(document.body.innerText)),'the miss shows the best move');
// a mate-in-2 puzzle ends without the checkmate cinematic or end card, and the trainer moves on
await E(()=>__dbg.tac.start('mate2'));await wf(()=>__dbg.tac.state()&&__dbg.tac.state().theme==='mate2'&&__dbg.tac.state().lock===false);
const r3=await solve();ok(r3.win,'mate in 2 solved');await s(800);
ok(await E(()=>+(document.getElementById('end')?.style.opacity||0)<.3),'no end card after a puzzle mate');
await wf(id=>{const t=__dbg.tac.state();return t&&t.id!==id;},r3.id);ok(true,'trainer continues after a mate');
const L=await E(()=>__dbg.tac.load());ok(L.n===3&&L.ok===2&&L.th.fork&&L.th.mate2,'progress saved per theme '+JSON.stringify({n:L.n,ok:L.ok,r:L.r}));
// hint: first press names the piece, second shows the move; a hinted solve counts half
await E(()=>__dbg.tac.start('pin'));await wf(()=>__dbg.tac.state()&&__dbg.tac.state().theme==='pin'&&__dbg.tac.state().lock===false);
await E(()=>document.getElementById('bhint').click());await s(300);const h1=await E(()=>({h:window.__tkHint,t:document.body.innerText.match(/HINT · [^\n]*/)?.[0]}));
await E(()=>document.getElementById('bhint').click());await s(300);const h2=await E(()=>({h:window.__tkHint,t:document.body.innerText.match(/HINT · [^\n]*/)?.[0]}));
ok(h1.h&&h1.h.n===1&&/MOVE THE .* ON [A-H][1-8]/.test(h1.t||'')&&h2.h.n===2&&/HINT · PLAY /.test(h2.t||''),'hint names the piece, then the move: '+h1.t+' | '+h2.t);
const r4=await solve();ok(r4.win&&r4.hinted&&r4.delta<=Math.round(r1.delta),'hinted solve is marked and counts at most half '+JSON.stringify({d:r4.delta,h:r4.hinted}));
ok(await E(()=>__dbg.tac.load().streak)===0,'a hinted solve does not extend the streak');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
