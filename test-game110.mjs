// 12.0 Human-like mistakes + Match my level (adaptive duel AI)
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=180000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.adapt');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('aiStyle','balanced');__dbg.setOpt('adaptAI',false);});await s(300);
ok(await E(()=>__dbg.tr('Match my level'))==='Meinem Niveau anpassen','German label for Match my level');
// deployment briefing shows Match my level with the rating
await E(()=>{localStorage.setItem('usir.adapt',JSON.stringify({r:1234,n:3,w:2,d:0,l:1,peak:1234,hist:[]}));__dbg.setOpt('adaptAI',true);});
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await s(900);
const d=await E(()=>{const x=[...document.querySelectorAll('#ngvs dt')].find(e=>/Difficulty|Schwierigkeit/i.test(e.textContent));return x?x.nextElementSibling.textContent:null;});
ok(/Match my level/.test(d||'')&&/1234/.test(d||'')&&/2–0–1/.test(d||''),'deployment briefing shows Match my level, rating and record: '+d);
await E(()=>{const e=document.getElementById('start');e.classList.remove('live');e.style.opacity=0;localStorage.removeItem('usir.adapt');__dbg.setOpt('adaptAI',false);});await s(300);
// --- human-like mistakes at Recruit: the error path plays natural moves, never the old uniform random move
const FEN='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';const why={},picked={};
for(let i=0;i<14;i++){await E(f=>{window.__persona=null;__dbg.newGame('b',f,0,'us','ru');},FEN);await wf(()=>window.__persona&&window.__persona.why!=='pending');const r=await E(()=>window.__persona);why[r.why]=(why[r.why]||0)+1;if(r.why==='human')picked[r.picked]=(picked[r.picked]||0)+1;await s(700);}
ok(!why.random&&(why.human||0)>=1,'Recruit errors come from the human model, not random moves '+JSON.stringify(why));
ok(!Object.keys(picked).some(u=>/^e1|^a1|^h1|f3g1/.test(u)),'human mistakes are natural moves (no king walks, rook lifts or undeveloping) '+JSON.stringify(picked));
// --- Match my level
await E(()=>__dbg.setOpt('adaptAI',true));
await E(()=>{window.__tt=[];new MutationObserver(()=>window.__tt.push(document.getElementById('turn').textContent)).observe(document.getElementById('turn'),{childList:true,characterData:true,subtree:true});window.__persona=null;__dbg.adapt.arm();__dbg.newGame('b',null,4,'us','ru');});await s(500);
let st=await E(()=>__dbg.adapt.state());ok(st.g&&st.g.elo===900,'adaptive game armed at rating 900 '+JSON.stringify(st.g));
const tt=await E(()=>window.__tt.join(' | '));ok(/ADAPTIVE 900/.test(tt),'thinking banner shows ADAPTIVE 900: '+tt);
await wf(()=>__dbg.G().history().length>=1);
// two quick replies so the game counts (>= 4 plies)
for(let k=0;k<2;k++){await E(()=>{const g=__dbg.G(),m=g.moves({verbose:true})[0];__dbg.tryMove(m.from,m.to);});await wf(n=>__dbg.G().history().length>=n,(k+1)*2+1);await s(300);}
await E(()=>__dbg.adapt.finish('b'));await s(500);
st=await E(()=>__dbg.adapt.state());ok(st.end&&st.end.res==='win'&&st.end.after===924&&st.s.r===924&&st.s.n===1,'win raises the adaptive rating 900 -> 924 '+JSON.stringify(st.end));
await s(1800);const toast=await E(()=>document.getElementById('wxtoast')?.textContent||'');ok(/RATING 924 \(\+24\)/.test(toast),'end toast shows the new rating: '+toast);
// next game uses the new rating and its engine settings
await E(()=>{__dbg.adapt.arm();__dbg.newGame('w',null,0,'us','ru');});st=await E(()=>__dbg.adapt.state());ok(st.g.elo===924,'next adaptive game plays at 924');
const eng=await E(()=>[__dbg.adapt.eng(924),__dbg.adapt.eng(1600)]);ok(eng[1].skill>eng[0].skill&&eng[1].depth>eng[0].depth,'stronger engine for a higher rating '+JSON.stringify(eng));
// a game that is not armed (campaign, gauntlet, debug start) is never rated
await E(()=>{__dbg.newGame('w',null,1,'us','ru');});st=await E(()=>__dbg.adapt.state());ok(!st.g,'games not started from New Game are not rated');
await E(()=>__dbg.setOpt('adaptAI',false));
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
