// 1.3 Co-op Ops: armored boss rule, six ops, hot-seat seats, co-op/boss/carrier/blockade radio callouts.
import {chromium} from 'playwright';import {WarChess} from './src/warchess.mjs';import {COOP_OPS,seatFor} from './src/coop.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{let g=new WarChess('4k3/8/8/8/3q4/8/8/3QK3 w - - 0 1',{d4:{k:'boss',hp:2},d1:{k:'fighter',n:1}});const m=g.moves();
 ok(m.includes('Q!xd4')&&m.includes('Q*!xd4')&&!m.includes('Qxd4'),'armored boss: captures become hits '+m.filter(x=>/d4/.test(x)));
 g.move('Q!xd4');ok(g.get('d4')?.type==='q'&&g.get('d1')?.type==='q'&&g.tag('d4').hp===1,'hit breaks a plate, both pieces stay');
 g.move('Kf7');ok(g.moves().includes('Qxd4'),'last plate: normal capture again');g.move('Qxd4');ok(g.get('d4')?.color==='w'&&!Object.values(g.sp).some(t=>t.k==='boss'),'boss captured');
 g.undo();g.undo();g.undo();ok(g.tag('d4').hp===2,'undo restores plates');
 g=new WarChess('4k3/8/8/8/3q4/8/8/3QK3 w - - 0 1',{d4:{k:'boss',hp:2},d1:{k:'fighter',n:1}});g.move('Q*!xd4');ok(g.tag('d1').n===0&&g.tag('d4').hp===1,'air hit spends the strike');
 g=new WarChess('4k3/8/8/8/8/8/3q4/3QK3 w - - 0 1',{d2:{k:'boss',hp:2}});ok(!g.moves().some(x=>/d2/.test(x)),'a hit cannot be used to stay in check');}
ok(COOP_OPS.length===6&&COOP_OPS.filter(o=>o.boss).length===2,'six ops, two bosses');
ok(COOP_OPS.every(o=>{const g=new WarChess(o.fen,o.sp);return Object.keys(o.sp).every(s=>g.get(s))&&g.moves().length>5;}),'every op loads with tags on real pieces');
ok([0,1,2,3,4,5].map(seatFor).join('')==='001100','white moves alternate P1/P2');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));const s=ms=>p.waitForTimeout(ms);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await s(800);await p.mouse.click(5,5);await s(800);
await p.evaluate(()=>{localStorage.removeItem('vcs.coop');document.querySelector('#mcoop').click();});await s(500);
const mm=await p.evaluate(()=>[...document.querySelectorAll('.coopop')].map(b=>b.disabled));ok(mm.length===6&&!mm[0]&&mm[1],'co-op menu: six ops, later ones locked');
await p.screenshot({path:'/workspace/m40-coop-menu.jpg',quality:85});
await p.evaluate(()=>__dbg.coop(3));await p.waitForFunction(()=>__dbg.coopSt()?.id==='ironjaw',null,{timeout:60000});await s(1500);await p.waitForFunction(()=>__dbg.coopSt()?.fx?.boss===1,null,{timeout:60000}).catch(()=>{});// 10.31: boss callout timer (3.4 s) runs after the loading screen; under swiftshader it can land past a fixed 7.5 s wait
let c=await p.evaluate(()=>__dbg.coopSt());ok(c.fx.coop===1&&c.fx.boss===1,'co-op and boss callouts '+JSON.stringify(c.fx));
ok(await p.evaluate(()=>__dbg.wtags())>=3,'boss and unit markers shown');
await p.evaluate(()=>__dbg.tryMove('d1','g4'));await p.waitForFunction(()=>__dbg.wsp().sp.g4?.hp===2||__dbg.coopSt().sp.g4?.hp===2,null,{timeout:30000});
c=await p.evaluate(()=>__dbg.coopSt());ok(c.sp.g4.hp===2&&c.sp.d1.n===1,'air hit on the boss: 2 plates left, queen keeps one strike');
await p.waitForFunction(()=>/ w /.test(__dbg.wsp().fen)&&!__dbg.state().busy,null,{timeout:90000});await s(1200);
c=await p.evaluate(()=>__dbg.coopSt());ok(c.seat===1,'after P1 + AI reply it is Player 2 (seat '+c.seat+')');
const st=await p.evaluate(()=>document.body.innerText.match(/PLAYER [12] · YOUR MOVE/)?.[0]);ok(st==='PLAYER 2 · YOUR MOVE','status names the player to move: '+st);
await s(600);await p.screenshot({path:'/workspace/m40-coop-boss.jpg',quality:88});
await p.evaluate(()=>__dbg.coop(1));await p.waitForFunction(()=>__dbg.coopSt()?.id==='reef',null,{timeout:60000});await s(5000);
c=await p.evaluate(()=>__dbg.coopSt());ok(c.fx.carrier===1,'carrier callout in the carrier op '+JSON.stringify(c.fx));
await p.evaluate(()=>__dbg.tryMove('h2','h3'));await p.waitForFunction(()=>/ w /.test(__dbg.wsp().fen)&&__dbg.state().hist.length>=2&&!__dbg.state().busy,null,{timeout:90000});await s(2000);
c=await p.evaluate(()=>__dbg.coopSt());ok(c.fx.blockade>=1,'blockade callout when the a-pawn is blockaded '+JSON.stringify(c.fx));
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));await b.close();
