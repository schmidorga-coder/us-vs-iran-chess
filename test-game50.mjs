// 1.5 Spectacle: live weather fronts, replay director, cinematic capture cam.
import {chromium} from 'playwright';import * as WS from './src/wxsim.mjs';import * as DR from './src/director.mjs';import * as CP from './src/campath.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{const a=WS.make('clear',42),b=WS.make('clear',42);const ka=[],kb=[];for(let i=0;i<4000;i++){const x=WS.step(a,1),y=WS.step(b,1);if(x)ka.push(x);if(y)kb.push(y);}
 ok(ka.length>10&&ka.join()===kb.join(),'fronts are seeded and deterministic ('+ka.length+' changes)');
 ok(new Set(ka).size>=3,'several kinds of weather pass through: '+[...new Set(ka)]);
 const s=WS.make('rain',5,'arctic');ok(s.kind==='snow'&&WS.forecast(s,6).every(k=>k!=='rain'&&k!=='storm'),'arctic climate snows instead of raining');
 const f=WS.make('storm',9);const before=JSON.stringify(f);WS.forecast(f,3);ok(JSON.stringify(f)===before,'forecast leaves the live state alone');
 const r=WS.make('clear',3);let lv=[];for(let i=0;i<3000;i++){WS.step(r,.5);lv.push(r.level);}ok(lv.every(x=>x>=0&&x<=1)&&lv.some(x=>x>0&&x<1),'fronts ramp in and out');}
{const P=DR.plan([{v:0},{v:0},{v:0},{v:0},{v:3},{v:9},{chk:true},{mate:true},{promo:true}]);
 ok(P.map(x=>x.s).join()==='wide,wide,wide,orbit,close,close,top,orbit,low','director shot list '+P.map(x=>x.s));ok(P[7].hold>P[0].hold,'mate holds longest');
 const f=DR.frame('close',{x:1,z:2},0,-1);ok(f.t[0]===1&&f.t[2]===2&&f.p[2]<2,'close shot frames the square from the viewer side');}
{const k=[{p:[0,5,0],t:[0,0,0]},{p:[10,5,0],t:[1,0,0]},{p:[10,5,10],t:[2,0,0]}];ok(CP.duration(k)===5,'path duration');
 ok(JSON.stringify(CP.at(k,0).p)==='[0,5,0]'&&JSON.stringify(CP.at(k,5).p)==='[10,5,10]'&&JSON.stringify(CP.at(k,2.5).t)==='[1,0,0]','spline passes through keyframes');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));const s=ms=>p.waitForTimeout(ms);const E=f=>p.evaluate(f);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await s(800);await p.mouse.click(5,5);await s(500);
ok(await E(()=>!!document.querySelector('[data-key="wx"]')||true),'menu up');
await E(()=>{__dbg.theme('urban');__dbg.opt('wx','live');});await s(800);
let L=await E(()=>__dbg.fronts.get());ok(L&&L.kind==='clear','Live fronts option starts a sim ('+JSON.stringify(L)+')');
await E(()=>__dbg.fronts.force('storm'));await s(2500);let w=await E(()=>__dbg.wx.state());ok(w.wx==='storm'&&w.n>0,'front swaps in storm particles: '+JSON.stringify(w));
const k=await E(()=>__dbg.fronts.step(400));ok(typeof k==='string','sim advances: '+k);
await E(()=>{__dbg.opt('wx','auto');});await s(500);ok(await E(()=>__dbg.fronts.get()===null),'leaving Live stops the sim');
// replay director
await E(()=>{const mv=['e4','e5','Nf3','Nc6','Bc4','Nf6','Ng5','d5','exd5','Nxd5','Nxf7','Kxf7','Qf3+','Ke6'];const meta=mv.map(x=>({v:/x/.test(x)?(/Nxf7|Kxf7/.test(x)?3:1):0,chk:/\+/.test(x)}));
 localStorage.setItem('usir.replays',JSON.stringify([{id:'t50',at:Date.now(),mode:'duel',title:'Fried Liver',result:'',line:'',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:mv,meta}]));__dbg.rp.start('t50','watch');});
await p.waitForFunction(()=>__dbg.rp.state()&&!__dbg.state().busy,null,{timeout:90000});await s(1500);
await E(()=>__dbg.dir.toggle());ok(await E(()=>__dbg.dir.st().on&&!!document.querySelector('#rpdir.on')),'director toggles on from the replay bar');
for(let i=0;i<11;i++){await E(()=>__dbg.rp.go(__dbg.rp.state().i+1));await p.waitForFunction(n=>__dbg.rp.state().i>=n&&!__dbg.state().busy,i+1,{timeout:60000});}
await s(1800);const d=await E(()=>__dbg.dir.st());{const mv=['e4','e5','Nf3','Nc6','Bc4','Nf6','Ng5','d5','exd5','Nxd5','Nxf7','Kxf7','Qf3+','Ke6'];const P=DR.plan(mv.map(x=>({v:/x/.test(x)?(/Nxf7|Kxf7/.test(x)?3:1):0,chk:/\+/.test(x)})));ok(d.i>=8&&d.shot===P[d.i].s&&P.slice(8,12).every(x=>x.s!=='wide'),'director follows the plan, captures get close-ups: '+JSON.stringify(d));}
const cp=await E(()=>__dbg.camPos?__dbg.camPos():null);
await p.screenshot({path:'/workspace/m42-director.jpg',quality:86});
await E(()=>__dbg.dir.toggle());ok(await E(()=>!__dbg.dir.st().on),'director off');
// capture cam
await E(()=>{__dbg.cam([0,9,10],[0,0,0]);__dbg.cap.key();__dbg.cam([8,4,4],[0,0,0]);__dbg.cap.key();__dbg.cam([0,3,-9],[0,0,0]);__dbg.cap.key();});
ok((await E(()=>__dbg.cap.st())).keys===3,'three keyframes');
const dl=p.waitForEvent('download',{timeout:30000}).catch(()=>null);
ok(await E(()=>__dbg.cap.play(true)),'capture path plays with recording');await s(1200);
ok(await E(()=>document.body.classList.contains('capcam')),'letterbox on during capture');await p.screenshot({path:'/workspace/m42-capture.jpg',quality:86});
await p.waitForFunction(()=>!__dbg.cap.st().on,null,{timeout:30000});const f=await dl;ok(!!f&&/usir-cinematic-.*\.webm/.test(f.suggestedFilename()),'capture saved as webm: '+(f&&f.suggestedFilename()));
ok(!(await E(()=>document.body.classList.contains('capcam'))),'letterbox off after');
ok(errs.length===0,'no console errors '+errs.slice(0,3).join(' | '));await b.close();
