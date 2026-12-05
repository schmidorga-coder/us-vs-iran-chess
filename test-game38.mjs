// 0.38 veteran pieces: XP tracking through the battle, ranks, perks as specials, chevrons on the 3D pieces, roster tab.
import {chromium} from 'playwright';
import * as W from './src/world.mjs';
import {WarChess} from './src/warchess.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{const w=W.newWorld('us',5);const V=W.roster(w);ok(Object.keys(V).length===16&&new Set(Object.values(V).map(v=>v.name)).size===16,'16 named pieces in the roster');
 const segs=[{start:'',hv:[{from:'e2',to:'e4',color:'w',flags:'b'},{from:'d7',to:'d5',color:'b',flags:'b'},{from:'e4',to:'d5',color:'w',captured:'p',flags:'c'},{from:'d8',to:'d5',color:'b',captured:'p',flags:'c'},{from:'b1',to:'c3',color:'w',flags:'n'},{from:'d5',to:'a2',color:'b',captured:'p',flags:'c'},{from:'a1',to:'a2',color:'w',captured:'q',flags:'c'}]}];
 const T=W.trackXP(segs);ok(T.kills.e2===1&&!T.alive.e2,'the e-pawn scored a capture and fell');ok(T.kills.a1===1&&T.alive.a1&&!T.alive.a2,'rook avenged the a-pawn');
 W.award(w,segs,'win');ok(V.a1.xp===4&&W.rankOf(V.a1.xp)===1&&w.promos.some(p=>p.sq==='a1'),'rook promoted to Veteran (2 capture + 1 survive + 1 win)');ok(V.e2.fallen===1&&V.e2.xp===2,'fallen pieces keep their capture XP');
 V.g1.xp=8;V.c1.xp=12;V.d2.xp=7;const sp=W.vetSpecials(w,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
 ok(sp.g1.k==='drone'&&sp.c1.k==='sniper'&&sp.d2.k==='fort'&&sp.a1.k==='vet','elite perks: drone knight, sniper bishop, fortified pawn');
 const g=new WarChess('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',{d2:{k:'fort',ttl:1,vet:2}});g.move('d4');ok(g.sp.d4?.k==='vet'&&g.sp.d4.vet===2,'rank badge survives when the fortress expires');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>localStorage.removeItem('usir.world.auto'));await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await p.click('.gwnat[data-n="us"]');await sleep(2000);
while(await p.locator('#gwstory.on').count()){if(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext');else await p.click('.gwsopt >> nth=0');await sleep(250);}
await E(()=>{const w=__dbg.world().state,V=__dbg.world().vets();V.g1.xp=9;V.b1.xp=4;V.e1.xp=13;V.d1.xp=21;V.e2.xp=1;V.c1.xp=7;__dbg.world().save();});
await p.click('.gwtabs [data-t="vets"]');ok(await E(()=>document.querySelectorAll('.gwvet').length===16&&!!document.querySelector('.gwvet.r4')),'Veterans tab lists the roster with ranks');
await E(()=>__dbg.world().pick('r1'));await sleep(400);await p.click('#gwgo');await wf(()=>window.__ready&&!document.querySelector('#world.on'));await wf(()=>!__dbg.state().busy);await sleep(2500);
const tags=await E(()=>__dbg.vetTags());ok(tags.length>=5&&tags.includes(4),'veteran chevrons float over the 3D pieces ('+tags.join(',')+')');
ok(await E(()=>__dbg.segs().length===1),'battle history exposed for XP');
await E(()=>__dbg.end('TEST','VICTORY'));await sleep(1200);await p.click('#endnext');await wf(()=>document.querySelector('#world.on'));await sleep(800);
ok(await E(()=>__dbg.world().vets().a2.xp===2&&__dbg.world().vets().a2.battles===1),'victory awards survival + win XP');
ok(await E(()=>document.querySelector('.gwtabs .on')?.dataset.t==='vets'),'promotions open the Veterans tab');
await p.waitForTimeout(1500);await p.screenshot({path:'/workspace/m30-veterans.jpg',quality:88});
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
