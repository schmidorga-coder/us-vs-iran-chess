// 10.29 · verifies the 10.28 flow fixes: Enter on end card, operation status tag, cutscene hides loading tip, objective a11y + reduced motion, World story click.
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const SH=process.env.SHOTS;const shot=async(P,n)=>{if(SH)await P.screenshot({path:`${SH}/${n}.png`});};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(o={})=>{const ctx=await b.newContext({viewport:{width:1280,height:720},...o});await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});const P=await ctx.newPage();P.setDefaultTimeout(120000);await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(1500);return P;};
const P=await mk();const s=ms=>P.waitForTimeout(ms),E=f=>P.evaluate(f),wf=(f,t=240000)=>P.waitForFunction(f,null,{timeout:t,polling:200});
const skip=()=>E(()=>{const b=[...document.querySelectorAll('button')].find(b=>/SKIP SCENE/i.test(b.textContent)&&b.offsetParent);b&&b.click();return !!b;});
await E(()=>__dbg.menu());await s(600);await E(()=>document.getElementById('mcamp').click());await s(1200);await E(()=>document.getElementById('cpgo').click());
// sample: when the cutscene starts, the loading tip must be hidden
await wf(()=>document.body.classList.contains('incut'));await s(150);
const tipOp=await E(()=>{const t=document.getElementById('lstip');return t?getComputedStyle(t).opacity:'none';});
ok(tipOp==='0'||tipOp==='none','loading field note hidden during cutscene (opacity '+tipOp+')');await shot(P,'cutintro');
for(let i=0;i<6;i++){await skip();await s(1500);}await wf(()=>!document.body.classList.contains('incut'));await s(1500);
ok(await E(()=>/FIRST LIGHT · 1 \/ 15/.test(document.getElementById('stxt')?.textContent||'')),'status tag shows the operation: '+await E(()=>document.getElementById('stxt')?.textContent));
ok(await E(()=>{const o=document.getElementById('opobj');return o&&o.getAttribute('role')==='status'&&o.getAttribute('aria-live')==='polite'&&o.classList.contains('on');}),'objective panel visible with role=status aria-live=polite');
await shot(P,'battle');
await E(()=>__dbg.endWin());await s(3000);for(let i=0;i<6;i++){await skip();await s(1500);}
await wf(()=>+getComputedStyle(document.getElementById('endcard')).opacity>.9&&document.querySelector('#endcard .p28p'));await s(800);await shot(P,'endcard');
await E(()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());await P.keyboard.press('Enter');
await wf(()=>/SAND GLASS/.test((document.getElementById('lsstage')?.textContent||'')+(document.getElementById('stxt')?.textContent||'')),60000).catch(()=>{});
ok(await E(()=>/SAND GLASS/.test((document.getElementById('lsstage')?.textContent||'')+(document.getElementById('stxt')?.textContent||''))),'Enter on the end card starts the next operation');
await s(1500);await shot(P,'enter-next');
// reduced motion: OS media query and the in-game setting
await P.emulateMedia({reducedMotion:'reduce'});ok(await E(()=>getComputedStyle(document.getElementById('opobj')).transitionDuration.split(',').every(x=>parseFloat(x)===0)),'objective panel: no transition with prefers-reduced-motion');await P.emulateMedia({reducedMotion:'no-preference'});
ok(await E(()=>{document.body.classList.add('rmo');const v=getComputedStyle(document.getElementById('opobj')).transitionDuration;document.body.classList.remove('rmo');return v.split(',').every(x=>parseFloat(x)===0);}),'objective panel: no transition with the in-game reduced motion setting');
// World story box click advances
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mworld'));await E(()=>document.getElementById('mworld').click());await wf(()=>document.querySelector('#gwpick.on'));
await E(()=>localStorage.removeItem('usir.world'));await P.click('.gwnat[data-n="us"]');await wf(()=>document.querySelector('#gwstory.on'),60000).catch(()=>{});
const t0=await E(()=>document.querySelector('#gwstory.on')?document.getElementById('gwst').textContent:null);ok(!!t0,'World story box open');await shot(P,'story');
if(t0){await P.mouse.click(...await E(()=>{const r=document.querySelector('#gwstory .gwst').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}));await s(900);
ok(await E(t=>!document.querySelector('#gwstory.on')||document.getElementById('gwst').textContent!==t,t0),'clicking the story box advances it');await shot(P,'story-next');}
await b.close();
