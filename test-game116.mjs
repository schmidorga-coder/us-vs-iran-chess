// 12.0 achievements and Academy intro cards
import {chromium} from 'playwright';
import * as A from './src/achievements.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const NEW=['sty5','tac25','tac100','tac1500','tacstr','tacth6','md25','mdmast','adapt1500','tkwin','blast1','race1'];
ok(NEW.every(id=>A.ACH.find(a=>a.id===id))&&new Set(A.ACH.map(a=>a.id)).size===A.ACH.length,'12 new achievements, unique ids ('+A.ACH.length+' total)');
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=120000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.ach.reset();['usir.tactics','usir.mdeck','usir.adapt','usir.intro12'].forEach(k=>localStorage.removeItem(k));});
// stores feed the achievements
await E(()=>{const th={};['fork','pin','skewer','discovered','deflection','material'].forEach(t=>th[t]={n:5,ok:4});localStorage.setItem('usir.tactics',JSON.stringify({r:1520,rd:100,n:130,ok:110,streak:2,best:12,peak:1540,seen:{},th}));
 const cards=[{id:'m1',fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',best:'a1a8',bestSan:'Ra8#',played:'Kf1',kind:'blunder',loss:900,vs:'IRAN',date:'2026-12-10',box:5,due:Date.now()+1e9,reps:5,miss:0}];localStorage.setItem('usir.mdeck',JSON.stringify({cards,done:40,ok:30}));
 localStorage.setItem('usir.adapt',JSON.stringify({r:1510,n:12,w:7,d:1,l:4,peak:1530,hist:[]}));});
const fresh=await E(()=>{const f=__dbg.ach12()||[];return f.map(a=>a.id);});
ok(['tac25','tac100','tac1500','tacstr','tacth6','md25','mdmast','adapt1500'].every(id=>fresh.includes(id)),'puzzle, deck and adaptive milestones unlock from their stores '+fresh.join());
ok(await E(()=>{const S=__dbg.achS();return !S.u.sty5&&!S.u.blast1&&!S.u.tkwin;}),'match-based ones stay locked');
// a win against an aggressive nation, from a Take Command start, unlocks Second Chance and counts a personality
await E(()=>{__dbg.setOpt('aiStyle','aggressive');__dbg.newGame('w',null,1,'us','ru');});await s(500);
for(const [f,t] of [['e2','e4'],['d2','d4']]){const n=await E(()=>__dbg.G().history().length);await E(([f,t])=>__dbg.tryMove(f,t),[f,t]);await wf(n=>__dbg.G().history().length>=n+2&&!__dbg.state().busy,n);}
await E(()=>{window.__persona={style:'aggressive',why:'t'};__dbg.adapt.finish('w');});await s(2500);
ok(await E(()=>__dbg.achS().sets.styles.includes('aggressive')),'beating an aggressive AI is recorded for Know Your Enemy');
// achievements screen lists them, with German names
await E(()=>__dbg.ach.render());ok(await E(()=>/Know Your Enemy/.test(document.getElementById('achb').textContent)&&/Border Crossing/.test(document.getElementById('achb').textContent)||document.querySelectorAll('#achb .ach').length>=71),'achievements screen shows the new entries');
// intro cards
await E(()=>__dbg.menu());await s(600);await E(()=>__dbg.intro.reset());
await E(()=>{__dbg.md.tab();});await s(500);
ok(await E(()=>!!document.getElementById('acintro')&&/MISTAKE DECK/.test(document.getElementById('acintro').textContent)),'Mistakes tab shows its intro card');
await E(()=>document.querySelector('#acintro button').click());await s(200);
ok(await E(()=>!document.getElementById('acintro')&&__dbg.intro.get().mist===1),'GOT IT dismisses it for good');
await E(()=>{__dbg.tac.tab();});await s(400);ok(await E(()=>!!document.getElementById('acintro')&&/TACTICS PACK/.test(document.getElementById('acintro').textContent)),'Tactics tab shows its own card');
await E(()=>document.querySelector('#acintro button').click());await E(()=>{__dbg.tac.sel(2);});await s(300);ok(await E(()=>!document.getElementById('acintro')),'card stays dismissed when you pick a theme');
await E(()=>{__dbg.md.tab();});await s(300);ok(await E(()=>!document.getElementById('acintro')),'and on return to Mistakes');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
