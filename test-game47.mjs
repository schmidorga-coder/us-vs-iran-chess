// 1.2 Commanders Live: 110 radio lines voiced offline, audio-driven lip-sync, War Room radio callouts.
import {chromium} from 'playwright';import {RADIO,EVENTS,lines} from './src/radio.mjs';import fs from 'fs';const RV=JSON.parse(fs.readFileSync('src/radio-voice.js','utf8').replace(/^[^\n]*\nexport default /,'').replace(/;\s*$/,''));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const L=lines();ok(L.length>=110,'110+ radio lines: '+L.length);ok(Object.keys(RADIO).length===11&&Object.values(RADIO).every(o=>EVENTS.every(e=>o[e])),'every nation has every event');
ok(L.every(l=>RV[l.f]&&RV[l.f][l.t]&&RV[l.f][l.t].length>800),'every radio line has a voiced clip');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('pageerror: '+e.message));const s=ms=>p.waitForTimeout(ms);
await p.goto('file://'+process.cwd()+'/'+(process.env.GAME||'game.html')+'#menu');await p.waitForFunction(()=>window.__ready,null,{timeout:180000});await s(800);
await p.mouse.click(5,5);await s(1200);await p.evaluate(()=>__dbg.setOpt('talk',true));
await p.evaluate(()=>document.querySelector('#mplay').click());await s(600);await p.evaluate(()=>document.querySelector('#begin').click());await s(3000);
const st=await p.evaluate(()=>__dbg.cmdState());ok(st&&st.length>=2,'commanders seated');
const t=await p.evaluate(()=>__dbg.radio(0,'air'));ok(typeof t==='string'&&t.length>5,'radio callout picks a line: '+t);
let seen=0,mx=0;for(let i=0;i<25;i++){await s(80);const l=await p.evaluate(()=>__dbg.lip(0));if(l&&l.lip){seen++;mx=Math.max(mx,l.lip.open);}}
ok(seen>3&&mx>.05,'jaw driven by live voice level: frames='+seen+' peak='+mx.toFixed(2));
const a=await p.evaluate(()=>__dbg.aud());ok(a.stats['voice:played']>=1,'radio clip played');
await s(400);await p.screenshot({path:'/workspace/m39-commanders.jpg',quality:88});
ok(errs.filter(e=>!/AudioContext/.test(e)).length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));await b.close();
