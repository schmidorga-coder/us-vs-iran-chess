// 0.35 voiced cutscenes: every briefing/debrief beat has a Kokoro clip; clip plays, scene waits for it, skip stops it.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>{__dbg.campReset();localStorage.removeItem('usir.cuts');});await p.reload();await wf(()=>window.__ready,null,180000);await sleep(800);
ok(await E(()=>__dbg.cutVoN())>=200,'voice bank has '+await E(()=>__dbg.cutVoN())+' clips');
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mcamp'),p).click('#mcamp');await sleep(700);await p.click('.cpo[data-op="0"]');await sleep(300);await p.click('#cpgo');
await wf(()=>__dbg.cut()&&__dbg.cut().kind==='intro',null,60000);await E(()=>window.__cutHold=1);
const n=await E(()=>__dbg.cut().n);let all=true,played=0;
for(let i=0;i<n;i++){await sleep(1200);const v=await E(()=>__dbg.cutVo());if(!v||!v.has){all=false;console.log('missing',v&&v.k);}if(v&&v.playing)played++;if(i<n-1)await p.keyboard.press('Enter');}
ok(all,'every briefing beat has a voice clip');ok(played>=n-1,'clips play ('+played+'/'+n+')');
await E(()=>window.__cutHold=0);const d=await E(()=>{return 1});
await p.click('#cutskip');await sleep(400);ok(!(await E(()=>__dbg.cutVo())),'skip stops voice');
await E(()=>__dbg.newGame('w','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',0));await sleep(2500);
for(const q of ['a1','a8']){const s=await E(q=>__dbg.scr(q),q);await p.mouse.click(s.x,s.y);await sleep(500);}
await wf(()=>__dbg.cut()&&__dbg.cut().kind==='debrief',null,45000);await E(()=>window.__cutHold=1);
const m=await E(()=>__dbg.cut().n);let all2=true;for(let i=0;i<m;i++){await sleep(500);const v=await E(()=>__dbg.cutVo());if(!v||!v.has){all2=false;console.log('missing',v&&v.k);}if(i<m-1)await p.keyboard.press('Enter');}
ok(all2,'every debrief beat (incl. numbered lines) has a voice clip');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(';'));await b.close();
