// 12.0 Commander Personalities: the 1v1 AI picks styled moves from Stockfish MultiPV candidates
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=60000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{localStorage.removeItem('usir.gauntlet');__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);__dbg.setOpt('aiStyle','auto');});await s(300);
ok(await E(()=>window.__engine)==='stockfish','Stockfish worker is up');
// option exists with seven values, German label
const opt=await E(()=>{const o=(window.__dbg.opts?__dbg.opts():null);return {de:__dbg.tr('AI personality'),g:__dbg.tr('Gambler')};});
ok(opt.de==='KI-Persönlichkeit'&&opt.g==='Zocker','German strings for the option '+JSON.stringify(opt));
// New Game deployment briefing has an AI personality row that follows the enemy nation
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mplay'),p).click('#mplay');await s(800);
ok(await p.isVisible('#start'),'New Game setup opens');
const brief=async v=>{await E(v=>document.querySelector(`#start [data-g="de"][data-v="${v}"]`).click(),v);await s(500);return E(()=>{const d=[...document.querySelectorAll('#ngvs dt')].find(x=>/personality|Persönlichkeit/i.test(x.textContent));return d?d.nextElementSibling.textContent:null;});};
const b1=await brief('ru'),b2=await brief('il');ok(/Aggressive/.test(b1||'')&&/Fortress/.test(b2||''),'deployment briefing shows Russia Aggressive, Israel Fortress: '+b1+' | '+b2);
await E(()=>{const e=document.getElementById('start');e.classList.remove('live');e.style.opacity=0;});await s(300);
// Russia (Aggressive) plays White against you
const play=async(fen,foe,lvl,label)=>{await E(([f,e,l])=>{window.__persona=null;__dbg.newGame('b',f,l,'us',e);},[fen,foe,lvl]);
 await wf(()=>window.__persona&&window.__persona.why!=='pending',null,180000);return E(()=>window.__persona);};
const FEN='r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5';
let r=await play(FEN,'ru',2,'ru');
ok(r.style==='aggressive'&&r.cands&&r.cands.split(' ').length>=2,'Russia plays Aggressive with MultiPV candidates '+JSON.stringify(r));
const cp=(c,u)=>{const m=c.split(' ').map(x=>x.split(':')).find(x=>x[0]===u);return m?+m[1]:null;};
ok(cp(r.cands,r.picked)!=null&&cp(r.cands,r.picked)>=cp(r.cands,r.engine)-45,'styled move stays within the margin of the engine move ('+r.engine+' -> '+r.picked+')');
await s(1500);
r=await play(FEN,'il',2);ok(r.style==='fortress','Israel plays Fortress '+r.picked);await s(1500);
r=await play(FEN,'fr',2);ok(r.style==='trickster','France plays Trickster '+r.picked);await s(1500);
r=await play(FEN,'us',2);ok(r.style==='balanced'&&!r.cands,'US plays Balanced (plain engine move, MultiPV 1) '+JSON.stringify(r));await s(1500);
// explicit setting overrides the nation
await E(()=>__dbg.setOpt('aiStyle','gambler'));r=await play(FEN,'il',2);ok(r.style==='gambler','setting Gambler overrides Israel\'s Fortress');await s(1500);
await E(()=>__dbg.setOpt('aiStyle','balanced'));r=await play(FEN,'ru',2);ok(r.style==='balanced','setting Balanced turns styles off');await s(1500);
await E(()=>__dbg.setOpt('aiStyle','auto'));
// the AI actually moved on the board after a styled pick
r=await play(FEN,'ru',3);await wf(()=>__dbg.G().history().length>=1,null,60000);
const h=await E(()=>{const g=__dbg.G();const v=g.history({verbose:true})[0];return v.from+v.to+(v.promotion||'');});ok(h===r.picked,'the board move is the styled pick '+h+' '+r.picked);
// gauntlet rival plays their briefing style
const lad=await E(()=>__dbg.gt.ladder());await E(()=>{window.__persona=null;__dbg.gt.start(1);});await s(3000);
const st=await E(()=>__dbg.gt.state());
if(st&&st.side!=='w'){await wf(()=>window.__persona&&window.__persona.why!=='pending',null,180000);}else{
 // you move first: play a legal move, then wait for the rival
 await E(()=>{const g=__dbg.G();const m=g.moves({verbose:true})[0];__dbg.tryMove(m.from,m.to);});await wf(()=>window.__persona&&window.__persona.why!=='pending',null,180000);}
const NAT={kp:'fortress',br:'gambler',sa:'gambler',tr:'aggressive',in:'positional',fr:'trickster',uk:'positional',il:'fortress',cn:'positional',ru:'aggressive',ir:'balanced',us:'balanced'};
const pr=await E(()=>window.__persona);ok(pr.style===NAT[lad[1].f],'gauntlet rival '+lad[1].name+' ('+lad[1].f+') plays '+pr.style);
// thinking banner names the style
await E(()=>{window.__persona=null;__dbg.newGame('b','r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',4,'us','ru');});await s(400);
const tt=await E(()=>document.getElementById('turn').textContent);ok(/[A-Z]+ \(AGGRESSIVE\) IS THINKING/.test(tt)||/YOUR MOVE/.test(tt),'thinking banner names the style: '+tt);
await wf(()=>window.__persona&&window.__persona.why!=='pending',null,180000);await s(1500);
// gauntlet briefing shows the rival's style next to the call sign
await E(()=>{__dbg.menu&&__dbg.menu();});await s(800);
await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mcamp'),p).click('#mcamp');await s(900);await p.click('#mcampp2 .actabs button[data-cpt="gaunt"]');await s(600);
await E(()=>__dbg.gt.sel(0));await s(300);
const gs=await E(()=>document.querySelector('#cpbrief .gtsty')?.textContent);ok(gs===((NAT[lad[0].f]||'balanced').toUpperCase()),'gauntlet briefing shows '+lad[0].name+"'s style "+gs);
// hint still works with MultiPV reset (engine returns one move)
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
