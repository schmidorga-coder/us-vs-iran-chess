// 2.10 Board Vision: pure helpers, all four drills, scoring/penalties, flip/coordinates, keyboard, end card + saved bests, Esc back to Extras, German
import {chromium} from 'playwright';import * as V from './src/vision.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
ok(!V.isLight('a1')&&V.isLight('h1')&&V.isLight('e4')&&!V.isLight('d4')&&!V.isLight('h8'),'square colours: a1/d4/h8 dark, h1/e4 light');
ok(V.knightDist('a1','h8')===6&&V.knightDist('a1','b3')===1&&V.knightDist('e4','e4')===0&&V.knightDist('a1','b2')===4,'knight distances (BFS)');
ok(V.knightHops('a1').sort().join()==='b3,c2'&&V.knightHops('e4').length===8,'knight hops stay on the board');
{const R=V.rng(7);let good=true,prev=null;for(let i=0;i<300;i++){for(const m of ['find','name','color','knight']){const q=V.question(m,R,prev&&prev.mode===m?prev:null);
 if(m==='name'&&!(q.opts.length===4&&new Set(q.opts).size===4&&q.opts.includes(q.sq)))good=false;
 if(m==='knight'&&!(q.dist>=2&&q.dist<=4&&V.knightDist(q.from,q.sq)===q.dist))good=false;
 if(m==='color'&&q.light!==V.isLight(q.sq))good=false;prev=q;}}ok(good,'1200 generated questions are well formed');}
{const a=V.rng(3),b=V.rng(3);ok([1,2,3,4,5].every(()=>a()===b()),'seeded RNG is reproducible');}
ok(V.goodHop('a1','b3','c5',2)&&!V.goodHop('a1','c2','c5',2)&&!V.goodHop('a1','a2','c5',2),'a hop must keep a shortest route');
ok(V.worth({mode:'knight',dist:3})===3&&V.worth({mode:'find'})===1,'knight routes are worth their length');
{const ls=new Map();const L={getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))};const r1=V.record(L,'find','w',12,12,1),r2=V.record(L,'find','w',9,9,0),r3=V.record(L,'find','b',5,5,0);
 ok(r1.newBest&&r1.best===12&&!r2.newBest&&r2.best===12&&r2.runs===2&&r3.newBest&&r3.best===5,'bests are kept per drill and per side');}
ok(typeof V.grade('find',40)==='string'&&V.grade('find',0)==='STUDENT','grades');

