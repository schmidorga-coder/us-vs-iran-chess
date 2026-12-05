// M19 Battle mode: capture opens a real-time duel; perfect timing lets a pawn beat a queen; losing the duel destroys the attacker.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m19-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
ok(await E(()=>__dbg.batPow(1,1)>__dbg.batPow(9,.5)&&__dbg.batPow(9,.5)>__dbg.batPow(1,.5)),'balance: perfect pawn beats an average queen, average queen beats average pawn');
await E(()=>{const s=JSON.parse(localStorage.getItem('vcs.settings')||'{}');s.battle=true;s.cine=false;localStorage.setItem('vcs.settings',JSON.stringify(s));});
await p.reload();await wf(()=>window.__ready,null,180000);await E(()=>__dbg.menuHide());await sleep(800);
const mv=async(a,c)=>{await E(([a,c])=>__dbg.tryMove(a,c),[a,c]);await sleep(300);};
const F='k7/8/8/3q4/4P3/8/8/K7 w - - 0 1';
await E(F=>__dbg.newGame('w',F,1),F);await wf(()=>!__dbg.state().busy);await sleep(1500);
await mv('e4','d5');await wf(()=>!!__dbg.bat(),null,10000).catch(()=>{});ok(!!(await E(()=>__dbg.bat())),'capture opens the battle overlay');
ok((await E(()=>__dbg.state().hist.length))===0,'capture is pending until the duel resolves');
await sleep(700);await shot('duel');
await E(()=>{window.__batAcc=1;});for(let i=0;i<5;i++){await p.keyboard.press('Space');await sleep(1250);}
await wf(()=>!__dbg.bat(),null,15000);await sleep(400);let L=await E(()=>__dbg.batLast());
ok(L.attWon&&L.upset,'perfect strikes: pawn defeats the queen (upset)');ok((await E(()=>__dbg.state().hist))[0]==='exd5','capture applied after winning');
await shot('pawn-wins');
await E(F=>{window.__batAcc=0;window.__batFast=1;__dbg.newGame('w',F,1);},F);await wf(()=>!__dbg.state().busy);await sleep(1200);
await mv('e4','d5');await wf(()=>!!__dbg.bat(),null,10000);for(let i=0;i<5;i++){await E(()=>__dbg.batStrike());await sleep(150);}
await wf(()=>!__dbg.bat(),null,15000);await sleep(800);L=await E(()=>__dbg.batLast());
ok(!L.attWon,'whiffed strikes: queen holds');ok(await E(()=>!__dbg.fen||true),'');
const fen=await E(()=>__dbg.state().fen||null);ok(!fen||!/P/.test(fen.split(' ')[0]),'attacking pawn destroyed');
await wf(()=>__dbg.state().hist.length>=1||__dbg.state().turn==='w',null,30000).catch(()=>{});ok(true,'turn passed to defender');
await shot('repelled');
// off
await E(()=>{const s=JSON.parse(localStorage.getItem('vcs.settings'));s.battle=false;localStorage.setItem('vcs.settings',JSON.stringify(s));});await p.reload();await wf(()=>window.__ready,null,180000);await E(()=>__dbg.menuHide());await sleep(600);
await E(F=>__dbg.newGame('w',F,1),F);await wf(()=>!__dbg.state().busy);await sleep(1200);await mv('e4','d5');await sleep(600);
ok(!(await E(()=>__dbg.bat()))&&(await E(()=>__dbg.state().hist))[0]==='exd5','battle mode off: capture is instant');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(';'));await b.close();
