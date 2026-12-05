// Full theatre battle through the normal game ending: real moves vs the engine, resign, battle report, return.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=true;const ck=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=false;};
await p.addInitScript(()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');localStorage.removeItem('usir.theatre');});
await p.goto('file://'+process.cwd()+'/game.html',{timeout:420000});await p.waitForFunction(()=>window.__ready,null,{timeout:420000});await p.evaluate(()=>document.getElementById('smenu').click());await p.waitForTimeout(2500);
await p.evaluate(()=>{__m4.cat(1);document.getElementById('mtheatre').click();});await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('.tnat[data-n="us"]').click());await p.waitForTimeout(400);
await p.evaluate(()=>{const s=__thea.state;s.res.us={oil:60,steel:60,funds:300};__thea.select(0);document.getElementById('traise').click();document.getElementById('traise').click();const a=s.armies[0];a.moved=false;s.own[1]='ru';__thea.state=s;__thea.select(0);document.getElementById('tsel').click();document.querySelector('#tmap .hx[data-i="1"] polygon').dispatchEvent(new MouseEvent('click',{bubbles:true}));});
await p.waitForFunction(()=>{const s=__dbg.state();return s.mode==='duel'&&!s.over&&s.turn==='w'&&!s.busy;},null,{timeout:120000});
ck('battle started from theatre',await p.evaluate(()=>!!__thea.state.pend&&__dbg.state().hist.length===0));
for(const [f,t] of [['e2','e4'],['g1','f3'],['f1','c4']]){await p.evaluate(([f,t])=>__dbg.tryMove(f,t),[f,t]);await p.waitForFunction(()=>{const s=__dbg.state();return s.turn==='w'&&!s.busy;},null,{timeout:180000});}
ck('real moves played vs engine',await p.evaluate(()=>__dbg.state().hist.length>=6));
await p.evaluate(()=>document.getElementById('bresign').click());
await p.waitForFunction(()=>__dbg.state().over&&document.getElementById('endnext').dataset.war,null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(2500);
ck('battle report from theatre',await p.evaluate(()=>/THEATRE MAP/.test(document.getElementById('endh').textContent)&&document.getElementById('endnext').textContent==='RETURN TO THEATRE MAP'));
ck('result applied: army weakened, no pending battle',await p.evaluate(()=>{const s=__thea.state;return !s.pend&&s.armies[0]?.str===1&&s.own[1]==='ru';}));
await p.screenshot({path:'/workspace/a54-report.jpg',type:'jpeg',quality:80});
await p.evaluate(()=>document.getElementById('endnext').click());await p.waitForTimeout(1500);
ck('returns to the theatre map',await p.evaluate(()=>document.getElementById('theatre').classList.contains('on')));
ck('no page errors',errs.length===0);if(errs.length)console.log(errs.slice(0,3));await b.close();process.exit(ok?0:1);
