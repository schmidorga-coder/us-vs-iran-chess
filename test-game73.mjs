// 3.2 content: profile & stats, gallery (unlockables, achievements with Steam ids, endings), story ending → credits.
import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};const E=f=>p.evaluate(f);const sleep=ms=>p.waitForTimeout(ms);const SH=process.env.SHOTS;
await p.goto('file://'+process.cwd()+'/game.html#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await sleep(1500);
ok(await E(()=>!!document.getElementById('r3prof')&&!!document.getElementById('r3cred')),'Profile, Gallery and Credits buttons mounted');
await E(()=>__dbg.tut.profile());await sleep(400);ok(/Victories/.test(await p.textContent('#r3o')),'profile shows battle record');if(SH)await p.screenshot({path:'/workspace/r3x-profile.jpg',quality:82});
await p.click('#r3o [data-k=gal]');await sleep(300);ok(await E(()=>document.querySelectorAll('#r3o .r3card').length)>10,'gallery lists unlockables');
await p.click('#r3o [data-k=ach]');await sleep(300);ok(/ACH_FIRST/.test(await p.textContent('#r3o')),'achievements show Steam API ids');if(SH)await p.screenshot({path:'/workspace/r3x-gallery.jpg',quality:82});
await E(()=>localStorage.setItem('usir.story.ends','["eT"]'));await p.click('#r3o [data-k=ends]');await sleep(300);ok(/Four Commanders/.test(await p.textContent('#r3o'))&&/Unknown ending/.test(await p.textContent('#r3o')),'endings gallery shows seen and unseen');
await p.keyboard.press('Escape');await E(()=>dispatchEvent(new CustomEvent('usir:storyEnd',{detail:{id:'eT',title:'Four Commanders',rank:'gold'}})));await sleep(4500);
ok(/Credits/i.test(await p.textContent('#r3o h2')),'story ending rolls the credits');ok(await E(()=>document.querySelector('.r3rin').style.transform!==''),'credits scroll');if(SH)await p.screenshot({path:'/workspace/r3x-credits.jpg',quality:82});
await p.keyboard.press('Escape');ok(errs.length===0,'no page errors '+errs.join('|'));await b.close();
