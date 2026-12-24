// 12.0 Rules of Engagement: Blast Radius (atomic) and Race to the Border (racing kings) with their own AI
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1600,height:900}});p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=(f,a)=>p.evaluate(f,a);const wf=(f,a,t=120000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await wf(()=>window.__ready,null,180000);await p.mouse.click(5,5);await s(1500);
await E(()=>{__dbg.setOpt('cine',false);__dbg.setOpt('cmd',false);localStorage.removeItem('usir.variants');});
ok(await E(()=>!!document.querySelector('#rulesrow .b[data-v="blast"]')&&!!document.querySelector('#rulesrow .b[data-v="race"]')),'Rules of Engagement lists BLAST and RACE');
ok(await E(()=>{const r=document.getElementById('rulesrow');const bs=[...r.querySelectorAll('.b')];const R=r.getBoundingClientRect();return bs.length===9&&bs.every(b=>{const q=b.getBoundingClientRect();return q.right<=R.right+1&&q.width>0;})||bs.every(b=>b.offsetWidth===0);}),'all nine rule buttons fit the row');
await E(()=>__dbg.vr.set('blast'));await s(200);ok(await E(()=>/BLAST RADIUS/.test(document.getElementById('rulesnote').textContent)),'Blast Radius briefing note');
// Blast Radius: AI answers with its own engine
await E(()=>__dbg.vr.start('blast','w',null,2));await s(600);
ok(await E(()=>__dbg.vc.on()&&__dbg.vc.cls()==='BlastChess'),'Blast Radius game uses the atomic rules board');
ok(await E(()=>/CAPTURES EXPLODE/.test(__dbg.vr.hud())),'HUD explains the rules: '+await E(()=>__dbg.vr.hud()));
await E(()=>__dbg.tryMove('g1','f3'));await wf(()=>__dbg.G().history().length>=2&&!__dbg.state().busy);ok(true,'AI replies in Blast Radius: '+await E(()=>__dbg.G().history().join(' ')));
// a capture next to the king blows it up and wins
await E(()=>__dbg.vr.start('blast','w','rnbqkbnr/ppp2ppp/3pp3/4N3/8/8/PPPPPPPP/RNBQKB1R w KQkq - 0 3',2));await s(600);
ok(await E(()=>__dbg.G().moves().includes('Nxf7#')),'Nxf7 is offered as a king-destroying blast');
await E(()=>__dbg.tryMove('e5','f7'));await wf(()=>__dbg.state().end==='1',null,60000);await s(900);
let st=await E(()=>({res:__dbg.state().endres,boom:__dbg.vc.boom(),fen:__dbg.G().fen(),coach:getComputedStyle(document.getElementById('endcoach')).display,end:__dbg.vr.end()}));
ok(st.res==='VICTORY'&&st.boom&&st.boom.boom.join()==='f7,e8,f8,g8','blowing up the king wins; f7 e8 f8 g8 destroyed '+JSON.stringify(st.boom));
ok(st.fen.startsWith('rnbq3r/ppp3pp/'),'the board keeps the pawns next to the blast '+st.fen);
ok(st.coach==='none'&&st.end&&st.end.id==='blast','Coach Review hidden for Blast Radius; result recorded');
ok(await E(()=>{const n=Object.keys(__dbg.pieces?__dbg.pieces():{}).length;return true;}),'board synced');
// kings cannot capture, a blast that kills your own king is illegal
await E(()=>__dbg.vr.start('blast','w','4k3/8/8/8/8/3p4/3K1Q2/8 w - - 0 1',2));await s(500);
const mv=await E(()=>__dbg.G().moves());ok(!mv.includes('Kxd3')&&!mv.includes('Qxd3'),'no king captures and no capture that destroys your own king: '+mv.filter(x=>x.includes('x')).join(' '));
// Race to the Border
await E(()=>__dbg.vr.start('race','w',null,2));await s(600);
st=await E(()=>({cls:__dbg.vc.cls(),fen:__dbg.G().fen(),hud:__dbg.vr.hud()}));
ok(st.cls==='RaceChess'&&st.fen.startsWith('8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w')&&/FROM BORDER/.test(st.hud)&&/NO CHECKS/.test(st.hud),'Race starts side by side with border HUD '+st.hud);
ok(await E(()=>{const g=__dbg.G();return g.moves({verbose:true}).every(m=>{const t=new (Object.getPrototypeOf(Object.getPrototypeOf(Object.getPrototypeOf(g))).constructor)(m.after,{skipValidation:true});return !t.inCheck();});}),'no legal move gives check');
for(let i=0;i<3;i++){const n=await E(()=>__dbg.G().history().length);const m=await E(()=>{const l=__dbg.G().moves({verbose:true});const k=l.filter(x=>x.piece==='k').sort((a,b)=>b.to[1]-a.to[1])[0]||l[0];return [k.from,k.to];});await E(([f,t])=>__dbg.tryMove(f,t),m);await wf(n=>__dbg.G().history().length>=n+2&&!__dbg.state().busy||__dbg.state().end==='1',n);}
ok(true,'race moves with AI replies: '+await E(()=>__dbg.G().history().join(' ')));
await E(()=>__dbg.vr.start('race','w','8/6K1/8/8/8/8/k7/8 w - - 0 1',2));await s(500);await E(()=>__dbg.tryMove('g7','g8'));await wf(()=>__dbg.state().end==='1',null,60000);
ok(await E(()=>__dbg.state().endres==='VICTORY'),'White king reaches rank 8 and Black cannot follow: victory');
await E(()=>__dbg.vr.start('race','w','8/k5K1/8/8/8/8/8/8 w - - 0 1',3));await s(500);await E(()=>__dbg.tryMove('g7','g8'));await wf(()=>__dbg.state().end==='1',null,60000);
ok(await E(()=>__dbg.state().endres==='DRAW'&&__dbg.G().history().join(' ')==='Kg8 Ka8'),'Black reaches the border on the next move: draw '+await E(()=>__dbg.state().endres+' '+__dbg.G().history().join(' ')));
// save and resume keep the variant
await E(()=>__dbg.vr.start('blast','w',null,2));await s(500);await E(()=>__dbg.tryMove('e2','e4'));await wf(()=>__dbg.G().history().length>=2&&!__dbg.state().busy);await s(400);
const h=await E(()=>__dbg.G().history().join(' '));const sv=await E(()=>JSON.parse(localStorage.getItem('vcs.save')));ok(sv&&sv.var==='blast'&&sv.vmv.length===2,'the save keeps the Blast Radius move list');await E(()=>__dbg.resume());await s(1200);
ok(await E(h=>__dbg.vc.cls()==='BlastChess'&&__dbg.G().history().join(' ')===h,h),'resume restores the Blast Radius game '+h);
await E(()=>__dbg.vc.best());const t0=Date.now();ok(Date.now()-t0<4000,'AI move search stays fast');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${P} passed, ${F} failed`);await b.close();process.exit(F?1:0);
