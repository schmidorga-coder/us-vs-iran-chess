// 12.0 Mistake Deck: a move the engine rates as good as the best move also counts as right; Match my level and Adaptive music are separate settings
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=180000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.mdeck');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);window.__coDepth=10;window.__coMs=600;});
const card=(id,fen,best,bestSan,played)=>E(([id,fen,best,bestSan,played])=>{localStorage.setItem('usir.mdeck',JSON.stringify({v:1,cards:[{id,fen,best,bestSan,played,kind:'blunder',loss:900,vs:'IRAN',date:'2026-12-10',box:0,due:Date.now()-1,reps:0,miss:0}],done:0,ok:0}));window.__tkLast=null;window.__mdAlt=null;},[id,fen,best,bestSan,played]);
const FEN='7k/8/8/3q4/8/2N1N3/PP6/K7 w - - 0 1';
// 1: the other knight takes the queen just as well
await card('a1',FEN,'c3d5','Ncxd5','Kb1');await E(()=>__dbg.md.start());await wf(()=>__dbg.tac.state()&&__dbg.tac.state().id==='a1'&&__dbg.tac.state().lock===false);
await E(()=>__dbg.tryMove('e3','d5'));await s(300);ok(await E(()=>/CHECKING/.test(document.body.innerText)),'a different move is checked by the engine first');
await wf(()=>window.__tkLast&&window.__tkLast.id==='a1',null,60000);let r=await E(()=>({t:window.__tkLast,a:window.__mdAlt,c:JSON.parse(localStorage.getItem('usir.mdeck')).cards[0]}));
ok(r.t.win&&r.t.alt&&r.c.box===1,'Nexd5 is as good as Ncxd5: counted right, card moves to box 1 '+JSON.stringify(r.a));
ok(await wf(()=>/AS GOOD AS NCXD5/i.test(document.body.innerText),null,5000).then(()=>true,()=>false),'status says the move is as good as the best move');
// 2: a weaker move is still wrong
await card('a2',FEN,'c3d5','Ncxd5','Kb1');await E(()=>__dbg.md.start());await wf(()=>__dbg.tac.state()&&__dbg.tac.state().id==='a2'&&__dbg.tac.state().lock===false);
await E(()=>__dbg.tryMove('a2','a3'));await wf(()=>window.__tkLast&&window.__tkLast.id==='a2',null,60000);r=await E(()=>({t:window.__tkLast,a:window.__mdAlt,c:JSON.parse(localStorage.getItem('usir.mdeck')).cards[0]}));
ok(!r.t.win&&r.a&&r.a.loss>300&&r.c.box===0,'a3 drops the queen: wrong, back tomorrow '+JSON.stringify(r.a));
ok(await wf(()=>/NOT YET/.test(document.body.innerText),null,5000).then(()=>true,()=>false),'status shows NOT YET and the best move');
// 3: the move you played in the game is never accepted, even with no engine check
await card('a3',FEN,'c3d5','Ncxd5','a3');await E(()=>__dbg.md.start());await wf(()=>__dbg.tac.state()&&__dbg.tac.state().id==='a3'&&__dbg.tac.state().lock===false);
await E(()=>__dbg.tryMove('a2','a3'));await wf(()=>window.__tkLast&&window.__tkLast.id==='a3',null,60000);r=await E(()=>({t:window.__tkLast,a:window.__mdAlt}));
ok(!r.t.win&&!r.a,'repeating your original mistake is wrong straight away');
// settings: Match my level no longer shares a key with Adaptive music
await E(()=>{__dbg.setOpt('adaptAI',true);__dbg.setOpt('adapt',true);});await s(300);
const s2=await E(()=>JSON.parse(localStorage.getItem('vcs.settings')||'{}'));
await E(()=>__dbg.setOpt('adaptAI',false));await s(300);const s3=await E(()=>JSON.parse(localStorage.getItem('vcs.settings')||'{}'));
ok(s2.adaptAI===true&&s2.adapt===true&&s3.adaptAI===false&&s3.adapt===true,'turning Match my level off leaves Adaptive music on '+JSON.stringify({s2:[s2.adaptAI,s2.adapt],s3:[s3.adaptAI,s3.adapt]}));
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
