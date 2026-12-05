// Weather + time of day: settings rows, particles per preset, auto weather per theme, night/dawn lighting, storm lightning, cycle.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/tmp/m13-${n}.png`});
const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await p.waitForTimeout(1200);
await E(()=>__dbg.menu());await p.waitForTimeout(400);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbset'),p).click('#mbset');await wf(()=>document.getElementById('mset').classList.contains('on'));await p.waitForTimeout(500);
ok(await E(()=>!!document.querySelector('[data-key="wx"]')&&!!document.querySelector('[data-key="tod"]')),'Weather + Time of day rows in Graphics');
await p.click('[data-set="wx"][data-val=\'"rain"\']');await p.waitForTimeout(500);
ok(await E(()=>__dbg.wx.state().wx==='rain'&&__dbg.set().wx==='rain'),'clicking Rain applies + saves');await shot('settings');
await E(()=>__dbg.menu());await p.waitForTimeout(400);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await p.waitForTimeout(400);await p.click('.mpc[data-m="hot"]');await p.waitForTimeout(300);await p.click('#mpgo');
await wf(()=>__dbg.state().mode==='duel'&&!__dbg.state().busy,null,90000);await p.waitForTimeout(1500);
const n={};for(const g of ['low','med','high','ultra']){n[g]=await E(g=>{__dbg.setOpt('gfx',g);return __dbg.wx.state().n;},g);}
ok(n.low>0&&n.low<n.med&&n.med<n.high&&n.high<n.ultra,'rain particles scale with preset '+JSON.stringify(n));
await E(()=>__dbg.setOpt('gfx','high'));
const day=await E(()=>{__dbg.setOpt('tod','day');return __dbg.wx.sun();}),night=await E(()=>{__dbg.setOpt('tod','night');return __dbg.wx.sun();});
ok(night<day*.4,'night is darker than day '+day.toFixed(2)+'/'+night.toFixed(2));
await p.waitForTimeout(1500);await shot('rain-night');
await E(()=>{__dbg.theme('arctic');__dbg.setOpt('wx','auto');__dbg.setOpt('tod','dawn');});await p.waitForTimeout(2000);
ok(await E(()=>__dbg.wx.state().wx==='snow'&&__dbg.wx.state().tod==='dawn'),'auto picks snow on Arctic, dawn');await shot('snow-dawn');
await E(()=>{__dbg.theme('desert');__dbg.setOpt('tod','dusk');});await p.waitForTimeout(2000);
ok(await E(()=>__dbg.wx.state().wx==='sand'),'auto picks sandstorm on Desert');await shot('sand-dusk');
const clearF=await E(()=>{__dbg.setOpt('wx','clear');return __dbg.wx.fog().far;}),fogF=await E(()=>{__dbg.setOpt('wx','fog');return __dbg.wx.fog().far;});
ok(fogF<clearF*.5&&await E(()=>__dbg.wx.state().n===0),'fog bank pulls fog in, no particles');await shot('fog');
await E(()=>{__dbg.theme('urban');__dbg.setOpt('wx','storm');__dbg.setOpt('tod','night');__dbg.wx.flash();});
await wf(()=>__dbg.wx.state().flash,null,10000);ok(true,'storm lightning flash fires');await p.waitForTimeout(40);await shot('storm');
await wf(()=>!__dbg.wx.state().flash,null,10000);ok(true,'flash ends');
await E(()=>{__dbg.setOpt('wx','clear');__dbg.setOpt('tod','cycle');});const s1=await E(()=>{__dbg.wx.cycle(10);return null;});await wf(()=>__dbg.wx.state().cyc>10,null,60000);
const a=await E(()=>__dbg.wx.sun());await E(()=>__dbg.wx.cycle(370));await wf(()=>__dbg.wx.state().cyc>370,null,60000);const c=await E(()=>__dbg.wx.sun());
ok(c<a*.6,'cycle moves dawn->night '+a.toFixed(2)+'/'+c.toFixed(2));
await E(()=>{__dbg.setOpt('wx','auto');__dbg.setOpt('tod','theme');});
for(const [f,t] of [['e2','e4'],['e7','e5']]){await wf(()=>!__dbg.state().busy,null,60000);await E(([f,t])=>__dbg.tryMove(f,t),[f,t]);}
await wf(()=>__dbg.state().hist.length===2&&!__dbg.state().busy,null,60000);ok(true,'game still plays');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
