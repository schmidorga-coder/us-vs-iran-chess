// 10.32: pause menu + field manual, guided tutorial (pips, start square, skip, play), first-run setup (licence details, GPU recommendation).
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const go=async(first)=>{const ctx=await b.newContext({viewport:{width:1280,height:720}});if(!first)await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const P=await ctx.newPage();P.setDefaultTimeout(60000);P.on('pageerror',e=>errs.push(e.message));await P.goto('file://'+process.cwd()+'/game.html'+(first?'#fr':'#menu'),{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(2000);return P;};
let P=await go(true);let E=(f,a)=>P.evaluate(f,a),s=ms=>P.waitForTimeout(ms);
ok(await E(()=>!!document.querySelector('#r3o.fr32 details.fr32l summary')&&!document.querySelector('#r3o details.fr32l').open),'first run: licence collapsed in details');
ok(await E(()=>/Recommended for your graphics/.test(document.querySelector('#r3o').textContent)),'first run: GPU-based recommendation');
ok(await E(()=>/Learn the basics/.test(document.querySelector('#r3o .fr32s')?.textContent||'')),'first run: step header');
await E(()=>document.querySelector('[data-k=tut]').click());await s(800);
ok(await E(()=>document.querySelectorAll('#r3o .tp32 > *').length===6),'tutorial: six progress pips');
ok(await E(()=>!!document.querySelector('#r3o [data-sq=e2].go')),'tutorial: start square glows');
ok(await E(()=>!!document.querySelector('#r3o [data-k=skip]')&&!document.querySelector('#r3o [data-k=back]')),'tutorial: skip present, no back');
await E(()=>document.querySelector('[data-sq=e2]').click());await E(()=>document.querySelector('[data-sq=e4]').click());await s(300);
ok(await E(()=>!document.querySelector('#r3o [data-k=next]').disabled&&!!document.querySelector('#r3o .r3m.ok')),'tutorial: move unlocks Next');
for(let i=0;i<5;i++){await E(()=>{const x=document.querySelector('[data-k=next]');x.disabled=false;x.click();});await s(400);}
ok(await E(()=>!!document.querySelector('#r3o [data-k=play]')&&document.querySelectorAll('#r3o .tf32 kbd').length>=6),'tutorial: final card with keys and Play first battle');
await E(()=>document.querySelector('#r3o [data-k=play]').click());await s(800);
ok(await E(()=>localStorage.getItem('usir.tutDone')==='1'),'tutorial: play marks tutorial done');
await P.context().close();P=await go(false);E=(f,a)=>P.evaluate(f,a);s=ms=>P.waitForTimeout(ms);
await E(()=>__dbg.newGame('w',null,1));await s(4000);await P.keyboard.press('Escape');await s(800);
ok(await E(()=>!!document.querySelector('#keys.live .kp32')&&/US/.test(document.querySelector('#kinfo').textContent)),'pause: menu open with match info');
ok(await E(()=>document.activeElement?.id==='kclose'&&document.querySelectorAll('#keys .kg kbd').length>=16),'pause: Resume focused, 16 keys');
await E(()=>document.getElementById('kall').click());await s(600);
ok(await E(()=>!!document.querySelector('#keysov.on, #keysov.live, #keysov[open]')||getComputedStyle(document.getElementById('keysov')).display!=='none'),'pause: All shortcuts opens #keysov');
ok(errs.length===0,'no errors '+errs.slice(0,3).join(' | '));await b.close();
