// 1.6 Polish: shortcut sheet, storm flash on slow frames, Live fronts option listed.
import {chromium} from 'playwright';import fs from 'fs';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
ok(/\['live','Live fronts'\]/.test(fs.readFileSync('src/weather.js','utf8')),'Live fronts in weather options');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));const E=f=>p.evaluate(f),s=ms=>p.waitForTimeout(ms);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await s(1000);await p.mouse.click(5,5);await s(300);
await p.keyboard.press('F1');await s(400);ok(await E(()=>document.querySelector('#keysov.on')?.innerText.includes('Capture cam')),'F1 opens the shortcut sheet');
ok(await E(()=>document.querySelectorAll('#keysov kbd').length)>=15,'sheet lists the shortcuts');await p.screenshot({path:'/workspace/m43-keys.jpg',quality:86});
await p.keyboard.press('Escape');await s(300);ok(await E(()=>!document.querySelector('#keysov.on')),'Esc closes it');
await E(()=>{__dbg.theme('urban');__dbg.setOpt('wx','storm');__dbg.wx.flash();});let seen=false;for(let i=0;i<30&&!seen;i++){seen=await E(()=>__dbg.wx.state().flash);await s(50);}
ok(seen,'lightning flash is visible even on slow frames');
ok(await E(()=>/Live fronts/.test(document.body.innerHTML)),'Live fronts option in settings');
ok(errs.length===0,'no console errors '+errs.slice(0,3).join(' | '));await b.close();
