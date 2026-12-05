// M33 Online World War on a LOCAL server (127.0.0.1): lobby, ordered turns, turn enforcement, AI phase after the last human.
import {chromium} from 'playwright';import {spawn} from 'node:child_process';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const zz=ms=>new Promise(r=>setTimeout(r,ms));
const sv=spawn('node',['server/server.mjs','--port','8799','--data','/tmp/usir-t41-'+Date.now()],{stdio:'ignore'});await zz(1200);
const URL='ws://127.0.0.1:8799';
// raw protocol: an intruder cannot end someone else's turn
const raw=()=>new Promise(r=>{const w=new WebSocket(URL+'/ws');const q=[];w.onmessage=e=>q.push(JSON.parse(e.data));w.onopen=()=>{w.send(JSON.stringify({t:'hello',name:'raw'}));r({w,q,s:m=>w.send(JSON.stringify(m))});};});
{const A=await raw(),B=await raw();await zz(200);A.s({t:'wcreate',nat:'us'});await zz(200);const code=A.q.find(m=>m.t==='wroom').code;
 B.s({t:'wjoin',code,nat:'us'});await zz(200);ok(B.q.some(m=>m.t==='werr'&&/nobody/.test(m.e)),'duplicate nation refused');
 B.s({t:'wjoin',code,nat:'ir'});await zz(200);B.s({t:'wstart',code,state:{v:2}});await zz(200);ok(B.q.some(m=>m.t==='werr'&&/host/.test(m.e)),'only the host can start');
 A.s({t:'wstart',code,state:{v:2,turn:1}});await zz(200);B.s({t:'wend',code,state:{v:2,hack:1}});await zz(200);ok(B.q.some(m=>m.t==='werr'&&/turn/.test(m.e)),'out-of-turn end rejected');
 A.s({t:'wend',code,state:{v:2,turn:1,a:1}});await zz(200);const st=B.q.filter(m=>m.t==='wstate').pop();ok(st.cur===1&&st.state.a===1,'turn passes to the next commander with the new state');A.w.close();B.w.close();}
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const mk=async()=>{const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(u=>{localStorage.setItem('usir.srv',JSON.stringify({url:u}));localStorage.removeItem('usir.world.auto');},URL);
 await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu',{timeout:180000});await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await (await p.evaluate(i=>window.__m4r&&__m4r(i),'mworld'),p).click('#mworld');await p.waitForSelector('#gwpick.on');return p;};
const h=await mk(),g=await mk();const N=p=>p.evaluate(()=>__dbg.world().net());
await h.selectOption('#gwonat','fr');await h.click('#gwhost');await h.waitForFunction(()=>__dbg.world().net().room);const code=(await N(h)).room.code;
await g.selectOption('#gwonat','in');await g.fill('#gwcode',code);await g.click('#gwjoin');await h.waitForFunction(()=>__dbg.world().net().room?.players.length===2);
ok(await h.locator('#gwostart').isVisible()&&!(await g.locator('#gwostart').isVisible()),'host sees Start, guest does not');
await h.screenshot({path:'/tmp/m33-lobby.jpg',quality:85});
await h.click('#gwostart');await g.waitForFunction(()=>__dbg.world().state?.online);await h.waitForFunction(()=>__dbg.world().state?.online);
const s=await g.evaluate(()=>{const w=__dbg.world().state;return {p:w.player,hum:w.humans,fr:w.own.r7||null}});
ok(s.p==='in'&&JSON.stringify(s.hum)==='["fr","in"]','both clients share one world; guest plays India');
ok((await N(h)).my&&!(await N(g)).my,'host moves first; guest waits');ok(await g.locator('#gwend').isDisabled(),'guest End Turn disabled while waiting');
await h.click('#gwend');await g.waitForFunction(()=>__dbg.world().net().my);await h.waitForFunction(()=>!__dbg.world().net().my);ok(!(await N(h)).my,'turn passed to guest');
await g.waitForTimeout(1500);await g.screenshot({path:'/workspace/m33-online.jpg',quality:88});
const t0=await g.evaluate(()=>__dbg.world().state.turn);await g.click('#gwend');await h.waitForFunction(t=>__dbg.world().state.turn===t+1&&__dbg.world().net().my,t0);
const ai=await h.evaluate(()=>{const w=__dbg.world().state;return (w.last||[]).every(e=>!['fr','in'].includes(e.by))});ok(ai,'after the last human the AI powers move (never as a human nation), turn advances');
ok(await h.evaluate(()=>!localStorage.getItem('usir.world')||!JSON.parse(localStorage.getItem('usir.world')).w.online),'online war does not overwrite the solo save');
ok(errs.length===0,'no page errors '+errs.join(' | '));await b.close();sv.kill();
