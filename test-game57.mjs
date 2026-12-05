// 1.8 Battle Analytics: material ribbon, threat view (I), end-of-battle graph
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1200);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});
await E(()=>__dbg.newGame('w','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',0,'us','ir'));await E(()=>__dbg.menuHide());await s(2500);
let m=await E(()=>__dbg.mat());ok(m.on&&m.info.diff===0&&m.adv===0,'ribbon shows level material at the start '+JSON.stringify(m));
await E(()=>__dbg.tryMove('e4','d5'));await s(600);m=await E(()=>__dbg.mat());ok(m.me.includes('♟')&&m.info.lostB.p===1,'capture appears on your side of the ribbon '+JSON.stringify(m));
await p.waitForFunction(()=>__dbg.G().turn()==='w',null,{timeout:120000});await s(3000);
await p.screenshot({path:'/workspace/shots17/v18-ribbon.png'});
await E(()=>__dbg.newGame('w','rnbqkb1r/pppppppp/8/8/4n3/8/PPPPQPPP/RNB1KBNR w KQkq - 0 1',0,'us','ir'));await E(()=>__dbg.menuHide());await s(2500);
const h=await E(()=>__dbg.hang());ok(h.foe.join()==='e4'&&h.own.length===0,'hanging detection: free knight on e4 '+JSON.stringify(h));
ok((await E(()=>__dbg.threatRings())).length===0,'threat view is off by default');
await p.keyboard.press('i');await s(500);const r=await E(()=>__dbg.threatRings());ok(r.length===1&&r[0]==='foe','I key turns threat view on and rings the target '+JSON.stringify(r));
await s(400);await p.screenshot({path:'/workspace/shots17/v18-threat.png'});
await p.keyboard.press('i');await s(300);ok((await E(()=>__dbg.threatRings())).length===0,'I again turns it off');
await E(()=>__dbg.newGame('w',null,0,'us','ir'));await E(()=>__dbg.menuHide());await s(2500);
for(const [f,t] of [['e2','e4'],['d1','h5'],['f1','c4']]){await p.waitForFunction(()=>__dbg.G().turn()==='w',null,{timeout:120000});await s(400);await E(([f,t])=>__dbg.tryMove(f,t),[f,t]);await s(1500);}
await p.waitForFunction(()=>__dbg.G().turn()==='w',null,{timeout:120000});await s(800);
await E(()=>__dbg.endGame('w','RESIGNATION'));await s(6000);
const g=await E(()=>__dbg.bgraph());ok(g&&g.n>=5&&typeof g.fin==='number','battle graph built on the end card '+JSON.stringify(g));
const gv=await E(()=>{const e=document.getElementById('endgraph');if(!e)return null;const r=e.getBoundingClientRect(),row=document.querySelector('#endcard .row').getBoundingClientRect();return {w:r.width,top:r.top,bot:r.bottom,row:row.top,path:e.querySelector('.ln').getAttribute('d').length,stats:e.querySelectorAll('.egs div').length};});
ok(gv&&gv.w>300&&gv.bot<=gv.row&&gv.path>10&&gv.stats===6,'graph sits above the end-card buttons with six stats '+JSON.stringify(gv));
await p.screenshot({path:'/workspace/shots17/v18-endgraph.png'});
await E(()=>__dbg.newTeam(['us','ir','ru','cn'],null,0,0));await s(2500);ok(!(await E(()=>__dbg.mat())).on,'ribbon hidden in 2v2');
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));console.log(P+'/'+(P+F));await b.close();
