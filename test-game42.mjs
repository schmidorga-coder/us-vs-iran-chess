// M34 Day/night and weather: sun sweeps per turn, per-region weather, defender bonuses, battles inherit wx/tod, globe night side.
import {chromium} from 'playwright';import * as W from './src/world.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{const w=W.newWorld('us',5);const ids=W.REGIONS.map(r=>r.id);
 const t1=ids.map(i=>W.todAt(w,i));ok(t1.includes('day')&&t1.includes('night')&&(t1.includes('dawn')||t1.includes('dusk')),'day, night and twilight coexist on the globe');
 const s1=W.sunLon(w);w.turn++;ok(((W.sunLon(w)-s1+360)%360)===45,'sun moves 45° per turn');w.turn+=7;ok(W.sunLon(w)===s1,'full day every 8 turns');
 const a=JSON.stringify(W.forecast(w));ok(a===JSON.stringify(W.forecast(w)),'forecast is deterministic per turn');w.turn++;ok(a!==JSON.stringify(W.forecast(w)),'weather changes between turns');
 const kinds=new Set();for(let t=1;t<40;t++){w.turn=t;for(const i of ids)kinds.add(W.wxAt(w,i));}ok(['clear','rain','storm','snow','sand','fog'].every(k=>kinds.has(k)),'all six weather kinds occur ('+[...kinds]+')');
 const arc=W.REGIONS.filter(r=>r.terr==='desert');let snowDesert=false;for(let t=1;t<40;t++){w.turn=t;for(const r of arc)if(W.wxAt(w,r.id)==='snow')snowDesert=true;}ok(!snowDesert,'no snow in the desert');
 // defender bonus: storm raises defence odds
 const x=W.newWorld('us',9);const [A,D]=[W.REGIONS[0].id,W.ADJ[W.REGIONS[0].id][0]];x.army[A]=5;x.army[D]=3;let wins={};
 for(const k of ['clear','storm']){const orig=W.WXFX[k];let n=0;for(let t=1;t<200;t++){x.turn=t;if(W.wxAt(x,D)!==k)continue;let s=0;for(let i=0;i<50;i++)s+=W.clash(x,A,D,W.rng(t*50+i))?1:0;wins[k]=(wins[k]||[]).concat(s/50);}}
 const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;ok(avg(wins.storm)<avg(wins.clear),'storms favour defenders ('+avg(wins.clear).toFixed(2)+' vs '+avg(wins.storm).toFixed(2)+')');
 const t=W.targets(x)[0];const op=W.operation2(x,t);ok(op.wx===W.wxAt(x,t)&&op.tod===W.todAt(x,t),'operations carry the region weather and time of day');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>localStorage.removeItem('usir.world.auto'));await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await p.click('.gwnat[data-n="us"]');await sleep(1200);while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
const s0=await E(()=>__dbg.world().globe.sun);await p.click('#gwend');await sleep(2500);while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
for(let i=0;i<40;i++){const s=await E(()=>__dbg.world().globe.sun);if(Math.abs(s0[0]-s[0])+Math.abs(s0[2]-s[2])>.3)break;await sleep(500);}// sun eases over wall-clock frames; slow under load
const s1=await E(()=>__dbg.world().globe.sun);ok(Math.abs(s0[0]-s1[0])+Math.abs(s0[2]-s1[2])>.3,'globe sun moves after End Turn');
ok(await E(()=>[...document.querySelectorAll('#gwlabels span')].every(s=>s.dataset.wx&&s.dataset.tod)),'every region label shows weather and time of day');
ok(/Storm|Rain|Clear|Snow|Sandstorm|Fog/.test(await p.textContent('.gwlist')),'orders list shows the forecast');
await E(()=>{const G=__dbg.world().globe,L=[...document.querySelectorAll('#gwlabels span')];const d=L.find(x=>x.dataset.tod==='dusk')||L.find(x=>x.dataset.tod==='dawn');G.focus(d.dataset.id);});await sleep(2500);await p.screenshot({path:'/workspace/m34-daynight.jpg',quality:88});
// battle inherits weather
const t=await E(()=>{const w=__dbg.world().state;w.att=0;const W=__dbg.world();return null;});
const id=await E(()=>{const w=__dbg.world().state;const ids=Object.keys(w.army);for(const i of ids)if(w.own[i]===w.player)w.army[i]=9;return null;});
await E(()=>{const w=__dbg.world().state;const r=[...document.querySelectorAll('.gwrow')][0];r&&r.click();});await sleep(500);
const btn=p.locator('#gwgo');if(await btn.count()){await btn.click();await wf(()=>window.__ready&&!document.querySelector('#world.on'));await sleep(3000);
 const wx=await E(()=>__dbg.wov());ok(wx&&wx.wx&&wx.tod,'battle launched from world (weather override applied: '+JSON.stringify(wx)+')');}
ok(errs.length===0,'no page errors '+errs.join(' | '));await b.close();
