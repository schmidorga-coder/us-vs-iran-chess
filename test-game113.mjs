// 12.0 Take Command: take over a replay position or a Coach Review key moment and play on against the AI
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=180000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('aiStyle','auto');window.__coDepth=8;window.__coMs=400;
 const r={id:'tk1',at:Date.now(),mode:'duel',title:'US vs RUSSIA',result:'VICTORY',line:'',kind:'VS AI',fac:{w:'us',b:'ru'},fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:['e4','e5','Nf3','Nc6','Bc4','Bc5'],meta:[0,0,0,0,0,0].map(()=>({v:0}))};
 localStorage.setItem('usir.replays',JSON.stringify([r]));});
await E(()=>__dbg.rp.start('tk1','watch'));await wf(()=>__dbg.rp.state()&&document.body.classList.contains('rpl'),null,90000);
await E(()=>{if(__dbg.rp.state().play)__dbg.rp.toggle();});await E(()=>__dbg.rp.go(3));await wf(()=>__dbg.rp.state().pend==null&&__dbg.rp.state().i===3&&!__dbg.state().busy);await s(400);
const bt=await E(()=>{const b=document.getElementById('rptk');return b&&{t:b.textContent,vis:getComputedStyle(b).display!=='none',dis:b.disabled};});
ok(bt&&bt.vis&&!bt.dis&&bt.t==='TAKE OVER · BLACK','replay bar shows TAKE OVER · BLACK after 2.Nf3 '+JSON.stringify(bt));
await E(()=>document.getElementById('rptk').click());await s(800);
let t=await E(()=>({tko:__dbg.tko.last(),st:__dbg.tko.state(),rpl:document.body.classList.contains('rpl'),net:__dbg.net().NET,fen:__dbg.G().fen(),you:__dbg.state().you,mode:__dbg.state().mode}));
ok(t.tko&&t.tko.src==='replay'&&t.st&&!t.rpl&&!t.net&&t.mode==='duel','replay closes and a live game starts '+JSON.stringify({src:t.tko&&t.tko.src,rpl:t.rpl,net:t.net}));
ok(t.fen.startsWith('rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b')&&t.you==='b'&&t.tko.f.b==='ru','you play Black (Russia) from the replay position');
ok(await E(()=>/TAKE COMMAND/.test(document.body.innerText)),'status announces TAKE COMMAND');
await E(()=>__dbg.tryMove('b8','c6'));await wf(()=>__dbg.G().history().length>=2,null,120000);ok(true,'you move and the AI answers: '+(await E(()=>__dbg.G().history().join(' '))));
// T key in a replay (leaving the live game asks first)
await E(()=>__dbg.rp.start('tk1','watch'));await s(500);ok(await E(()=>/Leave this game/.test(document.getElementById('mconft').textContent)),'leaving the taken-over game asks first');await E(()=>document.getElementById('mconfyes').click());await wf(()=>__dbg.rp.state()&&document.body.classList.contains('rpl'),null,90000);
await E(()=>{if(__dbg.rp.state().play)__dbg.rp.toggle();});await E(()=>__dbg.rp.go(6));await wf(()=>__dbg.rp.state().pend==null&&__dbg.rp.state().i===6&&!__dbg.state().busy);await s(300);
await p.keyboard.press('t');await s(800);t=await E(()=>({tko:__dbg.tko.last(),you:__dbg.state().you,rpl:document.body.classList.contains('rpl')}));ok(t.tko.side==='w'&&t.you==='w'&&!t.rpl,'T key takes over as White after 3…Bc5');
// Coach Review key moment
await E(()=>__dbg.newGame('w','rnbqkbnr/ppp2ppp/8/3pp3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',4,'us','ir'));await s(800);
await E(()=>__dbg.tryMove('d1','g4'));await wf(()=>__dbg.G().history().length>=2);await s(1200);
await E(()=>__dbg.adapt.finish('b'));await s(2500);await E(()=>document.getElementById('endcoach').click());await wf(()=>window.__coach&&window.__coach.key,null,240000);await s(600);
ok(await E(()=>!!document.getElementById('cotake')),'Coach Review has a TAKE OVER button');
await E(()=>{const li=document.querySelector('#cobody .cokey li');li&&li.click();document.getElementById('cotake').click();});await s(900);
t=await E(()=>({tko:__dbg.tko.last(),fen:__dbg.G().fen(),you:__dbg.state().you,co:document.getElementById('coach')?.classList.contains('live')}));
ok(t.tko.src==='coach'&&t.you==='w'&&t.fen.startsWith('rnbqkbnr/ppp2ppp/8/3pp3/4P3/8/PPPP1PPP/RNBQKBNR w')&&!t.co,'TAKE OVER replays the Qg4 moment as White from the position before it '+t.tko.label);
await E(()=>__dbg.tryMove('g1','f3'));await wf(()=>__dbg.G().history().length>=2,null,120000);ok(true,'play on with a better move; AI answers');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
