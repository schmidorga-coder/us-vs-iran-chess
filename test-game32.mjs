// M25 Accessibility: colour-blind palettes + shape marks + daltonize pass, subtitles/captions, one-handed controls, high-contrast board, settings tab.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m25-${n}.jpg`,type:'jpeg',quality:88,timeout:120000});
const ng=fen=>E(f=>__dbg.newGame('w',f,1,'us','ir'),fen).then(()=>wf(()=>!__dbg.state().busy)).then(()=>sleep(900));
try{
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
// settings tab
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbset'),p).click('#mbset');await sleep(500);await p.click('#settabs [data-tab=ACCESS]');await sleep(400);
const rows=await E(()=>[...document.querySelectorAll('[data-tabp=ACCESS] .srow')].map(r=>r.dataset.key));ok(['cb','cbf','subs','caps','subsz','oneh','hc'].every(k=>rows.includes(k)),'ACCESS tab lists all options '+rows);
await p.click('[data-tabp=ACCESS] [data-set=cb][data-val=\'"deutan"\']');await sleep(300);
await sleep(2500);console.log('vis',await E(()=>{const r=document.querySelector('[data-tabp=ACCESS] .srow');const s=getComputedStyle(r),q=r.getBoundingClientRect();return [s.opacity,s.visibility,getComputedStyle(r.parentElement).opacity,q.top,q.height]}));await shot('settings-access');
ok(await E(()=>__dbg.set().cb==='deutan'),'clicking Deuteranopia saves the setting');
await E(()=>__dbg.menuHide());await sleep(300);
// colour-blind palette + shape marks
await ng('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
let hl=await E(()=>__dbg.a11y.hl());ok(hl.cap===0x0072b2&&hl.chk===0xcc79a7,'deutan palette: capture blue, check purple');
await E(()=>{__dbg.clickSq?__dbg.clickSq('e4'):null;});
await E(()=>__dbg.setOpt('oneh','left'));
// select with one-handed keys: cursor appears then walk to e4
await p.keyboard.press('w');await sleep(200);let cur=await E(()=>__dbg.a11y.cur());ok(!!cur,'one-handed: W spawns the board cursor at '+cur);
await E(()=>{});// move cursor to e4 from wherever it spawned
for(let i=0;i<10&&(await E(()=>__dbg.a11y.cur()))!=='e4';i++){const c=await E(()=>__dbg.a11y.cur());const rank=+c[1],file=c.charCodeAt(0);if(rank<4)await p.keyboard.press('w');else if(rank>4)await p.keyboard.press('s');else if(file<101)await p.keyboard.press('d');else await p.keyboard.press('a');await sleep(150);}
ok(await E(()=>__dbg.a11y.cur()==='e4'),'one-handed: WASD walks the cursor to e4');
await p.keyboard.press('Space');await sleep(300);ok(await E(()=>__dbg.a11y.sel()==='e4'),'one-handed: Space selects the pawn');
const marks=await E(()=>__dbg.a11y.marks());ok(marks>=2,'capture target gets an X shape mark ('+marks+')');
await E(()=>__dbg.setOpt('cbf',1));await sleep(400);let cb=await E(()=>__dbg.a11y.cb());ok(cb.on&&cb.mode===2&&cb.amt===1,'correction filter on for deuteranopia');
await shot('deutan-capture-marks');
await p.keyboard.press('r');await sleep(200);ok(await E(()=>__dbg.a11y.sel()==null),'R cancels the selection');
await p.keyboard.press('Space');await sleep(200);await p.keyboard.press('a');await sleep(150);await p.keyboard.press('w');await sleep(150);
const c2=await E(()=>__dbg.a11y.cur());await p.keyboard.press('Space');await sleep(2500);
// the AI may already have replied within the wait, so check the first move rather than the history length
ok(await E(()=>__dbg.state().hist[0]==='exd5'),'one-handed: e4xd5 played from the keyboard (cursor '+c2+')');
// right hand
await ng('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');await E(()=>__dbg.setOpt('oneh','right'));
await p.keyboard.press('ArrowUp');await sleep(150);for(let i=0;i<6&&(await E(()=>__dbg.a11y.cur()))!=='e2';i++){const c=await E(()=>__dbg.a11y.cur());await p.keyboard.press(+c[1]>2?'ArrowDown':c.charCodeAt(0)<101?'ArrowRight':'ArrowLeft');await sleep(150);}
await p.keyboard.press('Enter');await sleep(200);await p.keyboard.press('ArrowUp');await sleep(150);await p.keyboard.press('ArrowUp');await sleep(150);await p.keyboard.press('Enter');await sleep(2500);
ok(await E(()=>__dbg.state().hist[0]==='e4'),'right-hand: arrows + Enter play e2-e4 '+JSON.stringify(await E(()=>__dbg.state().hist)));
const cam0=await E(()=>__dbg.a11y.one());await p.keyboard.press(']');ok(await E(()=>__dbg.a11y.one()==='cr'),'] turns the camera');
await E(()=>__dbg.setOpt('oneh','off'));
// subtitles + captions
await E(()=>__dbg.a11y.say('ir','Your tanks will not cross this line.'));await E(()=>__dbg.a11y.cap('boom'));await sleep(300);
let se=await E(()=>__dbg.a11y.subEls());ok(se.some(t=>/IRAN:\s*Your tanks/.test(t))&&se.includes('[EXPLOSION]'),'subtitle with speaker name and a sound caption '+JSON.stringify(se));
await E(()=>__dbg.setOpt('subsz','l'));await sleep(200);await shot('subtitles-large');
const real=await E(()=>__dbg.a11y.subs().length);
await ng('4k3/8/8/8/8/8/8/R3K3 w - - 0 1');await E(()=>__dbg.tryMove('a1','a8'));await sleep(3000);
for(let i=0;i<40&&!(await E(()=>__dbg.a11y.subs().some(s=>s.cap==='check')));i++)await p.waitForTimeout(250);ok(await E(()=>__dbg.a11y.subs().some(s=>s.cap==='check')),'real check fires the [CHECK ALARM] caption');
await E(()=>__dbg.setOpt('subs',false));await E(()=>__dbg.setOpt('caps',false));const n0=await E(()=>__dbg.a11y.subs().length);await E(()=>__dbg.a11y.say('us','hidden'));ok((await E(()=>__dbg.a11y.subs().length))===n0,'Subtitles Off suppresses lines');await E(()=>__dbg.setOpt('caps',true));
// high contrast
const before=await E(()=>__dbg.a11y.board());await E(()=>__dbg.setOpt('hc',true));await sleep(1500);const after=await E(()=>__dbg.a11y.board());
const lum=h=>((h>>16&255)+(h>>8&255)+(h&255))/3;const ext=after.filter(h=>lum(h)>200||lum(h)<40).length/after.length;ok(ext>.9&&JSON.stringify(before)!==JSON.stringify(after),'high-contrast board: '+Math.round(ext*100)+'% pure light/dark voxels');
ok(await E(()=>document.body.classList.contains('hc')),'high-contrast UI class');
await E(()=>__dbg.setOpt('cbf',0));await ng('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');await sleep(1500);await shot('high-contrast-board');
await E(()=>{for(const [k,v] of Object.entries({cb:'off',cbf:0,subs:true,subsz:'m',hc:false}))__dbg.setOpt(k,v);});await sleep(1200);
hl=await E(()=>__dbg.a11y.hl());ok(hl.cap===0xff4a30&&!(await E(()=>__dbg.a11y.cb().on)),'turning it all off restores the default look');
}catch(e){ok(false,'exception '+e.message);}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();
