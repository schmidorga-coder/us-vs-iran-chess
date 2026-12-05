// 7.4 · Four Fronts in the browser: setup, human move by clicking, AI seats in turn order, elimination, full AI match to a winner, 2v2, German.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const errs=[];
await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const P=await ctx.newPage();P.setDefaultTimeout(120000);P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(1500);
const s=ms=>P.waitForTimeout(ms),st=()=>P.evaluate(()=>{const S=__ff.state();return S&&{turn:S.turn,ply:S.ply,alive:S.alive,over:S.over,winner:S.winner,score:S.score,out:S.out,mode:S.mode};});
await P.evaluate(i=>window.__m4r&&__m4r(i),'mfronts');await s(300);await P.click('#mfronts');await s(600);
ok(await P.evaluate(()=>!!document.querySelector('#fronts.on #ffseat3')),'Four Fronts setup opens');
await P.evaluate(()=>__ff.setSpeed(150));
await P.click('#fronts [data-a="start"]');await s(300);
ok((await st()).turn===0&&await P.evaluate(()=>document.querySelectorAll('#ffb i:not(.x)').length)===160,'cross board with 160 squares, Red to move');
// human Red: click pawn (7,1) then (7,3)
const cell=(x,y)=>`#ffb [data-i="${y*14+x}"]`;
await P.click(cell(7,1));await s(150);ok(await P.evaluate(()=>document.querySelectorAll('#ffb i.t').length)===2,'clicking a pawn shows its two moves');
await P.click(cell(7,3));await s(100);
const seen=[];for(let k=0;k<30&&seen.length<4;k++){const t=(await st()).turn;if(seen.at(-1)!==t)seen.push(t);await s(60);}
ok(seen.join('')==='1230'||seen.join('').startsWith('123'),'AI seats move in clockwise order: '+seen.join(','));
await P.screenshot({path:'/workspace/a74-ffa.jpg',quality:80});
// all-AI FFA to the end
await P.evaluate(()=>{__ff.setSpeed(1);__ff.start('ffa',['ai','ai','ai','ai']);});
await P.waitForFunction(()=>__ff.state().over,null,{timeout:300000});const f=await st();
ok(f.over&&f.winner&&(f.winner.why==='last'||f.winner.why==='cap'),'AI free-for-all reaches a result: '+JSON.stringify(f.winner)+' out '+f.out.length);
ok(f.out.every(o=>!f.alive[o.seat]),'every eliminated seat is marked out');
ok(await P.evaluate(()=>document.querySelectorAll('#fronts .seat.out').length)===f.out.length&&await P.evaluate(()=>!!document.querySelector('#ffwin')),'seat panel greys out eliminated seats and shows the winner');
await P.screenshot({path:'/workspace/a74-end.jpg',quality:80});
await P.evaluate(()=>__ff.start('team',['ai','ai','ai','ai']));await P.waitForFunction(()=>__ff.state().over,null,{timeout:300000});const t=await st();
ok(t.mode==='team'&&t.winner&&(t.winner.why==='team'?t.winner.seats.every(x=>x%2===t.winner.team):true),'2v2 match ends with a winning team: '+JSON.stringify(t.winner));
await P.screenshot({path:'/workspace/a74-team.jpg',quality:80});
await P.evaluate(()=>__m4.opt('lang','de'));await s(300);await P.click('#fronts [data-a="again"]');await P.evaluate(()=>__ff.setSpeed(100000));await s(600);
const de=await P.evaluate(()=>document.querySelector('#fronts').textContent);ok(/Vier Fronten/.test(de)&&/Neues Match/.test(de)&&/Rot · Süd/.test(de),'German: '+de.slice(0,90));
await P.screenshot({path:'/workspace/a74-de.jpg',quality:80});
await P.click('#fronts [data-a="close"]');await s(500);ok(await P.evaluate(()=>!document.querySelector('#fronts.on')),'Back closes the overlay');
ok(errs.length===0,'no console errors '+JSON.stringify(errs.slice(0,3)));
await b.close();
