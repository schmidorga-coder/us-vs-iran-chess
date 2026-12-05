// 0.36 World War globe campaign: chooser, 3D globe, region pick, briefing, launch, battle result, capture.
import {chromium} from 'playwright';
import * as W from './src/world.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
// pure logic
{const w=W.newWorld('ir',3);ok(W.mine(w).length===1&&W.targets(w).length>=2,'new world: one home region, bordering targets');
 const all=new Set();const q=['r0'];while(q.length){const x=q.pop();if(all.has(x))continue;all.add(x);q.push(...W.ADJ[x]);}ok(all.size===W.REGIONS.length,'every region is reachable on the globe graph');
 const t=W.targets(w)[0],op=W.launch(w,t);ok(op&&/w KQkq/.test(op.fen)&&op.foe!=='ir','launch builds a white-to-move battle vs the holder');
 W.resolve(w,'win');ok(w.own[t]==='ir'&&w.won.length===1,'win captures the region');ok(W.launch(w,'r0')===null||W.targets(w).includes('r0'),'cannot launch at an unreachable region');
 const u=W.REGIONS.find(r=>r.terr==='urban'&&r.home!=='ir');ok(W.operation(w,u.id).specials.g1?.k==='sniper','urban terrain grants a sniper');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>localStorage.removeItem('usir.world.auto'));await sleep(800);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));ok(await E(()=>document.querySelectorAll('.gwnat').length)>=7,'nation chooser lists every faction');
await p.click('.gwnat[data-n="us"]');await wf(()=>document.querySelector('#gwglobe canvas'));await sleep(2500);
ok(await E(()=>window.__skipR===true),'main renderer paused under the globe');
ok(await E(()=>__dbg.world().state.player==='us'),'campaign state created');
// click a target via the globe: project its screen position and click it
// the M32 story intro opens over the globe at campaign start; dismiss it like a player would
while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
const tgt=await E(()=>document.querySelector('.gwrow').dataset.id);
await E(id=>__dbg.world().globe.focus(id),tgt);await sleep(3500);
const pt=await E(id=>{const s=__dbg.world().globe.screen(id),c=document.querySelector('#gwglobe canvas').getBoundingClientRect();return{x:c.left+s.x,y:c.top+s.y+12,front:s.front};},tgt);
await p.mouse.click(pt.x,pt.y);await sleep(800);
ok(await E(()=>!!document.querySelector('#gwgo')),'clicking a region on the 3D globe opens its operation briefing');
await p.screenshot({path:'/workspace/m28-globe.jpg',quality:88});
await p.click('#gwgo');await wf(()=>window.__ready&&!document.querySelector('#world.on'));await wf(()=>!__dbg.state().busy);await sleep(1500);
ok(await E(()=>window.__skipR===false),'battle restores the main renderer');
await E(()=>__dbg.end('TEST','VICTORY'));await sleep(1500);
ok(await E(()=>document.querySelector('#endnext').textContent==='RETURN TO WORLD WAR'),'end screen offers Return to World War');
await p.click('#endnext');await wf(()=>document.querySelector('#world.on'));await sleep(1500);
ok(await E(t=>__dbg.world().state.own[t]==='us',tgt),'won region turns to your colour on the globe');
ok(await E(()=>__dbg.world().state.won.length===1&&!!localStorage.getItem('usir.world.auto')),'campaign autosaves');
while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
await p.click('#gwexit');await sleep(600);ok(await E(()=>!document.querySelector('#world.on')&&(!document.querySelector('#gwglobe canvas')||!!(window.__gwGlobe&&__gwGlobe()&&__gwGlobe().paused))),'exit releases the globe (disposed, or kept paused with its render loop stopped since 10.41)');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
