// 2.11 Memory Trainer: pure helpers, study -> rebuild -> result flow, mouse + keyboard building, scoring marks, saved bests, Esc handling, German, Extras grid
import {chromium} from 'playwright';import {Chess} from 'chess.js';import * as MG from './src/classics.mjs';import * as M from './src/memory.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const pool=M.pool(Chess,MG.GAMES,MG.parse);
ok(pool.length>200&&pool.every(x=>M.count(x.board)<=32&&x.ply>=8),'position pool from the classic games ('+pool.length+')');
{const R=M.rng(5);let good=true;for(const L of M.LEVELS)for(let i=0;i<60;i++){const q=M.pick(pool,L,R,null);const v=Object.values(q.board);const n=M.count(q.board);
 if(!(v.filter(c=>c==='wK').length===1&&v.filter(c=>c==='bK').length===1))good=false;if(n>L.n)good=false;if(L.n<=12&&n!==L.n)good=false;}
 ok(good,'every level keeps both kings and the right number of pieces');}
{const R=M.rng(9);let a=M.pick(pool,'officer',R,null),rep=0;for(let i=0;i<40;i++){const b=M.pick(pool,'officer',R,a.key);if(b.key===a.key)rep++;a=b;}ok(rep===0,'a new position never repeats the previous one');}
ok(M.moveLabel(35,'Ba8')==='18. Ba8'&&M.moveLabel(36,'Ba8')==='18… Ba8','move labels');
{const t={e1:'wK',e8:'bK',d4:'wP',c6:'bN'};const r=M.score(t,{e1:'wK',e8:'bK',d4:'wN',h1:'wR'});
 ok(r.right===2&&r.wrong===2&&r.missing===2&&r.marks.e1==='ok'&&r.marks.d4==='bad'&&r.marks.h1==='bad'&&r.marks.c6==='miss'&&r.pct===25&&!r.perfect,'scoring: right / wrong / missing and the accuracy formula');
 const p=M.score(t,{...t});ok(p.pct===100&&p.perfect,'a perfect rebuild');ok(M.score(t,{a1:'wQ',a2:'wQ',a3:'wQ',a4:'wQ',a5:'wQ'}).pct===0,'accuracy never goes below zero');}
ok(M.grade(100)==='PHOTOGRAPHIC'&&M.grade(90)==='GRANDMASTER'&&M.grade(70)==='MASTER'&&M.grade(10)==='STUDENT','grades');
{const ls=new Map();const L={getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))};const a=M.record(L,'recruit',{pct:60,perfect:false},5000),b=M.record(L,'recruit',{pct:40,perfect:false},5000),c=M.record(L,'recruit',{pct:100,perfect:true},4000),d=M.record(L,'recruit',{pct:100,perfect:true},2500);
 ok(a.newBest&&!b.newBest&&b.best===60&&c.newBest&&c.best===100&&c.fastBest&&d.fastBest&&d.fast===2500&&d.runs===4&&d.perfect===2,'saved bests, runs, perfects and fastest perfect');}

