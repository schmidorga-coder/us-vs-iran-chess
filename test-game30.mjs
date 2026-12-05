// M23 Photo mode: enter/exit, UI hidden, free fly, filters, DOF focus, framed + 2x PNG export.
import {chromium} from 'playwright';import fs from 'node:fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m23-${n}.jpg`,type:'jpeg',quality:88,timeout:120000});
try{
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);await E(()=>__dbg.menuHide());await sleep(500);
await E(()=>__dbg.newGame('w','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(1500);
await E(()=>__dbg.tryMove('e2','e4'));await wf(()=>__dbg.state().turn==='w'&&!__dbg.state().busy,null,60000);await sleep(2000);
const cam0=await E(()=>__dbg.camera?null:null);
await p.keyboard.press('o');await sleep(600);let s=await E(()=>__dbg.photo.st());ok(s.on&&s.pass,'O enters photo mode');
ok(await E(()=>getComputedStyle(document.getElementById('hud')).visibility==='hidden'&&getComputedStyle(document.getElementById('photo')).display==='flex'),'HUD hidden, photo panel shown');
const p0=s.pos;await p.keyboard.down('w');await sleep(1500);await p.keyboard.up('w');s=await E(()=>__dbg.photo.st());const moved=Math.hypot(...s.pos.map((v,i)=>v-p0[i]));ok(moved>.5,'W flies the free camera forward ('+moved.toFixed(2)+')');
await p.mouse.move(500,360);await p.mouse.down();await p.mouse.move(560,330,{steps:5});await p.mouse.up();ok(await E(()=>__dbg.state().hist.length===2),'dragging in photo mode does not touch the board');
await p.mouse.wheel(0,-400);await sleep(200);ok((await E(()=>__dbg.photo.st().fov))<50,'wheel zooms (FOV)');
const f=await E(()=>__dbg.photo.focusAt(640,420));ok(f>2&&f<40,'click-to-focus sets the DOF distance: '+f);
await p.keyboard.down('s');await sleep(500);await p.keyboard.up('s');
await p.click('#photo [data-c=filter] [data-v=teal]');await E(()=>__dbg.photo.set({aperture:6,blur:1.6,vig:.45,grain:.03}));await sleep(800);
s=await E(()=>__dbg.photo.st());ok(s.filter==='teal'&&s.dof,'filter chip + DOF active');
await shot('panel-blockbuster-dof');
await E(()=>__dbg.photo.set({filter:'noir',frame:'239',grid:true}));await p.keyboard.press('h');await sleep(600);ok(await E(()=>document.getElementById('photo').classList.contains('min')),'H hides the panel for a clean view');
await shot('noir-cinemascope');
const [dl]=await Promise.all([p.waitForEvent('download'),p.keyboard.press('Enter')]);await dl.saveAs('/tmp/m23-a.png');const r=await E(()=>window.__phLast);
ok(r.w===1280&&/^usir-photo-\d{8}-\d{6}\.png$/.test(dl.suggestedFilename())&&Math.abs(r.w/r.h-2.39)<.02,'Enter exports a framed 2.39:1 PNG '+r.w+'x'+r.h);
await p.keyboard.press('h');await sleep(200);
await E(()=>__dbg.photo.set({filter:'warm',frame:'full',grid:false,scale:2}));
const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#phshot')]);await d2.saveAs('/workspace/m23-export-2x.png');const r2=await E(()=>window.__phLast);ok(r2.w>=2*1280*0.95&&fs.statSync('/workspace/m23-export-2x.png').size>100000,'2x super-res export '+r2.w+'x'+r2.h);
await p.keyboard.press('Escape');await sleep(500);s=await E(()=>__dbg.photo.st());
ok(!s.on&&!s.pass&&!s.dof&&!(await E(()=>document.getElementById('menu').classList.contains('live'))),'Esc leaves photo mode back to the match (no menu)');
ok(await E(()=>getComputedStyle(document.getElementById('hud')).visibility!=='hidden'),'HUD restored');
await E(()=>__dbg.tryMove('d2','d4'));await wf(()=>__dbg.state().hist.length>=3,null,30000);ok(true,'board input works again after photo mode');
}catch(e){ok(false,e.message);}
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();
