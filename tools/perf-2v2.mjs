// Time 2v2 AI rounds: human (seat 0) plays a legal move, then measure until seat 0 is to move again.
import {chromium} from 'playwright';
const lvl=+(process.argv[2]??2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(180000);
await p.goto('file://'+process.cwd()+'/game.html#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.waitForTimeout(3000);
await p.evaluate(l=>__dbg.newTeam(['us','ir','ru','cn'],null,l,0),lvl);await p.waitForTimeout(2500);
const fps=await p.evaluate(async()=>{let n=0,run=1;const f=()=>{n++;if(run)requestAnimationFrame(f);};requestAnimationFrame(f);await new Promise(r=>setTimeout(r,3000));run=0;return n/3;});console.log('fps',fps);const R=[];for(let r=0;r<(+process.env.N||3);r++){const t=await p.evaluate(async()=>{const T=__dbg.rp.team();__dbg.rp&&0;const m=T.legal[Math.random()*T.legal.length|0];__dbg.rp;window.__dbg.team;const t0=performance.now();const seg=[];let last=0,lt=t0;
 __dbg.rp.move4(m);while(true){await new Promise(r=>setTimeout(r,50));const s=__dbg.rp.team(),st=__dbg.state();if(s.turn!==last){seg.push(Math.round(performance.now()-lt));lt=performance.now();last=s.turn;}if(st.over)break;if(s.turn===0&&!st.busy&&performance.now()-t0>300)break;if(performance.now()-t0>60000)break;}return [Math.round(performance.now()-t0),seg];});R.push(t);console.log('round',r,JSON.stringify(t));}
await b.close();
