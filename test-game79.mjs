import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++;};
await pg.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});await pg.goto('file://'+process.cwd()+'/game.html',{timeout:420000});await pg.waitForFunction(()=>window.__ready,null,{timeout:420000});
await pg.evaluate(()=>{__m4r('mplay');document.getElementById('mplay').click()});await pg.waitForTimeout(1500);await pg.evaluate(()=>document.getElementById('begin').click());await pg.waitForTimeout(3000);
await pg.evaluate(()=>{__m4r('mstory');document.getElementById('mstory').click()});await pg.waitForTimeout(2000);
ok(await pg.evaluate(()=>getComputedStyle(document.querySelector('#story')).backgroundImage.includes('gradient')),'story card backdrop');await pg.screenshot({path:'/workspace/a5-after43-story.jpg',type:'jpeg',quality:70});
await pg.keyboard.press('Escape');await pg.waitForTimeout(1500);await pg.evaluate(()=>{__m4r('mplay');document.getElementById('mplay').click()});await pg.waitForTimeout(1500);await pg.evaluate(()=>document.getElementById('begin').click());await pg.waitForTimeout(3000);
await pg.evaluate(()=>__dbg.newGame('w','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',0));await pg.waitForTimeout(1500);
const n0=await pg.evaluate(()=>({...__ju.n}));await pg.evaluate(()=>__dbg.tryMove('e4','d5'));
let mx=0;for(let i=0;i<20;i++){await pg.waitForTimeout(150);if(i==4)await pg.screenshot({path:'/workspace/a5-after43-impact.jpg',type:'jpeg',quality:70});mx=Math.max(mx,await pg.evaluate(()=>__ju.shake));}
const n1=await pg.evaluate(()=>({...__ju.n}));console.log(n0,n1,mx);
ok((n1.emb||0)>(n0.emb||0),'impact embers spawned');ok(n1.death+n1.ring>n0.death+n0.ring,'impact/death fx ran');ok(n1.shake>n0.shake,'camera shake triggered');
await pg.evaluate(()=>document.body.classList.add('rmo'));const s0=await pg.evaluate(()=>__ju.n.shake);await pg.evaluate(()=>__dbg.newGame('w','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',0));await pg.waitForTimeout(1200);await pg.evaluate(()=>__dbg.tryMove('e4','d5'));await pg.waitForTimeout(2500);
ok(await pg.evaluate(s=>__ju.n.shake===s,s0),'reduced motion disables shake');
ok(errs.length===0,'no page errors '+errs.join('|'));console.log(f?'FAILED '+f:'ALL PASS');await b.close();process.exit(f?1:0);
