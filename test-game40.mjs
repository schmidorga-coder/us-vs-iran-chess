// M32 Branching voiced World War story: beats, choices with campaign effects, truces, voices, endings.
import {chromium} from 'playwright';
import * as W from './src/world.mjs';import * as S from './src/wstory.mjs';import fs from 'fs';const V=JSON.parse(fs.readFileSync('src/wstory-voice.js','utf8').replace(/^[\s\S]*?export default /,'').replace(/;\s*$/,''));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{ // pure logic
 const w=W.newWorld('us',7);ok(S.pending(w,{})?.id==='open','opening beat is pending at turn 1');
 const cr=w.cr.us;S.choose(w,'open',0);ok(S.sst(w).seen.includes('open')&&JSON.stringify(w.cr.us)!==JSON.stringify(cr)||Object.keys(S.sst(w).flags).length>0,'choice applies effects / flags');
 ok(S.choose(w,'open',1)===null,'a beat can only be chosen once');
 ok(S.pending(w,{lost:true})?.id==='loss','losing ground triggers the setback beat');
 // truce: AI never attacks the player while all rivals are under truce
 const t=W.newWorld('us',11);for(const n in W.WN)if(n!=='us')t.cr[n]=400;t.truce={};for(const n in W.WN)t.truce[n]=999;
 let hits=0;for(let i=0;i<20;i++)hits+=W.endTurn(t).filter(e=>e.foe==='us').length;ok(hits===0,'truce stops all attacks on the player over 20 turns');
 const u=W.newWorld('us',11);for(const n in W.WN)if(n!=='us')u.cr[n]=400;let h2=0;for(let i=0;i<20;i++)h2+=W.endTurn(u).filter(e=>e.foe==='us').length;ok(h2>0,'without a truce the AI does attack ('+h2+')');
 const miss=S.allLines().filter(l=>!V[l.w+'|'+l.t]);ok(miss.length===0,'every story line is voiced ('+S.allLines().length+' lines, missing '+miss.length+')');
 const e=W.newWorld('us',3);S.sst(e).flags={mercy:3};ok(S.ending(e,'victory')==='peace'&&S.ending(e,'defeat')==='fall','endings branch on choices');
 S.sst(e).flags={iron:3};ok(S.ending(e,'victory')==='iron','iron ending for ruthless play');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>localStorage.removeItem('usir.world.auto'));await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await wf(()=>document.querySelector('#gwpick.on'));
await p.click('.gwnat[data-n="fr"]');await wf(()=>document.querySelector('#gwstory.on'));
ok(/Grand Board/.test(await p.textContent('#gwst')),'opening beat narrates on campaign start');
await p.click('#gwsnext');await sleep(300);while(await p.locator('#gwsnext').isVisible())await p.click('#gwsnext'),await sleep(200);
ok(await p.locator('.gwsopt').count()===2,'two choices offered');await sleep(600);
await p.screenshot({path:'/workspace/m32-story.jpg',quality:88});
await p.click('.gwsopt >> nth=0');await sleep(400);
ok(await E(()=>__dbg.world().story().seen.includes('open')),'choice recorded in the save');
await p.click('#gwsnext');await sleep(300);ok(!(await p.locator('#gwstory.on').count()),'modal closes after the aide responds');
ok(errs.length===0,'no page errors '+errs.join(' | '));await b.close();
