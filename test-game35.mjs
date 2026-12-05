// 0.35 full history across battle repels + powers: move list, review, replay record/seek/watch, multi-part PGN.
import {chromium} from 'playwright';import {Chess} from 'chess.js';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await E(()=>{localStorage.removeItem('usir.replays');const s=JSON.parse(localStorage.getItem('vcs.settings')||'{}');Object.assign(s,{battle:true,abil:true,cine:false});localStorage.setItem('vcs.settings',JSON.stringify(s));});
await p.reload();await wf(()=>window.__ready,null,180000);await sleep(1000);
const FEN='rnb1kbnr/pppp1ppp/8/4q3/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 1';
await E(()=>{window.__batFast=1;window.__batForce='d';});
await E(F=>__dbg.newGame('w',F,0,'us','ir'),FEN);await wf(()=>!__dbg.state().busy);await sleep(1500);
// settle: resolve any battle the AI starts, wait until it's our turn again
const settle=async()=>{for(let k=0;k<240;k++){const s=await E(()=>{if(__dbg.bat()){__dbg.batEnd();return 'bat';}const s=__dbg.state();return !s.busy&&s.turn==='w'&&!__dbg.bat()?'me':s.over?'over':'wait';});if(s==='me'||s==='over')return s;await sleep(500);}throw new Error('settle timeout');};
ok(await E(()=>__dbg.tryMove('d4','e5')),'dxe5 starts a battle');await wf(()=>!!__dbg.bat(),null,15000);await E(()=>__dbg.batEnd());await sleep(600);
let T=await E(()=>__dbg.tl());ok(T.length===1&&T[0].ev==='repel'&&T[0].san==='dxe5?','repel recorded in timeline: '+T.map(x=>x.san).join(' '));
await settle();
const PT=await E(()=>__dbg.powT('w'));await E(()=>__dbg.powArm());await sleep(200);ok(await E(q=>__dbg.powPick(q),PT[0]),'white uses its power on '+PT[0]);await sleep(600);
await settle();
const m=await E(()=>{const g=__dbg.G();const ms=g.moves({verbose:true}).filter(x=>!x.captured);return ms[0]&&[ms[0].from,ms[0].to];});await E(m=>__dbg.tryMove(m[0],m[1]),m);await sleep(500);
await settle();
T=await E(()=>__dbg.tl());const nev=T.filter(x=>x.ev).length;console.log(T.map(x=>x.san).join(' '));
ok(T.length>=6&&nev>=2&&T[0].ev==='repel'&&T.some(x=>x.ev==='power'),'full timeline keeps '+T.length+' entries incl. '+nev+' battle events');
ok(await E(n=>document.querySelectorAll('#moves .ev').length===n,nev),'move list shows the battle events');
ok(await E(()=>/dxe5\?/.test(document.getElementById('moves').textContent)&&document.querySelectorAll('#moves .mv:not(.ev)').length+document.querySelectorAll('#moves div').length>3),'move list keeps moves on both sides of the events');
// review the first move after the repel, then back to live
await E(()=>{const e=document.querySelector('#moves .mv[data-i="1"]');e&&e.click();});await sleep(800);ok(await E(()=>document.getElementById('review').style.display==='block'),'click an early entry opens review');
await E(()=>document.getElementById('rvlive').click());await sleep(500);
const pgn=await E(()=>__dbg.fullPGN());const parts=pgn.split(/\n\n(?=\[Event)/);ok(parts.length===nev+1,'PGN exported in '+parts.length+' parts');
let tot=0,valid=true;for(const t of parts){try{const g=new Chess();g.loadPgn(t);tot+=g.history().length;}catch(e){valid=false;console.log(e.message);}}
ok(valid&&tot===T.length-nev,'every PGN part loads in chess.js; '+tot+' moves total');ok(/repelled/.test(pgn),'PGN comments describe the repel');
const finalFen=await E(()=>__dbg.G().fen());
await E(()=>document.getElementById('bresign').click());await sleep(2500);
const L=await E(()=>__dbg.rp.list());ok(L.length===1&&L[0].moves.length===T.length&&typeof L[0].moves[0]==='object','replay stores all '+T.length+' steps incl. events');
await E(()=>__dbg.menu());await sleep(600);await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbrep'),p).click('#mbrep');await wf(()=>document.getElementById('mrep').classList.contains('on'));await sleep(800);
await p.click('#rpwatch');await wf(()=>__dbg.rp.state()&&document.body.classList.contains('rpl'),null,60000);
await E(()=>__dbg.rp.toggle());const pi=T.findIndex(x=>x.ev==='power');await E(k=>__dbg.rp.go(k),pi+1);await wf(()=>__dbg.rp.state().pend==null&&!__dbg.state().busy);
ok(await E(q=>!__dbg.G().get(q),PT[0]),'seek past the power: target '+PT[0]+' gone');
await E(n=>__dbg.rp.go(n),T.length);await wf(()=>__dbg.rp.state().pend==null&&!__dbg.state().busy);ok(await E(f=>__dbg.G().fen()===f,finalFen),'seek to end reproduces the final position');
await E(()=>__dbg.rp.go(0));await wf(()=>__dbg.rp.state().pend==null&&!__dbg.state().busy);await E(()=>__dbg.rp.toggle());
await wf(()=>__dbg.rp.state().i>=3,null,150000);ok(true,'watch plays through the repel and power');
await p.screenshot({path:'/workspace/v035-history.jpg',type:'jpeg',quality:85});
ok(errs.length===0,'no page errors '+errs.slice(0,3).join(';'));await b.close();
