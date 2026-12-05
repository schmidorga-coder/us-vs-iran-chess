// 2.3 Field Orders: daily + weekly orders, main-menu card, end-card rewards
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=30000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.orders');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.menuDeck();});await s(300);
let c=await E(()=>__dbg.ord.card());ok(c&&c.rows===3&&c.badge==='0 / 3','main menu shows a Field Orders card with three orders '+JSON.stringify(c));
const deck=await E(()=>{const d=document.getElementById('mdeck').getBoundingClientRect(),o=document.getElementById('mdord').getBoundingClientRect(),ds=document.querySelector('#mdesc,.mdesc,#mdsc');return {bottom:o.bottom,h:innerHeight,d:d.bottom};});
ok(deck.bottom<deck.h*0.72,'orders card sits inside the right column '+JSON.stringify(deck));
const st0=await E(()=>__dbg.ord.state());ok(st0.ids.length===3&&new Set(st0.ids.map(i=>({win:'b',winb:'b',fast:'b',mate:'b',hard:'b',team:'b',two:'b'})[i]||i)).size===3&&!!st0.wid,'three daily orders and one weekly '+JSON.stringify([st0.ids,st0.wid]));
await p.click('#mdord');await s(1200);
ok(await E(()=>document.getElementById('mord').classList.contains('on')),'card opens the Field Orders screen');
const L=await E(()=>({cards:document.querySelectorAll('#orlist .orc').length,wk:document.querySelectorAll('#orlist .orc.wk').length,h:document.querySelector('#orbrief h3')?.textContent,cd:document.querySelector('#orsum [data-ordcd]')?.textContent}));
ok(L.cards===4&&L.wk===1&&L.h&&/^\d\d:\d\d:\d\d$/.test(L.cd),'screen lists 3 daily + 1 weekly with a reset countdown '+JSON.stringify(L));
const cd1=L.cd;await s(2100);ok(await E(()=>document.querySelector('#orsum [data-ordcd]').textContent)!==cd1,'countdown ticks');
const fit=await E(()=>{const f=document.querySelector('#mord .pfoot').getBoundingClientRect(),br=document.getElementById('orbrief'),l=document.getElementById('orlist');return {ok:br.getBoundingClientRect().bottom<=f.top+4&&br.scrollHeight<=br.clientHeight+2&&l.scrollHeight<=l.clientHeight+2,b:[br.scrollHeight,br.clientHeight],l:[l.scrollHeight,l.clientHeight]};});
ok(fit.ok,'orders screen fits without scrolling '+JSON.stringify(fit));
await p.screenshot({path:'/workspace/shots17/v23-orders.png'});
// fixed orders for the rest of the test
await E(()=>{__dbg.ord.set({ids:['win','caps','rushp'],prog:{},done:{},rr:false,sweep:false,wid:'wwins',wprog:0,wdone:false});__dbg.ord.sel(1);});await s(300);
ok(await E(()=>document.querySelector('#orbrief h3').textContent)==='Attrition','selecting an order shows its brief');
await p.click('#orrr');await s(400);let st=await E(()=>__dbg.ord.state());
ok(st.rr&&st.ids[1]!=='caps'&&['queen','promo','castle','long'].includes(st.ids[1])&&st.ids[0]==='win','reassign swaps the order for another of the same type '+st.ids.join());
ok(await E(()=>document.getElementById('orrr').disabled),'only one reassignment per day');
await E(()=>{__dbg.ord.set({ids:['win','caps','rushp']});__dbg.ord.sel(0);});
const xp0=await E(()=>JSON.parse(localStorage.getItem('usir.prog')||'{"xp":0}').xp||0);
// win a match by checkmate
await E(()=>{__dbg.menuHide();__dbg.newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',1,'us','ir');});await wf(()=>!__dbg.state().busy);await s(600);
await E(()=>__dbg.tryMove('a1','a8'));await wf(()=>document.querySelector('#endord'),null,60000).catch(()=>{});await s(1500);
let last=await E(()=>__dbg.ord.last());ok(last&&last.ev.type==='match'&&last.ev.result==='win'&&last.ev.mate&&last.out.some(o=>o.id==='win'),'a won match completes "Win a match" '+JSON.stringify(last&&last.ev));
ok(/ORDER COMPLETE/.test(await E(()=>document.getElementById('endord')?.textContent||''))&&/\+120 XP/.test(await E(()=>document.getElementById('endord').textContent)),'end card shows the completed order and its XP');
const xp1=await E(()=>JSON.parse(localStorage.getItem('usir.prog')||'{"xp":0}').xp||0);ok(xp1-xp0>=120,'order XP paid into commander XP '+(xp1-xp0));
ok(await E(()=>__dbg.ord.state().wprog)===1,'the win also counts for the weekly operation');
await p.screenshot({path:'/workspace/shots17/v23-endcard.png'});
// feat + training orders, then the daily sweep
let out=await E(()=>__dbg.ord.event({type:'match',result:'loss',side:'w',team:false,moves:40,caps:12,queen:false,promos:0,castled:false,mate:false,diff:2,mode:'ai'}));
ok(out.length===1&&out[0].id==='caps','captures accumulate across matches, even in a loss');
out=await E(()=>__dbg.ord.event({type:'rush',score:9,solved:15}));
ok(out.length===2&&out[1].kind==='sweep'&&out[1].streak===1&&out[1].xp===250,'third order completes and pays the daily sweep bonus '+JSON.stringify(out));
ok(await E(()=>__dbg.ord.event({type:'rush',score:9,solved:15}).length)===0,'finished orders do not pay twice');
await E(()=>__dbg.ord.set({done:{},prog:{},sweep:false}));
// weekly completes
await E(()=>__dbg.ord.set({wprog:6}));out=await E(()=>__dbg.ord.event({type:'match',result:'win',side:'w',team:false,moves:20,caps:1,mate:false,diff:2,mode:'ai'}));
ok(out.some(o=>o.kind==='weekly'&&o.xp===900),'seventh win completes the weekly operation');
// streaks over day boundaries
let r=await E(()=>{const k=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,y=new Date();y.setDate(y.getDate()-1);const t=new Date(y);t.setDate(t.getDate()-1);
 __dbg.ord.set({day:k(t),lastSweep:k(y),streak:4,best:4});const a=__dbg.ord.state();
 __dbg.ord.set({day:k(t),lastSweep:k(t),streak:4});const b=__dbg.ord.state();return {a:[a.day===k(new Date()),a.streak,Object.keys(a.done).length],b:b.streak};});
ok(r.a[0]&&r.a[1]===4&&r.a[2]===0&&r.b===0,'new day issues fresh orders, keeps a streak from yesterday, drops a broken one '+JSON.stringify(r));
// back on the menu the card reflects progress
await E(()=>{__dbg.ord.set({ids:['win','caps','rushp'],done:{win:true},prog:{win:1,caps:5}});});
await E(()=>__dbg.menuShow&&__dbg.menuShow());await E(()=>__dbg.menuDeck());await s(300);c=await E(()=>__dbg.ord.card());
const rows=await E(()=>[...document.querySelectorAll('#mdord .mdor em')].map(e=>e.textContent));
ok(c.badge==='1 / 3'&&rows[0]==='DONE'&&rows[1]==='5 / 12','menu card shows progress '+JSON.stringify([c,rows]));
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(`${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
