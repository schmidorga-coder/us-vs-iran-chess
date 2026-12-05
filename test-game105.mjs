// 10.30 · comms desk station, trophy hall, settings detail aside, extras chips, soundtrack cue card, NEXT badge placement.
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const P=await ctx.newPage();P.setDefaultTimeout(120000);await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});
const s=ms=>P.waitForTimeout(ms),E=(f,a)=>P.evaluate(f,a);
await E(()=>__dbg.menu());await s(600);
// settings aside
await E(()=>document.getElementById('mbset').click());await s(800);
await P.hover('#mset .srow[data-help]');await s(300);
const sa=await E(()=>{const a=document.getElementById('setaside');return a&&a.classList.contains('on')?a.textContent:'';});
ok(sa.length>20,'settings detail panel shows on hover');
ok(await E(()=>/GPU COST/i.test(document.getElementById('setaside').textContent)),'graphics row shows a GPU cost chip');
await E(()=>document.querySelector('#mset .mback,#mset [data-back],#mset button.back')?.click());await E(()=>__dbg.menu());await s(600);
ok(await E(()=>!document.getElementById('setaside').classList.contains('on')),'detail panel hides when settings closes');
// extras chips
await E(()=>document.getElementById('mbext').click());await s(900);
const ch=await E(()=>[...document.querySelectorAll('#xgrid .xchip')].map(c=>c.textContent));
ok(ch.length>=4,'extras status chips: '+ch.join(' | '));
ok(ch.some(t=>/\d+ \/ \d+/.test(t))&&ch.some(t=>/10 CUES/.test(t)),'achievements count and soundtrack cue chips');
// soundtrack cue
await E(()=>__dbg.menu());await s(400);await E(()=>document.querySelector('#xgrid .mpc[data-x=msnd]')?.click()||document.getElementById('msnd')?.click());await s(900);
ok(await E(()=>!!document.getElementById('sndcue')),'soundtrack cue card present');
const bt=await E(()=>!!document.querySelector('#sndb button'));
if(bt){await P.hover('#sndb button');await s(300);}
ok(await E(()=>(document.getElementById('sndcue')?.textContent||'').length>20),'cue card describes the state');
// NEXT badge
await E(()=>__dbg.menu());await s(400);await E(()=>document.getElementById('mbprog').click());await s(1200);
const nx=await E(()=>{const n=document.querySelector('.nx29');if(!n)return null;const r=n.getBoundingClientRect(),row=n.closest('.cpo');const lv=[...row.querySelectorAll('*')].filter(e=>/LEVEL/i.test(e.textContent)&&!e.children.length).map(e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect();});return {op:getComputedStyle(row).opacity,clear:lv.every(l=>l.left>=r.right||l.right<=r.left)};});
ok(nx&&nx.clear,'NEXT badge does not overlap the level label');ok(nx&&nx.op==='1','NEXT row is not dimmed');
// HQ comms + trophies
await E(()=>__dbg.menu());await s(400);await E(()=>document.getElementById('mhq').click());await P.waitForFunction(()=>window.__dbg?.hq?.state?.(),null,{timeout:120000}).catch(()=>{});await s(3000);
ok(await E(()=>[...document.querySelectorAll('*')].some(e=>!e.children.length&&/COMMS DESK/i.test(e.textContent))||JSON.stringify(__dbg.hq.state()).includes('comms')),'Comms Desk station registered');
await E(()=>__dbg.hq.use('comms'));await s(800);
ok(await E(()=>{const p=document.getElementById('hqpanel');return p&&getComputedStyle(p).display!=='none'&&/COMMS DESK/i.test(p.textContent);}),'comms desk panel opens');
ok(await E(()=>{const q=document.getElementById('hqplaque');return !q||getComputedStyle(q).display==='none';}),'HQ plaque hidden while panel is open');
await b.close();
