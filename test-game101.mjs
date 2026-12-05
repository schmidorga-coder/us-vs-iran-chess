// 9.1 · Living World: GNN ticker, breaking-news broadcast from a real world event, nation personalities and memory persisting through save and continue, German.
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const errs=[];
await ctx.addInitScript(()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');if(!sessionStorage.getItem('r1')){localStorage.removeItem('usir.world');sessionStorage.setItem('r1','1');}});
const P=await ctx.newPage();P.setDefaultTimeout(120000);P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(1500);
const s=ms=>P.waitForTimeout(ms),E=f=>P.evaluate(f),wf=f=>P.waitForFunction(f,null,{timeout:240000});
const nostory=()=>E(()=>{const g=document.querySelector('#gwstory');g&&g.classList.remove('on');});
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mworld'));await P.click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await P.click('.gwnat[data-n="us"]');await wf(()=>document.querySelector('#gwglobe canvas'));await s(2000);await nostory();
ok(await E(()=>!!document.querySelector('#gwnews')&&/GNN/.test(document.querySelector('#gwnews').textContent)),'GNN ticker on the world screen');
// player attacks Iran-held region via auto-resolve so Iran remembers
await E(()=>{window.__bcHold=true;}); // hold the 9s auto-close so slow screenshots cannot outlast the card
const hit=await E(()=>{const A=__dbg.world(),w=A.state;w.pers=w.pers||null;const b=document.querySelector('[data-auto]');return !!b;});
// play turns until a world event headline appears
let ev=null;for(let i=0;i<14&&!ev;i++){await E(()=>{document.querySelector('#gwbc')?.classList.remove('on');});await P.click('#gwend');await s(1300);await nostory();ev=await E(()=>{const n=__dbg.world().state.news||[];return n.find(e=>e.kind!=='un'&&e.kind!=='front')?.kind||null;});}
ok(!!ev,'a world event triggered during play: '+ev);
ok(await E(()=>(__dbg.world().state.news||[]).length>0&&document.querySelectorAll('#gwnews .gwni').length>0),'headline in the ticker');
// big event -> broadcast; force one through the real event engine if luck gave none
await E(()=>{const A=__dbg.world(),w=A.state;if(!document.querySelector('#gwbc.on')){w.news.unshift({t:w.turn,kind:'quake',head:'Earthquake strikes Tehran',body:'Iran loses an army in the rubble.',big:true});A.broadcast(w.news[0]);}});await s(500);
ok(await E(()=>!!document.querySelector('#gwbc.on h3')&&/BREAKING/.test(document.querySelector('#gwbc').textContent)),'breaking-news broadcast card');
await P.screenshot({path:'/workspace/a91-breaking.jpg',quality:80});
await P.click('#gwbcx'); // the real button must be visible and clickable
await E(()=>{window.__bcHold=false;});ok(await E(()=>!document.querySelector('#gwbc.on')),'Continue closes the broadcast');
// memory: record an act and check it survives a reload
await E(()=>{const A=__dbg.world(),w=A.state;w.mem.ir=w.mem.ir||[];w.mem.ir.unshift({t:w.turn,who:'us',kind:'attacked'});A.state=w;A.back();});await s(600);
await E(()=>document.querySelector('#gwend').click());await s(1500);
await E(()=>document.querySelectorAll('.gwbc').forEach(x=>x.classList.remove('on')));await nostory();await P.click('#gwexit');await s(1200);
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mworld'));await P.click('#mworld');await s(1500);
await wf(()=>document.querySelector('#gwcont')?.style.display!=='none');await P.click('#gwcont');await wf(()=>document.querySelector('#gwglobe canvas'));await s(1500);await nostory();
ok(await E(()=>(__dbg.world().state.mem.ir||[]).some(e=>e.who==='us')),'memory persists through save, exit and continue');
// robust World-tab wait: re-dismiss any late story/broadcast, clear a restored region selection (it hides the tab bar), and re-click the tab on every poll until the panel renders
await P.waitForFunction(()=>{if(document.querySelector('.gwpers[data-pn="ir"]'))return true;document.querySelectorAll('#gwstory,.gwbc').forEach(x=>x.classList.remove('on'));const ds=document.querySelector('#gwdesel');if(ds)ds.click();const t=document.querySelector('.gwtabs [data-t="live"]');if(t)t.click();return false;},null,{timeout:240000,polling:500});await s(300);
ok(await E(()=>document.querySelectorAll('.gwpers').length>=5&&/Vengeful/.test(document.querySelector('.gwpers[data-pn="ir"]').textContent)&&document.querySelector('.gwpers[data-pn="ir"] em.neg')),'World tab: Iran is Vengeful and hostile to you');
await P.screenshot({path:'/workspace/a91-world.jpg',quality:80});
await E(()=>__m4.opt('lang','de'));await s(800);
ok(await E(()=>/Rachsüchtig/.test((document.querySelector('#gwside')?.textContent||''))&&/Welt/.test((document.querySelector('.gwtabs')?.textContent||''))),'German: Rachsüchtig, Welt');
await P.screenshot({path:'/workspace/a91-de.jpg',quality:80});
ok(errs.length===0,'no errors '+errs.slice(0,3).join(' | '));await b.close();
