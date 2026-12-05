// 10.1 Four Fronts on the 3D Four Powers board: start from the Four Fronts screen, move by clicking the 3D board, AI seats answer, back to 2D keeps the match, German.
// 10.31: screenshots on the 3D board take 28-32 s under swiftshader (frames ~1.3-1.7 s), past the 30 s default timeout -> explicit 180 s screenshot timeout.
import {chromium} from 'playwright';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720}});const errs=[];
await ctx.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{localStorage.setItem('usir.first','1');localStorage.setItem('usir.tutDone','1');});});
const P=await ctx.newPage();P.setDefaultTimeout(30000);P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto('file://'+process.cwd()+'/game.html#menu',{timeout:180000});await P.waitForFunction(()=>window.__ready,null,{timeout:180000});await P.waitForTimeout(1500);
const s=ms=>P.waitForTimeout(ms),E=(f,a)=>P.evaluate(f,a),wf=(f,a)=>P.waitForFunction(f,a,{timeout:120000});
await E(()=>__dbg.menu());await s(600);await E(()=>window.__m4r&&__m4r('mfronts'));await E(()=>document.querySelector('#mfronts').click());await wf(()=>document.querySelector('#fronts.on [data-a="start"]'));
await P.click('#fronts [data-a="start"]');await s(500);
ok(await E(()=>!!document.querySelector('#fronts [data-a="3d"]')),'Four Fronts offers a 3D board button');
await P.click('#fronts [data-a="3d"]');await s(2500);
const st=await E(()=>({...__ff3(),ov:!!document.querySelector('#fronts.on'),bar:!!document.querySelector('#ff3d.on')}));
ok(st&&st.mode==='team'&&st.pieces===64&&!st.ov&&st.bar,'match is on the 3D Four Powers board: 64 pieces, seat bar ('+JSON.stringify(st&&{m:st.mode,p:st.pieces,ov:st.ov,bar:st.bar})+')');
// human (Red, South) moves a pawn by clicking the 3D board
const mv=await E(()=>{const S=__ff3().S;const ms=__ff.\u005f.legal(S,0).filter(m=>S.b[m[0]]===1&&m[1]-m[0]===14);return ms[0];});
const a=await E(sq=>__ff3px(sq),mv[0]),c=await E(sq=>__ff3px(sq),mv[1]);
await P.mouse.click(a.x,a.y);await s(400);await P.mouse.click(c.x,c.y);await s(300);
ok(await E(m=>{const S=__ff3().S;return S.ply>=1&&S.log[0].f===m[0]&&S.log[0].t===m[1];},mv),'clicking a pawn and its square on the 3D board plays the move');
await wf(()=>{const x=__ff3();return x&&x.S.ply>=4&&x.S.turn===0&&!x.busy;});
ok(await E(()=>{const x=__ff3();return x.S.ply>=4&&x.pieces===x.S.b.filter(Boolean).length;}),'Blue, Yellow and Green AI answer on the 3D board; 3D pieces match the rules board');
await P.screenshot({path:'/workspace/a101-3d.jpg',quality:80,timeout:180000});
await E(()=>__m4.opt('lang','de'));await s(800);
ok(await E(()=>/2D-Brett/.test(document.querySelector('#ff3d').textContent)&&/Vier Fronten/.test(document.querySelector('#ff3d').textContent)&&/ROT/.test(document.querySelector('#stxt')?.textContent||'')),'German seat bar: '+await E(()=>document.querySelector('#ff3d').textContent.slice(0,80)));
await P.screenshot({path:'/workspace/a101-de.jpg',quality:80,timeout:180000});
await E(()=>__m4.opt('lang','en'));await s(500);
await P.click('#ff3d [data-x]');await s(800);
ok(await E(()=>document.querySelector('#fronts.on')&&__ff.state().ply>=4&&!__ff3()),'2D board button returns to the Four Fronts screen with the same match');
await P.screenshot({path:'/workspace/a101-2d.jpg',quality:80,timeout:180000});
ok(errs.length===0,'no errors '+errs.slice(0,3).join(' | '));await b.close();
