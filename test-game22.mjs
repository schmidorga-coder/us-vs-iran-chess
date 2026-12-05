// M15 Coach mode: end card -> Coach review runs Stockfish over the game, accuracy, key moments, voiced debrief.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});const E=(f,a)=>p.evaluate(f,a);
const shot=n=>p.screenshot({path:`/tmp/m15-${n}.png`});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await p.waitForTimeout(1200);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(400);await p.click('.mpc[data-m="hot"]');await p.waitForTimeout(300);await p.click('#mpgo');
await wf(()=>__dbg.state().mode==='duel'&&!__dbg.state().busy,null,90000);await p.waitForTimeout(1500);
for(const [f,t] of [['e2','e4'],['e7','e5'],['f1','c4'],['b8','c6'],['d1','h5'],['g8','f6'],['h5','f7']]){await wf(()=>!__dbg.state().busy,null,60000);ok(await E(([f,t])=>__dbg.tryMove(f,t),[f,t]),'move '+f+t);}
await wf(()=>document.getElementById('endcard').classList.contains('live'),null,120000);
ok(await E(()=>getComputedStyle(document.getElementById('endcoach')).display!=='none'),'end card offers COACH REVIEW');
await p.click('#endcoach');await wf(()=>document.getElementById('coach').classList.contains('live'));await p.waitForTimeout(800);await shot('analysing');
await wf(()=>window.__coach,null,180000);await p.waitForTimeout(800);
const R=await E(()=>window.__coach);
ok(R.moves.length===7,'every move reviewed');
ok(R.moves[5].kind==='blunder'&&R.moves[5].san==='Nf6','Nf6?? flagged as blunder ('+R.moves[5].kind+')');
ok(R.moves[6].kind==='best','Qxf7# rated best');ok(R.acc.w>R.acc.b,`white accuracy ${R.acc.w} > black ${R.acc.b}`);
ok(R.key.some(k=>k.san==='Nf6'),'Nf6 is a key moment');
ok(await E(()=>/ACCURACY/.test(document.getElementById('coh').textContent)&&document.querySelectorAll('.cokey li').length>0&&!!document.querySelector('.cogr path')),'accuracy, graph and key moments shown');
await p.click('.cokey li');await p.waitForTimeout(400);ok(/Best was/.test(await E(()=>document.getElementById('cosay').textContent)),'clicking a moment shows the commander line + best move');
await shot('review');
await p.click('#coclose');await p.waitForTimeout(400);ok(await E(()=>document.getElementById('endcard').classList.contains('live')&&!document.getElementById('coach').classList.contains('live')),'Back returns to the end card');
await p.click('#endcoach');await wf(()=>/ACCURACY/.test(document.getElementById('coh').textContent),null,5000).then(()=>ok(true,'reopening uses the cached review'),()=>ok(false,'cached review'));
ok(errs.length===0,'no page errors '+errs.join(' | '));await b.close();
