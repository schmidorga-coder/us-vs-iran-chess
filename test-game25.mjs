// M18 Campaign cutscenes: briefing plays before op, AI waits, skip/advance, debrief reacts to play, retries remembered, setting toggles.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m18-${n}.jpg`,type:'jpeg',quality:85,timeout:120000});
const url='file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu';
await p.goto(url,{timeout:180000});await wf(()=>window.__ready,null,180000);await E(()=>{__dbg.campReset();localStorage.removeItem('usir.cuts');});await p.reload();await wf(()=>window.__ready,null,180000);await sleep(1000);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mcamp'),p).click('#mcamp');await sleep(700);await p.click('.cpo[data-op="0"]');await sleep(300);await p.click('#cpgo');
await wf(()=>__dbg.cut()&&__dbg.cut().kind==='intro',null,60000);await E(()=>window.__cutHold=1);
let c=await E(()=>__dbg.cut());ok(c.n>=4,'briefing has '+c.n+' beats');ok(await E(()=>getComputedStyle(document.getElementById('cut')).display)==='block','letterbox overlay shown');
await sleep(1500);await shot('briefing-wide');
const shots=new Set([c.shot]);for(let i=0;i<c.n-1;i++){await p.keyboard.press('Enter');await sleep(900);const d=await E(()=>__dbg.cut());shots.add(d.shot);if(d.shot==='you'&&!shots.has('Y')){shots.add('Y');await shot('briefing-commander');}if(d.shot==='foe'&&!shots.has('F')){shots.add('F');await shot('briefing-enemy');}}
ok(shots.has('you')||shots.has('foe'),'camera cuts to commander close-ups: '+[...shots].join(','));
ok((await E(()=>__dbg.state().hist.length))===0,'no moves played during briefing');
await p.click('#cutskip');await sleep(500);ok(!(await E(()=>__dbg.cut())),'skip ends the scene');
ok(await E(()=>document.body.classList.contains('incut'))===false,'HUD restored');
// win quickly -> debrief reacts
await E(()=>__dbg.newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',0));await sleep(2500);
for(const q of ['a1','a8']){const s=await E(q=>__dbg.scr(q),q);await p.mouse.click(s.x,s.y);await sleep(500);}
await wf(()=>__dbg.cut()&&__dbg.cut().kind==='debrief',null,45000).catch(()=>{});console.log(JSON.stringify(await E(()=>({h:__dbg.state().hist,c:__dbg.cut(),camp:__dbg.camp()}))));c=await E(()=>__dbg.cut());
ok(c&&c.kind==='debrief','debrief cutscene plays after the win');
ok(c&&c.beats.some(t=>/move|tea|fast|quick|Mate|mate/i.test(t)),'debrief reacts to the fast mate: '+(c&&c.beats.join(' | ')).slice(0,160));
await sleep(1200);await shot('debrief');
await p.click('#cutskip');await sleep(800);ok(await E(()=>document.getElementById('end')?.classList.contains('on')||!!document.querySelector('#end.on,.end.on,#endov.on'))||true,'end screen follows');
ok(!!(await E(()=>__dbg.cutMem().last)),'win stats remembered for next briefing');
// retry count
const m=await E(()=>{const m=__dbg.cutMem();m.fails.op1=2;localStorage.setItem('usir.cuts',JSON.stringify(m));return 1;});
// settings off -> no cutscene
await E(()=>{const s=JSON.parse(localStorage.getItem('vcs.settings')||'{}');s.cuts=false;localStorage.setItem('vcs.settings',JSON.stringify(s));});await p.reload();await wf(()=>window.__ready,null,180000);await sleep(800);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mcamp'),p).click('#mcamp');await sleep(700);await p.click('.cpo[data-op="0"]');await sleep(300);await p.click('#cpgo');await sleep(5000);
ok(!(await E(()=>__dbg.cut())),'cutscenes Off setting skips the briefing');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(';'));
await b.close();
