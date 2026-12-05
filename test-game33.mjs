// M26 achievements + service record: live unlocks from a real match, toast, panes, filters, persistence, reset.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m26-${n}.jpg`,type:'jpeg',quality:88,timeout:120000});
const URL='file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu';
try{
await p.goto(URL,{timeout:180000});await wf(()=>window.__ready,null,180000);
ok(await E(()=>__dbg.ach.list.length>=50),'50+ achievements registered');
ok(await E(()=>!!document.querySelector('#xgrid [data-x=mach]')&&!!document.querySelector('#xgrid [data-x=mstat]')),'Extras has Achievements and Service Record cards');
await E(()=>{__dbg.ach.reset();__dbg.setOpt('battle',false);__dbg.setOpt('cuts',false);});
// real match: mate in one
await E(()=>{__dbg.menuHide();__dbg.newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',1,'us','ir');});await wf(()=>!__dbg.state().busy);await sleep(600);
await E(()=>__dbg.tryMove('a1','a8'));
await wf(()=>__dbg.ach.S.c.games===1,null,60000);
const S=await E(()=>__dbg.ach.S);
ok(S.c.wins===1&&S.c.mates===1&&S.c.moves===1&&S.c.checks===1,'match feeds wins/mates/moves/checks '+JSON.stringify(S.c));
ok(S.u.first&&S.u.w1&&S.u.mate1&&S.u.fast&&S.u.fast12&&S.u.flaw,'first/w1/mate1/fast/fast12/flaw unlocked');
ok(S.sets.themes.length===1&&S.sets.facs[0]==='us','battlefield and nation recorded');
await wf(()=>document.querySelector('.acht.on'),null,20000);ok(true,'unlock toast appears');await shot('unlock-toast');
await wf(()=>document.querySelector('#endxp .achun'),null,20000).catch(()=>{});ok(await E(()=>!!document.querySelector('#endxp .achun')),'end card lists new achievements');
await sleep(1500);await shot('endcard');
// populate a believable career then open the panes
await E(()=>{window.__achFast=1;const th=['desert','urban','arctic','jungle','carrier','nightops','classic'],fa=['us','ir','ru','cn'];for(let i=0;i<34;i++){const r=i%5===3?'loss':i%9===4?'draw':'win';
 __dbg.ach.game({result:r,mode:['ai','ai','campaign','hot','map'][i%5],diff:1+(i%5),moves:18+i*2,caps:5+i%7,lost:2+i%4,mate:r==='win'&&i%2==0,theme:th[i%7],fac:fa[i%4],hour:15,ms:7e5});}
 for(let i=0;i<180;i++)__dbg.ach.ev('caps');for(let i=0;i<9;i++)__dbg.ach.ev('photos');__dbg.ach.ev('battles',12);__dbg.ach.ev('batWins',8);});
await E(()=>__dbg.showMenu&&__dbg.showMenu());await sleep(500);
await E(()=>{document.querySelectorAll('.acht').forEach(e=>e.remove());});
await p.reload({timeout:180000});await wf(()=>window.__ready,null,180000);
ok(await E(()=>__dbg.ach.S.c.games===35&&!!__dbg.ach.S.u.g10),'career persists across reload');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await sleep(400);await p.click('#xgrid [data-x="mach"]');await sleep(900);
ok(await E(()=>document.getElementById('mach').classList.contains('on')&&document.querySelectorAll('#achb .ach').length>=50),'Achievements pane lists every medal');
ok(await E(()=>document.querySelectorAll('#achb .ach.done').length===Object.keys(__dbg.ach.S.u).length),'unlocked count matches');
ok(await E(()=>[...document.querySelectorAll('#achb .ach.hid b')].every(b=>b.textContent==='Classified')),'secret medals are masked');
await sleep(1200);await shot('achievements');
await p.click('#achb [data-ac=combat]');await sleep(700);ok(await E(()=>[...document.querySelectorAll('#achb .ach')].every(e=>e.classList.contains('c-combat'))),'category filter');await shot('achievements-combat');
await p.click('#mach .mback2');await sleep(500);await p.click('#xgrid [data-x="mstat"]');await sleep(1200);
const [st,nf]=await E(()=>[document.getElementById('stb').innerText,document.querySelectorAll('#stb .stform i').length]);ok(/35/.test(st)&&/RECENT FORM/i.test(st)&&nf===20,'Service Record shows totals and recent form');
await shot('service-record');
await p.click('#streset');await sleep(500);await p.click('#mconfyes');await sleep(800);ok(await E(()=>__dbg.ach.S.c.games===undefined&&!Object.keys(__dbg.ach.S.u).length),'reset wipes the record');
}catch(e){ok(false,'exception '+e.message);}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();
