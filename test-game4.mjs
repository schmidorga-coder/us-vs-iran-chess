import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});const p=await ctx.newPage();p.setDefaultTimeout(120000);const errs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
await p.goto('file://'+process.cwd()+'/game.html');await p.waitForFunction(()=>window.__ready,null,{timeout:90000});
await p.evaluate(()=>localStorage.clear());
const click=async sq=>{const c=await p.evaluate(s=>__dbg.scr(s),sq);await p.mouse.click(c.x,c.y);await p.waitForTimeout(120);};
const idle=(pred='true',t=120000)=>p.waitForFunction(new Function('const s=__dbg.state();return !s.busy&&('+pred+')'),null,{timeout:t});
// ---------- 1v1 premove via real clicks ----------
await p.evaluate(()=>{__dbg.newGame('w',null,4,'us','ir');__dbg.top();});await p.waitForTimeout(800);
await click('e2');await click('e4');
await p.waitForFunction(()=>__dbg.state().turn==='b');
await click('g1');await click('f3');
const pq=await p.evaluate(()=>__dbg.pre());ok(pq&&pq.from==='g1'&&pq.to==='f3','premove queued by clicks during AI turn '+JSON.stringify(pq));
await p.screenshot({path:'game4-premove.png'});
await idle("s.hist.length>=3",120000);
const h=await p.evaluate(()=>__dbg.state().hist);ok(h[2]==='Nf3','premove executed instantly on my turn: '+h.join(' '));
// discard illegal premove: queue e4-e5 when pawn will be blocked? use impossible capture-style: queue a1-a5 (rook blocked)
await idle("s.turn==='w'");await p.evaluate(()=>__dbg.tryMove('d2','d3'));await p.waitForFunction(()=>__dbg.state().turn==='b');
await p.evaluate(()=>__dbg.setPre('a1','a5'));await idle("s.turn==='w'");await p.waitForTimeout(200);
{const hh=await p.evaluate(()=>__dbg.state().hist),pp=await p.evaluate(()=>__dbg.pre());ok(!pp&&hh.length===6,'illegal premove discarded '+hh.join(' ')+' '+JSON.stringify(pp));}
// cancel by right click
await p.evaluate(()=>__dbg.tryMove('c2','c3'));await p.waitForFunction(()=>__dbg.state().turn==='b');await click('b1');await click('d2');
const c0=await p.evaluate(()=>!!__dbg.pre());const cc=await p.evaluate(()=>__dbg.scr('e4'));await p.mouse.click(cc.x,cc.y,{button:'right'});await p.waitForTimeout(100);
ok(c0&&!(await p.evaluate(()=>__dbg.pre())),'right-click cancels premove');
await idle("s.turn==='w'");await p.evaluate(()=>{__dbg.setPre('b1','d2');dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));});ok(!(await p.evaluate(()=>__dbg.pre())),'Esc cancels premove');
ok(!(await p.evaluate(()=>document.getElementById('keys').classList.contains('live'))),'Esc on premove does not open menu');
// ---------- 2v2 castling ----------
const setup=await p.evaluate(()=>{const b=__dbg.F4.initial();for(const i of [8,9,4,5,6])b[i]=0;const out=[];b.forEach((v,i)=>{if(v)out.push([i,v]);});return out;});
await p.evaluate(s=>{__dbg.newTeam(['us','ir','ru','cn'],s,0,0);},setup);await p.waitForTimeout(500);
const lg=await p.evaluate(()=>__dbg.lg().filter(m=>(m>>8)===7).map(m=>m&255));ok(lg.includes(9)&&lg.includes(5),'2v2 king can castle both sides '+lg);
ok(JSON.stringify(await p.evaluate(()=>__dbg.castleRights()))==='[3,3,3,3]','castling rights present');
await p.evaluate(()=>{__dbg.top();});await p.waitForTimeout(300);
console.log('dbg',await p.evaluate(()=>{const s=__dbg.state(),c=__dbg.scr(7),e=document.elementFromPoint(c.x,c.y);return JSON.stringify({busy:s.busy,over:s.over,t:s.turn4,el:e.tagName+e.id+e.className,keys:document.getElementById('keys').className,pre:__dbg.pre(),ps:__dbg.psel()})}));
await click(7);console.log('psel',await p.evaluate(()=>__dbg.psel()));await click(9);
let st=await p.evaluate(()=>__dbg.state());ok(st.moves4[0]==='0:O-O','castle via click king then destination: '+st.moves4[0]);
const bd=await p.evaluate(()=>{const B=__dbg.F4;return null;});
await p.evaluate(()=>{__dbg.cam([2.5,5,1.5],[0.5,0,6]);});await p.waitForTimeout(1500);await p.screenshot({path:'game4-castle-2v2.png'});
const rk=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('vcs.save'));return {k:s.b[9],r:s.b[8],rights:s.b.slice(196)};});
ok(rk.k===6&&rk.r===4&&rk.rights[0]===0,'king/rook placed and rights cleared, saved '+JSON.stringify(rk));
// attacked pass square blocks
const s2=setup.filter(([i])=>i!==22).concat([[5*14+8,10]]);await p.evaluate(s=>__dbg.newTeam(['us','ir','ru','cn'],s,0,0),s2);
const lg2=await p.evaluate(()=>__dbg.lg().filter(m=>(m>>8)===7).map(m=>m&255));ok(!lg2.includes(9)&&lg2.includes(5),'cannot castle through attacked square '+lg2);
// in check blocks
const s3=setup.filter(([i])=>i!==21).concat([[5*14+7,10]]);await p.evaluate(s=>__dbg.newTeam(['us','ir','ru','cn'],s,0,0),s3);
const lg3=await p.evaluate(()=>__dbg.lg().filter(m=>(m>>8)===7).map(m=>m&255));ok(!lg3.includes(9)&&!lg3.includes(5),'cannot castle out of check '+lg3);
// moved king loses rights; save/resume keeps rights
await p.evaluate(s=>__dbg.newTeam(['us','ir','ru','cn'],s,0,0),setup);await p.waitForTimeout(300);await p.evaluate(()=>__dbg.move4(7,8));
await idle('s.turn4===0',180000);ok((await p.evaluate(()=>__dbg.castleRights()))[0]===0,'king move clears rights');
await p.reload();await p.waitForFunction(()=>window.__ready,null,{timeout:90000});await p.evaluate(()=>__dbg.resume());await p.waitForTimeout(800);
const rr=await p.evaluate(()=>__dbg.castleRights());ok(rr.length===4&&rr[0]===0&&rr[2]===3,'resume keeps castling rights '+rr);
// AI castles when it is the only sensible move? check engine handles castle moves in search
const aiOk=await p.evaluate(()=>{const F=__dbg.F4,b=F.initial();for(const i of [8,9])b[i]=0;const m=F.best(b,0,2);return m!=null;});ok(aiOk,'AI search runs with castling moves');
// ---------- 2v2 premove across bot turns ----------
await p.evaluate(()=>__dbg.newTeam(['us','ir','ru','cn'],null,0,0));await p.waitForTimeout(300);
await p.evaluate(()=>__dbg.move4(1*14+5,3*14+5));await p.waitForFunction(()=>__dbg.state().turn4===1);
await p.evaluate(()=>{__dbg.top();});await p.waitForTimeout(200);for(let k=0;k<3;k++){await click(4);await click(2*14+5);if(await p.waitForFunction(()=>__dbg.pre(),null,{timeout:3000}).then(()=>1,()=>0))break;await p.mouse.click(5,5,{button:'right'});}
await p.waitForFunction(()=>__dbg.pre(),null,{timeout:5000}).catch(()=>{});const pq4=await p.evaluate(()=>__dbg.pre());ok(pq4&&pq4.to===33,'2v2 premove queued during bot turns '+JSON.stringify(pq4));
await idle('s.moves4.length>=5',240000);st=await p.evaluate(()=>__dbg.state());ok(/^0:N/.test(st.moves4[4]),'2v2 premove fired after three bot turns: '+st.moves4[4]);
// ---------- 2v2 review ----------
await idle('s.turn4===0&&s.moves4.length>=8',240000).catch(()=>{});
await p.evaluate(()=>__dbg.review(2));await p.waitForTimeout(800);
ok(await p.evaluate(()=>document.getElementById('review').style.display==='block'&&document.querySelector('#moves .mv.cur')?.dataset.i==='2'),'2v2 review via index');
await p.screenshot({path:'game4-review-2v2.png'});
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.querySelector('#moves .mv.cur')?.dataset.i==='1'),'arrow key steps back');
const n4=await p.evaluate(()=>__dbg.state().moves4.length);await p.evaluate(()=>document.querySelector('#moves .mv[data-i="0"]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelector('#moves .mv.cur')?.dataset.i==='0'),'click move list to review');
ok(!(await p.evaluate(()=>__dbg.move4(1*14+6,2*14+6))),'review is read-only');
await p.evaluate(()=>__dbg.live());ok(await p.evaluate(()=>document.getElementById('review').style.display==='none'),'2v2 back to live');
ok((await p.evaluate(()=>__dbg.state().moves4.length))===n4,'no moves lost in review');
console.log(errs.length?errs.join('\n'):'no console errors/warnings');ok(!errs.length,'console clean');
await b.close();
