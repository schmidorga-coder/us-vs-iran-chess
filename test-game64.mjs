// 2.5 Rules of Engagement: 1v1 variants (King of the Hill, Three-Check, Armageddon, Shuffle, Light Brigade)
import {chromium} from 'playwright';
import * as VR from './src/variants.mjs';import {Chess} from 'chess.js';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
// pure rules
{const g=new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1');for(const m of ['Ra8+','Kd7','Ra7+','Kd6'])g.move(m);const w=VR.immediateWin('check3',g);
 const mv=g.move(w);ok(VR.checks(g).w===3&&VR.winner('check3',g,mv)?.reason==='THIRD CHECK','third check wins (unit)');
 const k=new Chess('7k/8/8/8/8/2K5/8/8 w - - 0 1');ok(VR.immediateWin('koth',k)?.to==='d4','king of the hill finds the hill move (unit)');
 const f=new Chess('8/8/8/8/8/2K5/8/k2r4 b - - 0 1');const u=VR.safeFix('koth',f,'d1h1');ok(u!=='d1h1'&&u!=='d1d3','AI refuses a move that lets the enemy king onto the hill (unit) '+u);
 let good=true;for(let i=0;i<200;i++){const r=VR.shuffleRank();const b=[...r].map((c,j)=>c==='b'?j%2:null).filter(x=>x!=null);if(r.length!==8||b.length!==2||b[0]===b[1]||[...r].sort().join('')!=='bbknnqrr'||r==='rnbqkbnr')good=false;}
 ok(good,'shuffled back ranks always legal, bishops on opposite colours (unit, 200 draws)');ok(VR.drawWinner('arma')==='b'&&VR.drawWinner('std')===null,'armageddon gives draws to Black (unit)');}
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=30000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.variants');localStorage.removeItem('vcs.save');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);});await s(300);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await s(1200);
let R=await E(()=>({n:document.querySelectorAll('#rulesrow .b').length,on:document.querySelector('#rulesrow .b.on')?.dataset.v,note:document.getElementById('rulesnote')?.textContent}));
ok(R.n===7&&R.on==='std'&&/STANDARD/.test(R.note),'start card has a RULES row with seven rule sets, Standard selected '+JSON.stringify(R));
await p.click('#rulesrow .b[data-v="koth"]');await s(300);
R=await E(()=>({on:document.querySelector('#rulesrow .b.on')?.dataset.v,note:document.getElementById('rulesnote').textContent,lock:document.getElementById('oddsrow').classList.contains('vlock')}));
ok(R.on==='koth'&&/KING OF THE HILL/.test(R.note)&&/d4 e4 d5 e5/.test(R.note)&&!R.lock,'King of the Hill selected with its briefing '+R.note);
const fit=await E(()=>{const st=document.getElementById('start');const bg=document.getElementById('begin').getBoundingClientRect();return {ok:bg.bottom<=innerHeight&&st.scrollHeight<=st.clientHeight+2,bottom:bg.bottom,sh:st.scrollHeight,ch:st.clientHeight};});
ok(fit.ok,'start card still fits on screen with the RULES row '+JSON.stringify(fit));
await p.screenshot({path:'/workspace/shots17/v25-start.png'});
await p.click('#rulesrow .b[data-v="shuffle"]');await s(300);ok(await E(()=>document.getElementById('oddsrow').classList.contains('vlock')),'handicap row is locked by rule sets with their own setup');
await E(()=>{document.querySelector('[data-g="dc"][data-v="w"]').click();});await s(200);
await p.click('#begin');await wf(()=>__dbg.vr.get().id==='shuffle'&&!__dbg.state().busy,null,60000);await s(800);
let fen=await E(()=>__dbg.state().fen);const [pl,,cas]=fen.split(' ');const r8=pl.split('/')[0],r1=pl.split('/')[7];
ok(r8!=='rnbqkbnr'&&r1===r8.toUpperCase()&&cas==='-','shuffle game starts from a mirrored shuffled back rank with no castling '+fen);
ok(/SHUFFLE/.test(await E(()=>__dbg.vr.hud())),'HUD shows the active rule set');
await p.screenshot({path:'/workspace/shots17/v25-shuffle.png'});
await p.click('#bnew');await s(800);await p.click('#rulesrow .b[data-v="brigade"]');await s(200);await p.click('#begin');await wf(()=>__dbg.vr.get().id==='brigade',null,60000);await s(800);
fen=await E(()=>__dbg.state().fen);ok(fen.startsWith('nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/1Q1QK1Q1'),'Light Brigade: three queens against seven knights '+fen);
// KOTH: player wins by reaching the hill
await E(()=>__dbg.vr.start('koth','w','7k/8/8/8/8/2K5/8/7r w - - 0 1',3));await wf(()=>!__dbg.state().busy,null,60000);await s(1200);
let H=await E(()=>__dbg.vr.hud());ok(/KING OF THE HILL/.test(H)&&/FROM HILL/.test(H),'King of the Hill HUD shows distance to the hill '+H);
await p.screenshot({path:'/workspace/shots17/v25-koth.png'});
await E(()=>__dbg.tryMove('c3','d4'));await wf(()=>__dbg.vr.end(),null,60000);await s(2600);
let e=await E(()=>({...__dbg.vr.end(),title:document.getElementById('endh')?.textContent}));ok(e.res==='w'&&/KING OF THE HILL/.test(e.line),'king on the hill wins the game '+JSON.stringify(e));
await p.screenshot({path:'/workspace/shots17/v25-koth-end.png'});
// AI grabs the hill when it can
await E(()=>{window.__varEnd=null;__dbg.vr.start('koth','b','7k/8/8/8/8/2K5/8/8 w - - 0 1',3);});await wf(()=>__dbg.vr.end(),null,60000);
e=await E(()=>__dbg.vr.end());ok(e.res==='l'&&/KING OF THE HILL/.test(e.line),'AI marches its king onto the hill when it can '+JSON.stringify(e));
// AI avoids handing over the hill
await E(()=>{window.__varEnd=null;__dbg.vr.start('koth','b','8/8/8/8/8/2K5/8/k2r4 b - - 0 1',3);});await wf(()=>!__dbg.state().busy,null,60000);await s(800);
const fx=await E(()=>__dbg.vr.fix('d1h1'));ok(fx!=='d1h1','in-game AI guard rejects moves that give up the hill '+fx);
// Three-check HUD counts checks
await E(()=>{window.__varEnd=null;__dbg.vr.start('check3','w','4k3/8/8/8/8/8/8/R3K3 w - - 0 1',3);});await wf(()=>!__dbg.state().busy,null,60000);await s(800);
await E(()=>__dbg.tryMove('a1','a8'));await wf(()=>__dbg.state().turn==='w'&&!__dbg.state().busy,null,60000);await s(600);
const c3=await E(()=>({c:__dbg.vr.checks(),dots:document.querySelectorAll('#varhud .vc i.f').length}));ok(c3.c.w===1&&c3.dots>=1,'Three-Check HUD counts the check '+JSON.stringify(c3));
await p.screenshot({path:'/workspace/shots17/v25-check3.png'});
// Armageddon: stalemate = Black wins
await E(()=>{window.__varEnd=null;__dbg.vr.start('arma','w','k7/8/1Q6/8/8/8/8/7K w - - 0 1',3);});await wf(()=>!__dbg.state().busy,null,60000);await s(800);
await E(()=>__dbg.tryMove('h1','g1'));await wf(()=>__dbg.vr.end(),null,60000);await s(2600);
e=await E(()=>({...__dbg.vr.end(),title:document.getElementById('endh')?.textContent}));ok(e.res==='l'&&/ARMAGEDDON/.test(e.line)&&/STALEMATE/.test(e.line),'Armageddon: a stalemate is scored as a Black win '+JSON.stringify(e));
const rec=await E(()=>__dbg.vr.rec());ok(rec.koth&&rec.koth.w===1&&rec.koth.l===1&&rec.arma&&rec.arma.l===1,'results saved per rule set '+JSON.stringify(rec));
// standard games carry no variant
await E(()=>__dbg.newGame('w',null,1,'us','ir'));await s(800);ok(await E(()=>!__dbg.vr.get().active&&__dbg.vr.hud()===''),'a normal game uses standard rules and hides the rules HUD');
// resume keeps the rule set
await E(()=>__dbg.vr.start('koth','w',null,1));await wf(()=>!__dbg.state().busy,null,60000);await s(500);
await E(()=>__dbg.tryMove('e2','e4'));await wf(()=>__dbg.state().turn==='w'&&!__dbg.state().busy,null,60000);await s(800);
ok(await E(()=>JSON.parse(localStorage.getItem('vcs.save')).var==='koth'),'autosave remembers the rule set');
await p.click('#bnew');await s(800);await p.click('#resume');await s(1500);ok(await E(()=>__dbg.vr.get().id==='koth'&&__dbg.vr.get().active),'resumed game keeps King of the Hill rules');
await p.click('#bnew');await s(800);await p.click('#rulesrow .b[data-v="koth"]');await s(300);
ok(/YOUR RECORD 1W 0D 1L/.test(await E(()=>document.getElementById('rulesnote').textContent)),'start card shows your record for the rule set');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`P=${P} F=${F}`);await b.close();process.exit(F?1:0);
