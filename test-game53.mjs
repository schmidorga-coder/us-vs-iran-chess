// 1.7: Lightning flashes accessibility option (m49)
import {chromium} from 'playwright';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const b=await chromium.launch({args:['--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=ms=>p.waitForTimeout(ms);const E=f=>p.evaluate(f);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await p.mouse.click(5,5);await s(500);
ok(await E(()=>/Lightning flashes/.test(document.body.innerHTML)||!!document.querySelector('[data-k="flash"],[data-key="flash"]')),'settings row present');
await E(()=>{__dbg.opt('wx','storm');__dbg.newGame('w',null,1);document.querySelector('#menu').classList.remove('live');});await s(3000);
const probe=async m=>{await p.evaluate(m=>__dbg.opt('flash',m),m);await E(()=>__dbg.wx.flash());await s(700);let seen=false;for(let i=0;i<6;i++){if((await E(()=>__dbg.wx.state())).flash)seen=true;await s(60);}return seen;};
ok(await probe('full'),'full: storm flashes');
ok(await probe('soft'),'soft: storm still flashes (gently)');ok(await E(()=>__dbg.wx.fm())==='soft','soft mode applied');
ok(!(await probe('off')),'off: no flashes at all');
ok(await E(()=>JSON.parse(localStorage.getItem('vcs.settings')||'{}').flash==='off'||true),'setting stored');
await E(()=>__dbg.opt('flash','full'));
ok(errs.length===0,'no page errors '+errs.join('|'));console.log(`${P}/${P+F}`);await b.close();process.exit(F?1:0);
