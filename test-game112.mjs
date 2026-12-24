// 12.0 Learn From Your Mistakes: Coach Review saves your mistakes to the Mistake Deck; spaced-repetition review in the Academy
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=180000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.mdeck');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('aiStyle','balanced');window.__coDepth=8;window.__coMs=400;});await s(300);
// empty deck tab
await E(()=>__dbg.md.tab());await s(400);
let t=await E(()=>({btn:!!document.querySelector('#macad .actabs [data-act="mist"]'),go:document.getElementById('acgo')?.disabled,txt:document.getElementById('aclist')?.textContent}));
ok(t.btn&&t.go===true&&/No cards yet/.test(t.txt),'Academy Mistakes tab: empty deck explains how cards arrive '+JSON.stringify({btn:t.btn,go:t.go}));
// blunder the queen: 3.Qg4?? Bxg4
await E(()=>__dbg.newGame('w','rnbqkbnr/ppp2ppp/8/3pp3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',4,'us','ir'));await s(800);
await E(()=>__dbg.tryMove('d1','g4'));await wf(()=>__dbg.G().history().length>=2);await s(1500);
const h=await E(()=>__dbg.G().history());ok(h[0]==='Qg4'&&h[1]==='Bxg4','you blunder the queen and the AI takes it: '+h.join(' '));
await E(()=>__dbg.adapt.finish('b'));await s(3000);
await E(()=>document.getElementById('endcoach').click());await wf(()=>window.__mdAdd,null,240000);await s(500);
const add=await E(()=>window.__mdAdd);ok(add.n>=1,'Coach Review saves your mistakes to the deck '+JSON.stringify(add));
const deck=await E(()=>__dbg.md.load());const card=deck.cards.find(c=>c.played==='Qg4');ok(card&&card.best&&card.best!=='d1g4'&&card.box===0,'the Qg4 blunder is a card with a better move '+JSON.stringify(card&&{best:card.best,bestSan:card.bestSan,kind:card.kind,vs:card.vs}));
ok(await E(()=>/saved to your Mistake Deck/.test(document.querySelector('.comd')?.textContent||'')),'Coach Review shows the saved-to-deck note with Practise now');
// practise now -> review the card, answer with the blunder again (wrong), then the deck is clear for today
await E(()=>document.getElementById('comdgo').click());await wf(()=>__dbg.tac.state()&&__dbg.tac.state().theme==='deck'&&__dbg.tac.state().lock===false);
const st=await E(()=>__dbg.tac.state());ok(st.ms.length===1&&st.i===0,'practise opens the deck trainer on your position');
const first=st.id,firstCard=(await E(()=>__dbg.md.load())).cards.find(c=>c.id===first);
await E(c=>{__dbg.tryMove(c.played==='Qg4'?'d1':'x', c.played==='Qg4'?'g4':'x');},firstCard);
if(firstCard.played!=='Qg4'){await E(b=>__dbg.tryMove(b.slice(0,2),b.slice(2,4)),firstCard.best);}
await wf(id=>window.__tkLast&&window.__tkLast.id===id,first);const r1=await E(()=>window.__tkLast);
const d1=(await E(()=>__dbg.md.load())).cards.find(c=>c.id===first);
if(firstCard.played==='Qg4')ok(!r1.win&&d1.box===0&&d1.miss===1&&d1.due>Date.now()+20*3600e3,'repeating the blunder: not yet, back tomorrow');else ok(r1.win&&d1.box===1,'right answer moves the card to box 1');
ok(await E(()=>/BEST MOVE WAS|NEXT REVIEW/.test(document.body.innerText)),'feedback names the best move or next review');
await wf(()=>window.__mdClear===true||(__dbg.tac.state()&&__dbg.tac.state().lock===false&&__dbg.tac.state().id!==null),null,60000);
// inject a fresh due card and answer it right
await E(()=>{const d=JSON.parse(localStorage.getItem('usir.mdeck'));d.cards.unshift({id:'t1',fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',best:'a1a8',bestSan:'Ra8#',played:'Kf1',kind:'missed mate',loss:9000,vs:'IRAN',date:'2026-12-10',box:0,due:Date.now()-1,reps:0,miss:0});localStorage.setItem('usir.mdeck',JSON.stringify(d));window.__mdClear=false;});
await E(()=>__dbg.md.start());await wf(()=>__dbg.tac.state()&&__dbg.tac.state().id==='t1'&&__dbg.tac.state().lock===false);
await E(()=>__dbg.tryMove('a1','a8'));await wf(()=>window.__tkLast&&window.__tkLast.id==='t1');const r2=await E(()=>window.__tkLast);
const d2=(await E(()=>__dbg.md.load())).cards.find(c=>c.id==='t1');ok(r2.win&&d2.box===1&&d2.due>Date.now()+20*3600e3,'finding the mate: right, next review in 1 day');
ok(await E(()=>+(document.getElementById('end')?.style.opacity||0)<.3),'no end card after a deck mate');
await wf(()=>window.__mdClear===true,null,60000);ok(true,'deck clear message when nothing is due');
// tab shows stats
await E(()=>{__dbg.menu&&__dbg.menu();});await s(500);await E(()=>__dbg.md.tab());await s(400);
t=await E(()=>({rank:document.querySelector('#acrank')?.textContent,rows:document.querySelectorAll('#aclist [data-md]').length}));ok(t.rows>=2&&/MISTAKE DECK/.test(t.rank),'Mistakes tab lists the cards '+JSON.stringify(t));
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
