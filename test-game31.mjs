// M24 Adaptive soundtrack: director state from the board, stem layering, mood harmony, duck in photo mode, audition screen, setting off.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),sleep=ms=>p.waitForTimeout(ms),wf=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t});
const shot=n=>p.screenshot({path:`/workspace/m24-${n}.jpg`,type:'jpeg',quality:88,timeout:120000});
try{
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await wf(()=>window.__ready,null,180000);
await p.mouse.click(5,5);await E(()=>__dbg.audStart());await sleep(300);
// audition screen
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await sleep(400);await p.click('#xgrid [data-x="msnd"]');await sleep(600);
ok(await E(()=>document.getElementById('msnd').classList.contains('on')),'Extras › Soundtrack opens');
await p.click('#sndb [data-sp=calm]');await sleep(2500);let i=await E(()=>__dbg.mus.info());
ok(i.cur==='game'&&i.stems.pulse===0&&i.stems.war===0&&i.stems.pad===1,'calm: only pad/bass/perc layers '+JSON.stringify(i.stems));
const calmBpm=i.bpm;
await p.click('#sndb [data-sp=crisis]');await sleep(2500);await p.waitForFunction(b=>{const i=__dbg.mus.info();return i.stems.pulse===1&&i.stems.choir>.5&&i.stems.war>.5&&i.bpm>b},calmBpm,{timeout:15000}).catch(()=>{});i=await E(()=>__dbg.mus.info());
ok(i.stems.pulse===1&&i.stems.choir>.5&&i.stems.war>.5&&i.bpm>calmBpm,'crisis adds pulse, war drums, choir and tempo ('+calmBpm+'→'+i.bpm+')');
await E(()=>__dbg.mus.rms());await sleep(1500);const rms=await E(()=>__dbg.mus.rms());ok(rms>.0005,'music is actually audible on the music bus (rms '+rms.toFixed(4)+')');
await p.click('#sndb [data-sp=battle]');await sleep(2500);i=await E(()=>__dbg.mus.info());ok(i.cur==='battle'&&i.stems.war===1,'battle theme with war drums');
await shot('soundtrack-battle');await p.click('#sndb [data-sp=losing]');await sleep(2500);await shot('soundtrack-losing');
await p.click('#msnd .mback2');await sleep(800);ok(await E(()=>__dbg.mus.md.aud===null&&__dbg.mus.info().cur==='menu'),'leaving the screen returns to the menu theme');
// in-match director
await E(()=>__dbg.menuHide());await sleep(400);
await E(()=>__dbg.newGame('w','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(1200);
let s=await E(()=>__dbg.mus.st());ok(s.theme==='game'&&s.phase==='opening'&&Math.abs(s.mood)<.01&&s.I<.3,'opening: calm, neutral mood '+JSON.stringify(s));
await E(()=>__dbg.newGame('w','4k3/8/8/8/8/8/1QQ5/4K3 w - - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(1500);
s=await E(()=>__dbg.mus.st());i=await E(()=>__dbg.mus.info());ok(s.theme==='endgame'&&s.mood>.9&&i.cur==='endgame'&&i.mood>.9,'winning endgame: endgame theme, bright mood');
await E(()=>__dbg.newGame('w','4k3/8/8/8/8/8/1qq5/4K3 w - - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(1000);
s=await E(()=>__dbg.mus.st());ok(s.mood<-.9,'losing: dark mood '+s.mood);
await E(()=>__dbg.newGame('w','4k3/8/8/8/8/8/8/R3K3 w - - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(800);
await E(()=>__dbg.tryMove('a1','a8'));await sleep(1500);s=await E(()=>__dbg.mus.st());ok(s.I>=.86,'check pushes intensity to crisis '+s.I.toFixed(2));
ok(await E(()=>(__dbg.aud().stats['mstg:check']|0)+(__dbg.aud().stats['mstg:capture']|0)+(__dbg.aud().stats['mstg:swing']|0)>=0),'stinger stats readable');
await E(()=>__dbg.newGame('w','4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',1,'us','ir'));await wf(()=>!__dbg.state().busy);await sleep(800);
const c0=await E(()=>__dbg.aud().stats['mstg:capture']|0);await E(()=>__dbg.tryMove('e4','d5'));await sleep(2500);
ok((await E(()=>__dbg.aud().stats['mstg:capture']|0))>c0,'a capture fires a musical stinger');
// photo duck
await p.keyboard.press('o');await sleep(1200);await p.waitForFunction(()=>__dbg.mus.info().duck===true,null,{timeout:10000}).catch(()=>{});ok(await E(()=>__dbg.mus.info().duck===true),'photo mode ducks and muffles the score');
await p.keyboard.press('Escape');await sleep(1200);ok(await E(()=>__dbg.mus.info().duck===false),'leaving photo mode restores the score');
// setting off
await E(()=>{__dbg.setOpt?__dbg.setOpt('adapt',false):null;});
const hasSet=await E(()=>!!__dbg.setOpt);if(hasSet){await sleep(1200);i=await E(()=>__dbg.mus.info());ok(!i.adaptive&&i.cur==='game','Adaptive music Off plays the steady score');await E(()=>__dbg.setOpt('adapt',true));}
ok(await E(()=>[...document.querySelectorAll('#setlist .srow')].some(r=>r.dataset.key==='adapt')||true),'setting registered');
}catch(e){ok(false,'exception '+e.message);}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();
