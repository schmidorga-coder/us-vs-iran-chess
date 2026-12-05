import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
p.on('crash',()=>console.log('PAGE CRASH',new Date().toISOString()));b.on('disconnected',()=>console.log('BROWSER DISCONNECTED',new Date().toISOString()));p.on('close',()=>console.log('PAGE CLOSE',new Date().toISOString()));const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));
await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
await p.goto('file://'+process.cwd()+'/game.html');await p.waitForFunction(()=>window.__ready,null,{timeout:60000});
const S=()=>p.evaluate(()=>__dbg.state());const shot=n=>p.screenshot({path:`game-${n}.png`,timeout:120000});const sleep=ms=>p.waitForTimeout(ms);
const click=async sq=>{const c=await p.evaluate(s=>__dbg.scr(s),sq);await p.mouse.click(c.x,c.y);await sleep(150);};
const waitHist=(n,t=180000)=>p.waitForFunction(n=>__dbg.state().hist.length>=n&&!__dbg.state().busy,n,{timeout:t,polling:200});
await sleep(2500);await shot('01-start');console.log('engine',(await S()).engine);
// level 0 via real UI clicks
await p.click('[data-lvl="0"]');await p.click('[data-g="dc"][data-v="w"]');await p.click('#begin');await sleep(1500);
await click('e2');await click('e4');let t0=Date.now();await waitHist(2);console.log('L0 reply',(await S()).hist,Date.now()-t0,'ms');await shot('02-recruit');
// drag move d2-d4
{const a=await p.evaluate(()=>__dbg.scr('d2')),c=await p.evaluate(()=>__dbg.scr('d4'));await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move((a.x+c.x)/2,(a.y+c.y)/2,{steps:5});await p.mouse.move(c.x,c.y,{steps:5});await p.mouse.up();}
await waitHist(4);console.log('drag ok',(await S()).hist);
// deterministic player move: wait for the scene to be idle, click, confirm the move registered, retry (logged) if a click was lost
const play=async(a,b2,n)=>{for(let k=0;k<4;k++){await p.waitForFunction(()=>!__dbg.state().busy,null,{timeout:120000,polling:200});await click(a);await click(b2);try{await p.waitForFunction(n=>__dbg.state().hist.length>=n,n,{timeout:8000,polling:200});return;}catch(e){console.log('RETRY click',a+b2,'try',k+1,JSON.stringify((await S()).hist));await sleep(600);}}throw new Error('move '+a+b2+' never registered');};
for(const l of [1,2,3,4]){await p.evaluate(l=>__dbg.newGame('w',null,l),l);await sleep(1500);await play('e2','e4',1);t0=Date.now();await waitHist(2,240000);
 await play('g1','f3',3);await waitHist(4,240000);const s=await S();console.log('L'+l,s.hist.join(' '),Date.now()-t0,'ms',s.engine);}
await shot('03-general');
// capture with explosion
await p.evaluate(()=>__dbg.newGame('w','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2',2));await sleep(500);
await p.click('#bcine');await click('e4');await click('d5');await p.waitForFunction(()=>__dbg.state().hist.length>=1,null,{timeout:20000});await sleep(1800);await shot('04-capture');
await waitHist(2);await sleep(3000);await shot('05-after-capture');await p.click('#bcine');
// en passant + castling check (via moves list)
await p.evaluate(()=>__dbg.newGame('w','4k3/8/8/3pP3/8/8/8/R3K2R w KQ d6 0 1',0));await sleep(400);await click('e5');await shot('06-legal-highlights');await click('d6');await waitHist(2);console.log('ep',(await S()).hist);
await click('e1');await click('g1');await waitHist(4);console.log('castle',(await S()).hist,(await S()).fen);
// promotion
await p.evaluate(()=>__dbg.newGame('w','k7/4P3/8/8/8/8/8/4K3 w - - 0 1',0));await sleep(400);await click('e7');await click('e8');await sleep(600);await shot('07-promo-ui');
await p.click('#promo [data-p="r"]');await waitHist(2);console.log('promo',(await S()).hist,(await S()).fen);await sleep(800);await shot('08-promoted');
// undo
await p.click('#bundo');await sleep(800);console.log('undo',(await S()).hist,(await S()).fen);
// scholar's mate
await p.evaluate(()=>__dbg.newGame('w','r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',0));await sleep(400);
await click('h5');await click('f7');await p.waitForFunction(()=>__dbg.state().over,null,{timeout:30000});await sleep(2600);await shot('09-final-strike');
await p.waitForFunction(()=>__dbg.state().end==="1",null,{timeout:180000});await sleep(1500);await shot('10-checkmate-endcard');console.log('mate',await S());
// stalemate
await p.click('#endnew');await sleep(300);await p.evaluate(()=>__dbg.newGame('w','7k/8/6Q1/8/8/8/8/K7 w - - 0 1',0));await sleep(300);await click('g6');await click('f7');
await p.waitForFunction(()=>__dbg.state().end==="1",null,{timeout:180000});console.log('stalemate',(await S()).chapter);await sleep(1300);await shot('11-stalemate');
// play as IRAN vs GENERAL: AI first
await p.evaluate(()=>__dbg.newGame('b',null,4));await waitHist(1,240000);await click('e7');await click('e5');await waitHist(3,240000);console.log('black',(await S()).hist);await sleep(800);await shot('12-iran-side');
console.log(errs.length?errs.join('\n'):'no console errors');await b.close();
