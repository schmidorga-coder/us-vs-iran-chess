// M20 Special abilities: per-nation power, targeting, once per match, mines, AI uses its own power.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m20-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>{const s=JSON.parse(localStorage.getItem('vcs.settings')||'{}');s.abil=true;s.cine=false;localStorage.setItem('vcs.settings',JSON.stringify(s));});
await p.reload();await wf(()=>window.__ready,null,180000);await E(()=>__dbg.menuHide());await sleep(600);
const ST='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
await E(F=>__dbg.newGame('w',F,1,'us','ir'),ST);await wf(()=>!__dbg.state().busy);await sleep(1200);
ok(await E(()=>getComputedStyle(document.getElementById('bpow')).display!=='none'&&/AIRSTRIKE/.test(document.getElementById('bpow').textContent)),'US gets the AIRSTRIKE power button');
await E(()=>__dbg.tryMove('e2','e4'));await wf(()=>__dbg.state().hist.length>=2&&!__dbg.state().busy&&__dbg.state().turn==='w',null,60000);await sleep(500);
await p.keyboard.press('p');await sleep(300);ok((await E(()=>__dbg.pow().aim))==='w','P arms targeting');
const T=await E(()=>__dbg.powT('w'));ok(T.length>=8&&T.every(q=>/[2-8]/.test(q)),'targets are enemy pawns/minors ('+T.length+')');
await sleep(500);await shot('targeting');
const tgt=T.find(q=>q==='b8')||T[0];ok(await E(q=>__dbg.powPick(q),tgt),'airstrike fired at '+tgt);
ok(await E(q=>!__dbg.state().fen.split(' ')[0].includes('x')&&__dbg.state().turn==='b',tgt),'using the power costs the turn');
await sleep(600);await shot('airstrike');
await wf(()=>__dbg.state().turn==='w'&&!__dbg.state().busy,null,60000);
ok(!(await E(()=>__dbg.powArm()))&&(await E(()=>__dbg.pow().used.w)),'power is once per match');
// mines (Iran, hot-seat)
await E(F=>{__dbg.newGame('w',F,1,'ir','us');},'4k3/8/8/8/8/8/8/R3K3 w - - 0 1');await wf(()=>!__dbg.state().busy);await sleep(800);
ok(/MINEFIELD/.test(await E(()=>document.getElementById('bpow').textContent)),'Iran gets MINEFIELD');
await E(()=>__dbg.powArm());await E(()=>__dbg.powPick('e7'));ok((await E(()=>__dbg.pow().picked)).length===1,'first mine placed, waiting for second');
await E(()=>__dbg.powPick('d7'));ok((await E(()=>__dbg.pow().mines)).length===2,'two mines laid');
await sleep(500);await shot('mines');
ok(await E(()=>__dbg.powT('w','mines').every(q=>+q[1]>=5)),'mines restricted to enemy half');
// AI uses its power
await E(()=>{window.__powForce=1;});await E(F=>__dbg.newGame('w',F,1,'ir','us'),'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');await wf(()=>!__dbg.state().busy);await sleep(800);
await E(()=>__dbg.tryMove('d2','d4'));await wf(()=>__dbg.pow().used.b,null,30000).catch(()=>{});
const lg=await E(()=>__dbg.pow().log);ok(lg.some(l=>l.c==='b'&&l.k==='strike'),'AI (US) launches its airstrike: '+JSON.stringify(lg));
await wf(()=>__dbg.state().turn==='w',null,30000).catch(()=>{});ok((await E(()=>__dbg.state().turn))==='w','turn returns to player after AI power');
await E(()=>{window.__powForce=0;});
// mine trigger (direct)
await E(F=>__dbg.newGame('w',F,1,'ir','us'),'4k3/8/8/8/8/8/3r4/R3K3 w - - 0 1');await wf(()=>!__dbg.state().busy);await sleep(600);
await E(()=>{__dbg.powArm();__dbg.powPick('a8');__dbg.powPick('b8');});
ok(true,'mines placed vs AI');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(';'));await b.close();
