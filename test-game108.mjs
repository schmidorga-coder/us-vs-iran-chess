// 10.40 · chess rules edge cases through the real game: castling (rook mesh), en passant (captured mesh removed), promotion picker,
// checkmate, stalemate, fifty-move rule end labels; threefold repetition checked on the bundled chess.js rules.
import {chromium} from 'playwright';import {Chess} from 'chess.js';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const errs=[];
await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const P=await ctx.newPage();P.setDefaultTimeout(120000);P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto('file://'+process.cwd()+'/game.html',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});
const E=(f,a)=>P.evaluate(f,a),s=ms=>P.waitForTimeout(ms);
const setup=async fen=>{await E(f=>__dbg.newGame('w',f,0),fen);await P.waitForFunction(f=>__dbg.state().fen.split(' ')[0]===f.split(' ')[0]&&!__dbg.state().busy,fen,{timeout:60000});await s(800);};
const mv=(f,t)=>E(([f,t])=>__dbg.tryMove(f,t),[f,t]);
await setup('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');await mv('e1','g1');await s(1500);
let pc=await E(()=>__dbg.pcs());ok(pc.g1==='wk'&&pc.f1==='wr'&&!pc.h1,'castling moves king and rook meshes '+JSON.stringify({g1:pc.g1,f1:pc.f1,h1:pc.h1}));
await setup('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');await mv('e5','d6');await s(1500);
pc=await E(()=>__dbg.pcs());ok(pc.d6==='wp'&&!pc.d5&&!pc.e5,'en passant removes the captured pawn mesh');
await setup('8/4P3/8/8/8/8/k7/4K3 w - - 0 1');await mv('e7','e8');await s(500);
ok(await E(()=>document.querySelector('#promo').classList.contains('live')),'promotion picker opens');
await E(()=>document.querySelector('#promo button[data-p="q"]').click());await P.waitForFunction(()=>__dbg.pcs().e8==='wq',null,{timeout:30000}).catch(()=>{});
pc=await E(()=>__dbg.pcs());ok(pc.e8==='wq','promotion to queen swaps the mesh: '+pc.e8);
const fin=async(fen,f,t,re,lab)=>{await setup(fen);await mv(f,t);await P.waitForFunction(()=>__dbg.state().over,null,{timeout:60000});await s(3000);const st=await E(()=>__dbg.state());ok(re.test(st.endres+' '+st.endsub+' '+st.chapter),lab+': '+st.endres+' · '+st.endsub);};
await fin('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1','a1','a8',/VICTORY/,'back-rank checkmate is a win');
await fin('k7/8/2Q5/8/8/8/8/4K3 w - - 0 1','c6','b6',/STALEMATE/,'stalemate is a draw');
await fin('4k3/8/8/8/8/8/R7/4K3 w - - 99 80','a2','a3',/FIFTY-MOVE/,'fifty-move rule is a draw');
const c=new Chess();for(const m of ['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8'])c.move(m);ok(c.isThreefoldRepetition()&&c.isDraw(),'threefold repetition detected by the rules engine');
ok(!errs.length,'no errors '+errs.join(' | ').slice(0,300));await b.close();
