// 1.7: opening names (m51)
import {chromium} from 'playwright';import * as O from './src/openings.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
ok(O.name(['e4','e5','Nf3','Nc6','Bb5'])==='Ruy Lopez'&&O.name(['e4','c5','Nf3','d6','d4','cxd4','Nxd4','Nf6','Nc3','a6','Be2'])==='Sicilian: Najdorf'&&O.name(['h4'])===null,'book lookup (longest prefix)');
ok(O.name(['d4','d5','c4+'])==="Queen's Gambit",'ignores check marks');
const b=await chromium.launch({args:['--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=f=>p.evaluate(f);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(500);
await E(()=>{__dbg.newGame('w',null,1);document.querySelector('#menu').classList.remove('live');document.body.classList.remove('inmenu');});await s(2000);
await E(()=>__dbg.tryMove('e2','e4'));await s(500);const t=await E(()=>document.getElementById('opn')?.textContent||'');ok(/King's Pawn/.test(t),'toast names the opening: '+t);
await s(6000);const n=await E(()=>__dbg.opening());ok(typeof n==='string'&&n.length>3,'opening tracked after reply: '+n);
await p.screenshot({path:'/workspace/m46-opening.jpg',quality:80});
ok(errs.length===0,'no page errors '+errs.join('|'));console.log(`${P}/${P+F}`);await b.close();process.exit(F?1:0);
