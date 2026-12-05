// 2.4 Rival Gauntlet: ten-rung ladder, battle rating, stars, rated-bout rules, end card
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=30000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.gauntlet');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});await s(300);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mcamp'),p).click('#mcamp');await s(900);
ok(await E(()=>document.querySelectorAll('#mcampp2 .actabs button').length===2),'campaign screen has Operations and Rival gauntlet tabs');
await p.click('#mcampp2 .actabs button[data-cpt="gaunt"]');await s(600);
let L=await E(()=>({rungs:document.querySelectorAll('#cplist .gto').length,lock:document.querySelectorAll('#cplist .gto.lock').length,h2:document.querySelector('#mcampp2 h2').textContent,r:document.querySelector('#gtsum [data-gtr]')?.textContent,tiers:document.querySelectorAll("#cplist .gtcol").length,brief:document.querySelector('#cpbrief h3')?.textContent}));
ok(L.rungs===10&&L.lock===9&&L.h2==='Rival Gauntlet'&&L.r==='800'&&L.tiers===2,'gauntlet lists ten rivals in two ladder columns, only the first open, rating 800 '+JSON.stringify(L));
const lad=await E(()=>__dbg.gt.ladder());ok(lad.length===10&&!lad.some(r=>r.f==='us')&&lad.every((r,i)=>!i||r.elo>lad[i-1].elo),'ladder excludes your own nation and climbs in rating');
const fit=await E(()=>{const f=document.querySelector('#mcampp2 .pfoot')?.getBoundingClientRect(),br=document.getElementById('cpbrief'),l=document.getElementById('cplist');return {ok:br.scrollHeight<=br.clientHeight+2&&l.scrollHeight<=l.clientHeight+2,b:[br.scrollHeight,br.clientHeight],l:[l.scrollHeight,l.clientHeight]};});
ok(fit.ok,'gauntlet screen fits without scrolling '+JSON.stringify(fit));
await p.screenshot({path:'/workspace/shots17/v24-gauntlet.png'});
await p.click('#cplist .gto[data-gt="3"]');await s(300);
ok(await E(()=>document.getElementById('cpgo').disabled&&/Classified/.test(document.querySelector('#cpbrief h3').textContent)),'locked rival is classified and cannot be engaged');
await p.click('#cplist .gto[data-gt="0"]');await s(300);
const st=await E(()=>[...document.querySelectorAll('#cpbrief .gtstake b')].map(e=>e.textContent));ok(st.length===3&&st[0].startsWith('+')&&st[2].startsWith('−'),'briefing shows rating stakes for win/draw/loss '+st);
// win rung 1 by mate in one
await E(()=>__dbg.gt.start(0,'6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'));await wf(()=>__dbg.gt.state()&&!__dbg.state().busy,null,60000);await s(1500);
let g=await E(()=>__dbg.gt.state());ok(g&&g.i===0&&g.side==='w'&&g.lvl===0,'rated bout starts at the rival level '+JSON.stringify(g));
const h0=await E(()=>__dbg.state().hist.length);await E(()=>document.getElementById('bundo').click());await s(300);
ok(await E(()=>/NO UNDO/.test(document.getElementById('status')?.textContent||document.body.innerText)),'undo is disabled in a rated bout');
await E(()=>__dbg.tryMove('a1','a8'));await wf(()=>document.getElementById('gtend'),null,60000);await s(1500);
let e=await E(()=>__dbg.gt.end());ok(e&&e.result==='win'&&e.d>0&&e.after===800+e.d&&e.stars===3&&e.fresh&&e.xp===100&&e.unlock===1,'victory raises the rating and earns three stars and first-win XP '+JSON.stringify(e));
ok(e.label==='NEXT RIVAL'&&e.next==='1','end card offers the next rival');
ok(await E(()=>/BATTLE RATING/.test(document.getElementById('gtend').textContent)&&/GAUNTLET/.test(document.getElementById('endh').textContent)),'end card shows the gauntlet result panel');
await p.screenshot({path:'/workspace/shots17/v24-gauntlet-end.png'});
let sv=await E(()=>__dbg.gt.load());ok(sv.games===1&&sv.w===1&&sv.r[0].stars===3&&sv.hist.length===1,'result saved');
await p.click('#endnext');await wf(()=>__dbg.gt.state()&&__dbg.gt.state().i===1,null,60000);await s(1500);
g=await E(()=>__dbg.gt.state());ok(g.i===1&&g.side==='b'&&!g.done,'next rival starts rung 2 as Black '+JSON.stringify(g));
// a normal new game leaves the gauntlet
await E(()=>__dbg.newGame('w',null,1,'us','ir'));await s(800);ok(await E(()=>__dbg.gt.state())===null,'a normal game is not rated');
// menu reflects the win
await E(()=>{__dbg.menu&&__dbg.menu();});await s(600);await E(()=>__dbg.gt.tab('gaunt'));await s(300);
L=await E(()=>({lock:document.querySelectorAll('#cplist .gto.lock').length,beat:document.querySelectorAll('#cplist .gto.beat').length,r:document.querySelector('#gtsum [data-gtr]')?.textContent}));
ok(L.lock===8&&L.beat===1&&+L.r>800,'ladder shows the defeated rival and the next unlocked '+JSON.stringify(L));
// rank promotion: Cadet -> Lieutenant at 700? start 800 is Lieutenant; check rank names via set
await E(()=>__dbg.gt.set({rating:1290,games:20}));await E(()=>__dbg.gt.tab('gaunt'));await s(200);
ok(await E(()=>/Major/.test(document.querySelector('#gtsum strong').textContent)&&/TO Colonel/i.test(document.getElementById('gtsum').textContent)),'rank name and next-rank progress shown');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(`${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