const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('lang','en');localStorage.removeItem('usir.vision');});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(700);ok(await E(()=>!!document.querySelector('#xgrid [data-x=mvis]')),'Board Vision tile in Extras');
await p.click('[data-x=mvis]');await s(900);
const st=()=>E(()=>__dbg.vis.state());const sqBox=async q=>{const r=await p.locator(`#vboard>i[data-sq="${q}"]`).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
ok(await E(()=>document.getElementById('mvis').classList.contains('on')&&document.querySelectorAll('#vmodes .vmc').length===4&&document.querySelectorAll('#vboard>i').length===64),'screen shows four drills and a 64-square board');
ok(await E(()=>document.querySelector('#vboard>i').dataset.sq==='a8'&&document.querySelector('#vboard>i:last-child').dataset.sq==='h1'),'white view: a8 top-left, h1 bottom-right');
// find
console.log('AE',await E(()=>{const a=document.activeElement;return a.tagName+'#'+a.id+'.'+a.className+' in '+((a.parentElement&&a.parentElement.closest('[id]'))||{}).id}));await E(()=>{__dbg.vis.seed(11);__dbg.vis.fast(true);});await p.keyboard.press('Enter');await s(300);let S=await st();
ok(S.on&&S.mode==='find'&&S.q&&S.q.sq,'Enter starts Find the Square '+JSON.stringify(S));
ok(await E(()=>document.querySelector('#vprompt b').textContent)===S.q.sq,'prompt shows the coordinate '+S.q.sq);
let [x,y]=await sqBox(S.q.sq);await p.mouse.click(x,y);await s(200);let S2=await st();ok(S2.score===1&&S2.right===1&&S2.streak===1&&S2.q.sq!==S.q.sq,'clicking the right square scores and moves on');
await E(()=>__dbg.vis.fast(false));const wrongSq=S2.q.sq==='a1'?'b1':'a1';const before=S2.ms;[x,y]=await sqBox(wrongSq);await p.mouse.click(x,y);await s(100);let S3=await st();
ok(S3.wrong===1&&S3.streak===0&&before-S3.ms>1900,'a wrong click resets the streak and costs two seconds ('+Math.round(before-S3.ms)+'ms)');
ok(await E(()=>document.querySelector('#vboard>i.bad')!=null),'the wrong square flashes red');await E(()=>__dbg.vis.fast(true));
ok(await E(()=>document.querySelectorAll('#vmodes .vmc[disabled]').length===4),'drill list is locked during a run');
await p.keyboard.press('Escape');await s(300);ok(!(await st()).on&&await E(()=>document.getElementById('mvis').classList.contains('on')),'Esc stops the run and stays on the screen');
// flip + coords
await p.keyboard.press('f');await s(200);ok((await st()).side==='b'&&await E(()=>document.querySelector('#vboard>i').dataset.sq==='h1'),'F flips to the black view (h1 top-left)');
await p.keyboard.press('c');await s(200);ok(!(await st()).coords&&await E(()=>document.getElementById('mvis').classList.contains('nocoord')&&getComputedStyle(document.querySelector('#vboard u')).display==='none'),'C hides the coordinates');
await p.keyboard.press('c');await p.keyboard.press('f');await s(200);ok((await st()).coords&&(await st()).side==='w','C and F toggle back');
// name
await p.keyboard.press('ArrowDown');await s(200);ok((await st()).mode==='name','↓ selects Name the Square');
await E(()=>__dbg.vis.seed(5));await p.keyboard.press('Enter');await s(300);S=await st();
ok(await E(q=>document.querySelector(`#vboard>i[data-sq="${q}"]`).classList.contains('tg'),S.q.sq)&&await E(()=>document.querySelectorAll('#vans [data-va]').length)===4,'the target glows and four answers are offered');
await p.keyboard.press(String(S.q.opts.indexOf(S.q.sq)+1));await s(200);S2=await st();ok(S2.score===1,'number key picks the right name');
await p.click(`#vans [data-va="${S2.q.opts.find(o=>o!==S2.q.sq)}"]`);await s(200);ok((await st()).wrong===1,'clicking a wrong name counts as a miss');
// color
await p.keyboard.press('Escape');await s(200);await p.keyboard.press('ArrowDown');await E(()=>__dbg.vis.seed(9));await p.keyboard.press('Enter');await s(300);S=await st();
ok(S.mode==='color'&&await E(()=>document.getElementById('vboard').classList.contains('blind')&&getComputedStyle(document.getElementById('vblind')).display!=='none'),'Light or Dark hides the board');
ok(await E(()=>document.querySelector('#vblind b').textContent)===S.q.sq,'blindfold card shows the coordinate');
let sc=0;for(let i=0;i<6;i++){S=await st();await p.keyboard.press(S.q.light?'l':'d');sc++;}await s(200);ok((await st()).score===sc,'L / D answer correctly six times ('+(await st()).score+')');
S=await st();await p.keyboard.press(S.q.light?'ArrowRight':'ArrowLeft');await s(100);ok((await st()).wrong===1,'arrow keys answer too (a deliberate miss)');
// knight
await p.keyboard.press('Escape');await s(200);await p.keyboard.press('ArrowDown');await E(()=>__dbg.vis.seed(21));await p.keyboard.press('Enter');await s(300);S=await st();
ok(S.mode==='knight'&&S.kn===S.q.from&&S.left===S.q.dist&&await E(()=>document.querySelector('#vboard>i.kn')&&document.querySelector('#vboard>i.fg')&&document.querySelectorAll('#vboard>i.hop').length>=2),'knight, flag and hop markers on the board');
ok(/REACH THE FLAG · \d JUMPS? LEFT/.test(await E(()=>document.querySelector('#vprompt small').textContent)),'prompt counts jumps left');
const bad=V.knightHops(S.kn).find(h=>!V.goodHop(S.kn,h,S.q.sq,S.left));if(bad){[x,y]=await sqBox(bad);await p.mouse.click(x,y);await s(150);ok((await st()).wrong===1&&(await st()).kn===S.kn,'a detour hop is refused');}else ok(true,'(no detour hop available)');
const dist=S.q.dist;for(let i=0;i<dist;i++){const T=await st();const h=V.knightHops(T.kn).find(h=>V.goodHop(T.kn,h,T.q.sq,T.left));[x,y]=await sqBox(h);await p.mouse.click(x,y);await s(150);}
S2=await st();ok(S2.score===dist&&S2.right===1&&S2.kn===S2.q.from,'shortest route scores its length ('+dist+') and a new route begins');
// finish by the clock
await E(()=>__dbg.vis.setLeft(300));await p.waitForFunction(()=>__dbg.vis.state().done,null,{timeout:10000});S=await st();
ok(S.done&&S.rec&&S.rec.best===dist&&S.rec.newBest,'time running out ends the run and saves a new best');
ok(await E(()=>document.getElementById('vend').classList.contains('on')&&/NEW BEST/.test(document.getElementById('vend').textContent)&&/KNIGHT ROUTES/.test(document.getElementById('vend').textContent)),'end card with grade and NEW BEST');
ok(await E(()=>JSON.parse(localStorage.getItem('usir.vision'))['knight-w'].best)===dist&&await E(()=>document.querySelector('#vmodes .vmc[data-vm="3"] span b').textContent)===String(dist),'best stored and shown on the drill card');
await p.screenshot({path:'shots/t69-end.png'});
await p.click('#vagain');await s(300);ok((await st()).on&&!(await st()).done,'PLAY AGAIN restarts');await p.keyboard.press('Escape');await s(200);
// German
await E(()=>__dbg.setOpt('lang','de'));await s(800);await E(()=>{__dbg.vis.seed(21);__dbg.vis.start();});await s(500);
let L=await E(()=>({h:document.querySelector('#mvis h2,#mvis .ptitle,#mvis h1')?.textContent||'',t:document.getElementById('mvis').textContent,pr:document.querySelector('#vprompt small').textContent}));
ok(/BRETTBLICK|Brettblick/.test(L.t)&&/SPRINGERWEGE|Springerwege/.test(L.t)&&/ZUR FLAGGE · NOCH \d SPR/.test(L.pr)&&/GENAUIGKEIT/.test(L.t)&&/STOPP/.test(L.t),'German screen '+L.pr);
await p.screenshot({path:'shots/t69-de.png'});
await E(()=>__dbg.vis.finish());await s(300);await E(()=>__dbg.setOpt('lang','en'));await s(300);
// Esc returns to the Extras hub
await p.keyboard.press('Escape');await s(300);await p.keyboard.press('Escape');await s(800);ok(await E(()=>document.getElementById('mext').classList.contains('on')),'Esc goes back to the Extras hub');
await p.keyboard.press('Escape');await s(800);ok(await E(()=>!document.getElementById('mext').classList.contains('on')),'Esc again leaves Extras');
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
console.log('P='+P+' F='+F);await b.close();process.exit(F?1:0);
