// M17 Controller & Steam Deck: fake gamepad drives overlays, board cursor, camera, rumble, CONTROLS tab, PS prompts, deck layout.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const errs=[];
const open=async(o={})=>{const p=await (await b.newContext({viewport:{width:1280,height:720},...o})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));return p;};
let p=await open();
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m17-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
const pad=id=>E(id=>{window.__padFake={id,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};},id);
const raf1=()=>E(()=>new Promise(r=>requestAnimationFrame(r)));const raf=()=>E(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const press=async(i)=>{await E(i=>{const b=__padFake.buttons[i];b.pressed=true;b.value=1;},i);await raf1();await E(i=>{const b=__padFake.buttons[i];b.pressed=false;b.value=0;},i);await raf();await sleep(60);};
const A=0,B=1,SE=8,UP=12,DN=13,LT=14,RT=15;
// --- setup screen with the pad ---
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'',{timeout:180000});await wf(()=>window.__ready,null,180000);await sleep(1500);
await pad('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)');
await press(DN);const f1=await E(()=>document.querySelector('.kf')?.textContent);ok(!!f1,'D-pad focuses a setup button: '+f1);
await press(RT);const f2=await E(()=>document.querySelector('.kf')?.textContent);ok(f2&&f2!==f1,'D-pad right moves focus: '+f2);
ok(await E(()=>document.documentElement.classList.contains('padui')),'pad prompts mode on');
await shot('setup-focus');
// --- hot-seat match driven by the cursor ---
await p.context().close();p=await open();await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await sleep(1200);await pad('Xbox Wireless Controller');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mmp'),p).click('#mmp');await sleep(400);await p.click('.mpc[data-m="hot"]');await sleep(300);await p.click('#mpgo');
await wf(()=>__dbg.state().mode==='duel'&&!__dbg.state().busy);await sleep(1500);
await press(UP);ok(/^[a-h][1-8]$/.test(await E(()=>window.__gpCur)||''),'first press shows the board cursor');
const go=async sq=>{for(let k=0;k<12;k++){const c=await E(()=>window.__gpCur);if(c===sq)return;await press(c[0]<sq[0]?RT:c[0]>sq[0]?LT:c[1]<sq[1]?UP:DN);}};await go('e2');ok(await E(()=>window.__gpCur)==='e2','D-pad walks the cursor to e2');
await press(A);ok(await E(()=>window.__sel)==='e2','A picks up the e2 pawn');
await go('e4');ok(await E(()=>window.__gpCur)==='e4','cursor walks up to e4');await shot('cursor');
await press(A);await wf(()=>__dbg.state().hist.length>=1&&!__dbg.state().busy);ok((await E(()=>__dbg.state())).hist[0]==='e4','A plays e2-e4');
ok(await E(()=>getComputedStyle(document.getElementById('gphud')).display==='flex'&&/SELECT/.test(document.getElementById('gphud').textContent)),'controller legend shown in game');
const o0=await E(()=>window.__gpOrbit||0);await E(()=>__padFake.axes[2]=.9);await wf(o=>(window.__gpOrbit||0)>o,o0,6000).catch(()=>{});await E(()=>__padFake.axes[2]=0);ok(await E(()=>window.__gpOrbit||0)>o0,'right stick orbits the camera');
await press(SE);ok(await E(()=>document.getElementById('keys').classList.contains('live')),'Select opens the controls card');await shot('keys');
await press(B);ok(!(await E(()=>document.getElementById('keys').classList.contains('live'))),'B closes it');
for(const [f,t] of [['e7','e5'],['f1','c4'],['b8','c6'],['d1','h5'],['g8','f6'],['h5','f7']]){await wf(()=>!__dbg.state().busy);await E(([f,t])=>__dbg.tryMove(f,t),[f,t]);}
await wf(()=>document.getElementById('endcard').classList.contains('live'),null,120000);await sleep(600);
const r=await E(()=>({n:window.__rumbles||0,l:window.__lastRumble}));ok(r.n>=1&&r.l&&r.l.ms===600,'rumble fired, long buzz on game over '+JSON.stringify(r));
await press(DN);ok(await E(()=>!!document.querySelector('#endcard .kf')),'pad focuses end card buttons');await shot('endcard');
// --- CONTROLS tab + PlayStation prompts ---
await E(()=>__dbg.menu());await sleep(600);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbset'),p).click('#mbset');await sleep(500);
await p.locator('#mset').getByText('CONTROLS',{exact:true}).first().click();await sleep(400);
ok(await E(()=>/vibration/i.test(document.getElementById('mset').innerText)&&/button prompts/i.test(document.getElementById('mset').innerText)&&/handheld layout/i.test(document.getElementById('mset').innerText)),'CONTROLS tab has Vibration, Button prompts, Handheld layout');
await p.locator('#mset').getByText('PlayStation',{exact:true}).first().click();await sleep(300);await press(DN);await sleep(300);
ok(await E(()=>/✕/.test(document.getElementById('mprompts').textContent)),'PlayStation prompts: '+(await E(()=>document.getElementById('mprompts').textContent)));
await shot('controls');
await p.context().close();
// --- Steam Deck ---
p=await open({viewport:{width:1280,height:800},userAgent:'Mozilla/5.0 (X11; Linux x86_64; Steam Deck) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 SteamOS'});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(1500);
ok(await p.evaluate(()=>document.documentElement.classList.contains('deck')&&window.__deck),'Steam Deck user agent turns on the handheld layout');
await p.screenshot({path:'/workspace/m17-deck.jpg',type:'jpeg',quality:85});
ok(errs.length===0,'no page errors '+errs.join(' | '));await b.close();
