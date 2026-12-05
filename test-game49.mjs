// 1.4 Arsenal: artillery + special forces rules, tech tree, tactics deck, War Room shop units.
import {chromium} from 'playwright';import {WarChess,SPECIALS} from './src/warchess.mjs';import * as TECH from './src/tech.mjs';import * as TAC from './src/tactics.mjs';import * as War from './src/war.mjs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
{let g=new WarChess('4k3/8/8/8/3n4/8/3P4/3RK3 w - - 0 1',{d1:{k:'artillery'},d2:{k:'sf'}});let m=g.moves();
 ok(m.includes('R~xd4'),'artillery shells exactly three squares over a pawn');ok(m.includes('P>c2')&&m.includes('P>e2'),'special forces sidestep');
 g.move('R~xd4');ok(!g.get('d4')&&g.get('d1')?.type==='r'&&g.tag('d1').n===0,'salvo spent, rook stays');
 g=new WarChess('4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1',{d1:{k:'artillery'}});ok(!g.moves().some(x=>x.includes('~')),'no shell at four squares');
 g=new WarChess('k7/8/8/8/2rn4/8/8/3RK3 w - - 0 1',{d1:{k:'artillery'},c4:{k:'carrier'}});ok(g.moves().includes('R~xd4'),'air cover does not stop artillery');
 g=new WarChess('4k3/8/8/8/8/8/2pP4/4K3 w - - 0 1',{d2:{k:'sf'}});ok(!g.moves().includes('P>c2'),'no sidestep onto an occupied square');
 ok(SPECIALS.artillery&&SPECIALS.sf&&War.COST.artillery===4&&War.COST.sf===2,'units in shop');}
{const mem={};const st={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v};
 ok(!TECH.unlock(st,'optics'),'cannot unlock without points');TECH.earn(st,6);ok(!TECH.can(TECH.load(st),'sf'),'prerequisite enforced');
 ok(TECH.unlock(st,'optics')&&TECH.unlock(st,'sf')&&TECH.load(st).tp===1,'unlock spends points');
 const sp=TECH.apply({f1:{k:'sniper',n:2}},['optics','sf','artillery','swarm'],s=>new WarChess().get(s));ok(sp.f1.n===3&&sp.e2?.k==='sf'&&sp.h1?.k==='artillery'&&sp.g1?.k==='drone','tech applies to the op');}
{const d=TAC.deal(42);ok(d.hands[0].length===3&&d.hands[1].length===3&&d.deck.length===4,'deal 3+3 from a 10-card deck');
 let g=new WarChess('4k3/8/8/8/2q5/8/2N5/4K3 w - - 0 1',{});let r=TAC.play(g,'smoke');ok(r.ok&&g.tag('c2')?.k==='fort','smoke screens the threatened knight');
 g=new WarChess('4k3/8/8/8/8/8/3P4/4K1R1 w - - 0 1',{g1:{k:'artillery',n:1}});ok(TAC.play(g,'resupply').ok&&g.tag('g1').n===2,'resupply adds a salvo');
 ok(TAC.play(g,'airdrop').ok&&g.tag('d2')?.k==='sf','air drop trains a pawn');ok(TAC.play(g,'recon',()=>'Rg8+').hint==='Rg8+','recon gives a hint');}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));const s=ms=>p.waitForTimeout(ms);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await s(800);
await p.evaluate(()=>{localStorage.setItem('vcs.tech',JSON.stringify({tp:9,own:[]}));document.querySelector('#mcoop').click();});await s(300);
await p.evaluate(()=>document.querySelector('#cooptech').click());await s(300);
const n=await p.evaluate(()=>[...document.querySelectorAll('.tnode')].filter(b=>!b.disabled).length);ok(n===3,'three root techs unlockable: '+n);
await p.evaluate(()=>{document.querySelector('.tnode[data-id=concrete]').click();});await s(200);await p.evaluate(()=>{document.querySelector('.tnode[data-id=artillery]').click();});await s(300);
let t=await p.evaluate(()=>__dbg.tech());ok(t.own.join()==='concrete,artillery'&&t.tp===4,'tech bought in the UI '+JSON.stringify(t));
await p.screenshot({path:'/workspace/m41-tech.jpg',quality:85});
await p.evaluate(()=>{document.querySelector('#techx').click();__dbg.coop(0);});await p.waitForFunction(()=>__dbg.coopSt()?.id==='dawn'&&document.querySelector('#coopcards'),null,{timeout:60000});await s(1500);
let c=await p.evaluate(()=>__dbg.coopSt());ok(c.sp.h1?.k==='artillery','artillery from tech placed on h1');
const h=await p.evaluate(()=>__dbg.coopH());ok(h.hands[0].length===3,'Player 1 holds three cards');
const i=h.hands[0].findIndex(x=>x!=='smoke');const r=await p.evaluate(i=>__dbg.card(i),i);ok(r&&r.msg,'card played: '+JSON.stringify(r));
const h2=await p.evaluate(()=>__dbg.coopH());ok(!r.ok||h2.used.length===1&&h2.hands[0].length===3,'played card is replaced from the deck');
await s(800);await p.screenshot({path:'/workspace/m41-arsenal.jpg',quality:88});
ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));await b.close();