const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('lang','en');localStorage.removeItem('usir.memory');});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mbext'),p).click('#mbext');await s(800);
const G=await E(()=>{const g=document.getElementById('xgrid');const cs=getComputedStyle(g).gridTemplateColumns.split(' ').length;const r=g.getBoundingClientRect(),pr=document.querySelector('#mext .pfoot')?.getBoundingClientRect();const cards=[...g.children].map(c=>c.getBoundingClientRect());const t=[...g.querySelectorAll('.mpc>span')].every(x=>x.scrollWidth<=x.clientWidth+2);return {n:g.children.length,cs,bottom:Math.max(...cards.map(c=>c.bottom)),foot:pr?pr.top:9999,t};});
ok(G.n===11&&G.cs===6&&G.bottom<=G.foot&&G.t,'Extras: 11 cards in six columns, nothing cut off, titles fit ('+JSON.stringify(G)+')');
ok(await E(()=>!!document.querySelector('#xgrid [data-x=mmem]')),'Memory Trainer tile in Extras');
await p.click('[data-x=mmem]');await s(900);
const st=()=>E(()=>__dbg.mem.state());const sqBox=async q=>{const r=await p.locator(`#pmboard>i[data-sq="${q}"]`).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
let S=await st();ok(S.ph==='idle'&&S.lvl==='recruit'&&await E(()=>document.querySelectorAll('#pmmodes .vmc').length===5),'opens idle on Recruit with five levels');
ok(await E(()=>document.activeElement&&document.activeElement.classList.contains('vmc')),'the selected level is focused');
await p.keyboard.press('ArrowDown');await s(150);await p.keyboard.press('ArrowDown');await s(150);S=await st();ok(S.lvl==='officer','↓ chooses the level');
await p.keyboard.press('ArrowUp');await s(150);S=await st();ok(S.lvl==='sergeant','↑ chooses the level');
await E(()=>__dbg.mem.seed(11));await p.keyboard.press('Enter');await s(400);S=await st();
ok(S.ph==='study'&&S.q&&Object.keys(S.q.board).length===8&&S.left>12000&&S.left<=15000,'Enter starts a 15 s study of 8 pieces');
ok(await E(()=>{const q=__dbg.mem.state().q;return Object.entries(q.board).every(([s,c])=>document.querySelector(`#pmboard>i[data-sq="${s}"]`).textContent.trim().length>0)&&document.getElementById('pmsrc').textContent.includes('AFTER');}),'study shows the position and its source game');
ok(await E(()=>[...document.querySelectorAll('#pmmodes .vmc')].every(b=>b.disabled)),'levels are locked during a run');
await E(()=>__dbg.mem.setLeft(300));await s(1200);S=await st();ok(S.ph==='build'&&Object.keys(S.built).length===0,'the study clock runs out into the rebuild phase on an empty board');
ok(await E(()=>document.querySelectorAll('#pmpal [data-pmp]').length>=14),'the piece palette is shown');
const tgt=S.q.board;const sqs=Object.keys(tgt);
// keyboard piece choice + mouse placement
let c0=tgt[sqs[0]];await p.keyboard.press(c0[0]==='b'?'Shift+'+c0[1]:c0[1].toLowerCase());await s(100);S=await st();ok(S.sel===c0,'K Q R B N P keys pick the piece (Shift for black): '+c0);
let [x,y]=await sqBox(sqs[0]);await p.mouse.click(x,y);await s(150);S=await st();ok(S.built[sqs[0]]===c0,'clicking a square places the piece');
await p.mouse.click(x,y);await s(150);S=await st();ok(!S.built[sqs[0]],'clicking the same piece again removes it');
await p.mouse.click(x,y);await s(100);await p.mouse.click(x,y,{button:'right'});await s(150);S=await st();ok(!S.built[sqs[0]],'right-click erases');
// palette click
const c1=tgt[sqs[1]];await p.click(`#pmpal [data-pmp="${c1}"]`);await s(100);[x,y]=await sqBox(sqs[1]);await p.mouse.click(x,y);await s(150);S=await st();ok(S.built[sqs[1]]===c1,'palette click then board click');
await p.keyboard.press('x');await s(100);S=await st();ok(S.sel==='x','X picks the eraser');await p.mouse.click(x,y);await s(150);S=await st();ok(!S.built[sqs[1]],'the eraser removes a piece');
// build everything except one, plus one wrong piece
await E(sq=>{const q=__dbg.mem.state().q;sq.slice(1).forEach(s=>__dbg.mem.place(s,q.board[s]));},sqs);
const empty=['a1','h1','a8','h8','d5','e5','a4','h4'].find(z=>!tgt[z]);await E(z=>__dbg.mem.place(z,'wQ'),empty);
await p.mouse.move(5,5);await p.keyboard.press('Enter');await s(500);S=await st();
ok(S.ph==='result'&&S.res.right===7&&S.res.wrong===1&&S.res.missing===1&&S.res.pct===Math.round(100*(7-.5)/8),'Enter checks: 7 right, 1 wrong, 1 missing → '+S.res.pct+'%');
const R=await E(()=>({ok:document.querySelectorAll('#pmboard>i.ok').length,bad:document.querySelectorAll('#pmboard>i.bad').length,miss:document.querySelectorAll('#pmboard>i.miss').length,big:document.getElementById('pmbig').textContent,t:document.getElementById('mmem').textContent}));
ok(R.ok===7&&R.bad===1&&R.miss===1,'the board marks correct, wrong and missed squares');
ok(/\d+%/.test(R.big)&&/ACCURACY · /.test(R.t)&&/NEW BEST/.test(R.t),'result shows accuracy, grade and NEW BEST');
let rec=await E(()=>__dbg.mem.rec());ok(rec.sergeant&&rec.sergeant.best===S.res.pct&&rec.sergeant.runs===1,'best is saved on this PC');
ok(await E(()=>/\d+%/.test(document.querySelector('#pmmodes .vmc.on').textContent)),'the level card shows the saved best');
await p.screenshot({path:'shots/t70-result.png'});
// next position: perfect + fastest
await p.click('#pmnext');await s(400);S=await st();ok(S.ph==='study'&&S.q.key!==rec.key,'NEXT POSITION starts another study');
await p.keyboard.press('Enter');await s(300);S=await st();ok(S.ph==='build','Enter during study = READY · REBUILD');
await E(()=>{const q=__dbg.mem.state().q;for(const s in q.board)__dbg.mem.place(s,q.board[s]);});await p.click('#pmcheck');await s(500);S=await st();
ok(S.ph==='result'&&S.res.perfect&&S.res.pct===100&&S.rec.fastBest,'a perfect rebuild with FASTEST PERFECT');
ok(await E(()=>/PHOTOGRAPHIC/.test(document.getElementById('mmem').textContent)),'PHOTOGRAPHIC grade');
ok(await E(()=>{const b=document.querySelectorAll('#pmopts .sess b');return b[0].textContent==='2'&&/%/.test(b[1].textContent)&&b[2].textContent==='1';}),'session stats count runs, average and perfects');
// coordinates
await p.keyboard.press('Escape');await s(300);S=await st();ok(S.ph==='idle','Esc leaves the result');
await p.keyboard.press('c');await s(150);ok(await E(()=>document.getElementById('mmem').classList.contains('nocoord')),'C hides coordinates');await p.keyboard.press('c');await s(150);
// Esc stops a run
await p.keyboard.press('Enter');await s(300);await p.keyboard.press('Escape');await s(300);S=await st();ok(S.ph==='idle','Esc stops a study');
await p.keyboard.press('Enter');await s(300);await p.keyboard.press('Enter');await s(200);await p.keyboard.press('Escape');await s(300);S=await st();ok(S.ph==='idle'&&await E(()=>document.getElementById('mmem').classList.contains('on')),'Esc stops a rebuild and stays on the screen');
// Field Marshal
await E(()=>{__dbg.mem.level(4);__dbg.mem.start();});await s(300);S=await st();ok(Object.keys(S.q.board).length>=18&&S.left>25000,'Field Marshal: big positions, 30 s');await E(()=>__dbg.mem.idle());
// German
await E(()=>__dbg.setOpt('lang','de'));await s(800);await E(()=>{__dbg.mem.level(0);__dbg.mem.start();});await s(400);
let L=await E(()=>document.getElementById('mmem').textContent);ok(/Gedächtnistrainer|GEDÄCHTNISTRAINER/.test(L)&&/STELLUNG EINPRÄGEN/.test(L)&&/STUFE 1 · 5 FIGUREN/.test(L)&&/STOPP/.test(L),'German study screen');
await E(()=>__dbg.mem.ready());await s(300);await E(()=>__dbg.mem.check());await s(300);L=await E(()=>document.getElementById('mmem').textContent);ok(/GENAUIGKEIT · SCHÜLER/.test(L)&&/STUFE WÄHLEN/.test(L)&&/FEHLEND/.test(L),'German result');
await p.screenshot({path:'shots/t70-de.png'});
await E(()=>{__dbg.mem.idle();__dbg.setOpt('lang','en');});await s(300);
await p.keyboard.press('Escape');await s(800);ok(await E(()=>document.getElementById('mext').classList.contains('on')),'Esc goes back to the Extras hub');
await p.keyboard.press('Escape');await s(800);ok(await E(()=>!document.getElementById('mext').classList.contains('on')),'Esc again leaves Extras');
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
console.log('P='+P+' F='+F);await b.close();process.exit(F?1:0);
